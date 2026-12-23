import Button from '../../components/Button.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Loading from '../../components/Loading.jsx';
import PageHead from '../../components/PageHead.jsx';
import ProductImage from '../../components/ProductImage.jsx';
import StatusTag from '../../components/StatusTag.jsx';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/format.js';
import { useAction } from '../../lib/useAction.js';
import { useFetch } from '../../lib/useFetch.js';

export default function AdminProducts() {
  const { data, error, previous, reload } = useFetch('/admin/products');
  const { run, busy } = useAction();
  const items = (data ?? previous)?.items;

  async function setActive(id, active) {
    await run(() => api(`/admin/products/${id}`, { method: 'PATCH', body: { active } }), { success: active ? 'Listing is visible again' : 'Listing hidden' });
    reload();
  }
  if (error) return <ErrorNote error={error} onRetry={reload} />;
  if (!items) return <Loading />;
  return (
    <>
      <PageHead title="Listings"><p>Hidden listings disappear from the market until you show them again.</p></PageHead>
      <ul className="list">
        {items.map((p) => (
          <li key={p._id}>
            <ProductImage image={p.image} category={p.category} />
            <div><h3>{p.name}</h3><p className="muted">{p.farmer.name}, {rupees(p.price)} / {p.unit}</p></div>
            <StatusTag status={p.active ? 'listed' : 'hidden'} />
            <div className="actions"><Button size="small" look="quiet" busy={busy} onClick={() => setActive(p._id, !p.active)}>{p.active ? 'Hide' : 'Show again'}</Button></div>
          </li>
        ))}
      </ul>
    </>
  );
}
