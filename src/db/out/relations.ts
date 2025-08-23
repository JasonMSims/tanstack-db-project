import { relations } from "drizzle-orm/relations";
import { users, tasks, projects, accounts, sessions, taskUsers, projectUsers } from "./schema";

export const tasksRelations = relations(tasks, ({one, many}) => ({
	user: one(users, {
		fields: [tasks.userId],
		references: [users.id]
	}),
	project: one(projects, {
		fields: [tasks.projectId],
		references: [projects.id]
	}),
	taskUsers: many(taskUsers),
}));

export const usersRelations = relations(users, ({many}) => ({
	tasks: many(tasks),
	accounts: many(accounts),
	sessions: many(sessions),
	taskUsers: many(taskUsers),
	projectUsers: many(projectUsers),
}));

export const projectsRelations = relations(projects, ({many}) => ({
	tasks: many(tasks),
	projectUsers: many(projectUsers),
}));

export const accountsRelations = relations(accounts, ({one}) => ({
	user: one(users, {
		fields: [accounts.userId],
		references: [users.id]
	}),
}));

export const sessionsRelations = relations(sessions, ({one}) => ({
	user: one(users, {
		fields: [sessions.userId],
		references: [users.id]
	}),
}));

export const taskUsersRelations = relations(taskUsers, ({one}) => ({
	task: one(tasks, {
		fields: [taskUsers.todoId],
		references: [tasks.id]
	}),
	user: one(users, {
		fields: [taskUsers.userId],
		references: [users.id]
	}),
}));

export const projectUsersRelations = relations(projectUsers, ({one}) => ({
	project: one(projects, {
		fields: [projectUsers.projectId],
		references: [projects.id]
	}),
	user: one(users, {
		fields: [projectUsers.userId],
		references: [users.id]
	}),
}));