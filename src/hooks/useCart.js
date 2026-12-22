import { useMemo, useState } from 'react'

function useCart(canOrder) {
  const [items, setItems] = useState([])

  function addItem(product, addOns = []) {
    if (!canOrder || !Number.isSafeInteger(product.price)) return false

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
    if (!canOrder) return
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.lineId === lineId ? { ...item, quantity: item.quantity + 1 } : item,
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
  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
    [items],
  )

  return {
    items,
    itemCount,
    subtotal,
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  }
}

export default useCart
