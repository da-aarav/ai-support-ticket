import { query } from '../db/pool';
import { ApiError } from '../utils/ApiError';
import * as userService from './userService';
import { assertTransition } from './stateMachine';
import {
  serializeTicket,
  type TicketDto,
  type TicketRow,
  type Priority,
  type TicketStatus,
} from '../utils/serializers';

const SORT_COLUMNS: Record<string, string> = {
  priority: "CASE priority WHEN 'High' THEN 3 WHEN 'Medium' THEN 2 WHEN 'Low' THEN 1 END",
  assignee: 'assigned_to',
  createdAt: 'created_at',
};

export interface TicketFilters {
  status?: TicketStatus;
  priority?: Priority;
  assignedTo?: number;
  q?: string;
  sortBy?: 'priority' | 'assignee' | 'createdAt';
  order?: 'asc' | 'desc';
}

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: Priority;
  assignedTo?: number | null;
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
  priority?: Priority;
  assignedTo?: number | null;
}

async function assertAssigneeExists(assignedTo: number | null | undefined): Promise<void> {
  if (assignedTo === undefined || assignedTo === null) return;
  const exists = await userService.existsById(assignedTo);
  if (!exists) {
    throw ApiError.notFound(`Assignee user with id ${assignedTo} not found`);
  }
}

/** Escape LIKE/ILIKE metacharacters so user search is literal, not wildcard abuse. */
function escapeLike(raw: string): string {
  return raw.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

async function getRawById(id: number): Promise<TicketRow | null> {
  const { rows } = await query<TicketRow>('SELECT * FROM tickets WHERE id = $1', [id]);
  return rows[0] || null;
}

export async function getById(id: number): Promise<TicketDto> {
  const row = await getRawById(id);
  if (!row) throw ApiError.notFound(`Ticket with id ${id} not found`);
  return serializeTicket(row);
}

export async function listTickets(filters: TicketFilters = {}): Promise<TicketDto[]> {
  const {
    status,
    priority,
    assignedTo,
    q,
    sortBy = 'createdAt',
    order = 'desc',
  } = filters;

  const clauses: string[] = [];
  const values: unknown[] = [];

  if (status) {
    values.push(status);
    clauses.push(`status = $${values.length}`);
  }
  if (priority) {
    values.push(priority);
    clauses.push(`priority = $${values.length}`);
  }
  if (assignedTo !== undefined && assignedTo !== null) {
    values.push(assignedTo);
    clauses.push(`assigned_to = $${values.length}`);
  }
  if (q) {
    values.push(`%${escapeLike(q)}%`);
    clauses.push(
      `(title ILIKE $${values.length} ESCAPE '\\' OR description ILIKE $${values.length} ESCAPE '\\')`
    );
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const sortExpr = SORT_COLUMNS[sortBy] || SORT_COLUMNS.createdAt;
  const direction = order === 'asc' ? 'ASC' : 'DESC';

  const sql = `SELECT * FROM tickets ${where} ORDER BY ${sortExpr} ${direction} NULLS LAST, id ${direction}`;
  const { rows } = await query<TicketRow>(sql, values);
  return rows.map(serializeTicket);
}

export async function createTicket(
  input: CreateTicketInput,
  createdBy: number
): Promise<TicketDto> {
  await assertAssigneeExists(input.assignedTo);

  const { rows } = await query<TicketRow>(
    `INSERT INTO tickets (title, description, priority, status, assigned_to, created_by)
     VALUES ($1, $2, $3, 'Open', $4, $5)
     RETURNING *`,
    [input.title, input.description, input.priority, input.assignedTo ?? null, createdBy]
  );
  return serializeTicket(rows[0]);
}

async function assertCanModifyTicket(ticket: TicketRow, actorId: number): Promise<void> {
  const isCreator = ticket.created_by === actorId;
  const isAssignee = ticket.assigned_to === actorId;
  if (!isCreator && !isAssignee) {
    throw ApiError.forbidden(
      'Only the ticket creator or current assignee can update this ticket'
    );
  }
}

export async function updateTicket(
  id: number,
  updates: UpdateTicketInput,
  actorId: number
): Promise<TicketDto> {
  const existing = await getRawById(id);
  if (!existing) throw ApiError.notFound(`Ticket with id ${id} not found`);

  await assertCanModifyTicket(existing, actorId);

  if ('assignedTo' in updates) {
    await assertAssigneeExists(updates.assignedTo);
  }

  const fieldMap: Record<string, string> = {
    title: 'title',
    description: 'description',
    priority: 'priority',
    assignedTo: 'assigned_to',
  };

  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [key, column] of Object.entries(fieldMap)) {
    if (key in updates) {
      values.push((updates as Record<string, unknown>)[key]);
      sets.push(`${column} = $${values.length}`);
    }
  }

  values.push(id);
  const sql = `UPDATE tickets SET ${sets.join(', ')}, updated_at = now() WHERE id = $${values.length} RETURNING *`;
  const { rows } = await query<TicketRow>(sql, values);
  return serializeTicket(rows[0]);
}

export async function updateStatus(
  id: number,
  nextStatus: string,
  actorId: number
): Promise<TicketDto> {
  const existing = await getRawById(id);
  if (!existing) throw ApiError.notFound(`Ticket with id ${id} not found`);

  await assertCanModifyTicket(existing, actorId);

  assertTransition(existing.status, nextStatus);

  const { rows } = await query<TicketRow>(
    'UPDATE tickets SET status = $1, updated_at = now() WHERE id = $2 RETURNING *',
    [nextStatus, id]
  );
  return serializeTicket(rows[0]);
}
