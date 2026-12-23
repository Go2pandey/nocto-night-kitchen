import { useState } from 'react'
import CustomerAuthShell from './CustomerAuthShell.jsx'
import { useCustomerAuth } from '../context/useCustomerAuth.js'
import { getSafeReturnPath, getVerifyOtpPath } from '../utils/returnNavigation.js'

function CustomerLogin() {
  const { requestEmailOtp } = useCustomerAuth()
  const returnPath = getSafeReturnPath(new URLSearchParams(window.location.search).get('returnTo'))
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await requestEmailOtp(email)
      window.location.assign(getVerifyOtpPath(returnPath))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We could not send a sign-in code.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <CustomerAuthShell
      eyebrow="Customer sign in"
      title="A code for your inbox."
      description="Enter your email and we’ll send a six-digit code. New customers are registered when they verify it."
    >
      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <label className="block text-sm font-medium text-[#d7cec4]">
          Email address
          <input
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3.5 text-[#f5efe6] outline-none transition-colors placeholder:text-[#68635e] focus:border-[#f8783b]"
          />
        </label>
        {error && <p role="alert" className="text-sm leading-5 text-rose-200">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-[#f8783b] px-5 py-3.5 text-sm font-bold text-[#17100d] transition-colors hover:bg-[#ff9867] disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? 'Sending code…' : 'Send sign-in code'}
        </button>
      </form>
      <p className="mt-4 text-xs leading-5 text-[#8e8982]">
        No password needed. Your menu and cart are available without signing in.
      </p>
    </CustomerAuthShell>
  )
}

export default CustomerLogin
