import { useLayoutEffect, useRef } from 'react';
import Art from './Art.jsx';
import { boxGrid } from '../lib/box.js';
import { findById } from '../lib/catalog.js';
import { fly } from '../lib/fly.js';

const SHREDS = Array.from({ length: 90 }, (_, i) => {
  const x = (i * 97) % 400;
  const y = (i * 61) % 300;
  const a = ((i * 47) % 60) - 30;
  return {
    d: `M${x} ${y}q${14 + a / 3} ${a / 2} ${30 + a / 4} ${a}t${20 - a / 3} ${a / 2}`,
    stroke: ['#E9C98F', '#DDB777', '#F3DDB0'][i % 3],
  };
});

// Открытая коробка сверху
export default function BoxView({ catalog, box }) {
  const slots = useRef(null);
  const { state, order, flight, removeItem } = box;
  const { cols, rows, shapeCols, shapeRows } = boxGrid(order.box.capacity, state.items.length);
  const index = catalog.boxes.indexOf(order.box);
  const size = `${(catalog.boxes.length > 1 ? 0.8 + (0.2 * index) / (catalog.boxes.length - 1) : 1) * 100}%`;
  const looks = order.extras.map((e) => e.look);
  const classes = [
    'box',
    state.items.length && 'has',
    looks.includes('ribbon') && 'ribbon',
    looks.includes('filler') && 'filler',
    looks.includes('card') && 'card-on',
  ].filter(Boolean).join(' ');

  useLayoutEffect(() => {
    if (!flight.current) return;
    const { k, artEl } = flight.current;
    flight.current = null;
    fly(artEl, slots.current.querySelector(`[data-k="${k}"]`));
  }, [state.items, flight]);

  return (
    <div className="boxarea">
      <div className={classes} style={{ '--cols': cols, '--rows': rows, '--shape': `${shapeCols}/${shapeRows}`, '--bw': size, '--bh': size }}>
        <div className="floor">
          <div className="holes" />
          <svg className="shred" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
            {SHREDS.map((s, i) => <path key={i} {...s} fill="none" strokeWidth="5" strokeLinecap="round" />)}
          </svg>
        </div>
        <div ref={slots}>
          {state.items.map((item, i) => {
            const sweet = findById(catalog.sweets, item.id);
            return (
              <div
                key={item.k}
                data-k={item.k}
                className={`slot${item.fresh ? ' new' : ''}`}
                style={{
                  transform: `translate(${(i % cols) * 100}%,${Math.floor(i / cols) * 100}%)`,
                  '--rot': `${((item.k * 53) % 25) - 12}deg`,
                  '--wait': `${item.wait || 0}s`,
                }}
              >
                <button aria-label={`Убрать из коробки: ${sweet.name}`} onClick={() => removeItem(item.k)}><Art item={sweet} /></button>
              </div>
            );
          })}
        </div>
        <div className="hint">Коробка пустая. Начните с любимой сладости.</div>
        <svg className="bow" viewBox="0 0 120 90" aria-hidden="true">
          <path d="M20 0H46L120 62V84Z" fill="#BE1637" />
          <path d="M66 32C38 6 14 12 16 28 18 42 44 42 66 36ZM66 32C76 -2 104 -2 104 14 104 30 84 38 66 36Z" fill="#D3203F" />
          <path d="M62 32C44 18 26 18 26 27 28 35 46 36 62 34ZM68 30C76 12 94 6 95 15 94 24 80 32 68 33Z" fill="#8F1230" />
          <path d="M62 36 40 66 54 63 58 76 70 38ZM68 37 78 72 86 62 98 66Z" fill="#A3132F" />
          <rect x="57" y="25" width="17" height="16" rx="6" fill="#E23A57" />
        </svg>
        <div className="note" aria-hidden="true">{state.text.trim() || 'Ваш текст'}</div>
      </div>
    </div>
  );
}
