import { QueryClient } from '@tanstack/react-query'
import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { routerWithQueryClient } from '@tanstack/react-router-with-query'

import { DefaultCatchBoundary } from '@/components/default-catch-boundary'
import { NotFound } from '@/components/not-found'
import { createCollections } from '@/lib/collections'

import { routeTree } from './routeTree.gen'

import './styles.css'

export const createRouter = () => {
  const queryClient = new QueryClient()
  const collections = createCollections(queryClient)

  const router = createTanStackRouter({
    context: { collections, queryClient },
    defaultErrorComponent: DefaultCatchBoundary,
    defaultNotFoundComponent: () => <NotFound />,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    // defaultViewTransition: true,
    routeTree,
  })
  return routerWithQueryClient(
    router as ReturnType<typeof createTanStackRouter>,
    queryClient
  )
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createRouter>
  }
}
