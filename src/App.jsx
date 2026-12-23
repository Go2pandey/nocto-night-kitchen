import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import CategorySection from './components/CategorySection.jsx'
import DeliveryPromo from './components/DeliveryPromo.jsx'
import FeaturedMenu from './components/FeaturedMenu.jsx'
import HeroSection from './components/HeroSection.jsx'
import OpeningHours from './components/OpeningHours.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import { useCustomerAuth } from './context/useCustomerAuth.js'
import { useKitchenAvailability } from './context/useKitchenAvailability.js'
import { useMenuCatalog } from './context/useMenuCatalog.js'
import useCart from './hooks/useCart.js'
import { getLoginPath, getSafeReturnPath } from './utils/returnNavigation.js'

const AdminDashboard = lazy(() => import('./components/AdminDashboard.jsx'))
const CartDrawer = lazy(() => import('./components/CartDrawer.jsx'))
const CustomerLogin = lazy(() => import('./components/CustomerLogin.jsx'))
const CustomerDeliveryAddresses = lazy(() => import('./components/CustomerDeliveryAddresses.jsx'))
const CheckoutPage = lazy(() => import('./components/CheckoutPage.jsx'))
const VerifyOtp = lazy(() => import('./components/VerifyOtp.jsx'))

function RouteLoading() {
  return <p role="status" className="min-h-screen bg-[#090a0d] p-8 text-[#f5efe6]">Loading…</p>
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const [cartOpen, setCartOpen] = useState(
    () => new URLSearchParams(window.location.search).get('openCart') === '1',
  )
  const { user, loading: authLoading } = useCustomerAuth()
  const {
    canOrder,
    canOrderProduct: canOrderFromKitchen,
    connectionState,
    status,
    closureMessage,
    productAvailability,
    productAvailabilityState,
  } = useKitchenAvailability()
  const menuCatalog = useMenuCatalog()
  const publicProducts = useMemo(() => (
    menuCatalog.state === 'ready'
      ? menuCatalog.products.filter((product) => product.isPublished && !product.isArchived)
      : []
  ), [menuCatalog.products, menuCatalog.state])
  const publicCategories = useMemo(() => (
    menuCatalog.categories
      .map((category) => ({
        ...category,
        products: publicProducts.filter((product) => product.categoryId === category.id),
      }))
      .filter((category) => category.products.length > 0)
  ), [menuCatalog.categories, publicProducts])
  const productsById = useMemo(
    () => Object.fromEntries(publicProducts.map((product) => [product.id, product])),
    [publicProducts],
  )
  const canOrderProduct = useCallback((productId) => (
    menuCatalog.state === 'ready'
      && productsById[productId] !== undefined
      && Number.isFinite(productsById[productId].price)
      && canOrderFromKitchen(productId)
  ), [canOrderFromKitchen, menuCatalog.state, productsById])
  const cart = useCart(canOrderProduct, productsById, menuCatalog.state)
  const cartItems = useMemo(() => cart.items.map((item) => ({
    ...item,
    availabilityStatus: productAvailabilityState === 'ready'
      ? productAvailability[item.productId] ?? null
      : null,
  })), [cart.items, productAvailability, productAvailabilityState])

  if (path === '/admin') {
    return (
      <Suspense fallback={<RouteLoading />}>
        <AdminDashboard />
      </Suspense>
    )
  }
  if (path === '/login') {
    return (
      <Suspense fallback={<RouteLoading />}>
        <CustomerLogin />
      </Suspense>
    )
  }
  if (path === '/verify-otp') {
    return (
      <Suspense fallback={<RouteLoading />}>
        <VerifyOtp />
      </Suspense>
    )
  }
  if (path === '/addresses') {
    return (
      <Suspense fallback={<RouteLoading />}>
        <CustomerDeliveryAddresses />
      </Suspense>
    )
  }
  if (path === '/checkout') {
    return (
      <Suspense fallback={<RouteLoading />}>
        <CheckoutPage
          user={user}
          authLoading={authLoading}
          items={cartItems}
          subtotal={cart.subtotal}
          menuCatalogState={menuCatalog.state}
          reloadCatalog={menuCatalog.reloadCatalog}
          kitchenCanOrder={canOrder}
          kitchenStatus={status}
          closureMessage={closureMessage}
          kitchenConnectionState={connectionState}
          productAvailability={productAvailability}
          productAvailabilityState={productAvailabilityState}
        />
      </Suspense>
    )
  }

  function handleAddToCart(product, addOns) {
    cart.addItem(product, addOns)
  }

  function handleProceedToCheckout() {
    const checkoutPath = getSafeReturnPath('/checkout')
    window.location.assign(user ? checkoutPath : getLoginPath(checkoutPath))
  }

  return (
    <div id="top" className="min-h-screen overflow-hidden bg-[#090a0d] text-[#f5efe6]">
      <SiteHeader
        cartItemCount={cart.itemCount}
        onCartOpen={() => setCartOpen(true)}
      />
      <main>
        <HeroSection />
        <CategorySection categories={publicCategories} />
        <FeaturedMenu
          categories={publicCategories}
          catalogState={menuCatalog.state}
          catalogError={menuCatalog.error}
          onRetry={menuCatalog.reloadCatalog}
          onAddToCart={handleAddToCart}
          canOrderProduct={canOrderProduct}
          productAvailability={productAvailability}
          productAvailabilityState={productAvailabilityState}
        />
        <DeliveryPromo />
        <OpeningHours />
      </main>
      <SiteFooter />
      {cartOpen && (
        <Suspense fallback={
          <div role="status" className="fixed inset-0 z-50 grid place-items-center bg-black/70 text-sm text-[#f5efe6]">
            Opening your cart…
          </div>
        }>
          <CartDrawer
            user={user}
            items={cartItems}
            subtotal={cart.subtotal}
            onClose={() => setCartOpen(false)}
            onIncrease={cart.increaseQuantity}
            onDecrease={cart.decreaseQuantity}
            onRemove={cart.removeItem}
            onProceedToCheckout={handleProceedToCheckout}
            authLoading={authLoading}
            canOrder={canOrder}
            canOrderProduct={canOrderProduct}
            productAvailability={productAvailability}
            productAvailabilityState={productAvailabilityState}
            kitchenStatus={connectionState === 'connected' ? status : null}
            closureMessage={connectionState === 'connected' ? closureMessage : null}
          />
        </Suspense>
      )}
    </div>
  )
}

export default App
