import { useEffect, useState } from 'react'
import CustomerAuthShell from './CustomerAuthShell.jsx'
import { useCustomerAuth } from '../context/useCustomerAuth.js'
import { getLoginPath, getSafeReturnPath } from '../utils/returnNavigation.js'

function VerifyOtp() {
  const returnPath = getSafeReturnPath(new URLSearchParams(window.location.search).get('returnTo'))
  const {
    pendingEmail,
    resendAvailableAt,
    resendEmailOtp,
    verifyEmailOtp,
    clearPendingEmail,
  } = useCustomerAuth()
  const [code, setCode] = useState('')
  const [secondsRemaining, setSecondsRemaining] = useState(0)
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    function updateCountdown() {
      setSecondsRemaining(Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000)))
    }
    updateCountdown()
    const timer = window.setInterval(updateCountdown, 1000)
    return () => window.clearInterval(timer)
  }, [resendAvailableAt])

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await verifyEmailOtp(code)
      window.location.assign(returnPath)
    } catch (verificationError) {
      setError(verificationError instanceof Error ? verificationError.message : 'We could not verify that code.')
      setBusy(false)
    }
  }

  async function handleResend() {
    setResending(true)
    setError('')
    setNotice('')
    try {
      await resendEmailOtp()
      setNotice('A new sign-in code is on its way.')
    } catch (resendError) {
      setError(resendError instanceof Error ? resendError.message : 'We could not send another code.')
    } finally {
      setResending(false)
    }
  }

  function handleChangeEmail(event) {
    event.preventDefault()
    try {
      clearPendingEmail()
      window.location.assign(getLoginPath(returnPath))
    } catch (storageError) {
      setError(storageError instanceof Error ? storageError.message : 'Could not change the email address.')
    }
  }

  return (
    <CustomerAuthShell
      eyebrow="Email verification"
      title="Check your inbox."
      description={pendingEmail
        ? <>Enter the six-digit code sent to <span className="font-semibold text-[#f5efe6]">{pendingEmail}</span>.</>
        : 'Your email address is missing. Return to sign in and request a new code.'}
    >
      {pendingEmail ? (
        <>
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="block text-sm font-medium text-[#d7cec4]">
              Six-digit code
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                required
                maxLength={6}
                pattern="[0-9]{6}"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                aria-describedby={error ? 'otp-error' : undefined}
                className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-4 text-center font-mono text-2xl tracking-[0.45em] text-[#f5efe6] outline-none transition-colors placeholder:text-[#4f4c48] focus:border-[#f8783b]"
              />
            </label>
            {error && <p id="otp-error" role="alert" className="text-sm leading-5 text-rose-200">{error}</p>}
            {notice && <p role="status" className="text-sm leading-5 text-emerald-200">{notice}</p>}
            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className="w-full rounded-xl bg-[#f8783b] px-5 py-3.5 text-sm font-bold text-[#17100d] transition-colors hover:bg-[#ff9867] disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? 'Verifying…' : 'Verify and sign in'}
            </button>
          </form>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <button
              type="button"
              onClick={handleResend}
              disabled={resending || secondsRemaining > 0}
              className="font-semibold text-[#ff945e] transition-colors hover:text-[#ffb28c] disabled:cursor-not-allowed disabled:text-[#77716a]"
            >
              {resending ? 'Sending…' : secondsRemaining > 0 ? `Resend code in ${secondsRemaining}s` : 'Resend code'}
            </button>
            <a
              href={getLoginPath(returnPath)}
              onClick={handleChangeEmail}
              className="text-[#aaa39a] transition-colors hover:text-[#f5efe6]"
            >
              Change email
            </a>
          </div>
        </>
      ) : (
        <a
          href={getLoginPath(returnPath)}
          className="mt-6 inline-flex rounded-xl bg-[#f8783b] px-5 py-3.5 text-sm font-bold text-[#17100d]"
        >
          Return to sign in
        </a>
      )}
    </CustomerAuthShell>
  )
}

export default VerifyOtp
