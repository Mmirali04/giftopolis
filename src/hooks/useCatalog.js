import { useCallback, useEffect, useRef, useState } from 'react';
import { createSync } from '../lib/sync.js';

// { catalog, mode, status, update }. Пока список загружается, catalog равен null
export function useCatalog() {
  const [state, setState] = useState({ catalog: null, mode: null, status: 'ok' });
  const sync = useRef(null);

  useEffect(() => {
    sync.current = createSync(setState);
    return () => sync.current.stop();
  }, []);

  const update = useCallback((change) => sync.current.update(change), []);
  return { ...state, update };
}
