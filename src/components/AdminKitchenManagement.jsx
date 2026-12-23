import { useState } from 'react'
import KitchenAvailabilityBanner from './KitchenAvailabilityBanner.jsx'
import { useKitchenAvailability } from '../context/useKitchenAvailability.js'

function AdminKitchenManagement() {
  const { connectionState, isLive, closureMessage, updateSettings } = useKitchenAvailability()
  const [closureDraft, setClosureDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function changeStatus(nextIsLive) {
    const nextStatus = nextIsLive ? 'LIVE' : 'OFFLINE'
    const prompt = nextIsLive
      ? 'Set the kitchen LIVE now? Customers will be able to add available products to their carts.'
      : 'Set the kitchen OFFLINE now? New cart additions and quantity increases will be disabled.'
    if (!window.confirm(prompt)) return

    setBusy(true)
    setError('')
    setNotice('')
    try {
      const nextClosure = nextIsLive ? null : (closureDraft ?? closureMessage ?? '').trim() || null
      await updateSettings({ isLive: nextIsLive, closureMessage: nextClosure })
      setClosureDraft(nextClosure ?? '')
      setNotice(`Kitchen status saved as ${nextStatus}.`)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to update kitchen status.')
    } finally {
      setBusy(false)
    }
  }

  async function saveClosureMessage() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const message = (closureDraft ?? closureMessage ?? '').trim() || null
      await updateSettings({ closureMessage: message })
      setClosureDraft(message ?? '')
      setNotice('Closure message saved.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save the closure message.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f8783b]">Service controls</p>
      <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Kitchen management</h1>
      <p className="mt-2 text-sm text-[#a9a198]">
        Kitchen availability is changed manually and is never switched by the operating schedule.
      </p>

      <div className="mt-8 max-w-3xl rounded-2xl border border-white/10 bg-[#141519] p-5 sm:p-7">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#c7beb5]">
          Current global status
        </p>
        <KitchenAvailabilityBanner />
        <p className="mt-5 text-sm text-[#a9a198]">Operating hours · <strong className="text-[#f5efe6]">8 PM – 3 AM</strong></p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy || connectionState !== 'connected' || isLive === true}
            aria-pressed={connectionState === 'connected' && isLive === true}
            onClick={() => changeStatus(true)}
            className="rounded-xl border border-emerald-400/30 bg-emerald-950/20 px-5 py-4 text-left font-bold text-emerald-200 transition-colors hover:bg-emerald-950/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Go Live
          </button>
          <button
            type="button"
            disabled={busy || connectionState !== 'connected' || isLive === false}
            aria-pressed={connectionState === 'connected' && isLive === false}
            onClick={() => changeStatus(false)}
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
          onClick={saveClosureMessage}
          className="mt-3 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-[#d7cec4] hover:border-white/30 disabled:cursor-wait disabled:opacity-50"
        >
          {busy ? 'Saving…' : 'Save closure message'}
        </button>
        {notice && <p role="status" className="mt-4 text-sm text-emerald-200">{notice}</p>}
        {error && <p role="alert" className="mt-4 text-sm text-rose-200">{error}</p>}
      </div>
    </section>
  )
}

export default AdminKitchenManagement
