import { Link } from 'react-router-dom';

export function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--em)" />
      <rect x="11" y="15" width="42" height="34" rx="3" fill="none" stroke="#04110B" strokeWidth="4" />
      <line x1="32" y1="15" x2="32" y2="49" stroke="#04110B" strokeWidth="4" />
      <circle cx="32" cy="32" r="6.5" fill="none" stroke="#04110B" strokeWidth="4" />
    </svg>
  );
}

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label="SportsArena home">
      <LogoMark />
      <span className="logo-word">SportsArena</span>
    </Link>
  );
}
