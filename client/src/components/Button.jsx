import { Link } from 'react-router-dom';

// One button for the whole site. Give it "to" and it becomes a link.
export default function Button({ to, look = 'primary', size, busy, className = '', children, ...rest }) {
  const classes = `button button-${look} ${size ? `button-${size}` : ''} ${className}`;
  if (to) return <Link to={to} className={classes} {...rest}>{children}</Link>;
  return (
    <button type="button" className={classes} disabled={busy} {...rest}>
      {children}
    </button>
  );
}
