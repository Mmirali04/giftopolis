// Состав бокса и расчёт цены. Здесь только чистые функции
import { findById, sellPrice } from './catalog.js';

const KEY = 'giftopolis.box';
const MAX_ITEMS = 500; // защита от ссылки с миллионом конфет
let counter = 0;

// k: постоянный ключ конкретной штуки в коробке, id: какая это сладость
export const makeItem = (id, extra) => ({ k: ++counter, id, ...extra });

export const emptyBox = (catalog) => ({
  box: catalog.boxes[Math.min(1, catalog.boxes.length - 1)].id,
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
    box: (findById(catalog.boxes, state.box) || catalog.boxes[0]).id,
    items: state.items.filter((i) => findById(sweets, i.id)),
    extras: state.extras.filter((id) => findById(extras, id)),
  };
}

// Наценка идёт только на сладости. Бокс и упаковка считаются по своей цене
export function calcOrder(state, catalog) {
  const box = findById(catalog.boxes, state.box);
  const qty = new Map();
  state.items.forEach(({ id }) => qty.set(id, (qty.get(id) || 0) + 1));
  const lines = [...qty].map(([id, n]) => {
    const { name, price } = findById(catalog.sweets, id);
    return { id, name, n, sum: n * sellPrice(price, catalog.markup) };
  });
  const extras = catalog.extras.filter((e) => state.extras.includes(e.id));
  const one =
    box.price + lines.reduce((sum, l) => sum + l.sum, 0) + extras.reduce((sum, e) => sum + e.price, 0);
  return { box, qty, lines, extras, one, total: one * state.n };
}

// Форма коробки зависит от размера бокса, а места внутри добавляются сами:
// capacity только подсказывает, сколько ячеек нарисовать для начала
export function boxGrid(capacity, count) {
  const base = capacity || 12;
  const shapeCols = Math.max(1, Math.ceil(Math.sqrt(base * 1.2)));
  const shapeRows = Math.ceil(base / shapeCols);
  if (count <= shapeCols * shapeRows) return { shapeCols, shapeRows, cols: shapeCols, rows: shapeRows };
  const cols = Math.ceil(Math.sqrt((count * shapeCols) / shapeRows));
  return { shapeCols, shapeRows, cols, rows: Math.ceil(count / cols) };
}

/* ---------- ссылка на бокс и память браузера ---------- */
export function packBox(state) {
  const qty = {};
  state.items.forEach(({ id }) => { qty[id] = (qty[id] || 0) + 1; });
  const sweets = Object.entries(qty).map(([id, n]) => `${id}.${n}`).join('-');
  return `b=${state.box}&s=${sweets}&e=${state.extras.join('-')}&n=${state.n}`;
}

export function unpackBox(query, catalog) {
  const p = new URLSearchParams(query);
  const box = findById(catalog.boxes, p.get('b'));
  if (!box) return null;
  const items = [];
  (p.get('s') || '').split('-').forEach((part) => {
    const [id, n] = part.split('.');
    if (!findById(catalog.sweets, id)) return;
    for (let i = 0; i < (Number(n) || 0) && items.length < MAX_ITEMS; i++) items.push(makeItem(id));
  });
  return {
    box: box.id,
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
  return emptyBox(catalog);
}

export function saveBox(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ q: packBox(state), t: state.text }));
  } catch {
    // без хранилища бокс живёт до закрытия страницы
  }
}
