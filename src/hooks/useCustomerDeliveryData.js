import { useCallback, useEffect, useState } from 'react'
import { supabase, supabaseConfigError } from '../lib/supabase.js'
import { fetchCustomerAddresses } from '../services/customerAddresses.js'
import { fetchDeliveryLocations } from '../services/deliveryLocations.js'

function useCustomerDeliveryData(customerId) {
  const [reloadVersion, setReloadVersion] = useState(0)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!customerId || !supabase) return undefined

    let active = true
    let requestSequence = 0

    async function load() {
      const requestId = ++requestSequence
      try {
        const [addresses, locations] = await Promise.all([
          fetchCustomerAddresses(customerId),
          fetchDeliveryLocations(),
        ])
        if (!active || requestId !== requestSequence) return
        setResult({
          customerId,
          reloadVersion,
          state: 'ready',
          addresses,
          locations,
          error: '',
        })
      } catch (error) {
        if (!active || requestId !== requestSequence) return
        if (import.meta.env.DEV) console.error('[delivery address] Address and location data failed to load.', error)
        setResult({
          customerId,
          reloadVersion,
          state: 'error',
          addresses: [],
          locations: [],
          error: 'Saved addresses or current delivery settings could not be loaded.',
        })
      }
    }

    void load()
    const channel = supabase
      .channel(`customer-delivery-data-${customerId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'delivery_locations',
        select: ['id'],
      }, () => {
        void load()
      })
      .subscribe()
    const refreshOnFocus = () => {
      void load()
    }
    window.addEventListener('focus', refreshOnFocus)

    return () => {
      active = false
      window.removeEventListener('focus', refreshOnFocus)
      void supabase.removeChannel(channel)
    }
  }, [customerId, reloadVersion])

  const retry = useCallback(() => {
    setReloadVersion((version) => version + 1)
  }, [])

  if (!customerId) {
    return { addresses: [], locations: [], state: 'unauthenticated', error: '', retry }
  }
  if (!supabase) {
    return { addresses: [], locations: [], state: 'error', error: supabaseConfigError, retry }
  }
  if (result?.customerId !== customerId || result.reloadVersion !== reloadVersion) {
    return { addresses: [], locations: [], state: 'loading', error: '', retry }
  }

  return { ...result, retry }
}

export default useCustomerDeliveryData
