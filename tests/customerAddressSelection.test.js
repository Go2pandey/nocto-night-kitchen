import assert from 'node:assert/strict'
import test from 'node:test'
import { getInitialAddressId, resolveAddressPricing } from '../src/utils/customerAddressSelection.js'

const addresses = [
  { id: 'older', location_id: 'zone-a', is_default: false },
  { id: 'default', location_id: 'zone-b', is_default: true },
]

const locations = [
  {
    id: 'zone-b',
    is_serviceable: true,
    is_archived: false,
    delivery_charge: 25,
    minimum_order_value: 100,
    free_delivery_threshold: 300,
    delivery_charges_enabled: true,
  },
]

test('selects the saved default address before other addresses', () => {
  assert.equal(getInitialAddressId(addresses), 'default')
})

test('falls back to the first saved address when no default is present', () => {
  assert.equal(getInitialAddressId(addresses.map((address) => ({ ...address, is_default: false }))), 'older')
  assert.equal(getInitialAddressId([]), '')
})

test('uses current delivery-location settings for the selected address', () => {
  const result = resolveAddressPricing(addresses, locations, 'default', 120)

  assert.equal(result.state, 'ready')
  assert.equal(result.pricing.deliveryCharge, 25)
  assert.equal(result.pricing.total, 145)
})

test('exposes minimum-order shortfall from the selected location pricing', () => {
  const result = resolveAddressPricing(addresses, locations, 'default', 99)

  assert.equal(result.state, 'ready')
  assert.equal(result.pricing.canProceed, false)
  assert.equal(result.pricing.minimumOrderShortfall, 1)
})

test('does not calculate pricing for an unavailable or unknown location', () => {
  const unavailable = resolveAddressPricing(addresses, locations, 'older', 120)
  const unknownAddress = resolveAddressPricing(addresses, locations, 'missing', 120)

  assert.equal(unavailable.state, 'unavailable-location')
  assert.equal(unavailable.pricing, null)
  assert.equal(unknownAddress.state, 'missing-address')
  assert.equal(unknownAddress.pricing, null)
})
