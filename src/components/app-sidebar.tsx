import { useLiveQuery } from '@tanstack/react-db'
import { Command, Frame } from 'lucide-react'
import * as React from 'react'
import { NavMain } from '@/components/nav-main'
import { NavProjects } from '@/components/nav-projects'
import { NavSecondary } from '@/components/nav-secondary'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { authClient } from '@/lib/auth-client'
import { useCollections } from '@/providers/collections-provider'

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = authClient.useSession()
  const { projectCollection } = useCollections()
  const { data: projects } = useLiveQuery((q) => q.from({ projectCollection }))

  const handleCreateProject = () => {
    const projectName = prompt('Enter project name:')
    if (projectName?.trim() && session) {
      projectCollection.insert({
        created_at: new Date(),
        summary: '',
        id: Math.floor(Math.random() * 100000),
        name: projectName.trim(),
        updated_at: new Date(),
      })
    }
  }

  const projectItems =
    projects?.map((project) => ({
      icon: Frame,
      name: project.name,
      url: `/projects/${project.id}`,
    })) || []

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg">
              <a href="/">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Command className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">DB Projects</span>
                  <span className="truncate text-xs">TanStack Example</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={[]} />
        <NavProjects
          onCreateProject={handleCreateProject}
          projects={projectItems}
        />
        <NavSecondary className="mt-auto" items={[]} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            avatar: '',
            email: session?.user.email || 'user@example.com',
            name: session?.user.name || 'User',
          }}
        />
      </SidebarFooter>
    </Sidebar>
  )
}
