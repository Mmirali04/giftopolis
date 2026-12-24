import { useState } from 'react';
import { parsePrice, priceToInput } from '../lib/format.js';

// Переводит к полю цены из чека и уведомлений
export const focusBoxPrice = () => document.getElementById('boxprice').focus();

// Боксы у всех разные, поэтому цену пустого бокса вписывают сами. Итог меняется сразу, пока печатают
export default function BoxPrice({ value, currency, onChange }) {
  const [draft, setDraft] = useState(null);

  const type = (e) => {
    const text = e.target.value.replace(/[^\d.,]/g, '');
    setDraft(text);
    const price = parsePrice(text.replace(/[.,]$/, '') || '0'); // «8,» это ещё 8
    if (price >= 0) onChange(price);
  };

  return (
    <>
      <h3><label htmlFor="boxprice">Цена бокса</label></h3>
      <div className="boxprice">
        <input
          id="boxprice"
          inputMode="decimal"
          autoComplete="off"
          maxLength={8}
          placeholder="Впишите цену"
          value={draft ?? (value ? priceToInput(value) : '')}
          onChange={type}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <span aria-hidden="true">{currency}</span>
      </div>
    </>
  );
}
