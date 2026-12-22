import { useKitchenAvailability } from '../context/useKitchenAvailability.js'

function getAvailabilityCopy(connectionState, isLive, closureMessage) {
  if (connectionState === 'loading') {
    return {
      label: 'CHECKING AVAILABILITY',
      message: 'Ordering stays disabled until the kitchen status is confirmed.',
      theme: 'border-amber-400/30 bg-amber-950/30 text-amber-200',
      dot: 'bg-amber-300',
    }
  }

  if (connectionState !== 'connected') {
    return {
      label: 'AVAILABILITY UNKNOWN',
      message: "Kitchen availability can't be verified. New orders are disabled.",
      theme: 'border-rose-400/30 bg-rose-950/30 text-rose-200',
      dot: 'bg-rose-300',
    }
  }

  if (isLive) {
    return {
      label: 'LIVE NOW',
      message: 'The kitchen is open and accepting orders.',
      theme: 'border-emerald-400/30 bg-emerald-950/30 text-emerald-200',
      dot: 'bg-emerald-300',
    }
  }

  return {
    label: 'OFFLINE',
    message: closureMessage?.trim() || 'Kitchen is currently closed. New orders are paused.',
    theme: 'border-amber-400/30 bg-amber-950/30 text-amber-200',
    dot: 'bg-amber-300',
  }
}

function KitchenAvailabilityBanner({ compact = false }) {
  const { connectionState, isLive, closureMessage } = useKitchenAvailability()
  const copy = getAvailabilityCopy(connectionState, isLive, closureMessage)

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3 ${copy.theme} ${compact ? 'max-w-xl' : 'w-full'}`}
    >
      <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${copy.dot}`} />
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em]">{copy.label}</p>
        <p className={`mt-1 leading-5 ${compact ? 'text-xs' : 'text-sm'}`}>{copy.message}</p>
      </div>
    </div>
  )
}

export default KitchenAvailabilityBanner
