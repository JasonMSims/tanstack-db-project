import { relations } from 'drizzle-orm'
import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core'
import { createSchemaFactory } from 'drizzle-zod'
import { z } from 'zod'

export * from './auth-schema'

import { users } from './auth-schema'

// Define role types
export const projectUserRoleEnum = z.enum([
  'owner',
  'admin',
  'member',
  'viewer',
])
export type ProjectUserRole = z.infer<typeof projectUserRoleEnum>

const { createInsertSchema, createSelectSchema, createUpdateSchema } =
  createSchemaFactory({ zodInstance: z })

export const projects = pgTable(`projects`, {
  created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  priority: integer('priority').notNull().default(0),
  status: integer('status').notNull().default(0),
  summary: text(),
  updated_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
})

export const projectsRelations = relations(projects, ({ many }) => ({
  projectUsers: many(projectUsers),
  tasks: many(tasks),
}))

export const projectUsers = pgTable(
  `project_users`,
  {
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    project_id: integer('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    role: varchar({ length: 50 }).notNull().default('member'),
    updated_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    user_id: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
  },
  (table) => [
    uniqueIndex('unique_project_user').on(table.project_id, table.user_id),
  ]
)

export const projectUsersRelations = relations(projectUsers, ({ one }) => ({
  project: one(projects, {
    fields: [projectUsers.project_id],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [projectUsers.user_id],
    references: [users.id],
  }),
}))

export const tasks = pgTable(`tasks`, {
  completed: boolean().notNull().default(false),
  created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  project_id: integer('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  text: varchar({ length: 500 }).notNull(),
  updated_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  user_id: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  user_ids: text('user_ids').array().notNull().default([]),
})

export const taskUsers = pgTable(
  `task_users`,
  {
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    role: varchar({ length: 50 }).notNull().default('member'),
    task_id: integer('task_id')
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
    updated_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    user_id: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
  },
  (table) => [uniqueIndex('unique_task_user').on(table.task_id, table.user_id)]
)

export const selectProjectsSchema = createSelectSchema(projects)
export const createProjectsSchema = createInsertSchema(projects).omit({
  created_at: true,
  updated_at: true,
})
export const updateProjectsSchema = createUpdateSchema(projects).omit({
  created_at: true,
  updated_at: true,
})

export const selectProjectUsersSchema = createSelectSchema(projectUsers)
export const createProjectUsersSchema = createInsertSchema(projectUsers).omit({
  created_at: true,
  updated_at: true,
})
export const updateProjectUsersSchema = createUpdateSchema(projectUsers).omit({
  created_at: true,
  updated_at: true,
})

export const selectTasksSchema = createSelectSchema(tasks)
export const createTasksSchema = createInsertSchema(tasks).omit({
  created_at: true,
  updated_at: true,
})
export const updateTasksSchema = createUpdateSchema(tasks).omit({
  created_at: true,
  updated_at: true,
})

export const selectTaskUsersSchema = createSelectSchema(taskUsers)
export const createTaskUsersSchema = createInsertSchema(taskUsers).omit({
  created_at: true,
  updated_at: true,
})
export const updateTaskUsersSchema = createUpdateSchema(taskUsers).omit({
  created_at: true,
  updated_at: true,
})

export const selectUsersSchema = createSelectSchema(users)

export type Project = z.infer<typeof selectProjectsSchema>
export type UpdateProject = z.infer<typeof updateProjectsSchema>
export type ProjectUser = z.infer<typeof selectProjectUsersSchema>
export type CreateProjectUser = z.infer<typeof createProjectUsersSchema>
export type UpdateProjectUser = z.infer<typeof updateProjectUsersSchema>
export type Task = z.infer<typeof selectTasksSchema>
export type UpdateTask = z.infer<typeof updateTasksSchema>
export type TaskUser = z.infer<typeof selectTaskUsersSchema>
export type CreateTaskUser = z.infer<typeof createTaskUsersSchema>
export type UpdateTaskUser = z.infer<typeof updateTaskUsersSchema>
export type User = z.infer<typeof selectUsersSchema>
