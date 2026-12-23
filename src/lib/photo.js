// Обрезает фото до квадрата и сжимает, чтобы список помещался в память браузера
const SIZE = 240;

export async function readPhoto(file) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  canvas
    .getContext('2d')
    .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  return canvas.toDataURL('image/webp', 0.8);
}

// Для копии в файл: фото из базы превращаются в данные внутри самого файла
export async function inlinePhotos(catalog) {
  const sweets = await Promise.all(catalog.sweets.map(async (s) => {
    if (!s.photo?.startsWith('api/')) return s;
    try {
      const blob = await (await fetch(s.photo)).blob();
      const photo = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      return { ...s, photo };
    } catch {
      return s;
    }
  }));
  return { ...catalog, sweets };
}
