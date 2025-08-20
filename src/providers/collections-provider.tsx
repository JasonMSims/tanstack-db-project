import { createContext, useContext } from 'react'
import type { Collections } from '@/lib/collections'

const CollectionsContext = createContext<Collections | null>(null)

export function CollectionsProvider({
  children,
  collections,
}: {
  children: React.ReactNode
  collections: Collections
}) {
  return (
    <CollectionsContext.Provider value={collections}>
      {children}
    </CollectionsContext.Provider>
  )
}

export function useCollections() {
  const context = useContext(CollectionsContext)
  if (!context) {
    throw new Error('useCollections must be used within a CollectionsProvider')
  }
  return context
}
