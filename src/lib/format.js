// Числа, деньги и склонения
export const formatNumber = (n) => {
  const v = Math.round(n * 100) / 100;
  return v.toLocaleString('ru-RU', {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

// Для карточек, где мало места
export const shortCurrency = (currency) => (currency.toLowerCase() === 'сомони' ? 'смн' : currency);

export const formatMoney = (n, currency) => `${formatNumber(n)}\u00a0${currency}`;

export const plural = (n, one, few, many) => {
  const d = n % 10;
  const h = n % 100;
  if (d === 1 && h !== 11) return one;
  return d > 1 && d < 5 && (h < 12 || h > 14) ? few : many;
};

// «8», «8,50» и «8.50» превращаются в число, остальное в NaN
export const parsePrice = (text) => {
  const s = String(text).replace(/\s/g, '').replace(',', '.');
  return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : NaN;
};

export const priceToInput = (n) => String(n).replace('.', ',');
