import BarChart from '../../components/BarChart.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Loading from '../../components/Loading.jsx';
import PageHead from '../../components/PageHead.jsx';
import StatTile from '../../components/StatTile.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { count, rupees } from '../../lib/format.js';
import { useFetch } from '../../lib/useFetch.js';

export default function Overview() {
  const { user } = useAuth();
  const { data, error, reload } = useFetch('/dashboard');
  if (error) return <ErrorNote error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return (
    <>
      <PageHead title={`Namaste, ${user.name.split(' ')[0]}`} />
      <div className="stats">
        <StatTile label="Total sales" value={rupees(data.revenue)} />
        <StatTile label="New orders" value={count(data.newOrders)} to="/farm/orders" action="Confirm them" />
        <StatTile label="Rental requests" value={count(data.rentalRequests)} to="/farm/rentals" action="Answer them" />
        <StatTile label="Products listed" value={count(data.listings)} to="/farm/produce" action="Manage" />
      </div>
      <div className="charts">
        <BarChart title="Sales by month" data={data.months} />
        <BarChart title="Best sellers" data={data.top} direction="rows" />
      </div>
    </>
  );
}
