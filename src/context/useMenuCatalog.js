import { useContext } from 'react'
import MenuCatalogContext from './MenuCatalogContext.js'

export function useMenuCatalog() {
  const context = useContext(MenuCatalogContext)
  if (!context) {
    throw new Error('useMenuCatalog must be used within MenuCatalogProvider.')
  }
  return context
}
