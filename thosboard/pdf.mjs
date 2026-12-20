import { getDocument, GlobalWorkerOptions, PDFDataRangeTransport } from './vendor/pdfjs/pdf.min.mjs';
import { pageScale } from './page-image.mjs';
export { compressPage } from './page-image.mjs';

GlobalWorkerOptions.workerSrc = new URL('./vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;

class LocalFileTransport extends PDFDataRangeTransport {
  constructor(file) {
    super(file.size, new Uint8Array(), true);
    this.file = file;
  }

  requestDataRange(begin, end) {
    this.file.slice(begin, end).arrayBuffer().then(buffer => {
      if (!this.aborted) this.onDataRange(begin, new Uint8Array(buffer));
    }).catch(error => {
      if (!this.aborted) this.onFailure(error);
    });
  }

  abort() {
    this.aborted = true;
  }
}

export function openPdf(file) {
  if (!file.size) throw new Error('El PDF està buit.');
  const range = new LocalFileTransport(file);
  const task = getDocument({
    range, disableStream: true, disableAutoFetch: true, isEvalSupported: false, useWasm: false,
  });
  const failure = new Promise((_, reject) => { range.onFailure = reject; });
  return {
    document: Promise.race([task.promise, failure]),
    withReadErrors: operation => Promise.race([operation, failure]),
    close: () => task.destroy(),
  };
}

export function drawPage(page, canvas) {
  const natural = page.getViewport({ scale: 1 });
  const scale = pageScale(natural.width, natural.height);
  const viewport = page.getViewport({ scale });
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const canvasContext = canvas.getContext('2d', { alpha: false });
  if (!canvasContext) throw new Error('El navegador no ha pogut obrir el llenç del PDF.');
  return page.render({ canvasContext, viewport, background: '#ffffff' });
}
