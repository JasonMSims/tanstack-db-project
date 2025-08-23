import { TRPCError } from '@trpc/server'
import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import {
  createProjectsSchema,
  projects,
  projectUsers,
  updateProjectsSchema,
} from '@/db/schema'
import { authedProcedure, router } from '@/lib/trpc'

export const projectsRouter = router({
  create: authedProcedure
    .input(createProjectsSchema)
    .mutation(async ({ ctx, input }) => {
      const [newProject] = await ctx.db
        .insert(projects)
        .values(input)
        .returning()

      await ctx.db.insert(projectUsers).values({
        project_id: newProject.id,
        role: 'owner',
        user_id: ctx.session.user.id,
      })

      return newProject
    }),

  delete: authedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const userProject = await ctx.db
        .select()
        .from(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.id),
            eq(projectUsers.user_id, ctx.session.user.id),
            eq(projectUsers.role, 'owner')
          )
        )
        .limit(1)

      if (!userProject[0]) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only project owners can delete projects',
        })
      }

      const [deletedProject] = await ctx.db
        .delete(projects)
        .where(eq(projects.id, input.id))
        .returning()

      if (!deletedProject) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Project not found ',
        })
      }

      return deletedProject
    }),
  getAll: authedProcedure.query(async ({ ctx }) => {
    const allProjects = await ctx.db
      .select({
        created_at: projects.created_at,
        id: projects.id,
        name: projects.name,
        priority: projects.priority,
        status: projects.status,
        summary: projects.summary,
        updated_at: projects.updated_at,
      })
      .from(projects)
      .innerJoin(projectUsers, eq(projects.id, projectUsers.project_id))
      .where(eq(projectUsers.user_id, ctx.session.user.id))

    return allProjects
  }),

  getById: authedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.db
        .select()
        .from(projects)
        .where(eq(projects.id, input.id))
      return project
    }),

  update: authedProcedure
    .input(
      z.object({
        data: updateProjectsSchema,
        id: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userProject = await ctx.db
        .select()
        .from(projectUsers)
        .where(
          and(
            eq(projectUsers.project_id, input.id),
            eq(projectUsers.user_id, ctx.session.user.id),
            inArray(projectUsers.role, ['owner', 'admin'])
          )
        )
        .limit(1)

      if (!userProject[0]) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to update this project',
        })
      }

      const [updatedProject] = await ctx.db
        .update(projects)
        .set(input.data)
        .where(eq(projects.id, input.id))
        .returning()

      if (!updatedProject) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Project not found',
        })
      }

      return updatedProject
    }),
})
