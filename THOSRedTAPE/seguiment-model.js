'use strict';

const SeguimentModel = (() => {
  const STEPS = [
    'Identificació',
    'Seguiment pedagògic',
    'Temporització',
    'Canvis de temporització',
    'Resultats trimestrals',
    'Valoració final',
    'Revisió i Word'
  ];

  const TERMS = [
    {key:'t1', label:'1r Trimestre'},
    {key:'t2', label:'2n Trimestre'},
    {key:'t3', label:'3r Trimestre'},
    {key:'final', label:'Final'}
  ];

  const TIME_REASONS = [
    'Festius, dies de lliure disposició o canvis en el calendari escolar.',
    'Sortides, activitats de centre o altres activitats coincidents amb les sessions.',
    'Absències, substitucions o canvis d’horari.',
    'Indisponibilitat d’espais, materials o equipaments, o incidències tècniques.',
    'Més temps necessari per consolidar aprenentatges o reforçar continguts previs.',
    'Reordenació de les unitats o ajust de la durada de les activitats i dels projectes.'
  ];

  const ANNOTATIONS = [
    'Revisar la distribució del temps entre les unitats o situacions d’aprenentatge.',
    'Reservar més temps per a les unitats que han necessitat més hores per consolidar els aprenentatges.',
    'Ajustar la temporització de les unitats amb diferències entre les hores previstes i les realitzades.',
    'Revisar l’ordre o la seqüència de les unitats i situacions d’aprenentatge.',
    'Reforçar aprenentatges previs relacionats amb els resultats observats.',
    'Incorporar activitats de pràctica guiada, exemples resolts i bastides progressives.',
    'Preveure comprovacions intermèdies i retorn formatiu durant les unitats.',
    'Revisar l’alineació entre les activitats, els criteris i els instruments d’avaluació.',
    'Revisar els materials, els recursos, els espais o els equipaments quan les observacions del curs n’hagin registrat incidències.'
  ];

  const PROGRAMMING_OPTIONS = [
    'Ajustar les hores previstes d’unitats o situacions d’aprenentatge segons les diferències de temporització confirmades.',
    'Revisar l’ordre o la seqüència de les unitats i situacions d’aprenentatge.',
    'Revisar l’abast i la distribució dels continguts previstos al llarg del curs.',
    'Reorganitzar o agrupar activitats i situacions d’aprenentatge.',
    'Revisar l’alineació de la programació amb els criteris i les activitats d’avaluació.'
  ];

  const METHODOLOGY_OPTIONS = [
    'Incorporar més pràctica guiada i exemples resolts.',
    'Presentar les instruccions per passos i dividir les tasques complexes en fases.',
    'Combinar el treball individual, per parelles i en grups flexibles.',
    'Ajustar els ritmes de treball i preveure més temps per a determinades activitats.',
    'Incorporar comprovacions intermèdies i retorn formatiu.',
    'Ampliar els suports visuals, les guies, els esquemes o els materials de consulta.'
  ];

  const IMPROVEMENT_OPTIONS = [
    'Reforçar aprenentatges previs relacionats amb les dificultats observades.',
    'Preveure activitats de repàs i consolidació durant el curs.',
    'Revisar les activitats i els instruments d’avaluació en relació amb els criteris aplicats.',
    'Fer seguiment periòdic dels indicadors per valorar els ajustos proposats.',
    'Revisar la disponibilitat de materials, espais o equipaments quan se n’hagin registrat incidències.'
  ];

  const REASON_OPTIONS = [
    'Temps efectiu insuficient per treballar o consolidar els aprenentatges, si les dades de temporització ho avalen.',
    'Dificultats amb els aprenentatges previs necessaris.',
    'Diferències importants en els nivells inicials o en els ritmes d’aprenentatge del grup.',
    'Complexitat dels continguts o de les activitats proposades.',
    'Interrupcions del calendari o de les sessions lectives.',
    'Assistència irregular del grup.',
    'Cal ajustar les estratègies metodològiques, els suports o els recursos disponibles.',
    'Cal revisar l’alineació entre les activitats, els criteris i els instruments d’avaluació.',
    'Les dades disponibles no permeten identificar una causa concreta.'
  ];

  const STANDARD_ADAPTATIONS = [
    'Les adaptacions metodològiques tenen com a finalitat facilitar la participació de l’alumnat i l’accés als aprenentatges de la matèria. Segons les necessitats educatives del grup i les orientacions del centre, es poden presentar les instruccions pas a pas, oferir exemples resolts i suports visuals, dividir les tasques complexes en fases i ajustar el temps disponible per fer-les. També es poden facilitar guies, esquemes o materials de consulta que ajudin l’alumnat a organitzar-se i treballar amb més autonomia.',
    'L’organització de l’aula pot combinar el treball individual, per parelles i en grups flexibles, amb moments de suport docent i de treball autònom. Les comprovacions breus de comprensió i el retorn durant les activitats permeten detectar dificultats i ajustar els suports a mesura que l’alumnat progressa. Quan escau, es poden oferir diferents formats perquè l’alumnat mostri el que ha après, d’acord amb els criteris d’avaluació aplicables.',
    'Quan un alumne o alumna té un pla de suport individualitzat amb mesures curriculars, la planificació de la matèria pren com a referència els aprenentatges prioritzats i els criteris d’avaluació recollits al seu pla. Sempre que sigui possible, es treballa a partir de les mateixes situacions d’aprenentatge que el grup, amb les adaptacions que preveu el PI en les tasques, els materials, els suports o el grau de complexitat. El professorat recull evidències del progrés a través de les activitats i les produccions de l’alumne, les valora segons els criteris establerts al seu PI i comparteix el seguiment amb l’equip docent per ajustar els suports quan calgui.'
  ];

  function emptyCounts(stage) {
    if (stage === 'ESO') return {
      total:0, na:0, as:0, an:0, ae:0,
      detectedCodes:{NA:0, AS:0, AN:0, AE:0},
      missing:0, unclassified:0, hasData:false
    };
    return {total:0, noAprovats:0, aprovats:0, destacats:0, missing:0, unclassified:0, hasData:false};
  }

  function parseGrade(value) {
    const text = String(value ?? '').trim().replace(/\s/g, '').replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
    const grade = Number(text);
    return Number.isFinite(grade) && grade >= 0 && grade <= 10 ? grade : null;
  }

  function classify(value, stage, confirmESO) {
    const text = String(value ?? '').trim();
    if (!text) return {bucket:null, missing:true};
    if (stage === 'ESO') {
      const code = text.toUpperCase();
      const recognized = ['NA','AS','AN','AE'].includes(code);
      if (!confirmESO) return {bucket:null, missing:false, detectedCode:recognized ? code : null};
      return recognized
        ? {bucket:code.toLowerCase(), missing:false, detectedCode:code}
        : {bucket:null, missing:false};
    }
    const grade = parseGrade(text);
    if (grade === null) return {bucket:null, missing:false};
    if (grade < 5) return {bucket:'noAprovats', missing:false};
    if (grade < 8) return {bucket:'aprovats', missing:false};
    return {bucket:'destacats', missing:false};
  }

  function summarize(records, termKey, stage, confirmESO) {
    const result = emptyCounts(stage);
    for (const record of records) {
      const item = classify(record.grades[termKey], stage, confirmESO);
      if (item.detectedCode) result.detectedCodes[item.detectedCode]++;
      if (item.missing) {
        result.missing++;
      } else if (!item.bucket) {
        result.unclassified++;
      } else {
        result[item.bucket]++;
        result.total++;
      }
    }
    result.hasData = result.total > 0;
    return result;
  }

  function recordsFromRows(rows, mapping) {
    return rows.slice(1).map(row => ({
      number: mapping.number ? String(row[mapping.number] ?? '').trim() : '',
      name: String(row[mapping.name] ?? '').trim(),
      surname: String(row[mapping.surname] ?? '').trim(),
      grades:{
        t1:String(row[mapping.t1] ?? '').trim(),
        t2:String(row[mapping.t2] ?? '').trim(),
        t3:String(row[mapping.t3] ?? '').trim(),
        final:String(row[mapping.final] ?? '').trim()
      }
    })).filter(record => record.number || record.name || record.surname || Object.values(record.grades).some(Boolean));
  }

  function summarizeRecords(records, stage, confirmESO) {
    return TERMS.map(term => ({
      key:term.key,
      label:term.label,
      summary:summarize(records, term.key, stage, confirmESO),
      manual:false,
      reconciled:false
    }));
  }

  const displayDate = iso => iso ? iso.split('-').reverse().join('/') : '';

  function planning(project) {
    const {planificacio:plan, identificacio:identity} = project;
    const ud = plan.organitzacio === 'UD';
    const kind = ud ? 'UD' : 'SA';
    const optative = identity.tipusMateria === 'optativa-centre';
    const period = plan.periode;
    const duration = optative ? '4 mesos' + (period.inici && period.fi
      ? ' · ' + displayDate(period.inici) + ' – ' + displayDate(period.fi) : '') : '';
    const units = plan.situacions.map((item, index) => {
      const term = optative ? null : item.trimestre;
      const start = displayDate(item.dataInici);
      return {
        id:item.id, title:item.titol, label:kind + ' ' + (index + 1) + ' · ' + item.titol,
        planned:item.horesPrevistes, startDate:item.dataInici, term,
        schedule:[optative ? '4 mesos' : ['','1r trimestre','2n trimestre','3r trimestre'][term],
          start && 'Inici previst ' + start].filter(Boolean).join(' · '),
        saberIds:[...item.saberIds], competenciaIds:[...item.competenciaIds],
        contents:[...(item.contingutsOrigen ?? [item.contingutOrigen])],
        challenges:ud ? FitxaProjecte.integratedChallenges(project, item) : []
      };
    });
    const total = units.reduce((sum, item) => sum + item.planned, 0);
    const count = units.reduce((sum, item) => sum + item.challenges.length, 0);
    const summary = [units.length + ' ' + kind, total + ' h programades',
      count && (count === 1 ? '1 SA integrada' : count + ' SA integrades'),
      optative && 'Optativa de centre', optative && 'Matèria mare · ' + identity.materiaMare, duration
    ].filter(Boolean).join(' · ');
    return {kind, units, summary, duration, mother:optative ? identity.materiaMare : ''};
  }

  function createGroup(sheetName, plan) {
    return {
      name:String(sheetName),
      records:[],
      evaluations:[],
      resultsReviewed:false,
      folderUrl:'',
      kind:plan.kind,
      timing:plan.units.map(item => ({...item, actual:'', observations:''})),
      noChangesConfirmed:false,
      changesConfirmed:false,
      changes:[],
      annotations:[],
      annotationsOther:'',
      includeStudents:false,
      studentsNoAssolits:[],
      studentListReviewed:false,
      reasonSelections:{aprovats:[], destacats:[]},
      reasonOther:{aprovats:'', destacats:''},
      explanation:{aprovats:'', destacats:''},
      improvements:{aprovats:'', destacats:''},
      programmingSelections:[],
      programmingOther:'',
      methodologySelections:[],
      methodologyOther:'',
      improvementSelections:[],
      improvementOther:'',
      otherObservations:''
    };
  }

  function importGroupRows(group, rows, mapping, stage, confirmESO) {
    group.codesConfirmed = !!confirmESO;
    group.records = recordsFromRows(rows, mapping);
    group.evaluations = summarizeRecords(group.records, stage, confirmESO);
    group.resultsReviewed = false;
    updateStudentList(group, stage, confirmESO);
  }

  function updateStudentList(group, stage, confirmESO) {
    group.studentsNoAssolits = group.records.filter(record => {
      const outcome = classify(record.grades.final, stage, confirmESO);
      return stage === 'ESO' ? outcome.bucket === 'na' : outcome.bucket === 'noAprovats';
    }).map(record => ({
      name:record.name,
      surname:record.surname,
      selected:true
    }));
    group.studentListReviewed = false;
  }

  function finalStatistics(group, stage) {
    const raw = summarize(group.records, 'final', stage, group.codesConfirmed);
    const grades = stage === 'BATX' ? group.records.map(record => parseGrade(record.grades.final))
      .filter(value => value !== null).sort((a, b) => a - b) : [];
    const middle = Math.floor(grades.length / 2);
    return {
      enrolled:group.records.length,
      valid:raw.total,
      missing:raw.missing,
      unclassified:raw.unclassified,
      numericCount:grades.length,
      mean:grades.length ? grades.reduce((sum, value) => sum + value, 0) / grades.length : null,
      median:grades.length ? (grades.length % 2 ? grades[middle] : (grades[middle - 1] + grades[middle]) / 2) : null
    };
  }

  function approved(summary, stage) {
    return stage === 'ESO'
      ? (summary.as || 0) + (summary.an || 0) + (summary.ae || 0)
      : (summary.aprovats || 0) + (summary.destacats || 0);
  }

  function standout(summary, stage) {
    return stage === 'ESO'
      ? (summary.an || 0) + (summary.ae || 0)
      : (summary.destacats || 0);
  }

  function percent(count, total) {
    return total > 0 ? 100 * count / total : null;
  }

  function validSummary(summary, stage) {
    if (!Number.isInteger(summary.total) || summary.total < 0) return false;
    const keys = stage === 'ESO' ? ['na','as','an','ae'] : ['noAprovats','aprovats','destacats'];
    const counts = keys.map(key => summary[key]);
    return counts.every(value => Number.isInteger(value) && value >= 0)
      && counts.reduce((total, value) => total + value, 0) === summary.total;
  }

  function hoursDifference(item) {
    const planned = Number(item.planned);
    const actual = item.actual === '' || item.actual == null ? null : Number(item.actual);
    if (!Number.isFinite(planned) || actual === null || !Number.isFinite(actual)) return null;
    return actual - planned;
  }

  return {
    STEPS,
    TERMS,
    TIME_REASONS,
    ANNOTATIONS,
    PROGRAMMING_OPTIONS,
    METHODOLOGY_OPTIONS,
    IMPROVEMENT_OPTIONS,
    REASON_OPTIONS,
    STANDARD_ADAPTATIONS,
    planning,
    createGroup,
    emptyCounts,
    importGroupRows,
    summarize,
    updateStudentList,
    finalStatistics,
    approved,
    standout,
    percent,
    validSummary,
    hoursDifference
  };
})();
