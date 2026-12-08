const TONES = {
  PENDING: 'amber',
  CONFIRMED: 'green',
  APPROVED: 'green',
  UPCOMING: 'green',
  CANCELLED: 'red',
  REJECTED: 'red',
  ADMIN: 'green',
  USER: 'muted',
};

const LABELS = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  APPROVED: 'Approved',
  UPCOMING: 'Upcoming',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
  ADMIN: 'Admin',
  USER: 'Customer',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const tone = TONES[key] || 'muted';
  const label = LABELS[key] || (status ? String(status) : 'Unknown');
  return (
    <span className={`badge badge-${tone}`}>
      <span className="badge-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
