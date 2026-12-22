import { useState } from 'react'
import CategorySection from './components/CategorySection.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import DeliveryPromo from './components/DeliveryPromo.jsx'
import FeaturedMenu from './components/FeaturedMenu.jsx'
import HeroSection from './components/HeroSection.jsx'
import AdminDashboard from './components/AdminDashboard.jsx'
import OpeningHours from './components/OpeningHours.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import { useKitchenAvailability } from './context/useKitchenAvailability.js'
import useCart from './hooks/useCart.js'

function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const { canOrder, connectionState, status, closureMessage } = useKitchenAvailability()
  const cart = useCart(canOrder)

  if (window.location.pathname === '/admin') {
    return <AdminDashboard />
  }

  function handleAddToCart(product, addOns) {
    if (cart.addItem(product, addOns)) setCartOpen(true)
  }

  return (
    <div id="top" className="min-h-screen overflow-hidden bg-[#090a0d] text-[#f5efe6]">
      <SiteHeader
        cartItemCount={cart.itemCount}
        onCartOpen={() => setCartOpen(true)}
      />
      <main>
        <HeroSection />
        <CategorySection />
        <FeaturedMenu onAddToCart={handleAddToCart} canOrder={canOrder} />
        <DeliveryPromo />
        <OpeningHours />
      </main>
      <SiteFooter />
      {cartOpen && (
        <CartDrawer
          items={cart.items}
          subtotal={cart.subtotal}
          onClose={() => setCartOpen(false)}
          onIncrease={cart.increaseQuantity}
          onDecrease={cart.decreaseQuantity}
          onRemove={cart.removeItem}
          canOrder={canOrder}
          kitchenStatus={connectionState === 'connected' ? status : null}
          closureMessage={connectionState === 'connected' ? closureMessage : null}
        />
      )}
    </div>
  )
}

export default App
