import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <Logo />
          <p>A portfolio project. The people, prices and policies are samples, and no real payments or deliveries take place.</p>
        </div>
        <nav aria-label="Footer">
          <Link to="/market">Market</Link>
          <Link to="/equipment">Equipment</Link>
          <Link to="/insurance">Insurance</Link>
          <Link to="/login">Demo accounts</Link>
        </nav>
      </div>
    </footer>
  );
}
