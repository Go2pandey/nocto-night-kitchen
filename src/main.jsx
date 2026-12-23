import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { CustomerAuthProvider } from './context/CustomerAuthProvider.jsx'
import { KitchenAvailabilityProvider } from './context/KitchenAvailabilityProvider.jsx'
import { MenuCatalogProvider } from './context/MenuCatalogProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CustomerAuthProvider>
      <KitchenAvailabilityProvider>
        <MenuCatalogProvider>
          <App />
        </MenuCatalogProvider>
      </KitchenAvailabilityProvider>
    </CustomerAuthProvider>
  </StrictMode>,
)
