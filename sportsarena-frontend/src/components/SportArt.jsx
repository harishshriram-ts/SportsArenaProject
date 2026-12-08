import { useState } from 'react';
import { sportKey } from '../utils/sports';

/**
 * Line-art court/pitch drawings used whenever an arena has no imageUrl
 * (or its image fails to load). Drawn in currentColor on a turf background.
 */
function Markings({ type }) {
  switch (type) {
    case 'football':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="30" y="30" width="340" height="200" rx="2" />
          <line x1="200" y1="30" x2="200" y2="230" />
          <circle cx="200" cy="130" r="34" />
          <rect x="30" y="78" width="58" height="104" />
          <rect x="312" y="78" width="58" height="104" />
          <rect x="30" y="104" width="24" height="52" />
          <rect x="346" y="104" width="24" height="52" />
        </g>
      );
    case 'cricket':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <ellipse cx="200" cy="130" rx="168" ry="104" />
          <ellipse cx="200" cy="130" rx="110" ry="66" strokeDasharray="5 6" />
          <rect x="176" y="86" width="48" height="88" rx="2" />
          <line x1="176" y1="100" x2="224" y2="100" />
          <line x1="176" y1="160" x2="224" y2="160" />
          <line x1="192" y1="86" x2="192" y2="94" />
          <line x1="200" y1="86" x2="200" y2="94" />
          <line x1="208" y1="86" x2="208" y2="94" />
        </g>
      );
    case 'badminton':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="60" y="32" width="280" height="196" />
          <rect x="60" y="50" width="280" height="160" />
          <line x1="200" y1="32" x2="200" y2="228" strokeWidth="3.5" />
          <line x1="130" y1="50" x2="130" y2="210" />
          <line x1="270" y1="50" x2="270" y2="210" />
          <line x1="60" y1="130" x2="130" y2="130" />
          <line x1="270" y1="130" x2="340" y2="130" />
        </g>
      );
    case 'basketball':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="30" y="30" width="340" height="200" rx="2" />
          <line x1="200" y1="30" x2="200" y2="230" />
          <circle cx="200" cy="130" r="30" />
          <rect x="30" y="92" width="86" height="76" />
          <rect x="284" y="92" width="86" height="76" />
          <path d="M116 92a38 38 0 0 1 0 76" />
          <path d="M284 92a38 38 0 0 0 0 76" />
        </g>
      );
    case 'tennis':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="50" y="30" width="300" height="200" />
          <line x1="50" y1="56" x2="350" y2="56" />
          <line x1="50" y1="204" x2="350" y2="204" />
          <line x1="200" y1="30" x2="200" y2="230" strokeWidth="3.5" />
          <line x1="120" y1="56" x2="120" y2="204" />
          <line x1="280" y1="56" x2="280" y2="204" />
          <line x1="120" y1="130" x2="280" y2="130" />
        </g>
      );
    case 'tabletennis':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="70" y="52" width="260" height="156" rx="3" />
          <line x1="200" y1="40" x2="200" y2="220" strokeWidth="3.5" />
          <line x1="70" y1="130" x2="330" y2="130" />
          <circle cx="262" cy="94" r="7" />
        </g>
      );
    case 'volleyball':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="60" y="40" width="280" height="180" />
          <line x1="200" y1="28" x2="200" y2="232" strokeWidth="3.5" />
          <line x1="140" y1="40" x2="140" y2="220" />
          <line x1="260" y1="40" x2="260" y2="220" />
        </g>
      );
    case 'swimming':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="30" y="40" width="340" height="180" rx="4" />
          {[84, 128, 172].map((y) => (
            <line key={y} x1="30" y1={y} x2="370" y2={y} strokeDasharray="10 8" />
          ))}
          <path d="M60 62q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0" />
        </g>
      );
    default:
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="200" cy="130" r="92" />
          <circle cx="200" cy="130" r="56" />
          <circle cx="200" cy="130" r="20" />
          <line x1="30" y1="130" x2="370" y2="130" />
        </g>
      );
  }
}

export default function SportArt({ sportType, className = '' }) {
  const type = sportKey(sportType);
  return (
    <svg className={`sport-art ${className}`} viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${sportType || 'Sport'} facility illustration`}>
      <rect width="400" height="260" fill="var(--turf)" />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={i * 50} y="0" width="25" height="260" fill="rgba(16,185,129,0.045)" />
      ))}
      <g style={{ color: 'rgba(52, 211, 153, 0.55)' }}>
        <Markings type={type} />
      </g>
    </svg>
  );
}

/** Shows the arena photo when imageUrl is set and loads, otherwise the line-art drawing. */
export function ArenaImage({ src, sportType, alt, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const useImage = Boolean(src) && failedSrc !== src;
  return (
    <div className={`arena-media ${className}`}>
      {useImage ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />
      ) : (
        <SportArt sportType={sportType} />
      )}
    </div>
  );
}
