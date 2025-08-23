import { TRPCError } from '@trpc/server'
import { and, arrayContains, eq } from 'drizzle-orm'
import { z } from 'zod'
import { createTasksSchema, tasks, updateTasksSchema } from '@/db/schema'
import { authedProcedure, router } from '@/lib/trpc'

export const tasksRouter = router({
  create: authedProcedure
    .input(createTasksSchema)
    .mutation(async ({ ctx, input }) => {
      const [newItem] = await ctx.db.insert(tasks).values(input).returning()
      return newItem
    }),

  delete: authedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const [deletedItem] = await ctx.db
        .delete(tasks)
        .where(
          and(
            eq(tasks.id, input.id),
            arrayContains(tasks.user_ids, [ctx.session.user.id])
          )
        )
        .returning()

      if (!deletedItem) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Task not found or you do not have permission to delete it',
        })
      }

      return deletedItem
    }),
  getAll: authedProcedure.query(async ({ ctx }) => {
    const allTasks = await ctx.db
      .select()
      .from(tasks)
      .where(arrayContains(tasks.user_ids, [ctx.session.user.id]))
    return allTasks
  }),

  update: authedProcedure
    .input(
      z.object({
        data: updateTasksSchema,
        id: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [updatedItem] = await ctx.db
        .update(tasks)
        .set(input.data)
        .where(
          and(
            eq(tasks.id, input.id),
            arrayContains(tasks.user_ids, [ctx.session.user.id])
          )
        )
        .returning()

      if (!updatedItem) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Task not found or you do not have permission to update it',
        })
      }

      return updatedItem
    }),
})
