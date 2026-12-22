import { useContext } from 'react'
import KitchenAvailabilityContext from './KitchenAvailabilityContext.js'

export function useKitchenAvailability() {
  const context = useContext(KitchenAvailabilityContext)
  if (!context) {
    throw new Error('useKitchenAvailability must be used within KitchenAvailabilityProvider.')
  }
  return context
}
