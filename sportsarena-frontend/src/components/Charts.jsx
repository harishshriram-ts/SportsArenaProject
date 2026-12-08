// Small dependency-free SVG charts used on the admin dashboard.

export function DonutChart({ segments, centerLabel, centerValue }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" role="img" aria-label={`${centerLabel}: ${centerValue}`}>
        <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--line)" strokeWidth="16" />
        {total > 0 &&
          segments.map((seg) => {
            const length = (seg.value / total) * circumference;
            const el = (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="16"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 70 70)"
              />
            );
            offset += length;
            return el;
          })}
        <text x="70" y="68" textAnchor="middle" className="donut-value">{centerValue}</text>
        <text x="70" y="86" textAnchor="middle" className="donut-label">{centerLabel}</text>
      </svg>
      <ul className="legend">
        {segments.map((seg) => (
          <li key={seg.label}>
            <span className="legend-dot" style={{ background: seg.color }} />
            <span>{seg.label}</span>
            <strong>{seg.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarList({ items, format = (v) => v, emptyText = 'No data yet.' }) {
  const max = Math.max(...items.map((i) => i.value), 0);
  if (items.length === 0) return <p className="muted">{emptyText}</p>;
  return (
    <ul className="bar-list">
      {items.map((item) => (
        <li key={item.label}>
          <div className="bar-row">
            <span className="bar-label">{item.label}</span>
            <strong>{format(item.value)}</strong>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${max ? (item.value / max) * 100 : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ColumnChart({ items, emptyText = 'No data yet.' }) {
  const max = Math.max(...items.map((i) => i.value), 0);
  if (items.length === 0 || max === 0) return <p className="muted">{emptyText}</p>;
  return (
    <div className="columns" role="img" aria-label="Bookings per day">
      {items.map((item) => (
        <div key={item.label} className="column">
          <span className="column-value">{item.value}</span>
          <div className="column-bar" style={{ height: `${(item.value / max) * 100}%` }} />
          <span className="column-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
