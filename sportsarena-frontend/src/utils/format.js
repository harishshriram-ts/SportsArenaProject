const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const formatMoney = (value) => inr.format(Number(value) || 0);

// 'HH:mm' (24h) -> '6:00 am'
export function formatTime(t) {
  if (!t) return '';
  const [h, m] = String(t).split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m || 0).padStart(2, '0')} ${suffix}`;
}

export const formatTimeRange = (start, end) => `${formatTime(start)} to ${formatTime(end)}`;

// Local-date helpers (avoid toISOString, which shifts the day for some timezones).
export function toISODate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso) {
  if (!iso) return null;
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(iso, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const d = parseISODate(iso);
  return d ? d.toLocaleDateString('en-IN', options) : '';
}

export function formatDateTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || '?'
  );
}


export const todayISO = () => toISODate(new Date());

// 'HH:mm' -> 'HH:mm:ss' (leaves values that already have seconds alone)
export const withSeconds = (t) => (t && String(t).length === 5 ? `${t}:00` : t);

export const timeToMinutes = (t) => {
  const [h, m] = String(t).split(':').map(Number);
  return h * 60 + (m || 0);
};

export function formatShortDate(iso) {
  return formatDate(iso, { day: 'numeric', month: 'short' });
}

export const pluralize = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;
