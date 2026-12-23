import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { fetchDeliveryLocations } from '../services/deliveryLocations.js'

function parseNonNegativeAmount(value, label) {
  const trimmedValue = value.trim()
  const amount = Number(trimmedValue)
  const fractionalDigits = trimmedValue.split('.')[1]?.length ?? 0

  if (
    trimmedValue === ''
    || !Number.isFinite(amount)
    || amount < 0
    || fractionalDigits > 2
  ) {
    throw new Error(`${label} must be a non-negative amount with at most two decimal places.`)
  }
  return amount
}

function formatInrAmount(value) {
  const amount = Number(value)
  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
    : '—'
}

function LocationForm({ location, onClose, onSaved }) {
  const [name, setName] = useState(location?.name ?? '')
  const [description, setDescription] = useState(location?.description ?? '')
  const [sortOrder, setSortOrder] = useState(location?.sort_order ?? 0)
  const [isServiceable, setIsServiceable] = useState(location?.is_serviceable ?? true)
  const [deliveryCharge, setDeliveryCharge] = useState(String(location?.delivery_charge ?? 0))
  const [minimumOrderValue, setMinimumOrderValue] = useState(String(location?.minimum_order_value ?? 0))
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(
    location?.free_delivery_threshold == null ? '' : String(location.free_delivery_threshold),
  )
  const [deliveryChargesEnabled, setDeliveryChargesEnabled] = useState(
    location?.delivery_charges_enabled === true,
  )
  const [freeDeliveryEnabled, setFreeDeliveryEnabled] = useState(
    location?.free_delivery_threshold != null,
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')

    try {
      const values = {
        name: name.trim(),
        description: description.trim() || null,
        sort_order: Number(sortOrder),
        is_serviceable: isServiceable,
        delivery_charge: parseNonNegativeAmount(deliveryCharge, 'Delivery charge'),
        minimum_order_value: parseNonNegativeAmount(minimumOrderValue, 'Minimum order value'),
        free_delivery_threshold: freeDeliveryEnabled
          ? parseNonNegativeAmount(freeDeliveryThreshold, 'Free-delivery threshold')
          : null,
        delivery_charges_enabled: deliveryChargesEnabled,
      }

      let request = supabase.from('delivery_locations')
      if (location) {
        request = request.update(values).eq('id', location.id)
      } else {
        request = request.insert(values)
      }

      const { data, error: saveError } = await request.select('id').maybeSingle()
      if (saveError) throw new Error(saveError.message)
      if (!data) throw new Error('Supabase did not confirm the location was saved.')

      await onSaved(location ? 'Delivery location updated.' : 'Delivery location added.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save this delivery location.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 rounded-2xl border border-[#f8783b]/25 bg-[#141519] p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">
            {location ? 'Edit delivery location' : 'Add delivery location'}
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#a9a198]">
            Customers can see active locations and can only select serviceable ones.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[#d7cec4] hover:border-white/30"
        >
          Cancel
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold text-[#d7cec4]">
          Location name
          <input
            required
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter an admin-managed location"
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
          />
        </label>
        <label className="text-sm font-semibold text-[#d7cec4]">
          Sort order
          <input
            type="number"
            step="1"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
          />
        </label>
        <label className="text-sm font-semibold text-[#d7cec4] md:col-span-2">
          Description or delivery instructions <span className="font-normal text-[#8e887f]">(optional)</span>
          <textarea
            rows={3}
            maxLength={1000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
          />
        </label>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#090a0d]/60 p-4">
        <input
          type="checkbox"
          checked={isServiceable}
          onChange={(event) => setIsServiceable(event.target.checked)}
          className="mt-1 size-4 accent-[#f8783b]"
        />
        <span>
          <span className="block text-sm font-semibold text-[#f5efe6]">
            {isServiceable ? 'Serviceable' : 'Not serviceable'}
          </span>
          <span className="mt-1 block text-xs leading-5 text-[#8e887f]">
            Changing this does not remove existing customer addresses.
          </span>
        </span>
      </label>

      <fieldset className="mt-6 rounded-2xl border border-white/10 bg-[#090a0d]/50 p-4 sm:p-5">
        <legend className="px-2 font-display text-lg font-semibold text-[#f5efe6]">
          Delivery pricing
        </legend>
        <p className="text-xs leading-5 text-[#8e887f]">
          New and existing locations start with ₹0 charges, ₹0 minimum, and charges disabled. Configure each location independently.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-[#d7cec4]">
            Delivery charge (INR)
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={deliveryCharge}
              onChange={(event) => setDeliveryCharge(event.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
            />
            {!deliveryChargesEnabled && (
              <span className="mt-1 block text-xs font-normal text-[#817b73]">
                Configured amount is saved but not applied while charges are disabled.
              </span>
            )}
          </label>
          <label className="text-sm font-semibold text-[#d7cec4]">
            Minimum order value (INR)
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={minimumOrderValue}
              onChange={(event) => setMinimumOrderValue(event.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
            />
            <span className="mt-1 block text-xs font-normal text-[#817b73]">
              Applies independently of whether delivery charges are enabled.
            </span>
          </label>
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#141519] p-4">
          <input
            type="checkbox"
            checked={deliveryChargesEnabled}
            onChange={(event) => setDeliveryChargesEnabled(event.target.checked)}
            className="mt-1 size-4 accent-[#f8783b]"
          />
          <span>
            <span className="block text-sm font-semibold text-[#f5efe6]">
              {deliveryChargesEnabled ? 'Delivery charges enabled' : 'Delivery charges disabled'}
            </span>
            <span className="mt-1 block text-xs leading-5 text-[#8e887f]">
              {deliveryChargesEnabled
                ? 'The configured charge applies unless the free-delivery threshold is met.'
                : 'Customers at this location are charged ₹0 for delivery.'}
            </span>
          </span>
        </label>

        <div className="mt-4 rounded-xl border border-white/10 bg-[#141519] p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={freeDeliveryEnabled}
              onChange={(event) => setFreeDeliveryEnabled(event.target.checked)}
              className="mt-1 size-4 accent-[#f8783b]"
            />
            <span>
              <span className="block text-sm font-semibold text-[#f5efe6]">
                {freeDeliveryEnabled ? 'Free-delivery threshold enabled' : 'Free-delivery threshold disabled'}
              </span>
              <span className="mt-1 block text-xs leading-5 text-[#8e887f]">
                When enabled, delivery is free at or above the configured cart subtotal.
              </span>
            </span>
          </label>
          <label className={`mt-4 block text-sm font-semibold ${
            freeDeliveryEnabled ? 'text-[#d7cec4]' : 'text-[#817b73]'
          }`}>
            Free-delivery threshold (INR)
            <input
              type="number"
              min="0"
              step="0.01"
              required={freeDeliveryEnabled}
              disabled={!freeDeliveryEnabled}
              value={freeDeliveryThreshold}
              onChange={(event) => setFreeDeliveryThreshold(event.target.value)}
              placeholder={freeDeliveryEnabled ? 'Enter threshold' : 'Disabled (NULL)'}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none placeholder:text-[#68635e] focus:border-[#f8783b] disabled:cursor-not-allowed disabled:opacity-50"
            />
          </label>
        </div>
      </fieldset>

      {error && <p role="alert" className="mt-4 text-sm text-rose-200">{error}</p>}
      <button
        type="submit"
        disabled={busy || !name.trim()}
        className="mt-5 rounded-xl bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d] hover:bg-[#ff9867] disabled:cursor-wait disabled:opacity-50"
      >
        {busy ? 'Saving…' : location ? 'Save changes' : 'Add location'}
      </button>
    </form>
  )
}

function formatUpdatedAt(timestamp) {
  if (!timestamp) return '—'
  return new Date(timestamp).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function AdminDeliveryLocations() {
  const [locations, setLocations] = useState([])
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editingLocation, setEditingLocation] = useState(undefined)
  const [busyId, setBusyId] = useState('')

  const refreshLocations = useCallback(async () => {
    if (!supabase) {
      setState('error')
      setError('Supabase is not configured. Delivery locations cannot be managed.')
      return false
    }

    setState('loading')
    try {
      const rows = await fetchDeliveryLocations({ includeArchived: true })
      setLocations(rows)
      setState('ready')
      setError('')
      return true
    } catch (loadError) {
      if (import.meta.env.DEV) console.error('[delivery locations] Admin list failed.', loadError)
      setState('error')
      setError('Delivery locations could not be loaded. Check Supabase permissions and try again.')
      return false
    }
  }, [])

  useEffect(() => {
    const initialLoadTimer = window.setTimeout(() => {
      void refreshLocations()
    }, 0)
    if (!supabase) {
      return () => window.clearTimeout(initialLoadTimer)
    }

    const channel = supabase
      .channel('admin-delivery-locations')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'delivery_locations',
        select: ['id'],
      }, () => {
        void refreshLocations()
      })
      .subscribe()

    return () => {
      window.clearTimeout(initialLoadTimer)
      void supabase.removeChannel(channel)
    }
  }, [refreshLocations])

  async function handleSaved(message) {
    setEditingLocation(undefined)
    setNotice(message)
    setError('')
    await refreshLocations()
  }

  async function updateLocation(location, changes, message) {
    setBusyId(location.id)
    setError('')
    setNotice('')
    try {
      const { data, error: updateError } = await supabase
        .from('delivery_locations')
        .update(changes)
        .eq('id', location.id)
        .select('id')
        .maybeSingle()
      if (updateError) throw new Error(updateError.message)
      if (!data) throw new Error('Supabase did not confirm the location update.')
      setNotice(message)
      await refreshLocations()
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update this location.')
    } finally {
      setBusyId('')
    }
  }

  function archiveLocation(location) {
    if (!window.confirm(
      `Archive “${location.name}”? Existing customer addresses will remain saved, but customers can no longer select this location.`,
    )) return
    void updateLocation(location, { is_archived: true }, `${location.name} archived. Existing addresses were retained.`)
  }

  function toggleServiceability(location) {
    const nextServiceable = !location.is_serviceable
    if (!nextServiceable && !window.confirm(
      `Mark “${location.name}” not serviceable? Existing customer addresses will remain saved, but customers will need another location for future ordering.`,
    )) return

    void updateLocation(
      location,
      { is_serviceable: nextServiceable },
      `${location.name} marked ${nextServiceable ? 'serviceable' : 'not serviceable'}.`,
    )
  }

  function restoreLocation(location) {
    void updateLocation(location, { is_archived: false }, `${location.name} restored.`)
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f8783b]">Service area setup</p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Delivery Locations</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#a9a198]">
            Manage customer-selectable delivery areas. No locations are preconfigured; add the locations your kitchen actually serves.
          </p>
        </div>
        <button
          type="button"
          disabled={state !== 'ready' || editingLocation !== undefined}
          onClick={() => setEditingLocation(null)}
          className="rounded-xl bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d] hover:bg-[#ff9867] disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add location
        </button>
      </div>

      {state === 'loading' && (
        <p role="status" className="mt-6 rounded-xl border border-white/10 bg-[#141519] p-4 text-sm text-[#c7beb5]">
          Loading delivery locations…
        </p>
      )}
      {state === 'error' && (
        <div role="alert" className="mt-6 rounded-xl border border-rose-400/30 bg-rose-950/25 p-4 text-sm text-rose-100">
          <p>{error}</p>
          <button type="button" onClick={() => void refreshLocations()} className="mt-3 font-semibold underline underline-offset-4">
            Retry
          </button>
        </div>
      )}
      {notice && <p role="status" className="mt-5 text-sm text-emerald-200">{notice}</p>}

      {editingLocation !== undefined && (
        <LocationForm
          key={editingLocation?.id ?? 'new'}
          location={editingLocation}
          onClose={() => setEditingLocation(undefined)}
          onSaved={handleSaved}
        />
      )}

      <div className="mt-6 space-y-3">
        {state === 'ready' && locations.map((location) => (
          <article key={location.id} className="rounded-2xl border border-white/10 bg-[#141519] p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-semibold">{location.name}</h2>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    location.is_archived
                      ? 'bg-white/10 text-[#a9a198]'
                      : location.is_serviceable
                        ? 'bg-emerald-950/50 text-emerald-200'
                        : 'bg-amber-950/50 text-amber-100'
                  }`}>
                    {location.is_archived ? 'ARCHIVED' : location.is_serviceable ? 'SERVICEABLE' : 'NOT SERVICEABLE'}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#a9a198]">
                  {location.description || 'No description or delivery instructions.'}
                </p>
                <p className="mt-3 text-xs text-[#817b73]">
                  Sort order {location.sort_order} · Created {formatUpdatedAt(location.created_at)} · Updated {formatUpdatedAt(location.updated_at)}
                </p>
                <dl className="mt-4 grid gap-3 rounded-xl border border-white/[0.07] bg-[#090a0d]/50 p-3 text-xs sm:grid-cols-2">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#8e887f]">Configured delivery charge</dt>
                    <dd className="font-semibold text-[#f5efe6]">{formatInrAmount(location.delivery_charge)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#8e887f]">Minimum order</dt>
                    <dd className="font-semibold text-[#f5efe6]">{formatInrAmount(location.minimum_order_value)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#8e887f]">Free-delivery threshold</dt>
                    <dd className="font-semibold text-[#f5efe6]">
                      {location.free_delivery_threshold == null
                        ? 'Disabled'
                        : formatInrAmount(location.free_delivery_threshold)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#8e887f]">Delivery charges</dt>
                    <dd className={`font-semibold ${
                      location.delivery_charges_enabled ? 'text-emerald-200' : 'text-[#a9a198]'
                    }`}>
                      {location.delivery_charges_enabled ? 'Enabled' : 'Disabled · ₹0 applied'}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                <button
                  type="button"
                  disabled={Boolean(busyId) || editingLocation !== undefined}
                  onClick={() => setEditingLocation(location)}
                  className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[#f5efe6] hover:border-white/30 disabled:opacity-40"
                >
                  Edit
                </button>
                {location.is_archived ? (
                  <button
                    type="button"
                    disabled={Boolean(busyId)}
                    onClick={() => restoreLocation(location)}
                    className="rounded-lg border border-emerald-400/30 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-950/30 disabled:opacity-40"
                  >
                    {busyId === location.id ? 'Saving…' : 'Restore'}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => toggleServiceability(location)}
                      className="rounded-lg border border-amber-300/25 px-3 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-950/20 disabled:opacity-40"
                    >
                      {busyId === location.id
                        ? 'Saving…'
                        : location.is_serviceable ? 'Mark not serviceable' : 'Mark serviceable'}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => archiveLocation(location)}
                      className="rounded-lg border border-rose-400/25 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/20 disabled:opacity-40"
                    >
                      Archive
                    </button>
                  </>
                )}
              </div>
            </div>
          </article>
        ))}
        {state === 'ready' && locations.length === 0 && (
          <p className="rounded-2xl border border-dashed border-white/15 bg-[#141519]/60 p-6 text-sm leading-6 text-[#a9a198]">
            No delivery locations have been added yet. Add only areas the kitchen can currently serve.
          </p>
        )}
      </div>
    </section>
  )
}

export default AdminDeliveryLocations
