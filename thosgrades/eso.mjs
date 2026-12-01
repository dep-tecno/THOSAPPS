import { readWorkbook } from './xlsx.mjs';
import { importEso, levelNames, summarizeEso } from './eso-grades.mjs';

const root = document.querySelector('#main');
const actions = document.querySelector('#session-actions');
const privacy = document.querySelector('#privacy');
const number = new Intl.NumberFormat('ca');
const ui = { view: 'upload', hidden: false, student: null, subject: null };
let session;

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (value !== undefined && value !== null) node.setAttribute(name, String(value));
  }
  node.append(...children.flat().filter(value => value !== null && value !== undefined));
  return node;
}
const button = (label, click, attrs = {}) => el('button', { type: 'button', onclick: click, ...attrs }, label);
const hint = value => el('p', { class: 'muted' }, value);
const panel = (...children) => el('section', { class: 'panel' }, ...children);
const pct = (a, b) => b ? `${number.format(a)} de ${number.format(b)} (${number.format(a * 100 / b)} %)` : '—';
const allGrades = student => [...Object.values(student.grades).filter(grade => grade.level),
  ...student.optatives, ...student.unassignedOptatives];

function render(focus = false) {
  actions.hidden = !session;
  privacy.setAttribute('aria-pressed', String(ui.hidden));
  privacy.textContent = ui.hidden ? 'Mostra els noms' : 'Oculta els noms';
  root.replaceChildren(ui.view === 'upload' ? upload() : ui.view === 'review' ? review() : summary());
  if (focus) root.focus();
}

function upload() {
  const status = el('p', { class: 'muted', role: 'status' });
  const input = el('input', { type: 'file', accept: '.xlsx', onchange: async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    input.disabled = true;
    status.textContent = 'Llegint l’acta…';
    try {
      if (!/\.xlsx$/i.test(file.name) || file.size > 12 * 1024 * 1024) throw Error('Tria un fitxer XLSX de fins a 12 MB.');
      session = importEso(await readWorkbook(await file.arrayBuffer()));
      ui.view = 'review';
      ui.student = null;
      ui.subject = null;
      render(true);
    } catch (error) {
      status.className = 'notice';
      status.textContent = error instanceof Error ? error.message : 'No s’ha pogut llegir el fitxer XLSX.';
      input.value = '';
      input.disabled = false;
    }
  } });
  return el('section', { class: 'intro eso-intro' },
    el('h1', {}, 'Junta d’avaluació · ESO'),
    hint('Analitza les qualificacions de l’ESO sense convertir-les a notes numèriques.'),
    panel(el('h2', {}, 'Carrega l’acta'),
      el('div', { class: 'upload' }, el('label', {}, 'Acta exportada a XLSX', input), status),
      hint('El fitxer es processa al dispositiu. No s’envia ni es desa a l’aplicació; en finalitzar la sessió s’esborren les dades de la memòria de la pàgina.')),
    panel(el('h2', {}, 'Escala de qualificació'),
      el('ul', { class: 'eso-legend' }, ['NA', 'AS', 'AN', 'AE'].map(code =>
        el('li', {}, levelBadge(code), levelNames[code]))),
      hint('Un espai en blanc no es compta com a nota ni com a NA. L’anàlisi descriu les qualificacions de l’acta i no determina la promoció final.')));
}

function contextBlock() {
  const items = [['Curs acadèmic', session.context.year], ['Grup', session.context.group],
    ['Avaluació', session.context.period], ['Data de la sessió', session.context.date?.split('-').reverse().join('/')]];
  return el('dl', { class: 'eso-context' }, items.map(([label, value]) =>
    el('div', {}, el('dt', {}, label), el('dd', {}, value || 'No indicada'))));
}

function subjectRows() {
  const rows = new Map();
  for (const field of session.fields) {
    const records = session.students.map(student => ({ student, grade: student.grades[field.key] }))
      .filter(record => record.grade?.level);
    if (!records.length) continue;
    const levels = { NA: 0, AS: 0, AN: 0, AE: 0 };
    records.forEach(({ grade }) => levels[grade.level]++);
    rows.set(`field:${field.key}`, { key: `field:${field.key}`, name: field.name || field.label,
      code: field.code, count: records.length, levels, grades: records.map(({ student, grade }) => ({ student, level: grade.level })), optative: false });
  }
  const overall = summarizeEso(session).subjects;
  for (const subject of overall.filter(item => item.optative)) rows.set(subject.key, subject);
  return [...rows.values()].map(item => ({ ...item, notAchieved: item.levels.NA }))
    .sort((a, b) => b.notAchieved - a.notAchieved || a.name.localeCompare(b.name, 'ca'));
}

