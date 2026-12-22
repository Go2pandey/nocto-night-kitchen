import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { KitchenAvailabilityProvider } from './context/KitchenAvailabilityProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <KitchenAvailabilityProvider>
      <App />
    </KitchenAvailabilityProvider>
  </StrictMode>,
)
