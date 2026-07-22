function slug(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '-');
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge status-${slug(status)}`}>{status}</span>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  return <span className={`badge priority-${slug(priority)}`}>{priority}</span>;
}
