export const STATUS_LABELS: Record<number, string> = {
  0: 'Not started',
  1: 'In progress',
  2: 'Completed',
}

export const STATUS_ORDER = [0, 1, 2] as const

export type Status = (typeof STATUS_ORDER)[number]
