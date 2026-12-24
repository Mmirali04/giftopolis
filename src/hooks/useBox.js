import { useEffect, useMemo, useRef, useState } from 'react';
import { boxFromHash, calcOrder, loadBox, makeItem, normalizeBox, saveBox } from '../lib/box.js';
import { reducedMotion } from '../lib/env.js';

export function useBox(catalog) {
  const [raw, setRaw] = useState(() => loadBox(catalog));
  const latest = useRef(raw);
  const flight = useRef(null); // последняя сладость, которая летит в коробку
  const state = useMemo(() => normalizeBox(raw, catalog), [raw, catalog]);
  const order = useMemo(() => calcOrder(state, catalog), [state, catalog]);

  const read = () => normalizeBox(latest.current, catalog);
  const write = (patch) => {
    latest.current = { ...read(), ...patch };
    setRaw(latest.current);
  };

  useEffect(() => saveBox(state), [state]);

  // открыли ссылку на готовый бокс, не перезагружая страницу
  useEffect(() => {
    const onHash = () => {
      const linked = boxFromHash(catalog);
      if (!linked) return;
      latest.current = linked;
      setRaw(linked);
      document.getElementById('order')?.scrollIntoView();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [catalog]);

  function add(id, artEl) {
    const flying = artEl && !reducedMotion();
    const item = makeItem(id, { fresh: true, wait: flying ? 0.32 : 0 });
    if (flying) flight.current = { k: item.k, artEl };
    write({ items: [...read().items, item] });
  }

  // сразу нужное количество: вписали 20, в коробке 20
  function setQty(id, value) {
    const { items } = read();
    const n = Math.max(0, Math.min(200, value));
    const have = items.filter((i) => i.id === id).length;
    if (n <= have) {
      let extra = have - n;
      return write({ items: [...items].reverse().filter((i) => !(i.id === id && extra-- > 0)).reverse() });
    }
    const added = Array.from({ length: n - have }, (_, i) => makeItem(id, { fresh: true, wait: Math.min(i * 0.06, 1) }));
    return write({ items: [...items, ...added] });
  }

  return {
    state,
    order,
    flight,
    add,
    setQty,
    removeOne: (id) => setQty(id, read().items.filter((i) => i.id === id).length - 1),
    removeItem: (k) => write({ items: read().items.filter((i) => i.k !== k) }),
    setBoxPrice: (boxPrice) => write({ boxPrice }),
    toggleExtra: (id) => {
      const { extras } = read();
      write({ extras: extras.includes(id) ? extras.filter((x) => x !== id) : [...extras, id] });
    },
    setCount: (n) => write({ n: Math.min(99, Math.max(1, n)) }),
    setText: (text) => write({ text }),
  };
}
