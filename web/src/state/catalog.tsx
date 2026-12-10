import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { api } from '../api'
import { useAsync } from '../lib/useAsync'
import type { Category, Product, Slide } from '@sf/shared'

interface Catalog {
  categories: Category[]
  products: Product[]
  slides: Slide[]
  byId: Map<string, Product>
  loading: boolean
  error?: Error
  reload: () => void
}

const Ctx = createContext<Catalog | null>(null)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { data, loading, error, reload } = useAsync(() => api.catalog(), [])
  const value = useMemo<Catalog>(
    () => ({
      categories: data?.categories ?? [],
      products: data?.products ?? [],
      slides: data?.slides ?? [],
      byId: new Map((data?.products ?? []).map((p) => [p.id, p])),
      loading,
      error,
      reload,
    }),
    [data, loading, error, reload],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCatalog(): Catalog {
  const v = useContext(Ctx)
  if (!v) throw new Error('useCatalog outside CatalogProvider')
  return v
}
