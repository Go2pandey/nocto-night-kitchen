import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import MenuCatalogContext from './MenuCatalogContext.js'
import { useCustomerAuth } from './useCustomerAuth.js'
import { supabase, supabaseConfigError } from '../lib/supabase.js'

const placeholderImage = '/images/menu/photo-coming-soon.svg'

function mapProducts(productRows, addonRows) {
  const addonsByProduct = new Map()
  for (const addon of addonRows) {
    if (!addonsByProduct.has(addon.product_id)) {
      addonsByProduct.set(addon.product_id, [])
    }
    if (addon.is_active) {
      addonsByProduct.get(addon.product_id).push({
        id: addon.addon_id,
        name: addon.name,
        price: Number(addon.price_inr),
      })
    }
  }

  return productRows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price_inr === null ? null : Number(row.price_inr),
    priceLabel: row.price_label,
    image: {
      src: row.image_url || placeholderImage,
      alt: row.image_alt || `NOCTO photo placeholder for ${row.name}.`,
      fit: row.image_fit,
    },
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    imageFit: row.image_fit,
    isVeg: row.is_vegetarian === true && row.contains_egg === false,
    addOns: addonsByProduct.get(row.id) ?? [],
    categoryId: row.category_id,
    isPublished: row.is_published,
    isArchived: row.is_archived,
    imageStoragePath: row.image_storage_path,
    sortOrder: row.sort_order,
  }))
}

function mapCategories(categoryRows, products) {
  return categoryRows
    .filter((category) => category.is_active)
    .map((category) => ({
      id: category.id,
      name: category.name,
      sortOrder: category.sort_order,
      products: products
        .filter((product) => product.categoryId === category.id)
        .sort((left, right) => left.sortOrder - right.sortOrder),
    }))
    .sort((left, right) => left.sortOrder - right.sortOrder)
}

export function MenuCatalogProvider({ children }) {
  const { user, loading: authLoading } = useCustomerAuth()
  const [catalog, setCatalog] = useState({
    categories: [],
    products: [],
    state: supabase ? 'loading' : 'error',
    error: supabaseConfigError,
  })
  const reloadRef = useRef(async () => false)
  const authInitialized = useRef(false)
  const previousUserId = useRef(null)

  const reloadCatalog = useCallback(() => reloadRef.current(), [])

  useEffect(() => {
    if (!supabase) return undefined

    let active = true
    let realtimeConnected = false
    let requestId = 0
    let refreshTimer = null

    async function loadCatalog() {
      const request = ++requestId
      setCatalog((current) => ({ ...current, state: 'loading', error: null }))

      try {
        const [categoriesResult, productsResult, addonsResult] = await Promise.all([
          supabase
            .from('menu_categories')
            .select('id, name, sort_order, is_active')
            .order('sort_order'),
          supabase
            .from('products')
            .select('id, name, description, price_inr, price_label, category_id, image_url, image_storage_path, image_alt, image_fit, is_vegetarian, contains_egg, is_published, is_archived, sort_order')
            .order('sort_order'),
          supabase
            .from('product_addons')
            .select('product_id, addon_id, name, price_inr, sort_order, is_active')
            .order('sort_order'),
        ])

        if (!active) return false
        if (request !== requestId) return true

        const queryError = categoriesResult.error || productsResult.error || addonsResult.error
        if (queryError) throw queryError
        if (!realtimeConnected) {
          throw new Error('The menu realtime connection is not active.')
        }

        const products = mapProducts(productsResult.data ?? [], addonsResult.data ?? [])
        setCatalog({
          products,
          categories: mapCategories(categoriesResult.data ?? [], products),
          state: 'ready',
          error: null,
        })
        return true
      } catch (error) {
        if (!active) return false
        if (request !== requestId) return true
        if (import.meta.env.DEV) {
          console.error('[menu] Catalog load failed.', error)
        }
        setCatalog({
          categories: [],
          products: [],
          state: 'error',
          error: 'The menu could not be loaded. Please try again later.',
        })
        return false
      }
    }

    function scheduleReload() {
      if (refreshTimer) window.clearTimeout(refreshTimer)
      setCatalog((current) => ({ ...current, state: 'loading', error: null }))
      refreshTimer = window.setTimeout(() => {
        void loadCatalog()
      }, 80)
    }

    reloadRef.current = () => {
      if (refreshTimer) {
        window.clearTimeout(refreshTimer)
        refreshTimer = null
      }
      return loadCatalog()
    }

    const channel = supabase
      .channel('menu-catalog')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'menu_catalog_state',
          filter: 'id=eq.true',
        },
        scheduleReload,
      )
      .subscribe((state) => {
        if (!active) return

        if (state === 'SUBSCRIBED') {
          realtimeConnected = true
          void loadCatalog()
        } else if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(state)) {
          realtimeConnected = false
          requestId += 1
          setCatalog({
            categories: [],
            products: [],
            state: 'error',
            error: 'The menu realtime connection was lost. Menu data cannot be verified.',
          })
        }
      })

    return () => {
      active = false
      realtimeConnected = false
      requestId += 1
      if (refreshTimer) window.clearTimeout(refreshTimer)
      reloadRef.current = async () => false
      void supabase.removeChannel(channel)
    }
  }, [])

  useEffect(() => {
    if (authLoading) return

    const userId = user?.id ?? null
    if (!authInitialized.current) {
      authInitialized.current = true
      previousUserId.current = userId
      return
    }
    if (previousUserId.current === userId) return

    previousUserId.current = userId
    void reloadCatalog()
  }, [authLoading, reloadCatalog, user?.id])

  const value = useMemo(() => ({
    ...catalog,
    reloadCatalog,
  }), [catalog, reloadCatalog])

  return (
    <MenuCatalogContext.Provider value={value}>
      {children}
    </MenuCatalogContext.Provider>
  )
}
