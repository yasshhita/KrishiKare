import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import Button from '../components/Button.jsx';
import DemoLogins from '../components/DemoLogins.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Field from '../components/Field.jsx';
import { useAuth } from '../lib/auth.jsx';
import { homeFor } from '../lib/options.js';
import { useAction } from '../lib/useAction.js';

export default function Login() {
  const { user, login } = useAuth();
  const { state } = useLocation();
  const { run, busy, error } = useAction();
  const [form, setForm] = useState({ email: '', password: '' });
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  if (user) return <Navigate to={state?.from ?? homeFor(user)} replace />;
  return (
    <div className="wrap page auth-page">
      <form className="form" onSubmit={(e) => { e.preventDefault(); run(() => login(form), { inline: true }); }}>
        <h1>Log in</h1>
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        <Field label="Password" type="password" autoComplete="current-password" required value={form.password} onChange={set('password')} />
        <ErrorNote error={error} />
        <Button type="submit" busy={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
        <p>New here? <Link to="/register" state={state}>Create an account</Link></p>
      </form>
      <aside>
        <h2>Just looking?</h2>
        <p>Open a sample account. No password needed.</p>
        <DemoLogins />
      </aside>
    </div>
  );
}
