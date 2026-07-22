import { useEffect, useState, useCallback, FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { getNextStatuses, PRIORITIES } from '../constants';
import { StatusBadge, PriorityBadge } from '../components/Badge';
import { FieldError } from '../components/FieldError';
import { validateTicketFields, validateCommentMessage, type FieldErrors } from '../validation';
import { mapApiErrors, networkOrApiMessage } from '../errors';
import type { Ticket, User, Comment, ApiErrorBody, Priority } from '../types';

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [editFieldErrors, setEditFieldErrors] = useState<FieldErrors>({});
  const [editFormError, setEditFormError] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [message, setMessage] = useState('');
  const [posting, setPosting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    priority: 'Medium' as Priority,
    assignedTo: '',
  });

  const userName = useCallback(
    (uid: number | null) =>
      users.find((u) => u.id === uid)?.name || (uid ? `#${uid}` : 'Unassigned'),
    [users]
  );

  const loadTicket = useCallback(async () => {
    setError(null);
    try {
      const { data } = await client.get<Ticket>(`/tickets/${id}`);
      setTicket(data);
      setEditForm({
        title: data.title,
        description: data.description,
        priority: data.priority,
        assignedTo: data.assignedTo != null ? String(data.assignedTo) : '',
      });
    } catch (err) {
      setError(networkOrApiMessage(err));
    }
  }, [id]);

  const loadComments = useCallback(async () => {
    setCommentsLoading(true);
    setCommentsError(null);
    try {
      const { data } = await client.get<Comment[]>(`/tickets/${id}/comments`);
      setComments(data);
    } catch (err) {
      setCommentsError(networkOrApiMessage(err));
    } finally {
      setCommentsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    client
      .get<User[]>('/users')
      .then((res) => {
        setUsers(res.data);
        setUsersError(null);
      })
      .catch((err: unknown) => setUsersError(networkOrApiMessage(err)));
  }, []);

  useEffect(() => {
    void loadTicket();
    void loadComments();
  }, [loadTicket, loadComments]);

  async function changeStatus(nextStatus: string) {
    setStatusError(null);
    setStatusUpdating(true);
    try {
      const { data } = await client.patch<Ticket>(`/tickets/${id}/status`, {
        status: nextStatus,
      });
      setTicket(data);
    } catch (err) {
      setStatusError(networkOrApiMessage(err));
    } finally {
      setStatusUpdating(false);
    }
  }

  async function saveEdits(e: FormEvent) {
    e.preventDefault();
    setEditFormError(null);

    const clientErrors = validateTicketFields(editForm);
    if (Object.keys(clientErrors).length > 0) {
      setEditFieldErrors(clientErrors);
      return;
    }
    setEditFieldErrors({});
    setSaving(true);
    try {
      // PATCH (not PUT) — matches api-contract.md
      const { data } = await client.patch<Ticket>(`/tickets/${id}`, {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        priority: editForm.priority,
        assignedTo: editForm.assignedTo ? Number(editForm.assignedTo) : null,
      });
      setTicket(data);
      setEditing(false);
    } catch (err) {
      const mapped = mapApiErrors(err as ApiErrorBody);
      setEditFieldErrors(mapped.fieldErrors);
      setEditFormError(mapped.formError || networkOrApiMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function addComment(e: FormEvent) {
    e.preventDefault();
    setCommentError(null);
    const clientErrors = validateCommentMessage(message);
    if (clientErrors.message) {
      setCommentError(clientErrors.message);
      return;
    }
    setPosting(true);
    try {
      await client.post(`/tickets/${id}/comments`, { message: message.trim() });
      setMessage('');
      void loadComments();
    } catch (err) {
      const mapped = mapApiErrors(err as ApiErrorBody);
      setCommentError(
        mapped.fieldErrors.message || mapped.formError || networkOrApiMessage(err)
      );
    } finally {
      setPosting(false);
    }
  }

  if (error && !ticket) {
    return (
      <div className="page">
        <div className="alert alert-error">{error}</div>
        <Link to="/tickets" className="btn btn-ghost">
          Back to tickets
        </Link>
      </div>
    );
  }

  if (!ticket) return <div className="page"><p className="muted">Loading...</p></div>;

  const nextStatuses = getNextStatuses(ticket.status);

  return (
    <div className="page">
      <Link to="/tickets" className="back-link">
        &larr; Back to tickets
      </Link>

      {usersError && <div className="alert alert-error">{usersError}</div>}

      <div className="card">
        <div className="detail-head">
          <h1>
            #{ticket.id} {ticket.title}
          </h1>
          <div className="badges">
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
          </div>
        </div>

        {!editing ? (
          <>
            <p className="description">{ticket.description}</p>
            <dl className="meta">
              <div>
                <dt>Assignee</dt>
                <dd>{userName(ticket.assignedTo)}</dd>
              </div>
              <div>
                <dt>Created by</dt>
                <dd>{userName(ticket.createdBy)}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{new Date(ticket.createdAt).toLocaleString()}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{new Date(ticket.updatedAt).toLocaleString()}</dd>
              </div>
            </dl>
            <button className="btn btn-secondary" onClick={() => setEditing(true)}>
              Edit ticket
            </button>
          </>
        ) : (
          <form className="edit-form" onSubmit={saveEdits} noValidate>
            {editFormError && <div className="alert alert-error">{editFormError}</div>}
            <label>
              Title
              <input
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
              <FieldError message={editFieldErrors.title} />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
              <FieldError message={editFieldErrors.description} />
            </label>
            <div className="form-row">
              <label>
                Priority
                <select
                  value={editForm.priority}
                  onChange={(e) =>
                    setEditForm({ ...editForm, priority: e.target.value as Priority })
                  }
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <FieldError message={editFieldErrors.priority} />
              </label>
              <label>
                Assignee
                <select
                  value={editForm.assignedTo}
                  onChange={(e) => setEditForm({ ...editForm, assignedTo: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <FieldError message={editFieldErrors.assignedTo} />
              </label>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setEditing(false);
                  setEditFormError(null);
                  setEditFieldErrors({});
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="status-actions">
          <span className="muted">Change status:</span>
          {nextStatuses.length === 0 ? (
            <span className="muted">No further transitions ({ticket.status} is terminal).</span>
          ) : (
            nextStatuses.map((s) => (
              <button
                key={s}
                className="btn btn-secondary"
                disabled={statusUpdating}
                onClick={() => void changeStatus(s)}
              >
                {statusUpdating ? 'Updating...' : s}
              </button>
            ))
          )}
        </div>
        {statusError && (
          <div className="alert alert-error status-error" role="alert">
            {statusError}
          </div>
        )}
      </div>

      <div className="card">
        <h2>Comments</h2>
        {commentsError && <div className="alert alert-error">{commentsError}</div>}
        {commentsLoading ? (
          <p className="muted">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="muted">No comments yet.</p>
        ) : (
          <ul className="comments">
            {comments.map((c) => (
              <li key={c.id}>
                <div className="comment-head">
                  <strong>{userName(c.createdBy)}</strong>
                  <span className="muted">{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <p>{c.message}</p>
              </li>
            ))}
          </ul>
        )}

        <form className="comment-form" onSubmit={addComment} noValidate>
          <textarea
            rows={2}
            placeholder="Add a comment..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={!!commentError}
          />
          <FieldError message={commentError || undefined} />
          <button className="btn btn-primary" type="submit" disabled={posting}>
            {posting ? 'Posting...' : 'Comment'}
          </button>
        </form>
      </div>
    </div>
  );
}
