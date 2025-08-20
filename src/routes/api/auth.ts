import { createServerFileRoute } from '@tanstack/react-start/server'
import { auth } from '@/lib/auth'

const serve = ({ request }: { request: Request }) => {
  return auth.handler(request)
}

export const ServerRoute = createServerFileRoute('/api/auth').methods({
  DELETE: serve,
  GET: serve,
  HEAD: serve,
  OPTIONS: serve,
  PATCH: serve,
  POST: serve,
  PUT: serve,
})
