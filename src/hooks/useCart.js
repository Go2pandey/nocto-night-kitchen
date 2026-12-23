import { useEffect, useMemo, useState } from 'react'
import { calculateCartLinePricing, sumCartLineTotals } from '../utils/cartPricing.js'

const storageKey = 'nocto-cart-v1'

function getLineId(productId, addOnIds) {
  return `${productId}:${addOnIds.join(',')}`
}

function readStoredItems() {
  try {
    const storedValue = window.localStorage.getItem(storageKey)
    if (!storedValue) return []

    const parsedValue = JSON.parse(storedValue)
    if (!Array.isArray(parsedValue)) throw new Error('Stored cart is not an array.')
    const itemsByLineId = new Map()

    for (const storedItem of parsedValue) {
      if (
        !storedItem
        || typeof storedItem.productId !== 'string'
        || !Array.isArray(storedItem.addOnIds)
        || storedItem.addOnIds.length > 20
        || !storedItem.addOnIds.every((id) => typeof id === 'string' && id.length > 0)
        || !Number.isSafeInteger(storedItem.quantity)
        || storedItem.quantity < 1
      ) {
        continue
      }

      const addOnIds = [...new Set(storedItem.addOnIds)].sort()
      if (addOnIds.length !== storedItem.addOnIds.length) continue

      const lineId = getLineId(storedItem.productId, addOnIds)
      const existingItem = itemsByLineId.get(lineId)
      const quantity = existingItem ? existingItem.quantity + storedItem.quantity : storedItem.quantity
      if (!Number.isSafeInteger(quantity)) continue

      itemsByLineId.set(lineId, {
        productId: storedItem.productId,
        addOnIds,
        quantity,
        lineId,
      })
    }

    return [...itemsByLineId.values()]
  } catch (error) {
    if (import.meta.env.DEV) console.warn('[cart] Stored cart could not be read.', error)
    try {
      window.localStorage.removeItem(storageKey)
    } catch (storageError) {
      if (import.meta.env.DEV) console.warn('[cart] Invalid stored cart could not be cleared.', storageError)
    }
    return []
  }
}

function getCurrentProduct(productId, productsById) {
  const product = productsById[productId]
  return product?.isPublished && !product.isArchived ? product : null
}

function getCurrentAddOns(product, addOnIds) {
  if (!product || !Array.isArray(addOnIds)) return []
  return addOnIds
    .map((id) => product.addOns.find((addOn) => addOn.id === id))
    .filter(Boolean)
}

function reconcileStoredItems(storedItems, productsById) {
  const reconciledItems = new Map()

  for (const storedItem of storedItems) {
    if (
      !storedItem
      || typeof storedItem.productId !== 'string'
      || !Array.isArray(storedItem.addOnIds)
      || storedItem.addOnIds.length > 20
      || !storedItem.addOnIds.every((id) => typeof id === 'string' && id.length > 0)
      || !Number.isSafeInteger(storedItem.quantity)
      || storedItem.quantity < 1
    ) {
      continue
    }

    const product = getCurrentProduct(storedItem.productId, productsById)
    if (!product || !Number.isFinite(product.price)) continue

    const addOnIds = [...new Set(storedItem.addOnIds)].sort()
    if (addOnIds.length !== storedItem.addOnIds.length) continue

    const addOns = getCurrentAddOns(product, addOnIds)
    if (
      addOns.length !== addOnIds.length
      || addOns.some((addOn) => !Number.isFinite(addOn.price))
    ) {
      continue
    }

    const lineId = getLineId(storedItem.productId, addOnIds)
    const existingItem = reconciledItems.get(lineId)
    const quantity = existingItem ? existingItem.quantity + storedItem.quantity : storedItem.quantity
    if (!Number.isSafeInteger(quantity)) continue

    reconciledItems.set(lineId, {
      productId: storedItem.productId,
      addOnIds,
      quantity,
      lineId,
    })
  }

  return [...reconciledItems.values()]
}

function isCurrentLineOrderable(item, productsById, canOrderProduct) {
  const product = getCurrentProduct(item.productId, productsById)
  if (!product || !Number.isFinite(product.price) || !canOrderProduct(item.productId)) return false

  const addOns = getCurrentAddOns(product, item.addOnIds)
  return addOns.length === item.addOnIds.length
    && addOns.every((addOn) => Number.isFinite(addOn.price))
}

