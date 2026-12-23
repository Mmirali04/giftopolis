import { useState } from 'react';
import SweetCard from './SweetCard.jsx';
import { sellPrice } from '../lib/catalog.js';
import { isOwner } from '../lib/env.js';
import { groupsOf, searchSweets } from '../lib/groups.js';

const ALL = '';
const OTHER = '+other'; // сладости без раздела

export default function Shelf({ catalog, box, onManage }) {
  const [picked, setPicked] = useState(ALL);
  const [query, setQuery] = useState('');
  const sweets = catalog.sweets.filter((s) => !s.hidden);
  const groups = groupsOf(sweets);
  const tabs = [[ALL, 'Все'], ...groups.map((g) => [g, g])];
  if (groups.length && sweets.some((s) => !s.group)) tabs.push([OTHER, 'Другое']);

  // поиск идёт по всем сладостям, какой бы раздел ни был открыт
  const searching = query.trim() !== '';
  const group = !searching && tabs.some(([id]) => id === picked) ? picked : ALL;
  const shown = searching
    ? searchSweets(sweets, query)
    : sweets.filter((s) => group === ALL || s.group === (group === OTHER ? '' : group));

  const openGroup = (id) => { setQuery(''); setPicked(id); };

  return (
    <>
      <h3>Сладости</h3>
      {sweets.length > 0 && (
        <input id="find" type="search" enterKeyHint="search" autoComplete="off" placeholder="Найти сладость" aria-label="Найти сладость" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
      )}
      {tabs.length > 2 && (
        <div className="chips">
          {tabs.map(([id, label]) => (
            <button className="chip" key={id} aria-pressed={id === group} onClick={() => openGroup(id)}>{label}</button>
          ))}
        </div>
      )}
      {searching && !shown.length && (
        <div className="nothing" role="status">
          <p>По слову «{query.trim()}» ничего нет.</p>
          <button className="btn quiet" onClick={() => openGroup(ALL)}>Показать все</button>
        </div>
      )}
      <div className="shelf">
        {shown.map((s) => (
          <SweetCard
            key={s.id}
            sweet={s}
            price={isOwner ? s.price : sellPrice(s.price, catalog.markup)} // клиент видит цену с наценкой
            currency={catalog.currency}
            qty={box.order.qty.get(s.id) || 0}
            onAdd={(artEl) => box.add(s.id, artEl)}
            onRemove={() => box.removeOne(s.id)}
            onQty={(n) => box.setQty(s.id, n)}
          />
        ))}
        {onManage && (
          <button className="card newcard" onClick={onManage}><span>+</span>Добавить свою сладость</button>
        )}
      </div>
    </>
  );
}
