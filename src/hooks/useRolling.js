import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../lib/env.js';

// Число плавно докручивается до нового значения
export function useRolling(value) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);

  useEffect(() => {
    const from = current.current;
    if (from === value) return undefined;
    const put = (v) => { current.current = v; setShown(v); };
    let raf = 0;
    const start = performance.now();
    const step = (now) => {
      const t = reducedMotion() ? 1 : Math.min(1, Math.max(0, (now - start) / 380));
      put(t === 1 ? value : Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return shown;
}
