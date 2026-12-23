import { useState } from 'react';
import Button from '../../components/Button.jsx';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Field from '../../components/Field.jsx';
import Loading from '../../components/Loading.jsx';
import Modal from '../../components/Modal.jsx';
import PageHead from '../../components/PageHead.jsx';
import ProductImage from '../../components/ProductImage.jsx';
import StatusTag from '../../components/StatusTag.jsx';
import { api } from '../../lib/api.js';
import { capital, quantity, rupees } from '../../lib/format.js';
import { CATEGORIES, PICTURES } from '../../lib/options.js';
import { useAction } from '../../lib/useAction.js';
import { useFetch } from '../../lib/useFetch.js';

const BLANK = { name: '', description: '', category: 'vegetables', image: 'tomato', price: '', unit: 'kg', stock: '', minOrder: '1', organic: false };

export default function Produce() {
  const { data, error, previous, reload } = useFetch('/products/mine');
  const { run, busy } = useAction();
  const [editing, setEditing] = useState(null);
  const items = (data ?? previous)?.items;

  async function remove(id) {
    await run(() => api(`/products/${id}`, { method: 'DELETE' }), { success: 'Product deleted' });
    reload();
  }
  return (
    <>
      <PageHead title="My produce"><Button onClick={() => setEditing(BLANK)}>Add produce</Button></PageHead>
      <ErrorNote error={error} onRetry={reload} />
      {!items && !error && <Loading />}
      {items?.length === 0 && <EmptyState title="You have nothing listed yet"><p>Add your first product and buyers can order it straight away.</p></EmptyState>}
      <ul className="list">
        {items?.map((p) => (
          <li key={p._id}>
            <ProductImage image={p.image} category={p.category} />
            <div>
              <h3>{p.name}</h3>
              <p className="muted">{rupees(p.price)} / {p.unit}, {quantity(p.stock, p.unit)} in stock</p>
            </div>
            {!p.active && <StatusTag status="hidden" label="Hidden by admin" />}
            <div className="actions">
              <Button size="small" look="quiet" onClick={() => setEditing(p)}>Edit</Button>
              <ConfirmButton size="small" busy={busy} confirm="Yes, delete it" onConfirm={() => remove(p._id)}>Delete</ConfirmButton>
            </div>
          </li>
        ))}
      </ul>
      {editing && <ProduceForm product={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function ProduceForm({ product, onClose, onSaved }) {
  const isNew = !product._id;
  const { run, busy, error } = useAction();
  const [form, setForm] = useState(() => Object.fromEntries(Object.keys(BLANK).map((key) => [key, product[key]])));
  const field = (name) => ({ value: form[name], error: error?.fields?.[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function save(event) {
    event.preventDefault();
    const saved = await run(
      () => api(isNew ? '/products' : `/products/${product._id}`, { method: isNew ? 'POST' : 'PUT', body: form }),
      { success: isNew ? 'Product listed' : 'Changes saved', inline: true }
    );
    if (saved) onSaved();
  }
  return (
    <Modal title={isNew ? 'Add produce' : 'Edit produce'} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <Field label="Name" required maxLength="60" {...field('name')} />
        <div className="two">
          <Field as="select" label="Category" {...field('category')}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Field>
          <Field as="select" label="Sold by" {...field('unit')}>{['kg', 'dozen', 'litre', 'piece'].map((u) => <option key={u}>{u}</option>)}</Field>
        </div>
        <fieldset className="pictures">
          <legend>Picture</legend>
          {PICTURES.map((name) => (
            <label key={name}>
              <input type="radio" name="picture" checked={form.image === name} onChange={() => setForm({ ...form, image: name })} />
              <img src={`/produce/${name}.png`} alt={capital(name)} width="44" height="44" />
            </label>
          ))}
        </fieldset>
        <div className="three">
          <Field label={`Price per ${form.unit} (₹)`} type="number" min="1" required {...field('price')} />
          <Field label="Stock" type="number" min="0" required {...field('stock')} />
          <Field label="Smallest order" type="number" min="1" required {...field('minOrder')} />
        </div>
        <Field as="textarea" label="Description" rows="3" maxLength="600" {...field('description')} />
        <label className="check"><input type="checkbox" checked={form.organic} onChange={(e) => setForm({ ...form, organic: e.target.checked })} /> Grown organically</label>
        <ErrorNote error={error} />
        <Button type="submit" busy={busy}>{isNew ? 'List product' : 'Save changes'}</Button>
      </form>
    </Modal>
  );
}
