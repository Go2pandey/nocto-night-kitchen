import { useEffect } from 'react'

function formatPrice(price) {
  return `₹${price.toLocaleString('en-IN')}`
}

function CartDrawer({
  items,
  subtotal,
  onClose,
  onIncrease,
  onDecrease,
  onRemove,
  onProceedToCheckout,
  authLoading,
  canOrder,
  canOrderProduct,
  productAvailability,
  productAvailabilityState,
  kitchenStatus,
  closureMessage,
}) {
  const deliveryCharge = 0
  const hasUnknownPrice = items.some((item) => !Number.isFinite(item.unitPrice))
  const total = subtotal + deliveryCharge
  const unavailableItemCount = items.filter((item) => (
    item.isCatalogUnavailable
      || productAvailabilityState !== 'ready'
      || productAvailability[item.productId] !== 'available'
  )).length

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close cart"
        onClick={onClose}
        className="absolute inset-0 size-full cursor-default bg-black/70 backdrop-blur-[2px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-white/10 bg-[#101115] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f8783b]">NOCTO Night Kitchen</p>
            <h2 id="cart-title" className="mt-1 font-display text-2xl font-semibold text-[#f5efe6]">Your cart</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="grid size-10 place-items-center rounded-full border border-white/10 text-[#d7cec4] transition-colors hover:border-[#f8783b]/50 hover:text-[#ff9a67]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-white/[0.05] text-2xl text-[#f8783b]">
              ✦
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold text-[#f5efe6]">Your cart is taking a breather.</h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-[#a9a198]">Add a fresh favourite and we’ll keep it here.</p>
            {!canOrder && (
              <p role="status" className="mt-4 max-w-xs text-xs leading-5 text-amber-200">
                {kitchenStatus === 'OFFLINE'
                  ? closureMessage?.trim() || 'Kitchen is currently closed. New items are paused.'
                  : 'Kitchen availability cannot be verified. New items are paused.'}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-full bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d] transition-colors hover:bg-[#ff9867]"
            >
              Browse the menu
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7">
              <ul className="divide-y divide-white/[0.08]">
                {items.map((item) => {
                  const productStatus = item.availabilityStatus
                  const isSoldOut = productStatus === 'sold_out' && !item.isCatalogUnavailable
                  const isAvailabilityUnknown = productStatus !== 'available' && !isSoldOut

                  return (
                    <li key={item.lineId} className="py-5 first:pt-2">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-[#f5efe6]">{item.name}</h3>
                          {item.addOns.length > 0 && (
                            <p className="mt-1 text-xs leading-5 text-[#a9a198]">
                              + {item.addOns.map((addOn) => addOn.name).join(', ')}
                            </p>
                          )}
                          {item.isPriceUnknown ? (
                            <p role="status" className="mt-2 text-xs leading-5 text-amber-200">
                              Price is listed as MRP and is not confirmed. Remove this item to see a numeric total.
                            </p>
                          ) : isSoldOut ? (
                            <p role="status" className="mt-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-rose-300">
                              SOLD OUT · Remove this item to order
                            </p>
                          ) : item.isCatalogUnavailable ? (
                            <p role="status" className="mt-2 text-xs leading-5 text-amber-200">
                              This product or one of its add-ons is no longer published. Remove this item.
                            </p>
                          ) : isAvailabilityUnknown ? (
                            <p role="status" className="mt-2 text-xs leading-5 text-amber-200">
                              Availability cannot be verified. This item cannot be ordered.
                            </p>
                          ) : null}
                          <p className="mt-2 text-sm font-semibold text-[#ff9a67]">
                            {Number.isFinite(item.unitPrice) ? `${formatPrice(item.unitPrice)} each` : item.priceLabel || 'Price unavailable'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.lineId)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="rounded px-1 py-1 text-xs font-medium text-[#a9a198] underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#ff9a67]"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center gap-3 rounded-full border border-white/10 p-1">
                          <button
                            type="button"
                            onClick={() => onDecrease(item.lineId)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="grid size-8 place-items-center rounded-full text-lg text-[#e7ded4] transition-colors hover:bg-white/10"
                          >
                            −
                          </button>
                          <span className="min-w-5 text-center text-sm font-semibold text-[#f5efe6]">{item.quantity}</span>
                          <button
                            type="button"
                            disabled={
                              !canOrderProduct(item.productId)
                              || item.isCatalogUnavailable
                              || productAvailabilityState !== 'ready'
                              || productStatus !== 'available'
                            }
                            onClick={() => onIncrease(item.lineId)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="grid size-8 place-items-center rounded-full text-lg text-[#e7ded4] transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-right">
                          <span className="block text-[10px] uppercase tracking-wide text-[#817b73]">Item total</span>
                          <span className="font-semibold text-[#f5efe6]">
                            {Number.isFinite(item.unitPrice) ? formatPrice(item.unitPrice * item.quantity) : item.priceLabel || '—'}
                          </span>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="border-t border-white/10 bg-[#141519] px-5 py-5 sm:px-7">
              {!canOrder && (
                <p role="status" className="mb-4 rounded-xl border border-amber-400/30 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">
                  {kitchenStatus === 'OFFLINE'
                    ? `${closureMessage?.trim() || 'Kitchen is currently closed.'} Your cart is saved here, but new items and quantities are paused.`
                    : 'Kitchen availability cannot be verified. New items and quantities are paused.'}
                </p>
              )}
              {unavailableItemCount > 0 && (
                <p role="alert" className="mb-4 rounded-xl border border-rose-400/30 bg-rose-950/25 p-3 text-xs leading-5 text-rose-100">
                  {unavailableItemCount === 1 ? 'One cart item is' : `${unavailableItemCount} cart items are`} unavailable, sold out, or have unverified availability. Remove {unavailableItemCount === 1 ? 'it' : 'them'} before ordering.
                </p>
              )}
              <div className="flex items-center justify-between text-sm text-[#c7beb5]">
                <span>Subtotal</span>
                <span className="font-display text-xl font-semibold text-[#f5efe6]">{hasUnknownPrice ? '—' : formatPrice(subtotal)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-[#c7beb5]">
                <span>Delivery charge</span>
                <span className="font-semibold text-emerald-300">{formatPrice(deliveryCharge)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="font-semibold text-[#f5efe6]">Total</span>
                <span className="font-display text-2xl font-bold text-[#ff9a67]">{hasUnknownPrice ? '—' : formatPrice(total)}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-[#817b73]">
                Free delivery. No taxes or platform fees are added.
              </p>
              <button
                type="button"
                onClick={onProceedToCheckout}
                disabled={authLoading || !canOrder || unavailableItemCount > 0 || hasUnknownPrice}
                className="mt-5 w-full rounded-xl bg-[#f8783b] px-5 py-3.5 text-sm font-bold text-[#17100d] transition-colors hover:bg-[#ff9867] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {authLoading ? 'Checking account…' : 'Proceed to Checkout'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full rounded-xl border border-white/15 px-5 py-3.5 text-sm font-bold text-[#f5efe6] transition-colors hover:border-[#f8783b]/50 hover:text-[#ff9a67]"
              >
                Continue browsing
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer
