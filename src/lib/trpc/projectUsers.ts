import { TRPCError } from '@trpc/server'
import { and, eq, inArray, ne } from 'drizzle-orm'
import { z } from 'zod'
import {
  createProjectUsersSchema,
  projectUserRoleEnum,
  projectUsers,
} from '@/db/schema'
import { authedProcedure, router } from '@/lib/trpc'

export const projectUsersRouter = router({
  addUser: authedProcedure
    .input(createProjectUsersSchema)
    .mutation(async ({ ctx, input }) => {
      const userProject = await ctx.db
        .select()
        .from(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.project_id),
            eq(projectUsers.user_id, ctx.session.user.id),
            inArray(projectUsers.role, ['owner', 'admin'])
          )
        )
        .limit(1)

      if (!userProject[0]) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to add users to this project',
        })
      }

      const [newProjectUser] = await ctx.db
        .insert(projectUsers)
        .values(input)
        .returning()

      if (!newProjectUser) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to add user to project',
        })
      }

      return newProjectUser
    }),

  checkAccess: authedProcedure
    .input(z.object({ projectId: z.number() }))
    .query(async ({ ctx, input }) => {
      const userProject = await ctx.db
        .select()
        .from(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.projectId),
            eq(projectUsers.user_id, ctx.session.user.id)
          )
        )
        .limit(1)

      return userProject[0] || null
    }),
  getAll: authedProcedure.query(async ({ ctx }) => {
    const userProjectIds = await ctx.db
      .select({ project_id: projectUsers.project_id })
      .from(projectUsers)
      .where(eq(projectUsers.user_id, ctx.session.user.id))

    if (userProjectIds.length === 0) {
      return []
    }

    const accessibleProjectUsers = await ctx.db
      .select({
        created_at: projectUsers.created_at,
        id: projectUsers.id,
        project_id: projectUsers.project_id,
        role: projectUsers.role,
        updated_at: projectUsers.updated_at,
        user_id: projectUsers.user_id,
      })
      .from(projectUsers)
      .where(
        inArray(
          projectUsers.project_id,
          userProjectIds.map((p) => p.project_id)
        )
      )

    return accessibleProjectUsers
  }),

  removeUser: authedProcedure
    .input(
      z.object({
        projectId: z.number(),
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userProject = await ctx.db
        .select()
        .from(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.projectId),
            eq(projectUsers.user_id, ctx.session.user.id),
            inArray(projectUsers.role, ['owner', 'admin'])
          )
        )
        .limit(1)

      if (!userProject[0]) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message:
            'You do not have permission to remove users from this project',
        })
      }

      const userToRemove = await ctx.db
        .select()
        .from(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.projectId),
            eq(projectUsers.user_id, input.userId)
          )
        )
        .limit(1)

      if (userToRemove[0]?.role === 'owner') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You cannot remove the project owner',
        })
      }

      const [removedProjectUser] = await ctx.db
        .delete(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.projectId),
            eq(projectUsers.user_id, input.userId)
          )
        )
        .returning()

      if (!removedProjectUser) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to remove user from project',
        })
      }

      return removedProjectUser
    }),

  updateUserRole: authedProcedure
    .input(
      z.object({
        projectId: z.number(),
        role: projectUserRoleEnum,
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userProject = await ctx.db
        .select()
        .from(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.projectId),
            eq(projectUsers.user_id, ctx.session.user.id),
            inArray(projectUsers.role, ['owner', 'admin'])
          )
        )
        .limit(1)

      if (!userProject[0]) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: "You do not have permission to update this user's role",
        })
      }

      const userToUpdate = await ctx.db
        .select()
        .from(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.projectId),
            eq(projectUsers.user_id, input.userId)
          )
        )
        .limit(1)

      if (userToUpdate[0]?.role === 'owner' && input.role !== 'owner') {
        const otherOwners = await ctx.db
          .select()
          .from(projectUsers)
          .where(
            and(
              eq(projectUsers.project_id, input.projectId),
              eq(projectUsers.role, 'owner'),
              ne(projectUsers.user_id, input.userId)
            )
          )
          .limit(1)

        if (otherOwners.length === 0) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'You cannot change the role of the only project owner',
          })
        }
      }

      const [updatedProjectUser] = await ctx.db
        .update(projectUsers)
        .set({ role: input.role })
        .where(
          and(
            eq(projectUsers.project_id, input.projectId),
            eq(projectUsers.user_id, input.userId)
          )
        )
        .returning()

      if (!updatedProjectUser) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: "Failed to update user's role",
        })
      }

      return updatedProjectUser
    }),
})
