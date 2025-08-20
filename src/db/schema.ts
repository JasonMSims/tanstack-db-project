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
  summary: text(),
  updated_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
})

export const projectsRelations = relations(projects, ({ many }) => ({
  projectUsers: many(projectUsers),
  todos: many(todos),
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

export const todos = pgTable(`todos`, {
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

export const todoUsers = pgTable(
  `todo_users`,
  {
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    role: varchar({ length: 50 }).notNull().default('member'),
    todo_id: integer('todo_id')
      .notNull()
      .references(() => todos.id, { onDelete: 'cascade' }),
    updated_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    user_id: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
  },
  (table) => [uniqueIndex('unique_todo_user').on(table.todo_id, table.user_id)]
)

export const selectProjectSchema = createSelectSchema(projects)
export const createProjectSchema = createInsertSchema(projects).omit({
  created_at: true,
  updated_at: true,
})
export const updateProjectSchema = createUpdateSchema(projects).omit({
  created_at: true,
  updated_at: true,
})

export const selectProjectUserSchema = createSelectSchema(projectUsers)
export const createProjectUserSchema = createInsertSchema(projectUsers).omit({
  created_at: true,
  updated_at: true,
})
export const updateProjectUserSchema = createUpdateSchema(projectUsers).omit({
  created_at: true,
  updated_at: true,
})

export const selectTodoSchema = createSelectSchema(todos)
export const createTodoSchema = createInsertSchema(todos).omit({
  created_at: true,
  updated_at: true,
})
export const updateTodoSchema = createUpdateSchema(todos).omit({
  created_at: true,
  updated_at: true,
})

export const selectTodoUserSchema = createSelectSchema(todoUsers)
export const createTodoUserSchema = createInsertSchema(todoUsers).omit({
  created_at: true,
  updated_at: true,
})
export const updateTodoUserSchema = createUpdateSchema(todoUsers).omit({
  created_at: true,
  updated_at: true,
})

export const selectUsersSchema = createSelectSchema(users)

export type Project = z.infer<typeof selectProjectSchema>
export type UpdateProject = z.infer<typeof updateProjectSchema>
export type ProjectUser = z.infer<typeof selectProjectUserSchema>
export type CreateProjectUser = z.infer<typeof createProjectUserSchema>
export type UpdateProjectUser = z.infer<typeof updateProjectUserSchema>
export type Todo = z.infer<typeof selectTodoSchema>
export type UpdateTodo = z.infer<typeof updateTodoSchema>
export type TodoUser = z.infer<typeof selectTodoUserSchema>
export type CreateTodoUser = z.infer<typeof createTodoUserSchema>
export type UpdateTodoUser = z.infer<typeof updateTodoUserSchema>
export type User = z.infer<typeof selectUsersSchema>
