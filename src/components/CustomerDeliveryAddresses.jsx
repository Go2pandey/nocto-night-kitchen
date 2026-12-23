import { useState } from 'react'
import Brand from './Brand.jsx'
import { useCustomerAuth } from '../context/useCustomerAuth.js'
import { supabase } from '../lib/supabase.js'
import useCustomerDeliveryData from '../hooks/useCustomerDeliveryData.js'
import { getLoginPath, getSafeReturnPath } from '../utils/returnNavigation.js'

function AddressForm({ address, isFirstAddress, locations, busy, error, onCancel, onSave }) {
  const [locationId, setLocationId] = useState(address?.location_id ?? '')
  const [recipientName, setRecipientName] = useState(address?.recipient_name ?? '')
  const [mobileNumber, setMobileNumber] = useState(address?.mobile_number ?? '')
  const [houseFlatRoom, setHouseFlatRoom] = useState(address?.house_flat_room ?? '')
  const [buildingHostel, setBuildingHostel] = useState(address?.building_hostel ?? '')
  const [streetRoad, setStreetRoad] = useState(address?.street_road ?? '')
  const [landmark, setLandmark] = useState(address?.landmark ?? '')
  const [deliveryInstructions, setDeliveryInstructions] = useState(address?.delivery_instructions ?? '')
  const [isDefault, setIsDefault] = useState(address?.is_default ?? isFirstAddress)

  const selectedLocation = locations.find((location) => location.id === locationId)
  const canUseLocation = selectedLocation?.is_serviceable === true && selectedLocation.is_archived === false
  const hasServiceableLocations = locations.some((location) => location.is_serviceable && !location.is_archived)
  const hasCurrentLocation = locations.some((location) => location.id === address?.location_id)

  function handleSubmit(event) {
    event.preventDefault()
    if (!canUseLocation) return

    onSave({
      location_id: locationId,
      recipient_name: recipientName.trim(),
      mobile_number: mobileNumber.trim(),
      house_flat_room: houseFlatRoom.trim(),
      building_hostel: buildingHostel.trim() || null,
      street_road: streetRoad.trim(),
      landmark: landmark.trim() || null,
      delivery_instructions: deliveryInstructions.trim() || null,
      is_default: isDefault,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 rounded-2xl border border-[#f8783b]/25 bg-[#111216] p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold">{address ? 'Edit delivery address' : 'Add a delivery address'}</h3>
          <p className="mt-1 text-xs leading-5 text-[#999289]">Select a serviceable delivery location before entering the exact address.</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[#d7cec4] hover:border-white/30"
        >
          Cancel
        </button>
      </div>

      <label className="mt-5 block text-sm font-semibold text-[#d7cec4]">
        Delivery location
        <select
          required
          value={locationId}
          onChange={(event) => setLocationId(event.target.value)}
          className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
        >
          <option value="">Choose a delivery location</option>
          {address && !hasCurrentLocation && (
            <option value={address.location_id} disabled>
              {address.location_name_snapshot} — unavailable
            </option>
          )}
          {locations.map((location) => (
            <option
              key={location.id}
              value={location.id}
              disabled={!location.is_serviceable}
            >
              {location.name}{location.is_serviceable ? '' : ' — Not serviceable'}
            </option>
          ))}
        </select>
      </label>

      {canUseLocation ? (
        <>
          {selectedLocation.description && (
            <p className="mt-3 text-xs leading-5 text-[#a9a198]">{selectedLocation.description}</p>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#d7cec4]">
              Recipient name
              <input
                required
                maxLength={120}
                autoComplete="name"
                value={recipientName}
                onChange={(event) => setRecipientName(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
              />
            </label>
            <label className="text-sm font-semibold text-[#d7cec4]">
              Mobile number
              <input
                required
                type="tel"
                minLength={7}
                maxLength={20}
                autoComplete="tel"
                value={mobileNumber}
                onChange={(event) => setMobileNumber(event.target.value)}
                placeholder="Include country code if needed"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
              />
            </label>
            <label className="text-sm font-semibold text-[#d7cec4]">
              House / flat / room number
              <input
                required
                maxLength={160}
                autoComplete="address-line1"
                value={houseFlatRoom}
                onChange={(event) => setHouseFlatRoom(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
              />
            </label>
            <label className="text-sm font-semibold text-[#d7cec4]">
              Building or hostel name <span className="font-normal text-[#89837b]">(optional)</span>
              <input
                maxLength={160}
                autoComplete="organization"
                value={buildingHostel}
                onChange={(event) => setBuildingHostel(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
              />
            </label>
            <label className="text-sm font-semibold text-[#d7cec4] sm:col-span-2">
              Street / road
              <input
                required
                maxLength={200}
                autoComplete="address-line2"
                value={streetRoad}
                onChange={(event) => setStreetRoad(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
              />
            </label>
            <label className="text-sm font-semibold text-[#d7cec4]">
              Landmark <span className="font-normal text-[#89837b]">(optional)</span>
              <input
                maxLength={200}
                value={landmark}
                onChange={(event) => setLandmark(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
              />
            </label>
            <label className="text-sm font-semibold text-[#d7cec4]">
              Additional delivery instructions <span className="font-normal text-[#89837b]">(optional)</span>
              <textarea
                rows={2}
                maxLength={1000}
                value={deliveryInstructions}
                onChange={(event) => setDeliveryInstructions(event.target.value)}
                className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
              />
            </label>
          </div>
        </>
      ) : (
        <p role="status" className="mt-4 rounded-xl border border-amber-300/20 bg-amber-950/20 p-3 text-sm leading-5 text-amber-100">
          {!hasServiceableLocations
            ? 'There are currently no serviceable delivery locations. Please check back later.'
            : 'This location is unavailable. Select a serviceable location to enter or update this address.'}
        </p>
      )}

      {canUseLocation && (
        <label className="mt-5 flex items-start gap-3 text-sm text-[#d7cec4]">
          <input
            type="checkbox"
            checked={isDefault}
            disabled={isFirstAddress && !address}
            onChange={(event) => setIsDefault(event.target.checked)}
            className="mt-0.5 size-4 accent-[#f8783b] disabled:opacity-70"
          />
          <span>
            <span className="font-semibold">Set as default address</span>
            <span className="mt-1 block text-xs leading-5 text-[#999289]">
              {isFirstAddress && !address
                ? 'Your first saved address will be your default for delivery.'
                : 'Choosing this address as default will replace your current default.'}
            </span>
          </span>
        </label>
      )}

      {error && <p role="alert" className="mt-4 text-sm text-rose-200">{error}</p>}
      {canUseLocation && (
        <button
          type="submit"
          disabled={busy}
          className="mt-5 rounded-xl bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d] hover:bg-[#ff9867] disabled:cursor-wait disabled:opacity-50"
        >
          {busy ? 'Saving…' : address ? 'Save address' : 'Save delivery address'}
        </button>
      )}
    </form>
  )
}

function CustomerDeliveryAddresses() {
  const { user, loading: authLoading, error: authError } = useCustomerAuth()
  const userId = user?.id ?? null
  const deliveryData = useCustomerDeliveryData(userId)
  const { locations, addresses, state } = deliveryData
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [editingAddress, setEditingAddress] = useState(undefined)
  const [busy, setBusy] = useState(false)
  const returnPath = getSafeReturnPath(new URLSearchParams(window.location.search).get('returnTo'))
  const returnToCheckout = returnPath === '/checkout'
  const returnToCart = returnPath === '/?openCart=1'
  const signInPath = returnPath === '/' ? '/login' : getLoginPath(returnPath)

  async function saveAddress(values) {
    if (!user || !supabase) return
    setBusy(true)
    setFormError('')
    setNotice('')
    try {
      const location = locations.find((item) => item.id === values.location_id)
      if (!location?.is_serviceable || location.is_archived) {
        throw new Error('Select a location currently marked serviceable.')
      }

      let request = supabase.from('customer_addresses')
      if (editingAddress) {
        request = request.update(values).eq('id', editingAddress.id).eq('customer_id', user.id)
      } else {
        request = request.insert({ ...values, customer_id: user.id })
      }

      const { data, error: saveError } = await request.select('id').maybeSingle()
      if (saveError) throw saveError
      if (!data) throw new Error('Supabase did not confirm the address was saved.')

      setEditingAddress(undefined)
      setNotice(editingAddress ? 'Delivery address updated.' : 'Delivery address saved.')
      deliveryData.retry()
    } catch (saveError) {
      if (import.meta.env.DEV) console.error('[delivery addresses] Save failed.', saveError)
      setFormError(saveError instanceof Error && saveError.message === 'Select a location currently marked serviceable.'
        ? saveError.message
        : 'The address could not be saved. Check the selected location and try again.')
    } finally {
      setBusy(false)
    }
  }

  async function deleteAddress(address) {
    if (!window.confirm(`Remove the saved address for ${address.recipient_name}?`)) return
    if (!supabase || !user) return

    setBusy(true)
    setFormError('')
    setNotice('')
    try {
      const { data, error: deleteError } = await supabase
        .from('customer_addresses')
        .delete()
        .eq('id', address.id)
        .eq('customer_id', user.id)
        .select('id')
        .maybeSingle()
      if (deleteError) throw deleteError
      if (!data) throw new Error('Supabase did not confirm the address removal.')
      setNotice('Delivery address removed.')
      deliveryData.retry()
    } catch (deleteError) {
      if (import.meta.env.DEV) console.error('[delivery addresses] Delete failed.', deleteError)
      setFormError('The address could not be removed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (authLoading) {
    return <p role="status" className="min-h-screen bg-[#090a0d] p-8 text-[#f5efe6]">Loading account…</p>
  }

  if (!user) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#090a0d] px-5 py-10 text-[#f5efe6]">
        <section className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#111216] p-6 sm:p-9">
          <a href="/" aria-label="NOCTO Night Kitchen home" className="inline-flex"><Brand /></a>
          <h1 className="mt-8 font-display text-3xl font-semibold">Your delivery addresses</h1>
          <p className="mt-3 text-sm leading-6 text-[#aaa39a]">
            Sign in to manage saved addresses. Browsing the menu and using the cart remain public.
          </p>
          {authError && <p role="alert" className="mt-4 text-sm text-rose-200">{authError}</p>}
          <a
            href={signInPath}
            className="mt-6 inline-flex rounded-xl bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d]"
          >
            Sign in with email
          </a>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#090a0d] px-4 py-6 text-[#f5efe6] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <a href="/" aria-label="NOCTO Night Kitchen home" className="inline-flex"><Brand /></a>
          <a href={returnPath} className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#d7cec4] hover:border-[#f8783b]/50">
            {returnToCheckout ? 'Back to checkout' : returnToCart ? 'Return to cart' : 'Back to menu'}
          </a>
        </header>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f8783b]">Customer account</p>
            <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Delivery addresses</h1>
            <p className="mt-2 text-sm text-[#a9a198]">Signed in as {user.email}</p>
          </div>
          <button
            type="button"
            disabled={state !== 'ready' || editingAddress !== undefined}
            onClick={() => {
              setFormError('')
              setNotice('')
              setEditingAddress(null)
            }}
            className="rounded-xl bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d] hover:bg-[#ff9867] disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add address
          </button>
        </div>

        {state === 'loading' && (
          <p role="status" className="mt-6 rounded-xl border border-white/10 bg-[#141519] p-4 text-sm text-[#c7beb5]">
            Loading saved addresses and delivery locations…
          </p>
        )}
        {state === 'error' && (
          <div role="alert" className="mt-6 rounded-xl border border-rose-400/30 bg-rose-950/25 p-4 text-sm text-rose-100">
            <p>{deliveryData.error}</p>
            <button type="button" onClick={deliveryData.retry} className="mt-3 font-semibold underline underline-offset-4">Retry</button>
          </div>
        )}
        {notice && <p role="status" className="mt-5 text-sm text-emerald-200">{notice}</p>}
        {formError && state !== 'error' && editingAddress === undefined && (
          <p role="alert" className="mt-5 text-sm text-rose-200">{formError}</p>
        )}

        {editingAddress !== undefined && state === 'ready' && (
          <AddressForm
            key={editingAddress?.id ?? 'new'}
            address={editingAddress}
            isFirstAddress={addresses.length === 0}
            locations={locations}
            busy={busy}
            error={formError}
            onCancel={() => setEditingAddress(undefined)}
            onSave={saveAddress}
          />
        )}

        {state === 'ready' && (
          <div className="mt-6 space-y-4">
            {addresses.map((address) => {
              const location = locations.find((item) => item.id === address.location_id)
              const serviceable = location?.is_serviceable === true && !location.is_archived
              return (
                <article key={address.id} className="rounded-2xl border border-white/10 bg-[#141519] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-semibold">{address.recipient_name}</h2>
                        {address.is_default && (
                          <span className="rounded-full border border-[#f8783b]/30 bg-[#f8783b]/10 px-2.5 py-1 text-[10px] font-bold text-[#ffad83]">
                            DEFAULT
                          </span>
                        )}
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          serviceable ? 'bg-emerald-950/50 text-emerald-200' : 'bg-amber-950/50 text-amber-100'
                        }`}>
                          {serviceable ? 'SERVICEABLE' : 'LOCATION UNAVAILABLE'}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-medium text-[#d7cec4]">
                        {location?.name ?? address.location_name_snapshot}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#aaa39a]">
                        {address.house_flat_room}
                        {address.building_hostel ? `, ${address.building_hostel}` : ''}
                        {`, ${address.street_road}`}
                        {address.landmark ? ` · Near ${address.landmark}` : ''}
                      </p>
                      <p className="mt-1 text-xs text-[#8e887f]">{address.mobile_number}</p>
                      {!serviceable && (
                        <p className="mt-3 text-xs leading-5 text-amber-100">
                          This saved address was retained, but its location is no longer serviceable. Edit it and choose another serviceable location before future ordering.
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setFormError('')
                          setNotice('')
                          setEditingAddress(address)
                        }}
                        className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[#f5efe6] hover:border-white/30 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void deleteAddress(address)}
                        className="rounded-lg border border-rose-400/25 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/20 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
            {addresses.length === 0 && editingAddress === undefined && (
              <p className="rounded-2xl border border-dashed border-white/15 bg-[#141519]/60 p-6 text-sm leading-6 text-[#a9a198]">
                You have no saved delivery addresses. Add an address by selecting a serviceable location first.
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

export default CustomerDeliveryAddresses
