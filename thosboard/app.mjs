import { openSession, randomCode } from './session.mjs';
import { createPageView } from './page-view.mjs?v=single-bar';
import { createInk } from './ink.mjs?v=toolbar';
import { convertWord } from './word.mjs?v=office97';
import { moveSlide, openPowerPoint } from './pptx.mjs?v=office97';
import { compressPage } from './page-image.mjs';

const el = id => document.getElementById(id);
// After compacting labels, fit even very narrow windows without a second row.
// The transform leaves the observed layout widths unchanged.
const toolbar = el('toolbar');
const fitToolbar = new ResizeObserver(() => {
  const width = toolbar.offsetWidth;
  const available = toolbar.parentElement.clientWidth;
  toolbar.style.transform = width > available ? `scale(${available / width})` : '';
});
fitToolbar.observe(toolbar.parentElement);
fitToolbar.observe(toolbar);

const status = message => { el('status').textContent = message; };
const warning = message => { el('error').textContent = message; };
const canvas = el('canvas');
const image = el('page-image');
const useFirebase = new URLSearchParams(location.search).get('transport') !== 'webrtc';
const pageInk = new Map();
let inkPage;
const ink = createInk(el, (strokes, preview) => {
  if (inkPage === undefined) return;
  pageInk.set(inkPage, strokes);
  if (latestPage?.[1] === inkPage) session?.updateInk(strokes, preview);
});
const view = createPageView(el, state => {
  currentView = state;
  if (latestPage) session?.updateView(state);
}, ink);

let session;
let mode;
let imageUrl;
let pdf;
let filePreparation;
let slides;
let slideStep = 0;
let displayedStep = 0;
let documentProxy;
let pageNumber = 1;
let renderTask;
let renderQueue = Promise.resolve();
let generation = 0;
let connectionTimer;
let currentCode;
let latestPage;
let currentView;

function clearPage() {
  view.clear();
  ink.clear();
  inkPage = undefined;
  image.removeAttribute('src');
  if (imageUrl) URL.revokeObjectURL(imageUrl);
  imageUrl = undefined;
  image.hidden = true;
  el('student-page').textContent = '';
  el('student-page').hidden = true;
  el('stage').hidden = true;
}

function showPage(blob, { page, total, view: state }) {
  clearTimeout(connectionTimer);
  warning('');
  clearPage();
  imageUrl = URL.createObjectURL(blob);
  image.src = imageUrl;
  image.alt = `Pàgina ${page} del document compartit`;
  el('student-page').textContent = `${page} / ${total}`;
  el('student-page').hidden = false;
  image.hidden = false;
  el('stage').hidden = false;
  view.show(image, state);
}

function showCount(count) {
  el('count').textContent = count;
}

async function connect(code, teacher) {
  const connectSession = useFirebase
    ? (await import('./firebase-session.mjs')).openFirebaseSession
    : openSession;
  el('host-collision').hidden = el('student-collision').hidden = true;
  return connectSession(code, teacher, {
    status, warning, clearPage, page: showPage, count: showCount,
    view: state => view.follow(state),
    ink: (strokes, preview) => ink.show(strokes, preview),
    collision: found => {
      el(teacher ? 'host-collision' : 'student-collision').hidden = !found;
      if (found && !teacher) clearTimeout(connectionTimer);
    },
  });
}

function showCode(code) {
  currentCode = code;
  el('session-code').textContent = code.slice(0, 3) + ' ' + code.slice(3);
}

async function enter(code, teacher) {
  if (mode) return;
  mode = teacher ? 'teacher' : 'student';
  el('host').disabled = el('join-button').disabled = true;
  el('lobby-error').textContent = '';
  try {
    if (!isSecureContext || location.protocol === 'file:') {
      throw new Error('Obre THOSBOARD des d’HTTPS o localhost.');
    }
    if (!useFirebase && !globalThis.RTCPeerConnection) {
      throw new Error('Obre THOSBOARD amb un navegador compatible amb WebRTC.');
    }
    status('');
    warning('');
    if (!teacher) status('Cercant la sessió del professor…');
    session = await connect(code, teacher);
    document.body.classList.add('presenting');
    el('lobby').hidden = true;
    el('board').hidden = el('leave').hidden = false;
    el('teacher').hidden = !teacher;
    showCode(code);
    if (teacher) {
      el('choose-file').focus();
    } else {
      connectionTimer = setTimeout(() => {
        warning(useFirebase
          ? 'Si encara esperes, comprova el codi i que el navegador tingui accés a Firebase.'
          : 'Si encara esperes, comprova el codi i que la xarxa permeti la connexió directa.');
      }, 20000);
    }
  } catch (error) {
    mode = undefined;
    el('host').disabled = el('join-button').disabled = false;
    el('lobby-error').textContent = error.message || 'No s’ha pogut obrir la sessió.';
  }
}

