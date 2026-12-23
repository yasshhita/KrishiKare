import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ConfirmButton from '../components/ConfirmButton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Loading from '../components/Loading.jsx';
import OrderCard from '../components/OrderCard.jsx';
import PageHead from '../components/PageHead.jsx';
import { api } from '../lib/api.js';
import { useAction } from '../lib/useAction.js';
import { useFetch } from '../lib/useFetch.js';

export default function Orders() {
  const { data, error, previous, reload } = useFetch('/orders');
  const { run, busy } = useAction();
  const orders = (data ?? previous)?.orders;

  async function cancel(id) {
    await run(() => api(`/orders/${id}/status`, { method: 'PATCH', body: { status: 'cancelled' } }), { success: 'Order cancelled' });
    reload();
  }
  return (
    <div className="wrap page narrow">
      <PageHead title="My orders" />
      <ErrorNote error={error} onRetry={reload} />
      {!orders && !error && <Loading />}
      {orders?.length === 0 && <EmptyState title="You have not ordered anything yet"><Button to="/market">Browse the market</Button></EmptyState>}
      {orders?.map((order) => (
        <OrderCard key={order._id} order={order} person={order.farmerName}>
          {order.status === 'placed' && <ConfirmButton size="small" busy={busy} confirm="Yes, cancel it" onConfirm={() => cancel(order._id)}>Cancel order</ConfirmButton>}
          {order.status === 'delivered' && <Link to={`/market/${order.items[0].product}`}>Write a review</Link>}
        </OrderCard>
      ))}
    </div>
  );
}
