import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

// Loads data when a page opens: const { data, error, reload } = useFetch('/orders')
// While loading, both data and error are null.
export function useFetch(path) {
  const [result, setResult] = useState({ path: null, data: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true; // ignore a slow answer if the page has moved on
    api(path)
      .then((data) => current && setResult({ path, data, error: null }))
      .catch((error) => current && setResult({ path, data: null, error }));
    return () => {
      current = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const fresh = result.path === path;
  return { data: fresh ? result.data : null, error: fresh ? result.error : null, previous: result.data, reload };
}
