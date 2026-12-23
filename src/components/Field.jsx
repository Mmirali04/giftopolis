import { useState } from 'react';

// Поле сохраняется, когда человек закончил печатать. Если onCommit ничего не поменял,
// вернётся прежнее значение
export default function Field({ label, className, value, onCommit, ...input }) {
  const [draft, setDraft] = useState(null);
  const commit = () => {
    if (draft !== null && draft.trim() !== String(value)) onCommit(draft.trim());
    setDraft(null);
  };
  return (
    <label className={className}>
      {label}
      <input
        {...input}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
    </label>
  );
}
