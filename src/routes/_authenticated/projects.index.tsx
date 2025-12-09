import { useLiveQuery } from '@tanstack/react-db'
import { createFileRoute, Link, Outlet, redirect } from '@tanstack/react-router'
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table'
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Project } from '@/db/schema'
import { authClient } from '@/lib/auth-client'
import { PRIORITY_LABELS, PRIORITY_ORDER } from '@/lib/priorities'
import { STATUS_LABELS, STATUS_ORDER } from '@/lib/statuses'
import { useCollections } from '@/providers/collections-provider'

// Prevent infinite re-render loops by updating state only when the
// underlying project content actually changes (not just reference).
function areProjectsEqualByIdAndUpdatedAt(a: Project[], b: Project[]) {
  if (a === b) return true
  if (!a || !b) return false
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    const pa = a[i]
    const pb = b[i]
    if (pa.id !== pb.id) return false
    if (pa.updated_at.getTime() !== pb.updated_at.getTime()) return false
  }
  return true
}

export const columns: ColumnDef<Project>[] = [
  {
    accessorKey: 'name',
    cell: ({ row }) => (
      <Link
        className="text-primary underline-offset-4 hover:underline"
        params={{ projectId: row.original.id.toString() }}
        to="/projects/$projectId"
      >
        {row.getValue('name')}
      </Link>
    ),
    enableHiding: false,
    enableSorting: true,
    header: ({ column }) => (
      <Button
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        variant="ghost"
      >
        Name
        <ArrowUpDown className="ml-2 size-4" />
      </Button>
    ),
  },
  {
    accessorKey: 'priority',
    cell: ({ row }) => {
      const value = Number(row.getValue('priority'))
      return <div>{PRIORITY_LABELS[value] ?? value}</div>
    },
    enableSorting: true,
    filterFn: (row, id, value) => {
      const selected = Array.isArray(value) ? (value as number[]) : []
      if (!selected.length || selected.length === PRIORITY_ORDER.length)
        return true
      return selected.includes(row.getValue<number>(id))
    },
    header: ({ column }) => (
      <Button
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        variant="ghost"
      >
        Priority
        <ArrowUpDown className="ml-2 size-4" />
      </Button>
    ),
  },
  {
    accessorKey: 'status',
    cell: ({ row }) => {
      const value = Number(row.getValue('status'))
      return <div>{STATUS_LABELS[value] ?? value}</div>
    },
    enableSorting: true,
    filterFn: (row, id, value) => {
      const selected = Array.isArray(value) ? (value as number[]) : []
      if (!selected.length || selected.length === STATUS_ORDER.length)
        return true
      return selected.includes(row.getValue<number>(id))
    },
    header: ({ column }) => (
      <Button
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        variant="ghost"
      >
        Status
        <ArrowUpDown className="ml-2 size-4" />
      </Button>
    ),
  },
]

export const Route = createFileRoute(`/_authenticated/projects/`)({
  beforeLoad: async () => {
    const res = await authClient.getSession()
    if (!res.data?.session) {
      throw redirect({
        search: {
          redirect: location.href,
        },
        to: `/login`,
      })
    }
  },
  component: ProjectsLayoutComponent,
  loader: async ({ context }) => {
    await context.collections.projectsCollection.preload()
    await context.collections.tasksCollection.preload()

    return null
  },
  ssr: false,
  validateSearch: z
    .object({
      priorities: z.string().optional(),
      q: z.string().optional(),
      statuses: z.string().optional(),
    })
    .optional(),
})

