import { useCallback, useEffect, useMemo, useState } from 'react'
import KitchenAvailabilityContext from './KitchenAvailabilityContext.js'
import { supabase, supabaseConfigError } from '../lib/supabase.js'

function isValidSettings(row) {
  return row
    && typeof row.is_live === 'boolean'
    && (row.closure_message === null || typeof row.closure_message === 'string')
}

function isValidProductAvailability(row) {
  return row
    && typeof row.product_id === 'string'
    && row.product_id.length > 0
    && ['available', 'sold_out'].includes(row.status)
}

function logAvailabilityError(context, error) {
  if (import.meta.env.DEV) {
    console.error(`[availability] ${context}`, error)
  }
}

export function KitchenAvailabilityProvider({ children }) {
  const [availability, setAvailability] = useState(() => ({
    isLive: null,
    closureMessage: null,
    connectionState: supabase ? 'loading' : 'error',
    error: supabaseConfigError,
    updatedAt: null,
    productAvailability: {},
    productAvailabilityState: supabase ? 'loading' : 'error',
    productAvailabilityError: supabaseConfigError,
  }))

  useEffect(() => {
    if (!supabase) return undefined

    let active = true
    let realtimeConnected = false
    let realtimeUpdatedAt = null
    let loadRequest = 0
    let productRealtimeVersion = 0
    const productRealtimeChanges = new Map()

    async function loadSettings() {
      const request = ++loadRequest
      const productVersionAtRequest = productRealtimeVersion
      try {
        const [settingsResult, productsResult] = await Promise.all([
          supabase
            .from('kitchen_settings')
            .select('is_live, closure_message, updated_at')
            .eq('id', true)
            .maybeSingle(),
          supabase
            .from('product_availability')
            .select('product_id, status, updated_at'),
        ])

        if (!active || request !== loadRequest) return
        if (settingsResult.error) {
          logAvailabilityError('Kitchen settings load failed.', settingsResult.error)
          setAvailability((current) => ({
            ...current,
            connectionState: 'error',
            error: 'Kitchen availability could not be verified.',
          }))
        } else if (!isValidSettings(settingsResult.data)) {
          setAvailability((current) => ({
            ...current,
            connectionState: 'error',
            error: 'The kitchen settings record is missing or invalid.',
          }))
        } else {
          setAvailability((current) => ({
            ...current,
            isLive: realtimeUpdatedAt ? current.isLive : settingsResult.data.is_live,
            closureMessage: realtimeUpdatedAt ? current.closureMessage : settingsResult.data.closure_message,
            connectionState: realtimeConnected ? 'connected' : 'error',
            error: realtimeConnected ? null : 'The realtime connection is not active.',
            updatedAt: realtimeUpdatedAt ? current.updatedAt : settingsResult.data.updated_at,
          }))
        }

        if (productsResult.error) {
          logAvailabilityError('Product availability load failed.', productsResult.error)
          setAvailability((current) => ({
            ...current,
            productAvailability: {},
            productAvailabilityState: 'error',
            productAvailabilityError: 'Product availability could not be verified.',
          }))
          return
        }

        const productAvailability = {}
        for (const row of productsResult.data ?? []) {
          if (isValidProductAvailability(row)) {
            productAvailability[row.product_id] = row.status
          }
        }

        for (const [productId, change] of productRealtimeChanges) {
          if (change.version <= productVersionAtRequest) continue
          if (change.status) {
            productAvailability[productId] = change.status
          } else {
            delete productAvailability[productId]
          }
        }

        setAvailability((current) => ({
          ...current,
          productAvailability,
          productAvailabilityState: 'ready',
          productAvailabilityError: null,
        }))
      } catch (error) {
        if (!active || request !== loadRequest) return
        logAvailabilityError('Kitchen availability load failed.', error)
        setAvailability((current) => ({
          ...current,
          connectionState: 'error',
          error: 'Kitchen availability could not be verified.',
          productAvailability: {},
          productAvailabilityState: 'error',
          productAvailabilityError: 'Product availability could not be verified.',
        }))
      }
    }

    const channel = supabase
      .channel('kitchen-settings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'kitchen_settings',
          filter: 'id=eq.true',
        },
        (payload) => {
          if (!active) return
          const row = payload.new

          if (!isValidSettings(row)) {
            setAvailability((current) => ({
              ...current,
              connectionState: 'error',
              error: 'The kitchen settings record is missing or invalid.',
            }))
            return
          }

          realtimeUpdatedAt = row.updated_at
          setAvailability((current) => ({
            ...current,
            isLive: row.is_live,
            closureMessage: row.closure_message,
            connectionState: realtimeConnected ? 'connected' : 'loading',
            error: null,
            updatedAt: row.updated_at,
          }))
        },
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'product_availability',
        },
        (payload) => {
          if (!active) return

          const row = payload.eventType === 'DELETE' ? payload.old : payload.new
          if (typeof row?.product_id !== 'string' || row.product_id.length === 0) return

          const productId = row.product_id
          const status = payload.eventType !== 'DELETE' && isValidProductAvailability(row)
            ? row.status
            : null
          productRealtimeVersion += 1
          productRealtimeChanges.set(productId, {
            version: productRealtimeVersion,
            status,
          })

          setAvailability((current) => {
            const productAvailability = { ...current.productAvailability }
            if (status) {
              productAvailability[productId] = status
            } else {
              delete productAvailability[productId]
            }

            return {
              ...current,
              productAvailability,
              productAvailabilityError: current.productAvailabilityState === 'ready'
                ? null
                : current.productAvailabilityError,
            }
          })
        },
      )
      .subscribe((state) => {
        if (!active) return

        if (state === 'SUBSCRIBED') {
          realtimeConnected = true
          realtimeUpdatedAt = null
          productRealtimeVersion = 0
          productRealtimeChanges.clear()
          setAvailability((current) => ({
            ...current,
            connectionState: 'loading',
            error: null,
            productAvailabilityState: 'loading',
            productAvailabilityError: null,
          }))
          void loadSettings()
        } else if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(state)) {
          realtimeConnected = false
          setAvailability((current) => ({
            ...current,
            connectionState: 'error',
            error: 'The realtime connection was lost. Ordering is disabled until availability is verified.',
            productAvailabilityState: 'error',
            productAvailabilityError: 'The realtime connection was lost. Product availability cannot be verified.',
          }))
        }
      })

    return () => {
      active = false
      realtimeConnected = false
      void supabase.removeChannel(channel)
    }
  }, [])

  const updateSettings = useCallback(async (settings) => {
    if (!supabase) throw new Error(supabaseConfigError)

    const update = {}
    if ('isLive' in settings) {
      if (typeof settings.isLive !== 'boolean') {
        throw new Error('Kitchen availability must be LIVE or OFFLINE.')
      }
      update.is_live = settings.isLive
    }
    if ('closureMessage' in settings) {
      if (settings.closureMessage !== null && typeof settings.closureMessage !== 'string') {
        throw new Error('Closure message must be text or empty.')
      }
      const message = settings.closureMessage?.trim() || null
      if (message && message.length > 500) {
        throw new Error('Closure message must be 500 characters or fewer.')
      }
      update.closure_message = message
    }
    if (Object.keys(update).length === 0) {
      throw new Error('No kitchen settings were provided to update.')
    }

    const { data, error } = await supabase
      .from('kitchen_settings')
      .update(update)
      .eq('id', true)
      .select('is_live, closure_message, updated_at')
      .single()

    if (error) throw error
    if (!isValidSettings(data)) {
      throw new Error('Supabase did not confirm the kitchen settings update.')
    }

    setAvailability((current) => ({
      ...current,
      isLive: data.is_live,
      closureMessage: data.closure_message,
      updatedAt: data.updated_at,
      error: current.connectionState === 'connected' ? null : current.error,
    }))
  }, [])

  const updateProductAvailability = useCallback(async (productId, status) => {
    if (!supabase) throw new Error(supabaseConfigError)
    if (typeof productId !== 'string' || productId.trim().length === 0) {
      throw new Error('A valid product ID is required.')
    }
    if (status !== 'available' && status !== 'sold_out') {
      throw new Error('Product availability must be available or sold out.')
    }

    const { data, error } = await supabase
      .from('product_availability')
      .update({ status })
      .eq('product_id', productId)
      .select('product_id, status, updated_at')
      .maybeSingle()

    if (error) throw new Error(`Unable to save product availability: ${error.message}`)
    if (!isValidProductAvailability(data)) {
      throw new Error(
        'Supabase did not confirm this update. Check that the product availability migration is applied and your account is allowlisted.',
      )
    }

    setAvailability((current) => {
      const productAvailability = {
        ...current.productAvailability,
        [data.product_id]: data.status,
      }

      return {
        ...current,
        productAvailability,
        productAvailabilityError: current.productAvailabilityState === 'ready'
          ? null
          : current.productAvailabilityError,
      }
    })
  }, [])

  const canOrderProduct = useCallback((productId) => (
    availability.connectionState === 'connected'
      && availability.isLive === true
      && availability.productAvailabilityState === 'ready'
      && availability.productAvailability[productId] === 'available'
  ), [availability])

  const value = useMemo(() => ({
    ...availability,
    status: availability.isLive === null ? null : availability.isLive ? 'LIVE' : 'OFFLINE',
    canOrder: availability.connectionState === 'connected' && availability.isLive === true,
    canOrderProduct,
    updateSettings,
    updateProductAvailability,
  }), [availability, canOrderProduct, updateSettings, updateProductAvailability])

  return (
    <KitchenAvailabilityContext.Provider value={value}>
      {children}
    </KitchenAvailabilityContext.Provider>
  )
}
