import { useMemo, useState } from 'react'

function useCart(canOrderProduct, productsById) {
  const [items, setItems] = useState([])

  function addItem(product, addOns = []) {
    if (!canOrderProduct(product.id) || !Number.isFinite(product.price)) return false
    if (addOns.some((addOn) => !Number.isFinite(addOn.price))) return false

    const addOnIds = addOns.map((addOn) => addOn.id).sort()
    const lineId = `${product.id}:${addOnIds.join(',')}`
    const unitPrice = product.price + addOns.reduce((total, addOn) => total + addOn.price, 0)

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.lineId === lineId)
      if (existingItem) {
        return currentItems.map((item) =>
          item.lineId === lineId ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }

      return [
        ...currentItems,
        {
          lineId,
          productId: product.id,
          name: product.name,
          addOns,
          unitPrice,
          quantity: 1,
        },
      ]
    })
    return true
  }

  function increaseQuantity(lineId) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.lineId === lineId && canOrderProduct(item.productId)
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    )
  }

  function decreaseQuantity(lineId) {
    setItems((currentItems) =>
      currentItems.flatMap((item) => {
        if (item.lineId !== lineId) return [item]
        if (item.quantity === 1) return []
        return [{ ...item, quantity: item.quantity - 1 }]
      }),
    )
  }

  function removeItem(lineId) {
    setItems((currentItems) => currentItems.filter((item) => item.lineId !== lineId))
  }

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  )
  const displayItems = useMemo(() => items.map((item) => {
    const product = productsById[item.productId]
    const currentProduct = product && product.isPublished && !product.isArchived ? product : null
    const currentAddOns = item.addOns.map((previousAddOn) => (
      currentProduct?.addOns.find((addOn) => addOn.id === previousAddOn.id) ?? previousAddOn
    ))
    const missingAddOn = Boolean(currentProduct)
      && item.addOns.some((previousAddOn) => (
        !currentProduct.addOns.some((addOn) => addOn.id === previousAddOn.id)
      ))
    const hasCurrentPrice = currentProduct
      && Number.isFinite(currentProduct.price)
      && !missingAddOn
    const hasUnknownPrice = currentProduct && !Number.isFinite(currentProduct.price)
    const unitPrice = hasCurrentPrice
      ? currentProduct.price + currentAddOns.reduce((total, addOn) => total + addOn.price, 0)
      : hasUnknownPrice ? null : item.unitPrice

    return {
      ...item,
      name: currentProduct?.name ?? item.name,
      addOns: currentAddOns,
      unitPrice,
      priceLabel: hasUnknownPrice ? currentProduct.priceLabel : null,
      isPriceUnknown: Boolean(hasUnknownPrice),
      isCatalogUnavailable: !currentProduct || missingAddOn || Boolean(hasUnknownPrice),
    }
  }), [items, productsById])
  const subtotal = useMemo(
    () => displayItems.reduce(
      (total, item) => Number.isFinite(item.unitPrice) ? total + item.unitPrice * item.quantity : total,
      0,
    ),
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
