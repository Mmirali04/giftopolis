import { sellPrice } from './catalog.js';

// Дома города в порядке, в котором они прячутся в коробку
const TOWERS = [
  { name: 'bar', x: 327, top: 110 },
  { name: 'cane', x: 624, top: 300 },
  { name: 'wafer', x: 217, top: 300 },
  { name: 'donut', x: 811, top: 370 },
  { name: 'macaron', x: 452, top: 280 },
  { name: 'candy', x: 722, top: 200 },
  { name: 'lollipop', x: 529, top: 50 },
];

// На ценниках настоящие цены: сначала похожая сладость, потом любая свободная
export function heroTowers(sweets, markup) {
  const free = sweets.filter((s) => !s.hidden);
  const take = (test) => {
    const i = free.findIndex(test);
    return i < 0 ? null : free.splice(i, 1)[0];
  };
  const matched = TOWERS.map((t) => take((s) => s.art === t.name));
  return TOWERS.map((t, i) => {
    const sweet = matched[i] || take(() => true);
    return { ...t, price: sweet ? sellPrice(sweet.price, markup) : null };
  });
}
