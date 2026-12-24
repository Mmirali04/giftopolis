// Один список на всех. Правка видна сразу, потом уходит в базу.
// Если кто-то успел раньше, правка повторяется поверх его списка, и ничего не теряется.
import { baseCatalog, editedCatalog, saveCatalog, sanitizeCatalog } from './catalog.js';
import { isLive } from './env.js';

const API = 'api/catalog';
const CACHE = 'giftopolis.shared'; // последний увиденный общий список, если нет интернета
const POLL = 8000;
const RETRY = 5000;
const IDLE = 5 * 60 * 1000; // если на сайте ничего не делают, базу не спрашиваем: у бесплатного тарифа есть лимит

async function request(url, options) {
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15000), ...options });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  return { status: res.status, data: isJson ? await res.json() : null };
}

export const loadHistory = async () => (await request(`${API}?history=1`)).data?.history ?? [];
export const loadVersion = async (rev) => sanitizeCatalog((await request(`${API}?version=${rev}`)).data?.catalog);

function readCache() {
  try { return sanitizeCatalog(JSON.parse(localStorage.getItem(CACHE))); } catch { return null; }
}
function writeCache(catalog) {
  try { localStorage.setItem(CACHE, JSON.stringify(catalog)); } catch { /* обойдёмся без копии */ }
}

// onChange({ catalog, mode, status })
// mode: 'shared' общий список, 'local' только этот браузер
// status: 'ok' | 'saving' | 'offline' | 'too-big' | 'no-db'
export function createSync(onChange) {
  let mode = null;
  let status = 'ok';
  let server = null; // { rev, catalog } как в базе
  let shown = null; // список на экране: база и ещё не отправленные правки
  let pending = [];
  let busy = false;
  let stopped = false;
  let retry = 0;

  let last = {};
  const emit = () => {
    if (stopped || (last.catalog === shown && last.mode === mode && last.status === status)) return;
    last = { catalog: shown, mode, status };
    onChange(last);
  };
  const apply = (catalog, changes) => changes.reduce((c, { change }) => change(c), catalog);

  function accept({ rev, catalog }) {
    server = { rev, catalog: sanitizeCatalog(catalog) || baseCatalog() };
    shown = apply(server.catalog, pending);
    if (rev) writeCache(server.catalog);
  }

  function goLocal(nextStatus) {
    mode = 'local';
    status = nextStatus;
    shown = editedCatalog() || baseCatalog();
    emit();
  }

  function goOffline() {
    status = 'offline';
    if (!mode) { // первый запуск без связи
      mode = 'shared';
      shown = readCache() || baseCatalog();
    }
    emit();
    clearTimeout(retry);
    if (!stopped) retry = setTimeout(run, RETRY);
  }

  async function pull() {
    const { status: code, data } = await request(server ? `${API}?rev=${server.rev}` : API);
    if (data?.error === 'no-db') { goLocal('no-db'); return false; }
    if (!data && code < 500 && !mode) { goLocal('ok'); return false; } // сервера нет: запуск на своём компьютере
    if (!data || data.error) throw new Error('server');
    mode = 'shared';
    if (data.same) return true;
    const first = !server;
    accept(data);
    // база ещё пустая: первым в неё попадает список, который правили в этом браузере
    const mine = first && !data.rev && editedCatalog();
    if (mine) {
      pending.unshift({ change: () => mine, seed: true });
      shown = apply(server.catalog, pending);
    }
    return true;
  }

  async function push() {
    const batch = [...pending];
    const { status: code, data } = await request(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rev: server.rev, catalog: apply(server.catalog, batch) }),
    });
    if (code === 409 && data?.catalog) {
      pending = pending.filter((p) => !p.seed); // начальный список уже положил кто-то другой
      return accept(data);
    }
    if (code === 413) {
      pending = pending.slice(batch.length);
      shown = apply(server.catalog, pending);
      status = 'too-big';
      return undefined;
    }
    if (code !== 200 || !data?.catalog) throw new Error('server');
    pending = pending.slice(batch.length);
    return accept(data);
  }

  // за раз работает только один обмен с сервером
  async function run() {
    if (busy || stopped || mode === 'local') return;
    busy = true;
    clearTimeout(retry);
    try {
      if (!(await pull())) return;
      if (status !== 'too-big') status = 'ok'; // об этом человек должен успеть прочитать
      while (pending.length && !stopped) {
        status = 'saving';
        emit();
        status = 'ok';
        await push();
      }
      emit();
    } catch {
      goOffline();
    } finally {
      busy = false;
    }
  }

  const onVisible = () => { if (!document.hidden) run(); };
  let active = Date.now();
  const onActive = () => {
    const slept = Date.now() - active > IDLE;
    active = Date.now();
    if (slept) run();
  };
  const timer = setInterval(() => { if (Date.now() - active < IDLE) onVisible(); }, POLL);
  const ACTIVITY = ['pointerdown', 'pointermove', 'keydown', 'scroll'];
  ACTIVITY.forEach((type) => window.addEventListener(type, onActive, { passive: true }));
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', run);
  // не дать закрыть страницу, пока правка не ушла
  const onLeave = (e) => { if (mode === 'shared' && pending.length) e.preventDefault(); };
  window.addEventListener('beforeunload', onLeave);

  // сервер есть на размещённом сайте и при npm run dev (см. vite.config.js), в остальных случаях ответа не ждём
  if (!isLive && !import.meta.env.DEV) goLocal('ok');
  else run();

  return {
    // вернёт false, если правку не удалось сохранить в браузере
    update(change) {
      if (mode === 'local') {
        shown = { ...change(shown), updated: Date.now() };
        emit();
        return saveCatalog(shown);
      }
      pending.push({ change });
      shown = change(shown);
      if (status !== 'offline') status = 'saving';
      emit();
      // если обмен уже идёт, он сам заберёт новую правку или её подхватит следующий
      if (!busy) run(); else setTimeout(run, 300);
      return true;
    },
    stop() {
      stopped = true;
      clearInterval(timer);
      ACTIVITY.forEach((type) => window.removeEventListener(type, onActive));
      clearTimeout(retry);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', run);
      window.removeEventListener('beforeunload', onLeave);
    },
  };
}