function updateNavigation() {
  const total = slides?.clicks.length ?? documentProxy?.numPages;
  const steps = slides?.clicks[pageNumber - 1] ?? 0;
  el('previous').disabled = !total || (pageNumber <= 1 && !slideStep);
  el('next').disabled = !total || (pageNumber >= total && slideStep >= steps);
  el('previous').setAttribute('aria-label', slides ? 'Pas anterior' : 'Pàgina anterior');
  el('next').setAttribute('aria-label', slides ? 'Pas següent' : 'Pàgina següent');
  el('teacher-page').textContent = total ? `${pageNumber} / ${total}` : '— / —';
  el('teacher-step').textContent = steps ? `Pas ${slideStep} de ${steps}` : '';
}

function move(direction) {
  if (!slides) return changePage(pageNumber + direction);
  const target = moveSlide(slides.clicks, pageNumber, slideStep, direction);
  if (target) changePage(...target);
}

function changePage(number, step = 0, firstFrame) {
  const deck = slides;
  const total = deck?.clicks.length ?? documentProxy?.numPages;
  if (!total || number < 1 || number > total) return;
  pageNumber = number;
  slideStep = step;
  updateNavigation();
  renderTask?.cancel();
  const current = ++generation;
  const source = pdf;
  const proxy = documentProxy;
  status(deck ? '' : 'Preparant la pàgina…');
  warning('');
  renderQueue = renderQueue.then(async () => {
    if (current !== generation) return;
    let page;
    try {
      if (deck) {
        const frame = firstFrame ?? await deck.draw(number, step);
        if (current !== generation) return;
        canvas.width = frame.width;
        canvas.height = frame.height;
        canvas.getContext('2d', { alpha: false }).drawImage(frame, 0, 0);
      } else {
        page = await source.withReadErrors(proxy.getPage(number));
        if (current !== generation) return;
        renderTask = pdfModule.drawPage(page, canvas);
        await source.withReadErrors(renderTask.promise);
      }
      if (current !== generation) return;
      canvas.hidden = el('stage').hidden = false;
      latestPage = undefined;
      displayedStep = step;
      // The canvas and its overlay keep the same coordinates within a slide.
      if (!deck || inkPage !== number) {
        currentView = { zoom: 1, rotation: 0, x: 0, y: 0 };
        inkPage = number;
        ink.show(pageInk.get(number));
        view.show(canvas);
      }
      const blob = await compressPage(canvas);
      if (current !== generation) return;
      latestPage = [blob, number, total];
      session?.publish(...latestPage, currentView, pageInk.get(number));
      status('');
    } finally {
      renderTask = undefined;
      page?.cleanup();
    }
  }).catch(error => {
    if (current !== generation) return;
    console.error('THOSBOARD · Document', error);
    if (deck && inkPage !== undefined) {
      pageNumber = inkPage;
      slideStep = displayedStep;
      updateNavigation();
    }
    status('');
    warning('No s’ha pogut preparar aquesta pàgina del document.');
  });
}

