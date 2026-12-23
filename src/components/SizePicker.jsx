import { formatMoney, plural } from '../lib/format.js';

export default function SizePicker({ boxes, currency, selected, onSelect }) {
  return (
    <>
      <h3 id="sz">Размер бокса</h3>
      <div className="sizes" role="radiogroup" aria-labelledby="sz">
        {boxes.map((b) => (
          <label className="size" key={b.id}>
            <input
              type="radio"
              name="size"
              value={b.id}
              checked={b.id === selected}
              onChange={() => onSelect(b.id)}
            />
            <span>
              <b>{b.name}</b>
              <em>{b.capacity ? `около ${b.capacity} ${plural(b.capacity, 'сладости', 'сладостей', 'сладостей')}` : 'любое количество'}</em>
              <u>{formatMoney(b.price, currency)}</u>
            </span>
          </label>
        ))}
      </div>
    </>
  );
}
