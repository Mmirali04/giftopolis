import { useEffect, useMemo, useRef } from 'react';
import HeroScene from './HeroScene.jsx';
import { createHeroEngine } from '../lib/heroEngine.js';
import { heroTowers } from '../lib/heroTowers.js';

const SPRINKLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37 + 6) % 100}%`,
  background: ['#BE1637', '#F2A9BA', '#F4C22B', '#2F7FA8', '#FFFDF6'][i % 5],
  '--r': `${(i * 51) % 180}deg`,
  animationDuration: `${14 + ((i * 5) % 11)}s`,
  animationDelay: `-${(i * 3.7) % 16}s`,
}));

// Прокрутка вниз складывает город в коробку, вверх достаёт обратно.
// Движение идёт мимо состояния React: каждый кадр меняет только transform и opacity.
export default function Hero({ catalog }) {
  const root = useRef(null);
  const engine = useRef(null);
  const box = catalog.boxes[Math.min(1, catalog.boxes.length - 1)];
  const towers = useMemo(() => heroTowers(catalog.sweets, catalog.markup), [catalog.sweets, catalog.markup]);

  useEffect(() => {
    engine.current = createHeroEngine(root.current);
    return () => engine.current.destroy();
  }, []);

  useEffect(() => engine.current.setPrices(towers, box), [towers, box]);

  return (
    <header className="hero" id="top" ref={root}>
      <div className="stage">
        <svg className="far" viewBox="0 0 1600 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <path fill="#CBDDBD" d="M0 460V250h60v-70h70v110h50V120a45 45 0 0 1 90 0v150h40v-60h90v90h60V90l45-60 45 60v190h70v-90h80v60h60V150a60 60 0 0 1 120 0v130h50V70h90v180h40v-60a40 40 0 0 1 80 0v90h60V110l40-50 40 50v160h60v-80h90v60h60v210Z" />
        </svg>
        <div className="ground" aria-hidden="true" />
        <div className="sprk" aria-hidden="true">{SPRINKLES.map((style, i) => <i key={i} style={style} />)}</div>
        <HeroScene towers={towers} />
        <div className="bands">
          <section className="band first" data-a="0" data-b=".215">
            <h1><Words text="Город сладостей в одной коробке" /></h1>
            <p>Выбирайте сладости поштучно. Цена бокса считается сама, пока вы его собираете.</p>
            <a className="btn" href="#main">Собрать бокс</a>
          </section>
          <section className="band" data-a=".225" data-b=".68" aria-hidden="true">
            <p className="sum-line" data-hero="line" />
            <div className="count"><span data-hero="sum" /> <small>{catalog.currency}</small></div>
            <p>Положили сладость, цена выросла. Убрали, цена упала. Считать ничего не нужно.</p>
          </section>
          <section className="band punch" data-a=".7" data-b="1">
            <h2><Words text="Бант завязан. Теперь соберите свой" /></h2>
            <a className="btn" href="#main">Выбрать сладости</a>
          </section>
        </div>
      </div>
    </header>
  );
}

// Заголовок собирается по словам, а читается одной фразой
function Words({ text }) {
  const words = text.split(' ');
  return (
    <>
      <span className="vh">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}><span className="w" style={{ '--th': ((i / words.length) * 0.5).toFixed(3) }}>{w}</span>{' '}</span>
        ))}
      </span>
    </>
  );
}
