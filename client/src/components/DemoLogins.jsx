import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { homeFor } from '../lib/options.js';
import { useAction } from '../lib/useAction.js';

const ACCOUNTS = [
  { role: 'farmer', title: 'Farmer', text: 'List produce, confirm orders, rent machines' },
  { role: 'buyer', title: 'Buyer', text: 'Fill a cart, check out, follow orders' },
  { role: 'admin', title: 'Admin', text: 'Approve policies and claims, manage users' },
];

export default function DemoLogins() {
  const { demoLogin } = useAuth();
  const navigate = useNavigate();
  const { run, busy } = useAction();

  async function enter(role) {
    const user = await run(() => demoLogin(role));
    if (user) navigate(homeFor(user));
  }

  return (
    <div className="demo-logins">
      {ACCOUNTS.map(({ role, title, text }) => (
        <button key={role} type="button" disabled={busy} onClick={() => enter(role)}>
          <strong>{title} <ArrowRight size={18} aria-hidden="true" /></strong>
          <span>{text}</span>
        </button>
      ))}
    </div>
  );
}
