import { Star } from 'lucide-react';

export default function Rating({ value, count }) {
  if (!count) return <span className="rating rating-none">No reviews yet</span>;
  return (
    <span className="rating">
      <Star size={16} aria-hidden="true" />
      <span className="visually-hidden">Rated</span> {value.toFixed(1)} <span className="muted">({count})</span>
    </span>
  );
}
