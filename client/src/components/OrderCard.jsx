import { date, quantity, rupees } from '../lib/format.js';
import StatusTag from './StatusTag.jsx';

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered'];

export default function OrderCard({ order, person, showAddress, children }) {
  const step = STEPS.indexOf(order.status);
  return (
    <article className="order">
      <header>
        <div>
          <h3>{person}</h3>
          <p className="muted">{date(order.createdAt)}, order {order._id.slice(-6).toUpperCase()}</p>
        </div>
        <StatusTag status={order.status} />
      </header>
      <ul>
        {order.items.map((item) => (
          <li key={item.product}>
            <img src={`/produce/${item.image}.png`} alt="" width="40" height="40" loading="lazy" />
            <span>{item.name}<br /><span className="muted">{quantity(item.quantity, item.unit)} at {rupees(item.price)}</span></span>
            <span>{rupees(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      {step >= 0 && <div className="order-steps" aria-hidden="true">{STEPS.map((s, i) => <span key={s} className={i <= step ? 'done' : ''} />)}</div>}
      {showAddress && <p className="muted">Deliver to: {order.address}</p>}
      <footer>
        <p>{order.payment === 'upi' ? 'UPI (simulated)' : 'Cash on delivery'} <strong>{rupees(order.total)}</strong></p>
        <div className="actions">{children}</div>
      </footer>
    </article>
  );
}
