const { protocol, hostname, hash } = window.location;

// Сайт размещён в интернете и открыт обычным посетителем
export const isLive =
  /^http/.test(protocol) &&
  !/claude/.test(hostname) &&
  !/^(localhost$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname);

// Клиентам «Мои сладости» не видны. На размещённом сайте их открывает адрес с #moi
export const isOwner = !isLive || hash === '#moi';

// Внутри чужой страницы браузер не даёт скачивать файлы
export const isEmbedded = window.self !== window.top;

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
