import {
  Check,
  CircleAlert,
  CircleDashed,
  SignalHigh,
  SignalLow,
  SignalMedium,
} from 'lucide-react'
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
import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  type Priority,
} from '@/lib/priorities'

interface PrioritySelectorProps {
  value: Priority
  onValueChange: (value: Priority) => void
  disabled?: boolean
  className?: string
}

const PRIORITY_ICONS: Record<Priority, ReactNode> = {
  0: <CircleDashed />,
  1: <CircleAlert />,
  2: <SignalHigh />,
  3: <SignalMedium />,
  4: <SignalLow />,
}

const isPriority = (n: number): n is Priority =>
  (PRIORITY_ORDER as readonly number[]).includes(n)

export function PrioritySelector({
  value,
  onValueChange,
  disabled,
  className,
}: PrioritySelectorProps) {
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
            <span className="text-gray-500">{PRIORITY_ICONS[value]}</span>
            {PRIORITY_LABELS[value]}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[250px] p-0"
        onKeyDownCapture={(e) => {
          const n = Number(e.key)
          if (Number.isInteger(n) && isPriority(n)) {
            e.preventDefault()
            e.stopPropagation()
            onValueChange(n)
            setOpen(false)
          }
        }}
        side="right"
      >
        <Command>
          <CommandInput placeholder="Change priority..." />
          <CommandList>
            <CommandEmpty>No priority found.</CommandEmpty>
            <CommandGroup>
              {PRIORITY_ORDER.map((priority) => (
                <CommandItem
                  className="flex items-center justify-between"
                  key={priority}
                  onSelect={() => {
                    onValueChange(priority)
                    setOpen(false)
                  }}
                  value={PRIORITY_LABELS[priority]}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-gray-500">
                      {PRIORITY_ICONS[priority]}
                    </span>
                    {PRIORITY_LABELS[priority]}
                  </span>
                  {value === priority && <Check className="h-4 w-4" />}
                  <span className="ml-auto text-xs text-gray-400">
                    {priority}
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
