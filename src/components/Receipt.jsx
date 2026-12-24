import { formatNumber } from '../lib/format.js';
import { focusBoxPrice } from './BoxPrice.jsx';
import { hasCard } from '../lib/order.js';

const Row = ({ label, children }) => <div className="row"><span>{label}</span><b>{children}</b></div>;

export default function Receipt({ state, order, currency }) {
  const text = state.text.trim();
  return (
    <div className="paper">
      <div className="receipt">
        <h3>Giftopolis</h3>
        <Row label="Бокс">{order.boxPrice ? formatNumber(order.boxPrice) : <a href="#boxprice" onClick={(e) => { e.preventDefault(); focusBoxPrice(); }}>вписать цену</a>}</Row>
        {order.lines.map((l) => (
          <Row key={l.id} label={l.n > 1 ? `${l.name} × ${l.n}` : l.name}>{formatNumber(l.sum)}</Row>
        ))}
        {!order.lines.length && (
          <p className="empty">Сладостей пока нет.<br /><a href="#main">Выбрать сладости</a></p>
        )}
        {order.extras.length > 0 && <hr />}
        {order.extras.map((e) => <Row key={e.id} label={e.name}>{formatNumber(e.price)}</Row>)}
        {hasCard(order) && text && <div className="quote">Текст: {text}</div>}
        {state.n > 1 && (
          <>
            <hr />
            <Row label="Один бокс">{formatNumber(order.one)}</Row>
            <Row label="Количество">× {state.n}</Row>
          </>
        )}
        <hr />
        <div className="sum">
          <span>Итого</span>
          <span className="total">{formatNumber(order.total)} <small>{currency}</small></span>
        </div>
      </div>
    </div>
  );
}
