import { useState } from 'react';
import { loadHistory, loadVersion } from '../lib/sync.js';
import { plural } from '../lib/format.js';

const when = (ms) => new Date(ms).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// Прошлые сохранения общего списка: можно вернуть то, что удалили случайно
export default function History({ onRestore, onError }) {
  const [versions, setVersions] = useState(null);
  const [asked, setAsked] = useState(0); // возврат со второго нажатия

  async function open(e) {
    setAsked(0);
    if (!e.currentTarget.open) return;
    setVersions(null);
    try { setVersions(await loadHistory()); } catch { setVersions([]); onError(); }
  }
  async function restore(rev) {
    if (asked !== rev) return setAsked(rev);
    setAsked(0);
    try {
      const old = await loadVersion(rev);
      if (!old) throw new Error('not-found');
      onRestore(old);
    } catch {
      onError();
    }
    return undefined;
  }

  return (
    <details onToggle={open}>
      <summary>Вернуть удалённое</summary>
      {!versions && <p>Загружаю…</p>}
      {versions?.length === 0 && <p>Прошлых списков пока нет.</p>}
      <ul className="history">
        {versions?.map((v) => (
          <li key={v.rev}>
            <span>{when(v.at)}<b>{v.count} {plural(v.count, 'сладость', 'сладости', 'сладостей')}</b></span>
            <button className="btn quiet" onClick={() => restore(v.rev)}>{asked === v.rev ? 'Точно вернуть?' : 'Вернуть'}</button>
          </li>
        ))}
      </ul>
    </details>
  );
}
