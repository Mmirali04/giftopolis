// Сладость летит с карточки в свою ячейку
export function fly(artEl, slotEl) {
  if (!artEl?.animate || !slotEl) return;
  const a = artEl.getBoundingClientRect();
  const b = slotEl.getBoundingClientRect();
  if (!a.width || b.bottom < 0 || b.top > window.innerHeight) return;
  const el = document.createElement('div');
  el.className = 'fly';
  el.style.width = el.style.height = `${a.width}px`;
  const art = artEl.cloneNode(true);
  art.style.cssText = 'width:100%;height:100%';
  el.append(art);
  document.body.append(el);
  const k = b.width / a.width;
  const midX = (a.left + b.left) / 2;
  const midY = Math.min(a.top, b.top) - 50;
  const endX = b.left + (b.width - a.width) / 2;
  const endY = b.top + (b.height - a.width) / 2;
  el.animate(
    [
      { transform: `translate(${a.left}px,${a.top}px)` },
      { transform: `translate(${midX}px,${midY}px) rotate(150deg) scale(${(1 + k) / 2})`, offset: 0.5 },
      { transform: `translate(${endX}px,${endY}px) rotate(360deg) scale(${k})` },
    ],
    { duration: 430, easing: 'cubic-bezier(.4,.1,.5,1)' },
  ).finished.finally(() => el.remove());
}
