import { useEffect, useState } from 'react'
import KitchenAvailabilityBanner from './KitchenAvailabilityBanner.jsx'
import Brand from './Brand.jsx'
import { useKitchenAvailability } from '../context/useKitchenAvailability.js'
import { supabase, supabaseConfigError } from '../lib/supabase.js'

function AdminDashboard() {
  const [authState, setAuthState] = useState(() => ({
    loading: Boolean(supabase),
    session: null,
    error: supabaseConfigError,
  }))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [allowlistCheck, setAllowlistCheck] = useState({ userId: null, status: 'idle', error: '' })
  const [closureDraft, setClosureDraft] = useState(null)
  const { connectionState, isLive, closureMessage, updateSettings } = useKitchenAvailability()
  const userId = authState.session?.user?.id ?? null
  const currentAllowlistCheck = allowlistCheck.userId === userId ? allowlistCheck : null
  const isAdmin = currentAllowlistCheck?.status === 'authorized'

  useEffect(() => {
    if (!supabase) return undefined

    let active = true
    let authChangeReceived = false
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authChangeReceived = true
      if (active) setAuthState({ loading: false, session, error: '' })
    })

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (authChangeReceived) return
      if (error) {
        setAuthState({ loading: false, session: null, error: error.message })
      } else {
        setAuthState({ loading: false, session: data.session, error: '' })
      }
    }).catch((error) => {
      if (!active || authChangeReceived) return
      setAuthState({
        loading: false,
        session: null,
        error: error instanceof Error ? error.message : 'Unable to verify the admin session.',
      })
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!supabase || !userId) return undefined

    let active = true
    supabase.rpc('is_kitchen_admin').then(({ data, error }) => {
      if (!active) return
      if (error) {
        setAllowlistCheck({ userId, status: 'error', error: error.message })
      } else {
        setAllowlistCheck({
          userId,
          status: data === true ? 'authorized' : 'denied',
          error: '',
        })
      }
    }).catch((error) => {
      if (!active) return
      setAllowlistCheck({
        userId,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unable to verify the admin allowlist.',
      })
    })

    return () => {
      active = false
    }
  }, [userId])

  async function handleSignIn(event) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setActionError('')

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setActionError(error.message)
        return
      }
      setPassword('')
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to sign in.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSignOut() {
    if (!supabase) return
    setBusy(true)
    setActionError('')
    try {
      const { error } = await supabase.auth.signOut()
      if (error) setActionError(error.message)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to sign out.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSaveClosureMessage() {
    setBusy(true)
    setActionError('')
    setNotice('')
    try {
      const message = (closureDraft ?? closureMessage ?? '').trim() || null
      await updateSettings({ closureMessage: message })
      setClosureDraft(message ?? '')
      setNotice('Closure message saved.')
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to save the closure message.')
    } finally {
      setBusy(false)
    }
  }

  async function handleStatusChange(nextIsLive) {
    const nextStatus = nextIsLive ? 'LIVE' : 'OFFLINE'
    const prompt = nextIsLive
      ? 'Set the kitchen LIVE now? Customers will be able to add items to their carts.'
      : 'Set the kitchen OFFLINE now? New cart additions will be disabled.'
    if (!window.confirm(prompt)) return

    setBusy(true)
    setActionError('')
    setNotice('')
    try {
      const nextClosureMessage = nextIsLive
        ? null
        : (closureDraft ?? closureMessage ?? '').trim() || null
      await updateSettings({ isLive: nextIsLive, closureMessage: nextClosureMessage })
      setClosureDraft(nextClosureMessage ?? '')
      setNotice(`Kitchen status saved as ${nextStatus}.`)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to update kitchen settings.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#090a0d] px-5 py-10 text-[#f5efe6] sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <a href="/" aria-label="NOCTO Night Kitchen home" className="inline-flex">
          <Brand />
        </a>
        <div className="mt-10 rounded-3xl border border-white/10 bg-[#111216] p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f8783b]">Admin dashboard</p>
          <h1 className="mt-3 font-display text-3xl font-semibold">Kitchen availability</h1>
          <p className="mt-2 text-sm leading-6 text-[#a9a198]">
            This global status is shared with every customer and is not tied to business hours.
          </p>

          <div className="mt-7">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c7beb5]">
              Current kitchen status
            </p>
            <KitchenAvailabilityBanner />
          </div>

          {authState.loading ? (
            <p role="status" className="mt-7 text-sm text-[#c7beb5]">Verifying admin session…</p>
          ) : authState.error ? (
            <p role="alert" className="mt-7 rounded-xl border border-rose-400/30 bg-rose-950/30 p-4 text-sm text-rose-200">
              Supabase authentication is unavailable: {authState.error}
            </p>
          ) : !authState.session ? (
            <form onSubmit={handleSignIn} className="mt-8 space-y-4">
              <h2 className="font-display text-xl font-semibold">Admin sign in</h2>
              <label className="block text-sm text-[#d7cec4]">
                Email
                <input
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-[#f5efe6] outline-none focus:border-[#f8783b]"
                />
              </label>
              <label className="block text-sm text-[#d7cec4]">
                Password
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-[#f5efe6] outline-none focus:border-[#f8783b]"
                />
              </label>
              {actionError && <p role="alert" className="text-sm text-rose-200">{actionError}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-[#f8783b] px-5 py-3.5 text-sm font-bold text-[#17100d] transition-colors hover:bg-[#ff9867] disabled:cursor-wait disabled:opacity-60"
              >
                {busy ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          ) : !currentAllowlistCheck || currentAllowlistCheck.status === 'idle' ? (
            <p role="status" className="mt-7 text-sm text-[#c7beb5]">Verifying admin allowlist…</p>
          ) : currentAllowlistCheck.status === 'error' ? (
            <p role="alert" className="mt-7 rounded-xl border border-rose-400/30 bg-rose-950/30 p-4 text-sm text-rose-200">
              Unable to verify admin permissions: {currentAllowlistCheck.error}
            </p>
          ) : !isAdmin ? (
            <div className="mt-8 rounded-xl border border-amber-400/30 bg-amber-950/20 p-4">
              <p role="alert" className="text-sm text-amber-100">
                This account is not on the kitchen admin allowlist. Kitchen controls are unavailable.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleSignOut}
                className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-[#f5efe6] disabled:opacity-60"
              >
                Sign out
              </button>
            </div>
          ) : (
            <section aria-labelledby="availability-control-heading" className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 id="availability-control-heading" className="font-display text-xl font-semibold">Kitchen control</h2>
                  <p className="mt-1 text-xs text-[#a9a198]">
                    Signed in as {authState.session.user.email}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSignOut}
                  className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#d7cec4] hover:border-white/30 disabled:opacity-60"
                >
                  Sign out
                </button>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={busy || (connectionState === 'connected' && isLive === true)}
                  aria-pressed={connectionState === 'connected' && isLive === true}
                  onClick={() => handleStatusChange(true)}
                  className="rounded-xl border border-emerald-400/30 bg-emerald-950/20 px-5 py-4 text-left font-bold text-emerald-200 transition-colors hover:bg-emerald-950/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Go Live
                </button>
                <button
                  type="button"
                  disabled={busy || (connectionState === 'connected' && isLive === false)}
                  aria-pressed={connectionState === 'connected' && isLive === false}
                  onClick={() => handleStatusChange(false)}
                  className="rounded-xl border border-amber-400/30 bg-amber-950/20 px-5 py-4 text-left font-bold text-amber-200 transition-colors hover:bg-amber-950/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Go Offline
                </button>
              </div>

              <label className="mt-7 block text-sm font-semibold text-[#d7cec4]">
                Optional closure message
                <textarea
                  rows={3}
                  maxLength={500}
                  value={closureDraft ?? closureMessage ?? ''}
                  onChange={(event) => setClosureDraft(event.target.value)}
                  placeholder="For example: We’ll reopen shortly."
                  className="mt-2 w-full resize-y rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
                />
                <span className="mt-1 block text-right text-xs font-normal text-[#817b73]">
                  {(closureDraft ?? closureMessage ?? '').length}/500
                </span>
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveClosureMessage}
                className="mt-3 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-[#d7cec4] transition-colors hover:border-white/30 disabled:cursor-wait disabled:opacity-50"
              >
                {busy ? 'Saving…' : 'Save closure message'}
              </button>
              {notice && <p role="status" className="mt-4 text-sm text-emerald-200">{notice}</p>}
              {actionError && <p role="alert" className="mt-4 text-sm text-rose-200">{actionError}</p>}
            </section>
          )}
        </div>
      </div>
    </main>
  )
}

export default AdminDashboard
