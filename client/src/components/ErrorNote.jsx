import { CircleAlert } from 'lucide-react';

export default function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="error-note" role="alert">
      <CircleAlert size={20} aria-hidden="true" />
      <span>{error.message}</span>
      {onRetry && <button type="button" className="link" onClick={onRetry}>Try again</button>}
    </div>
  );
}
