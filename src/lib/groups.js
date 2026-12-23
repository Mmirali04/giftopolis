// Разделы и поиск по сладостям
const COMMON = ['Батончики', 'Плитки', 'Конфеты', 'Печенье', 'Мармелад'];

export const groupsOf = (sweets) => [...new Set(sweets.map((s) => s.group).filter(Boolean))];

// что предложить в списке: свои разделы и несколько обычных
export const groupChoices = (sweets) => [...new Set([...groupsOf(sweets), ...COMMON])];

const plain = (text) => text.toLowerCase().replace(/ё/g, 'е');

// находит по любым словам и в любом порядке: «гольд изюм»
export function searchSweets(sweets, query) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return sweets;
  return sweets.filter((s) => {
    const text = plain(`${s.name} ${s.group}`);
    return words.every((w) => text.includes(w));
  });
}