function issueSummary() {
  const unknownCodes = Object.keys(session.incidents.unknownValuesByCode);
  const counts = [
    [`Valors fora de l’escala${unknownCodes.length ? ` (${unknownCodes.join(', ')})` : ''}`, session.incidents.unknownValues],
    ['Qualificacions repetides a la mateixa columna', session.incidents.repeatedGrades],
    ['Qualificacions d’optativa sense codi', session.incidents.orphanOptativeLevels],
    ['Contingut d’optativa no interpretat', session.incidents.unknownOptatives],
  ].filter(([, count]) => count > 0);
  const markers = session.incidents.markers;
  if (!counts.length && !markers) return null;
  return el('div', { class: 'eso-incidences' },
    el('h3', {}, 'Punts per revisar'),
    counts.length ? el('ul', {}, counts.map(([label, count]) => el('li', {}, `${label}: ${number.format(count)}`))) : null,
    markers ? hint(`${number.format(markers)} marques d’optativa sense qualificació associada (${session.incidents.markerCodes.join(', ')}). No compten com a notes.`) : null);
}

function review() {
  const totals = summarizeEso(session);
  const unresolvedFields = displayedFields().filter(field => !field.name &&
    session.students.some(student => student.grades[field.key]?.level));
  const grades = subjectRows();
  return el('section', {},
    el('h1', {}, 'Revisa la importació'),
    hint('Comprova el nombre d’alumnes, els resultats i els codis de matèria abans d’obrir l’anàlisi.'),
    el('div', { class: 'stats eso-stats' },
      stat('Alumnes llegits', session.students.length, 'tone-blue'),
      stat('Qualificacions interpretades', totals.noteCount, 'tone-teal'),
      stat('NA · no assoliment', totals.notAchieved, 'tone-red'),
      stat('Alumnes amb dades per revisar', totals.studentsByBalance.provisional, 'tone-blue')),
    panel(el('h2', {}, 'Dades de l’acta'), contextBlock()),
    panel(el('h2', {}, 'Qualificacions per matèria'),
      hint('El denominador és l’alumnat amb una qualificació llegible a la matèria. Les optatives sense nom conservat apareixen amb el codi original.'),
      el('div', { class: 'eso-subjects' }, grades.map(subjectButton))),
    unresolvedFields.length ? panel(el('h2', {}, 'Capçaleres que es conserven tal com surten'),
      hint(`No s’ha trobat una equivalència a la llegenda per a: ${unresolvedFields.map(field => field.code).join(', ')}. Es mantenen amb el codi de l’acta.`)) : null,
    issueSummary(),
    button('Mostra l’anàlisi del grup', () => { ui.view = 'summary'; render(true); }, { class: 'primary' }));
}

function stat(label, value, tone = '') {
  return el('div', { class: `stat eso-stat ${tone}` }, el('strong', {}, number.format(value)), el('span', {}, label));
}

function levelBadge(code) {
  return el('span', { class: `eso-level eso-${code}`, title: levelNames[code] || 'Pendent de revisar' }, code || '—');
}

function distribution(levels) {
  const total = Object.values(levels).reduce((sum, value) => sum + value, 0);
  const label = ['NA', 'AS', 'AN', 'AE'].map(code => `${code} ${levels[code]}`).join(', ');
  const canvas = el('canvas', { class: 'eso-distribution', width: '320', height: '16', role: 'img',
    'aria-label': label, title: label });
  const colors = { NA: '#ff737d', AS: '#94aff0', AN: '#4fc4ad', AE: '#8aeba4' };
  const draw = () => {
    const context = canvas.getContext('2d');
    if (!context) return;
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(bounds.width, 1);
    const height = Math.max(bounds.height, 1);
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    let left = 0;
    ['NA', 'AS', 'AN', 'AE'].forEach((code, index, list) => {
      const count = levels[code];
      if (!count || !total) return;
      const segment = index === list.length - 1 ? width - left : width * count / total;
      context.fillStyle = colors[code];
      context.fillRect(left, 0, segment, height);
      left += segment;
    });
  };
  requestAnimationFrame(draw);
  canvas.addEventListener('pointermove', event => {
    const bounds = canvas.getBoundingClientRect();
    const target = bounds.width ? (event.clientX - bounds.left) / bounds.width * total : 0;
    let cursor = 0;
    for (const code of ['NA', 'AS', 'AN', 'AE']) {
      cursor += levels[code];
      if (target <= cursor) { canvas.title = `${code}: ${levels[code]} de ${total}`; return; }
    }
  });
  canvas.addEventListener('pointerleave', () => { canvas.title = label; });
  return canvas;
}

