import { CircleAlert, CircleCheck } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((message, kind = 'success') => setToast({ message, kind, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const Icon = toast?.kind === 'error' ? CircleAlert : CircleCheck;
  return (
    <ToastContext value={show}>
      {children}
      <div className="toast-area" role="status">
        {toast && (
          <p key={toast.id} className={`toast toast-${toast.kind}`}>
            <Icon size={20} aria-hidden="true" /> {toast.message}
          </p>
        )}
      </div>
    </ToastContext>
  );
}
