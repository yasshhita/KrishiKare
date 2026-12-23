import { LogOut, Menu, ShoppingBasket, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useCart } from '../lib/cart.jsx';
import { useAction } from '../lib/useAction.js';
import Button from './Button.jsx';
import Logo from './Logo.jsx';

const ACCOUNT_LINK = {
  farmer: { to: '/farm', name: 'My farm' },
  buyer: { to: '/orders', name: 'My orders' },
  admin: { to: '/admin', name: 'Admin' },
};

export default function Header() {
  const { user, ready, logout } = useAuth();
  const { items } = useCart();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { run, busy } = useAction();
  useEffect(() => setOpen(false), [pathname]);

  const account = user && ACCOUNT_LINK[user.role];

  async function leave() {
    if (await run(logout, { success: 'You are logged out' })) navigate('/');
  }

  return (
    <header className="site-header">
      <div className="wrap">
        <Logo />
        <nav id="site-nav" className={open ? 'open' : ''} aria-label="Main">
          <NavLink to="/market">Market</NavLink>
          <NavLink to="/equipment">Equipment</NavLink>
          <NavLink to="/insurance">Insurance</NavLink>
          <span className="nav-gap" />
          {account && <NavLink to={account.to}>{account.name}</NavLink>}
          {user && (
            <button type="button" className="nav-button" onClick={leave} disabled={busy}>
              <LogOut size={18} aria-hidden="true" /> Log out
            </button>
          )}
          {ready && !user && (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Button to="/register" size="small">Create account</Button>
            </>
          )}
        </nav>
        {(!user || user.role === 'buyer') && (
          <NavLink to="/cart" className="cart-link" aria-label={`Cart, ${items.length} ${items.length === 1 ? 'product' : 'products'}`}>
            <ShoppingBasket size={24} aria-hidden="true" />
            {items.length > 0 && <span>{items.length}</span>}
          </NavLink>
        )}
        <button type="button" className="icon-button menu-button" aria-expanded={open} aria-controls="site-nav" aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>
    </header>
  );
}
