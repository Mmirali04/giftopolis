import { useCallback, useEffect, useRef, useState } from 'react';

const HIDDEN = { open: false, text: '', action: '', onAction: null };

export function useToast() {
  const [toast, setToast] = useState(HIDDEN);
  const timer = useRef(0);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setToast((t) => ({ ...t, open: false }));
  }, []);

  const show = useCallback((text, action = '', onAction = null) => {
    clearTimeout(timer.current);
    setToast({ open: true, text, action, onAction });
    timer.current = setTimeout(hide, action ? 7000 : 4500);
  }, [hide]);

  useEffect(() => () => clearTimeout(timer.current), []);
  return { toast, show, hide };
}
