const messages = {
  invalid: 'No s’ha pogut llegir el Word. Comprova que sigui un fitxer .docx vàlid.',
  protected: 'Si el Word té contrasenya o és un .doc antic, desa’n una còpia .docx sense contrasenya.',
  size: 'Aquest Word és massa gran per al conversor. Exporta’l a PDF i obre el PDF.',
  fonts: 'No s’han pogut carregar les tipografies de THOSBOARD. Torna-ho a provar.',
  layout: 'No s’ha pogut preparar aquest Word. Prova d’exportar-lo a PDF.',
  worker: 'No s’ha pogut iniciar el lector de Word. Torna-ho a provar o obre un PDF.',
};

export async function convertWord(file, signal) {
  signal.throwIfAborted();
  let worker;
  try {
    worker = new Worker(new URL('./vendor/word/worker.js', import.meta.url));
  } catch {
    throw new Error(messages.worker);
  }
  let abort;
  try {
    return await new Promise((resolve, reject) => {
      abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, { once: true });
      worker.onerror = worker.onmessageerror = () => reject(new Error(messages.worker));
      worker.onmessage = ({ data }) => {
        if (data.pdf?.length) resolve(new Blob([data.pdf], { type: 'application/pdf' }));
        else reject(new Error(messages[data.error] || messages.layout));
      };
      worker.postMessage(file);
    });
  } finally {
    signal.removeEventListener('abort', abort);
    worker.terminate();
  }
}
