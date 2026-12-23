import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import EquipmentDrawing from '../components/EquipmentDrawing.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Field from '../components/Field.jsx';
import Loading from '../components/Loading.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { dayRange, isoDay, rupees } from '../lib/format.js';
import { useAction } from '../lib/useAction.js';
import { useFetch } from '../lib/useFetch.js';

export default function EquipmentDetail() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(`/equipment/${id}`);
  if (error) return <div className="wrap page"><ErrorNote error={error} /><p><Link to="/equipment">Back to equipment</Link></p></div>;
  if (!data) return <Loading />;

  const machine = data.equipment;
  return (
    <div className="wrap page">
      <p className="crumb"><Link to="/equipment">Equipment</Link> / <Link to={`/equipment?type=${machine.type}`}>{machine.type}</Link></p>
      <div className="detail">
        <div className="drawing-large"><EquipmentDrawing type={machine.type} /></div>
        <div>
          <h1>{machine.name}</h1>
          <p>{machine.spec}</p>
          <p className="price price-large">{rupees(machine.pricePerDay)} <span>/ day</span></p>
          <p>{machine.description}</p>
          <dl className="facts">
            <div><dt>Owner</dt><dd>{machine.owner.name}</dd></div>
            <div><dt>Pick up from</dt><dd>{machine.owner.district}, {machine.owner.state}</dd></div>
            <div>
              <dt>Already booked</dt>
              <dd>{machine.bookings.length ? machine.bookings.map((b) => <span key={b.start} className="booked">{dayRange(b.start, b.end)}</span>) : 'Free on all days'}</dd>
            </div>
          </dl>
          <RentBox machine={machine} onClash={reload} />
        </div>
      </div>
    </div>
  );
}

function RentBox({ machine, onClash }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { run, busy, error } = useAction();
  const [start, setStart] = useState(isoDay(1));
  const [end, setEnd] = useState(isoDay(1));

  if (!user) return <Button to="/login" state={{ from: `/equipment/${machine._id}` }}>Log in as a farmer to rent</Button>;
  if (user.role !== 'farmer') return <p className="muted">Machines are rented by farmer accounts.</p>;
  if (user.id === machine.owner._id) return <p className="muted">This is your own machine. <Link to="/farm/machines">Manage it</Link></p>;

  const days = Math.round((new Date(end) - new Date(start)) / 86400000) + 1;
  const clash = machine.bookings.some((b) => b.start.slice(0, 10) <= end && b.end.slice(0, 10) >= start);

  async function request(event) {
    event.preventDefault();
    const done = await run(() => api('/rentals', { method: 'POST', body: { equipment: machine._id, start, end } }), { success: 'Request sent to the owner', inline: true });
    if (done) navigate('/farm/rentals');
    else onClash();
  }
  function changeStart(value) {
    setStart(value);
    if (end < value) setEnd(value);
  }

  return (
    <form className="form rent-box" onSubmit={request}>
      <div className="two">
        <Field label="From" type="date" required min={isoDay()} value={start} onChange={(e) => changeStart(e.target.value)} />
        <Field label="Until" type="date" required min={start} value={end} onChange={(e) => setEnd(e.target.value)} />
      </div>
      {clash && <p className="field-error" role="status">The machine is already booked on some of those days.</p>}
      {!clash && <ErrorNote error={error} />}
      <Button type="submit" busy={busy || clash || !(days > 0)}>{days > 0 ? `Request ${days} ${days === 1 ? 'day' : 'days'}, ${rupees(days * machine.pricePerDay)}` : 'Choose your days'}</Button>
    </form>
  );
}
