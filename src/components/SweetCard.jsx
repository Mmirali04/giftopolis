import { useRef, useState } from 'react';
import Art from './Art.jsx';
import { formatNumber, shortCurrency } from '../lib/format.js';

// Примерная ширина «15,50 смн» в размерах цифры: по ней стили подбирают шрифт, чтобы всё было в одну строку
const priceLength = (number, unit) =>
  [...number].reduce((sum, c) => sum + (/\d/.test(c) ? 0.63 : 0.3), 0) + 0.25 + unit.length * 0.52;

export default function SweetCard({ sweet, price, currency, qty, onAdd, onRemove, onQty }) {
  const pic = useRef(null);
  const [draft, setDraft] = useState(null); // что человек сейчас печатает
  const number = formatNumber(price);
  const unit = shortCurrency(currency);
  const add = () => onAdd(pic.current.querySelector('.art'));
  const commit = () => {
    if (draft === null) return;
    setDraft(null);
    onQty(parseInt(draft, 10) || 0);
  };

  return (
    <article className={`card${qty ? ' on' : ''}`} data-id={sweet.id}>
      <button className="pic" tabIndex={-1} aria-hidden="true" ref={pic} onClick={add}><Art item={sweet} /></button>
      <h4>{sweet.name}</h4>
      <div className="foot">
        <span className="price" style={{ '--len': priceLength(number, unit) }}><b>{number}</b> <i>{unit}</i></span>
        <div className="step" role="group" aria-label={sweet.name}>
          <button className="minus" aria-label={`Убрать: ${sweet.name}`} onClick={onRemove}>−</button>
          <input
            className="qty"
            inputMode="numeric"
            maxLength={3}
            aria-label={`Сколько: ${sweet.name}`}
            value={draft ?? qty}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          <button className="plus" aria-label={`Добавить: ${sweet.name}`} onClick={add}>+</button>
        </div>
      </div>
    </article>
  );
}