let pdfModule;
el('choose-file').onclick = () => el('file').click();
el('file').onchange = async () => {
  let file = el('file').files[0];
  if (!file || !session) return;
  el('file').value = '';
  filePreparation?.abort();
  filePreparation = undefined;
  const word = /\.docx?$/i.test(file.name) || file.type === 'application/msword' ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const powerpoint = /\.pptx?$/i.test(file.name) || file.type === 'application/vnd.ms-powerpoint' ||
    file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  let prepared;
  if (word || powerpoint) {
    // Keep the current presentation and ink if preparation fails.
    const controller = new AbortController();
    filePreparation = controller;
    status(powerpoint ? 'Preparant el PowerPoint en aquest dispositiu…' : 'Preparant el Word en aquest dispositiu…');
    warning('');
    try {
      if (powerpoint) prepared = await openPowerPoint(file, controller.signal);
      else file = await convertWord(file, controller.signal);
      if (controller.signal.aborted) return prepared?.deck.close();
    } catch (error) {
      if (controller.signal.aborted) return;
      status('');
      warning(error.message);
      return;
    } finally {
      if (filePreparation === controller) filePreparation = undefined;
    }
  } else if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
    status('');
    warning('Tria un PDF, un Word (.doc o .docx) o un PowerPoint (.ppt o .pptx).');
    return;
  }
  pageInk.clear();
  latestPage = undefined;
  session.clear();
  const current = ++generation;
  renderTask?.cancel();
  const previous = pdf;
  slides?.close();
  slides = undefined;
  slideStep = 0;
  pdf = documentProxy = undefined;
  clearPage();
  canvas.hidden = true;
  updateNavigation();
  status(powerpoint ? 'Obrint el PowerPoint…' : word ? 'Obrint el Word…' : 'Obrint el PDF…');
  warning('');
  try {
    if (previous) await Promise.allSettled([previous.close()]);
    if (current !== generation) return prepared?.deck.close();
    if (prepared) {
      slides = prepared.deck;
      changePage(1, 0, prepared.first);
      return;
    }
    pdfModule ??= await import('./pdf.mjs');
    if (current !== generation) return;
    pdf = pdfModule.openPdf(file);
    const loaded = await pdf.document;
    if (current !== generation) return;
    documentProxy = loaded;
    changePage(1);
  } catch (error) {
    if (current !== generation) return;
    status('');
    if (word) warning('No s’ha pogut mostrar el Word. Prova d’exportar-lo a PDF.');
    else warning(error.name === 'PasswordException'
      ? 'Aquest PDF està protegit amb contrasenya. Obre’n una còpia desbloquejada.'
      : 'No s’ha pogut obrir el PDF. Comprova el fitxer i la memòria disponible.');
  }
};

el('previous').onclick = () => move(-1);
el('next').onclick = () => move(1);
el('host').onclick = () => void enter(randomCode(), true);
el('join').onsubmit = event => {
  event.preventDefault();
  const code = el('code').value.replace(' ', '');
  if (/^[0-9]{6}$/.test(code)) void enter(code, false);
};

el('new-code').onclick = async () => {
  if (!session || mode !== 'teacher') return;
  const previous = session;
  const oldCode = currentCode;
  const button = el('new-code');
  button.disabled = el('leave').disabled = true;
  let code;
  do { code = randomCode(); } while (code === oldCode);
  try {
    const next = await connect(code, true);
    session = next;
    showCount(0);
    warning('');
    showCode(code);
    if (latestPage) next.publish(...latestPage, currentView, pageInk.get(latestPage[1]));
    await previous.close();
  } catch {
    warning('No s’ha pogut canviar el codi de sessió.');
  } finally {
    button.disabled = el('leave').disabled = false;
  }
};

el('leave').onclick = async () => {
  const current = session;
  if (!current) return;
  session = undefined;
  filePreparation?.abort();
  slides?.close();
  slides = undefined;
  slideStep = 0;
  ++generation;
  clearTimeout(connectionTimer);
  renderTask?.cancel();
  const documentToClose = pdf;
  pdf = documentProxy = undefined;
  await Promise.allSettled([current.close(), documentToClose?.close(), renderQueue]);
  clearPage();
  canvas.hidden = true;
  canvas.width = canvas.height = 0;
  el('board').hidden = el('leave').hidden = el('teacher').hidden = true;
  el('lobby').hidden = false;
  el('host').disabled = el('join-button').disabled = false;
  el('file').value = '';
  showCount(0);
  updateNavigation();
  el(mode === 'teacher' ? 'host' : 'code').focus();
  latestPage = undefined;
  pageInk.clear();
  ink.select(undefined);
  document.body.classList.remove('presenting');
  mode = undefined;
};
