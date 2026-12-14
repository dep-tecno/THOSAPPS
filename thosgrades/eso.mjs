import { readWorkbook } from './xlsx.mjs';
import { importEso, levelNames, summarizeEso } from './eso-grades.mjs?v=eso-8';
import { createEsoActa } from './eso-acta-export.mjs?v=eso-10';

const root = document.querySelector('#main');
const actions = document.querySelector('#session-actions');
const privacy = document.querySelector('#privacy');
const number = new Intl.NumberFormat('ca', { maximumFractionDigits: 1 });
const levels = ['NA', 'AS', 'AN', 'AE'];
const ringLevels = ['AE', 'AN', 'AS', 'NA'];
const levelScores = { NA: 1, AS: 2, AN: 3, AE: 4 };
const levelColors = { NA: '#f17a70', AS: '#f1cf85', AN: '#55cbb4', AE: '#8aeba4' };
const pct = (a, b) => b ? `${number.format(a)} de ${number.format(b)} (${number.format(a * 100 / b)} %)` : '—';
const ui = { view: 'upload', tab: 'Acta', hidden: false, index: 0, band: null, query: '', subject: '',
  subjectResult: '', pair: null, detailSubject: '', selectedMatter: '', incidents: false, sort: 'acta', type: '',
  actScroll: [0, 0], actPageTop: 0, context: {} };
let session;
let mappingDraft = new Map();
let importSequence = 0;

function currentAcademicYear() {
  const date = new Date();
  const parts = new Intl.DateTimeFormat('ca', { timeZone: 'Europe/Madrid', year: 'numeric', month: 'numeric' })
    .formatToParts(date);
  const year = Number(parts.find(part => part.type === 'year').value);
  const month = Number(parts.find(part => part.type === 'month').value);
  const start = month >= 9 ? year : year - 1;
  return `${start}–${String(start + 1).slice(-2)}`;
}

