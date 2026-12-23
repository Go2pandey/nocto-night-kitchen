import { useCallback, useEffect, useMemo, useState } from 'react'
import CustomerAuthContext from './CustomerAuthContext.js'
import { supabase, supabaseConfigError } from '../lib/supabase.js'

const pendingEmailKey = 'nocto-auth-pending-email'
const resendAvailableAtKey = 'nocto-auth-resend-available-at'
const resendCooldownMs = 60_000

function readStorage(key) {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function getCustomerAuthError(error, action) {
  const message = typeof error?.message === 'string' ? error.message.toLowerCase() : ''
  const code = typeof error?.code === 'string' ? error.code.toLowerCase() : ''

  if (error?.status === 429 || /rate.?limit|too many|over_email_send_rate_limit/.test(`${code} ${message}`)) {
    return 'Too many code requests. Wait a little before trying again.'
  }
  if (action === 'verify' && /expired|invalid.*(token|otp|code)|(?:token|otp|code).*invalid|bad_code/.test(`${code} ${message}`)) {
    return 'That code is invalid or expired. Request a new code and try again.'
  }
  if (action === 'send' && /invalid.*email|email.*invalid|email_address_invalid/.test(`${code} ${message}`)) {
    return 'Enter a valid email address and try again.'
  }
  if (action === 'verify') return 'We could not verify that code. Check it and try again.'
  if (action === 'send') return 'We could not send a sign-in code. Please try again.'
  return 'We could not sign you out. Please try again.'
}

function savePendingEmail(email) {
  try {
    window.sessionStorage.setItem(pendingEmailKey, email)
  } catch {
    throw new Error('This browser could not save the sign-in flow. Enable session storage and try again.')
  }
}

function saveResendAvailableAt(timestamp) {
  try {
    window.sessionStorage.setItem(resendAvailableAtKey, String(timestamp))
  } catch {
    return
  }
}

function clearStoredAuthFlow() {
  try {
    window.sessionStorage.removeItem(pendingEmailKey)
    window.sessionStorage.removeItem(resendAvailableAtKey)
  } catch {
    throw new Error('This browser could not clear the sign-in flow. Try again.')
  }
}

export function CustomerAuthProvider({ children }) {
  const [auth, setAuth] = useState({
    session: null,
    loading: Boolean(supabase),
    error: supabase ? null : supabaseConfigError,
  })
  const [pendingEmail, setPendingEmail] = useState(() => readStorage(pendingEmailKey) ?? '')
  const [resendAvailableAt, setResendAvailableAt] = useState(() => {
    const storedValue = Number(readStorage(resendAvailableAtKey))
    return Number.isFinite(storedValue) ? storedValue : 0
  })

  useEffect(() => {
    if (!supabase) return undefined

    let active = true
    let authChangeReceived = false
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authChangeReceived = true
      if (active) setAuth({ session, loading: false, error: null })
    })

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authChangeReceived) return
      if (error) {
        if (import.meta.env.DEV) console.error('[auth] Session restore failed.', error)
        setAuth({ session: null, loading: false, error: 'Your sign-in session could not be loaded.' })
        return
      }
      setAuth({ session: data.session, loading: false, error: null })
    }).catch((error) => {
      if (!active || authChangeReceived) return
      if (import.meta.env.DEV) console.error('[auth] Session restore failed.', error)
      setAuth({ session: null, loading: false, error: 'Your sign-in session could not be loaded.' })
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const requestEmailOtp = useCallback(async (emailInput) => {
    if (!supabase) throw new Error(supabaseConfigError)
    const email = typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a valid email address.')
    }

    savePendingEmail(email)
    setPendingEmail(email)
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      })
      if (error) throw error

      const nextResendAvailableAt = Date.now() + resendCooldownMs
      saveResendAvailableAt(nextResendAvailableAt)
      setResendAvailableAt(nextResendAvailableAt)
      return email
    } catch (error) {
      if (import.meta.env.DEV) console.error('[auth] Email code request failed.', error)
      throw new Error(getCustomerAuthError(error, 'send'), { cause: error })
    }
  }, [])

  const resendEmailOtp = useCallback(async () => {
    if (!supabase) throw new Error(supabaseConfigError)
    if (!pendingEmail) throw new Error('Enter your email address to request a sign-in code.')

    const secondsRemaining = Math.ceil((resendAvailableAt - Date.now()) / 1000)
    if (secondsRemaining > 0) {
      throw new Error(`Please wait ${secondsRemaining} seconds before requesting another code.`)
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: pendingEmail,
        options: { shouldCreateUser: true },
      })
      if (error) throw error

      const nextResendAvailableAt = Date.now() + resendCooldownMs
      saveResendAvailableAt(nextResendAvailableAt)
      setResendAvailableAt(nextResendAvailableAt)
    } catch (error) {
      if (import.meta.env.DEV) console.error('[auth] Email code resend failed.', error)
      throw new Error(getCustomerAuthError(error, 'send'), { cause: error })
    }
  }, [pendingEmail, resendAvailableAt])

  const verifyEmailOtp = useCallback(async (token) => {
    if (!supabase) throw new Error(supabaseConfigError)
    if (!pendingEmail) throw new Error('Your email address is missing. Return to sign in and request a new code.')
    if (typeof token !== 'string' || !/^\d{6}$/.test(token)) {
      throw new Error('Enter the six-digit code from your email.')
    }

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: pendingEmail,
        token,
        type: 'email',
      })
      if (error) throw error
      setPendingEmail('')
      setResendAvailableAt(0)
      try {
        clearStoredAuthFlow()
      } catch (storageError) {
        if (import.meta.env.DEV) console.warn('[auth] Could not clear the completed email sign-in flow.', storageError)
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('[auth] Email code verification failed.', error)
      throw new Error(getCustomerAuthError(error, 'verify'), { cause: error })
    }
  }, [pendingEmail])

  const clearPendingEmail = useCallback(() => {
    clearStoredAuthFlow()
    setPendingEmail('')
    setResendAvailableAt(0)
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) throw new Error(supabaseConfigError)
    const { error } = await supabase.auth.signOut()
    if (error) {
      if (import.meta.env.DEV) console.error('[auth] Sign out failed.', error)
      throw new Error(getCustomerAuthError(error, 'signout'))
    }
    setPendingEmail('')
    setResendAvailableAt(0)
    try {
      clearStoredAuthFlow()
    } catch (storageError) {
      if (import.meta.env.DEV) console.warn('[auth] Could not clear the signed-out email sign-in flow.', storageError)
    }
  }, [])

  const value = useMemo(() => ({
    ...auth,
    user: auth.session?.user ?? null,
    pendingEmail,
    resendAvailableAt,
    requestEmailOtp,
    resendEmailOtp,
    verifyEmailOtp,
    clearPendingEmail,
    signOut,
  }), [
    auth,
    pendingEmail,
    resendAvailableAt,
    requestEmailOtp,
    resendEmailOtp,
    verifyEmailOtp,
    clearPendingEmail,
    signOut,
  ])

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  )
}
