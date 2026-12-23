import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Field from '../components/Field.jsx';
import Loading from '../components/Loading.jsx';
import ProductImage from '../components/ProductImage.jsx';
import QuantityPicker from '../components/QuantityPicker.jsx';
import Rating from '../components/Rating.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useCart } from '../lib/cart.jsx';
import { date, quantity, rupees } from '../lib/format.js';
import { useToast } from '../lib/toast.jsx';
import { useAction } from '../lib/useAction.js';
import { useFetch } from '../lib/useFetch.js';

export default function ProductDetail() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(`/products/${id}`);
  const { user } = useAuth();

  if (error) return <div className="wrap page"><ErrorNote error={error} /><p><Link to="/market">Back to the market</Link></p></div>;
  if (!data) return <Loading />;

  const { product, reviews } = data;
  return (
    <div className="wrap page">
      <p className="crumb"><Link to="/market">Market</Link> / <Link to={`/market?category=${product.category}`}>{product.category}</Link></p>
      <div className="detail">
        <ProductImage image={product.image} category={product.category} className="produce-large" />
        <div>
          <h1>{product.name}</h1>
          <Rating value={product.ratingAvg} count={product.ratingCount} />
          <p className="price price-large">{rupees(product.price)} <span>/ {product.unit}</span></p>
          <p>{product.description}</p>
          <dl className="facts">
            <div><dt>Farmer</dt><dd>{product.farmer.name}</dd></div>
            <div><dt>Grown in</dt><dd>{product.farmer.district}, {product.farmer.state}</dd></div>
            <div><dt>In stock</dt><dd>{quantity(product.stock, product.unit)}</dd></div>
            <div><dt>Smallest order</dt><dd>{quantity(product.minOrder, product.unit)}</dd></div>
            <div><dt>Growing method</dt><dd>{product.organic ? 'Organic' : 'Conventional'}</dd></div>
          </dl>
          {(!user || user.role === 'buyer') && <BuyBox key={product._id} product={product} />}
        </div>
      </div>

      <section className="reviews">
        <h2>Reviews</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet. Buyers can write one after delivery.</p>}
        <ul>
          {reviews.map((r) => (
            <li key={r._id}>
              <p><strong>{r.buyerName}</strong> <span className="muted">gave {r.rating} out of 5, {date(r.createdAt)}</span></p>
              {r.comment && <p>{r.comment}</p>}
            </li>
          ))}
        </ul>
        {user?.role === 'buyer' && <ReviewForm id={id} onSaved={reload} />}
      </section>
    </div>
  );
}

function BuyBox({ product }) {
  const cart = useCart();
  const toast = useToast();
  const [amount, setAmount] = useState(product.minOrder);
  if (product.stock < product.minOrder) return <p><strong>Sold out for now.</strong></p>;

  function add() {
    cart.add(product._id, amount);
    toast(`${quantity(amount, product.unit)} of ${product.name} added to your cart`);
  }
  return (
    <div className="buy-box">
      <QuantityPicker value={amount} min={product.minOrder} max={product.stock} unit={product.unit} onChange={setAmount} />
      <Button onClick={add}>Add to cart, {rupees(amount * product.price)}</Button>
    </div>
  );
}

function ReviewForm({ id, onSaved }) {
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const { run, busy, error } = useAction();

  async function save(event) {
    event.preventDefault();
    const saved = await run(() => api(`/products/${id}/reviews`, { method: 'POST', body: { rating, comment } }), { success: 'Review saved', inline: true });
    if (saved) {
      setComment('');
      onSaved();
    }
  }
  return (
    <form className="form review-form" onSubmit={save}>
      <h3>Received this? Write a review</h3>
      <Field as="select" label="Rating" value={rating} onChange={(e) => setRating(e.target.value)}>
        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
      </Field>
      <Field as="textarea" label="Comment (optional)" rows="3" maxLength="400" value={comment} onChange={(e) => setComment(e.target.value)} />
      <ErrorNote error={error} />
      <Button type="submit" busy={busy}>Save review</Button>
    </form>
  );
}
