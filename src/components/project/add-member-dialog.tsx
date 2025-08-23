import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { ProjectUserRole } from '@/db/schema'

interface UserType {
  id: string
  name: string
  email: string
}

interface AddMemberDialogProps {
  users: UserType[]
  onAddMember: (userId: string, role: ProjectUserRole) => void
  canEditMembers: boolean
}

export function AddMemberDialog({
  users,
  onAddMember,
  canEditMembers,
}: AddMemberDialogProps) {
  const [open, setOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [selectedRole, setSelectedRole] = useState<ProjectUserRole>('member')

  const userOptions = users.map((user) => ({
    label: `${user.name} (${user.email})`,
    value: user.id,
  }))

  const roleOptions: { value: ProjectUserRole; label: string }[] = [
    { label: 'Member', value: 'member' },
    { label: 'Viewer', value: 'viewer' },
    { label: 'Admin', value: 'admin' },
    { label: 'Owner', value: 'owner' },
  ]

  const handleSubmit = () => {
    if (selectedUserId && selectedRole) {
      onAddMember(selectedUserId, selectedRole)
      setSelectedUserId('')
      setSelectedRole('member')
      setOpen(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      // Reset form when closing
      setSelectedUserId('')
      setSelectedRole('member')
    }
  }

  if (!canEditMembers) {
    return null
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogTrigger asChild>
        <Button
          onClick={() => setOpen(true)}
          title="Add new member"
          variant="ghost"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Project Member</DialogTitle>
          <DialogDescription>
            Select a user and assign them a role in this project.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="user-select">
              User
            </label>
            <Combobox
              emptyMessage="No users found."
              onValueChange={setSelectedUserId}
              options={userOptions}
              placeholder="Select a user..."
              searchPlaceholder="Search users..."
              value={selectedUserId}
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="role-select">
              Role
            </label>
            <Select
              onValueChange={(value: ProjectUserRole) => setSelectedRole(value)}
              value={selectedRole}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                {roleOptions.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => setOpen(false)} variant="outline">
            Cancel
          </Button>
          <Button disabled={!selectedUserId} onClick={handleSubmit}>
            Add Member
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
