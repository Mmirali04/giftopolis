import { formatNumber, plural } from './format.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const span = (p, a, b) => clamp((p - a) / (b - a));
const changed = (next, prev, step) =>
  Math.abs(next - prev) > step || (next !== prev && (next === 0 || next === 1));

export function createHeroEngine(root) {
  const q = (name) => root.querySelector(`[data-hero="${name}"]`);
  const [lid, ribbon, bow, sumEl, lineEl] = ['lid', 'ribbon', 'bow', 'sum', 'line'].map(q);
  const bands = [...root.querySelectorAll('.band')].map((el) => ({
    el, a: Number(el.dataset.a), b: Number(el.dataset.b), op: -1, k: -1,
  }));
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let towers = [];
  let box = { name: '', price: 0 };
  let lastText = '';
  let loadK = 0;
  let target = 0;
  let current = 0;
  let raf = null;
  let introRaf = 0;
  let lastTime = 0;

  function paint(p) {
    let sum = box.price;
    let count = 0;
    towers.forEach((t) => {
      const k = smooth(span(p, t.from, t.from + 0.1));
      if (k > 0.45) { sum += t.price || 0; count++; }
      if (changed(k, t.last, 0.001)) {
        t.last = k;
        t.els.forEach((el) => el.setAttribute('transform', `translate(0 ${(k * t.drop).toFixed(1)})`));
      }
    });

    const l = span(p, 0.66, 0.76);
    const lidK = 1 - (1 - l) ** 3;
    lid.setAttribute('opacity', Math.min(1, l * 3).toFixed(2));
    lid.setAttribute('transform', `translate(0 ${(-(1 - lidK) * 420).toFixed(1)}) rotate(${((1 - lidK) * -9).toFixed(2)} 500 550)`);
    const r = smooth(span(p, 0.76, 0.84));
    ribbon.setAttribute('transform', `translate(0 ${(484 * (1 - r)).toFixed(1)}) scale(1 ${Math.max(0.0001, r).toFixed(4)})`);
    const b = span(p, 0.83, 0.9);
    const bowK = b <= 0 ? 0 : 1 + 2.7 * (b - 1) ** 3 + 1.7 * (b - 1) ** 2;
    bow.setAttribute('transform', `translate(${(500 * (1 - bowK)).toFixed(1)} ${(490 * (1 - bowK)).toFixed(1)}) scale(${Math.max(0.0001, bowK).toFixed(4)})`);

    const line = `Бокс «${box.name}» и ${count} ${plural(count, 'сладость', 'сладости', 'сладостей')}`;
    const text = formatNumber(sum);
    if (text + line !== lastText) {
      lastText = text + line;
      sumEl.textContent = text;
      lineEl.textContent = line;
    }

    bands.forEach((d, i) => {
      const f = Math.min(0.02, (d.b - d.a) / 3);
      const fadeIn = i ? smooth(span(p, d.a, d.a + f)) : 1;
      const fadeOut = i === bands.length - 1 ? 1 : 1 - smooth(span(p, d.b - f, d.b));
      let op = fadeIn * fadeOut;
      let k = span(p, d.a, d.a + Math.min(0.045, (d.b - d.a) * 0.35));
      if (!i) k = Math.max(k, loadK);
      if (still.matches) { op = i ? 0 : 1; k = 1; }
      if (changed(op, d.op, 0.004)) {
        d.op = op;
        d.el.style.opacity = op;
        d.el.classList.toggle('live', op > 0.02);
      }
      if (changed(k, d.k, 0.008)) { d.k = k; d.el.style.setProperty('--k', k.toFixed(3)); }
    });
  }

  // сглаженная прокрутка, которая засыпает, когда догнала
  const progress = () => clamp(window.scrollY / Math.max(1, root.offsetHeight - window.innerHeight));
  function tick(now) {
    const dt = Math.min(100, now - (lastTime || now));
    lastTime = now;
    current += (target - current) * (1 - 0.84 ** (dt / 16.667));
    if (Math.abs(target - current) < 0.0004) { current = target; raf = null; lastTime = 0; }
    else raf = requestAnimationFrame(tick);
    paint(current);
  }
  function onScroll() {
    if (still.matches) return;
    target = progress();
    if (raf === null && current !== target) raf = requestAnimationFrame(tick);
  }
  // «меньше движения» включают и выключают на лету
  function onMode() {
    if (raf !== null) { cancelAnimationFrame(raf); raf = null; lastTime = 0; }
    if (still.matches) loadK = 1;
    current = target = still.matches ? 0 : progress();
    paint(current);
  }

  const intro = (start) => (now) => {
    loadK = clamp((now - start) / 1100);
    paint(current);
    if (loadK < 1) introRaf = requestAnimationFrame(intro(start));
  };

  still.addEventListener('change', onMode);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onMode();
  if (!still.matches) introRaf = requestAnimationFrame(intro(performance.now()));

  return {
    setPrices(list, nextBox) {
      box = nextBox;
      towers = list.map((t, i) => ({
        els: [...root.querySelectorAll(`[data-tower="${t.name}"]`)],
        price: t.price,
        from: 0.19 + i * 0.062,
        drop: 700 - t.top,
        last: -1,
      }));
      paint(current);
    },
    destroy() {
      if (raf !== null) cancelAnimationFrame(raf);
      cancelAnimationFrame(introRaf);
      still.removeEventListener('change', onMode);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    },
  };
}
