import { useEffect, useMemo } from 'react'
import Brand from './Brand.jsx'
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

function CheckoutPage({
  user,
  authLoading,
  items,
  subtotal,
  menuCatalogState,
  reloadCatalog,
  kitchenCanOrder,
  kitchenStatus,
  closureMessage,
  kitchenConnectionState,
  productAvailability,
  productAvailabilityState,
}) {
  const deliveryData = useCustomerDeliveryData(user?.id ?? null)
  const { addresses, locations, state: addressState, error: addressError } = deliveryData
  const { selectedAddressId, selectAddress } = useDeliveryAddressSelection(addresses, addressState)

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.replace(getLoginPath('/checkout'))
    }
  }, [authLoading, user])

  const hasUnknownPrice = items.some((item) => (
    !Number.isFinite(item.unitPrice) || !Number.isFinite(item.lineTotal)
  ))
  const unavailableItems = items.filter((item) => (
    item.isCatalogUnavailable
      || productAvailabilityState !== 'ready'
      || productAvailability[item.productId] !== 'available'
      || !Number.isFinite(item.unitPrice)
  ))
  const menuReady = menuCatalogState === 'ready'
  const kitchenReady = kitchenConnectionState === 'connected' && kitchenCanOrder
  const availabilityReady = productAvailabilityState === 'ready'
  const hasItems = items.length > 0

  const addressPricing = useMemo(() => {
    if (addressState !== 'ready') {
      return { state: addressState, address: null, location: null, pricing: null }
    }
    if (hasUnknownPrice) {
      return { state: 'invalid-cart', address: null, location: null, pricing: null }
    }

    try {
      return resolveAddressPricing(addresses, locations, selectedAddressId, subtotal)
    } catch (error) {
      if (import.meta.env.DEV) console.error('[checkout] Current delivery pricing is invalid.', error)
      return { state: 'pricing-error', address: null, location: null, pricing: null }
    }
  }, [addressState, addresses, hasUnknownPrice, locations, selectedAddressId, subtotal])

  const pricing = addressPricing.pricing
  const canContinue = menuReady
    && kitchenReady
    && availabilityReady
    && hasItems
    && unavailableItems.length === 0
    && addressState === 'ready'
    && addressPricing.state === 'ready'
    && pricing?.canProceed === true

  if (authLoading || !user) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#090a0d] px-5 text-[#f5efe6]">
        <p role="status" className="text-sm text-[#c1b9b0]">
          {authLoading ? 'Checking your sign-in…' : 'Redirecting to customer sign in…'}
        </p>
      </main>
    )
  }

  function retryDeliveryData() {
    deliveryData.retry()
  }

  return (
    <div className="min-h-screen bg-[#090a0d] text-[#f5efe6]">
      <header className="border-b border-white/[0.07]">
        <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <a href="/" aria-label="NOCTO Night Kitchen home">
            <Brand />
          </a>
          <a
            href="/#menu"
            className="rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#e2d9cf] transition-colors hover:border-[#f8783b]/60 hover:text-[#ff9a67] sm:text-sm"
          >
            ← <span className="ml-1">Back to menu</span>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16 pt-9 sm:px-8 sm:pb-20 sm:pt-12 lg:px-12">
        <div className="mb-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#f8783b] sm:text-xs">
            Almost there
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#a9a198]">
            Review your cart and choose a saved home-delivery address.
          </p>
        </div>

        {menuCatalogState === 'loading' && (
          <p role="status" className="mb-6 rounded-xl border border-white/10 bg-[#111216] p-4 text-sm text-[#c1b9b0]">
            Verifying the current menu and cart…
          </p>
        )}
        {menuCatalogState === 'error' && (
          <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-400/30 bg-rose-950/20 p-4">
            <p className="text-sm leading-6 text-rose-100">
              The current menu could not be verified. Checkout is paused until it is available.
            </p>
            <button
              type="button"
              onClick={() => void reloadCatalog()}
              className="rounded-lg border border-rose-200/30 px-3 py-2 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-100/10"
            >
              Retry menu
            </button>
          </div>
        )}

        {hasItems ? (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <section className="rounded-2xl border border-white/[0.08] bg-[#111216] p-4 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f8783b]">Fulfilment</p>
                    <h2 className="mt-1 font-display text-xl font-semibold sm:text-2xl">Home Delivery</h2>
                  </div>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#aaa39a]">
                    Delivery only
                  </span>
                </div>
                <p className="mt-4 text-xs leading-5 text-[#817b73]">
                  NOCTO currently offers home delivery only. No order is placed or payment initiated on this page.
                </p>
              </section>

              <section className="rounded-2xl border border-white/[0.08] bg-[#111216] p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f8783b]">Delivery details</p>
                    <h2 className="mt-1 font-display text-xl font-semibold">Choose a saved address</h2>
                  </div>
                  <a
                    href="/addresses?returnTo=%2Fcheckout"
                    className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[#f5efe6] transition-colors hover:border-[#f8783b]/60 hover:text-[#ff9a67]"
                  >
                    {addresses.length > 0 ? 'Manage addresses' : '+ Add an address'}
                  </a>
                </div>

                {addressState === 'loading' && (
                  <p role="status" className="mt-4 rounded-xl border border-white/10 bg-[#090a0d]/70 p-3 text-xs leading-5 text-[#b8b0a7]">
                    Loading your saved addresses and current delivery settings…
                  </p>
                )}
                {addressState === 'error' && (
                  <div role="alert" className="mt-4 rounded-xl border border-rose-400/25 bg-rose-950/20 p-3">
                    <p className="text-xs leading-5 text-rose-100">{addressError}</p>
                    <button
                      type="button"
                      onClick={retryDeliveryData}
                      className="mt-3 text-xs font-semibold text-[#ffb28c] underline underline-offset-4"
                    >
                      Retry
                    </button>
                  </div>
                )}
                {addressState === 'ready' && addresses.length === 0 && (
                  <p className="mt-4 rounded-xl border border-dashed border-white/15 bg-[#090a0d]/70 p-4 text-sm leading-6 text-[#b8b0a7]">
                    You do not have a saved delivery address yet. Add one to view the location’s current delivery pricing.
                    <a href="/addresses?returnTo=%2Fcheckout" className="ml-1 font-semibold text-[#ffb28c] underline underline-offset-4">
                      Add an address
                    </a>
                  </p>
                )}

                {addressState === 'ready' && addresses.length > 0 && (
                  <fieldset className="mt-4 space-y-3">
                    <legend className="sr-only">Select a delivery address</legend>
                    {addresses.map((address) => {
                      const location = locations.find((item) => item.id === address.location_id)
                      const serviceable = location?.is_serviceable === true && location.is_archived === false
                      const selected = selectedAddressId === address.id
                      return (
                        <label
                          key={address.id}
                          className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                            selected
                              ? 'border-[#f8783b]/70 bg-[#f8783b]/[0.07]'
                              : 'border-white/10 bg-[#090a0d]/60 hover:border-white/25'
                          } ${serviceable ? '' : 'opacity-75'}`}
                        >
                          <input
                            type="radio"
                            name="delivery-address"
                            value={address.id}
                            checked={selected}
                            disabled={!serviceable}
                            onChange={() => selectAddress(address.id)}
                            className="mt-1 size-4 shrink-0 accent-[#f8783b]"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[#f5efe6]">{address.recipient_name}</span>
                              {address.is_default && (
                                <span className="rounded-full border border-[#f8783b]/30 bg-[#f8783b]/10 px-2 py-0.5 text-[9px] font-bold text-[#ffad83]">
                                  DEFAULT
                                </span>
                              )}
                              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                serviceable
                                  ? 'bg-emerald-950/50 text-emerald-200'
                                  : 'bg-amber-950/50 text-amber-100'
                              }`}>
                                {serviceable ? 'SERVICEABLE' : 'LOCATION UNAVAILABLE'}
                              </span>
                            </span>
                            <span className="mt-1 block text-xs text-[#b9b0a7]">{address.mobile_number}</span>
                            <span className="mt-2 block text-sm leading-5 text-[#d3cbc2]">{formatFullAddress(address)}</span>
                            <span className="mt-2 block text-xs text-[#ffad83]">
                              Delivery location: {location?.name ?? address.location_name_snapshot}
                            </span>
                          </span>
                        </label>
                      )
                    })}
                  </fieldset>
                )}

                {addressPricing.state === 'unavailable-location' && (
                  <p role="alert" className="mt-4 rounded-xl border border-amber-300/25 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">
                    This address’s delivery location is no longer serviceable or has been archived. Checkout is blocked; select another available address or update this one.
                  </p>
                )}
                {addressPricing.state === 'pricing-error' && (
                  <p role="alert" className="mt-4 rounded-xl border border-rose-400/25 bg-rose-950/20 p-3 text-xs leading-5 text-rose-100">
                    The selected location’s delivery settings could not be validated. Checkout is paused; please retry.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-white/[0.08] bg-[#111216] p-4 sm:p-6">
                <div className="flex items-end justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f8783b]">Your selection</p>
                    <h2 className="mt-1 font-display text-xl font-semibold sm:text-2xl">Cart items</h2>
                  </div>
                  <span className="text-xs text-[#a9a198]">
                    {items.reduce((count, item) => count + item.quantity, 0)} items
                  </span>
                </div>

                <ul className="divide-y divide-white/[0.08]">
                  {items.map((item) => (
                    <li key={item.lineId} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#f5efe6]">{item.name}</h3>
                        {item.addOns.length > 0 && (
                          <ul className="mt-1 space-y-1 text-xs leading-5 text-[#a9a198]">
                            {item.addOns.map((addOn) => (
                              <li key={addOn.id}>
                                + {addOn.name} · {formatPrice(addOn.price)} each
                              </li>
                            ))}
                          </ul>
                        )}
                        <p className="mt-1 text-xs text-[#8e8982]">Quantity: {item.quantity}</p>
                        {Number.isFinite(item.productPrice) && Number.isFinite(item.unitPrice) ? (
                          <p className="mt-1 text-xs text-[#ff9a67]">
                            Product {formatPrice(item.productPrice)} · {formatPrice(item.unitPrice)} per item with add-ons
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-amber-200">{item.priceLabel || 'Current price unavailable'}</p>
                        )}
                      </div>
                      <p className="shrink-0 font-semibold text-[#f5efe6]">
                        {Number.isFinite(item.lineTotal)
                        ? formatPrice(item.lineTotal)
                        : '—'}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="rounded-2xl border border-white/[0.08] bg-[#111216] p-5 sm:p-6 lg:sticky lg:top-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f8783b]">Order overview</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Summary</h2>

              {!menuReady && (
                <p role="status" className="mt-5 rounded-xl border border-amber-300/20 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">
                  Menu details are being verified. Do not proceed until verification finishes.
                </p>
              )}
              {menuCatalogState === 'ready' && !availabilityReady && (
                <p role="status" className="mt-5 rounded-xl border border-amber-300/20 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">
                  Product availability cannot currently be verified. Checkout is paused.
                </p>
              )}
              {menuReady && availabilityReady && !kitchenReady && (
                <p role="status" className="mt-5 rounded-xl border border-amber-300/20 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">
                  {kitchenConnectionState === 'connected' && kitchenStatus === 'OFFLINE'
                    ? closureMessage?.trim() || 'The kitchen is currently OFFLINE. Checkout is paused.'
                    : 'Kitchen status cannot be verified. Checkout is paused.'}
                </p>
              )}
              {unavailableItems.length > 0 && availabilityReady && (
                <div role="alert" className="mt-5 rounded-xl border border-rose-400/25 bg-rose-950/20 p-3 text-xs leading-5 text-rose-100">
                  <p>These cart items are unavailable or have unverified prices:</p>
                  <ul className="mt-2 list-inside list-disc">
                    {unavailableItems.map((item) => <li key={item.lineId}>{item.name}</li>)}
                  </ul>
                  <p className="mt-2">Return to the menu to review your cart before continuing.</p>
                  <a href="/#menu" className="mt-3 inline-flex font-semibold text-[#ffb28c] underline underline-offset-4">
                    Return to menu and cart
                  </a>
                </div>
              )}

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between gap-4 text-[#c7beb5]">
                  <dt>Subtotal</dt>
                  <dd className="font-semibold text-[#f5efe6]">
                    {hasUnknownPrice ? '—' : formatPrice(subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 text-[#c7beb5]">
                  <dt>Delivery charge</dt>
                  <dd className="text-right font-semibold text-[#d7cec4]">
                    {pricing ? formatPrice(pricing.deliveryCharge) : 'Select a serviceable address'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 text-[#c7beb5]">
                  <dt>Minimum order</dt>
                  <dd className="text-right font-semibold text-[#d7cec4]">
                    {pricing
                      ? `${formatPrice(pricing.minimumOrderValue)} · ${pricing.minimumOrderMet ? 'Met' : 'Not met'}`
                      : 'After address selection'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-white/10 pt-4 font-semibold text-[#f5efe6]">
                  <dt>Total</dt>
                  <dd className="font-display text-xl text-[#ff9a67]">
                    {pricing ? formatPrice(pricing.total) : '—'}
                  </dd>
                </div>
              </dl>

              {pricing && !pricing.canProceed && (
                <p role="alert" className="mt-4 rounded-xl border border-amber-300/25 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100">
                  Add {formatPrice(pricing.minimumOrderShortfall)} more to meet this location’s minimum order of {formatPrice(pricing.minimumOrderValue)}.
                </p>
              )}
              {addressPricing.state === 'missing-address' && addressState === 'ready' && addresses.length > 0 && (
                <p role="status" className="mt-4 text-xs leading-5 text-[#aaa39a]">
                  Select a saved address to calculate location-specific delivery pricing.
                </p>
              )}
              <p className="mt-4 text-xs leading-5 text-[#817b73]">
                Pricing uses the current menu and selected location settings. No order is placed and no payment is initiated here.
              </p>

              {canContinue ? (
                <p role="status" className="mt-5 rounded-xl border border-emerald-300/20 bg-emerald-950/20 p-3 text-xs leading-5 text-emerald-100">
                  Cart, address, current delivery pricing, and kitchen availability are verified. Order placement will be added in a later stage.
                </p>
              ) : (
                <p role="status" className="mt-5 text-xs leading-5 text-[#aaa39a]">
                  Checkout is unavailable until your cart, address, minimum order, and current kitchen availability are valid.
                </p>
              )}
            </aside>
          </div>
        ) : menuCatalogState === 'ready' ? (
          <section className="rounded-2xl border border-white/[0.08] bg-[#111216] px-5 py-12 text-center sm:px-8">
            <span aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-full bg-white/[0.05] text-xl text-[#f8783b]">✦</span>
            <h2 className="mt-5 font-display text-2xl font-semibold">Your cart is empty</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#a9a198]">
              It may be empty, or menu items that are no longer available were removed when your cart was checked.
            </p>
            <a
              href="/#menu"
              className="mt-6 inline-flex rounded-xl bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d] transition-colors hover:bg-[#ff9867]"
            >
              Return to the menu
            </a>
          </section>
        ) : null}
      </main>
    </div>
  )
}

export default CheckoutPage
