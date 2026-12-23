// Список сладостей, боксов и упаковки: загрузка, проверка, сохранение
import defaults from '../data/catalog.json';

const KEY = 'giftopolis.catalog';
const COLORS = ['#C2183B', '#2F7FA8', '#E0A92E', '#4E8C6A', '#7E57B5', '#F2762E', '#7A3B2A', '#E77E96'];
const DEFAULT_MARKUP = 30; // для списков, сохранённых до появления наценки
export const MAX_MARKUP = 500;
const LOOKS = ['ribbon', 'card', 'filler'];

export const findById = (list, id) => list.find((x) => x.id === id);
// Цена сладости в боксе: ваша цена плюс наценка в процентах, до дирама
export const sellPrice = (price, markup) => Math.round(price * (100 + markup)) / 100;
export const nextColor = (index) => COLORS[index % COLORS.length];

export function newId(list) {
  let id;
  do id = `x${Math.random().toString(36).slice(2, 7)}`;
  while (findById(list, id));
  return id;
}

const text = (v, max) => String(v ?? '').trim().slice(0, max);
// своё фото хранится прямо в списке, фото из набора лежат в public/photos
const PHOTO = /^(data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+|photos\/\w+\.webp)$/;
export const isStockPhoto = (photo) => Boolean(photo?.startsWith('photos/'));
const amount = (v) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : 0);

// Приводит любые входные данные к правильному виду. Без списков вернёт null
export function sanitizeCatalog(raw) {
  if (!raw || ![raw.sweets, raw.boxes, raw.extras].every(Array.isArray) || !raw.boxes.length) return null;
  const list = (items, extra) => {
    const seen = new Set();
    return items
      .filter((x) => x && typeof x === 'object')
      .map((x) => {
        // точка и дефис разделяют части ссылки на бокс, поэтому в id они запрещены
        let id = String(x.id ?? '');
        if (!/^\w{1,20}$/.test(id)) id = newId(items);
        while (seen.has(id)) id = newId(items);
        seen.add(id);
        return {
          id,
          name: text(x.name, 60) || 'Без названия',
          price: amount(x.price),
          ...(x.sample ? { sample: true } : {}),
          ...(x.hidden ? { hidden: true } : {}),
          ...extra(x),
        };
      });
  };
  return {
    version: amount(raw.version),
    updated: amount(raw.updated),
    currency: text(raw.currency, 12) || 'сомони',
    markup: Math.min(MAX_MARKUP, amount(raw.markup ?? DEFAULT_MARKUP)),
    contacts: {
      instagram: text(raw.contacts?.instagram, 200),
      telegram: text(raw.contacts?.telegram, 200),
      whatsapp: text(raw.contacts?.whatsapp, 40),
    },
    note: text(raw.note, 140),
    boxes: list(raw.boxes, (b) => ({ capacity: Math.min(200, Math.round(amount(b.capacity))) })),
    sweets: list(raw.sweets, (s) => ({
      group: text(s.group, 40),
      art: text(s.art, 20) || 'bar',
      color: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : COLORS[0],
      ...(PHOTO.test(s.photo) ? { photo: s.photo } : {}),
    })),
    extras: list(raw.extras, (e) => ({ look: LOOKS.includes(e.look) ? e.look : '' })),
  };
}

// В проекте появились новые сладости: добавляем их к списку из браузера.
// Всё, что человек вписал сам, остаётся. Старые примеры, которых больше нет, уходят
function mergeSweets(saved, base) {
  const own = saved.sweets.filter((s) => !s.sample);
  const taken = new Set();
  const same = (a, b) => a.id === b.id || a.name.toLowerCase() === b.name.toLowerCase();
  const fresh = base.sweets.map((d) => {
    const mine = own.find((s) => !taken.has(s) && same(s, d));
    if (!mine) return d;
    taken.add(mine);
    return { ...mine, group: mine.group || d.group, photo: mine.photo || d.photo };
  });
  return [...own.filter((s) => !taken.has(s)), ...fresh];
}

// Обновляет список из браузера до версии из проекта. Каждое изменение применяется один раз
function upgrade(saved, base) {
  const next = { ...saved, version: base.version };
  if (saved.version < 2) next.sweets = mergeSweets(saved, base);
  if (saved.version < 3) {
    // новые цены трёх основных боксов
    next.boxes = saved.boxes.map(({ sample, ...b }) => ({ ...b, price: findById(base.boxes, b.id)?.price ?? b.price }));
  }
  return next;
}

// Берётся то, что новее: список из этого браузера или catalog.json из проекта
export function loadCatalog() {
  const base = sanitizeCatalog(defaults);
  try {
    const saved = sanitizeCatalog(JSON.parse(localStorage.getItem(KEY)));
    if (saved && saved.updated > base.updated) return saved.version < base.version ? upgrade(saved, base) : saved;
  } catch {
    // хранилище закрыто или повреждено: работаем с исходным списком
  }
  return base;
}

export function saveCatalog(catalog) {
  try {
    localStorage.setItem(KEY, JSON.stringify(catalog));
    return true;
  } catch {
    return false;
  }
}

// Понимает и catalog.json, и catalog.js из прежней версии сайта
export function parseCatalogFile(source) {
  try {
    return sanitizeCatalog(JSON.parse(source.slice(source.indexOf('{'), source.lastIndexOf('}') + 1)));
  } catch {
    return null;
  }
}
