export type UserRole = 'agent' | 'admin';
export type Priority = 'Low' | 'Medium' | 'High';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed' | 'Cancelled';

export interface UserDto {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface TicketDto {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  status: TicketStatus;
  assignedTo: number | null;
  createdBy: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CommentDto {
  id: number;
  ticketId: number;
  message: string;
  createdBy: number;
  createdAt: Date | string;
}

export interface UserRow {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  password_hash?: string;
  created_at?: Date;
}

export interface TicketRow {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  status: TicketStatus;
  assigned_to: number | null;
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface CommentRow {
  id: number;
  ticket_id: number;
  message: string;
  created_by: number;
  created_at: Date;
}

export function serializeUser(row: UserRow): UserDto {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
  };
}

export function serializeTicket(row: TicketRow): TicketDto {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    status: row.status,
    assignedTo: row.assigned_to,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function serializeComment(row: CommentRow): CommentDto {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    message: row.message,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}
