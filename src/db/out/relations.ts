import { relations } from 'drizzle-orm/relations'
import {
  users,
  todos,
  projects,
  accounts,
  sessions,
  todoUsers,
  projectUsers,
} from './schema'

export const todosRelations = relations(todos, ({ one, many }) => ({
  user: one(users, {
    fields: [todos.userId],
    references: [users.id],
  }),
  project: one(projects, {
    fields: [todos.projectId],
    references: [projects.id],
  }),
  todoUsers: many(todoUsers),
}))

export const usersRelations = relations(users, ({ many }) => ({
  todos: many(todos),
  accounts: many(accounts),
  sessions: many(sessions),
  todoUsers: many(todoUsers),
  projectUsers: many(projectUsers),
}))

export const projectsRelations = relations(projects, ({ many }) => ({
  todos: many(todos),
  projectUsers: many(projectUsers),
}))

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}))

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}))

export const todoUsersRelations = relations(todoUsers, ({ one }) => ({
  todo: one(todos, {
    fields: [todoUsers.todoId],
    references: [todos.id],
  }),
  user: one(users, {
    fields: [todoUsers.userId],
    references: [users.id],
  }),
}))

export const projectUsersRelations = relations(projectUsers, ({ one }) => ({
  project: one(projects, {
    fields: [projectUsers.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [projectUsers.userId],
    references: [users.id],
  }),
}))
