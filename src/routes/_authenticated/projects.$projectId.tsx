import { eq, useLiveQuery } from '@tanstack/react-db'
import { createFileRoute } from '@tanstack/react-router'
import clsx from 'clsx'
import { Trash2Icon } from 'lucide-react'
import { useState } from 'react'
import { AddMemberDialog } from '@/components/add-member-dialog'
import { InlineEditor } from '@/components/inline-editor'
import { PrioritySelector } from '@/components/priority-selector'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import type { Project, ProjectUserRole, Todo } from '@/db/schema'
import { authClient } from '@/lib/auth-client'
import type { Priority } from '@/lib/priorities'
import { useCollections } from '@/providers/collections-provider'

export const Route = createFileRoute('/_authenticated/projects/$projectId')({
  component: ProjectPage,
  loader: async ({ params, context }) => {
    await context.collections.projectCollection.preload()
    await context.collections.todoCollection.preload()
    await context.collections.projectUsersCollection.preload()
    await context.collections.usersCollection.preload()

    const { name } =
      context.collections.projectCollection.get(
        parseInt(params.projectId, 10)
      ) || {}

    return {
      crumb: name || params.projectId,
    }
  },
  ssr: false,
})

function ProjectPage() {
  const {
    projectCollection,
    todoCollection,
    projectUsersCollection,
    usersCollection,
  } = useCollections()
  const { projectId } = Route.useParams()
  const { data: session } = authClient.useSession()
  const [newTodoText, setNewTodoText] = useState('')

  const { data: todos } = useLiveQuery(
    (q) =>
      q
        .from({ todoCollection })
        .where(({ todoCollection }) =>
          eq(todoCollection.project_id, parseInt(projectId, 10))
        )
        .orderBy(({ todoCollection }) => todoCollection.created_at),
    [projectId]
  )

  const { data: projects } = useLiveQuery(
    (q) =>
      q
        .from({ projectCollection })
        .where(({ projectCollection }) =>
          eq(projectCollection.id, parseInt(projectId, 10))
        ),
    [projectId]
  )
  const project: Project = projects?.[0]

  const { data: projectUsers } = useLiveQuery(
    (q) =>
      q
        .from({ pu: projectUsersCollection })
        .where(({ pu }) => eq(pu.project_id, parseInt(projectId, 10)))
        .orderBy(({ pu }) => pu.created_at),
    [projectId]
  )

  const { data: accessibleUsers } = useLiveQuery((q) =>
    q.from({ u: usersCollection })
  )

  const currentUserRole: ProjectUserRole = projectUsers?.find(
    (member) => member.user_id === session?.user.id
  )?.role as ProjectUserRole

  const canEditProject =
    currentUserRole === 'owner' || currentUserRole === 'admin'
  const canEditMembers =
    currentUserRole === 'owner' || currentUserRole === 'admin'

  const addTodo = () => {
    if (newTodoText.trim() && session) {
      todoCollection.insert({
        completed: false,
        created_at: new Date(),
        id: Math.floor(Math.random() * 100000),
        project_id: parseInt(projectId),
        text: newTodoText.trim(),
        updated_at: new Date(),
        user_id: session.user.id,
        user_ids: [],
      })
      setNewTodoText('')
    }
  }

  const toggleTodo = (todo: Todo) => {
    todoCollection.update(todo.id, (draft) => {
      draft.completed = !draft.completed
    })
  }

  const deleteTodo = (id: number) => {
    todoCollection.delete(id)
  }

  const handleAddMember = async (userId: string, role: ProjectUserRole) => {
    try {
      // Add the user to the project using the projectUsers collection
      projectUsersCollection.insert({
        created_at: new Date(),
        id: Math.floor(Math.random() * 100000),
        project_id: parseInt(projectId, 10),
        role,
        updated_at: new Date(),
        user_id: userId,
      })
    } catch (error) {
      console.error('Failed to add member:', error)
      // TODO: Add proper error handling/notification
    }
  }

  const handleRemoveMember = async (userId: string) => {
    try {
      // Find the project user record to remove
      const projectUser = projectUsers.find(
        (pu) =>
          pu.project_id === parseInt(projectId, 10) && pu.user_id === userId
      )

      if (projectUser) {
        projectUsersCollection.delete(projectUser.id)
      }
    } catch (error) {
      console.error('Failed to remove member:', error)
      // TODO: Add proper error handling/notification
    }
  }

  if (!project) {
    return <div className="p-6">Project not found</div>
  }

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto">
        <InlineEditor
          className="text-2xl font-bold text-gray-800"
          editable={canEditProject}
          onCommit={(newName) => {
            if (!newName) return
            projectCollection.update(project.id, (draft) => {
              draft.name = newName
            })
          }}
          placeholder="Project title"
          value={project.name}
        />

        <InlineEditor
          className="mb-3 text-base text-gray-600"
          editable={canEditProject}
          onCommit={(newSummary) => {
            projectCollection.update(project.id, (draft) => {
              draft.summary = newSummary
            })
          }}
          placeholder={canEditProject ? 'Add a summary...' : ''}
          value={project.summary || ''}
        />

        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 my-4 items-center">
          <h3 className="text-sm font-medium text-gray-500 col-auto">
            Properties
          </h3>
          <section className="flex items-center gap-4 col-min-auto">
            <PrioritySelector
              className="py-1 px-2 h-auto rounded-sm"
              disabled={!canEditProject}
              onValueChange={(newPriority) => {
                projectCollection.update(project.id, (draft) => {
                  draft.priority = newPriority
                })
              }}
              value={(project.priority ?? 0) as Priority}
            />
          </section>
        </div>

        <div className="flex gap-2 mb-4">
          <Input
            onChange={(e) => setNewTodoText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTodo()}
            placeholder="Add a new todo..."
            value={newTodoText}
          />
          <Button onClick={addTodo}>Add</Button>
        </div>

        <ul className="space-y-2">
          {todos?.map((todo) => (
            <li key={`${todo.project_id}-${todo.id}`}>
              <Card className="py-4">
                <CardContent className="flex items-center gap-2">
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => toggleTodo(todo)}
                  />
                  {todo.text}
                  <Button
                    className="ml-auto hover:bg-red-50 hover:text-red-500 transition-colors text-red-400"
                    onClick={() => deleteTodo(todo.id)}
                    size="icon"
                    variant="ghost"
                  >
                    <Trash2Icon className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>

        {(!todos || todos.length === 0) && (
          <div className="text-center py-8">
            <p className="text-gray-500">No todos yet. Add one above!</p>
          </div>
        )}

        <hr className="my-8 border-gray-200" />

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800">
              Project Members
            </h3>
            <AddMemberDialog
              canEditMembers={canEditMembers}
              onAddMember={handleAddMember}
              users={accessibleUsers}
            />
          </div>
          <div className="space-y-2">
            {projectUsers.map((member) => {
              const isOwner = member.role === 'owner'
              const canRemoveMember =
                canEditMembers &&
                !isOwner &&
                member.user_id !== session?.user.id

              const userDetails = accessibleUsers.find(
                (u) => u.id === member.user_id
              )

              return (
                <div
                  className="flex items-center gap-3 p-2 bg-gray-50 rounded"
                  key={`${member.project_id}-${member.user_id}`}
                >
                  {canRemoveMember && (
                    <button
                      className="px-2 py-1 text-red-600 hover:bg-red-50 rounded-md text-sm"
                      onClick={() => handleRemoveMember(member.user_id)}
                      type="button"
                    >
                      Remove
                    </button>
                  )}
                  <span className="flex-1 text-gray-800">
                    {userDetails?.name || `User ${member.user_id}`}
                  </span>
                  <span
                    className={clsx('px-2 py-1 text-xs rounded', {
                      'bg-blue-100 text-blue-800': member.role === 'owner',
                      'bg-gray-100 text-gray-800': member.role === 'member',
                      'bg-green-100 text-green-800': member.role === 'admin',
                      'bg-yellow-100 text-yellow-800': member.role === 'viewer',
                    })}
                  >
                    {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
