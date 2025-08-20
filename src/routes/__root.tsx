import { TanStackDevtools } from '@tanstack/react-devtools'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools'
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouteContext,
  useRouter,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import type { Collections } from '@/lib/collections'
import { CollectionsProvider } from '@/providers/collections-provider'

import appCss from '../styles.css?url'

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
  collections: Collections
}>()({
  component: RootComponent,
  head: () => ({
    links: [
      {
        href: appCss,
        rel: `stylesheet`,
      },
    ],
    meta: [
      {
        charSet: `utf-8`,
      },
      {
        content: `width=device-width, initial-scale=1`,
        name: `viewport`,
      },
      {
        title: `TanStack DB Projects Example`,
      },
    ],
  }),
})

function RootComponent() {
  const router = useRouter()
  const { queryClient, collections } = useRouteContext({ from: '__root__' })
  return (
    <QueryClientProvider client={queryClient}>
      <CollectionsProvider collections={collections}>
        <RootDocument>
          <Outlet />
          <TanStackDevtools
            plugins={[
              {
                name: 'TanStack Router',
                render: <TanStackRouterDevtoolsPanel router={router} />,
              },
              {
                name: 'TanStack Query',
                render: <ReactQueryDevtoolsPanel />,
              },
            ]}
          />
        </RootDocument>
      </CollectionsProvider>
    </QueryClientProvider>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
