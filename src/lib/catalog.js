// Список сладостей в браузере: загрузка, обновление, сохранение
import defaults from '../data/catalog.json';
import { findById, sanitizeCatalog } from './catalogShape.js';

export * from './catalogShape.js';

const KEY = 'giftopolis.catalog';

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

export const baseCatalog = () => sanitizeCatalog(defaults);

// Список, который меняли в этом браузере, или null
export function editedCatalog() {
  try {
    const base = baseCatalog();
    const saved = sanitizeCatalog(JSON.parse(localStorage.getItem(KEY)));
    if (!saved || saved.updated <= base.updated) return null;
    return saved.version < base.version ? upgrade(saved, base) : saved;
  } catch {
    return null; // хранилище закрыто или повреждено
  }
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
