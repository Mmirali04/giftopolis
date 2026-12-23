import { useEffect, useState } from 'react';
import Logo from './Logo.jsx';
import { SHOW_HERO } from '../config.js';

export default function Nav({ onManage }) {
  const [solid, setSolid] = useState(!SHOW_HERO);

  // над первым экраном шапка прозрачная, дальше с фоном
  useEffect(() => {
    if (!SHOW_HERO) return undefined;
    const check = () => setSolid(window.scrollY > document.getElementById('top').offsetHeight - 90);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  return (
    <nav className={`nav${solid ? ' solid' : ''}`} aria-label="Главное меню">
      <div className="wrap">
        <Logo />
        <div className="acts">
          {onManage && <button className="btn quiet" onClick={onManage}>Мои сладости</button>}
          <a className="btn" href="#main">Собрать бокс</a>
        </div>
      </div>
    </nav>
  );
}
