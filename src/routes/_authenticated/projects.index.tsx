import { useLiveQuery } from '@tanstack/react-db'
import { createFileRoute, Link, Outlet, redirect } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'
import { useCollections } from '@/providers/collections-provider'

export const Route = createFileRoute(`/_authenticated/projects/`)({
  beforeLoad: async () => {
    const res = await authClient.getSession()
    if (!res.data?.session) {
      throw redirect({
        search: {
          redirect: location.href,
        },
        to: `/login`,
      })
    }
  },
  component: ProjectsLayoutComponent,
  loader: async ({ context }) => {
    await context.collections.projectCollection.preload()
    await context.collections.todoCollection.preload()

    return null
  },
  ssr: false,
})

function ProjectsLayoutComponent() {
  const { projectCollection } = useCollections()
  const { data: projects } = useLiveQuery((q) => q.from({ projectCollection }))

  return (
    <div className="flex flex-col gap-4 p-6">
      {projects?.map((project) => (
        <Link
          key={project.id}
          params={{
            projectId: project.id.toString(),
          }}
          to={`/projects/$projectId`}
        >
          {project.name}
        </Link>
      ))}
      <Outlet />
    </div>
  )
}
