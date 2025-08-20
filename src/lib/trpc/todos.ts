import { TRPCError } from '@trpc/server'
import { and, arrayContains, eq } from 'drizzle-orm'
import { z } from 'zod'
import { createTodoSchema, todos, updateTodoSchema } from '@/db/schema'
import { authedProcedure, router } from '@/lib/trpc'

export const todosRouter = router({
  create: authedProcedure
    .input(createTodoSchema)
    .mutation(async ({ ctx, input }) => {
      const [newItem] = await ctx.db.insert(todos).values(input).returning()
      return newItem
    }),

  delete: authedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const [deletedItem] = await ctx.db
        .delete(todos)
        .where(
          and(
            eq(todos.id, input.id),
            arrayContains(todos.user_ids, [ctx.session.user.id])
          )
        )
        .returning()

      if (!deletedItem) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Todo not found or you do not have permission to delete it',
        })
      }

      return deletedItem
    }),
  getAll: authedProcedure.query(async ({ ctx }) => {
    const allTodos = await ctx.db
      .select()
      .from(todos)
      .where(arrayContains(todos.user_ids, [ctx.session.user.id]))
    return allTodos
  }),

  update: authedProcedure
    .input(
      z.object({
        data: updateTodoSchema,
        id: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [updatedItem] = await ctx.db
        .update(todos)
        .set(input.data)
        .where(
          and(
            eq(todos.id, input.id),
            arrayContains(todos.user_ids, [ctx.session.user.id])
          )
        )
        .returning()

      if (!updatedItem) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Todo not found or you do not have permission to update it',
        })
      }

      return updatedItem
    }),
})
