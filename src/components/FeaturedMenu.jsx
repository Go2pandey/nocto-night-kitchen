import KitchenAvailabilityBanner from './KitchenAvailabilityBanner.jsx'
import MenuCard from './MenuCard.jsx'

function FeaturedMenu({
  categories,
  catalogState,
  catalogError,
  onRetry,
  onAddToCart,
  canOrderProduct,
  productAvailability,
  productAvailabilityState,
}) {
  return (
    <section id="menu" className="scroll-mt-20 border-y border-white/[0.06] bg-[#0e0f13] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#f8783b] sm:text-xs">
              100% PURE VEG · The complete NOCTO menu
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.05em] text-[#f5efe6] sm:text-4xl">
              Pick your night bites.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-[#a9a198]">
            Vegetarian favourites, from crispy burgers to cool shakes.
          </p>
        </div>
        <div className="mb-10 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-stretch">
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#f8783b]/30 bg-[#f8783b]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#ff9a67]">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-current">
              <path d="M11.2 1 4.7 10h4l-.8 9 7.4-10h-4.1L11.2 1Z" />
            </svg>
            DELIVERY PRICING BY LOCATION
          </div>
          <KitchenAvailabilityBanner compact />
        </div>

        {catalogState === 'loading' && (
          <p role="status" className="rounded-2xl border border-white/10 bg-[#15161a] p-6 text-sm text-[#c7beb5]">
            Loading the live menu…
          </p>
        )}
        {catalogState === 'error' && (
          <div className="rounded-2xl border border-rose-400/30 bg-rose-950/20 p-6">
            <p role="alert" className="text-sm leading-6 text-rose-100">
              The live menu is unavailable, so ordering is paused. {catalogError}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 rounded-lg border border-rose-200/30 px-4 py-2 text-sm font-semibold text-rose-100 hover:bg-rose-950/40"
            >
              Try again
            </button>
          </div>
        )}
        {catalogState === 'ready' && categories.length === 0 && (
          <p role="status" className="rounded-2xl border border-white/10 bg-[#15161a] p-6 text-sm text-[#c7beb5]">
            There are no published menu items right now.
          </p>
        )}

        {catalogState === 'ready' && categories.length > 0 && (
          <div className="space-y-14 sm:space-y-16">
          {categories.map((category) => (
            <section
              key={category.id}
              id={`menu-${category.id}`}
              aria-labelledby={`heading-${category.id}`}
              className="scroll-mt-24"
            >
              <div className="mb-5 flex items-center gap-4">
                <h3
                  id={`heading-${category.id}`}
                  className="font-display text-2xl font-semibold tracking-[-0.04em] text-[#f5efe6] sm:text-3xl"
                >
                  {category.name}
                </h3>
                <span className="h-px flex-1 bg-white/10" />
                <span className="text-xs font-medium text-[#817b73]">
                  {category.products.length} {category.products.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 xl:grid-cols-3">
                {category.products.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    onAddToCart={onAddToCart}
                    canOrder={canOrderProduct(item.id)}
                    availabilityStatus={productAvailabilityState === 'ready'
                      ? productAvailability[item.id] ?? null
                      : null}
                    availabilityState={productAvailabilityState}
                  />
                ))}
              </div>
            </section>
          ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedMenu
