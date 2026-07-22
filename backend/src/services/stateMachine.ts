import { ApiError } from '../utils/ApiError';
import type { TicketStatus } from '../utils/serializers';

export const STATUSES: TicketStatus[] = [
  'Open',
  'In Progress',
  'Resolved',
  'Closed',
  'Cancelled',
];

export const TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  Open: ['In Progress', 'Cancelled'],
  'In Progress': ['Resolved', 'Cancelled'],
  Resolved: ['Closed'],
  Closed: [],
  Cancelled: [],
};

export function isValidStatus(status: string): status is TicketStatus {
  return (STATUSES as string[]).includes(status);
}

export function canTransition(from: TicketStatus, to: TicketStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: TicketStatus, to: string): TicketStatus {
  if (!isValidStatus(to)) {
    throw ApiError.badRequest(`Invalid status value '${to}'`);
  }
  if (from === to) {
    throw ApiError.badRequest(`Invalid status transition from '${from}' to '${to}'`);
  }
  if (!canTransition(from, to)) {
    throw ApiError.badRequest(`Invalid status transition from '${from}' to '${to}'`);
  }
  return to;
}
