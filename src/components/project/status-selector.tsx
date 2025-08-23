import { Check, CircleCheck, CircleDot, CircleDotDashed } from 'lucide-react'
import { type ReactNode, useState } from 'react'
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { STATUS_LABELS, STATUS_ORDER, type Status } from '@/lib/statuses'

interface StatusSelectorProps {
  value: Status
  onValueChange: (value: Status) => void
  disabled?: boolean
  className?: string
}

const STATUS_ICONS: Record<Status, ReactNode> = {
  0: <CircleDotDashed className="text-gray-500" />,
  1: <CircleDot className="text-blue-700" />,
  2: <CircleCheck className="text-emerald-700" />,
}

const isStatus = (n: number): n is Status =>
  (STATUS_ORDER as readonly number[]).includes(n)

export function StatusSelector({
  value,
  onValueChange,
  disabled,
  className,
}: StatusSelectorProps) {
  const [open, setOpen] = useState(false)

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger asChild>
        <Button
          aria-expanded={open}
          className={className}
          disabled={disabled}
          role="combobox"
          variant="ghost"
        >
          <span className="flex items-center gap-2">
            <span className="text-gray-500">{STATUS_ICONS[value]}</span>
            {STATUS_LABELS[value]}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[250px] p-0"
        onKeyDownCapture={(e) => {
          const n = Number(e.key)
          if (Number.isInteger(n) && isStatus(n)) {
            e.preventDefault()
            e.stopPropagation()
            onValueChange(n)
            setOpen(false)
          }
        }}
        side="right"
      >
        <Command>
          <CommandInput placeholder="Change status..." />
          <CommandList>
            <CommandEmpty>No status found.</CommandEmpty>
            <CommandGroup>
              {STATUS_ORDER.map((status) => (
                <CommandItem
                  className="flex items-center justify-between"
                  key={status}
                  onSelect={() => {
                    onValueChange(status)
                    setOpen(false)
                  }}
                  value={STATUS_LABELS[status]}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-gray-500">
                      {STATUS_ICONS[status]}
                    </span>
                    {STATUS_LABELS[status]}
                  </span>
                  {value === status && <Check className="h-4 w-4" />}
                  <span className="ml-auto text-xs text-gray-400">
                    {status}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
