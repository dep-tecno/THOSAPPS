'use strict';

const SeguimentImport = (() => {
  const HEADER_FIELDS = [
    {key:'number', label:'Número', match:value => value === 'NUMERO'},
    {key:'name', label:'Nom', match:value => value === 'NOM'},
    {key:'surname', label:'Cognoms', match:value => value === 'COGNOMS'},
    {key:'t1', label:'1r trimestre', match:value => value.includes('1RTRIMESTRE') || value.includes('1ERTRIMESTRE')},
    {key:'t2', label:'2n trimestre', match:value => value.includes('2NTRIMESTRE') || value.includes('2ONTRIMESTRE')},
    {key:'t3', label:'3r trimestre', match:value => value.includes('3RTRIMESTRE') || value.includes('3ERTRIMESTRE')},
    {key:'final', label:'Total del curs', match:value => value.includes('TOTALDELCURS') || value === 'FINAL'}
  ];

  function normalize(value) {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
  }

  async function readProject(file) {
    if (!file) throw Error('Selecciona el JSON de la Fitxa d’inici.');
    if (file.size > 12 * 1024 * 1024) throw Error('El JSON supera els 12 MB admesos.');
    const project = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
    if (project?.format !== 'thosredtape-project') {
      throw Error('Aquest fitxer no és un JSON de la Fitxa d’inici de THOSredTAPE.');
    }
    await FitxaProjecte.validate(project);
    const identity = project.identificacio;
    if (!['ESO','BATX'].includes(identity?.etapa)) {
      throw Error('La Fitxa ha d’identificar l’etapa ESO o Batxillerat.');
    }
    if (!Array.isArray(project.planificacio?.situacions)) {
      throw Error('El JSON no conté la planificació de la Fitxa d’inici.');
    }
    return project;
  }

  function inferMapping(header) {
    const columns = Object.keys(header || {}).sort((a, b) => columnNumber(a) - columnNumber(b));
    const mapping = {};
    for (const field of HEADER_FIELDS) {
      const match = columns.find(column => field.match(normalize(header[column])));
      if (match) mapping[field.key] = match;
    }
    return {columns, mapping};
  }

  function columnNumber(column) {
    return [...column].reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0);
  }

  async function readWorkbook(file) {
    if (!file) throw Error('Selecciona el full de càlcul de notes.');
    const workbook = await SeguimentExcel.open(file);
    const sheets = [];
    for (let index = 0; index < workbook.sheets.length; index++) {
      sheets.push({
        index,
        name:workbook.sheets[index].name,
        rows:await workbook.read(index)
      });
    }
    const firstSheet = sheets.find(sheet => sheet.rows.length > 0);
    if (!firstSheet) throw Error('No s’han trobat dades als fulls de càlcul.');
    const header = firstSheet.rows[0];
    const detected = inferMapping(header);
    const headerSignature = row => Object.keys(row || {})
      .filter(column => normalize(row[column]))
      .sort((a, b) => columnNumber(a) - columnNumber(b))
      .map(column => column + ':' + normalize(row[column]))
      .join('|');
    const expectedHeader = headerSignature(header);
    if (sheets.some(sheet => !sheet.rows.length || headerSignature(sheet.rows[0]) !== expectedHeader)) {
      throw Error('Les pestanyes del mateix Excel han de compartir les capçaleres de la plantilla comuna.');
    }
    return {
      sheets,
      header,
      columns:detected.columns,
      mapping:detected.mapping
    };
  }

  function headersForFields() {
    return HEADER_FIELDS.map(({key, label}) => ({key, label}));
  }

  return {
    readProject,
    readWorkbook,
    headersForFields
  };
})();
