import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { users } from '@/db/schema'
import { authedProcedure, router } from '@/lib/trpc'

export const usersRouter = router({
  create: authedProcedure.input(z.any()).mutation(async () => {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: "Can't create new users through API",
    })
  }),

  delete: authedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async () => {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: "Can't delete users through API",
      })
    }),
  getAll: authedProcedure.query(async ({ ctx }) => {
    const allUsers = await ctx.db
      .select({
        email: users.email,
        id: users.id,
        image: users.image,
        name: users.name,
      })
      .from(users)
    return allUsers
  }),

  update: authedProcedure
    .input(z.object({ data: z.any(), id: z.string() }))
    .mutation(async () => {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: "Can't edit users through API",
      })
    }),
})