function useCart(canOrderProduct, productsById, catalogState) {
  const [items, setItems] = useState(readStoredItems)

  useEffect(() => {
    if (catalogState !== 'ready') return

    const storedItems = reconcileStoredItems(items, productsById).map(({ productId, addOnIds, quantity }) => ({
      productId,
      addOnIds,
      quantity,
    }))

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(storedItems))
    } catch (error) {
      if (import.meta.env.DEV) console.warn('[cart] Cart could not be saved in this browser.', error)
    }
  }, [catalogState, items, productsById])

  function addItem(product, selectedAddOns = []) {
    if (!canOrderProduct(product.id)) return false

    const currentProduct = getCurrentProduct(product.id, productsById)
    if (!currentProduct || !Number.isFinite(currentProduct.price)) return false

    const addOnIds = selectedAddOns.map((addOn) => addOn.id)
    if (new Set(addOnIds).size !== addOnIds.length) return false

    const addOns = getCurrentAddOns(currentProduct, addOnIds)
    if (
      addOns.length !== addOnIds.length
      || addOns.some((addOn) => !Number.isFinite(addOn.price))
    ) {
      return false
    }

    const sortedAddOnIds = [...addOnIds].sort()
    const lineId = getLineId(product.id, sortedAddOnIds)

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => (
        getLineId(item.productId, item.addOnIds) === lineId
      ))
      if (existingItem) {
        return currentItems.map((item) => (
          item === existingItem ? { ...item, quantity: item.quantity + 1 } : item
        ))
      }

      return [...currentItems, {
        productId: product.id,
        addOnIds: sortedAddOnIds,
        quantity: 1,
        lineId,
      }]
    })
    return true
  }

  function increaseQuantity(lineId) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        getLineId(item.productId, item.addOnIds) === lineId
          && isCurrentLineOrderable(item, productsById, canOrderProduct)
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    )
  }

  function decreaseQuantity(lineId) {
    setItems((currentItems) =>
      currentItems.flatMap((item) => {
        if (getLineId(item.productId, item.addOnIds) !== lineId) return [item]
        if (item.quantity === 1) return []
        return [{ ...item, quantity: item.quantity - 1 }]
      }),
    )
  }

  function removeItem(lineId) {
    setItems((currentItems) => currentItems.filter(
      (item) => getLineId(item.productId, item.addOnIds) !== lineId,
    ))
  }

  const currentItems = useMemo(
    () => catalogState === 'ready' ? reconcileStoredItems(items, productsById) : items,
    [catalogState, items, productsById],
  )
  const displayItems = useMemo(() => currentItems.map((item) => {
    const product = getCurrentProduct(item.productId, productsById)
    const addOns = getCurrentAddOns(product, item.addOnIds)
    const missingAddOn = Boolean(product) && addOns.length !== item.addOnIds.length
    const hasUnknownPrice = Boolean(product) && !Number.isFinite(product.price) && !missingAddOn
    const hasCurrentPrice = Boolean(product)
      && Number.isFinite(product.price)
      && !missingAddOn
      && addOns.every((addOn) => Number.isFinite(addOn.price))

    const linePricing = hasCurrentPrice
      ? calculateCartLinePricing(product.price, addOns, item.quantity)
      : null

    return {
      ...item,
      lineId: getLineId(item.productId, item.addOnIds),
      name: product?.name ?? 'Unavailable product',
      productPrice: product?.price ?? null,
      addOns,
      addOnUnitPrice: linePricing?.addOnUnitPrice ?? null,
      unitPrice: linePricing?.unitPrice ?? null,
      lineTotal: linePricing?.lineTotal ?? null,
      priceLabel: hasUnknownPrice ? product.priceLabel : null,
      isPriceUnknown: hasUnknownPrice,
      isCatalogUnavailable: !product || missingAddOn || hasUnknownPrice || !hasCurrentPrice,
    }
  }), [currentItems, productsById])

  const itemCount = useMemo(
    () => currentItems.reduce((total, item) => total + item.quantity, 0),
    [currentItems],
  )
  const subtotal = useMemo(
    () => sumCartLineTotals(displayItems),
    [displayItems],
  )

  return {
    items: displayItems,
    itemCount,
    subtotal,
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  }
}

export default useCart
