import { useEffect, useRef, useState } from 'react';
import { MAX_MARKUP, newId, nextColor, parseCatalogFile, sellPrice } from '../lib/catalog.js';
import { isEmbedded } from '../lib/env.js';
import { formatNumber, parsePrice, priceToInput } from '../lib/format.js';
import { inlinePhotos, readPhoto } from '../lib/photo.js';
import History from './History.jsx';
import { BoxRow, ExtraRow, SweetRow } from './ManageRows.jsx';
import Field from './Field.jsx';
import GroupSelect from './GroupSelect.jsx';
import { groupChoices, searchSweets } from '../lib/groups.js';

const HELLO = 'Впишите название и свою цену, без наценки. Всё сохраняется само.';
const BAD_PRICE = 'Впишите цену цифрами, например 8 или 8,50.';

// «Мои сладости»: добавить, поменять цену, убрать
export default function MySweets({ open, onClose, catalog, sync, update }) {
  const dialog = useRef(null);
  const nameInput = useRef(null);
  const [message, setMessage] = useState(HELLO);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [group, setGroup] = useState(''); // остаётся выбранным: удобно добавлять подряд
  const [photo, setPhoto] = useState(''); // фото для новой сладости
  const [reading, setReading] = useState(false);
  const [query, setQuery] = useState('');
  const [fresh, setFresh] = useState(''); // только что добавленная строка подсвечивается
  const [expanded, setExpanded] = useState('');

  useEffect(() => {
    const d = dialog.current;
    if (open && !d.open) {
      d.showModal();
      if (window.matchMedia('(pointer:fine)').matches) nameInput.current.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  function save(change, text = 'Сохранено.') {
    setMessage(update(change) ? text : 'Браузер не дал сохранить список. Сохраните копию в файл внизу.');
  }
  const patch = (list, id, fields, text) =>
    save((c) => ({ ...c, [list]: c[list].map((x) => (x.id === id ? { ...x, ...fields } : x)) }), text);
  const remove = (list, item) =>
    save((c) => ({ ...c, [list]: c[list].filter((x) => x.id !== item.id) }), `Удалено: ${item.name}.`);
  const append = (list, item) => {
    const id = newId(catalog[list]);
    setFresh(id);
    save((c) => ({ ...c, [list]: [...c[list], { id, ...item }] }), 'Добавлено. Впишите название и цену.');
  };

  function addSweet(e) {
    e.preventDefault();
    const title = name.trim();
    const value = parsePrice(price);
    if (!title) return setMessage('Впишите название.');
    if (!(value > 0)) return setMessage(BAD_PRICE);
    const same = catalog.sweets.find((s) => s.name.trim().toLowerCase() === title.toLowerCase());
    const { sample, hidden, ...known } = same || {};
    const picture = photo ? { photo } : {};
    const sweet = same
      ? { ...known, ...picture, price: value, group: group || known.group }
      : { id: newId(catalog.sweets), name: title, price: value, group, art: 'bar', color: nextColor(catalog.sweets.length), ...picture };
    const inBox = formatNumber(sellPrice(value, catalog.markup));
    const cost = `${formatNumber(value)} ${catalog.currency}. В боксе будет ${inBox}`;
    save(
      (c) => ({ ...c, sweets: [sweet, ...c.sweets.filter((s) => s.id !== sweet.id)] }),
      same ? `«${same.name}» уже есть, цена теперь ${cost}.` : `Добавлено: ${title}, ${cost}.`,
    );
    setFresh(sweet.id);
    setName('');
    setPrice('');
    setPhoto('');
    setQuery('');
    nameInput.current.focus();
  }

  function setMarkup(text) {
    const markup = parsePrice(text.replace('%', ''));
    if (!(markup <= MAX_MARKUP)) return setMessage(`Нужно число от 0 до ${MAX_MARKUP}, например 30.`);
    return save((c) => ({ ...c, markup }), `Наценка на сладости теперь ${formatNumber(markup)}%.`);
  }

  const BAD_PHOTO = 'Это фото не открылось. Попробуйте JPG или PNG.';
  async function pickPhoto(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setReading(true);
    try {
      setPhoto(await readPhoto(file));
      setMessage('Фото готово. Впишите название и цену и нажмите «Добавить».');
    } catch {
      setMessage(BAD_PHOTO);
    }
    setReading(false);
  }

  async function changePhoto(id, file) {
    try {
      patch('sweets', id, { photo: await readPhoto(file) }, 'Фото добавлено.');
    } catch {
      setMessage(BAD_PHOTO);
    }
  }

  async function exportFile() {
    const text = `${JSON.stringify(await inlinePhotos(catalog), null, 2)}\n`;
    try {
      if (window.showSaveFilePicker) {
        const handle = await window.showSaveFilePicker({
          suggestedName: 'catalog.json',
          types: [{ description: 'Список сладостей', accept: { 'application/json': ['.json'] } }],
        });
        const w = await handle.createWritable();
        await w.write(text);
        await w.close();
        return setMessage('Файл сохранён.');
      }
    } catch (e) {
      if (e.name === 'AbortError') return setMessage('Файл не сохранён. Список в браузере на месте.');
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = 'catalog.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMessage('Файл catalog.json скачан.');
  }

  async function importFile(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const next = parseCatalogFile(await file.text());
    if (!next) return setMessage('В этом файле нет списка сладостей. Нужен catalog.json или catalog.js.');
    save(() => next, `Список загружен, сладостей: ${next.sweets.length}.`);
  }

  // общие для всех строк обработчики
  const rowProps = (list, item) => ({
    item,
    fresh: item.id === fresh,
    onPatch: (fields, text) => patch(list, item.id, fields, text),
    onRemove: () => remove(list, item),
    onMessage: setMessage,
  });
  const contact = (key) => ({
    value: catalog.contacts[key],
    onCommit: (v) => save((c) => ({ ...c, contacts: { ...c.contacts, [key]: v } })),
  });
  const groups = groupChoices(catalog.sweets);
  const shared = sync.mode === 'shared';
  const found = searchSweets(catalog.sweets, query);

  return (
    <dialog id="moi" aria-labelledby="mh" ref={dialog} onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="sheet">
        <div className="mtop">
          <h2 id="mh">Мои сладости</h2>
          <button className="x" aria-label="Закрыть" onClick={onClose}>×</button>
        </div>
        <form id="addform" autoComplete="off" onSubmit={addSweet}>
          <div className="addpic">
            <label className={photo ? 'has' : ''}>
              {photo ? <img src={photo} alt="Фото новой сладости" /> : <span>{reading ? 'Готовлю…' : <><b>+</b>Фото</>}</span>}
              <input className="vh" type="file" accept="image/*" aria-label={photo ? 'Заменить фото' : 'Добавить фото'} onChange={pickPhoto} />
            </label>
            {photo && <button type="button" aria-label="Убрать фото" onClick={() => setPhoto('')}>×</button>}
          </div>
          <label className="nm">Название<input ref={nameInput} maxLength={60} placeholder="Сникерс" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <GroupSelect value={group} choices={group && !groups.includes(group) ? [...groups, group] : groups} onChange={setGroup} />
          <label className="pr">Цена, {catalog.currency}<input inputMode="decimal" maxLength={9} placeholder="8" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
          <button className="btn" disabled={reading}>Добавить</button>
        </form>
        <div className="markup">
          <Field label="Наценка, %" inputMode="decimal" maxLength={6} value={priceToInput(catalog.markup)} onCommit={setMarkup} />
          <p>Прибавляется сама, когда сладость попадает в бокс. Например, {formatNumber(6)} превратится в {formatNumber(sellPrice(6, catalog.markup))}. Боксы и упаковка без наценки.</p>
        </div>
        <p className="msg" role="status">{message}</p>
        <SyncLine {...sync} />

        {catalog.sweets.length > 5 && (
          <label className="mfind">
            Найти в списке, всего {catalog.sweets.length}
            <input type="search" autoComplete="off" placeholder="Например, сникерс" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        )}
        {!found.length && query.trim() && <p className="msg">Такой сладости в списке нет.</p>}
        <div className="rows">
          {found.map((s) => (
            <SweetRow
              key={s.id}
              {...rowProps('sweets', s)}
              groups={groups}
              expanded={expanded === s.id}
              onExpand={() => setExpanded(expanded === s.id ? '' : s.id)}
              onPhoto={(file) => changePhoto(s.id, file)}
            />
          ))}
        </div>
        {catalog.sweets.some((s) => s.sample) && (
          <button className="btn quiet" id="nosample" onClick={() => save((c) => ({ ...c, sweets: c.sweets.filter((s) => !s.sample) }), 'Примеры убраны. Добавьте свои сладости.')}>Убрать все примеры</button>
        )}

        <details>
          <summary>Боксы: размеры и цены</summary>
          <div className="rows">
            {catalog.boxes.map((b) => <BoxRow key={b.id} {...rowProps('boxes', b)} only={catalog.boxes.length === 1} />)}
          </div>
          <button className="btn quiet" onClick={() => append('boxes', { name: 'Новый бокс', price: 0, capacity: 20 })}>Добавить бокс</button>
        </details>

        <details>
          <summary>Упаковка</summary>
          <div className="rows">
            {catalog.extras.map((x) => <ExtraRow key={x.id} {...rowProps('extras', x)} />)}
          </div>
          <button className="btn quiet" onClick={() => append('extras', { name: 'Новая упаковка', price: 0, look: '' })}>Добавить упаковку</button>
        </details>

        <details>
          <summary>Контакты и валюта</summary>
          <div className="shop">
            <Field label="Instagram, ник" placeholder="nik_magazina" maxLength={200} {...contact('instagram')} />
            <Field label="Telegram, ник" placeholder="nik" maxLength={200} {...contact('telegram')} />
            <Field label="WhatsApp, номер с кодом" placeholder="992901234567" inputMode="tel" maxLength={40} {...contact('whatsapp')} />
            <Field label="Валюта" maxLength={12} value={catalog.currency} onCommit={(v) => save((c) => ({ ...c, currency: v || 'сомони' }))} />
            <Field label="Строка под кнопкой заказа" maxLength={140} value={catalog.note} onCommit={(note) => save((c) => ({ ...c, note }))} />
          </div>
        </details>

        {shared && (
          <History
            onRestore={(old) => save((c) => ({ ...old, version: c.version }), `Список вернулся, сладостей: ${old.sweets.length}.`)}
            onError={() => setMessage('Не получилось открыть прошлые списки. Проверьте интернет.')}
          />
        )}

        <details>
          <summary>Копия в файл</summary>
          <p>{shared ? 'Список общий и хранится в базе. Файл пригодится как запасная копия.' : 'Список хранится в этом браузере на этом устройстве. Файл поможет перенести его на другое.'}</p>
          <div className="files">
            {!isEmbedded && <button className="btn quiet" onClick={exportFile}>Сохранить файл</button>}
            <label className="btn quiet">Загрузить из файла<input className="vh" type="file" accept=".json,.js" onChange={importFile} /></label>
          </div>
        </details>
      </div>
      <div className="mend">
        <button className="btn" onClick={() => { onClose(); setTimeout(() => document.getElementById('main').scrollIntoView()); }}>Готово, собрать бокс</button>
      </div>
    </dialog>
  );
}

const SYNC_TEXT = {
  ok: 'Список общий: изменения видят все.',
  saving: 'Сохраняю для всех…',
  offline: 'Нет связи. Сохраню для всех, как только появится интернет. Не закрывайте страницу.',
  'too-big': 'Не сохранилось: слишком большое фото или список. Попробуйте добавлять по одному.',
};

function SyncLine({ mode, status }) {
  if (status === 'no-db') return <p className="sync bad">База данных не подключена: изменения видны только в этом браузере.</p>;
  if (mode !== 'shared') return null;
  return <p className={`sync${status === 'offline' || status === 'too-big' ? ' bad' : ''}`} role="status">{SYNC_TEXT[status]}</p>;
}
