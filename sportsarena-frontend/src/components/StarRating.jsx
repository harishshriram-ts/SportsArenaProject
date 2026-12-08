import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, size = 18, label = 'Rating' }) {
  const rounded = Math.round(value);
  if (!onChange) {
    return (
      <span className="stars" role="img" aria-label={`${label}: ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={size} className={n <= rounded ? 'star star-on' : 'star'} />
        ))}
      </span>
    );
  }
  return (
    <div className="stars stars-input" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className="star-btn"
          onClick={() => onChange(n)}
        >
          <Star size={size + 6} className={n <= value ? 'star star-on' : 'star'} />
        </button>
      ))}
    </div>
  );
}
