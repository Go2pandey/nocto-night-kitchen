import { useKitchenAvailability } from '../context/useKitchenAvailability.js'

function getAvailabilityCopy(connectionState, status) {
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

  if (status === 'LIVE') {
    return {
      label: 'KITCHEN LIVE',
      message: 'We’re accepting orders now.',
      theme: 'border-emerald-400/30 bg-emerald-950/30 text-emerald-200',
      dot: 'bg-emerald-300',
    }
  }

  return {
    label: 'KITCHEN OFFLINE',
    message: 'Kitchen is currently closed. Browse the menu; new orders are paused.',
    theme: 'border-amber-400/30 bg-amber-950/30 text-amber-200',
    dot: 'bg-amber-300',
  }
}

function KitchenAvailabilityBanner({ compact = false }) {
  const { connectionState, status } = useKitchenAvailability()
  const copy = getAvailabilityCopy(connectionState, status)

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
