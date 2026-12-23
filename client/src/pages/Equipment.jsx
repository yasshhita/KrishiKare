import { useSearchParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';
import EquipmentCard from '../components/EquipmentCard.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Loading from '../components/Loading.jsx';
import PageHead from '../components/PageHead.jsx';
import { MACHINE_TYPES } from '../lib/options.js';
import { useFetch } from '../lib/useFetch.js';

export default function Equipment() {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') ?? '';
  const { data, error, previous, reload } = useFetch(`/equipment${type ? `?type=${type}` : ''}`);
  const items = (data ?? (error ? null : previous))?.items;

  return (
    <div className="wrap page">
      <PageHead title="Equipment for rent"><p>Pick your days and the owner confirms. A machine can never be booked twice for the same date.</p></PageHead>
      <div className="filters">
        <div className="chips" role="group" aria-label="Machine type">
          {[{ id: '', name: 'All' }, ...MACHINE_TYPES].map((t) => (
            <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setParams(t.id ? { type: t.id } : {})}>{t.name}</button>
          ))}
        </div>
      </div>
      <ErrorNote error={error} onRetry={reload} />
      {!items && !error && <Loading />}
      {items?.length === 0 && <EmptyState title="No machines of this type right now"><p>Try another type.</p></EmptyState>}
      <div className={`grid grid-wide ${data ? '' : 'stale'}`}>{items?.map((m) => <EquipmentCard key={m._id} machine={m} />)}</div>
    </div>
  );
}
