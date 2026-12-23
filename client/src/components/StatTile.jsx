import { Link } from 'react-router-dom';

export default function StatTile({ label, value, to, action }) {
  return (
    <div className="stat">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {to && <Link to={to}>{action}</Link>}
    </div>
  );
}
