import { useEffect, useState } from 'react';
import Button from './Button.jsx';

// Asks for a second click before doing something that can't be undone.
export default function ConfirmButton({ children, confirm = 'Click again to confirm', onConfirm, ...rest }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return undefined;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);

  function click() {
    if (armed) onConfirm();
    setArmed(!armed);
  }
  return <Button {...rest} look={armed ? 'danger' : 'quiet'} onClick={click}>{armed ? confirm : children}</Button>;
}
