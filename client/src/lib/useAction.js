import { useState } from 'react';
import { useToast } from './toast.jsx';

// Runs something that changes data. Disables the button meanwhile and shows errors.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  async function run(action, { success, inline = false } = {}) {
    setBusy(true);
    setError(null);
    try {
      const result = await action();
      if (success) toast(success);
      return result ?? true;
    } catch (problem) {
      if (inline) setError(problem);
      else toast(problem.message, 'error');
      return null;
    } finally {
      setBusy(false);
    }
  }
  return { run, busy, error };
}
