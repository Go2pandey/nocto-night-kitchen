import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  getInitialAddressId,
  readSelectedAddressId,
  storeSelectedAddressId,
} from '../utils/customerAddressSelection.js'

function useDeliveryAddressSelection(addresses, dataState) {
  const [storedSelectionId, setStoredSelectionId] = useState(readSelectedAddressId)
  const selectedAddressId = useMemo(() => {
    if (dataState !== 'ready') return storedSelectionId

    const storedAddressIsValid = addresses.some((address) => address.id === storedSelectionId)
    return storedAddressIsValid ? storedSelectionId : getInitialAddressId(addresses)
  }, [addresses, dataState, storedSelectionId])

  useEffect(() => {
    if (
      dataState === 'ready'
      && storedSelectionId
      && !addresses.some((address) => address.id === storedSelectionId)
    ) {
      storeSelectedAddressId('')
    }
  }, [addresses, dataState, storedSelectionId])

  const selectAddress = useCallback((addressId) => {
    setStoredSelectionId(addressId)
    storeSelectedAddressId(addressId)
  }, [])

  return { selectedAddressId, selectAddress }
}

export default useDeliveryAddressSelection