function e(tag, attrs = {}, ...content) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (value !== undefined && value !== null) node.setAttribute(name, String(value));
  }
  node.append(...content.flat().filter(value => value != null));
  return node;
}
const button = (label, click, attrs = {}) => e('button', { type: 'button', onclick: click, ...attrs }, label);
const hint = value => e('p', { class: 'muted' }, value);
const panel = (...parts) => e('section', { class: 'panel' }, ...parts);
function field(label, control) { return e('label', {}, label, control); }
function select(options, value, update) {
  const control = e('select', { onchange: event => update(event.target.value) },
    options.map(([key, label]) => e('option', { value: key }, label)));
  control.value = value;
  return control;
}
function stat(label, value, click, pressed) {
  const content = [e('strong', {}, String(value)), e('span', {}, label)];
  return click ? button(content, click, { class: 'stat', 'aria-pressed': String(pressed) }) :
    e('div', { class: 'stat' }, content);
}
function table(labels, rows, act = false, regionLabel = act ? 'Acta interactiva · ESO' : 'Taula de resultats', full = false) {
  return e('div', { class: full ? 'full-subjects' : 'table-wrap', tabindex: full ? undefined : '0',
    role: 'region', 'aria-label': regionLabel },
    e('table', { class: act ? 'act' : '' },
      e('thead', {}, e('tr', {}, labels.map((label, index) => e('th', {
        scope: 'col', class: act && index === 0 ? 'sticky' : undefined,
      }, label)))),
      e('tbody', {}, rows.map(row => e('tr', {}, row.map((value, index) => e('td', {
        class: act && index === 0 ? 'sticky' : undefined,
        'data-label': full ? labels[index] : undefined,
      }, value)))))));
}
function num(value) { return value == null ? '—' : number.format(value); }
function normalized(value) { return String(value ?? '').normalize('NFC').toLocaleLowerCase('ca').normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/[.'’]/g, '').replace(/\s+/g, ' ').trim(); }
function numericStats(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  const n = sorted.length;
  if (!n) return { n: 0, average: null, median: null, deviation: null, min: null, max: null };
  const average = sorted.reduce((sum, value) => sum + value, 0) / n;
  const middle = Math.floor(n / 2);
  const median = n % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  const deviation = Math.sqrt(sorted.reduce((sum, value) => sum + (value - average) ** 2, 0) / n);
  return { n, average, median, deviation, min: sorted[0], max: sorted[n - 1] };
}
function levelStats(grades) { return numericStats(grades.map(grade => levelScores[grade.level])); }
function compactCode(value) { return normalized(value).replace(/[\s:._/-]/g, ''); }
const shortSubjectNames = {
  lc1: 'Ll. Cat.', ls1: 'Ll. Cast.', ia1: 'Ll. Estr.', ma1: 'Mat.',
  bg1: 'BG', fq1: 'FQ', td1: 'TD', cs1: 'CS:GH', mu1: 'Mús.', ep1: 'EPVA', ef1: 'Ed. Fís.',
  op1: 'Opt.', stem1: 'STEAM1', rc1: 'Rel.', cd1: 'CD', cp1: 'CP', cc1: 'CC', ce1: 'CE',
  lc2: 'Ll. Cat.', ls2: 'Ll. Cast.', ia2: 'Ll. Estr.', ma2: 'Mat.',
  bg2: 'BG', fq2: 'FQ', td2: 'TD', cs2: 'CS:GH', mu2: 'Mús.', ep2: 'EPVA', ef2: 'Ed. Fís.',
  op2: 'Opt.', stem2: 'STEAM2', vip2opt: 'EVP', rc2: 'Rel.', cd2: 'CD', cp2: 'CP', cc2: 'CC', ce2: 'CE',
  lc3: 'Ll. Cat.', ls3: 'Ll. Cast.', ia3: 'Ll. Estr.', ma3: 'Mat.',
  bg3: 'BG', fq3: 'FQ', td3: 'TD', cs3: 'CS:GH', mu3: 'Mús.', ep3: 'EPVA', ef3: 'Ed. Fís.',
  op3: 'Opt.', ccl3r: 'C. Clàss.', deut3: 'DEUT3', rc3: 'Rel.',
  lc4: 'Ll. Cat.', ls4: 'Ll. Cast.', ia4: 'Ll. Estr.', ma4: 'Mat.', cs4: 'CS:GH', ef4: 'Ed. Fís.',
  vc4: 'Valors', la4: 'Llatí', bg4: 'BG', fq4: 'FQ', te4: 'Tecn.', di4: 'Digit.', ci4: 'C. Cient.',
  em4: 'Empren.', eb4: 'Econ.', mu4: 'Mús.', ea4: 'E. Art.', ae4: 'Arts Esc.', fi4: 'Filo.',
  sl4: '2a Ll. Estr.', rc4: 'Rel.', cd4: 'CD', cp4: 'CP', cc4: 'CC', ce4: 'CE', sc4: 'SC',
  llcat: 'Ll. Cat.', lcat: 'Ll. Cat.', lcl: 'Ll. Cat.', llenguacatalanaieliteratura: 'Ll. Cat.',
  llcast: 'Ll. Cast.', lcast: 'Ll. Cast.', llenguacastellanaieliteratura: 'Ll. Cast.',
  llestr: 'Ll. Estr.', le: 'Ll. Estr.', llenguaestrangera: 'Ll. Estr.',
  '2allestr': '2a Ll. Estr.', segonallenguaestrangera: '2a Ll. Estr.',
  mat: 'Mat.', matematiques: 'Mat.', mata: 'Mat. A', matb: 'Mat. B',
  csgh: 'CS:GH', cs: 'CS:GH', gh: 'CS:GH', cienciessocialsgeografiaihistoria: 'CS:GH',
  edfis: 'Ed. Fís.', ef: 'Ed. Fís.', educaciofisica: 'Ed. Fís.',
  cien: 'Cièn.', ciencies: 'Cièn.', bg: 'BG', biologiaigeologia: 'BG', fq: 'FQ', fisicaiquimica: 'FQ',
  td: 'TD', tec: 'TD', tecnol: 'TD', tecnologiaidigitalitzacio: 'TD',
  arts: 'Arts', mu: 'Mús.', mus: 'Mús.', ev: 'EVP', evp: 'EVP', vip: 'EVP', epva: 'EVP',
  cve: 'CVE', evce: 'CVE', culturaivalorsetiques: 'CVE', educacioenvalorscivicsietics: 'CVE',
  rel: 'Rel.', religio: 'Rel.',
  tut: 'Tut.', ts: 'TS', pr: 'PR', sc: 'SC', p1: 'P1', p2: 'P2',
  tea: 'TEA', orie: 'ORIE', rmat: 'RMAT', stem: 'STEM', eco: 'ECO', opvip: 'OPVIP', llau: 'LLAU',
  comp: 'Comp.', opt: 'Opt.', optativa: 'Opt.', optatives: 'Opt.',
};
function abbreviatedHeader(field) {
  const candidates = [field.code, field.name, field.label].filter(Boolean);
  let short = '';
  for (const candidate of candidates) {
    const key = compactCode(candidate);
    if (shortSubjectNames[key]) { short = shortSubjectNames[key]; break; }
    if (/^llenguacatalana/.test(key)) { short = 'Ll. Cat.'; break; }
    if (/^llenguacastellana/.test(key)) { short = 'Ll. Cast.'; break; }
    if (/^llenguaestrangera/.test(key)) { short = 'Ll. Estr.'; break; }
    if (/^cien/.test(key)) { short = 'Cièn.'; break; }
    if (/^arts?/.test(key)) { short = 'Arts'; break; }
    if (/^optativ/.test(key)) { short = 'Opt.'; break; }
    if (/^projectep1/.test(key)) { short = 'P1'; break; }
    if (/^projectep2/.test(key)) { short = 'P2'; break; }
    if (/^treballdesintesi/.test(key)) { short = 'TS'; break; }
    if (/^projectederecerca/.test(key)) { short = 'PR'; break; }
    if (/^serveicomunitari/.test(key)) { short = 'SC'; break; }
    if (/^competenciestransversals/.test(key)) { short = 'Comp.'; break; }
    if (/^tecnologia/.test(key)) { short = 'TD'; break; }
    if (/^culturai?valors/.test(key) || /^educacioenvalors/.test(key)) { short = 'CVE'; break; }
  }
  short ||= field.code || field.label || 'Matèria';
  return e('abbr', { title: field.name || field.label || field.code || short }, short);
}
function nameOf(student, index) { return ui.hidden ? `Alumne ${index + 1}` : student.name || `Alumne ${index + 1}`; }
function allGrades(student) {
  return [...Object.values(student.grades), ...student.optatives, ...student.unassignedOptatives];
}
function gradesWithValues(student) { return allGrades(student).filter(grade => grade.level || grade.review); }
function gradeName(grade) { return grade.subject || grade.name || grade.label || grade.code || 'Matèria sense nom'; }
function gradeKey(grade) { return grade.optative ? `opt:${grade.code || 'unassigned'}` : `field:${grade.key}:${grade.qualifier || ''}`; }

function render(focus = false) {
  actions.hidden = !session;
  privacy.setAttribute('aria-pressed', String(ui.hidden));
  privacy.textContent = ui.hidden ? 'Mostra les dades personals' : 'Oculta les dades personals';
  const views = { upload, review, summary, studentView };
  root.replaceChildren(views[ui.view]());
  if (focus && ui.view === 'studentView') {
    root.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } else if (focus) root.focus();
}

function openView(view) { ui.view = view; render(true); }
function reset() {
  importSequence++;
  session = undefined;
  mappingDraft = new Map();
  Object.assign(ui, { view: 'upload', tab: 'Acta', hidden: false, index: 0, band: null, query: '', subject: '',
    subjectResult: '', pair: null, detailSubject: '', selectedMatter: '', incidents: false, sort: 'acta', type: '',
    actScroll: [0, 0], actPageTop: 0, context: {} });
  render(true);
}

function upload() {
  const status = e('p', { role: 'status', class: 'muted' });
  const input = e('input', { type: 'file', accept: '.xlsx', onchange: async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    const current = ++importSequence;
    input.disabled = true;
    status.textContent = 'Llegint l’acta…';
    try {
      if (!/\.xlsx$/i.test(file.name) || file.size > 12 * 1024 * 1024) throw Error('Tria un fitxer XLSX de fins a 12 MB.');
      const imported = importEso(await readWorkbook(await file.arrayBuffer()));
      if (current !== importSequence) return;
      session = imported;
      ui.context = { ...imported.context, year: imported.context.year || currentAcademicYear() };
      openView('review');
    } catch (error) {
      if (current !== importSequence) return;
      status.className = 'notice';
      status.textContent = error instanceof Error ? error.message : 'No s’ha pogut llegir el fitxer XLSX.';
      input.value = '';
      input.disabled = false;
    }
  } });
  return e('section', { class: 'intro' },
    e('h1', {}, 'Junta d’avaluació · ESO'),
    panel(e('div', { class: 'upload' }, field('Acta en format XLSX', input), status)),
    hint('El fitxer es llegeix al dispositiu. Les dades s’esborren de l’aplicació quan finalitzes la sessió o recarregues la pàgina.'));
}

function contextFields() {
  const inputs = [['year', 'Curs acadèmic'], ['group', 'Grup', 'Escriu el grup'],
    ['period', 'Avaluació', 'Escriu l’avaluació'], ['date', 'Data de la sessió']];
  return e('div', { class: 'fields act-context' }, inputs.map(([key, title, placeholder]) => {
    const input = e('input', { id: `eso-act-${key}`, type: key === 'date' ? 'date' : 'text', maxlength: '80',
      autocomplete: 'off', placeholder, oninput: event => { ui.context[key] = event.target.value; } });
    input.value = ui.context[key] ?? '';
    return field(title, input);
  }));
}

function displayedFields() {
  const seen = new Set();
  return session.fields.filter(field => !field.marker).filter(field => {
    if (seen.has(field.key)) return false;
    seen.add(field.key);
    return true;
  });
}

function unresolvedFields() {
  const seen = new Set();
  return session.fields.filter(field => !field.marker && !field.name && !seen.has(field.key) &&
    session.students.some(student => student.grades[field.key]?.level || student.grades[field.key]?.review))
    .filter(field => { seen.add(field.key); return true; });
}

function optativeMappings() {
  const mappings = new Map();
  for (const student of session.students) for (const grade of student.optatives) {
    if (!grade.code || !/^Optativa\s*\(/i.test(grade.subject)) continue;
    if (!mappings.has(grade.code)) mappings.set(grade.code, []);
    mappings.get(grade.code).push(grade);
  }
  return [...mappings].map(([code, grades]) => ({ code, grades }));
}

function setFieldName(key, name) {
  const value = name.trim();
  for (const field of session.fields.filter(item => item.key === key)) {
    field.name = value;
    field.label = value || field.code;
  }
  for (const student of session.students) {
    const grade = student.grades[key];
    if (grade) { grade.name = value; grade.label = value || grade.code; }
  }
}

function applyMappings() {
  for (const field of unresolvedFields()) {
    if (mappingDraft.has(`field:${field.key}`)) setFieldName(field.key, mappingDraft.get(`field:${field.key}`));
  }
  for (const { code, grades } of optativeMappings()) {
    if (!mappingDraft.has(`opt:${code}`)) continue;
    const subject = mappingDraft.get(`opt:${code}`).trim();
    for (const grade of grades) if (subject) grade.subject = subject;
  }
  mappingDraft.clear();
}

function codeNames() {
  return [...new Set([
    ...session.fields.map(field => field.name).filter(Boolean),
    ...allSubjects().map(subject => subject.name).filter(name => name && !/^Optativa\s*\(/i.test(name)),
  ])].sort((a, b) => a.localeCompare(b, 'ca'));
}

function issueSummary() {
  const unknownCodes = Object.keys(session.incidents.unknownValuesByCode);
  const counts = [
    [`Valors fora de l’escala${unknownCodes.length ? ` (${unknownCodes.join(', ')})` : ''}`, session.incidents.unknownValues],
    ['Qualificacions repetides a la mateixa columna', session.incidents.repeatedGrades],
    ['Qualificacions d’optativa sense codi', session.incidents.orphanOptativeLevels],
    ['Contingut d’optativa no interpretat', session.incidents.unknownOptatives],
  ].filter(([, count]) => count > 0);
  const missing = session.students.filter(student => student.issues.some(issue => issue.missing)).length;
  if (!counts.length && !missing) return null;
  return panel(e('h2', {}, 'Incidències'),
    hint('Les qualificacions pendents queden fora dels càlculs. Si només és dubtosa la matèria, la qualificació es conserva amb el codi original.'),
    counts.length ? table(['Incidència', 'Recompte'], counts) : null,
    missing ? hint(`Alumnes amb columnes sense cap nota i només codis amb guió: ${missing}. Consulta els balanços provisionals per revisar-los.`) : null);
}

function review() {
  const totals = summarizeEso(session);
  const fields = unresolvedFields();
  const mappings = optativeMappings();
  const unnamed = session.students.reduce((count, student) => count + student.unassignedOptatives.length +
    student.optatives.filter(grade => /^Optativa\s*\(/i.test(grade.subject)).length, 0);
  const pending = session.incidents.unknownValues + session.incidents.repeatedGrades + session.incidents.unknownOptatives;
  const names = codeNames();
  const content = [
    e('h1', {}, 'Revisa la importació'),
    e('div', { class: 'stats' }, stat('Alumnes llegits', session.students.length),
      stat('Qualificacions interpretades', totals.noteCount), stat('Optatives sense nom', unnamed),
      stat('Registres per revisar', pending)),
    panel(e('h2', {}, 'Dades de l’acta'),
      hint('Pots editar els quatre camps abans de continuar. Si el curs no figura al fitxer, es proposa l’actual.'),
      contextFields()),
  ];
  if (fields.length) content.push(panel(e('h2', {}, 'Revisa les matèries'),
    hint('Escriu el nom de les capçaleres que no s’han pogut identificar. La qualificació es manté a l’acta.'),
    e('datalist', { id: 'eso-subject-catalogue' }, names.map(value => e('option', { value }))),
    table(['Codi de l’acta', 'Nom de la matèria'], fields.map(column => {
      const control = e('input', { class: 'mapping-name', list: 'eso-subject-catalogue', maxlength: '120',
        'aria-label': `Nom de la matèria ${column.code}`, placeholder: 'Tria o escriu el nom',
        oninput: event => mappingDraft.set(`field:${column.key}`, event.target.value) });
      control.value = mappingDraft.get(`field:${column.key}`) || column.code;
      return [e('strong', {}, column.code), control];
    }))));
  if (mappings.length) content.push(panel(e('h2', {}, 'Revisa les optatives'),
    hint('Tria o escriu el nom de cada optativa identificada només per codi. Els codis i les qualificacions es conserven.'),
    e('datalist', { id: 'eso-optative-catalogue' }, names.map(value => e('option', { value }))),
    table(['Optativa sense nom', 'Nom de la matèria'], mappings.map(({ code, grades }) => {
      const control = e('input', { class: 'mapping-name', list: 'eso-optative-catalogue', maxlength: '120',
        'aria-label': `Nom de l’optativa ${code}`, placeholder: 'Tria o escriu el nom',
        oninput: event => mappingDraft.set(`opt:${code}`, event.target.value) });
      control.value = mappingDraft.get(`opt:${code}`) || '';
      return [e('div', {}, e('strong', {}, code), e('small', {}, ` · ${grades.length} registres`)), control];
    }))));
  content.push(panel(e('h2', {}, 'Escala de qualificació'),
    e('ul', { class: 'eso-level-legend' }, levels.map(code =>
      e('li', {}, levelBadge(code), levelNames[code]))),
    hint('Els espais en blanc i els codis amb guió sense nota no compten com a qualificació ni com a NA.')));
  content.push(button('Continua al resum', () => { applyMappings(); openView('summary'); }, { class: 'primary' }));
  const incidents = issueSummary();
  if (incidents) content.splice(content.length - 1, 0, incidents);
  return e('section', {}, content);
}

function levelBadge(code) {
  return e('span', { class: `eso-level eso-${code}`, title: levelNames[code] || 'Pendent de revisar' }, code || '—');
}
function gradeBadge(grade) {
  if (grade.level) return levelBadge(grade.level);
  return e('span', { class: grade.review ? 'review' : 'muted' },
    Array.isArray(grade.raw) ? 'Repetida' : grade.raw || '—');
}
function countLevels(grades) {
  const counts = { NA: 0, AS: 0, AN: 0, AE: 0 };
  for (const grade of grades) if (counts[grade.level] !== undefined) counts[grade.level]++;
  return counts;
}
function subjectPlot(levelCounts, total = levels.reduce((sum, code) => sum + levelCounts[code], 0)) {
  return e('ul', { class: 'plot', 'aria-label': 'Distribució dels nivells d’assoliment' }, levels.map(code =>
    e('li', { class: `eso-plot-${code}` }, e('span', {}, `${code} · ${levelNames[code]}`),
      e('meter', { min: 0, max: Math.max(1, total), value: levelCounts[code],
        'aria-label': `${code}: ${levelCounts[code]} de ${total}` }),
      e('strong', {}, String(levelCounts[code])))));
}
function allSubjects() { return summarizeEso(session).subjects; }

function subjectInsight(report) {
  const subjects = [...report.subjects].filter(subject => subject.count)
    .sort((a, b) => b.notAchieved - a.notAchieved ||
      b.notAchieved / b.count - a.notAchieved / a.count || a.name.localeCompare(b.name, 'ca'));
  const detail = e('div', { id: 'eso-subject-insight-detail', 'aria-live': 'polite' });
  const maxNA = Math.max(1, ...subjects.map(subject => subject.notAchieved));
  const controls = [];
  function show(subject) {
    ui.detailSubject = subject.key;
    controls.forEach(([key, control]) => control.setAttribute('aria-pressed', String(key === subject.key)));
    detail.replaceChildren(e('h3', {}, subject.name),
      hint(`${subject.count} qualificacions interpretades · ${pct(subject.notAchieved, subject.count)} amb NA`),
      subjectPlot(subject.levels, subject.count),
      e('div', { class: 'bar' },
        button('Veure les qualificacions a l’acta', () => openAct({ subject: subject.name })),
        button('Veure els alumnes amb NA', () => openAct({ subject: subject.name, subjectResult: 'NA' }),
          { disabled: subject.notAchieved ? undefined : '' })));
  }
  const rows = subjects.map(subject => {
    const control = button([e('strong', {}, subject.name),
      e('span', { class: 'subject-ratio' }, pct(subject.notAchieved, subject.count)),
      e('meter', { min: 0, max: maxNA, value: subject.notAchieved, 'aria-hidden': 'true' })],
    () => { show(subject); detail.scrollIntoView({ block: 'nearest' }); },
    { class: 'subject-bar', 'aria-controls': 'eso-subject-insight-detail', 'aria-pressed': 'false' });
    controls.push([subject.key, control]);
    return e('li', {}, control);
  });
  const current = subjects.find(subject => subject.key === ui.detailSubject);
  if (current) show(current);
  return panel(e('h2', {}, 'No assoliments per matèria'),
    subjects.length ? hint('Barres ordenades pel nombre de NA. Tria una matèria per veure com es reparteixen els nivells d’assoliment.') :
      hint('No hi ha qualificacions interpretades per matèria.'),
    subjects.length ? e('ul', { class: 'subject-bars', 'aria-label': 'Matèries ordenades pel nombre de NA' }, rows) : null,
    detail);
}

function allCompleteStudents() { return session.students.filter(student => !student.provisional); }
function openAct(filters = {}) {
  Object.assign(ui, { tab: 'Acta', band: null, query: '', subject: '', subjectResult: '', pair: null,
    incidents: false, sort: 'acta', actScroll: [0, 0] }, filters);
  render();
  root.querySelector('#eso-group-act-title')?.focus();
}

function groupContext() {
  const date = ui.context.date;
  const formattedDate = date ? new Intl.DateTimeFormat('ca', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date)) : '';
  return ['ESO', ui.context.year?.trim(), ui.context.group?.trim(), ui.context.period?.trim(), formattedDate]
    .filter(Boolean).join(' · ');
}

function downloadActa(status) {
  try {
    const file = createEsoActa(session, { context: ui.context, anonymize: ui.hidden });
    const group = ui.context.group?.replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim();
    const url = URL.createObjectURL(file);
    const link = e('a', { href: url, download: `Acta de la junta ESO${group ? ' - ' + group : ''}.docx`, hidden: '' });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    status.textContent = 'Acta preparada per descarregar.';
  } catch {
    status.textContent = 'No s’ha pogut generar el Word. Torna-ho a provar.';
  }
}

function summary() {
  const report = summarizeEso(session);
  const complete = session.students.length - report.studentsByBalance.provisional;
  const categories = [
    ['passed', 'Tot assolit'], ['some', '1–2 matèries amb NA'], ['many', '3 o més matèries amb NA'],
    ['provisional', 'Balanç provisional'],
  ];
  const bodies = { Acta: () => act(report), Matèries: () => subjects(report),
    'Distribució de notes': () => distribution(report), Optatives: () => bands(report),
    'Anàlisi del grup': () => analysis(report) };
  function switchTab(tab) { ui.tab = tab; render(true); }
  const overview = e('div', { class: 'stats balance-overview' }, categories.map(([key, label]) => {
    const total = report.studentsByBalance[key];
    return stat(label, key === 'provisional' ? `${total} de ${session.students.length}` : pct(total, complete),
      () => openAct({ band: ui.band === key ? null : key }), ui.band === key);
  }));
  const nan = session.students.reduce((sum, student) => sum + student.notAchieved, 0);
  const pending = session.students.filter(student => student.provisional).length;
  const openBalances = panel(e('h2', {}, 'Matèries amb no assoliment per alumne'),
    hint(`${complete} de ${session.students.length} alumnes tenen un balanç calculable a partir de les qualificacions llegibles.`),
    e('div', { class: 'stats failure-distribution' }, [0, 1, 2, 3, 4].map(count => {
      const matching = complete === 0 ? 0 : session.students.filter(student => !student.provisional &&
        Math.min(student.notAchieved, 4) === count).length;
      return stat(count === 0 ? 'Tot assolit' : count === 4 ? '4 o més NA' : `${count} NA`, pct(matching, complete),
        () => openAct({ band: count }), ui.band === count);
    })),
    e('div', { class: 'bar' },
      button('Veure qui té més NA', () => openAct({ sort: 'na' })),
      button('Veure els balanços provisionals', () => openAct({ band: 'provisional' }))));
  const exportStatus = e('p', { class: 'export-status muted', role: 'status' });
  return e('section', {},
    e('h1', {}, 'Resum del grup'), hint(groupContext()),
    button('Torna a la revisió', () => openView('review')),
    overview,
    e('details', { class: 'coverage' }, e('summary', {},
      `Cobertura de l’acta · ${session.students.length} alumnes · ${report.noteCount} qualificacions interpretades`),
      hint(`El fitxer pot representar un fragment de l’acta. ${pending} alumnes tenen dades per revisar i hi ha ${nan} qualificacions NA.`),
      hint('Les cel·les buides no s’interpreten com a NA.')),
    e('div', { class: 'group-insights' }, openBalances, subjectInsight(report)),
    e('nav', { class: 'tabs', 'aria-label': 'Vistes del grup' }, Object.keys(bodies).map(tab =>
      button(tab, () => switchTab(tab), { 'aria-pressed': String(ui.tab === tab) })),
    button('Genera l’acta', () => downloadActa(exportStatus), { class: 'primary acta-export',
      title: ui.hidden ? 'Descarrega el Word anonimitzat' : 'Descarrega el Word amb els noms de l’acta' })),
    exportStatus, bodies[ui.tab]());
}

function act(report) {
  const fields = displayedFields();
  const filter = e('input', { type: 'search', placeholder: ui.hidden ? 'Número d’alumne' : 'Nom o número d’acta' });
  filter.value = ui.query;
  const wrap = e('div');
  const matches = e('p', { class: 'muted', role: 'status' });
  const subjectNames = report.subjects.map(subject => subject.name);
  const fill = () => {
    const query = ui.query.toLocaleLowerCase('ca');
    let rows = session.students.map((student, index) => ({ student, index })).filter(({ student, index }) => {
      if (ui.band !== null) {
        if (typeof ui.band === 'number') {
          if (student.provisional || Math.min(student.notAchieved, 4) !== ui.band) return false;
        } else if (student.balance !== ui.band) return false;
      }
      if (ui.pair && !failedBoth(student, ui.pair, report.subjects)) return false;
      if (ui.subject && !allGrades(student).some(grade => gradeName(grade) === ui.subject &&
        (!ui.subjectResult || grade.level === ui.subjectResult))) return false;
      if (ui.incidents && !student.provisional) return false;
      return !query || `${nameOf(student, index)} ${ui.hidden ? '' : student.ordinal}`.toLocaleLowerCase('ca').includes(query);
    });
    if (ui.sort === 'na') rows.sort((a, b) => b.student.notAchieved - a.student.notAchieved || a.index - b.index);
    matches.textContent = `${rows.length} de ${session.students.length} alumnes`;
    const headers = ['Alumne/a', 'N.', 'No assolides', ...fields.map(abbreviatedHeader), 'Optatives'];
    const content = rows.map(({ student, index }) => [
      button(nameOf(student, index), () => {
        const current = wrap.firstElementChild;
        ui.actScroll = [current.scrollLeft, current.scrollTop];
        ui.actPageTop = window.scrollY;
        ui.index = index;
        openView('studentView');
      }, { class: 'link' }),
      ui.hidden ? String(index + 1) : student.ordinal,
      [String(student.notAchieved), student.provisional ? e('small', {}, 'Provisional') : null],
      ...fields.map(field => {
        const grade = student.grades[field.key];
        if (!grade) return '—';
        return e('div', {}, grade.level ? gradeBadge(grade) : gradeBadge(grade),
          grade.qualifier ? e('small', { class: 'eso-key' }, grade.qualifier) : null);
      }),
      student.optatives.length || student.unassignedOptatives.length ?
        e('div', {}, [...student.optatives, ...student.unassignedOptatives].map(grade =>
          e('div', {}, e('small', { class: 'cell-label' }, grade.subject), gradeBadge(grade)))) : '—',
    ]);
    const grid = table(headers, content, true, 'Acta interactiva · ESO');
    grid.classList.add('full-act');
    wrap.replaceChildren(grid);
    grid.scrollTo(...ui.actScroll);
  };
  filter.addEventListener('input', () => { ui.query = filter.value.trim(); ui.actScroll = [0, 0]; fill(); });
  const update = (key, value) => {
    ui[key] = value;
    ui.actScroll = [0, 0];
    fill();
  };
  fill();
  return panel(e('h2', { id: 'eso-group-act-title', tabindex: '-1' }, 'Acta interactiva'),
    e('div', { class: 'fields' }, field('Cerca', filter),
      field('Matèria', select([['', 'Totes'], ...subjectNames.map(name => [name, name])], ui.subject, value => update('subject', value))),
      field('Ordre', select([['acta', 'Ordre de l’acta'], ['na', 'Més matèries amb NA']], ui.sort, value => update('sort', value))),
      field('Registres', select([['', 'Tots'], ['pending', 'Amb balanç provisional']], ui.incidents ? 'pending' : '',
        value => update('incidents', Boolean(value))))),
    typeof ui.band === 'number' ? button(`Treu el filtre «${ui.band === 4 ? '4 o més' : ui.band} NA»`,
      () => { ui.band = null; render(); }) : ui.band ? button(`Treu el filtre «${balanceName(ui.band)}»`,
      () => { ui.band = null; render(); }) : null,
    ui.pair ? button(`Treu el filtre «NA a ${ui.pair.join(' i ')}»`, () => { ui.pair = null; render(); }) : null,
    ui.subjectResult ? button(`Mostra tots els nivells de ${ui.subject}`, () => { ui.subjectResult = ''; render(); }) : null,
    matches, wrap);
}

function balanceName(key) {
  return ({ passed: 'Tot assolit', some: '1–2 matèries amb NA', many: '3 o més matèries amb NA',
    provisional: 'Balanç provisional' })[key] || key;
}
function failedBoth(student, names, subjects) {
  return names.every(name => {
    const subject = subjects.find(item => item.name === name);
    if (!subject) return false;
    const grades = subject.grades.filter(item => item.student === student);
    return grades.length === 1 && grades[0].level === 'NA';
  });
}

function openSubject(key) {
  ui.selectedMatter = key;
  ui.tab = 'Matèries';
  render();
  root.querySelector('#eso-subject-profile-title')?.focus();
}
function subjects(report) {
  const selected = report.subjects.find(subject => subject.key === ui.selectedMatter);
  if (selected) return subjectProfile(selected);
  const rows = report.subjects.map(subject => [
    button(subject.name, () => openSubject(subject.key), { class: 'link' }), String(subject.count),
    String(subject.levels.NA), String(subject.levels.AS), String(subject.levels.AN), String(subject.levels.AE),
    pct(subject.levels.NA, subject.count),
  ]);
  return panel(e('h2', { id: 'eso-subject-list-title', tabindex: '-1' }, 'Resultats per matèria'),
    hint('Els recomptes inclouen les qualificacions llegibles de cada nivell. Tria una matèria per obrir-ne la fitxa.'),
    table(['Matèria', 'Notes', 'NA', 'AS', 'AN', 'AE', '% amb NA'], rows, false, 'Resultats per matèria', true));
}
function subjectProfile(subject) {
  const levelsForSubject = subject.levels;
  return panel(button('← Totes les matèries', () => { ui.selectedMatter = ''; render(); }),
    e('h2', { id: 'eso-subject-profile-title', class: 'subject-title', tabindex: '-1' }, subject.name),
    e('div', { class: 'stats' }, stat('Qualificacions llegibles', subject.count),
      stat('NA · No assoliment', pct(levelsForSubject.NA, subject.count)),
      stat('AS · Satisfactori', levelsForSubject.AS), stat('AN · Notable', levelsForSubject.AN),
      stat('AE · Excel·lent', levelsForSubject.AE)),
    e('div', { class: 'group-insights' },
      e('section', {}, e('h3', {}, 'Distribució dels nivells'), subjectPlot(levelsForSubject, subject.count)),
      e('section', {}, e('h3', {}, 'Qualificacions de la matèria'),
        table(['Alumne/a', 'Nivell'], subject.grades.map(({ student, level }) => [
          nameOf(student, session.students.indexOf(student)), levelBadge(level)])))),
    e('div', { class: 'bar' },
      button('Veure les qualificacions a l’acta', () => openAct({ subject: subject.name })),
      button('Veure els alumnes amb NA', () => openAct({ subject: subject.name, subjectResult: 'NA' }),
        { disabled: levelsForSubject.NA ? undefined : '' })));
}

function distribution(report) {
  const base = e('div');
  const draw = () => {
    const all = report.subjects.flatMap(subject => subject.grades.map(grade => ({ ...grade, optative: subject.optative })));
    const grades = all.filter(grade => !ui.type || (ui.type === 'optatives' ? grade.optative : !grade.optative));
    const counts = countLevels(grades);
    const total = levels.reduce((sum, code) => sum + counts[code], 0);
    base.replaceChildren(hint(`${total} qualificacions llegibles. Els resultats es mantenen com a nivells qualitatius, sense transformar-los en valors numèrics.`),
      e('div', { class: 'stats' }, levels.map(code => stat(`${code} · ${levelNames[code]}`, counts[code]))),
      subjectPlot(counts, total));
  };
  draw();
  return panel(e('h2', {}, 'Distribució de notes'),
    field('Tipus de matèria', select([['', 'Totes'], ['materies', 'Matèries'], ['optatives', 'Optatives']], ui.type,
      value => { ui.type = value; draw(); })), base);
}

function bands(report) {
  const subjects = report.subjects.filter(subject => subject.optative);
  return panel(e('h2', {}, 'Optatives'),
    hint('Les optatives es mostren amb els codis de l’acta i amb el nom assignat quan s’ha pogut identificar. No s’infereix una franja si no consta al fitxer.'),
    subjects.length ? table(['Optativa', 'Notes', 'NA', 'AS', 'AN', 'AE'], subjects.map(subject => [
      button(subject.name, () => openSubject(subject.key), { class: 'link' }), String(subject.count),
      ...levels.map(code => String(subject.levels[code])),
    ]), false, 'Resultats de les optatives', true) : hint('No s’han trobat qualificacions d’optatives interpretables.'));
}

function subjectPairs(subjects) {
  const matrix = subjects.map((_, index) => Array.from({ length: index }, () => ({ n: 0, bothNA: 0 })));
  for (let i = 1; i < subjects.length; i++) for (let j = 0; j < i; j++) {
    for (const student of session.students) {
      const left = subjects[j].grades.filter(grade => grade.student === student);
      const right = subjects[i].grades.filter(grade => grade.student === student);
      if (left.length !== 1 || right.length !== 1) continue;
      matrix[i][j].n++;
      if (left[0].level === 'NA' && right[0].level === 'NA') matrix[i][j].bothNA++;
    }
  }
  return matrix;
}
function naConcentration(students) {
  const counts = { some: 0, many: 0, provisional: 0 };
  for (const student of students) {
    if (!student.notAchieved) continue;
    counts[student.provisional ? 'provisional' : student.notAchieved <= 2 ? 'some' : 'many'] += student.notAchieved;
  }
  return counts;
}
function analysis(report) {
  const subjects = report.subjects.filter(subject => subject.count);
  const labels = levels.map(code => `${code} · ${levelNames[code]}`);
  const profileTable = subjects.length ? table(['Matèria', ...labels], subjects.map(subject => [
    e('div', { class: 'profile-name' }, button(subject.name, () => openSubject(subject.key), { class: 'link' }),
      e('small', {}, `${subject.count} ${subject.count === 1 ? 'qualificació' : 'qualificacions'}`)),
    ...levels.map(code => e('div', { class: `profile-bin eso-profile-${code}` },
      e('strong', {}, String(subject.levels[code])),
      e('span', { class: 'profile-plot', 'aria-hidden': 'true' },
        e('meter', { min: 0, max: subject.count, value: subject.levels[code] })))),
  ]), false, 'Perfil de qualificacions per matèria', true) : null;
  profileTable?.classList.add('subject-profiles');
  const profilePanel = panel(e('h2', {}, 'Perfil de notes per matèria'),
    subjects.length ? hint('El número indica quantes qualificacions hi ha a cada nivell. Les barres permeten comparar-ne la proporció entre matèries.') :
      hint('No hi ha qualificacions interpretades per matèria.'), profileTable);
  const matrix = subjectPairs(subjects);
  const pairsPanel = panel(e('h2', {}, 'Coincidència de no assoliments'),
    hint('Cada casella indica quants alumnes tenen NA en totes dues matèries, entre els que disposen d’una qualificació llegible a totes dues.'),
    subjects.length < 2 ? hint('Calen dues matèries amb qualificacions llegibles per comparar.') :
      table(['Matèria', ...subjects.map(subject => subject.name)], subjects.map((subject, i) => [subject.name,
        ...subjects.map((other, j) => {
          if (j >= i) return '—';
          const pair = matrix[i][j];
          if (!pair.n) return '—';
          const label = pct(pair.bothNA, pair.n);
          return pair.bothNA ? button(label, () => openAct({ pair: [subject.name, other.name] }), {
            class: 'pair-cell', 'aria-label': `${subject.name} i ${other.name}: ${label} amb NA a totes dues`,
          }) : label;
        })]), false, 'Matriu de coincidències de no assoliments'));
  const concentration = naConcentration(session.students);
  const totalNA = report.notAchieved;
  const concentrationPanel = panel(e('h2', {}, 'Com es reparteixen els no assoliments'),
    totalNA ? hint(`${totalNA} qualificacions NA. El gràfic agrupa aquests NA segons el balanç de cada alumne/a.`) :
      hint('El grup no té qualificacions NA interpretades.'),
    totalNA ? e('ul', { class: 'subject-bars' }, Object.entries(concentration).map(([key, count]) =>
      e('li', {}, button([e('strong', {}, balanceName(key)),
        e('span', { class: 'subject-ratio' }, pct(count, totalNA)),
        e('meter', { min: 0, max: totalNA, value: count, 'aria-hidden': 'true' })],
      () => openAct({ band: key === 'some' ? 'some' : key === 'many' ? 'many' : 'provisional', sort: 'na' }),
      { class: 'subject-bar', disabled: count ? undefined : '' })))) : null);
  return e('section', {}, profilePanel, pairsPanel, concentrationPanel);
}

function studentGrades(grades, statistics) {
  const middle = Math.ceil(grades.length / 2);
  const blocks = [grades.slice(0, middle), grades.slice(middle)].filter(block => block.length);
  if (!blocks.length) return hint('No hi ha qualificacions llegibles a l’acta.');
  return e('div', { class: 'student-grade-grid' }, blocks.map((block, index) => {
    const rows = block.map(grade => {
      const score = levelScores[grade.level];
      return e('tr', {},
        e('th', { scope: 'row' }, gradeName(grade),
          grade.code ? e('small', { class: 'eso-key' }, grade.code) : null,
          grade.qualifier ? e('small', { class: 'eso-key' }, grade.qualifier) : null),
        e('td', {}, Number.isFinite(score) ? e('span', { class: 'student-meter eso-scale',
          title: `${grade.level} = ${score} a l’escala estadística` },
        e('meter', { min: 0, max: 4, value: score, class: `eso-score-${grade.level}`,
          'aria-label': `Nivell ${score} de 4 · ${grade.level}` })) : null),
        e('td', { class: 'student-result' }, gradeBadge(grade),
          score === statistics.max ? e('small', { class: 'grade-extreme' }, 'MÀX') : null,
          score === statistics.min ? e('small', { class: 'grade-extreme minimum' }, 'MÍN') : null));
    });
    return e('table', { class: 'student-grades', 'aria-label': `Qualificacions · bloc ${index + 1}` },
      e('thead', {}, e('tr', {}, e('th', { scope: 'col' }, 'Matèria'),
        e('th', { scope: 'col', class: 'student-scale' }, ['1', '2', '3', '4'].map(value => e('span', {}, value))),
        e('th', { scope: 'col' }, 'Nivell'))),
      e('tbody', {}, rows));
  }));
}

function studentRing(counts, total) {
  const canvas = e('canvas', { width: '260', height: '260', 'aria-hidden': 'true' });
  const context = canvas.getContext('2d');
  const circle = 2 * Math.PI;
  const start = -Math.PI / 2;
  let running = 0;
  const parts = ringLevels.map(code => {
    const from = circle * running / (total || 1);
    running += counts[code];
    return { code, from, to: circle * running / (total || 1) };
  });
  const center = e('strong', { 'aria-hidden': 'true' }, `${total} matèries`);
  const detail = e('p', { class: 'ring-detail muted', role: 'status' }, 'Assenyala un nivell per veure’n el recompte.');
  let pinned = -1;
  let active = -2;
  const controls = ringLevels.map((code, index) => button(`${code} · ${counts[code]}`, () => {
    pinned = pinned === index ? -1 : index;
    show(pinned);
  }, { class: `ring-option eso-ring-${code}`, 'aria-pressed': 'false',
    onpointerenter: () => show(index), onpointerleave: () => show(pinned), onfocus: () => show(index), onblur: () => show(pinned) }));
  function show(index) {
    controls.forEach((control, i) => control.setAttribute('aria-pressed', String(i === pinned)));
    if (active === index) return;
    active = index;
    const part = parts[index];
    center.textContent = part ? `${counts[part.code]} de ${total}` : `${total} matèries`;
    detail.textContent = part ? `${part.code} · ${levelNames[part.code]}: ${pct(counts[part.code], total)}` :
      'Assenyala un nivell per veure’n el recompte.';
    if (!context) return;
    context.clearRect(0, 0, 260, 260);
    parts.forEach(({ code, from, to }, i) => {
      if (from === to) return;
      context.beginPath();
      context.arc(130, 130, 94, start + from, start + to);
      context.strokeStyle = levelColors[code];
      context.lineWidth = 44;
      context.globalAlpha = index < 0 || i === index ? 1 : .35;
      context.stroke();
    });
    context.globalAlpha = 1;
  }
  function pointerIndex(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    const x = (event.clientX - rect.left) * 260 / rect.width - 130;
    const y = (event.clientY - rect.top) * 260 / rect.height - 130;
    const radius = Math.hypot(x, y);
    if (radius < 72 || radius > 116) return -1;
    const angle = (Math.atan2(y, x) - start + circle) % circle;
    return parts.findIndex(part => angle >= part.from && angle < part.to);
  }
  canvas.addEventListener('pointermove', event => {
    const index = pointerIndex(event);
    show(index < 0 ? pinned : index);
  });
  canvas.addEventListener('pointerleave', () => show(pinned));
  canvas.addEventListener('click', event => {
    const index = pointerIndex(event);
    pinned = pinned === index ? -1 : index;
    show(pinned);
  });
  show(-1);
  return e('div', { class: 'student-distribution' },
    e('div', { class: 'student-ring' }, canvas, center),
    e('div', {}, e('ul', { class: 'grade-legend student-legend' }, controls.map(control => e('li', {}, control))), detail));
}

function subjectArea(grade) {
  const code = normalized(grade.code).replace(/[\s\d:.]/g, '');
  const name = normalized(gradeName(grade));
  if (/^(llcat|lcat|lcl|llcast|lcast|lestr|le|la|2allestr|ia|if|il|ii|deut|sa|sf|sl|si|sb|sp|sr|sx|st|sz)$/.test(code) ||
      /llengua catalana|llengua castellana|llengua estrangera|llengua aranesa|segona llengua/.test(name)) return 'Lingüístic';
  if (/^(mat|mata|matb|rmat)$/.test(code) || /matematiques/.test(name)) return 'Matemàtic';
  if (/^(cn|bg|fq|tec|td|di|ci|stem)$/.test(code) || /biologia|geologia|fisica|quimica|tecnologia|ciencies de la naturalesa|steam|robotica/.test(name)) return 'Cientificotecnològic';
  if (/^(cs|gh|em|eb|fi)$/.test(code) || /geografia i historia|ciencies socials/.test(name)) return 'Social';
  if (/^(mu|mus|ev|evp|vip|vip-opt|epva|opvip|inst|ea|ae)$/.test(code) || name === 'art' || name === 'arts' ||
      /musica|visual i plastica|audiovisual|teatre/.test(name)) return 'Artístic';
  if (/^(ef|edfis|des|enfi)$/.test(code) || /educacio fisica/.test(name)) return 'Educació física';
  if (/^(cve|evce|vc|rel|rc|rm|rj|rv)$/.test(code) || /cultura i valors|religio/.test(name)) return 'Cultura i valors';
  if (/^(comp|cd|cp|cc|ce|sc|t)$/.test(code) || /competències transversals|àmbit personal|transversal/.test(name)) return 'Transversal';
  return grade.optative ? 'Optatives' : 'Altres matèries';
}
function areaRows(student) {
  const map = new Map();
  for (const grade of allGrades(student).filter(item => item.level)) {
    const name = subjectArea(grade);
    if (!map.has(name)) map.set(name, { name, count: 0, sum: 0, levels: { NA: 0, AS: 0, AN: 0, AE: 0 } });
    const area = map.get(name);
    area.count++;
    area.sum += levelScores[grade.level];
    area.levels[grade.level]++;
  }
  return [...map.values()].map(area => ({ ...area, average: area.sum / area.count }));
}
function uniqueSubjectScores(subject) {
  const scores = new Map();
  for (const { student, level } of subject.grades) {
    if (scores.has(student)) scores.set(student, null);
    else scores.set(student, levelScores[level]);
  }
  return scores;
}
function compareSubjectsWithGroup(student, report) {
  return report.subjects.flatMap(subject => {
    const own = subject.grades.filter(item => item.student === student);
    if (own.length !== 1) return [];
    const value = levelScores[own[0].level];
    const distribution = numericStats([...uniqueSubjectScores(subject).values()]);
    return distribution.n >= 2 ? [{ name: subject.name, value, ...distribution, delta: value - distribution.average }] : [];
  }).sort((a, b) => a.name.localeCompare(b.name, 'ca'));
}
function commonPercentile(student, report) {
  const selected = report.subjects.filter(subject => !subject.optative).flatMap(subject => {
    const value = uniqueSubjectScores(subject).get(student);
    return Number.isFinite(value) ? [{ subject, value, scores: uniqueSubjectScores(subject) }] : [];
  });
  if (selected.length < 2) return null;
  const ownAverage = numericStats(selected.map(item => item.value)).average;
  let lower = 0;
  let ties = 0;
  let count = 0;
  for (const peer of session.students) {
    const values = selected.map(item => item.scores.get(peer));
    if (values.some(value => !Number.isFinite(value))) continue;
    const delta = numericStats(values).average - ownAverage;
    count++;
    if (Math.abs(delta) < 1e-9) ties++;
    else if (delta < 0) lower++;
  }
  return count >= 2 ? { percentile: 100 * (lower + ties / 2) / count, n: count, subjects: selected.length } : null;
}
function studentRadar(domains) {
  const canvas = e('canvas', { class: 'student-radar eso-student-radar', width: 560, height: 330,
    'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const cx = 280, cy = 165, radius = 108;
  const angles = domains.map((_, index) => 2 * Math.PI * index / domains.length - Math.PI / 2);
  const point = (angle, ratio) => [cx + radius * ratio * Math.cos(angle), cy + radius * ratio * Math.sin(angle)];
  const polygon = values => {
    ctx.beginPath();
    values.forEach((value, index) => index ? ctx.lineTo(...point(angles[index], value)) : ctx.moveTo(...point(angles[index], value)));
    ctx.closePath();
  };
  ctx.strokeStyle = '#6b7c96';
  ctx.lineWidth = 1.5;
  for (const mark of [1 / 3, 2 / 3, 1]) { polygon(angles.map(() => mark)); ctx.stroke(); }
  angles.forEach(angle => { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(...point(angle, 1)); ctx.stroke(); });
  ctx.fillStyle = '#9aa8bb';
  ctx.font = '12px system-ui';
  ctx.textAlign = 'left';
  [1, 2, 3, 4].forEach(value => ctx.fillText(String(value), cx + 4, cy - radius * (value - 1) / 3));
  polygon(domains.map(domain => Math.max(0, (domain.average - 1) / 3)));
  ctx.fillStyle = '#00e67635';
  ctx.fill();
  ctx.strokeStyle = '#00e676';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#e6edf7';
  ctx.font = '15px system-ui';
  ctx.textBaseline = 'middle';
  domains.forEach(({ name }, index) => {
    const angle = angles[index];
    const side = Math.cos(angle);
    ctx.textAlign = side > .18 ? 'left' : side < -.18 ? 'right' : 'center';
    ctx.fillText(name, ...point(angle, 1.16));
  });
  return canvas;
}
function individualInsights(student, report) {
  const grades = allGrades(student).filter(grade => grade.level);
  const counts = countLevels(grades);
  const statistics = levelStats(grades);
  const peers = allCompleteStudents();
  const naComparison = !student.provisional ? {
    more: peers.filter(peer => peer.notAchieved > student.notAchieved).length,
    same: peers.filter(peer => peer.notAchieved === student.notAchieved).length,
    fewer: peers.filter(peer => peer.notAchieved < student.notAchieved).length,
  } : null;
  const comparisons = compareSubjectsWithGroup(student, report);
  const percentile = commonPercentile(student, report);
  const area = areaRows(student);
  const radarAreas = area.filter(item => ['Lingüístic', 'Matemàtic', 'Cientificotecnològic', 'Social', 'Artístic'].includes(item.name));
  const spread = Math.max(.5, ...comparisons.map(row => Math.abs(row.delta)));
  const sign = value => Math.abs(value) < .05 ? '0' : `${value > 0 ? '+' : '−'}${num(Math.abs(value))}`;
  return [
    panel(e('h2', {}, 'Distribució i regularitat'),
      hint('Per calcular estadístiques, els nivells s’ordenen en una escala 1–4: NA=1, AS=2, AN=3 i AE=4. Les qualificacions continuen apareixent amb els codis originals.'),
      grades.length ? e('div', { class: 'group-insights' }, studentRing(counts, grades.length),
        e('section', { class: 'student-spread' },
          e('h3', {}, 'Desviació estàndard'),
          e('strong', {}, `${num(statistics.deviation)} nivells`),
          e('meter', { min: 0, max: 1.5, value: statistics.deviation, 'aria-label': 'Desviació estàndard de 0 a 1,5 nivells' }),
          hint('Com més baixa, més agrupats estan els nivells d’assoliment de l’alumne/a.'))) :
        hint('No hi ha qualificacions interpretades per calcular la distribució.')),
    panel(e('h2', {}, 'Comparació amb el grup'),
      percentile ? hint(`Percentil ${Math.round(percentile.percentile)} · ${percentile.n} alumnes comparats en les mateixes ${percentile.subjects} matèries no optatives. Mitjana calculada amb l’escala 1–4.`) :
        hint('El percentil requereix almenys dues matèries no optatives comunes i dos alumnes comparables.'),
      naComparison ? hint(`Balanç de NA: ${naComparison.more} alumnes en tenen més, ${naComparison.same} el mateix nombre i ${naComparison.fewer} menys.`) : null,
      comparisons.length ? [
        hint('Diferència entre el nivell de l’alumne/a i la mitjana del grup en cada matèria. El càlcul fa servir l’escala ordinal 1–4 i inclou l’alumne/a dins la mitjana.'),
        e('div', { class: 'comparison-scale', 'aria-hidden': 'true' }, e('span', {}, `−${num(spread)}`), e('span', {}, '0'), e('span', {}, `+${num(spread)}`)),
        e('ul', { class: 'student-comparisons' }, comparisons.map(({ name, value, average, n, delta }) =>
          e('li', {},
            e('div', { class: 'comparison-label' }, e('strong', {}, name),
              e('small', {}, `Alumne/a ${num(value)} · grup ${num(average)} · ${n} alumnes`)),
            e('span', { class: 'comparison-track', 'aria-hidden': 'true' },
              e('meter', { min: 0, max: spread, value: Math.max(0, -delta), class: 'comparison-negative' }),
              e('meter', { min: 0, max: spread, value: Math.max(0, delta) })),
            e('strong', { class: Math.abs(delta) < .05 ? '' : delta < 0 ? 'fail' : 'ok' }, `${sign(delta)} niv.`)))),
      ] : hint('No hi ha matèries amb prou qualificacions úniques per comparar.')),
    panel(e('h2', {}, 'Perfil per àmbits'),
      hint('La teranyina compara els àmbits acadèmics presents a l’acta. La mitjana usa l’escala ordinal 1–4; altres àmbits es mantenen al recompte desplegable.'),
      radarAreas.length >= 3 ? studentRadar(radarAreas) : hint(radarAreas.length ?
        'Calen tres àmbits acadèmics amb qualificacions per dibuixar la teranyina.' :
        'No hi ha àmbits acadèmics amb qualificacions classificables.'),
      radarAreas.length ? e('div', { class: 'stats' }, radarAreas.map(item =>
        stat(`${item.name} · ${item.count} ${item.count === 1 ? 'matèria' : 'matèries'}`, `${num(item.average)} / 4`))) : null,
      area.length ? e('details', {}, e('summary', {}, 'Recompte complet per àmbits'),
        table(['Àmbit', 'Matèries', ...levels.map(code => `${code} · ${levelNames[code]}`)], area.map(item => [
          item.name, String(item.count), ...levels.map(code => `${item.levels[code]} · ${pct(item.levels[code], item.count)}`),
        ]), false, 'Distribució per àmbits', true)) : null),
  ];
}

function studentView() {
  const student = session.students[ui.index];
  const report = summarizeEso(session);
  const grades = gradesWithValues(student);
  const interpreted = grades.filter(grade => grade.level);
  const counts = countLevels(interpreted);
  const statistics = levelStats(interpreted);
  const allIssues = student.issues.length;
  return e('section', { class: 'student-view' },
    e('div', { class: 'student-heading' },
      e('div', {}, e('h1', { tabindex: '-1' }, nameOf(student, ui.index)),
        hint(`Alumne ${ui.index + 1} de ${session.students.length}${student.provisional ? ' · Balanç provisional' : ''}`)),
      e('div', { class: 'bar' },
        button('Torna al grup', () => {
          ui.view = 'summary';
          render();
          root.querySelector('#eso-group-act-title')?.focus({ preventScroll: true });
          window.scrollTo(0, ui.actPageTop);
        }),
        button('← Anterior', () => move(-1), { disabled: ui.index === 0 ? '' : undefined }),
        button('Següent →', () => move(1), { disabled: ui.index + 1 === session.students.length ? '' : undefined }))),
    e('div', { class: 'stats student-stats' },
      stat('Qualificacions assolides', interpreted.length - counts.NA),
      stat('NA · No assoliment', counts.NA),
      stat('Qualificacions per revisar', allIssues),
      stat('Mitjana · escala 1–4', `${num(statistics.average)} / 4`),
      stat('Mediana · escala 1–4', `${num(statistics.median)} / 4`)),
    allIssues ? panel(e('h2', {}, 'Dades per revisar'),
      e('ul', {}, student.issues.map(issue => e('li', {}, issue.text, ' · ', issue.source)))) : null,
    panel(e('h2', {}, 'Indicadors de l’alumne/a'),
      student.markers.length ? e('ul', { class: 'eso-indicators' }, student.markers.map(indicator =>
        e('li', {}, e('strong', { class: ['PI', 'PI*'].includes(indicator.code) ? 'eso-pi-highlight' : undefined }, indicator.code),
          e('span', {}, indicator.description)))) :
        hint('Cap indicador registrat a l’acta.')),
    panel(e('h2', {}, 'Qualificacions'), studentGrades(grades, statistics)),
    individualInsights(student, report));
}

function move(delta) {
  const next = ui.index + delta;
  if (next < 0 || next >= session.students.length) return;
  ui.index = next;
  render(true);
}

document.querySelector('#privacy').addEventListener('click', () => { ui.hidden = !ui.hidden; ui.query = ''; render(); });
document.querySelector('#clear').addEventListener('click', reset);
document.addEventListener('keydown', event => {
  if (ui.view !== 'studentView' || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest?.('input, select, textarea, .table-wrap')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
window.addEventListener('pagehide', reset);
render();
