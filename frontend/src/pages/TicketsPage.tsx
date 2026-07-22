import { useEffect, useState, useCallback, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { PRIORITIES, STATUSES } from '../constants';
import { StatusBadge, PriorityBadge } from '../components/Badge';
import { FieldError } from '../components/FieldError';
import { validateTicketFields, type FieldErrors } from '../validation';
import { mapApiErrors, networkOrApiMessage } from '../errors';
import type { Ticket, User, ApiErrorBody, Priority } from '../types';

interface Filters {
  status: string;
  priority: string;
  assignedTo: string;
  q: string;
  sortBy: string;
  order: string;
}

const EMPTY_FILTERS: Filters = {
  status: '',
  priority: '',
  assignedTo: '',
  q: '',
  sortBy: 'createdAt',
  order: 'desc',
};

export default function TicketsPage() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const userName = useCallback(
    (id: number | null) =>
      users.find((u) => u.id === id)?.name || (id ? `#${id}` : 'Unassigned'),
    [users]
  );

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v != null) params[k] = v;
      });
      const { data } = await client.get<Ticket[]>('/tickets', { params });
      setTickets(data);
    } catch (err) {
      setError(networkOrApiMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    client
      .get<User[]>('/users')
      .then((res) => setUsers(res.data))
      .catch((err: unknown) => setError(networkOrApiMessage(err)));
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  function setFilter(key: keyof Filters, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>Tickets</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate((s) => !s)}>
          {showCreate ? 'Close' : 'New ticket'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showCreate && (
        <CreateTicketForm
          users={users}
          onCreated={() => {
            setShowCreate(false);
            void loadTickets();
          }}
        />
      )}

      <div className="card filters">
        <input
          className="search"
          placeholder="Search title or description..."
          value={filters.q}
          onChange={(e) => setFilter('q', e.target.value)}
        />
        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select value={filters.priority} onChange={(e) => setFilter('priority', e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={filters.assignedTo}
          onChange={(e) => setFilter('assignedTo', e.target.value)}
        >
          <option value="">Any assignee</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <select value={filters.sortBy} onChange={(e) => setFilter('sortBy', e.target.value)}>
          <option value="createdAt">Sort: Created</option>
          <option value="priority">Sort: Priority</option>
          <option value="assignee">Sort: Assignee</option>
        </select>
        <select value={filters.order} onChange={(e) => setFilter('order', e.target.value)}>
          <option value="desc">Desc</option>
          <option value="asc">Asc</option>
        </select>
        <button className="btn btn-ghost" onClick={() => setFilters(EMPTY_FILTERS)}>
          Reset
        </button>
      </div>

      <div className="card">
        {loading ? (
          <p className="muted">Loading...</p>
        ) : tickets.length === 0 ? (
          <p className="muted">No tickets found.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assignee</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr
                  key={t.id}
                  className="row-link"
                  onClick={() => navigate(`/tickets/${t.id}`)}
                >
                  <td>#{t.id}</td>
                  <td>{t.title}</td>
                  <td>
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td>
                    <StatusBadge status={t.status} />
                  </td>
                  <td>{userName(t.assignedTo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function CreateTicketForm({
  users,
  onCreated,
}: {
  users: User[];
  onCreated: () => void;
}) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium' as Priority,
    assignedTo: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const clientErrors = validateTicketFields(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      await client.post('/tickets', {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        assignedTo: form.assignedTo ? Number(form.assignedTo) : null,
      });
      onCreated();
    } catch (err) {
      const mapped = mapApiErrors(err as ApiErrorBody);
      setFieldErrors(mapped.fieldErrors);
      setFormError(mapped.formError || networkOrApiMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card create-form" onSubmit={handleSubmit} noValidate>
      <h2>New ticket</h2>
      {formError && <div className="alert alert-error">{formError}</div>}
      <label>
        Title
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          aria-invalid={!!fieldErrors.title}
        />
        <FieldError message={fieldErrors.title} />
      </label>
      <label>
        Description
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          aria-invalid={!!fieldErrors.description}
        />
        <FieldError message={fieldErrors.description} />
      </label>
      <div className="form-row">
        <label>
          Priority
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.priority} />
        </label>
        <label>
          Assignee
          <select
            value={form.assignedTo}
            onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
          >
            <option value="">Unassigned</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.assignedTo} />
        </label>
      </div>
      <button className="btn btn-primary" type="submit" disabled={submitting}>
        {submitting ? 'Creating...' : 'Create ticket'}
      </button>
    </form>
  );
}
