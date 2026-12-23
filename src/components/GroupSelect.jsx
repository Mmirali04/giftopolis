import { useState } from 'react';

const NEW = '+new';

// Раздел выбирается из списка, а новый можно вписать
export default function GroupSelect({ value, choices, onChange }) {
  const [draft, setDraft] = useState(null);
  const options = value && !choices.includes(value) ? [value, ...choices] : choices;
  const finish = () => {
    const name = draft.trim();
    setDraft(null);
    if (!name) return;
    onChange(choices.find((g) => g.toLowerCase() === name.toLowerCase()) || name);
  };

  if (draft !== null) {
    return (
      <label className="grp">
        Новый раздел
        <input
          autoFocus
          maxLength={40}
          placeholder="Название раздела"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={finish}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault(); // не отправлять форму добавления раньше времени
            e.currentTarget.blur();
          }}
        />
      </label>
    );
  }
  return (
    <label className="grp">
      Раздел
      <select value={value} onChange={(e) => (e.target.value === NEW ? setDraft('') : onChange(e.target.value))}>
        <option value="">Без раздела</option>
        {options.map((g) => <option key={g} value={g}>{g}</option>)}
        <option value={NEW}>Новый раздел…</option>
      </select>
    </label>
  );
}
