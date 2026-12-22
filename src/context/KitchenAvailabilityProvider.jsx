import { useCallback, useEffect, useMemo, useState } from 'react'
import KitchenAvailabilityContext from './KitchenAvailabilityContext.js'
import { supabase, supabaseConfigError } from '../lib/supabase.js'

const allowedStatuses = new Set(['LIVE', 'OFFLINE'])

function isValidStatus(status) {
  return allowedStatuses.has(status)
}

function errorMessage(error, fallback) {
  return error instanceof Error ? error.message : fallback
}

export function KitchenAvailabilityProvider({ children }) {
  const [availability, setAvailability] = useState(() => ({
    status: null,
    connectionState: supabase ? 'loading' : 'error',
    error: supabaseConfigError,
    updatedAt: null,
  }))

  useEffect(() => {
    if (!supabase) return undefined

    let active = true
    let realtimeConnected = false
    let realtimeUpdatedAt = null
    let loadRequest = 0

    async function loadStatus() {
      const request = ++loadRequest
      try {
        const { data, error } = await supabase
          .from('kitchen_availability')
          .select('status, updated_at')
          .eq('id', true)
          .maybeSingle()

        if (!active || request !== loadRequest) return
        if (error) {
          setAvailability((current) => ({
            ...current,
            connectionState: 'error',
            error: error.message,
          }))
          return
        }

        if (!data || !isValidStatus(data.status)) {
          setAvailability((current) => ({
            ...current,
            connectionState: 'error',
            error: 'The kitchen availability record is missing or invalid.',
          }))
          return
        }

        setAvailability((current) => ({
          status: realtimeUpdatedAt ? current.status : data.status,
          connectionState: realtimeConnected ? 'connected' : 'error',
          error: realtimeConnected ? null : 'The realtime connection is not active.',
          updatedAt: realtimeUpdatedAt ? current.updatedAt : data.updated_at,
        }))
      } catch (error) {
        if (!active || request !== loadRequest) return
        setAvailability((current) => ({
          ...current,
          connectionState: 'error',
          error: errorMessage(error, 'Unable to load kitchen availability.'),
        }))
      }
    }

    const channel = supabase
      .channel('kitchen-availability')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'kitchen_availability',
          filter: 'id=eq.true',
        },
        (payload) => {
          if (!active) return
          const row = payload.new

          if (!row || !isValidStatus(row.status)) {
            setAvailability((current) => ({
              ...current,
              connectionState: 'error',
              error: 'The kitchen availability record is missing or invalid.',
            }))
            return
          }

          realtimeUpdatedAt = row.updated_at
          setAvailability({
            status: row.status,
            connectionState: realtimeConnected ? 'connected' : 'loading',
            error: null,
            updatedAt: row.updated_at,
          })
        },
      )
      .subscribe((state) => {
        if (!active) return

        if (state === 'SUBSCRIBED') {
          realtimeConnected = true
          setAvailability((current) => ({
            ...current,
            connectionState: 'loading',
            error: null,
          }))
          void loadStatus()
        } else if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(state)) {
          realtimeConnected = false
          setAvailability((current) => ({
            ...current,
            connectionState: 'error',
            error: 'The realtime connection was lost. Ordering is disabled until availability is verified.',
          }))
        }
      })

    return () => {
      active = false
      realtimeConnected = false
      void supabase.removeChannel(channel)
    }
  }, [])

  const updateStatus = useCallback(async (status) => {
    if (!supabase) throw new Error(supabaseConfigError)
    if (!isValidStatus(status)) throw new Error('Choose LIVE or OFFLINE.')

    const { data, error } = await supabase
      .from('kitchen_availability')
      .update({ status })
      .eq('id', true)
      .select('status, updated_at')
      .single()

    if (error) throw error
    if (!data || !isValidStatus(data.status)) {
      throw new Error('Supabase did not confirm the kitchen availability update.')
    }

    setAvailability((current) => ({
      ...current,
      status: data.status,
      updatedAt: data.updated_at,
      error: current.connectionState === 'connected' ? null : current.error,
    }))
  }, [])

  const value = useMemo(() => ({
    ...availability,
    canOrder: availability.connectionState === 'connected' && availability.status === 'LIVE',
    updateStatus,
  }), [availability, updateStatus])

  return (
    <KitchenAvailabilityContext.Provider value={value}>
      {children}
    </KitchenAvailabilityContext.Provider>
  )
}
