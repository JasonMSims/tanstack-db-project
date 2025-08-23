import { count } from '@tanstack/db'
import { useLiveQuery } from '@tanstack/react-db'
import { Link } from '@tanstack/react-router'
import {
  Folder,
  Frame,
  type LucideIcon,
  MoreHorizontal,
  Plus,
  Share,
  Trash2,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { authClient } from '@/lib/auth-client'
import { useCollections } from '@/providers/collections-provider'

export function NavProjects({ projectLimit = 4 }: { projectLimit: number }) {
  const { isMobile } = useSidebar()
  const { data: session } = authClient.useSession()
  const { projectsCollection } = useCollections()

  const {
    data: [{ count: projectCount }],
  } = useLiveQuery((q) =>
    q.from({ project: projectsCollection }).select(({ project }) => ({
      count: count(project.id),
    }))
  )

  const { data: projects } = useLiveQuery(
    (q) =>
      q
        .from({ projectsCollection })
        .limit(projectLimit)
        .orderBy(({ projectsCollection: p }) => p.name, 'asc'),
    [projectLimit]
  )

  const handleCreateProject = () => {
    const projectName = prompt('Enter project name:')
    if (projectName?.trim() && session) {
      projectsCollection.insert({
        created_at: new Date(),
        id: Math.floor(Math.random() * 100000),
        name: projectName.trim(),
        priority: 0,
        status: 0,
        summary: '',
        updated_at: new Date(),
      })
    }
  }

  const projectItems:
    | {
        name: string
        url: string
        icon: LucideIcon
      }[]
    | [] =
    projects?.map((project) => ({
      icon: Frame,
      name: project.name,
      url: `/projects/${project.id}`,
    })) || []

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>
        <span>Projects</span>
      </SidebarGroupLabel>
      <SidebarGroupAction onClick={handleCreateProject}>
        <Plus className="text-sidebar-foreground/70" />
        <span className="sr-only">Create Project</span>
      </SidebarGroupAction>
      <SidebarGroupContent>
        <SidebarMenu>
          {projectItems.map((item) => (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton asChild>
                <Link to={item.url}>
                  <item.icon />
                  <span>{item.name}</span>
                </Link>
              </SidebarMenuButton>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuAction showOnHover>
                    <MoreHorizontal />
                    <span className="sr-only">More</span>
                  </SidebarMenuAction>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align={isMobile ? 'end' : 'start'}
                  className="w-48"
                  side={isMobile ? 'bottom' : 'right'}
                >
                  <DropdownMenuItem asChild>
                    <Link to={item.url}>
                      <Folder className="text-muted-foreground" />
                      <span>View Project</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Share className="text-muted-foreground" />
                    <span>Share Project</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Trash2 className="text-muted-foreground" />
                    <span>Delete Project</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          ))}
          {projectCount > projectLimit && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild className="text-sidebar-foreground/70">
                <Link to="/projects">
                  <MoreHorizontal />
                  <span>More</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
