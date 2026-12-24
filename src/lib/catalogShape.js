// Из чего состоит список и как его проверить. Этот файл нужен и сайту, и серверу
const COLORS = ['#C2183B', '#2F7FA8', '#E0A92E', '#4E8C6A', '#7E57B5', '#F2762E', '#7A3B2A', '#E77E96'];
const DEFAULT_MARKUP = 30; // для списков, сохранённых до появления наценки
export const MAX_MARKUP = 500;
// Готовых боксов больше нет, цену бокса вписывают при сборке. Строка осталась для вкладок,
// открытых до обновления: без неё они примут общий список за испорченный
const OLD_BOXES = [{ id: 'box', name: 'Бокс', price: 0, capacity: 20 }];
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
// data: своё фото, пока оно не попало в базу; api/...: фото из базы; photos/...: набор из проекта
const PHOTO = /^(data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+|api\/catalog\?photo=[a-f0-9]{40}|photos\/\w+\.webp)$/;
export const isStockPhoto = (photo) => Boolean(photo?.startsWith('photos/'));
const amount = (v) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : 0);

// Приводит любые входные данные к правильному виду. Без списков вернёт null
export function sanitizeCatalog(raw) {
  if (!raw || ![raw.sweets, raw.extras].every(Array.isArray)) return null;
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
    boxes: OLD_BOXES,
    sweets: list(raw.sweets, (s) => ({
      group: text(s.group, 40),
      art: text(s.art, 20) || 'bar',
      color: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : COLORS[0],
      ...(PHOTO.test(s.photo) ? { photo: s.photo } : {}),
    })),
    extras: list(raw.extras, (e) => ({ look: LOOKS.includes(e.look) ? e.look : '' })),
  };
}
