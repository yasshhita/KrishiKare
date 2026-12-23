import BarChart from '../../components/BarChart.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Loading from '../../components/Loading.jsx';
import PageHead from '../../components/PageHead.jsx';
import StatTile from '../../components/StatTile.jsx';
import { count, rupees } from '../../lib/format.js';
import { useFetch } from '../../lib/useFetch.js';

export default function AdminOverview() {
  const { data, error, reload } = useFetch('/admin/stats');
  if (error) return <ErrorNote error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return (
    <>
      <PageHead title="Overview" />
      <div className="stats">
        <StatTile label="Sales on the platform" value={rupees(data.revenue)} />
        <StatTile label="Policies to approve" value={count(data.pendingPolicies)} to="/admin/insurance" action="Review" />
        <StatTile label="Open claims" value={count(data.openClaims)} to="/admin/insurance" action="Review" />
        <StatTile label="Farmers and buyers" value={`${count(data.farmers)} + ${count(data.buyers)}`} to="/admin/users" action="See users" />
      </div>
      <div className="charts">
        <BarChart title="Sales by month" data={data.months} />
        <BarChart title="Best sellers" data={data.top} direction="rows" />
      </div>
    </>
  );
}
