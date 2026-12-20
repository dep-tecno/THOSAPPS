import { pageScale } from './page-image.mjs';

const errors = {
  invalid: 'No s’ha pogut obrir el PowerPoint. Comprova que sigui un .ppt o .pptx vàlid.',
  protected: 'Aquest PowerPoint està protegit. Obre’n una còpia sense contrasenya.',
  empty: 'Aquest PowerPoint no té cap diapositiva visible.',
  render: 'No s’ha pogut mostrar aquesta diapositiva. Prova d’exportar la presentació a PDF.',
  worker: 'No s’ha pogut iniciar el lector de PowerPoint. Torna-ho a provar.',
};

// Slides are one-based like PDF pages. Step zero is the view before the first click.
export function moveSlide(clicks, page, step, direction) {
  if (direction > 0) {
    if (step < clicks[page - 1]) return [page, step + 1];
    if (page < clicks.length) return [page + 1, 0];
  } else {
    if (step > 0) return [page, step - 1];
    if (page > 1) return [page - 1, clicks[page - 2]];
  }
}

async function rasterize(svg, width, height) {
  // Decode as an isolated image, never insert the slide's markup in the DOM.
  const image = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error(errors.render));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    const scale = pageScale(width, height);
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function openPowerPoint(file, signal) {
  signal.throwIfAborted();
  let worker;
  try {
    worker = new Worker(new URL('./vendor/pptx/worker.js?v=office97', import.meta.url));
  } catch {
    throw new Error(errors.worker);
  }
  // The presentation belongs to one worker. The app serializes page requests.
  let pending;
  function close() {
    worker.terminate();
    pending?.(new DOMException('Cancel·lat', 'AbortError'));
  }
  function request(data) {
    return new Promise((resolve, reject) => {
      pending = reject;
      worker.onerror = worker.onmessageerror = () => reject(new Error(errors.worker));
      worker.onmessage = ({ data }) => {
        pending = undefined;
        if (data.error) reject(new Error(errors[data.error]));
        else resolve(data);
      };
      worker.postMessage(data);
    });
  }
  signal.addEventListener('abort', close, { once: true });
  try {
    const { clicks, width, height } = await request({ file });
    if (![width, height].every(n => Number.isFinite(n) && n > 0)) throw new Error(errors.invalid);
    async function draw(page, step) {
      const { svg } = await request({ page, step });
      return rasterize(svg, width, height);
    }
    // Validate the first frame before replacing the previous presentation.
    const first = await draw(1, 0);
    signal.throwIfAborted();
    return { deck: { clicks, draw, close }, first };
  } catch (error) {
    close();
    throw error;
  } finally {
    signal.removeEventListener('abort', close);
  }
}
