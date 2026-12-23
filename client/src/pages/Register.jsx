import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Field from '../components/Field.jsx';
import { useAuth } from '../lib/auth.jsx';
import { homeFor } from '../lib/options.js';
import { useAction } from '../lib/useAction.js';

export default function Register() {
  const { user, register } = useAuth();
  const { state } = useLocation();
  const { run, busy, error } = useAction();
  const [form, setForm] = useState({ role: 'buyer', name: '', email: '', password: '', state: '', district: '' });
  const field = (name) => ({ value: form[name], error: error?.fields?.[name], required: true, onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  if (user) return <Navigate to={state?.from ?? homeFor(user)} replace />;
  const hasFieldError = Object.keys(error?.fields ?? {}).length > 0;
  return (
    <div className="wrap page auth-page auth-single">
      <form className="form" onSubmit={(e) => { e.preventDefault(); run(() => register(form), { inline: true }); }}>
        <h1>Create an account</h1>
        <fieldset className="role-choice">
          <legend>I want to</legend>
          {[['buyer', 'Buy produce'], ['farmer', 'Sell and rent as a farmer']].map(([role, text]) => (
            <label key={role}><input type="radio" name="role" checked={form.role === role} onChange={() => setForm({ ...form, role })} /> {text}</label>
          ))}
        </fieldset>
        <Field label="Name" autoComplete="name" {...field('name')} />
        <Field label="Email" type="email" autoComplete="email" {...field('email')} />
        <Field label="Password" type="password" autoComplete="new-password" minLength="8" hint="At least 8 characters. Use one you don’t use elsewhere." {...field('password')} />
        <div className="two">
          <Field label="District" {...field('district')} />
          <Field label="State" {...field('state')} />
        </div>
        {!hasFieldError && <ErrorNote error={error} />}
        <Button type="submit" busy={busy}>{busy ? 'Creating…' : 'Create account'}</Button>
        <p>Already have one? <Link to="/login" state={state}>Log in</Link></p>
      </form>
    </div>
  );
}