function subjectButton(subject) {
  const source = subject.optative ? subject.key === 'opt:unassigned' ? 'codi pendent' : subject.key.slice(4) : subject.code;
  const selected = ui.subject === subject.key;
  return button([
    el('span', { class: 'eso-subject-name' }, subject.name, el('small', {}, source)),
    distribution(subject.levels),
    el('span', { class: 'eso-subject-total' }, `${subject.notAchieved} NA · ${pct(subject.notAchieved, subject.count)}`),
  ], () => { ui.subject = selected ? null : subject.key; ui.student = null; render();
    if (!selected) document.querySelector('#eso-subject-detail')?.scrollIntoView({ block: 'nearest' }); },
  { class: 'eso-subject-row', 'aria-pressed': String(selected) });
}

function studentName(student) {
  return ui.hidden ? `Alumne ${student.ordinal}` : student.name || `Alumne ${student.ordinal}`;
}

function displayedFields() {
  const seen = new Set();
  return session.fields.filter(field => !field.marker).filter(field => {
    if (seen.has(field.key)) return false;
    seen.add(field.key);
    return true;
  });
}

function studentTable() {
  const fields = displayedFields();
  const headers = ['N.', 'Alumne/a', 'NA', ...fields.map(field => field.label), 'Optatives'];
  const rows = session.students.map(student => {
    const issue = student.issues.length > 0;
    const nameButton = button(studentName(student), () => {
      ui.student = ui.student === student.ordinal ? null : student.ordinal;
      ui.subject = null;
      render();
      if (ui.student !== null) document.querySelector('#eso-student-detail')?.scrollIntoView({ block: 'start' });
    }, { class: 'eso-name', 'aria-pressed': String(ui.student === student.ordinal) });
    const name = el('td', {}, nameButton);
    const gradeCells = fields.map(field => {
      const grade = student.grades[field.key];
      return grade?.level ? el('td', { title: grade.qualifier ? `Codi: ${grade.qualifier}` : levelNames[grade.level] },
        levelBadge(grade.level), grade.qualifier ? el('small', { class: 'eso-key' }, grade.qualifier) : null) :
      grade?.review ? el('td', { class: 'review', title: 'Valor conservat; pendent d’interpretar' },
        Array.isArray(grade.raw) ? 'Repetida' : grade.raw || 'Revisar') :
        el('td', { class: 'eso-empty', title: 'Sense qualificació a l’acta' }, '—');
    });
    const optativeGrades = [...student.optatives, ...student.unassignedOptatives];
    const optativeNA = optativeGrades.filter(grade => grade.level === 'NA').length;
    const optativeCell = optativeGrades.length ?
      el('td', { class: 'eso-optative' }, `${optativeGrades.length} · ${optativeNA} NA`,
        student.unassignedOptatives.length ? el('small', { class: 'eso-key' }, `${student.unassignedOptatives.length} sense codi`) : null) :
      el('td', { class: 'eso-empty' }, '—');
    return [el('td', {}, String(student.ordinal)), name,
      el('td', { title: issue ? 'Recompte de qualificacions llegibles; hi ha dades per revisar.' : 'Nombre de qualificacions NA llegibles.' },
        number.format(student.notAchieved)), ...gradeCells, optativeCell];
  });
  return el('div', { class: 'eso-matrix', role: 'region', 'aria-label': 'Acta interactiva de l’ESO', tabindex: '0' },
    makeTable(headers, rows, fields));
}

function makeTable(headers, rows, fieldHeaders = []) {
  return el('table', {},
    el('thead', {}, el('tr', {}, headers.map((label, index) => {
      const field = fieldHeaders[index - 3];
      return el('th', { scope: 'col' }, label, field ? el('small', {}, field.code) : null);
    }))),
    el('tbody', {}, rows.map(row => el('tr', {}, row))));
}

function subjectDetail(subject) {
  if (!subject) return null;
  const title = subject.name;
  const grades = subject.grades;
  const rows = grades.map(({ student, level }) => [studentName(student), levelBadge(level)]);
  return panel(el('div', { class: 'eso-detail-title' },
      el('div', {}, el('h2', {}, title),
        hint(`${subject.notAchieved} NA de ${subject.count} qualificacions llegibles (${pct(subject.notAchieved, subject.count)}).`)),
      button('Tanca', () => { ui.subject = null; render(); })),
    distribution(subject.levels),
    el('ul', { class: 'eso-legend' }, ['NA', 'AS', 'AN', 'AE'].map(code =>
      el('li', {}, levelBadge(code), `${number.format(subject.levels[code])} · ${levelNames[code]}`))),
    subject.notAchieved ? el('details', {}, el('summary', {}, 'Alumnes amb NA'),
      makeTable(['Alumne/a', 'Qualificació'], grades.filter(item => item.level === 'NA')
        .map(({ student, level }) => [studentName(student), levelBadge(level)]))) : null);
}

