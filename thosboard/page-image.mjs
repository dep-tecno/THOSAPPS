import { MAX_FRAME_BYTES } from './session.mjs';

const TARGET_FRAME_BYTES = 320 * 1024;

export function pageScale(width, height) {
  return Math.min(2200 / Math.max(width, height),
    Math.sqrt(3000000 / (width * height)));
}

function encode(canvas, type, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality));
}

export async function compressPage(canvas) {
  const preferred = await encode(canvas, 'image/webp', 0.83);
  if (preferred?.size && preferred.size <= TARGET_FRAME_BYTES) return preferred;

  // Preserve resolution for zoom while trying a smaller encoding.
  const type = preferred?.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
  const compact = await encode(canvas, type, 0.72);
  if (compact?.size && compact.size <= TARGET_FRAME_BYTES) return compact;

  const fallback = [preferred, compact]
    .filter(image => image?.size && image.size <= MAX_FRAME_BYTES)
    .sort((first, second) => first.size - second.size)[0];

  let source = canvas;
  while (Math.max(source.width, source.height) > (fallback ? 1600 : 256)) {
    const smaller = document.createElement('canvas');
    smaller.width = Math.max(1, Math.floor(source.width * 0.75));
    smaller.height = Math.max(1, Math.floor(source.height * 0.75));
    smaller.getContext('2d').drawImage(source, 0, 0, smaller.width, smaller.height);
    source = smaller;
    const image = await encode(source, type, 0.78);
    if (image?.size && image.size <= MAX_FRAME_BYTES && (!fallback || image.size < fallback.size)) return image;
  }
  if (fallback) return fallback;
  throw new Error('No s’ha pogut comprimir la pàgina.');
}
