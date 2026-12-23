import { useEffect, useRef, useState } from 'react'
import FoodImage from './FoodImage.jsx'

function formatPrice(price) {
  return `₹${price.toLocaleString('en-IN')}`
}

function MenuCard({
  item,
  onAddToCart,
  canOrder,
  availabilityStatus,
  availabilityState,
}) {
  const [selectedAddOnIds, setSelectedAddOnIds] = useState([])
  const [isAddOnPromptOpen, setIsAddOnPromptOpen] = useState(false)
  const dialogRef = useRef(null)
  const triggerRef = useRef(null)
  const isPriced = Number.isFinite(item.price)
  const isSoldOut = availabilityStatus === 'sold_out'
  const isAvailabilityUnknown = availabilityStatus !== 'available' && !isSoldOut
  const canAddToCart = canOrder && availabilityStatus === 'available'
  const selectedAddOns = item.addOns.filter((addOn) =>
    selectedAddOnIds.includes(addOn.id),
  )
  const displayedPrice = isPriced
    ? item.price + selectedAddOns.reduce((total, addOn) => total + addOn.price, 0)
    : null

  useEffect(() => {
    if (!isAddOnPromptOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsAddOnPromptOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    dialogRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      triggerRef.current?.focus()
    }
  }, [isAddOnPromptOpen])

  function getUnavailableMessage() {
    if (isSoldOut) return 'This item is SOLD OUT and cannot be added right now.'
    if (isAvailabilityUnknown) {
      return availabilityState === 'loading'
        ? 'Product availability is being checked. Please wait before adding this item.'
        : 'Product availability cannot be verified. This item cannot be added right now.'
    }
    return 'Kitchen availability is not LIVE. This item cannot be added right now.'
  }

  function toggleAddOn(addOnId) {
    setSelectedAddOnIds((selected) =>
      selected.includes(addOnId)
        ? selected.filter((id) => id !== addOnId)
        : [...selected, addOnId],
    )
  }

  function handleAddClick(event) {
    if (!canAddToCart) return
    if (!isPriced) return
    if (item.addOns.length === 0) {
      onAddToCart(item, [])
      return
    }

    triggerRef.current = event.currentTarget
    setSelectedAddOnIds([])
    setIsAddOnPromptOpen(true)
  }

  function confirmAdd(addOns) {
    setIsAddOnPromptOpen(false)
    if (!canAddToCart) return
    onAddToCart(item, addOns)
  }

  return (
    <>
      <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#15161a] transition-all duration-300 hover:-translate-y-1 hover:border-[#f8783b]/40 hover:shadow-[0_18px_50px_rgba(0,0,0,0.28)]">
        <div className="relative aspect-[1.55] overflow-hidden bg-[#101114]">
          <FoodImage
            src={item.image.src}
            alt={item.image.alt}
            objectPosition={item.image.objectPosition}
            className={`h-full w-full ${item.image.fit === 'contain' ? 'object-contain' : 'object-cover'} transition-transform duration-500 group-hover:scale-105`}
          />
          {isSoldOut ? (
            <span className="absolute right-3 top-3 rounded-full border border-rose-300/40 bg-rose-950/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-rose-100">
              SOLD OUT
            </span>
          ) : isAvailabilityUnknown && availabilityState !== 'loading' ? (
            <span className="absolute right-3 top-3 rounded-full border border-amber-300/40 bg-[#090a0d]/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-amber-100">
              Availability unknown
            </span>
          ) : null}
          {item.isVeg && (
            <span
              aria-label="Vegetarian"
              title="Vegetarian"
              className="absolute left-3 top-3 grid size-6 place-items-center rounded-md border border-emerald-500 bg-[#090a0d]/85"
            >
              <span className="size-2.5 rounded-full bg-emerald-500" />
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-lg font-semibold leading-snug text-[#f5efe6]">{item.name}</h3>
            <span className="shrink-0 rounded-full bg-[#f8783b]/10 px-2.5 py-1 text-sm font-bold text-[#ff9a67]">
              {isPriced ? formatPrice(item.price) : item.priceLabel}
            </span>
          </div>
          <p className="mt-2 min-h-10 text-xs leading-5 text-[#a9a198]">{item.description}</p>

          {item.addOns.length > 0 && (
            <p className="mt-3 border-t border-white/[0.08] pt-3 text-xs leading-5 text-[#a9a198]">
              Optional extras:{' '}
              {item.addOns.map((addOn, index) => (
                <span key={addOn.id}>
                  {index > 0 && ', '}
                  <span className="text-[#d7cec4]">{addOn.name}</span>
                  <span className="font-semibold text-[#ff9a67]"> +{formatPrice(addOn.price)}</span>
                </span>
              ))}
            </p>
          )}

          {!isPriced && (
            <p className="mt-3 text-xs leading-5 text-amber-200/80">
              Price confirmation is needed before adding this item.
            </p>
          )}

          <button
            type="button"
            disabled={!isPriced || !canAddToCart}
            onClick={handleAddClick}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f8783b] px-4 py-3 text-sm font-bold text-[#17100d] transition-all hover:bg-[#ff9867] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-[#827c75]"
          >
            <span aria-hidden="true">+</span>
            {!isPriced
              ? 'Price to be confirmed'
              : isSoldOut
                ? 'Sold Out'
                : isAvailabilityUnknown
                  ? availabilityState === 'loading' ? 'Checking availability…' : 'Availability unavailable'
                  : canOrder
                    ? 'Add to Cart'
                    : 'Ordering unavailable'}
          </button>
        </div>
      </article>

      {isAddOnPromptOpen && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsAddOnPromptOpen(false)
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`addon-title-${item.id}`}
            aria-describedby={`addon-description-${item.id}`}
            tabIndex={-1}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#15161a] p-5 shadow-[0_24px_90px_rgba(0,0,0,0.65)] outline-none sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f8783b]">
                  Make it yours
                </p>
                <h2
                  id={`addon-title-${item.id}`}
                  className="mt-2 font-display text-2xl font-semibold text-[#f5efe6]"
                >
                  {item.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close add-on choices"
                onClick={() => setIsAddOnPromptOpen(false)}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-white/10 text-lg text-[#c7bdb2] transition-colors hover:border-white/30 hover:text-white"
              >
                ×
              </button>
            </div>
            <p
              id={`addon-description-${item.id}`}
              className="mt-3 text-sm leading-6 text-[#a9a198]"
            >
              Would you like to add anything before this goes in your cart? You can also skip the extras.
            </p>
            {!canAddToCart && (
              <p role="status" className="mt-3 rounded-xl border border-amber-400/30 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">
                {getUnavailableMessage()}
              </p>
            )}

            <fieldset className="mt-6 space-y-3">
              <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#d7cec4]">
                Optional add-ons
              </legend>
              {item.addOns.map((addOn) => (
                <label
                  key={addOn.id}
                  htmlFor={`addon-${item.id}-${addOn.id}`}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 p-4 text-sm text-[#d7cec4] transition-colors has-[:checked]:border-[#f8783b]/60 has-[:checked]:bg-[#f8783b]/10"
                >
                  <span className="flex items-center gap-3">
                    <input
                      id={`addon-${item.id}-${addOn.id}`}
                      type="checkbox"
                      checked={selectedAddOnIds.includes(addOn.id)}
                      onChange={() => toggleAddOn(addOn.id)}
                      className="size-4 accent-[#f8783b]"
                    />
                    {addOn.name}
                  </span>
                  <span className="font-semibold text-[#ff9a67]">+{formatPrice(addOn.price)}</span>
                </label>
              ))}
            </fieldset>

            <div className="mt-6 grid gap-3">
              <button
                type="button"
                disabled={!canAddToCart}
                onClick={() => confirmAdd(selectedAddOns)}
                className="inline-flex w-full items-center justify-center rounded-xl bg-[#f8783b] px-4 py-3.5 text-sm font-bold text-[#17100d] transition-colors hover:bg-[#ff9867] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add to Cart · {formatPrice(displayedPrice)}
              </button>
              <button
                type="button"
                disabled={!canAddToCart}
                onClick={() => confirmAdd([])}
                className="inline-flex w-full items-center justify-center rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-[#d7cec4] transition-colors hover:border-white/30 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                No thanks, add without extras · {formatPrice(item.price)}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default MenuCard
