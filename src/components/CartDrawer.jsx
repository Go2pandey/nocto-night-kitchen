import { useEffect, useMemo, useState } from 'react'
import useCustomerDeliveryData from '../hooks/useCustomerDeliveryData.js'
import useDeliveryAddressSelection from '../hooks/useDeliveryAddressSelection.js'
import { resolveAddressPricing } from '../utils/customerAddressSelection.js'
import { getLoginPath } from '../utils/returnNavigation.js'

function formatPrice(price) {
  return `₹${price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}

function formatFullAddress(address) {
  return [
    address.house_flat_room,
    address.building_hostel,
    address.street_road,
    address.landmark ? `Near ${address.landmark}` : null,
  ].filter(Boolean).join(', ')
}

function CartDrawer({
  user,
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
  const hasUnknownPrice = items.some((item) => (
    !Number.isFinite(item.unitPrice) || !Number.isFinite(item.lineTotal)
  ))
  const unavailableItemCount = items.filter((item) => (
    item.isCatalogUnavailable
      || productAvailabilityState !== 'ready'
      || productAvailability[item.productId] !== 'available'
  )).length
  const deliveryData = useCustomerDeliveryData(user?.id ?? null)
  const { addresses, locations, state: deliveryDataState } = deliveryData
  const { selectedAddressId, selectAddress } = useDeliveryAddressSelection(addresses, deliveryDataState)
  const [addressPickerOpen, setAddressPickerOpen] = useState(false)
  const selectedAddress = addresses.find((address) => address.id === selectedAddressId) ?? null
  const addressPricing = useMemo(() => {
    if (deliveryDataState !== 'ready') {
      return { state: deliveryDataState, address: null, location: null, pricing: null }
    }
    if (hasUnknownPrice) {
      return { state: 'invalid-cart', address: null, location: null, pricing: null }
    }

    try {
      return resolveAddressPricing(addresses, locations, selectedAddressId, subtotal)
    } catch (error) {
      if (import.meta.env.DEV) console.error('[cart] Current delivery pricing is invalid.', error)
      return { state: 'pricing-error', address: null, location: null, pricing: null }
    }
  }, [addresses, deliveryDataState, hasUnknownPrice, locations, selectedAddressId, subtotal])
  const pricing = addressPricing.pricing
  const canCheckout = Boolean(user)
    && !authLoading
    && canOrder
    && unavailableItemCount === 0
    && !hasUnknownPrice
    && addressPricing.state === 'ready'
    && pricing?.canProceed === true
  const addAddressPath = '/addresses?returnTo=%2F%3FopenCart%3D1'
  const signInPath = getLoginPath('/?openCart=1')
  const deliveryFeeLabel = pricing
    ? formatPrice(pricing.deliveryCharge)
    : hasUnknownPrice
      ? 'Cart price unavailable'
      : deliveryDataState === 'loading'
        ? 'Loading…'
        : deliveryDataState === 'unauthenticated'
          ? 'Sign in to select an address'
          : deliveryDataState === 'error'
            ? 'Unavailable'
            : addressPricing.state === 'pricing-error'
              ? 'Unable to verify'
              : addressPricing.state === 'unavailable-location'
                ? 'Location unavailable'
                : 'Select a serviceable address'
  const minimumOrderLabel = pricing
    ? `${formatPrice(pricing.minimumOrderValue)} · ${pricing.minimumOrderMet ? 'Met' : 'Not met'}`
    : hasUnknownPrice
      ? 'Cart price unavailable'
      : deliveryDataState === 'ready' && addressPricing.state !== 'missing-address'
        ? 'Unable to verify'
        : 'After address selection'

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
              <section aria-label="Delivery address" className="mb-5 rounded-xl border border-white/10 bg-[#18191e] p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f8783b]">Delivering to</h3>
                  {deliveryDataState === 'ready' && addresses.length > 0 && (
                    <button
                      type="button"
                      aria-expanded={addressPickerOpen}
                      aria-controls="cart-address-options"
                      onClick={() => setAddressPickerOpen((open) => !open)}
                      className="rounded-md px-2 py-1 text-xs font-semibold text-[#ffad83] underline underline-offset-4 hover:text-[#ffd0b6]"
                    >
                      {addressPickerOpen ? 'Close' : 'Change address'}
                    </button>
                  )}
                </div>

                {deliveryDataState === 'loading' && (
                  <p role="status" className="mt-2 text-xs leading-5 text-[#b8b0a7]">
                    Loading saved address and current delivery pricing…
                  </p>
                )}
                {deliveryDataState === 'unauthenticated' && (
                  <div className="mt-2">
                    <p className="text-xs leading-5 text-[#b8b0a7]">
                      Sign in to choose a saved delivery address and see your location’s pricing.
                    </p>
                    {!authLoading && (
                      <a href={signInPath} className="mt-2 inline-flex text-xs font-semibold text-[#ffad83] underline underline-offset-4">
                        Sign in to choose an address
                      </a>
                    )}
                  </div>
                )}
                {deliveryDataState === 'error' && (
                  <div role="alert" className="mt-2">
                    <p className="text-xs leading-5 text-rose-100">{deliveryData.error}</p>
                    <button
                      type="button"
                      onClick={deliveryData.retry}
                      className="mt-2 text-xs font-semibold text-[#ffad83] underline underline-offset-4"
                    >
                      Retry
                    </button>
                  </div>
                )}
                {deliveryDataState === 'ready' && addresses.length === 0 && (
                  <div className="mt-2">
                    <p className="text-xs leading-5 text-[#b8b0a7]">No saved delivery address yet.</p>
                    <a href={addAddressPath} className="mt-2 inline-flex rounded-lg bg-[#f8783b] px-3 py-2 text-xs font-bold text-[#17100d] hover:bg-[#ff9867]">
                      Add address
                    </a>
                  </div>
                )}
                {deliveryDataState === 'ready' && selectedAddress && (
                  <div className="mt-2">
                    <p className="text-sm font-semibold text-[#f5efe6]">
                      {selectedAddress.recipient_name}
                      <span className="ml-2 text-xs font-normal text-[#aaa39a]">{selectedAddress.mobile_number}</span>
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#c7beb5]">{formatFullAddress(selectedAddress)}</p>
                    <p className="mt-1 text-xs text-[#ffad83]">
                      {locations.find((location) => location.id === selectedAddress.location_id)?.name
                        ?? selectedAddress.location_name_snapshot}
                    </p>
                  </div>
                )}
                {addressPricing.state === 'unavailable-location' && (
                  <p role="alert" className="mt-2 rounded-lg border border-amber-300/20 bg-amber-950/20 p-2 text-xs leading-5 text-amber-100">
                    This address’s delivery location is unavailable or archived. Choose another address to continue.
                  </p>
                )}
                {addressPricing.state === 'pricing-error' && (
                  <p role="alert" className="mt-2 rounded-lg border border-rose-300/20 bg-rose-950/20 p-2 text-xs leading-5 text-rose-100">
                    Current delivery pricing could not be verified. Checkout is paused.
                  </p>
                )}
                {deliveryDataState === 'ready' && addresses.length > 0 && !selectedAddress && (
                  <p role="status" className="mt-2 text-xs leading-5 text-amber-100">Select a saved address.</p>
                )}

                {deliveryDataState === 'ready' && addresses.length > 0 && (
                  <>
                    <a href={addAddressPath} className="mt-2 inline-flex text-xs font-medium text-[#c7beb5] underline decoration-white/20 underline-offset-4 hover:text-[#ffad83]">
                      Add another address
                    </a>
                    {addressPickerOpen && (
                      <fieldset id="cart-address-options" className="mt-3 max-h-48 space-y-2 overflow-y-auto border-t border-white/10 pt-3">
                        <legend className="sr-only">Choose a saved delivery address</legend>
                        {addresses.map((address) => {
                          const location = locations.find((item) => item.id === address.location_id)
                          const serviceable = location?.is_serviceable === true && location.is_archived === false
                          return (
                            <label
                              key={address.id}
                              className={`flex gap-2 rounded-lg border p-2 ${
                                selectedAddressId === address.id
                                  ? 'border-[#f8783b]/60 bg-[#f8783b]/[0.06]'
                                  : 'border-white/10'
                              } ${serviceable ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                            >
                              <input
                                type="radio"
                                name="cart-delivery-address"
                                checked={selectedAddressId === address.id}
                                disabled={!serviceable}
                                onChange={() => {
                                  selectAddress(address.id)
                                  setAddressPickerOpen(false)
                                }}
                                className="mt-0.5 size-3.5 shrink-0 accent-[#f8783b]"
                              />
                              <span className="min-w-0 text-xs leading-4">
                                <span className="block font-semibold text-[#f5efe6]">
                                  {address.recipient_name} · {address.mobile_number}
                                </span>
                                <span className="mt-1 block truncate text-[#b8b0a7]">{formatFullAddress(address)}</span>
                                <span className="mt-1 block text-[#ffad83]">
                                  {location?.name ?? address.location_name_snapshot}
                                  {serviceable ? '' : ' · Unavailable'}
                                </span>
                              </span>
                            </label>
                          )
                        })}
                      </fieldset>
                    )}
                  </>
                )}
              </section>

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
                          {Number.isFinite(item.productPrice) && (
                            <p className="mt-1 text-xs text-[#c7beb5]">
                              Base price · {formatPrice(item.productPrice)} per item
                            </p>
                          )}
                          {item.addOns.length > 0 && (
                            <ul className="mt-1 space-y-0.5 text-xs leading-5 text-[#a9a198]">
                              {item.addOns.map((addOn) => (
                                <li key={addOn.id}>
                                  + {addOn.name} · {formatPrice(addOn.price)} per item
                                </li>
                              ))}
                            </ul>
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
                          {Number.isFinite(item.unitPrice) && (
                            <p className="mt-2 text-xs font-semibold text-[#ff9a67]">
                              Unit price including add-ons · {formatPrice(item.unitPrice)}
                            </p>
                          )}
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
                          <span className="block text-[10px] uppercase tracking-wide text-[#817b73]">Line total · {item.quantity} {item.quantity === 1 ? 'item' : 'items'}</span>
                          <span className="font-semibold text-[#f5efe6]">
                            {Number.isFinite(item.lineTotal) ? formatPrice(item.lineTotal) : item.priceLabel || '—'}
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
              {pricing && !pricing.canProceed && (
                <p role="alert" className="mb-4 rounded-xl border border-amber-300/25 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">
                  Add {formatPrice(pricing.minimumOrderShortfall)} more to meet this location’s minimum order of {formatPrice(pricing.minimumOrderValue)}.
                </p>
              )}
              <div className="flex items-center justify-between text-sm text-[#c7beb5]">
                <span>Subtotal</span>
                <span className="font-display text-xl font-semibold text-[#f5efe6]">{hasUnknownPrice ? '—' : formatPrice(subtotal)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-[#c7beb5]">
                <span>Delivery charge</span>
                <span className="text-right font-semibold text-[#d7cec4]">{deliveryFeeLabel}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-[#c7beb5]">
                <span>Minimum order</span>
                <span className="text-right font-semibold text-[#d7cec4]">{minimumOrderLabel}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="font-semibold text-[#f5efe6]">Total</span>
                <span className="font-display text-xl font-bold text-[#ff9a67]">
                  {pricing ? formatPrice(pricing.total) : '—'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-[#817b73]">
                {pricing
                  ? 'Prices use the current menu and this delivery location’s settings.'
                  : hasUnknownPrice
                    ? 'Remove items with unconfirmed prices to calculate delivery pricing and a final total.'
                  : 'Select a serviceable saved address to see the delivery fee and final total.'}
              </p>
              <button
                type="button"
                onClick={onProceedToCheckout}
                disabled={!canCheckout}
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
