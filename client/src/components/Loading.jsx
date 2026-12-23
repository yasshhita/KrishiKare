export default function Loading({ label = 'Loading' }) {
  return (
    <div className="loading" role="status">
      <span className="loading-bar" aria-hidden="true" />
      {label}…
    </div>
  );
}
