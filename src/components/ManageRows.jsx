import { useEffect, useState } from 'react';
import Art from './Art.jsx';
import Field from './Field.jsx';
import GroupSelect from './GroupSelect.jsx';
import { ART_KINDS } from '../lib/art.js';
import { parsePrice, priceToInput } from '../lib/format.js';

const LOOKS = [['', 'Без рисунка'], ['ribbon', 'Лента'], ['card', 'Открытка с текстом'], ['filler', 'Наполнитель']];

export function SweetRow({ item, groups, fresh, expanded, onExpand, onPhoto, onPatch, onRemove, onMessage }) {
  return (
    <div className={`r${item.hidden ? ' off' : ''}${fresh ? ' fresh' : ''}`}>
      <div className="pc"><Art item={item} /></div>
      <NameAndPrice item={item} min={0.01} onPatch={onPatch} onMessage={onMessage} />
      <button className="x" aria-expanded={expanded} aria-label={`Фото и настройки: ${item.name}`} onClick={onExpand}>⋯</button>
      <DeleteButton item={item} onRemove={onRemove} onMessage={onMessage} />
      {expanded && (
        <div className="more">
          <label className="ph">
            {item.photo ? 'Другое фото' : 'Своё фото'}
            <input className="vh" type="file" accept="image/*" onChange={(e) => { if (e.target.files[0]) onPhoto(e.target.files[0]); e.target.value = ''; }} />
          </label>
          {item.photo ? (
            <button className="ph" onClick={() => onPatch({ photo: undefined })}>Убрать фото</button>
          ) : (
            <>
              <label>Рисунок<Select options={ART_KINDS} value={item.art} onChange={(art) => onPatch({ art })} /></label>
              <input type="color" aria-label="Цвет рисунка" value={item.color} onChange={(e) => onPatch({ color: e.target.value })} />
            </>
          )}
          <GroupSelect value={item.group} choices={groups} onChange={(group) => onPatch({ group }, group ? `«${item.name}» теперь в разделе «${group}».` : undefined)} />
          <label className="ck">
            <input type="checkbox" checked={!item.hidden} onChange={(e) => onPatch({ hidden: !e.target.checked || undefined })} />
            Есть в наличии
          </label>
          <DeleteButton wide item={item} onRemove={onRemove} onMessage={onMessage} />
        </div>
      )}
    </div>
  );
}

export function BoxRow({ item, fresh, only, onPatch, onRemove, onMessage }) {
  const setCapacity = (text) => {
    const n = /^\d+$/.test(text) ? Number(text) : -1;
    if (n < 0 || n > 200) return onMessage('Нужно число от 0 до 200. Это подсказка для клиента, положить можно и больше.');
    return onPatch({ capacity: n }, `Сохранено: ${item.name}.`);
  };
  return (
    <div className={`r nopic${fresh ? ' fresh' : ''}`}>
      <NameAndPrice item={item} min={0} onPatch={onPatch} onMessage={onMessage} />
      <Field label="Примерно сладостей" inputMode="numeric" maxLength={3} value={item.capacity} onCommit={setCapacity} />
      <DeleteButton item={item} blocked={only && 'Нужен хотя бы один бокс.'} onRemove={onRemove} onMessage={onMessage} />
    </div>
  );
}

export function ExtraRow({ item, fresh, onPatch, onRemove, onMessage }) {
  return (
    <div className={`r nopic${fresh ? ' fresh' : ''}`}>
      <NameAndPrice item={item} min={0} onPatch={onPatch} onMessage={onMessage} />
      <label>Вид на коробке<Select options={LOOKS} value={item.look} onChange={(look) => onPatch({ look })} /></label>
      <DeleteButton item={item} onRemove={onRemove} onMessage={onMessage} />
    </div>
  );
}

// Как только цену или название поменяли, это уже не пример
function NameAndPrice({ item, min, onPatch, onMessage }) {
  const setName = (name) => {
    if (!name) return onMessage('Название не может быть пустым.');
    return onPatch({ name, sample: undefined }, `Сохранено: ${name}.`);
  };
  const setPrice = (text) => {
    const price = parsePrice(text);
    if (!(price >= min)) return onMessage('Цена не поменялась. Нужны цифры, например 8 или 8,50.');
    return onPatch({ price, sample: undefined }, `Сохранено: ${item.name}.`);
  };
  return (
    <>
      <Field className="nm" label={item.sample ? 'Название, пример' : 'Название'} maxLength={60} value={item.name} onCommit={setName} />
      <Field label="Цена" inputMode="decimal" maxLength={9} value={priceToInput(item.price)} onCommit={setPrice} />
    </>
  );
}

function Select({ options, value, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  );
}

// Удаляет со второго нажатия
function DeleteButton({ item, wide, blocked, onRemove, onMessage }) {
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (!sure) return undefined;
    const t = setTimeout(() => setSure(false), 3500);
    return () => clearTimeout(t);
  }, [sure]);

  const click = () => {
    if (blocked) return onMessage(blocked);
    if (sure) return onRemove();
    setSure(true);
    return onMessage(`Удалить «${item.name}»? Нажмите ещё раз.`);
  };
  const label = wide ? (sure ? 'Точно удалить?' : 'Удалить') : sure ? '?' : '×';
  return <button className={wide ? 'del' : 'x xdel'} aria-label={wide ? undefined : `Удалить: ${item.name}`} onClick={click}>{label}</button>;
}
