export const PRIORITY_LABELS: Record<number, string> = {
  0: 'No priority',
  1: 'Urgent',
  2: 'High',
  3: 'Medium',
  4: 'Low',
}

export const PRIORITY_ORDER = [0, 1, 2, 3, 4] as const

export type Priority = (typeof PRIORITY_ORDER)[number]
