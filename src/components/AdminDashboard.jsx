import { useEffect, useState } from 'react'
import AdminKitchenManagement from './AdminKitchenManagement.jsx'
import AdminDeliveryLocations from './AdminDeliveryLocations.jsx'
import AdminLayout from './AdminLayout.jsx'
import AdminMenuManager from './AdminMenuManager.jsx'
import AdminOverview from './AdminOverview.jsx'
import Brand from './Brand.jsx'
import { useCustomerAuth } from '../context/useCustomerAuth.js'
import { supabase } from '../lib/supabase.js'

function AdminMessage({ children, role = 'status' }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#090a0d] px-5 py-10 text-[#f5efe6]">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#111216] p-6 sm:p-9">
        <a href="/" aria-label="NOCTO Night Kitchen home" className="inline-flex">
          <Brand />
        </a>
        <div role={role} className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-[#d7cec4]">
          {children}
        </div>
      </div>
    </main>
  )
}

function AdminDashboard() {
  const { session, loading: authLoading, error: authError, signOut } = useCustomerAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [allowlistCheck, setAllowlistCheck] = useState({ userId: null, status: 'idle', error: '' })
  const [activePage, setActivePage] = useState('overview')

  const userId = session?.user?.id ?? null
  const currentAllowlistCheck = allowlistCheck.userId === userId ? allowlistCheck : null
  const isAdmin = currentAllowlistCheck?.status === 'authorized'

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
    setBusy(true)
    setActionError('')
    try {
      await signOut()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to sign out.')
    } finally {
      setBusy(false)
    }
  }

  if (authLoading) {
    return <AdminMessage>Verifying admin session…</AdminMessage>
  }
  if (authError) {
    return <AdminMessage role="alert">Supabase authentication is unavailable: {authError}</AdminMessage>
  }
  if (!session) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#090a0d] px-5 py-10 text-[#f5efe6]">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#111216] p-6 sm:p-9">
          <a href="/" aria-label="NOCTO Night Kitchen home" className="inline-flex">
            <Brand />
          </a>
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-[#f8783b]">Protected admin portal</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Sign in to NOCTO</h1>
          <p className="mt-2 text-sm leading-6 text-[#a9a198]">
            Admin access is verified against the private Supabase allowlist.
          </p>
          <form onSubmit={handleSignIn} className="mt-7 space-y-4">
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
              className="w-full rounded-xl bg-[#f8783b] px-5 py-3.5 text-sm font-bold text-[#17100d] hover:bg-[#ff9867] disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </main>
    )
  }
  if (!currentAllowlistCheck || currentAllowlistCheck.status === 'idle') {
    return <AdminMessage>Verifying admin allowlist…</AdminMessage>
  }
  if (currentAllowlistCheck.status === 'error') {
    return <AdminMessage role="alert">Unable to verify admin permissions: {currentAllowlistCheck.error}</AdminMessage>
  }
  if (!isAdmin) {
    return (
      <AdminMessage role="alert">
        <p>This account is not on the kitchen admin allowlist. Management controls are unavailable.</p>
        <button
          type="button"
          disabled={busy}
          onClick={handleSignOut}
          className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-[#f5efe6] disabled:opacity-60"
        >
          Sign out
        </button>
        {actionError && <p role="alert" className="mt-3 text-rose-200">{actionError}</p>}
      </AdminMessage>
    )
  }

  return (
    <AdminLayout
      activePage={activePage}
      onNavigate={setActivePage}
      onSignOut={handleSignOut}
      userEmail={session.user.email ?? 'Authorized administrator'}
    >
      {activePage === 'overview' && <AdminOverview onNavigate={setActivePage} />}
      {activePage === 'kitchen' && <AdminKitchenManagement />}
      {activePage === 'menu' && <AdminMenuManager />}
      {activePage === 'locations' && <AdminDeliveryLocations />}
      {actionError && <p role="alert" className="mt-6 text-sm text-rose-200">{actionError}</p>}
    </AdminLayout>
  )
}

export default AdminDashboard
