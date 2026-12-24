// Состав бокса и расчёт цены. Здесь только чистые функции
import { findById, sellPrice } from './catalog.js';

const KEY = 'giftopolis.box';
const MAX_ITEMS = 500; // защита от ссылки с миллионом конфет
let counter = 0;

// k: постоянный ключ конкретной штуки в коробке, id: какая это сладость
export const makeItem = (id, extra) => ({ k: ++counter, id, ...extra });

export const emptyBox = () => ({
  boxPrice: 0, // цена пустого бокса, её вписывают сами
  items: [],
  extras: [],
  n: 1,
  text: '',
});

const visible = (list) => list.filter((x) => !x.hidden);

// Убирает то, чего больше нет в списке
export function normalizeBox(state, catalog) {
  const sweets = visible(catalog.sweets);
  const extras = visible(catalog.extras);
  return {
    ...state,
    items: state.items.filter((i) => findById(sweets, i.id)),
    extras: state.extras.filter((id) => findById(extras, id)),
  };
}

// Наценка идёт только на сладости. Бокс и упаковка считаются по своей цене
export function calcOrder(state, catalog) {
  const { boxPrice } = state;
  const qty = new Map();
  state.items.forEach(({ id }) => qty.set(id, (qty.get(id) || 0) + 1));
  const lines = [...qty].map(([id, n]) => {
    const { name, price } = findById(catalog.sweets, id);
    return { id, name, n, sum: n * sellPrice(price, catalog.markup) };
  });
  const extras = catalog.extras.filter((e) => state.extras.includes(e.id));
  const one =
    boxPrice + lines.reduce((sum, l) => sum + l.sum, 0) + extras.reduce((sum, e) => sum + e.price, 0);
  return { boxPrice, qty, lines, extras, one, total: one * state.n };
}

// Сначала в коробке 5 на 4 места, а дальше они добавляются сами
export function boxGrid(count) {
  if (count <= 20) return { cols: 5, rows: 4 };
  const cols = Math.ceil(Math.sqrt((count * 5) / 4));
  return { cols, rows: Math.ceil(count / cols) };
}

/* ---------- ссылка на бокс и память браузера ---------- */
export function packBox(state) {
  const qty = {};
  state.items.forEach(({ id }) => { qty[id] = (qty[id] || 0) + 1; });
  const sweets = Object.entries(qty).map(([id, n]) => `${id}.${n}`).join('-');
  return `b=${state.boxPrice}&s=${sweets}&e=${state.extras.join('-')}&n=${state.n}`;
}

export function unpackBox(query, catalog) {
  const p = new URLSearchParams(query);
  if (!p.has('b')) return null;
  const boxPrice = Number(p.get('b')); // в старых ссылках здесь название размера, а не цена
  const items = [];
  (p.get('s') || '').split('-').forEach((part) => {
    const [id, n] = part.split('.');
    if (!findById(catalog.sweets, id)) return;
    for (let i = 0; i < (Number(n) || 0) && items.length < MAX_ITEMS; i++) items.push(makeItem(id));
  });
  return {
    boxPrice: boxPrice >= 0 && boxPrice < 1e8 ? boxPrice : 0,
    items,
    extras: (p.get('e') || '').split('-').filter((id) => findById(catalog.extras, id)),
    n: Math.min(99, Math.max(1, parseInt(p.get('n'), 10) || 1)),
    text: '',
  };
}

export const boxFromHash = (catalog) =>
  window.location.hash.startsWith('#b=') ? unpackBox(window.location.hash.slice(1), catalog) : null;

export function loadBox(catalog) {
  const linked = boxFromHash(catalog);
  if (linked) return linked;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    const box = saved && unpackBox(saved.q, catalog);
    if (box) return { ...box, text: String(saved.t || '').slice(0, 200) };
  } catch {
    // начинаем с пустого бокса
  }
  return emptyBox();
}

export function saveBox(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ q: packBox(state), t: state.text }));
  } catch {
    // без хранилища бокс живёт до закрытия страницы
  }
}
