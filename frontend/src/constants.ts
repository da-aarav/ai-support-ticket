/**
 * Status transition map — MUST match backend/src/services/stateMachine.ts TRANSITIONS.
 * UI uses this only to show/enable legal next buttons; backend still enforces.
 */
export const PRIORITIES = ['Low', 'Medium', 'High'] as const;

export const STATUSES = [
  'Open',
  'In Progress',
  'Resolved',
  'Closed',
  'Cancelled',
] as const;

export type Status = (typeof STATUSES)[number];

export const TRANSITIONS: Record<Status, Status[]> = {
  Open: ['In Progress', 'Cancelled'],
  'In Progress': ['Resolved', 'Cancelled'],
  Resolved: ['Closed'],
  Closed: [],
  Cancelled: [],
};

export function getNextStatuses(current: string): Status[] {
  if ((STATUSES as readonly string[]).includes(current)) {
    return TRANSITIONS[current as Status];
  }
  return [];
}
