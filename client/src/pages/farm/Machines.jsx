import { useState } from 'react';
import Button from '../../components/Button.jsx';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import EquipmentDrawing from '../../components/EquipmentDrawing.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Field from '../../components/Field.jsx';
import Loading from '../../components/Loading.jsx';
import Modal from '../../components/Modal.jsx';
import PageHead from '../../components/PageHead.jsx';
import { api } from '../../lib/api.js';
import { capital, rupees } from '../../lib/format.js';
import { MACHINE_TYPES } from '../../lib/options.js';
import { useAction } from '../../lib/useAction.js';
import { useFetch } from '../../lib/useFetch.js';

const BLANK = { name: '', type: 'tractor', spec: '', description: '', pricePerDay: '' };

export default function Machines() {
  const { data, error, previous, reload } = useFetch('/equipment/mine');
  const { run, busy } = useAction();
  const [editing, setEditing] = useState(null);
  const items = (data ?? previous)?.items;

  async function remove(id) {
    await run(() => api(`/equipment/${id}`, { method: 'DELETE' }), { success: 'Machine deleted' });
    reload();
  }
  return (
    <>
      <PageHead title="My machines"><Button onClick={() => setEditing(BLANK)}>Add machine</Button></PageHead>
      <ErrorNote error={error} onRetry={reload} />
      {!items && !error && <Loading />}
      {items?.length === 0 && <EmptyState title="You have no machines listed"><p>Rent one out on the days you don’t need it.</p></EmptyState>}
      <ul className="list">
        {items?.map((m) => (
          <li key={m._id}>
            <div className="list-drawing"><EquipmentDrawing type={m.type} /></div>
            <div>
              <h3>{m.name}</h3>
              <p className="muted">{rupees(m.pricePerDay)} / day{m.spec && `, ${m.spec}`}</p>
            </div>
            <div className="actions">
              <Button size="small" look="quiet" onClick={() => setEditing(m)}>Edit</Button>
              <ConfirmButton size="small" busy={busy} confirm="Yes, delete it" onConfirm={() => remove(m._id)}>Delete</ConfirmButton>
            </div>
          </li>
        ))}
      </ul>
      {editing && <MachineForm machine={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function MachineForm({ machine, onClose, onSaved }) {
  const isNew = !machine._id;
  const { run, busy, error } = useAction();
  const [form, setForm] = useState(() => Object.fromEntries(Object.keys(BLANK).map((key) => [key, machine[key]])));
  const field = (name) => ({ value: form[name], error: error?.fields?.[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function save(event) {
    event.preventDefault();
    const saved = await run(
      () => api(isNew ? '/equipment' : `/equipment/${machine._id}`, { method: isNew ? 'POST' : 'PUT', body: form }),
      { success: isNew ? 'Machine listed' : 'Changes saved', inline: true }
    );
    if (saved) onSaved();
  }
  return (
    <Modal title={isNew ? 'Add machine' : 'Edit machine'} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <Field label="Name" required maxLength="60" {...field('name')} />
        <div className="two">
          <Field as="select" label="Type" {...field('type')}>{MACHINE_TYPES.map((t) => <option key={t.id} value={t.id}>{capital(t.id)}</option>)}</Field>
          <Field label="Price per day (₹)" type="number" min="1" required {...field('pricePerDay')} />
        </div>
        <Field label="Short specification" maxLength="80" placeholder="45 HP, diesel" {...field('spec')} />
        <Field as="textarea" label="Description" rows="3" maxLength="600" {...field('description')} />
        <ErrorNote error={error} />
        <Button type="submit" busy={busy}>{isNew ? 'List machine' : 'Save changes'}</Button>
      </form>
    </Modal>
  );
}
