const levels = new Set(['NA', 'AS', 'AN', 'AE']);
const levelNames = {
  NA: 'No assoliment', AS: 'Assoliment satisfactori',
  AN: 'Assoliment notable', AE: 'Assoliment excel·lent',
};

const text = value => String(value ?? '').normalize('NFC').replaceAll('’', "'").trim();
const key = value => text(value).toLocaleLowerCase('ca').normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/[.'’]/g, '').replace(/\s+/g, ' ');
const isLevel = value => levels.has(text(value).toUpperCase());
const codedLevelPattern = /^([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*(?:[ \t]+\d+)?)\s*[-–—]\s*(NA|AS|AN|AE)$/i;
const codeMarkerPattern = /^([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*(?:[ \t]+\d+)?)\s*[-–—]\s*$/i;

function locateTable(sheet) {
  for (let index = 0; index < sheet.rows.length; index++) {
    const cells = sheet.rows[index].cells.map(key);
    const ordinal = cells.findIndex(value => ['n', 'nº', 'num', 'numero'].includes(value));
    const identifier = cells.findIndex(value => value?.includes('identificador'));
    const name = cells.findIndex((value, i) => i !== identifier && /nom i cognoms|cognoms i nom|^alumne/.test(value));
    const optatives = cells.flatMap((value, i) => i > name && /^(?:opt|optatives?)(?:\s*\d+)?$/.test(value) ? [i] : []);
    const numbered = optatives.some(i => /\d$/.test(cells[i]));
    if (numbered && !cells.some(value => /^(?:ma[ae]|cien|arts|comp\s*\d+|sc)$/.test(value)) &&
        !sheet.rows.slice(index + 1).some(row => row.cells.some(value => /(?:^|[-–—\n])\s*(?:NA|AS|AN|AE)\s*(?:\n|$)/i.test(value)))) continue;
    if (ordinal >= 0 && name >= 0 && optatives.length) {
      return { headerIndex: index, ordinal, name, identifier, optatives, numbered };
    }
  }
  return null;
}

export function hasEsoTable(book) {
  return book.some(sheet => locateTable(sheet));
}

function cellSource(sheet, row, column) {
  let letters = '';
  for (let n = column + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letters = String.fromCharCode(65 + (n - 1) % 26) + letters;
  }
  return `${sheet.name}!${letters}${row.number}`;
}

const headerNoise = /^(?:ambit|linguistic|social|mate ?matic|cientifico|tecnologic|educacio|cultura|valors|digital|pers\.? i|altres|d'ambits i|materies)$/i;
function subjectLabels(sheet, table) {
  const { headerIndex, name, optatives } = table;
  const rows = sheet.rows.slice(Math.max(0, headerIndex - 5), headerIndex + 1);
  const seen = new Map();
  const columns = Array.from({ length: sheet.rows[headerIndex].cells.length }, (_, i) => i)
    .filter(i => i > name && i !== table.identifier && i !== table.ordinal && !optatives.includes(i));
  return columns.map(column => {
    const direct = text(sheet.rows[headerIndex].cells[column]);
    const fragments = rows.map(row => text(row.cells[column])).filter(value => value && !headerNoise.test(key(value)));
    const raw = direct || fragments.slice(-2).join(' ');
    const base = raw || `Columna ${column + 1}`;
    const count = (seen.get(key(base)) ?? 0) + 1;
    seen.set(key(base), count);
    const label = count > 1 ? `${base} (${count})` : base;
    const mapped = /^comp\s*\d+$/.test(key(base)) ? 'Competències transversals' : subjectName(base);
    const group = key(rows.map(row => text(row.cells[column])).join(' '));
    const groupedName = key(base) === 't' ?
      group.includes('digital') ? 'Àmbit digital' : group.includes('pers') || group.includes('soc') ? 'Àmbit personal i social' : '' : '';
    const marker = ['maa', 'mae', 'mesures datencio a lalumnat'].includes(key(base));
    return { column, key: String(column), code: base, marker, name: groupedName || mapped,
      label: groupedName ? `${base} · ${groupedName}` : mapped || label };
  });
}

function subjectName(header) {
  const normalized = key(header).replace(/[\s:.]/g, '');
  const exact = {
    lc1: 'Llengua Catalana i Literatura 1r', ls1: 'Llengua Castellana i Literatura 1r',
    ia1: 'Llengua Estrangera: Anglès 1r', ma1: 'Matemàtiques 1r',
    bg1: 'Biologia i Geologia 1r', fq1: 'Física i Química 1r',
    td1: 'Tecnologia i Digitalització 1r', cs1: 'Ciències Socials: Geografia i Història 1r',
    mu1: 'Música 1r', ep1: 'Educació Plàstica, Visual i Audiovisual 1r', ef1: 'Educació Física 1r',
    op1: 'Optativa de Centre 1r', des: 'Descobrim els esports', deut1: 'Deutsche1',
    eco1: 'Ecologia, escola verda 1', opvip1: 'A tot color!',
    orie1: 'Orientació i habilitats socials 1', rmat1: 'Treu-li suc a les mates',
    stem1: 'STEAM1', tea11: 'Teatre 1', rc1: 'Religió: Catòlica 1r',
    cd1: 'Competència digital 1r', cp1: 'Competència personal, social i d’aprendre a aprendre 1r',
    cc1: 'Competència ciutadana 1r', ce1: 'Competència emprenedora 1r',
    lc2: 'Llengua Catalana i Literatura 2n', ls2: 'Llengua Castellana i Literatura 2n',
    ia2: 'Llengua Estrangera: Anglès 2n', ma2: 'Matemàtiques 2n',
    bg2: 'Biologia i Geologia 2n', fq2: 'Física i Química 2n',
    td2: 'Tecnologia i Digitalització 2n', cs2: 'Ciències Socials: Geografia i Història 2n',
    mu2: 'Música 2n', ep2: 'Educació Plàstica, Visual i Audiovisual 2n', ef2: 'Educació Física 2n',
    op2: 'Optativa de Centre 2n', deut2: 'Deutsche2', eco2: 'Ecologia, escola verda 2',
    enfi: 'Entrenament Físic', imp: 'IMPLICA’T', stem2: 'STEAM2',
    tea12: 'Teatre 2', 'vip2-opt': 'Visual i Plàstica', rc2: 'Religió: Catòlica 2n',
    cd2: 'Competència digital 2n', cp2: 'Competència personal, social i d’aprendre a aprendre 2n',
    cc2: 'Competència ciutadana 2n', ce2: 'Competència emprenedora 2n',
    lc3: 'Llengua Catalana i Literatura 3r', ls3: 'Llengua Castellana i Literatura 3r',
    ia3: 'Llengua Estrangera: Anglès 3r', ma3: 'Matemàtiques 3r',
    bg3: 'Biologia i Geologia 3r', fq3: 'Física i Química 3r',
    td3: 'Tecnologia i Digitalització 3r', cs3: 'Ciències Socials: Geografia i Història 3r',
    mu3: 'Música 3r', ep3: 'Educació Plàstica, Visual i Audiovisual 3r', ef3: 'Educació Física 3r',
    op3: 'Optativa de Centre 3r', ccl3r: 'Cultura Clàssica 3r', deut3: 'Deutsche3',
    eco3: 'Ecologia, escola verda 3', emp3: 'Emprenedoria', inst3: 'Conjunt instrumental 3',
    med: 'Mediació', rd: 'Ràdio', rc3: 'Religió: Catòlica 3r',
    lc4: 'Llengua Catalana i Literatura 4t', ls4: 'Llengua Castellana i Literatura 4t',
    ia4: 'Llengua Estrangera: Anglès 4t', ma4: 'Matemàtiques 4t',
    cs4: 'Ciències Socials: Geografia i Història 4t', ef4: 'Educació Física 4t',
    vc4: 'Educació en Valors Cívics i Ètics 4t', la4: 'Llatí: Llengua i Cultura 4t',
    bg4: 'Biologia i Geologia 4t', fq4: 'Física i Química 4t', te4: 'Tecnologia 4t',
    di4: 'Digitalització 4t', ci4: 'Cultura Científica 4t', em4: 'Emprenedoria 4t', eb4: 'Economia Bàsica 4t',
    mu4: 'Música 4t', ea4: 'Expressió Artística 4t', ae4: 'Arts Escèniques i Dansa 4t',
    fi4: 'Filosofia 4t', sl4: 'Segona Llengua Estrangera: Alemany 4t', rc4: 'Religió: Catòlica 4t',
    cd4: 'Competència digital 4t', cp4: 'Competència personal, social i d’aprendre a aprendre 4t',
    cc4: 'Competència ciutadana 4t', ce4: 'Competència emprenedora 4t', sc4: 'Servei Comunitari 4t',
    llcat: 'Llengua Catalana i Literatura', lcat: 'Llengua Catalana i Literatura', lcl: 'Llengua Catalana i Literatura',
    llenguacatalanaieliteratura: 'Llengua Catalana i Literatura',
    llara: 'Llengua Aranesa', aran: 'Llengua Aranesa',
    llcast: 'Llengua Castellana i Literatura', lcast: 'Llengua Castellana i Literatura',
    llenguacastellanaieliteratura: 'Llengua Castellana i Literatura',
    llenguaestrangera: 'Llengua Estrangera',
    llestr: 'Llengua Estrangera', le: 'Llengua Estrangera',
    '2allestr': 'Segona Llengua Estrangera', segonallenguaestrangera: 'Segona Llengua Estrangera',
    matematiques: 'Matemàtiques', mat: 'Matemàtiques', mata: 'Matemàtiques A', matb: 'Matemàtiques B',
    cn: 'Ciències de la Naturalesa', 'cnbg': 'Ciències de la Naturalesa: Biologia i Geologia',
    bg: 'Biologia i Geologia', fq: 'Física i Química',
    'tecno': 'Tecnologia', tecnol: 'Tecnologia', td: 'Tecnologia i Digitalització', tec: 'Tecnologia i Digitalització',
    tecnologiaidigitalitzacio: 'Tecnologia i Digitalització',
    cs: 'Ciències Socials: Geografia i Història', gh: 'Ciències Socials: Geografia i Història',
    'csgh': 'Ciències Socials: Geografia i Història', cienciessocialsgeografiaihistoria: 'Ciències Socials: Geografia i Història',
    mus: 'Música', mu: 'Música',
    evp: 'Educació Visual i Plàstica', ev: 'Educació Visual i Plàstica', vip: 'Educació Visual i Plàstica', epva: 'Educació Plàstica, Visual i Audiovisual',
    edfis: 'Educació Física', ef: 'Educació Física', educaciofisica: 'Educació Física',
    cve: 'Cultura i Valors Ètics', evce: 'Educació en Valors Cívics i Ètics', maa: 'Mesures d’atenció a l’alumnat',
    rel: 'Religió', religio: 'Religió',
    tut: 'Tutoria', ts: 'Treball de Síntesi', pr: 'Projecte de Recerca', sc: 'Servei Comunitari',
    p1: 'Projecte P1 · hores de gestió autònoma', p2: 'Projecte P2 · hores de gestió autònoma',
    tea: 'Teatre', orie: 'Orientació i habilitats socials', rmat: 'Matemàtiques 3.0',
    stem: 'STEAM', eco: 'Ecologia, escola verda', opvip: 'A tot color!', llau: 'Audiovisual-Media',
    comp: 'Competències Transversals', cd: 'Competència digital', cp: 'Competència personal, social i d’aprendre a aprendre',
    cc: 'Competència ciutadana', ce: 'Competència emprenedora',
    opt: 'Optativa', optativa: 'Optativa', optatives: 'Optatives', op: 'Optativa de Centre', cl: 'Cultura Clàssica', em: 'Emprenedoria', rp: 'Robòtica i Programació',
    cien: 'Ciències', ciencies: 'Ciències', arts: 'Arts', ia: 'Idioma Anglès', if: 'Idioma Francès',
    il: 'Idioma Alemany', ii: 'Idioma Italià', ang: 'Idioma Anglès', fra: 'Idioma Francès', ale: 'Idioma Alemany', ita: 'Idioma Italià',
    sa: 'Segona Llengua Estrangera · Anglès', sf: 'Segona Llengua Estrangera · Francès',
    sl: 'Segona Llengua Estrangera · Alemany', si: 'Segona Llengua Estrangera · Italià',
    sb: 'Segona Llengua Estrangera · Àrab', sp: 'Segona Llengua Estrangera · Portuguès',
    sr: 'Segona Llengua Estrangera · Romanès', sx: 'Segona Llengua Estrangera · Xinès',
    st: 'Segona Llengua Estrangera · Altres', sz: 'Segona Llengua Estrangera · Altres',
    rc: 'Religió · Catòlica', rm: 'Religió · Islàmica', rj: 'Religió · Jueva', rv: 'Religió · Evangèlica',
  };
  if (Object.hasOwn(exact, normalized)) return exact[normalized];
  if (/^tea\d+$/.test(normalized)) return 'Teatre';
  if (/^orie\d+$/.test(normalized)) return 'Orientació i habilitats socials';
  if (/^rmat\d*$/.test(normalized)) return 'Matemàtiques 3.0';
  if (/^stem\d*$/.test(normalized)) return 'STEAM';
  if (/^eco\d*$/.test(normalized)) return 'Ecologia, escola verda';
  if (/^opvip\d*$/.test(normalized)) return 'A tot color!';
  if (/^llau\d*$/.test(normalized)) return 'Audiovisual-Media';
  return '';
}

function qualifierName(field, code) {
  const value = code.toUpperCase();
  const fieldKey = key(field.code).replace(/[\s:.]/g, '');
  const language = { ia: 'Anglès', if: 'Francès', il: 'Alemany', ii: 'Italià',
    ang: 'Anglès', fra: 'Francès', ale: 'Alemany', ita: 'Italià',
    sa: 'Anglès', sf: 'Francès', sl: 'Alemany', si: 'Italià', sb: 'Àrab', sp: 'Portuguès',
    sr: 'Romanès', sx: 'Xinès', st: 'Altra llengua', sz: 'Altra llengua' };
  if (['llestr', 'le'].includes(fieldKey) && language[value.toLowerCase()] &&
      ['ia', 'if', 'il', 'ii', 'ang', 'fra', 'ale', 'ita'].includes(value.toLowerCase())) {
    return `Llengua Estrangera · ${language[value.toLowerCase()]}`;
  }
  if (fieldKey === '2allestr' && language[value.toLowerCase()] && value.toLowerCase().startsWith('s')) {
    return `Segona Llengua Estrangera · ${language[value.toLowerCase()]}`;
  }
  if (fieldKey === 'cien' && ['bg', 'fq'].includes(value.toLowerCase())) return value.toLowerCase() === 'bg' ? 'Ciències · Biologia i Geologia' : 'Ciències · Física i Química';
  if (fieldKey === 'arts' && ['mu', 'ev'].includes(value)) return value === 'mu' ? 'Arts · Música' : 'Arts · Educació Visual i Plàstica';
  if (fieldKey === 'rel' && ({ rc: 1, rm: 1, rj: 1, rv: 1 })[value.toLowerCase()]) {
    const religion = { rc: 'Catòlica', rm: 'Islàmica', rj: 'Jueva', rv: 'Evangèlica' }[value.toLowerCase()];
    return `Religió · ${religion}`;
  }
  if (fieldKey === 'comp' && ['cd', 'cp', 'cc', 'ce'].includes(value.toLowerCase())) return subjectName(value);
  if (fieldKey === 'opt') return subjectName(value) || `Optativa (${value})`;
  return subjectName(value) || field.name || `${field.label} (${value})`;
}

function readContext(book) {
  const values = book.flatMap(sheet => sheet.rows.flatMap(row => row.cells.map(text))).filter(Boolean);
  const joined = values.join(' · ');
  const year = joined.match(/Curs acad[eè]mic\s+(\d{4}\/\d{4})/i)?.[1] ?? '';
  const group = joined.match(/\bESO\s+[A-Z]+\d+\b/i)?.[0] ?? joined.match(/\bESO\s+[A-Z0-9-]+/i)?.[0] ?? '';
  const period = joined.match(/avaluaci[oó] parcial\s+(\d+)/i)?.[1] ?? '';
  const date = joined.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  return { year, group, period: period ? `Avaluació parcial ${period}` : '',
    date: date ? `${date[3]}-${date[2].padStart(2, '0')}-${date[1].padStart(2, '0')}` : '' };
}

function readOptatives(raw, student, source, incidents) {
  const lines = String(raw ?? '').replace(/\r/g, '\n').split('\n').map(text).filter(Boolean);
  const grades = [];
  for (const line of lines) {
    const upper = line.toUpperCase();
    const match = codedLevelPattern.exec(upper);
    const marker = codeMarkerPattern.exec(upper);
    if (match) {
      const code = match[1].replace(/\s+/g, '');
      grades.push({ code, level: match[2], subject: subjectName(code) || `Optativa (${code})`, source });
    } else if (marker) {
      incidents.markers++;
      incidents.markerCodes.add(marker[1].replace(/\s+/g, ''));
    } else if (isLevel(upper)) {
      incidents.orphanOptativeLevels++;
      student.unassignedOptatives.push({ code: '', level: upper, subject: 'Optativa sense codi', source });
      student.issues.push({ source, text: 'Qualificació d’optativa sense codi de matèria' });
    } else {
      incidents.unknownOptatives++;
      student.issues.push({ source, text: 'Contingut d’optativa pendent d’interpretar' });
    }
  }
  return grades;
}

const maaIndicators = {
  PI: {
    code: 'PI',
    description: 'Pla de suport individualitzat.',
  },
  'PI*': {
    code: 'PI*',
    description: 'Pla de suport individualitzat; avaluació amb criteris de cursos anteriors o posteriors, segons el PI.',
  },
  SIM: {
    code: 'Sim.',
    description: 'Simultanieja els estudis d’ESO amb estudis de Música, Dansa o Educació Física.',
  },
};

function readMaaIndicators(raw, student, source) {
  const tokens = text(raw).split(/[\r\n;,/|]+/).map(value => value.trim()).filter(Boolean);
  for (const token of tokens) {
    const code = token.toLocaleUpperCase('ca').replace(/\s+/g, '').replace(/\.$/, '');
    const definition = maaIndicators[code];
    const indicator = definition ? { ...definition, source } : {
      code: token,
      description: 'Indicador MAA de l’acta pendent d’identificar.',
      source,
    };
    if (!student.markers.some(current => current.code === indicator.code)) student.markers.push(indicator);
  }
}

export function importEso(book) {
  const tables = book.map(sheet => ({ sheet, layout: locateTable(sheet) })).filter(item => item.layout);
  if (!tables.length) throw Error('No s’ha trobat una taula d’ESO amb número, nom d’alumne i optatives.');
  const students = [];
  const displayed = new Map();
  const gradedColumns = new Set();
  const markerOnly = [];
  const incidents = { unknownValues: 0, unknownValuesByCode: {}, repeatedGrades: 0, orphanOptativeLevels: 0,
    unknownOptatives: 0, markers: 0, markerCodes: new Set() };
  for (const { sheet, layout } of tables) {
    const fields = subjectLabels(sheet, layout);
    let active;
    for (const row of sheet.rows.slice(layout.headerIndex + 1)) {
      const ordinalText = text(row.cells[layout.ordinal]);
      if (/^\d+$/.test(ordinalText)) {
        active = { ordinal: Number(ordinalText), name: text(row.cells[layout.name]),
          grades: {}, optatives: [], unassignedOptatives: [], markers: [], issues: [], source: sheet.name };
        students.push(active);
      }
      if (!active) continue;
      for (const field of fields) {
        const raw = text(row.cells[field.column]);
        if (!raw) continue;
        if (field.marker) {
          readMaaIndicators(raw, active, cellSource(sheet, row, field.column));
          continue;
        }
        const source = cellSource(sheet, row, field.column);
        const lines = raw.split(/[\r\n]+/).map(text).filter(Boolean);
        const entries = lines.filter(line => !codeMarkerPattern.test(line));
        if (!entries.length && layout.numbered) markerOnly.push({ student: active, field, source });
        for (const line of entries) {
          const coded = codedLevelPattern.exec(line);
          const result = (coded ? coded[2] : line).toUpperCase();
          const qualifier = coded ? coded[1].toUpperCase().replace(/\s+/g, '') : '';
          // A single source column can contain several graded subjects, e.g. BG3 and FQ3.
          const split = qualifier && (layout.numbered || /^(cien|ciencies|arts|comp)/.test(key(field.code)) || entries.length > 1);
          const mapped = split ? subjectName(qualifier) : '';
          const subject = split ? { ...field, key: `code:${qualifier}`, code: qualifier,
            name: mapped, label: mapped || qualifier } : field;
          if (!displayed.has(subject.key)) displayed.set(subject.key, subject);
          const current = active.grades[subject.key];
          if (!isLevel(result)) {
            incidents.unknownValues++;
            incidents.unknownValuesByCode[result] = (incidents.unknownValuesByCode[result] || 0) + 1;
            active.issues.push({ source, text: `Valor pendent de revisar a ${subject.label}` });
          }
          if (current) {
            incidents.repeatedGrades++;
            active.grades[subject.key] = { ...subject, level: '', raw: [current.raw ?? current.level, line], source, review: true };
            active.issues.push({ source, text: `Més d’una qualificació a ${subject.label}` });
          } else if (isLevel(result)) {
            gradedColumns.add(field.key);
            active.grades[subject.key] = { ...subject, level: result,
              name: qualifier && !split ? qualifierName(field, qualifier) : subject.name,
              qualifier: split ? '' : qualifier, source };
          } else {
            active.grades[subject.key] = { ...subject, level: '', raw: line, source, review: true };
          }
        }
      }
      for (const column of layout.optatives) {
        const source = cellSource(sheet, row, column);
        const raw = row.cells[column];
        const grades = readOptatives(raw, active, source, incidents);
        active.optatives.push(...grades);
        if (grades.length) gradedColumns.add(String(column));
        else if (layout.numbered && column === layout.optatives[0] && text(raw) &&
            text(raw).split(/[\r\n]+/).map(text).filter(Boolean).every(line => codeMarkerPattern.test(line))) {
          markerOnly.push({ student: active, field: { key: String(column),
            label: text(sheet.rows[layout.headerIndex].cells[column]), optional: true }, source });
        }
      }
    }
  }
  if (!students.length) throw Error('S’ha trobat la capçalera d’ESO, però no hi ha cap alumne llegible.');
  const seen = new Set();
  const duplicate = students.find(student => {
    const id = `${student.source}:${student.ordinal}`;
    if (seen.has(id)) return true;
    seen.add(id);
    return false;
  });
  if (duplicate) throw Error('Hi ha números d’alumne repetits dins d’un full. Revisa l’exportació.');
  for (const { student, field, source } of markerOnly) {
    if (!gradedColumns.has(field.key) || (field.optional ? student.optatives.length || student.unassignedOptatives.length :
      Object.values(student.grades).some(grade => grade.column === field.column && grade.level))) continue;
    student.issues.push({ source, missing: true, text: `Sense qualificació a ${field.label}` });
  }
  return { context: readContext(book), students, fields: [...displayed.values()].sort((a, b) => a.column - b.column),
    incidents: { ...incidents, markerCodes: [...incidents.markerCodes] } };
}

export function summarizeEso(session) {
  const subjects = new Map();
  for (const student of session.students) {
    for (const grade of Object.values(student.grades)) {
      if (!grade.level) continue;
      addGrade(subjects, `field:${grade.key}:${grade.qualifier || ''}`, grade.name || grade.label, student, grade.level, false);
    }
    for (const grade of student.optatives) addGrade(subjects, `opt:${grade.code}`, grade.subject, student, grade.level, true);
    for (const grade of student.unassignedOptatives) addGrade(subjects, 'opt:unassigned', grade.subject, student, grade.level, true);
  }
  const rankedSubjects = [...subjects.values()].map(subject => ({ ...subject,
    count: Object.values(subject.levels).reduce((sum, value) => sum + value, 0),
    notAchieved: subject.levels.NA,
  })).sort((a, b) => b.notAchieved - a.notAchieved || a.name.localeCompare(b.name, 'ca'));
  const studentsByBalance = { passed: 0, some: 0, many: 0, provisional: 0 };
  let noteCount = 0;
  let notAchieved = 0;
  for (const student of session.students) {
    const grades = [...Object.values(student.grades).filter(grade => grade.level),
      ...student.optatives, ...student.unassignedOptatives];
    const count = grades.filter(grade => grade.level === 'NA').length;
    noteCount += grades.length;
    notAchieved += count;
    student.provisional = student.issues.length > 0 || !grades.length;
    student.balance = student.provisional ? 'provisional' : count === 0 ? 'passed' : count <= 2 ? 'some' : 'many';
    studentsByBalance[student.balance]++;
    student.notAchieved = count;
    student.gradeCount = grades.length;
  }
  return { subjects: rankedSubjects, studentsByBalance, noteCount, notAchieved };
}

function addGrade(map, keyName, name, student, level, optative) {
  let subject = map.get(keyName);
  if (!subject) {
    subject = { key: keyName, name, optative, levels: { NA: 0, AS: 0, AN: 0, AE: 0 }, grades: [] };
    map.set(keyName, subject);
  }
  subject.levels[level]++;
  subject.grades.push({ student, level });
}

export { levelNames };
