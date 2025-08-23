import { queryCollectionOptions } from '@tanstack/query-db-collection'
import { createCollection } from '@tanstack/react-db'
import type { QueryClient } from '@tanstack/react-query'
import type { ProjectUserRole } from '@/db/schema'
import {
  selectProjectsSchema,
  selectProjectUsersSchema,
  selectTasksSchema,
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

  const projectsCollection = createCollection(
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
            status: updatedProject.status,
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
      schema: selectProjectsSchema,
    })
  )

  const tasksCollection = createCollection(
    queryCollectionOptions({
      getKey: (item) => item.id,
      id: 'tasks',
      onDelete: async ({ transaction }) => {
        const { original: deletedTask } = transaction.mutations[0]
        await trpc.tasks.delete.mutate({
          id: deletedTask.id,
        })
      },
      onInsert: async ({ transaction }) => {
        const { modified: newTask } = transaction.mutations[0]
        await trpc.tasks.create.mutate({
          completed: newTask.completed,
          project_id: newTask.project_id,
          text: newTask.text,
          user_id: newTask.user_id,
          user_ids: newTask.user_ids,
        })
      },
      onUpdate: async ({ transaction }) => {
        const { modified: updatedTask } = transaction.mutations[0]
        await trpc.tasks.update.mutate({
          data: {
            completed: updatedTask.completed,
            text: updatedTask.text,
          },
          id: updatedTask.id,
        })
      },
      queryClient,
      queryFn: async () => {
        const tasks = await trpc.tasks.getAll.query()
        return tasks.map((task) => ({
          ...task,
          created_at: new Date(task.created_at),
          updated_at: new Date(task.updated_at),
        }))
      },
      queryKey: ['tasks'],
      // Poll for updates every 5 seconds
      refetchInterval: 5000,
      schema: selectTasksSchema,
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
      schema: selectProjectUsersSchema,
    })
  )

  return {
    projectsCollection,
    projectUsersCollection,
    tasksCollection,
    usersCollection,
  }
}

export type Collections = ReturnType<typeof createCollections>
