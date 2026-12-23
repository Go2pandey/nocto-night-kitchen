import { calculateDeliveryPricing } from './deliveryPricing.js'

const selectedAddressStorageKey = 'nocto-selected-delivery-address-v1'

export function getInitialAddressId(addresses) {
  return addresses.find((address) => address.is_default === true)?.id
    ?? addresses[0]?.id
    ?? ''
}

export function readSelectedAddressId() {
  try {
    return window.sessionStorage.getItem(selectedAddressStorageKey) ?? ''
  } catch (error) {
    if (import.meta.env.DEV) console.warn('[delivery address] Selected address could not be read.', error)
    return ''
  }
}

export function storeSelectedAddressId(addressId) {
  try {
    if (addressId) {
      window.sessionStorage.setItem(selectedAddressStorageKey, addressId)
    } else {
      window.sessionStorage.removeItem(selectedAddressStorageKey)
    }
  } catch (error) {
    if (import.meta.env.DEV) console.warn('[delivery address] Selected address could not be saved.', error)
  }
}

export function resolveAddressPricing(addresses, locations, addressId, subtotal) {
  const address = addresses.find((item) => item.id === addressId)
  if (!address) return { state: 'missing-address', address: null, location: null, pricing: null }

  const location = locations.find((item) => item.id === address.location_id)
  if (!location || location.is_serviceable !== true || location.is_archived === true) {
    return { state: 'unavailable-location', address, location: location ?? null, pricing: null }
  }

  return {
    state: 'ready',
    address,
    location,
    pricing: calculateDeliveryPricing(subtotal, location),
  }
}
