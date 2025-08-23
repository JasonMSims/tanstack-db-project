import { createServerFileRoute } from '@tanstack/react-start/server'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { db } from '@/db/connection'
import { auth } from '@/lib/auth'
import { router } from '@/lib/trpc'
import { projectsRouter } from '@/lib/trpc/projects'
import { projectUsersRouter } from '@/lib/trpc/projectUsers'
import { tasksRouter } from '@/lib/trpc/tasks'
import { usersRouter } from '@/lib/trpc/users'

export const appRouter = router({
  projects: projectsRouter,
  projectUsers: projectUsersRouter,
  tasks: tasksRouter,
  users: usersRouter,
})

export type AppRouter = typeof appRouter

const serve = ({ request }: { request: Request }) => {
  return fetchRequestHandler({
    createContext: async () => ({
      db,
      session: await auth.api.getSession({ headers: request.headers }),
    }),
    endpoint: '/api/trpc',
    req: request,
    router: appRouter,
  })
}

export const ServerRoute = createServerFileRoute('/api/trpc/$').methods({
  GET: serve,
  POST: serve,
})
