import { queryCollectionOptions } from '@tanstack/query-db-collection'
import { createCollection } from '@tanstack/react-db'
import type { QueryClient } from '@tanstack/react-query'
import type { ProjectUserRole } from '@/db/schema'
import {
  selectProjectSchema,
  selectProjectUserSchema,
  selectTodoSchema,
  selectUsersSchema,
} from '@/db/schema'
import { trpc } from '@/lib/trpc-client'

export const createCollections = (queryClient: QueryClient) => {
  const usersCollection = createCollection(
    queryCollectionOptions({
      getKey: (item) => item.id,
      id: 'users',
      queryClient,
      queryFn: async () => {
        const users = await trpc.users.getAll.query()
        return users.map((user) => ({
          ...user,
          // created_at: new Date(user.createdAt),
          // updated_at: new Date(user.updatedAt),
        }))
      },
      queryKey: ['users'],
      // Poll for updates every 5 seconds
      refetchInterval: 5000,
      schema: selectUsersSchema,
    })
  )

  const projectCollection = createCollection(
    queryCollectionOptions({
      getKey: (item) => item.id,
      id: 'projects',
      onDelete: async ({ transaction }) => {
        const { original: deletedProject } = transaction.mutations[0]
        await trpc.projects.delete.mutate({
          id: deletedProject.id,
        })
      },
      onInsert: async ({ transaction }) => {
        const { modified: newProject } = transaction.mutations[0]
        await trpc.projects.create.mutate({
          name: newProject.name,
          summary: newProject.summary,
        })
      },
      onUpdate: async ({ transaction }) => {
        const { modified: updatedProject } = transaction.mutations[0]
        await trpc.projects.update.mutate({
          data: {
            name: updatedProject.name,
            priority: updatedProject.priority,
            summary: updatedProject.summary,
          },
          id: updatedProject.id,
        })
      },
      queryClient,
      queryFn: async () => {
        const projects = await trpc.projects.getAll.query()
        return projects.map((project) => ({
          ...project,
          created_at: new Date(project.created_at),
          updated_at: new Date(project.updated_at),
        }))
      },
      queryKey: ['projects'],
      // Poll for updates every 5 seconds
      refetchInterval: 5000,
      schema: selectProjectSchema,
    })
  )

  const todoCollection = createCollection(
    queryCollectionOptions({
      getKey: (item) => item.id,
      id: 'todos',
      onDelete: async ({ transaction }) => {
        const { original: deletedTodo } = transaction.mutations[0]
        await trpc.todos.delete.mutate({
          id: deletedTodo.id,
        })
      },
      onInsert: async ({ transaction }) => {
        const { modified: newTodo } = transaction.mutations[0]
        await trpc.todos.create.mutate({
          completed: newTodo.completed,
          project_id: newTodo.project_id,
          text: newTodo.text,
          user_id: newTodo.user_id,
          user_ids: newTodo.user_ids,
        })
      },
      onUpdate: async ({ transaction }) => {
        const { modified: updatedTodo } = transaction.mutations[0]
        await trpc.todos.update.mutate({
          data: {
            completed: updatedTodo.completed,
            text: updatedTodo.text,
          },
          id: updatedTodo.id,
        })
      },
      queryClient,
      queryFn: async () => {
        const todos = await trpc.todos.getAll.query()
        return todos.map((todo) => ({
          ...todo,
          created_at: new Date(todo.created_at),
          updated_at: new Date(todo.updated_at),
        }))
      },
      queryKey: ['todos'],
      // Poll for updates every 5 seconds
      refetchInterval: 5000,
      schema: selectTodoSchema,
    })
  )

  const projectUsersCollection = createCollection(
    queryCollectionOptions({
      getKey: (item) => item.id,
      id: 'projectUsers',
      onDelete: async ({ transaction }) => {
        const { original: deletedProjectUser } = transaction.mutations[0]
        await trpc.projectUsers.removeUser.mutate({
          projectId: deletedProjectUser.project_id,
          userId: deletedProjectUser.user_id,
        })
      },
      onInsert: async ({ transaction }) => {
        const { modified: newProjectUser } = transaction.mutations[0]
        await trpc.projectUsers.addUser.mutate({
          project_id: newProjectUser.project_id,
          role: newProjectUser.role,
          user_id: newProjectUser.user_id,
        })
      },
      onUpdate: async ({ transaction }) => {
        const { modified: updatedProjectUser } = transaction.mutations[0]
        await trpc.projectUsers.updateUserRole.mutate({
          projectId: updatedProjectUser.project_id,
          role: updatedProjectUser.role as ProjectUserRole,
          userId: updatedProjectUser.user_id,
        })
      },
      queryClient,
      queryFn: async () => {
        const projectUsers = await trpc.projectUsers.getAll.query()
        return projectUsers.map((projectUser) => ({
          ...projectUser,
          created_at: new Date(projectUser.created_at),
          updated_at: new Date(projectUser.updated_at),
        }))
      },
      queryKey: ['projectUsers'],
      // Poll for updates every 5 seconds
      refetchInterval: 5000,
      schema: selectProjectUserSchema,
    })
  )

  return {
    projectCollection,
    projectUsersCollection,
    todoCollection,
    usersCollection,
  }
}

export type Collections = ReturnType<typeof createCollections>
