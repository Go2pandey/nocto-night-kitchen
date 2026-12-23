export function calculateCartLinePricing(productPrice, addOns, quantity) {
  const addOnUnitPrice = addOns.reduce((total, addOn) => total + addOn.price, 0)
  const unitPrice = productPrice + addOnUnitPrice

  return {
    addOnUnitPrice,
    unitPrice,
    lineTotal: unitPrice * quantity,
  }
}

export function sumCartLineTotals(items) {
  return items.reduce(
    (total, item) => Number.isFinite(item.unitPrice) ? total + item.lineTotal : total,
    0,
  )
}
