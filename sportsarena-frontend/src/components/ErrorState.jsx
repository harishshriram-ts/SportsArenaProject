import { AlertTriangle, RefreshCw } from 'lucide-react';
import { getErrorMessage } from '../utils/errors';

export default function ErrorState({ error, message, onRetry, title = 'We could not load this' }) {
  return (
    <div className="error-state" role="alert">
      <AlertTriangle size={22} />
      <div>
        <h3>{title}</h3>
        <p>{message || getErrorMessage(error)}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </div>
  );
}

export function InlineError({ children }) {
  if (!children) return null;
  return (
    <div className="inline-error" role="alert">
      <AlertTriangle size={16} />
      <span>{children}</span>
    </div>
  );
}