function studentDetail(student) {
  if (!student) return null;
  const grades = Object.values(student.grades).filter(grade => grade.level || grade.review);
  const optatives = [...student.optatives, ...student.unassignedOptatives];
  return panel(el('div', { class: 'eso-detail-title' },
      el('div', {}, el('h2', {}, studentName(student)),
        hint(`${student.notAchieved} NA entre ${student.gradeCount} qualificacions llegibles.`)),
      button('Tanca', () => { ui.student = null; render(); })),
    el('div', { class: 'stats student-stats' },
      stat('NA · no assoliment', student.notAchieved, 'tone-red'),
      stat('Qualificacions llegibles', student.gradeCount, 'tone-teal'),
      stat('Dades per revisar', student.issues.length, 'tone-blue')),
    el('section', { class: 'eso-indicators', 'aria-label': 'Indicadors de mesures d’atenció a l’alumnat' },
      el('h3', {}, 'Indicadors de l’alumne/a · MAA'),
      student.markers.length ? el('ul', {}, student.markers.map(indicator =>
        el('li', { class: 'eso-indicator' },
          el('span', { class: 'eso-indicator-code', title: indicator.description }, indicator.code),
          el('span', {}, indicator.description)))) : hint('Cap indicador MAA registrat a l’acta.')),
    makeTable(['Matèria o àmbit', 'Qualificació'], grades.map(grade => [
      el('span', {}, grade.name || grade.label, el('small', { class: 'eso-key' }, grade.code)),
      grade.level ? levelBadge(grade.level) : el('span', { class: 'review' },
        Array.isArray(grade.raw) ? 'Repetida' : grade.raw || 'Revisar'),
    ])),
    optatives.length ? el('div', {}, el('h3', {}, 'Optatives'), makeTable(['Codi o descripció', 'Qualificació'],
      optatives.map(grade => [el('span', {}, grade.subject, grade.code ? el('small', { class: 'eso-key' }, grade.code) : null),
        levelBadge(grade.level)]))) : null,
    student.issues.length ? el('p', { class: 'notice' },
      `${student.issues.length} dada/es pendent/s de revisar. Les notes sense codi es conserven en «Optativa sense codi»; no s’associen a una matèria concreta.`) : null);
}

function summary() {
  const totals = summarizeEso(session);
  const categories = totals.studentsByBalance;
  const selected = ui.student === null ? null : session.students.find(student => student.ordinal === ui.student);
  const selectedSubject = subjectRows().find(subject => subject.key === ui.subject);
  const balance = el('div', { class: 'stats eso-balance-grid' },
    stat('0 NA · cap no-assoliment', categories.zero, 'tone-green'),
    stat('1 NA', categories.one, 'tone-blue'),
    stat('2 o més NA', categories.multiple, 'tone-red'),
    stat('Amb dades per revisar', categories.provisional, 'tone-blue'));
  return el('section', {},
    el('h1', {}, `Anàlisi del grup${session.context.group ? ` · ${session.context.group}` : ''}`),
    hint([session.context.year, session.context.period].filter(Boolean).join(' · ') || 'Acta de l’ESO'),
    panel(el('h2', {}, 'Situació de les qualificacions'),
      hint(`${totals.notAchieved} NA dins de ${totals.noteCount} qualificacions interpretades. Aquest recompte no determina la promoció de curs.`),
      balance,
      el('ul', { class: 'eso-legend' }, ['NA', 'AS', 'AN', 'AE'].map(code =>
        el('li', {}, levelBadge(code), levelNames[code])))),
    panel(el('h2', {}, 'Resultats per matèria'),
      hint('Cada barra mostra com es reparteixen les qualificacions llegibles. El text indica quants NA hi ha i sobre quantes notes s’ha calculat.'),
      totals.subjects.length ? el('div', { class: 'eso-subjects' }, subjectRows().map(subjectButton)) : hint('No hi ha qualificacions interpretables.'),
      selectedSubject ? el('div', { id: 'eso-subject-detail' }, subjectDetail(selectedSubject)) : null),
    selected ? el('div', { id: 'eso-student-detail' }, studentDetail(selected)) : null,
    panel(el('h2', {}, 'Acta interactiva'),
      hint('Tria un alumne per consultar-ne totes les qualificacions. Les columnes conserven les abreviatures de l’acta.'),
      studentTable()),
    issueSummary(),
    button('Torna a revisar la importació', () => { ui.view = 'review'; ui.student = null; ui.subject = null; render(true); }));
}

document.querySelector('#privacy').addEventListener('click', () => { ui.hidden = !ui.hidden; render(); });
document.querySelector('#clear').addEventListener('click', () => {
  session = null;
  Object.assign(ui, { view: 'upload', hidden: false, student: null, subject: null });
  render(true);
});

render();
