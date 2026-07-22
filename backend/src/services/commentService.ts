import { query } from '../db/pool';
import { ApiError } from '../utils/ApiError';
import { serializeComment, type CommentDto, type CommentRow } from '../utils/serializers';

async function assertTicketExists(ticketId: number): Promise<void> {
  const { rows } = await query('SELECT 1 FROM tickets WHERE id = $1', [ticketId]);
  if (rows.length === 0) {
    throw ApiError.notFound(`Ticket with id ${ticketId} not found`);
  }
}

export async function listByTicket(ticketId: number): Promise<CommentDto[]> {
  await assertTicketExists(ticketId);
  const { rows } = await query<CommentRow>(
    'SELECT * FROM comments WHERE ticket_id = $1 ORDER BY created_at ASC, id ASC',
    [ticketId]
  );
  return rows.map(serializeComment);
}

export async function createComment(
  ticketId: number,
  message: string,
  createdBy: number
): Promise<CommentDto> {
  await assertTicketExists(ticketId);
  const { rows } = await query<CommentRow>(
    `INSERT INTO comments (ticket_id, message, created_by)
     VALUES ($1, $2, $3) RETURNING *`,
    [ticketId, message, createdBy]
  );
  return serializeComment(rows[0]);
}
