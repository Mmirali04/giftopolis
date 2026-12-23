import { formatMoney } from '../lib/format.js';
import { hasCard } from '../lib/order.js';

export default function Extras({ catalog, box }) {
  const extras = catalog.extras.filter((e) => !e.hidden);
  if (!extras.length) return null;
  return (
    <>
      <h3>Упаковка</h3>
      <div className="extras">
        {extras.map((e) => (
          <label className="extra" key={e.id}>
            <input type="checkbox" checked={box.state.extras.includes(e.id)} onChange={() => box.toggleExtra(e.id)} />
            <span>{e.name}</span>
            <span className="price">{formatMoney(e.price, catalog.currency)}</span>
          </label>
        ))}
      </div>
      {hasCard(box.order) && (
        <div className="cardtext">
          <label className="lbl" htmlFor="cardtext">Что написать на открытке?</label>
          <textarea id="cardtext" maxLength={200} placeholder="С праздником! Пусть год будет сладким." value={box.state.text} onChange={(e) => box.setText(e.target.value)} />
        </div>
      )}
    </>
  );
}
