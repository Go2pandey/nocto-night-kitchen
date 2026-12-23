import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { uploadMenuImage } from '../services/menuStorage.js'

function createProductId() {
  return globalThis.crypto?.randomUUID?.() ?? ''
}

function ProductFormModal({ product, categories, onClose, onSaved, reloadCatalog }) {
  const [productId] = useState(() => product?.id ?? createProductId())
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [price, setPrice] = useState(product?.price === null || product?.price === undefined
    ? ''
    : String(product.price))
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? '')
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? '')
  const [imageStoragePath, setImageStoragePath] = useState(product?.imageStoragePath ?? '')
  const [imageAlt, setImageAlt] = useState(product?.imageAlt ?? '')
  const [imageFit, setImageFit] = useState(product?.imageFit ?? 'cover')
  const [selectedFile, setSelectedFile] = useState(null)
  const [isPublished, setIsPublished] = useState(product?.isPublished ?? false)
  const [vegetarianConfirmed, setVegetarianConfirmed] = useState(Boolean(product))
  const [addons, setAddons] = useState(() => (
    product?.addOns.map((addon) => ({
      id: addon.id,
      name: addon.name,
      price: String(addon.price),
    })) ?? []
  ))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [warning, setWarning] = useState('')
  const previewUrl = useMemo(
    () => selectedFile ? URL.createObjectURL(selectedFile) : null,
    [selectedFile],
  )
  const imagePreviewUrl = previewUrl || imageUrl || '/images/menu/photo-coming-soon.svg'

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  function updateAddon(addonId, field, value) {
    setAddons((current) => current.map((addon) => (
      addon.id === addonId ? { ...addon, [field]: value } : addon
    )))
  }

  function addAddon() {
    const addonId = globalThis.crypto?.randomUUID?.()
    if (!addonId) {
      setError('Secure add-on IDs are unavailable in this browser.')
      return
    }
    setAddons((current) => [...current, { id: addonId, name: '', price: '' }])
    setError('')
  }

  async function handleRemoveImage() {
    if (!product || !imageUrl) return
    if (!window.confirm('Remove this product image? The Storage file will be retained.')) return
    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    setSaving(true)
    setError('')
    setWarning('')
    try {
      const { data, error: removeError } = await supabase
        .from('products')
        .update({
          image_url: null,
          image_storage_path: null,
          image_alt: '',
        })
        .eq('id', productId)
        .select('id')
        .maybeSingle()

      if (removeError) throw new Error(removeError.message)
      if (!data) throw new Error('Supabase did not confirm the image removal.')

      setImageUrl('')
      setImageStoragePath('')
      setImageAlt('')
      setSelectedFile(null)

      const refreshed = await reloadCatalog()
      setWarning(refreshed
        ? 'Image removed from this product. The Storage file was retained.'
        : 'Image removed from this product, but the menu could not be refreshed. Reload the page to verify it. The Storage file was retained.')
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'Unable to remove the product image.')
    } finally {
      setSaving(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setWarning('')

    if (!productId) {
      setError('This browser cannot create a secure product ID. Use a current browser over HTTPS.')
      return
    }
    if (!name.trim() || !description.trim()) {
      setError('Enter both a product name and description.')
      return
    }
    if (!categoryId) {
      setError('Choose a menu category.')
      return
    }
    if (!vegetarianConfirmed) {
      setError('Confirm that the product and image meet NOCTO’s strict pure-vegetarian requirements.')
      return
    }

    let priceInr = null
    let priceLabel = null
    if (price.trim()) {
      priceInr = Number(price)
      if (!Number.isFinite(priceInr) || priceInr < 0) {
        setError('Enter a valid non-negative INR price.')
        return
      }
    } else if (productId === 'cold-drink') {
      priceLabel = 'MRP'
    } else {
      setError('Enter a numeric INR price. Only Cold Drink may remain MRP-only.')
      return
    }

    const seenAddonIds = new Set()
    const parsedAddons = []
    for (const [index, addon] of addons.entries()) {
      const addonPrice = Number(addon.price)
      if (!addon.id || seenAddonIds.has(addon.id) || !addon.name.trim()) {
        setError('Each add-on needs a unique ID and a name.')
        return
      }
      if (!addon.price.trim() || !Number.isFinite(addonPrice) || addonPrice < 0) {
        setError(`Enter a valid INR price for the add-on “${addon.name.trim()}”.`)
        return
      }
      seenAddonIds.add(addon.id)
      parsedAddons.push({
        addon_id: addon.id,
        name: addon.name.trim(),
        price_inr: addonPrice,
        sort_order: index + 1,
      })
    }

    const finalImageUrl = selectedFile ? null : imageUrl || null
    const finalImageAlt = imageAlt.trim()
    if (isPublished && (selectedFile || finalImageUrl) && !finalImageAlt) {
      setError('Products with an image need descriptive alt text before publishing.')
      return
    }
    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    setSaving(true)
    let uploadedImage = null
    try {
      if (selectedFile) {
        uploadedImage = await uploadMenuImage(selectedFile, productId)
      }

      const nextImageUrl = uploadedImage?.url ?? finalImageUrl
      const nextStoragePath = (uploadedImage?.path ?? imageStoragePath) || null
      const { data, error: saveError } = await supabase.rpc('save_menu_product', {
        p_product: {
          id: productId,
          name: name.trim(),
          description: description.trim(),
          price_inr: priceInr,
          price_label: priceLabel,
          category_id: categoryId,
          image_url: nextImageUrl,
          image_storage_path: nextStoragePath,
          image_alt: finalImageAlt,
          image_fit: imageFit,
          is_published: isPublished,
        },
        p_addons: parsedAddons,
      })

      if (saveError) throw new Error(saveError.message)
      if (data !== productId) {
        throw new Error('Supabase did not confirm the product save.')
      }

      let cleanupWarning = ''
      if (product?.imageStoragePath && product.imageStoragePath !== nextStoragePath) {
        cleanupWarning = 'The previous photo was retained in Storage. Automatic deletion is disabled to avoid removing an image still referenced by another product.'
      }

      const refreshed = await reloadCatalog()
      if (!refreshed) {
        cleanupWarning = [
          cleanupWarning,
          'Product changes were saved, but the live catalog could not be refreshed. Reload the page after checking Supabase.',
        ].filter(Boolean).join(' ')
      }
      setWarning(cleanupWarning)
      onSaved({ warning: cleanupWarning })
    } catch (saveError) {
      let cleanupMessage = ''
      if (uploadedImage?.path) {
        cleanupMessage = ' The uploaded image was retained in Storage for safe manual review because automatic deletion is disabled.'
      }
      setError(`${saveError instanceof Error ? saveError.message : 'Unable to save product.'}${cleanupMessage}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#111216] p-5 shadow-2xl sm:rounded-3xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f8783b]">NOCTO menu</p>
            <h2 id="product-form-title" className="mt-2 font-display text-2xl font-semibold">
              {product ? 'Edit product' : 'Add product'}
            </h2>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close product form"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-white/10 text-xl text-[#c7beb5] hover:text-white disabled:opacity-40"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#d7cec4]">
              Product name
              <input
                required
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
              />
            </label>
            <label className="text-sm font-semibold text-[#d7cec4]">
              Category
              <select
                required
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-sm font-semibold text-[#d7cec4]">
            Description
            <textarea
              required
              rows={3}
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-2 w-full resize-y rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
            />
          </label>

          <label className="block max-w-xs text-sm font-semibold text-[#d7cec4]">
            Price (INR)
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder={productId === 'cold-drink' ? 'MRP' : 'Enter a price'}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
            />
            {productId === 'cold-drink' && !price && (
              <span className="mt-1 block text-xs font-normal text-amber-200">Displayed as MRP until an actual price is supplied.</span>
            )}
          </label>

          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_220px]">
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-[#d7cec4]">
                Food photograph
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  className="mt-2 block w-full text-xs text-[#c7beb5] file:mr-3 file:rounded-lg file:border-0 file:bg-[#f8783b] file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#17100d]"
                />
                <span className="mt-1 block text-xs font-normal text-[#8e887f]">JPEG, PNG, or WebP · maximum 10 MB</span>
              </label>
              {product && imageUrl && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleRemoveImage}
                  className="rounded-lg border border-rose-400/30 px-4 py-2.5 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-950/30 disabled:cursor-wait disabled:opacity-50"
                >
                  {saving ? 'Removing image…' : 'Remove image'}
                </button>
              )}
              <label className="block text-sm font-semibold text-[#d7cec4]">
                Image description (alt text)
                <input
                  value={imageAlt}
                  onChange={(event) => setImageAlt(event.target.value)}
                  maxLength={240}
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
                />
              </label>
              <label className="block max-w-xs text-sm font-semibold text-[#d7cec4]">
                Image fit
                <select
                  value={imageFit}
                  onChange={(event) => setImageFit(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#090a0d] px-4 py-3 text-sm font-normal text-[#f5efe6] outline-none focus:border-[#f8783b]"
                >
                  <option value="cover">Fill image frame</option>
                  <option value="contain">Fit whole image</option>
                </select>
              </label>
            </div>
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#090a0d]">
              <img
                src={imagePreviewUrl}
                alt={imageAlt || (imageUrl || previewUrl
                  ? 'Product image preview'
                  : `NOCTO photo placeholder for ${name || 'new product'}.`)}
                className={`aspect-[1.4] w-full ${imageFit === 'contain' ? 'object-contain' : 'object-cover'}`}
              />
            </div>
          </div>

          <section aria-labelledby="addons-title" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 id="addons-title" className="font-display text-lg font-semibold">Optional add-ons</h3>
                <p className="mt-1 text-xs text-[#8e887f]">Each add-on has its own INR price.</p>
              </div>
              <button
                type="button"
                onClick={addAddon}
                className="rounded-lg border border-[#f8783b]/40 px-3 py-2 text-xs font-bold text-[#ff9a67]"
              >
                Add add-on
              </button>
            </div>
            {addons.length === 0 ? (
              <p className="mt-4 text-sm text-[#8e887f]">No optional add-ons.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {addons.map((addon, index) => (
                  <div key={addon.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_150px_auto]">
                    <label className="sr-only" htmlFor={`addon-name-${addon.id}`}>Add-on {index + 1} name</label>
                    <input
                      id={`addon-name-${addon.id}`}
                      required
                      value={addon.name}
                      onChange={(event) => updateAddon(addon.id, 'name', event.target.value)}
                      placeholder="Add-on name"
                      className="min-w-0 rounded-lg border border-white/10 bg-[#090a0d] px-3 py-2.5 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
                    />
                    <label className="sr-only" htmlFor={`addon-price-${addon.id}`}>Add-on {index + 1} price in rupees</label>
                    <input
                      id={`addon-price-${addon.id}`}
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={addon.price}
                      onChange={(event) => updateAddon(addon.id, 'price', event.target.value)}
                      placeholder="Price (₹)"
                      className="rounded-lg border border-white/10 bg-[#090a0d] px-3 py-2.5 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
                    />
                    <button
                      type="button"
                      onClick={() => setAddons((current) => current.filter((entry) => entry.id !== addon.id))}
                      aria-label={`Remove ${addon.name || `add-on ${index + 1}`}`}
                      className="rounded-lg border border-rose-400/20 px-3 py-2 text-xs font-semibold text-rose-200"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <label className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-4 text-sm leading-6 text-emerald-100">
            <input
              type="checkbox"
              checked={vegetarianConfirmed}
              onChange={(event) => setVegetarianConfirmed(event.target.checked)}
              className="mt-1 size-4 shrink-0 accent-emerald-500"
            />
            <span>
              I confirm this product, its ingredients, description, and photograph are 100% pure vegetarian and contain no meat, fish, seafood, eggs, or egg-containing ingredients.
            </span>
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-[#d7cec4]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
              className="size-4 accent-[#f8783b]"
            />
            Publish this product to the customer menu
          </label>

          {warning && (
            <p role="status" className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-3 text-sm text-amber-100">
              {warning}
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-950/25 p-3 text-sm text-rose-100">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-[#d7cec4] hover:border-white/30 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d] hover:bg-[#ff9867] disabled:cursor-wait disabled:opacity-50"
            >
              {saving ? 'Saving product…' : product ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default ProductFormModal
