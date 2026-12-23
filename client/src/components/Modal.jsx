import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';

// Uses the browser's own <dialog>, which handles focus and the Escape key.
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="modal-head">
        <h2>{title}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={22} /></button>
      </header>
      {children}
    </dialog>
  );
}
