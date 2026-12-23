import Button from '../../components/Button.jsx';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Loading from '../../components/Loading.jsx';
import OrderCard from '../../components/OrderCard.jsx';
import PageHead from '../../components/PageHead.jsx';
import { api } from '../../lib/api.js';
import { useAction } from '../../lib/useAction.js';
import { useFetch } from '../../lib/useFetch.js';

const NEXT = {
  placed: { status: 'confirmed', text: 'Confirm order' },
  confirmed: { status: 'shipped', text: 'Mark as shipped' },
  shipped: { status: 'delivered', text: 'Mark as delivered' },
};

export default function Sales() {
  const { data, error, previous, reload } = useFetch('/orders');
  const { run, busy } = useAction();
  const orders = (data ?? previous)?.orders;

  async function move(id, status) {
    await run(() => api(`/orders/${id}/status`, { method: 'PATCH', body: { status } }), { success: `Order ${status}` });
    reload();
  }
  return (
    <>
      <PageHead title="Orders" />
      <ErrorNote error={error} onRetry={reload} />
      {!orders && !error && <Loading />}
      {orders?.length === 0 && <EmptyState title="No orders yet"><p>Orders for your produce will appear here.</p></EmptyState>}
      {orders?.map((order) => {
        const next = NEXT[order.status];
        return (
          <OrderCard key={order._id} order={order} person={order.buyerName} showAddress>
            {['placed', 'confirmed'].includes(order.status) && <ConfirmButton size="small" busy={busy} confirm="Yes, cancel it" onConfirm={() => move(order._id, 'cancelled')}>Cancel</ConfirmButton>}
            {next && <Button size="small" busy={busy} onClick={() => move(order._id, next.status)}>{next.text}</Button>}
          </OrderCard>
        );
      })}
    </>
  );
}
