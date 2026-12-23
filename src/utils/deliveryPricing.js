function normalizeAmount(value, fieldName, { nullable = false } = {}) {
  if (nullable && value === null) return null

  const amount = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    throw new RangeError(`${fieldName} must be a non-negative amount.`)
  }
  const minorUnits = Math.round(amount * 100)
  if (!Number.isSafeInteger(minorUnits) || Math.abs(amount * 100 - minorUnits) > 0.000001) {
    throw new RangeError(`${fieldName} must be a valid INR amount with at most two decimal places.`)
  }
  return minorUnits
}

export function calculateDeliveryPricing(cartSubtotal, locationPricing) {
  const subtotalPaise = normalizeAmount(cartSubtotal, 'Cart subtotal')
  if (!locationPricing || typeof locationPricing.delivery_charges_enabled !== 'boolean') {
    throw new TypeError('Delivery pricing settings are invalid.')
  }

  const deliveryChargeSettingPaise = normalizeAmount(locationPricing.delivery_charge, 'Delivery charge')
  const minimumOrderValuePaise = normalizeAmount(
    locationPricing.minimum_order_value,
    'Minimum order value',
  )
  const freeDeliveryThresholdPaise = normalizeAmount(
    locationPricing.free_delivery_threshold,
    'Free delivery threshold',
    { nullable: true },
  )
  const thresholdReached = freeDeliveryThresholdPaise !== null
    && subtotalPaise >= freeDeliveryThresholdPaise
  const deliveryChargePaise = !locationPricing.delivery_charges_enabled || thresholdReached
    ? 0
    : deliveryChargeSettingPaise
  const totalPaise = subtotalPaise + deliveryChargePaise
  const minimumOrderMet = subtotalPaise >= minimumOrderValuePaise

  if (!Number.isSafeInteger(totalPaise)) {
    throw new RangeError('Calculated total is outside the supported amount range.')
  }

  return {
    subtotal: subtotalPaise / 100,
    minimumOrderValue: minimumOrderValuePaise / 100,
    minimumOrderMet,
    canProceed: minimumOrderMet,
    minimumOrderShortfall: Math.max(0, minimumOrderValuePaise - subtotalPaise) / 100,
    deliveryCharge: deliveryChargePaise / 100,
    total: totalPaise / 100,
  }
}
