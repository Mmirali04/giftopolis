// Текст заказа, контакты и копирование
import { packBox } from './box.js';
import { formatMoney } from './format.js';
import { isLive } from './env.js';
import { OWNER_ONLY } from '../config.js';

export const hasCard = (order) => order.extras.some((e) => e.look === 'card');

export function orderText(state, order, currency) {
  const money = (n) => formatMoney(n, currency);
  const { origin, pathname } = window.location;
  const text = state.text.trim();
  return [
    'Здравствуйте! Хочу заказать бокс.',
    '',
    ...(order.boxPrice ? [`Бокс: ${money(order.boxPrice)}`] : []),
    ...order.lines.map((l) => `• ${l.name} × ${l.n} = ${money(l.sum)}`),
    ...order.extras.map((e) => `• ${e.name}: ${money(e.price)}`),
    ...(hasCard(order) && text ? [`Текст открытки: ${text}`] : []),
    ...(state.n > 1 ? ['', `Один бокс: ${money(order.one)}`, `Количество боксов: ${state.n}`] : []),
    '',
    `ИТОГО: ${money(order.total)}`,
    // пока сайт только для хозяина, ссылку на него в заказ не кладём: там видны цены без наценки
    ...(isLive && !OWNER_ONLY ? ['', `Мой бокс: ${origin}${pathname}#${packBox(state)}`] : []),
  ]
    .join('\n')
    .replace(/\u00a0/g, ' ');
}

const nick = (value) =>
  value
    .trim()
    .replace(/^https?:\/\/(www\.)?(instagram\.com|t\.me|wa\.me)\//i, '')
    .replace(/^@/, '')
    .replace(/[/?].*$/, '');

export function contactLinks(contacts, text = '') {
  const ig = encodeURIComponent(nick(contacts.instagram));
  const tg = encodeURIComponent(nick(contacts.telegram));
  const wa = contacts.whatsapp.replace(/\D/g, '');
  const message = encodeURIComponent(text);
  return [
    ig && { id: 'ig', name: 'Instagram', profile: `https://instagram.com/${ig}`, send: `https://ig.me/m/${ig}` },
    tg && { id: 'tg', name: 'Telegram', profile: `https://t.me/${tg}`, send: `https://t.me/${tg}?text=${message}` },
    wa && { id: 'wa', name: 'WhatsApp', profile: `https://wa.me/${wa}`, send: `https://wa.me/${wa}?text=${message}` },
  ].filter(Boolean);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // старый способ, если браузер закрыл буфер обмена
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}
