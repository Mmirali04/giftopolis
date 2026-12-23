import { memo } from 'react';
import { artMarkup } from '../lib/art.js';
import { isStockPhoto } from '../lib/catalog.js';

// Фото сладости или нарисованная картинка
function Art({ item }) {
  if (item.photo) return <img className={`art ${isStockPhoto(item.photo) ? 'cutout' : 'photo'}`} src={item.photo} alt="" draggable={false} />;
  return (
    <svg
      className="art"
      viewBox="0 0 100 100"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: artMarkup(item.art, item.color) }}
    />
  );
}

export default memo(
  Art,
  (a, b) => a.item.photo === b.item.photo && a.item.art === b.item.art && a.item.color === b.item.color,
);
