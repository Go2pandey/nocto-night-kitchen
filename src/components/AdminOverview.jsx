import KitchenAvailabilityBanner from './KitchenAvailabilityBanner.jsx'
import { useKitchenAvailability } from '../context/useKitchenAvailability.js'
import { useMenuCatalog } from '../context/useMenuCatalog.js'

function AdminOverview({ onNavigate }) {
  const { isLive, connectionState, productAvailability, productAvailabilityState } = useKitchenAvailability()
  const { products, state: catalogState } = useMenuCatalog()
  const activeProducts = products.filter((product) => !product.isArchived)
  const availableCount = activeProducts.filter(
    (product) => productAvailability[product.id] === 'available',
  ).length
  const soldOutCount = activeProducts.filter(
    (product) => productAvailability[product.id] === 'sold_out',
  ).length
  const unverifiedCount = activeProducts.length - availableCount - soldOutCount
  const metricsReady = catalogState === 'ready' && productAvailabilityState === 'ready'

  const metrics = [
    { label: 'Total products', value: metricsReady ? activeProducts.length : '—', color: 'text-[#f5efe6]' },
    { label: 'Available', value: metricsReady ? availableCount : '—', color: 'text-emerald-300' },
    { label: 'Sold out', value: metricsReady ? soldOutCount : '—', color: 'text-rose-300' },
    { label: 'Unverified', value: metricsReady ? unverifiedCount : '—', color: 'text-amber-200' },
  ]

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f8783b]">NOCTO operations</p>
      <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Dashboard overview</h1>
      <p className="mt-2 text-sm text-[#a9a198]">Manage tonight’s menu and kitchen status.</p>

      <div className="mt-8">
        <KitchenAvailabilityBanner />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.label} className="rounded-2xl border border-white/10 bg-[#141519] p-5">
            <p className="text-xs font-semibold text-[#a9a198]">{metric.label}</p>
            <p className={`mt-3 font-display text-3xl font-bold ${metric.color}`}>{metric.value}</p>
            {!metricsReady && (
              <p className="mt-2 text-[11px] text-amber-200">Catalog or availability is not verified.</p>
            )}
          </article>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-white/10 bg-[#141519] p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold">Tonight’s service</h2>
            <p className="mt-2 text-sm text-[#a9a198]">Operating hours · 8 PM – 3 AM</p>
          </div>
          <p className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
            connectionState !== 'connected'
              ? 'border-amber-300/30 bg-amber-950/20 text-amber-100'
              : isLive
                ? 'border-emerald-400/30 bg-emerald-950/20 text-emerald-200'
                : 'border-white/15 bg-white/5 text-[#c7beb5]'
          }`}>
            {connectionState !== 'connected' ? 'STATUS UNVERIFIED' : isLive ? 'KITCHEN LIVE' : 'KITCHEN OFFLINE'}
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('kitchen')}
            className="rounded-xl bg-[#f8783b] px-4 py-3 text-sm font-bold text-[#17100d] hover:bg-[#ff9867]"
          >
            Manage kitchen
          </button>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-[#f5efe6] hover:border-[#f8783b]/50"
          >
            Manage menu
          </button>
          <button
            type="button"
            onClick={() => onNavigate('locations')}
            className="rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-[#f5efe6] hover:border-[#f8783b]/50"
          >
            Delivery locations
          </button>
        </div>
      </section>
    </div>
  )
}

export default AdminOverview
