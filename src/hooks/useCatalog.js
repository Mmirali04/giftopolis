import { useCallback, useRef, useState } from 'react';
import { loadCatalog, saveCatalog } from '../lib/catalog.js';

// update(fn) меняет список и сразу сохраняет. Вернёт false, если браузер не дал сохранить
export function useCatalog() {
  const [catalog, setCatalog] = useState(loadCatalog);
  const latest = useRef(catalog);

  const update = useCallback((change) => {
    const next = { ...change(latest.current), updated: Date.now() };
    latest.current = next;
    setCatalog(next);
    return saveCatalog(next);
  }, []);

  return [catalog, update];
}
