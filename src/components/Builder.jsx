import { useEffect, useRef, useState } from 'react';
import BoxView from './BoxView.jsx';
import SizePicker from './SizePicker.jsx';
import Shelf from './Shelf.jsx';
import Extras from './Extras.jsx';
import Total from './Total.jsx';
import { plural } from '../lib/format.js';
import { SHOW_HERO } from '../config.js';

export default function Builder({ catalog, box, onManage }) {
  const Title = SHOW_HERO ? 'h2' : 'h1'; // на странице всегда один главный заголовок
  const section = useRef(null);
  const [inView, setInView] = useState(false);
  const look = useRef(null);
  const [stuck, setStuck] = useState(false);
  const { state, order } = box;
  const { currency } = catalog;
  const count = state.items.length;
  const hasSamples = [...catalog.sweets.filter((s) => !s.hidden), ...catalog.boxes].some((x) => x.sample);

  // нижняя панель с ценой на телефоне видна, только пока человек собирает бокс
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '-45% 0px -10% 0px' });
    io.observe(section.current);
    return () => io.disconnect();
  }, []);

  // коробка прилипла к верху экрана: она сдвинулась относительно полки рядом с ней
  useEffect(() => {
    const check = () => {
      const shift = look.current.getBoundingClientRect().top - look.current.parentElement.getBoundingClientRect().top;
      setStuck(shift > 1);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [count]);

  return (
    <section className={`build wrap${SHOW_HERO ? '' : ' first-screen'}`} aria-labelledby="bh" ref={section}>
      <header>
        <Title id="bh">Что положим?</Title>
        <p>Нажимайте на сладости или впишите количество. Цена посчитается сама.</p>
        {onManage && hasSamples && (
          <span className="sample">Есть сладости или боксы с ценой для примера. Поставьте свои в «Моих сладостях».</span>
        )}
      </header>
      <div className="grid">
        <div className={`look${count ? ' filled' : ''}${stuck ? ' stuck' : ''}`} ref={look}>
          <BoxView catalog={catalog} box={box} />
          <div className="meter">
            В боксе {count} {plural(count, 'сладость', 'сладости', 'сладостей')}
          </div>
          <div className="live-total">
            <Total value={order.total} currency={currency} />
            <a className="btn" href="#order">К чеку</a>
          </div>
        </div>
        <div className="pick">
          <SizePicker boxes={catalog.boxes} currency={currency} selected={state.box} onSelect={box.setBox} />
          <Shelf catalog={catalog} box={box} onManage={onManage} />
          <Extras catalog={catalog} box={box} />
        </div>
      </div>
      <div className={`bar${inView ? ' on' : ''}`}>
        <Total value={order.total} currency={currency} />
        <a className="btn" href="#order">К чеку</a>
      </div>
    </section>
  );
}