function ProjectsLayoutComponent() {
  const navigate = Route.useNavigate()
  const { projectsCollection } = useCollections()
  const { data } = useLiveQuery((q) => q.from({ projectsCollection }))
  const [projects, setProjects] = useState<Project[]>(() => data ?? [])

  useEffect(() => {
    if (!data) return
    setProjects((prev) =>
      areProjectsEqualByIdAndUpdatedAt(prev, data) ? prev : data
    )
  }, [data])

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  // URL search state
  const search = Route.useSearch() || {}
  const [nameQuery, setNameQuery] = useState<string>(search.q ?? '')
  const [selectedPriorities, setSelectedPriorities] = useState<number[]>(
    (search.priorities
      ?.split(',')
      .map((s: string) => parseInt(s, 10))
      .filter((n: number) => !Number.isNaN(n)) as number[]) || [
      ...PRIORITY_ORDER,
    ]
  )
  const [selectedStatuses, setSelectedStatuses] = useState<number[]>(
    (search.statuses
      ?.split(',')
      .map((s: string) => parseInt(s, 10))
      .filter((n: number) => !Number.isNaN(n)) as number[]) || [...STATUS_ORDER]
  )

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(() => {
    const initial: ColumnFiltersState = []
    if (nameQuery) initial.push({ id: 'name', value: nameQuery })
    if (
      selectedPriorities.length &&
      selectedPriorities.length !== PRIORITY_ORDER.length
    )
      initial.push({ id: 'priority', value: selectedPriorities })
    if (
      selectedStatuses.length &&
      selectedStatuses.length !== STATUS_ORDER.length
    )
      initial.push({ id: 'status', value: selectedStatuses })
    return initial
  })

  const table = useReactTable({
    columns,
    data: projects ?? [],
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    state: {
      columnFilters,
      columnVisibility,
      sorting,
    },
  })

  // Persist search to URL when filters change
  useEffect(() => {
    navigate({
      replace: true,
      search: {
        priorities:
          selectedPriorities.length &&
          selectedPriorities.length !== PRIORITY_ORDER.length
            ? selectedPriorities.join(',')
            : undefined,
        q: nameQuery || undefined,
        statuses:
          selectedStatuses.length &&
          selectedStatuses.length !== STATUS_ORDER.length
            ? selectedStatuses.join(',')
            : undefined,
      },
    })
  }, [nameQuery, selectedPriorities, selectedStatuses, navigate])

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="w-full">
        <div className="flex items-center py-4">
          <Input
            className="max-w-sm"
            onChange={(event) => {
              setNameQuery(event.target.value)
              table.getColumn('name')?.setFilterValue(event.target.value)
            }}
            placeholder="Filter projects..."
            value={nameQuery}
          />
          <div className="ml-4 flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  Priority
                  <ChevronDown className="ml-2 h-4 w-4 opacity-60" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-[260px] p-0">
                <Command>
                  <CommandInput placeholder="Filter priorities..." />
                  <CommandList>
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup>
                      {PRIORITY_ORDER.map((p) => {
                        const selected = selectedPriorities.includes(p)
                        return (
                          <CommandItem
                            className="flex items-center justify-between"
                            key={p}
                            onSelect={() => {
                              const next = selected
                                ? selectedPriorities.filter((v) => v !== p)
                                : [...selectedPriorities, p]
                              setSelectedPriorities(next)
                              table.getColumn('priority')?.setFilterValue(next)
                            }}
                            value={PRIORITY_LABELS[p]}
                          >
                            <span>{PRIORITY_LABELS[p]}</span>
                            {selected && <Check className="h-4 w-4" />}
                          </CommandItem>
                        )
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  Status
                  <ChevronDown className="ml-2 h-4 w-4 opacity-60" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-[260px] p-0">
                <Command>
                  <CommandInput placeholder="Filter statuses..." />
                  <CommandList>
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup>
                      {STATUS_ORDER.map((s) => {
                        const selected = selectedStatuses.includes(s)
                        return (
                          <CommandItem
                            className="flex items-center justify-between"
                            key={s}
                            onSelect={() => {
                              const next = selected
                                ? selectedStatuses.filter((v) => v !== s)
                                : [...selectedStatuses, s]
                              setSelectedStatuses(next)
                              table.getColumn('status')?.setFilterValue(next)
                            }}
                            value={STATUS_LABELS[s]}
                          >
                            <span>{STATUS_LABELS[s]}</span>
                            {selected && <Check className="h-4 w-4" />}
                          </CommandItem>
                        )
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="ml-auto" variant="outline">
                Columns <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      checked={column.getIsVisible()}
                      className="capitalize"
                      key={column.id}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader className="bg-muted">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    className="h-24 text-center"
                    colSpan={columns.length}
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="space-x-2">
            <Button
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
              size="sm"
              variant="outline"
            >
              Previous
            </Button>
            <Button
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
              size="sm"
              variant="outline"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
      <Outlet />
    </div>
  )
}
