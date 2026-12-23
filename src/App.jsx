import { useEffect, useState } from 'react';
import { useCatalog } from './hooks/useCatalog.js';
import { useBox } from './hooks/useBox.js';
import { useToast } from './hooks/useToast.js';
import { SHOW_HERO, SHOW_HOW_TO } from './config.js';
import { isOwner } from './lib/env.js';
import { formatMoney } from './lib/format.js';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Builder from './components/Builder.jsx';
import Order from './components/Order.jsx';
import HowTo from './components/HowTo.jsx';
import Footer from './components/Footer.jsx';
import MySweets from './components/MySweets.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [catalog, updateCatalog] = useCatalog();
  const { toast, show, hide } = useToast();
  const box = useBox(catalog);
  const [managing, setManaging] = useState(isOwner && window.location.hash === '#moi');
  const openManager = isOwner ? () => setManaging(true) : null;

  // пришли по ссылке на готовый бокс: сразу показываем чек
  useEffect(() => {
    if (window.location.hash.startsWith('#b=')) {
      document.getElementById('order')?.scrollIntoView({ behavior: 'instant' });
    }
    const pause = () => document.body.classList.toggle('paused', document.hidden);
    const openByHash = () => isOwner && window.location.hash === '#moi' && setManaging(true);
    document.addEventListener('visibilitychange', pause);
    window.addEventListener('hashchange', openByHash);
    return () => {
      document.removeEventListener('visibilitychange', pause);
      window.removeEventListener('hashchange', openByHash);
    };
  }, []);

  return (
    <>
      <a className="btn skip" href="#main">Сразу к сборке</a>
      <div className="env" aria-hidden="true" />
      <Nav onManage={openManager} />
      {SHOW_HERO && <Hero catalog={catalog} />}
      <main id="main" tabIndex={-1}>
        <Builder catalog={catalog} box={box} onManage={openManager} />
        <Order catalog={catalog} box={box} showToast={show} />
        {SHOW_HOW_TO && <HowTo />}
      </main>
      <Footer contacts={catalog.contacts} sweets={catalog.sweets} />
      {isOwner && (
        <MySweets
          open={managing}
          onClose={() => setManaging(false)}
          catalog={catalog}
          update={updateCatalog}
        />
      )}
      <Toast toast={toast} onHide={hide} />
      <Announcer text={`В боксе ${box.state.items.length}. Итого ${formatMoney(box.order.total, catalog.currency)}`} />
    </>
  );
}

// Сообщает итог программам чтения с экрана, когда человек перестал нажимать
function Announcer({ text }) {
  const [said, setSaid] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setSaid(text), 700);
    return () => clearTimeout(t);
  }, [text]);
  return <div className="vh" aria-live="polite">{said}</div>;
}
