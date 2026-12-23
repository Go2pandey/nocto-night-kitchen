import { useMemo, useState } from 'react'
import { useKitchenAvailability } from '../context/useKitchenAvailability.js'
import { useMenuCatalog } from '../context/useMenuCatalog.js'
import { supabase } from '../lib/supabase.js'
import ProductFormModal from './ProductFormModal.jsx'

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

function AdminMenuManager() {
  const { categories, products, state: catalogState, error: catalogError, reloadCatalog } = useMenuCatalog()
  const {
    productAvailability,
    productAvailabilityState,
    updateProductAvailability,
  } = useKitchenAvailability()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [publicationFilter, setPublicationFilter] = useState('all')
  const [editingProduct, setEditingProduct] = useState(undefined)
  const [busyKey, setBusyKey] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const categoryNames = useMemo(
    () => Object.fromEntries(categories.map((category) => [category.id, category.name])),
    [categories],
  )
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase()
    return products
      .filter((product) => {
        const matchesSearch = !normalizedSearch
          || product.name.toLocaleLowerCase().includes(normalizedSearch)
          || product.description.toLocaleLowerCase().includes(normalizedSearch)
        const matchesCategory = categoryFilter === 'all' || product.categoryId === categoryFilter
        const status = productAvailabilityState === 'ready'
          ? productAvailability[product.id]
          : null
        const matchesAvailability = availabilityFilter === 'all'
          || (availabilityFilter === 'unknown' && !status)
          || status === availabilityFilter
        const matchesPublication = publicationFilter === 'all'
          || (publicationFilter === 'archived' && product.isArchived)
          || (publicationFilter === 'published' && product.isPublished && !product.isArchived)
          || (publicationFilter === 'unpublished' && !product.isPublished && !product.isArchived)
        return matchesSearch && matchesCategory && matchesAvailability && matchesPublication
      })
      .sort((left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name))
  }, [availabilityFilter, categoryFilter, productAvailability, productAvailabilityState, products, publicationFilter, search])

  async function refreshAfterMutation() {
    const refreshed = await reloadCatalog()
    if (!refreshed) {
      setNotice('The database update succeeded, but the menu could not be refreshed. Check the Supabase connection.')
    }
  }

  async function toggleAvailability(product) {
    const currentStatus = productAvailabilityState === 'ready'
      ? productAvailability[product.id]
      : null
    if (currentStatus !== 'available' && currentStatus !== 'sold_out') {
      setError(`Availability for ${product.name} is unknown. Verify its database record before changing it.`)
      return
    }

    setBusyKey(`availability:${product.id}`)
    setError('')
    setNotice('')
    try {
      const nextStatus = currentStatus === 'available' ? 'sold_out' : 'available'
      await updateProductAvailability(product.id, nextStatus)
      setNotice(`${product.name} marked ${nextStatus === 'sold_out' ? 'sold out' : 'available'}.`)
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : `Unable to update ${product.name}.`)
    } finally {
      setBusyKey('')
    }
  }

  async function togglePublished(product) {
    const nextPublished = !product.isPublished
    if (nextPublished && (!product.imageUrl || !product.imageAlt.trim())) {
      setError('Add a food image and descriptive alt text before publishing this product.')
      return
    }

    setBusyKey(`publish:${product.id}`)
    setError('')
    setNotice('')
    try {
      const { data, error: updateError } = await supabase
        .from('products')
        .update({ is_published: nextPublished })
        .eq('id', product.id)
        .select('id')
        .maybeSingle()

      if (updateError) throw new Error(updateError.message)
      if (!data) throw new Error('Supabase did not confirm the publication update.')
      setNotice(`${product.name} ${nextPublished ? 'published' : 'unpublished'}.`)
      await refreshAfterMutation()
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : `Unable to update ${product.name}.`)
    } finally {
      setBusyKey('')
    }
  }

  async function archiveProduct(product) {
    if (!window.confirm(
      `Archive “${product.name}”? It will be hidden from customers, but its product and image records will be retained.`,
    )) return

    setBusyKey(`archive:${product.id}`)
    setError('')
    setNotice('')
    try {
      const { data, error: updateError } = await supabase
        .from('products')
        .update({ is_archived: true, is_published: false })
        .eq('id', product.id)
        .select('id')
        .maybeSingle()

      if (updateError) throw new Error(updateError.message)
      if (!data) throw new Error('Supabase did not confirm the archive operation.')
      setNotice(`${product.name} archived. Its record was retained and can be restored.`)
      await refreshAfterMutation()
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : `Unable to archive ${product.name}.`)
    } finally {
      setBusyKey('')
    }
  }

  async function restoreProduct(product) {
    if (!window.confirm(`Restore “${product.name}” as an unpublished draft?`)) return

    setBusyKey(`restore:${product.id}`)
    setError('')
    setNotice('')
    try {
      const { data, error: updateError } = await supabase
        .from('products')
        .update({ is_archived: false, is_published: false })
        .eq('id', product.id)
        .select('id')
        .maybeSingle()

      if (updateError) throw new Error(updateError.message)
      if (!data) throw new Error('Supabase did not confirm the restore operation.')
      setNotice(`${product.name} restored as an unpublished draft.`)
      await refreshAfterMutation()
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : `Unable to restore ${product.name}.`)
    } finally {
      setBusyKey('')
    }
  }

  function handleProductSaved({ warning }) {
    setEditingProduct(undefined)
    setNotice(warning || 'Product changes saved.')
    setError('')
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f8783b]">Catalog</p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Menu management</h1>
          <p className="mt-2 text-sm text-[#a9a198]">
            Edit products, add-ons, availability, and customer publication.
          </p>
        </div>
        <button
          type="button"
          disabled={catalogState !== 'ready'}
          onClick={() => setEditingProduct(null)}
          className="rounded-xl bg-[#f8783b] px-5 py-3 text-sm font-bold text-[#17100d] hover:bg-[#ff9867] disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add product
        </button>
      </div>

      {catalogState === 'loading' && (
        <p role="status" className="mt-6 rounded-xl border border-white/10 bg-[#141519] p-4 text-sm text-[#c7beb5]">
          Loading the Supabase catalog…
        </p>
      )}
      {catalogState === 'error' && (
        <p role="alert" className="mt-6 rounded-xl border border-rose-400/30 bg-rose-950/25 p-4 text-sm text-rose-100">
          Menu management is unavailable: {catalogError}
        </p>
      )}

      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="text-xs font-semibold text-[#a9a198]">
          Search products
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name or description"
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#141519] px-3 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
          />
        </label>
        <label className="text-xs font-semibold text-[#a9a198]">
          Category
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#141519] px-3 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-[#a9a198]">
          Availability
          <select
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#141519] px-3 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
          >
            <option value="all">All availability</option>
            <option value="available">Available</option>
            <option value="sold_out">Sold out</option>
            <option value="unknown">Unknown</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-[#a9a198]">
          Publication
          <select
            value={publicationFilter}
            onChange={(event) => setPublicationFilter(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#141519] px-3 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#f8783b]"
          >
            <option value="all">All products</option>
            <option value="published">Published</option>
            <option value="unpublished">Unpublished</option>
            <option value="archived">Archived</option>
          </select>
        </label>
      </div>

      {productAvailabilityState !== 'ready' && (
        <p role="status" className="mt-5 rounded-xl border border-amber-400/25 bg-amber-950/15 p-3 text-xs leading-5 text-amber-100">
          Product availability is unverified. Availability actions are disabled until Supabase confirms the records.
        </p>
      )}
      {notice && <p role="status" className="mt-5 text-sm text-emerald-200">{notice}</p>}
      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-rose-400/30 bg-rose-950/25 p-4 text-sm text-rose-100">
          {error}
        </p>
      )}

      <div className="mt-6 space-y-3">
        {filteredProducts.map((product) => {
          const availability = productAvailabilityState === 'ready'
            ? productAvailability[product.id]
            : null
          const busy = busyKey.endsWith(`:${product.id}`)

          return (
            <article
              key={product.id}
              className="grid gap-4 rounded-2xl border border-white/10 bg-[#141519] p-4 sm:grid-cols-[88px_minmax(0,1fr)_auto] sm:items-center sm:p-5"
            >
              <img
                src={product.image.src}
                alt={product.image.alt}
                loading="lazy"
                className={`aspect-square w-20 rounded-xl bg-[#090a0d] ${product.image.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-semibold">{product.name}</h2>
                  {product.isArchived && <span className="rounded-full bg-rose-950/40 px-2 py-1 text-[10px] font-bold text-rose-200">ARCHIVED</span>}
                  {!product.isArchived && (
                    <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                      product.isPublished ? 'bg-emerald-950/40 text-emerald-200' : 'bg-white/10 text-[#c7beb5]'
                    }`}>
                      {product.isPublished ? 'PUBLISHED' : 'DRAFT'}
                    </span>
                  )}
                  {product.isVeg && <span className="rounded-full border border-emerald-500/30 px-2 py-1 text-[10px] font-bold text-emerald-200">100% PURE VEG</span>}
                </div>
                <p className="mt-1 truncate text-sm text-[#a9a198]">
                  {categoryNames[product.categoryId] ?? 'Uncategorised'} · {product.price === null ? product.priceLabel : formatPrice(product.price)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className={`rounded-full px-2 py-1 font-bold ${
                    availability === 'available'
                      ? 'bg-emerald-950/40 text-emerald-200'
                      : availability === 'sold_out'
                        ? 'bg-rose-950/40 text-rose-200'
                        : 'bg-amber-950/40 text-amber-100'
                  }`}>
                    {availability === 'available'
                      ? 'AVAILABLE'
                      : availability === 'sold_out'
                        ? 'SOLD OUT'
                        : 'AVAILABILITY UNKNOWN'}
                  </span>
                  <span className="text-[#8e887f]">
                    {product.addOns.length} optional {product.addOns.length === 1 ? 'add-on' : 'add-ons'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 sm:justify-end">
                {product.isArchived ? (
                  <button
                    type="button"
                    disabled={Boolean(busy) || catalogState !== 'ready'}
                    onClick={() => restoreProduct(product)}
                    className="rounded-lg border border-emerald-400/30 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-950/30 disabled:opacity-40"
                  >
                    {busyKey === `restore:${product.id}` ? 'Restoring…' : 'Restore'}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={Boolean(busy) || catalogState !== 'ready'}
                      onClick={() => setEditingProduct(product)}
                      className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-[#f5efe6] hover:border-white/30 disabled:opacity-40"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(busy) || catalogState !== 'ready' || productAvailabilityState !== 'ready' || !availability}
                      onClick={() => toggleAvailability(product)}
                      className="rounded-lg border border-amber-300/25 px-3 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-950/20 disabled:opacity-40"
                    >
                      {busyKey === `availability:${product.id}`
                        ? 'Saving…'
                        : availability === 'sold_out' ? 'Mark available' : 'Mark sold out'}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(busy) || catalogState !== 'ready'}
                      onClick={() => togglePublished(product)}
                      className="rounded-lg border border-[#f8783b]/30 px-3 py-2 text-xs font-semibold text-[#ff9a67] hover:bg-[#f8783b]/10 disabled:opacity-40"
                    >
                      {busyKey === `publish:${product.id}`
                        ? 'Saving…'
                        : product.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(busy) || catalogState !== 'ready'}
                      onClick={() => archiveProduct(product)}
                      className="rounded-lg border border-rose-400/25 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/20 disabled:opacity-40"
                    >
                      {busyKey === `archive:${product.id}` ? 'Archiving…' : 'Archive'}
                    </button>
                  </>
                )}
              </div>
            </article>
          )
        })}
        {catalogState === 'ready' && filteredProducts.length === 0 && (
          <p className="rounded-2xl border border-white/10 bg-[#141519] p-6 text-sm text-[#a9a198]">
            No products match these filters.
          </p>
        )}
      </div>

      {editingProduct !== undefined && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          reloadCatalog={reloadCatalog}
          onClose={() => setEditingProduct(undefined)}
          onSaved={handleProductSaved}
        />
      )}
    </section>
  )
}

export default AdminMenuManager
