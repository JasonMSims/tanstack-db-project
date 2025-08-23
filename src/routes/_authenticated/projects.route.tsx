import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/projects')({
  component: RouteComponent,
  loader: async ({ context }) => {
    await context.collections.projectsCollection.preload()
    return {
      crumb: 'Projects',
    }
  },
})

function RouteComponent() {
  return <Outlet />
}
