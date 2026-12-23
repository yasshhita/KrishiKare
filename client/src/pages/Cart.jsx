import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Field from '../components/Field.jsx';
import Loading from '../components/Loading.jsx';
import PageHead from '../components/PageHead.jsx';
import ProductImage from '../components/ProductImage.jsx';
import QuantityPicker from '../components/QuantityPicker.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useCart } from '../lib/cart.jsx';
import { rupees } from '../lib/format.js';
import { useAction } from '../lib/useAction.js';

export default function Cart() {
  const cart = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { run, busy, error } = useAction();
  const [products, setProducts] = useState({}); // product id -> latest details, or null if it is gone
  const [loadError, setLoadError] = useState(null);
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('cod');

  // Load the current price and stock of everything in the cart.
  const missing = cart.items.map((i) => i.product).filter((id) => products[id] === undefined).join();
  useEffect(() => {
    if (!missing) return;
    Promise.all(
      missing.split(',').map((id) =>
        api(`/products/${id}`)
          .then((data) => [id, data.product])
          .catch((problem) => {
            if (problem.status === 404) return [id, null];
            throw problem;
          })
      )
    )
      .then((entries) => setProducts((old) => ({ ...old, ...Object.fromEntries(entries) })))
      .catch(setLoadError);
  }, [missing]);

  if (cart.items.length === 0) {
    return (
      <div className="wrap page">
        <PageHead title="Your cart" />
        <EmptyState title="Your cart is empty"><Button to="/market">Browse the market</Button></EmptyState>
      </div>
    );
  }
  if (loadError) return <div className="wrap page"><ErrorNote error={loadError} onRetry={() => window.location.reload()} /></div>;
  if (missing) return <Loading />;

  const lines = cart.items.map((item) => ({ ...item, details: products[item.product] }));
  const isProblem = ({ details, quantity }) => !details || quantity > details.stock || quantity < details.minOrder;
  const farmers = new Set(lines.map((l) => l.details?.farmer._id).filter(Boolean)).size;
  const total = lines.reduce((sum, l) => sum + (l.details?.price ?? 0) * l.quantity, 0);

  async function placeOrder(event) {
    event.preventDefault();
    const done = await run(() => api('/orders', { method: 'POST', body: { items: cart.items, address, payment } }), { success: 'Order placed', inline: true });
    if (done) {
      cart.clear();
      navigate('/orders');
    } else {
      setProducts({}); // prices or stock may have changed, so load them again
    }
  }

  return (
    <div className="wrap page">
      <PageHead title="Your cart" />
      <div className="cart-layout">
        <ul className="cart-lines">
          {lines.map((line) => (
            <li key={line.product}>
              {line.details ? (
                <>
                  <ProductImage image={line.details.image} category={line.details.category} />
                  <div>
                    <h2><Link to={`/market/${line.product}`}>{line.details.name}</Link></h2>
                    <p className="muted">{line.details.farmer.name}, {rupees(line.details.price)} / {line.details.unit}</p>
                    {line.details.stock < line.details.minOrder ? (
                      <p className="field-error">Sold out. Remove it to continue.</p>
                    ) : (
                      <>
                        <QuantityPicker value={line.quantity} min={line.details.minOrder} max={line.details.stock} unit={line.details.unit} onChange={(n) => cart.setQuantity(line.product, n)} />
                        {line.quantity > line.details.stock && <p className="field-error">Only {line.details.stock} {line.details.unit} left.</p>}
                      </>
                    )}
                  </div>
                  <strong>{rupees(line.details.price * line.quantity)}</strong>
                </>
              ) : (
                <p className="cart-gone">This product is no longer listed.</p>
              )}
              <button type="button" className="icon-button" onClick={() => cart.remove(line.product)} aria-label={`Remove ${line.details?.name ?? 'product'}`}><Trash2 size={20} /></button>
            </li>
          ))}
        </ul>

        <form className="form checkout" onSubmit={placeOrder}>
          <h2>Checkout</h2>
          <p className="checkout-total"><span>Total</span> <strong>{rupees(total)}</strong></p>
          {farmers > 1 && <p className="muted">Your cart has produce from {farmers} farmers, so you will get {farmers} separate orders.</p>}
          {user?.role === 'buyer' ? (
            <>
              <Field as="textarea" label="Delivery address" rows="3" required minLength="10" maxLength="300" value={address} onChange={(e) => setAddress(e.target.value)} hint="This is a demo, so please use a made-up address." error={error?.fields?.address} />
              <fieldset>
                <legend>Payment</legend>
                <label className="check"><input type="radio" name="payment" checked={payment === 'cod'} onChange={() => setPayment('cod')} /> Cash on delivery</label>
                <label className="check"><input type="radio" name="payment" checked={payment === 'upi'} onChange={() => setPayment('upi')} /> UPI (simulated)</label>
              </fieldset>
              {!error?.fields?.address && <ErrorNote error={error} />}
              <Button type="submit" busy={busy || lines.some(isProblem)}>{busy ? 'Placing order…' : 'Place order'}</Button>
            </>
          ) : user ? (
            <p>Only buyer accounts can place orders. Log in as a buyer to continue.</p>
          ) : (
            <Button to="/login" state={{ from: '/cart' }}>Log in to check out</Button>
          )}
        </form>
      </div>
    </div>
  );
}
