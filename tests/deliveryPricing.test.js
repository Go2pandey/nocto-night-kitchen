import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateDeliveryPricing } from '../src/utils/deliveryPricing.js'

function pricing(overrides = {}) {
  return {
    delivery_charge: 35,
    minimum_order_value: 100,
    free_delivery_threshold: 500,
    delivery_charges_enabled: true,
    ...overrides,
  }
}

test('blocks a subtotal below the location minimum order value', () => {
  const result = calculateDeliveryPricing(99, pricing())

  assert.equal(result.minimumOrderMet, false)
  assert.equal(result.canProceed, false)
  assert.equal(result.minimumOrderShortfall, 1)
  assert.equal(result.deliveryCharge, 35)
  assert.equal(result.total, 134)
})

test('allows an order exactly at the minimum order value', () => {
  const result = calculateDeliveryPricing(100, pricing())

  assert.equal(result.minimumOrderMet, true)
  assert.equal(result.canProceed, true)
  assert.equal(result.minimumOrderShortfall, 0)
})

test('waives delivery at the exact free-delivery threshold', () => {
  const result = calculateDeliveryPricing(500, pricing())

  assert.equal(result.deliveryCharge, 0)
  assert.equal(result.total, 500)
})

test('does not charge delivery when charges are disabled', () => {
  const result = calculateDeliveryPricing(200, pricing({ delivery_charges_enabled: false }))

  assert.equal(result.deliveryCharge, 0)
  assert.equal(result.total, 200)
})

test('handles a configured zero delivery charge', () => {
  const result = calculateDeliveryPricing(
    200,
    pricing({ delivery_charge: 0, free_delivery_threshold: null }),
  )

  assert.equal(result.deliveryCharge, 0)
  assert.equal(result.total, 200)
})

test('applies the charge when the free-delivery threshold is disabled', () => {
  const result = calculateDeliveryPricing(200, pricing({ free_delivery_threshold: null }))

  assert.equal(result.deliveryCharge, 35)
  assert.equal(result.total, 235)
})

test('treats zero minimum and zero threshold as configured values', () => {
  const result = calculateDeliveryPricing(0, pricing({
    minimum_order_value: 0,
    free_delivery_threshold: 0,
  }))

  assert.equal(result.minimumOrderMet, true)
  assert.equal(result.canProceed, true)
  assert.equal(result.minimumOrderShortfall, 0)
  assert.equal(result.deliveryCharge, 0)
  assert.equal(result.total, 0)
})

test('calculates INR fractional amounts in paise without floating-point drift', () => {
  const result = calculateDeliveryPricing('125.50', pricing({
    delivery_charge: '35.25',
    minimum_order_value: '100.00',
    free_delivery_threshold: null,
  }))

  assert.equal(result.deliveryCharge, 35.25)
  assert.equal(result.total, 160.75)
})

test('rejects negative values and invalid charge-enabled flags', () => {
  assert.throws(() => calculateDeliveryPricing(-1, pricing()), RangeError)
  assert.throws(() => calculateDeliveryPricing(100, pricing({ delivery_charge: -1 })), RangeError)
  assert.throws(
    () => calculateDeliveryPricing(100, pricing({ delivery_charges_enabled: 0 })),
    TypeError,
  )
})
