import { useCallback, useEffect, useMemo, useState } from 'react'
import KitchenAvailabilityContext from './KitchenAvailabilityContext.js'
import { supabase, supabaseConfigError } from '../lib/supabase.js'

function isValidSettings(row) {
  return row
    && typeof row.is_live === 'boolean'
    && (row.closure_message === null || typeof row.closure_message === 'string')
}

function errorMessage(error, fallback) {
  return error instanceof Error ? error.message : fallback
}

export function KitchenAvailabilityProvider({ children }) {
  const [availability, setAvailability] = useState(() => ({
    isLive: null,
    closureMessage: null,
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

    async function loadSettings() {
      const request = ++loadRequest
      try {
        const { data, error } = await supabase
          .from('kitchen_settings')
          .select('is_live, closure_message, updated_at')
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

        if (!isValidSettings(data)) {
          setAvailability((current) => ({
            ...current,
            connectionState: 'error',
            error: 'The kitchen settings record is missing or invalid.',
          }))
          return
        }

        setAvailability((current) => ({
          isLive: realtimeUpdatedAt ? current.isLive : data.is_live,
          closureMessage: realtimeUpdatedAt ? current.closureMessage : data.closure_message,
          connectionState: realtimeConnected ? 'connected' : 'error',
          error: realtimeConnected ? null : 'The realtime connection is not active.',
          updatedAt: realtimeUpdatedAt ? current.updatedAt : data.updated_at,
        }))
      } catch (error) {
        if (!active || request !== loadRequest) return
        setAvailability((current) => ({
          ...current,
          connectionState: 'error',
          error: errorMessage(error, 'Unable to load kitchen settings.'),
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
          setAvailability({
            isLive: row.is_live,
            closureMessage: row.closure_message,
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
          realtimeUpdatedAt = null
          setAvailability((current) => ({
            ...current,
            connectionState: 'loading',
            error: null,
          }))
          void loadSettings()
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

  const value = useMemo(() => ({
    ...availability,
    status: availability.isLive === null ? null : availability.isLive ? 'LIVE' : 'OFFLINE',
    canOrder: availability.connectionState === 'connected' && availability.isLive === true,
    updateSettings,
  }), [availability, updateSettings])

  return (
    <KitchenAvailabilityContext.Provider value={value}>
      {children}
    </KitchenAvailabilityContext.Provider>
  )
}
