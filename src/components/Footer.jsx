import Logo from './Logo.jsx';
import { contactLinks } from '../lib/order.js';
import { isStockPhoto } from '../lib/catalog.js';

export default function Footer({ contacts, sweets }) {
  return (
    <footer>
      <div className="wrap">
        <Logo city="#DCE9D1" />
        <ul>
          {contactLinks(contacts).map((c) => (
            <li key={c.id}><a href={c.profile} target="_blank" rel="noopener">{c.name}</a></li>
          ))}
        </ul>
        <a className="btn" href="#main">Собрать бокс</a>
        {/* источник требует лицензия CC BY-SA. Надпись исчезнет сама, когда у всех сладостей будут свои фото */}
        {sweets.some((s) => isStockPhoto(s.photo)) && (
          <details className="credit">
            <summary>О фото</summary>
            Фото шоколада: <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, лицензия{' '}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.ru" target="_blank" rel="noopener">CC BY-SA</a>, фон убран.
          </details>
        )}
      </div>
    </footer>
  );
}
