import { useEffect, useRef } from 'react';
import { reducedMotion } from '../lib/env.js';

const STEPS = [
  ['Соберите', 'Впишите цену бокса, положите сладости и добавьте упаковку. Цена видна всё время.'],
  ['Отправьте', 'Кнопка под чеком скопирует заказ: состав, количество и сумму. Останется вставить его в чат.'],
  ['Получите ответ', 'Мы увидим ваш бокс точно таким, каким вы его собрали, и договоримся о дне и доставке.'],
];

// Лента: петлями над шагами на широком экране, волной слева на телефоне
function ribbonPath(w, h) {
  if (w < 60) {
    let d = 'M12 8';
    for (let y = 8, side = 14; y < h - 60; y += 60, side = -side) d += `q${side} 30 0 60`;
    return d;
  }
  const u = w / 3;
  return `M-${window.innerWidth} 60H0C${u * 0.3} 60 ${u * 0.4} 130 ${u * 0.7} 110S${u * 0.75} 10 ${u * 0.55} 30 ${u * 0.8} 140 ${u * 1.3} 90 ${u * 1.7} 130 ${u * 2} 110 ${u * 2.05} 10 ${u * 1.85} 30 ${u * 2.1} 140 ${u * 2.6} 90 ${u * 3.1} 60 ${w + window.innerWidth} 60`;
}

export default function HowTo() {
  const list = useRef(null);
  const svg = useRef(null);
  const path = useRef(null);

  useEffect(() => {
    let last = -1;
    const draw = () => {
      const r = list.current.getBoundingClientRect();
      const narrow = svg.current.clientWidth < 60;
      const distance = Math.min(window.innerHeight * 0.7, 620) + (narrow ? r.height * 0.5 : 0);
      const d = reducedMotion() ? 1 : Math.min(1, Math.max(0, (window.innerHeight * 0.95 - r.top + 120) / distance));
      if (d === last) return;
      last = d;
      svg.current.style.setProperty('--d', d);
    };
    const shape = () => {
      const { clientWidth: w, clientHeight: h } = svg.current;
      path.current.setAttribute('d', ribbonPath(w, h));
      path.current.style.strokeWidth = w < 60 ? 9 : '';
      draw();
    };
    const resize = new ResizeObserver(shape);
    resize.observe(list.current);
    window.addEventListener('scroll', draw, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', draw);
    };
  }, []);

  return (
    <section className="how wrap" aria-labelledby="hh">
      <h2 id="hh">Как заказать</h2>
      <div className="steps" ref={list}>
        <svg className="rib" aria-hidden="true" ref={svg}><path pathLength="1" ref={path} /></svg>
        <ol>
          {STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
