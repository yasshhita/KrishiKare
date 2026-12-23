import Button from '../../components/Button.jsx';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Loading from '../../components/Loading.jsx';
import PageHead from '../../components/PageHead.jsx';
import StatusTag from '../../components/StatusTag.jsx';
import { api } from '../../lib/api.js';
import { dayRange, rupees } from '../../lib/format.js';
import { useAction } from '../../lib/useAction.js';
import { useFetch } from '../../lib/useFetch.js';

export default function Rentals() {
  const { data, error, previous, reload } = useFetch('/rentals');
  const { run, busy } = useAction();
  const rentals = data ?? previous;

  async function move(id, status) {
    await run(() => api(`/rentals/${id}/status`, { method: 'PATCH', body: { status } }), { success: `Rental ${status}` });
    reload();
  }
  if (error) return <ErrorNote error={error} onRetry={reload} />;
  if (!rentals) return <Loading />;
  return (
    <>
      <PageHead title="Rentals"><Button to="/equipment">Find a machine</Button></PageHead>
      <h2>Requests for my machines</h2>
      {rentals.lending.length === 0 && <p className="muted">Nobody has asked for your machines yet.</p>}
      <ul className="list">
        {rentals.lending.map((r) => (
          <Row key={r._id} rental={r} person={r.renterName}>
            {r.status === 'requested' && (
              <>
                <Button size="small" look="quiet" busy={busy} onClick={() => move(r._id, 'declined')}>Decline</Button>
                <Button size="small" busy={busy} onClick={() => move(r._id, 'approved')}>Approve</Button>
              </>
            )}
            {r.status === 'approved' && <Button size="small" busy={busy} onClick={() => move(r._id, 'returned')}>Mark as returned</Button>}
          </Row>
        ))}
      </ul>
      <h2>Machines I am renting</h2>
      {rentals.renting.length === 0 && <p className="muted">You have not rented a machine yet.</p>}
      <ul className="list">
        {rentals.renting.map((r) => (
          <Row key={r._id} rental={r} person={`from ${r.ownerName}`}>
            {['requested', 'approved'].includes(r.status) && <ConfirmButton size="small" busy={busy} confirm="Yes, cancel it" onConfirm={() => move(r._id, 'cancelled')}>Cancel</ConfirmButton>}
          </Row>
        ))}
      </ul>
    </>
  );
}

function Row({ rental, person, children }) {
  return (
    <li>
      <div>
        <h3>{rental.equipmentName}</h3>
        <p className="muted">{person}, {dayRange(rental.start, rental.end)}, {rupees(rental.total)}</p>
      </div>
      <StatusTag status={rental.status} />
      <div className="actions">{children}</div>
    </li>
  );
}
