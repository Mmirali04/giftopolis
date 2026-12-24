import Receipt from './Receipt.jsx';
import { focusBoxPrice } from './BoxPrice.jsx';
import { contactLinks, copyText, orderText } from '../lib/order.js';

export default function Order({ catalog, box, showToast }) {
  const { state, order, setCount } = box;
  const text = orderText(state, order, catalog.currency);
  const links = contactLinks(catalog.contacts, text);

  async function send(e, channel) {
    if (!state.items.length) {
      e.preventDefault();
      showToast('Сначала положите в бокс хотя бы одну сладость.', 'Выбрать', () => document.getElementById('main').scrollIntoView());
      return;
    }
    if (channel === 'tg' || channel === 'wa') return; // там текст уже в ссылке
    if (!(await copyText(text))) showToast('Не получилось скопировать. Сделайте снимок чека.');
    else if (!order.boxPrice) showToast('Заказ скопирован, но без цены бокса.', 'Вписать', focusBoxPrice);
    else showToast(channel === 'ig' ? 'Заказ скопирован. Вставьте его в чат Instagram.' : 'Заказ скопирован. Вставьте его в чат.');
  }

  return (
    <section className="order" id="order" aria-labelledby="oh">
      <div className="wrap">
        <div className="side">
          <div className="head">
            <h2 id="oh">Ваш чек</h2>
            <p className="lead">Всё посчитано до последней конфеты. Отправьте заказ, и мы его соберём.</p>
          </div>
          <div className="act">
            <div className="times">
              <span id="nl">Сколько таких боксов?</span>
              <div className="step" role="group" aria-labelledby="nl">
                <button className="minus" aria-label="Меньше боксов" disabled={state.n < 2} onClick={() => setCount(state.n - 1)}>−</button>
                <output>{state.n}</output>
                <button className="plus" aria-label="Больше боксов" onClick={() => setCount(state.n + 1)}>+</button>
              </div>
            </div>
            <div className="send">
              {links.map((c, i) => (
                <a key={c.id} className={`btn${i ? ' quiet' : ''}`} href={c.send} target="_blank" rel="noopener" onClick={(e) => send(e, c.id)}>
                  {c.id === 'ig' ? 'Скопировать и открыть Instagram' : `Отправить в ${c.name}`}
                </a>
              ))}
              <button className={`btn${links.length ? ' quiet' : ''}`} onClick={(e) => send(e, 'copy')}>Скопировать заказ</button>
              {catalog.note && <p className="fine">{catalog.note}</p>}
            </div>
          </div>
        </div>
        <Receipt state={state} order={order} currency={catalog.currency} />
      </div>
    </section>
  );
}
