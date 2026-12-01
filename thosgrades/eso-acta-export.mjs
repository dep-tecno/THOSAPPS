import { documentXml, studentRows, subjectRows } from './acta-template.mjs';
import { createDocxFromXml } from './acta-export.mjs?v=eso-3';
import { levelNames, summarizeEso } from './eso-grades.mjs?v=eso-3';

const levels = ['NA', 'AS', 'AN', 'AE'];
const format = new Intl.NumberFormat('ca', { maximumFractionDigits: 1 });
const percent = (value, count) => count ? `${format.format(value * 100 / count)} %` : '—';
const ratio = (value, count) => count ? `${format.format(value)} de ${format.format(count)} (${percent(value, count)})` : '—';
const studentRowsWithObservations = studentRows.map(row => {
  const end = row.lastIndexOf('</w:r>');
  return end < 0 ? row : `${row.slice(0, end)}<w:t xml:space="preserve">{{STUDENT2}}</w:t>${row.slice(end)}`;
});

function escapeXml(value) {
  return String(value ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
function replaceText(xml, source, replacement) {
  return xml.replaceAll(`>${source}<`, `>${replacement}<`);
}
function makeRows(patterns, key, rows) {
  return rows.map((row, index) => patterns[index % patterns.length].replace(/\{\{([A-Z0-9_]+)\}\}/g,
    (match, token) => escapeXml(row[Number(token.slice(key.length))] ?? ''))).join('');
}
function fill(xml, values, sections) {
  return xml.replace(/\{\{([A-Z0-9_]+)\}\}|<!--([A-Z_]+)-->/g, (match, key, section) =>
    key ? escapeXml(values[key]) : sections[section] ?? match);
}
function balanceBar(counts, n) {
  const colors = ['306650', '346C7F', '81601C', '954C30', '535D74'];
  const width = 9354;
  let previous = 0;
  let cumulative = 0;
  const segments = counts.flatMap((count, index) => {
    cumulative += count;
    const end = Math.round(width * cumulative / n);
    const size = end - previous;
    previous = end;
    return size ? [{ size, color: colors[index] }] : [];
  });
  const grid = segments.map(({ size }) => `<w:gridCol w:w="${size}"/>`).join('');
  const cells = segments.map(({ size, color }) =>
    `<w:tc><w:tcPr><w:tcW w:w="${size}" w:type="dxa"/><w:shd w:fill="${color}"/></w:tcPr><w:p/></w:tc>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${width}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr>
    <w:tblGrid>${grid}</w:tblGrid><w:tr><w:trPr><w:trHeight w:val="270" w:hRule="exact"/></w:trPr>${cells}</w:tr></w:tbl>`;
}

function esoTemplate() {
  let xml = documentXml;
  const labels = [
    ['Tot aprovat', '0 NA · Tot assolit'],
    ['1–2 suspeses', '1 NA'],
    ['3–4 suspeses', '2 NA'],
    ['5 o més', '3 o més NA'],
    ['Per sota de 4', 'NA · No assoliment'],
    ['4 a menys de 5', 'AS · Assoliment satisfactori'],
    ['5 a menys de 7', 'AN · Assoliment notable'],
    ['7 a menys de 9', 'AE · Assoliment excel·lent'],
    ['9 a 10', 'Total'],
    ['Matèries amb més suspesos', 'Matèries amb més NA'],
    ['Suspesos', 'NA'],
    ['Notes', 'Alumnes'],
    ['Percentatges sobre tot l’alumnat inclòs. Els balanços amb qualificacions pendents consten com a provisionals.',
      'Percentatges sobre tot l’alumnat inclòs. Les dades pendents consten com a balanços provisionals.'],
    ['Ordre de l’acta. En els balanços provisionals, el recompte es basa en les notes disponibles.',
      'Ordre de l’acta. L’escala és qualitativa (NA, AS, AN, AE), sense conversió a notes numèriques.'],
  ];
  for (const [source, replacement] of labels) xml = replaceText(xml, source, replacement);
  return xml;
}

export function esoActaXml(session, { context, anonymize = false } = {}) {
  if (!session.students.length) throw Error('No hi ha alumnes per incloure a l’acta.');
  const report = summarizeEso(session);
  const n = session.students.length;
  const balanceCounts = [0, 0, 0, 0, 0];
  const levelCounts = { NA: 0, AS: 0, AN: 0, AE: 0 };
  const students = session.students.map((student, index) => {
    const grades = [...Object.values(student.grades).filter(grade => grade.level),
      ...student.optatives, ...student.unassignedOptatives];
    for (const grade of grades) levelCounts[grade.level]++;
    const count = student.notAchieved;
    balanceCounts[student.provisional ? 4 : count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : 3]++;
    const result = count === 0 ? 'Tot assolit' : count === 1 ? '1 matèria amb NA' : `${count} matèries amb NA`;
    const failed = grades.filter(grade => grade.level === 'NA').map(grade => grade.name || grade.subject || grade.label || grade.code);
    const markers = student.markers.map(marker => marker.code);
    const observations = [failed.length ? `Matèries amb NA: ${failed.join(', ')}` : '',
      markers.length ? `Indicadors MAA: ${markers.join(', ')}` : ''].filter(Boolean).join('. ');
    return [anonymize ? `Alumne ${index + 1}` : student.name, student.provisional ? `Provisional · ${result}` : result, observations];
  });
  const ranked = report.subjects.filter(subject => subject.levels.NA)
    .sort((a, b) => b.levels.NA - a.levels.NA || b.levels.NA / b.count - a.levels.NA / a.count ||
      a.name.localeCompare(b.name, 'ca'))
    .slice(0, 5)
    .map(subject => [subject.name, subject.levels.NA, subject.count, percent(subject.levels.NA, subject.count)]);
  const pending = session.students.filter(student => student.provisional).length;
  const unresolvedValues = session.incidents.unknownValues + session.incidents.repeatedGrades + session.incidents.unknownOptatives;
  const noCodeOptatives = session.students.reduce((sum, student) => sum + student.unassignedOptatives.length, 0);
  const unknownCodeOptatives = session.students.reduce((sum, student) => sum +
    student.optatives.filter(grade => /^Optativa\s*\(/i.test(grade.subject)).length, 0);
  const date = context.date ? new Date(`${context.date}T00:00:00Z`) : null;
  const dateLabel = date && Number.isFinite(date.getTime()) ?
    new Intl.DateTimeFormat('ca', { dateStyle: 'long', timeZone: 'UTC' }).format(date) : '';
  const values = {
    SUBTITLE: 'ESO · Junta d’avaluació',
    CONTEXT: [`Curs ${context.year?.trim() || '[pendent]'}`, `Grup ${context.group?.trim() || '[pendent]'}`,
      context.period?.trim() || 'Avaluació [pendent]', dateLabel || 'Data [pendent]'].join('  ·  '),
    SAMPLE: `${format.format(n)} alumnes inclosos · ${format.format(report.noteCount)} qualificacions interpretades`,
    OVERALL: `Recompte per nivell: ${levels.map(code => `${code} ${ratio(levelCounts[code], report.noteCount)}`).join('  ·  ')}`,
    PENDING: `${format.format(pending)} de ${format.format(n)} alumnes amb balanç provisional.` +
      (unresolvedValues ? ` ${format.format(unresolvedValues)} registres pendents de revisar.` : ''),
    NEAR: 'L’escala de l’ESO és qualitativa: NA, AS, AN i AE. Les qualificacions no s’han convertit a valors numèrics.',
    BAND_NOTE: [noCodeOptatives ? `${noCodeOptatives} qualificacions d’optativa sense codi de matèria.` : '',
      unknownCodeOptatives ? `${unknownCodeOptatives} qualificacions d’optativa amb el codi original pendent d’assignar.` : '']
      .filter(Boolean).join(' '),
  };
  balanceCounts.forEach((count, index) => { values[`BALANCE${index}`] = `${format.format(count)} · ${percent(count, n)}`; });
  const distribution = [...levels.map(code => levelCounts[code]), report.noteCount];
  distribution.forEach((count, index) => { values[`BIN${index}`] = format.format(count); });
  return fill(esoTemplate(), values, {
    BALANCE_BAR: balanceBar(balanceCounts, n),
    SUBJECT_ROWS: makeRows(subjectRows, 'SUBJECT', ranked.length ? ranked : [['Sense NA per matèria identificada', '—', '—', '—']]),
    STUDENT_ROWS: makeRows(studentRowsWithObservations, 'STUDENT', students),
  });
}

export function createEsoActa(session, options) {
  return createDocxFromXml(esoActaXml(session, options));
}

