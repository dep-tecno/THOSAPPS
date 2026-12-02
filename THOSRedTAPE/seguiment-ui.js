'use strict';

(() => {
  const screen = document.getElementById('screen');
  const stepsNode = document.getElementById('steps');
  const actions = document.getElementById('actions');
  const status = document.getElementById('status');
  const app = {
    step:0,
    project:null,
    workbook:null,
    selected:new Set(),
    mapping:{},
    codeConfirmed:false,
    previewed:false,
    imported:false,
    groups:new Map(),
    common:null,
    globalReview:createReview(),
    renderedStep:null
  };

  function createReview() {
    return {
      reasonSelections:{aprovats:[], destacats:[]},
      reasonOther:{aprovats:'', destacats:''},
      explanation:{aprovats:'', destacats:''},
      improvements:{aprovats:'', destacats:''}
    };
  }

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[char]);

  function setStatus(message, warning = false) {
    status.textContent = message;
    status.classList.toggle('warning', warning);
  }

  function identityFromProject(project) {
    const identity = project.identificacio;
    return {
      department:identity.departament || '',
      academic:identity.cursAcademic || '',
      subject:identity.materia || '',
      teacher:identity.professor || '',
      stage:identity.etapa,
      level:identity.nivell || ''
    };
  }

  function selectedSheets() {
    if (!app.workbook) return [];
    return app.workbook.sheets.filter(sheet => app.selected.has(sheet.index));
  }

  function ensureGroup(sheet) {
    if (!app.project) return null;
    if (!app.groups.has(sheet.index)) {
      app.groups.set(sheet.index, SeguimentModel.createGroup(
        sheet.name,
        app.project.planificacio.situacions || []
      ));
    }
    return app.groups.get(sheet.index);
  }

  function selectedGroups() {
    return selectedSheets().map(ensureGroup).filter(Boolean);
  }

  function mappingIsValid() {
    const required = ['number','name','surname','t1','t2','t3','final'];
    const columns = required.map(key => app.mapping[key]);
    return required.every(key => !!app.mapping[key])
      && new Set(columns).size === columns.length;
  }

  function canPreview() {
    if (!app.project || !app.workbook || !selectedSheets().length || !mappingIsValid()) return false;
    return true;
  }

  function canConfirmImport() {
    return canPreview() && app.previewed
      && (app.project.identificacio.etapa !== 'ESO' || app.codeConfirmed);
  }

  function buildPreview() {
    const previews = [];
    for (const sheet of selectedSheets()) {
      const group = SeguimentModel.createGroup(sheet.name, app.project.planificacio.situacions || []);
      SeguimentModel.importGroupRows(
        group,
        sheet.rows,
        app.mapping,
        app.project.identificacio.etapa,
        app.project.identificacio.etapa !== 'ESO' || app.codeConfirmed
      );
      previews.push({index:sheet.index, name:sheet.name, evaluations:group.evaluations});
    }
    return previews;
  }

  function commitImport() {
    if (!canConfirmImport()) return false;
    for (const sheet of selectedSheets()) {
      const group = ensureGroup(sheet);
      SeguimentModel.importGroupRows(
        group,
        sheet.rows,
        app.mapping,
        app.project.identificacio.etapa,
        app.project.identificacio.etapa !== 'ESO' || app.codeConfirmed
      );
    }
    app.imported = true;
    return true;
  }

  function renderProgress() {
    stepsNode.innerHTML = '<ol class="step-cards">' + SeguimentModel.STEPS.map((name, index) => {
      const state = index < app.step ? 'is-complete' : index === app.step ? 'is-current' : 'is-upcoming';
      const label = index < app.step ? 'Fet' : index === app.step ? 'En curs' : 'Per fer';
      return '<li class="step-card ' + state + '"'
        + (index === app.step ? ' aria-current="step"' : '') + '>'
        + '<span class="step-head"><span class="step-number">' + String(index + 1).padStart(2, '0')
        + '</span><span class="step-state">' + label + '</span></span>'
        + '<span class="step-name">' + esc(name) + '</span></li>';
    }).join('') + '</ol>';
  }

  function renderField(label, value, key, type = 'text') {
    return '<label>' + esc(label)
      + '<input type="' + type + '" data-common="' + esc(key) + '" value="' + esc(value) + '">'
      + '</label>';
  }

  function renderStep0() {
    const projectCard = '<article class="file-card' + (app.project ? ' is-loaded' : '') + '">'
      + '<div class="file-card-top"><span class="file-icon" aria-hidden="true">JSON</span>'
      + '<span class="file-state">' + (app.project ? 'Carregat' : 'Obligatori') + '</span></div>'
      + '<h3>Fitxa d’inici</h3><p>Recupera les dades comunes, l’etapa i les hores programades del projecte.</p>'
      + '<button type="button" id="open-project">' + (app.project ? 'Canvia el JSON' : 'Selecciona el JSON') + '</button>'
      + '<input id="project-file" type="file" accept=".json,application/json" hidden>'
      + (app.project ? '<p class="file-detail">' + esc(app.common.stage + ' · ' + app.common.level) + '</p>'
        : '<p class="file-detail">Encara no has seleccionat el fitxer.</p>') + '</article>';
    const workbookCard = '<article class="file-card' + (app.workbook ? ' is-loaded' : '') + '">'
      + '<div class="file-card-top"><span class="file-icon" aria-hidden="true">XLSX</span>'
      + '<span class="file-state">' + (app.workbook ? 'Carregat' : 'Obligatori') + '</span></div>'
      + '<h3>Full de notes</h3><p>Cada pestanya representa un grup. Revisa les columnes i els recomptes abans d’importar.</p>'
      + '<button type="button" id="open-excel">' + (app.workbook ? 'Canvia l’Excel' : 'Selecciona l’Excel') + '</button>'
      + '<input id="excel-file" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>'
      + (app.workbook ? '<p class="file-detail">' + app.workbook.sheets.length + ' pestanyes detectades · dades en memòria</p>'
        : '<p class="file-detail">Encara no has seleccionat el fitxer.</p>') + '</article>';

    let identity = '';
    if (app.common) {
      identity = '<fieldset><legend>Dades comunes de la Fitxa</legend><div class="grid">'
        + renderField('Departament', app.common.department, 'department')
        + renderField('Curs acadèmic', app.common.academic, 'academic')
        + renderField('Matèria', app.common.subject, 'subject')
        + renderField('Professor', app.common.teacher, 'teacher')
        + '<label>Etapa i nivell<input value="' + esc(app.common.level + ' ' + app.common.stage) + '" disabled></label>'
        + '</div><p class="hint">El nom de cada pestanya identifica el grup. Cada grup seleccionat tindrà el seu Word.</p></fieldset>';
    }

    let sheets = '';
    if (app.workbook) {
      sheets = '<fieldset><legend>Pestanyes de grup</legend><div class="sheet-list">'
        + app.workbook.sheets.map(sheet => {
          const checked = app.selected.has(sheet.index) ? ' checked' : '';
          return '<label class="check"><input type="checkbox" data-sheet="' + sheet.index + '"' + checked + '>'
            + '<span>' + esc(sheet.name) + '</span></label>';
        }).join('')
        + '</div><p class="hint">Les pestanyes estan seleccionades per defecte. Desmarca les que no formin part d’aquest seguiment.</p></fieldset>';
    }

    let mapping = '';
    if (app.workbook) {
      const fields = SeguimentImport.headersForFields();
      const options = '<option value="">Selecciona una columna</option>'
        + app.workbook.columns.map(column => '<option value="' + esc(column) + '">'
          + esc(column + ' · ' + (app.workbook.header[column] || '')) + '</option>').join('');
      mapping = '<fieldset><legend>Revisa les capçaleres i el mapatge</legend>'
        + '<div class="grid">'
        + fields.map(field => {
          const selected = app.mapping[field.key] || '';
          return '<label>' + esc(field.label)
            + '<select data-map="' + esc(field.key) + '">'
            + options.replace('value="' + esc(selected) + '"', 'value="' + esc(selected) + '" selected')
            + '</select></label>';
        }).join('')
        + '</div><p class="hint">Comprova que Número, Nom, Cognoms, els tres trimestres i Total del curs apunten a les columnes correctes.</p>';
      if (app.project?.identificacio.etapa === 'ESO') {
        mapping += '<p class="notice">ESO · Les qualificacions són codis de lletres. Es compten com a NA, AS, AN i AE només després que en confirmis la correspondència. La previsualització agregada ja mostra quins codis s’han llegit.</p>';
        mapping += '<label class="check"><input type="checkbox" data-confirm-codes'
          + (app.codeConfirmed ? ' checked' : '') + '><span>Confirmo que a ESO els codis NA, AS, AN i AE del full corresponen a aquestes categories.</span></label>';
      } else if (app.project?.identificacio.etapa === 'BATX') {
        mapping += '<p class="notice">Batxillerat · Les qualificacions són numèriques. Es classifiquen com a no aprovades (&lt;5), aprovades (5–&lt;8) i destacades (≥8). Els valors buits o no numèrics queden pendents de revisió.</p>';
      }
      mapping += '<div class="tools"><button type="button" class="primary" data-preview'
        + (canPreview() ? '' : ' disabled') + '>'
        + (app.previewed ? 'Actualitza la previsualització' : 'Previsualitza els recomptes') + '</button>'
        + '</div>';
      mapping += '</fieldset>';
    }

    let preview = '';
    if (app.previewed) preview = renderPreviewTable(buildPreview());
    const confirmation = app.imported
      ? '<p class="notice">Importació confirmada. Les qualificacions individuals continuen només en memòria en aquest dispositiu.</p>'
      : '';

    return '<h2>1. Identificació</h2>'
      + '<p>Carrega els dos fitxers obligatoris per començar. El JSON aporta les dades comunes; l’Excel, els grups i els resultats.</p>'
      + '<div class="file-cards">' + projectCard + workbookCard + '</div>'
      + identity + sheets + mapping + preview + confirmation;
  }

  function renderChecks(options, selected, attributes) {
    return '<div class="option-list">' + options.map(option => {
      const checked = selected.includes(option) ? ' checked' : '';
      return '<label class="check"><input type="checkbox" ' + attributes + ' data-item="' + esc(option) + '"' + checked + '>'
        + '<span>' + esc(option) + '</span></label>';
    }).join('') + '</div>';
  }

  function renderGroupDetails(title, groups, renderBody) {
    if (!groups.length) return '<p class="notice warning">Selecciona almenys un grup al primer pas.</p>';
    return groups.map((group, index) =>
      '<details class="group-card" data-group-card="' + groupIndex(group) + '"' + (index === 0 ? ' open' : '') + '>'
      + '<summary>' + esc(title + ' · ' + group.name) + '</summary>'
      + renderBody(group) + '</details>'
    ).join('');
  }

  function renderStep1() {
    return '<h2>2. Seguiment pedagògic</h2>'
      + '<p>Introdueix l’enllaç obligatori a la carpeta de Diversitat de cada grup.</p>'
      + renderGroupDetails('Grup', selectedGroups(), group =>
        '<label>Enllaç a la carpeta de Diversitat'
        + '<input type="url" data-group="' + groupIndex(group) + '" data-group-field="folderUrl"'
        + ' value="' + esc(group.folderUrl) + '" placeholder="https://">'
        + '<small>El Word inclourà un enllaç a aquesta carpeta. No s’obrirà ni es carregarà.</small></label>'
        + '<details><summary>Text estàndard d’adaptacions metodològiques i PI curriculars</summary>'
        + SeguimentModel.STANDARD_ADAPTATIONS.map(text => '<p>' + esc(text) + '</p>').join('')
        + '</details>'
      );
  }

  function groupIndex(group) {
    for (const [index, value] of app.groups) if (value === group) return index;
    return -1;
  }

  function renderStep2() {
    return '<h2>3. Temporització</h2>'
      + '<p>Les unitats i les hores programades provenen de la Fitxa. Introdueix les hores reals o confirma totes les hores d’un curs amb un sol botó.</p>'
      + renderGroupDetails('Temporització', selectedGroups(), group => {
        const index = groupIndex(group);
        const rows = group.timing.map((item, rowIndex) => {
          const difference = SeguimentModel.hoursDifference(item);
          const differenceText = difference === null ? 'Pendent de completar'
            : 'Diferència ' + (difference > 0 ? '+' : '') + difference + ' h';
          return '<tr><td>' + esc(item.title) + '</td><td>' + esc(item.planned ?? 'Pendent') + '</td>'
            + '<td><input type="number" min="0" step="0.5" data-group="' + index + '" data-timing="' + rowIndex
            + '" data-time-field="actual" value="' + esc(item.actual) + '" aria-label="Hores realitzades"></td>'
            + '<td><textarea data-group="' + index + '" data-timing="' + rowIndex + '" data-time-field="observations"'
            + ' aria-label="Observacions de la unitat">' + esc(item.observations) + '</textarea>'
            + '<small data-difference="' + index + ':' + rowIndex + '">' + esc(differenceText) + '</small></td>'
            + '</tr>';
        }).join('');
        const plannedTotal = group.timing.reduce((sum, item) => sum + (Number(item.planned) || 0), 0);
        const actualValues = group.timing.map(item => item.actual).filter(value => value !== '' && value != null);
        const actualTotal = actualValues.length === group.timing.length
          ? actualValues.reduce((sum, value) => sum + Number(value), 0)
          : null;
        const diffTotal = actualTotal === null ? 'Pendent' : (actualTotal - plannedTotal) + ' h';
        return '<div class="tools timing-actions"><button type="button" class="primary" data-confirm-planned="' + index + '">'
          + 'Confirma totes les hores com a iguals que les programades</button>'
          + '<span class="hint">Aquesta confirmació només s’aplica a ' + esc(group.name) + '.</span></div>'
          + '<div class="scroll"><table><thead><tr><th>Unitat didàctica</th><th>Hores programades</th>'
          + '<th>Hores realitzades</th><th>Observacions</th></tr></thead><tbody>'
          + rows + '<tr><th>Total</th><th>' + plannedTotal + '</th><th data-timing-actual-total="' + index + '">'
          + (actualTotal === null ? 'Pendent' : actualTotal) + '</th><th data-timing-difference-total="' + index + '">'
          + esc(diffTotal) + '</th></tr></tbody></table></div>'
          + '<div data-timing-charts="' + index + '">' + renderTimingCharts(group) + '</div>';
      });
  }

  const CUSTOM_CHANGE_MOTIVE = '__personalitzat__';

  function changeMotiveChoice(change) {
    if (change.reasonChoice) return change.reasonChoice;
    if (change.reasons?.length) return change.reasons[0];
    if (String(change.otherReason || change.customReason || '').trim()) return CUSTOM_CHANGE_MOTIVE;
    return '';
  }

  function customChangeMotive(change) {
    return String(change.customReason || change.otherReason || '');
  }

  function selectedChangeMotive(change) {
    const choice = changeMotiveChoice(change);
    return choice === CUSTOM_CHANGE_MOTIVE ? customChangeMotive(change).trim() : choice;
  }

  function renderChange(group, groupKey, change, changeIndex) {
    const unitOptions = '<option value="">Canvi general</option>' + group.timing.map(item =>
      '<option value="' + esc(item.id) + '"' + (change.unitId === item.id ? ' selected' : '') + '>'
      + esc(item.title) + '</option>').join('');
    const choice = changeMotiveChoice(change);
    const radioName = 'change-motive-' + groupKey + '-' + changeIndex;
    const options = SeguimentModel.TIME_REASONS.map(reason =>
      '<label class="check"><input type="radio" name="' + radioName + '" data-change-motive data-group="' + groupKey
      + '" data-change-index="' + changeIndex + '" value="' + esc(reason) + '"'
      + (choice === reason ? ' checked' : '') + '><span>' + esc(reason) + '</span></label>'
    ).join('')
      + '<label class="check"><input type="radio" name="' + radioName + '" data-change-motive data-group="' + groupKey
      + '" data-change-index="' + changeIndex + '" value="' + CUSTOM_CHANGE_MOTIVE + '"'
      + (choice === CUSTOM_CHANGE_MOTIVE ? ' checked' : '')
      + '><span>Motiu personalitzat</span></label>';
    return '<fieldset><legend>Canvi ' + (changeIndex + 1) + '</legend>'
      + '<label>Unitat o situació d’aprenentatge<select data-group="' + groupKey + '" data-change-index="' + changeIndex
      + '" data-change-field="unitId">' + unitOptions + '</select></label>'
      + '<p>Tria un únic motiu de les targetes o selecciona «Motiu personalitzat».</p>'
      + '<div class="option-list">' + options + '</div>'
      + '<div data-custom-motive="' + groupKey + ':' + changeIndex + '"'
      + (choice === CUSTOM_CHANGE_MOTIVE ? '' : ' hidden') + '><label>Motiu personalitzat<textarea data-group="'
      + groupKey + '" data-change-index="' + changeIndex + '" data-change-field="customReason"'
      + ' aria-label="Escriu el motiu personalitzat">' + esc(customChangeMotive(change)) + '</textarea></label></div>'
      + '<button type="button" data-remove-change="' + groupKey + ':' + changeIndex + '">Elimina aquest canvi</button></fieldset>';
  }

  function renderStep3() {
    return '<h2>4. Canvis de temporització</h2>'
      + '<p>Respon per separat per a cada grup. Si hi ha canvis, indica la unitat afectada i tria un únic motiu.</p>'
      + renderGroupDetails('Canvis de temporització', selectedGroups(), group => {
        const index = groupIndex(group);
        const noSelected = group.noChangesConfirmed;
        const yesSelected = group.changesConfirmed;
        const decision = '<fieldset class="change-decision"><legend>Hi ha hagut canvis en la temporització d’aquest grup?</legend>'
          + '<div class="option-list decision-list">'
          + '<label class="check decision-card"><input type="radio" name="change-decision-' + index
          + '" data-change-decision="' + index + '" value="no"' + (noSelected ? ' checked' : '')
          + (group.changes.length ? ' disabled' : '') + '><span><strong>No</strong><small>No hi ha hagut modificacions.</small></span></label>'
          + '<label class="check decision-card"><input type="radio" name="change-decision-' + index
          + '" data-change-decision="' + index + '" value="yes"' + (yesSelected ? ' checked' : '')
          + '><span><strong>Sí</strong><small>Vull registrar un o més canvis.</small></span></label>'
          + '</div>'
          + (group.changes.length ? '<p class="hint">Per confirmar que no hi ha canvis, elimina primer els registres afegits.</p>' : '')
          + '</fieldset>';
        if (noSelected) return decision;
        if (!yesSelected) return decision + '<p class="hint">Tria «No» o «Sí» per continuar.</p>';
        return decision
          + '<div class="change-list">'
          + group.changes.map((change, changeIndex) => renderChange(group, index, change, changeIndex)).join('')
          + '</div><button type="button" data-add-change="' + index + '">'
          + (group.changes.length ? 'Afegeix un altre canvi' : 'Afegeix el primer canvi') + '</button>';
      });
  }

  function resultHeaders(stage) {
    return stage === 'ESO'
      ? ['Total','NA','AS','AN','AE','% Aprovats','% Destacats']
      : ['Total','No aprovats (&lt;5)','Aprovats (5–&lt;8)','Destacats (≥8)','% Aprovats','% Destacats'];
  }

  function summaryInput(groupIndexValue, evaluation, field) {
    const summary = evaluation.summary;
    const value = evaluation.manual || summary.hasData ? summary[field] : '';
    return '<input type="number" min="0" step="1" data-summary-group="' + groupIndexValue
      + '" data-summary-key="' + esc(evaluation.key) + '" data-summary-field="' + esc(field)
      + '" value="' + esc(value) + '" aria-label="' + esc(field) + '">';
  }

  function evaluationPercent(summary, metric, stage, reconciled = false) {
    if (!SeguimentModel.validSummary(summary, stage) || !summary.total) return null;
    if (summary.missing + summary.unclassified > 0 && !reconciled) return null;
    const count = metric === 'aprovats'
      ? SeguimentModel.approved(summary, stage)
      : SeguimentModel.standout(summary, stage);
    return SeguimentModel.percent(count, summary.total);
  }

  function renderStep4() {
    const stage = app.project.identificacio.etapa;
    const stageKeys = stage === 'ESO' ? ['na','as','an','ae'] : ['noAprovats','aprovats','destacats'];
    return '<h2>5. Resultats trimestrals</h2>'
      + '<p>Revisa els recomptes importats. Els valors individuals del full no s’envien ni es desen. Els codis o les cel·les buides es mostren perquè els puguis reconciliar amb el recompte oficial.</p>'
      + renderGroupDetails('Resultats', selectedGroups(), group => {
        const index = groupIndex(group);
        const rows = group.evaluations.map(evaluation => {
          const summary = evaluation.summary;
          const values = [summaryInput(index, evaluation, 'total')]
            .concat(stageKeys.map(key => summaryInput(index, evaluation, key)))
            .concat([
              '<td>' + esc(evaluationPercent(summary, 'aprovats', stage, evaluation.reconciled) === null
                ? (summary.missing + summary.unclassified ? 'Pendent de reconciliar' : 'Sense dades')
                : formatPercent(evaluationPercent(summary, 'aprovats', stage, evaluation.reconciled))) + '</td>',
              '<td>' + esc(evaluationPercent(summary, 'destacats', stage, evaluation.reconciled) === null
                ? (summary.missing + summary.unclassified ? 'Pendent de reconciliar' : 'Sense dades')
                : formatPercent(evaluationPercent(summary, 'destacats', stage, evaluation.reconciled))) + '</td>'
            ]);
          const cells = values.slice(0, 1 + stageKeys.length).map(value => '<td>' + value + '</td>').join('');
          return '<tr><th>' + esc(evaluation.label) + '</th>' + cells + values.slice(1 + stageKeys.length).join('')
            + '<td>' + (summary.unclassified ? 'Sense classificar: ' + summary.unclassified : '')
            + (summary.missing ? ' · Buits: ' + summary.missing : '')
            + (summary.unclassified + summary.missing > 0
              ? '<label class="check"><input type="checkbox" data-evaluation-reconciled="' + index + ':' + evaluation.key + '"'
                + (evaluation.reconciled ? ' checked' : '')
                + '><span>He reconciliat aquests valors amb el recompte oficial.</span></label>'
              : '') + '</td>'
            + (evaluation.key === 'extra' ? '<td><button type="button" data-remove-extra="' + index + '">Elimina</button></td>' : '<td></td>')
            + '</tr>';
        }).join('');
        const head = resultHeaders(stage);
        return '<div class="scroll"><table><thead><tr><th>Avaluació</th>'
          + head.map(item => '<th>' + item + '</th>').join('')
          + '<th>Revisió d’importació</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
          + '<label class="check"><input type="checkbox" data-results-reviewed="' + index + '"'
          + (group.resultsReviewed ? ' checked' : '') + '><span>He revisat els recomptes d’aquest grup. Si hi havia valors buits o desconeguts, els he reconciliat amb les dades oficials o els deixo pendents.</span></label>'
          + '<button type="button" data-add-extra="' + index + '">Afegeix dades després de l’extraordinària</button>';
      });
  }

  function formatPercent(value) {
    if (value === null || !Number.isFinite(value)) return 'Sense dades';
    return new Intl.NumberFormat('ca-ES', {maximumFractionDigits:1}).format(value) + '%';
  }

  function finalEntry(group) {
    return group.evaluations.find(evaluation => evaluation.key === 'final');
  }

  function groupFinal(group, stage) {
    const evaluation = finalEntry(group);
    if (!evaluation || !group.resultsReviewed || !SeguimentModel.validSummary(evaluation.summary, stage)) return null;
    if (evaluation.summary.missing + evaluation.summary.unclassified > 0 && !evaluation.reconciled) return null;
    return evaluation.summary;
  }

  function finalPercent(summary, metric, stage) {
    if (!summary || summary.total <= 0) return null;
    return SeguimentModel.percent(
      metric === 'aprovats' ? SeguimentModel.approved(summary, stage) : SeguimentModel.standout(summary, stage),
      summary.total
    );
  }

  function below(summary, metric, stage) {
    const percent = finalPercent(summary, metric, stage);
    return percent !== null && percent < (metric === 'aprovats' ? 70 : 30);
  }

  function globalFinal(groups, stage) {
    const result = SeguimentModel.tallyForGroups(groups, stage);
    const pending = groups.some(group => !groupFinal(group, stage));
    result.pending = result.pending || pending;
    return result;
  }

  function stageTableHeaders(stage) {
    return stage === 'ESO'
      ? ['Total d’alumnat','NA','AS','Destacats AN + AE','% Aprovats','% Destacats']
      : ['Total d’alumnat','No aprovats (<5)','Aprovats (5–<8)','Destacats (≥8)','% Aprovats','% Destacats'];
  }

  function summaryCells(summary, stage) {
    if (!summary) return ['Pendent','—','—','—','—','—'];
    if (!summary.total) return ['Sense dades','—','—','—','—','—'];
    if (stage === 'ESO') {
      return [
        summary.total,
        summary.na,
        summary.as,
        (summary.an || 0) + (summary.ae || 0),
        formatPercent(finalPercent(summary, 'aprovats', stage)),
        formatPercent(finalPercent(summary, 'destacats', stage))
      ];
    }
    return [
      summary.total,
      summary.noAprovats,
      summary.aprovats,
      summary.destacats,
      formatPercent(finalPercent(summary, 'aprovats', stage)),
      formatPercent(finalPercent(summary, 'destacats', stage))
    ];
  }

  function comparisonRows(groups, stage) {
    const rows = groups.map(group => {
      const summary = groupFinal(group, stage);
      return [group.name].concat(summaryCells(summary, stage));
    });
    const overall = globalFinal(groups, stage);
    rows.push(['Global'].concat(overall.pending ? ['Pendent','—','—','—','—','—'] : summaryCells(overall, stage)));
    return rows;
  }

  function timingCharts(group) {
    const number = value => value == null || String(value).trim() === '' || !Number.isFinite(Number(value)) || Number(value) < 0
      ? null : Number(value);
    const hours = value => new Intl.NumberFormat('ca-ES', {maximumFractionDigits:2}).format(value) + ' h';
    const delta = value => {
      const rounded = Math.round(value * 100) / 100;
      return rounded === 0 ? 'Igual' : (rounded > 0 ? '+' : '−') + hours(Math.abs(rounded));
    };
    const entries = group.timing.map((item, index) => ({
      label:(index + 1) + '. ' + item.title, planned:number(item.planned), actual:number(item.actual)
    }));
    if (!entries.length) return [];
    const maximum = Math.max(1, ...entries.flatMap(row => [row.planned ?? 0, row.actual ?? 0]));
    const roughStep = maximum / 4;
    const magnitude = 10 ** Math.floor(Math.log10(roughStep));
    const step = [1,2,5,10].find(value => value * magnitude >= roughStep) * magnitude;
    const axisMax = Math.ceil(maximum / step) * step;
    const total = key => entries.every(row => row[key] !== null)
      ? entries.reduce((sum, row) => sum + row[key], 0) : null;
    const plannedTotal = total('planned');
    const actualTotal = total('actual');
    const charts = [];
    for (let start = 0; start < entries.length; start += 6) {
      const rows = entries.slice(start, start + 6);
      const width = 760;
      const top = 72;
      const bottom = top + rows.length * 64;
      const height = bottom + 104;
      const x = value => 260 + value * 300 / axisMax;
      let marks = '';
      for (let tick = 0; tick <= Math.round(axisMax / step); tick++) {
        const value = tick * step;
        marks += '<line x1="' + x(value) + '" y1="' + top + '" x2="' + x(value) + '" y2="' + bottom
          + '" stroke="#D8E0E2"/><text x="' + x(value) + '" y="' + (top - 12)
          + '" text-anchor="middle" font-size="16" fill="#4B5966">' + hours(value) + '</text>';
      }
      rows.forEach((row, index) => {
        const y = top + index * 64;
        const label = row.label.length > 26 ? row.label.slice(0, 25) + '…' : row.label;
        marks += '<text x="246" y="' + (y + 31) + '" text-anchor="end" font-size="17" fill="#202B33">'
          + '<title>' + esc(row.label) + '</title>' + esc(label) + '</text>';
        for (const [seriesIndex, series] of [{key:'planned', color:'#78848F'}, {key:'actual', color:'#087052'}].entries()) {
          const value = row[series.key];
          const barY = y + 8 + seriesIndex * 23;
          if (value !== null) marks += '<rect x="260" y="' + barY + '" width="' + (x(value) - 260)
            + '" height="16" rx="3" fill="' + series.color + '"/>';
          marks += '<text x="' + (value === null ? 268 : x(value) + 8) + '" y="' + (barY + 14)
            + '" font-size="17" fill="#202B33">' + (value === null ? 'Pendent' : hours(value)) + '</text>';
        }
        const difference = row.planned === null || row.actual === null ? null : row.actual - row.planned;
        marks += '<text x="740" y="' + (y + 31) + '" text-anchor="end" font-size="17" fill="#202B33">'
          + (difference === null ? 'Pendent' : delta(difference)) + '</text>';
      });
      const caption = 'Hores programades i realitzades per unitat'
        + (entries.length > 6 ? ' (' + (charts.length + 1) + '/' + Math.ceil(entries.length / 6) + ')' : '');
      const totals = 'Total programat: ' + (plannedTotal === null ? 'pendent' : hours(plannedTotal))
        + '. Total realitzat: ' + (actualTotal === null ? 'pendent' : hours(actualTotal)) + '.';
      const totalDelta = plannedTotal === null || actualTotal === null ? 'pendent' : delta(actualTotal - plannedTotal);
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="' + height + '" viewBox="0 0 760 '
        + height + '" font-family="Arial, sans-serif" role="img" aria-label="' + esc(caption) + '"><title>'
        + esc(caption) + '</title><rect width="760" height="' + height + '" fill="#FFFFFF"/>'
        + '<text x="16" y="28" font-size="17" fill="#4B5966">Unitat / SA</text>'
        + '<text x="740" y="28" text-anchor="end" font-size="17" fill="#4B5966">Diferència</text>'
        + marks + '<rect x="260" y="' + (bottom + 14) + '" width="22" height="14" fill="#78848F"/>'
        + '<text x="290" y="' + (bottom + 27) + '" font-size="17" fill="#202B33">Programades</text>'
        + '<rect x="460" y="' + (bottom + 14) + '" width="22" height="14" fill="#087052"/>'
        + '<text x="490" y="' + (bottom + 27) + '" font-size="17" fill="#202B33">Realitzades</text>'
        + '<text x="16" y="' + (bottom + 62) + '" font-size="17" fill="#202B33">' + esc(totals) + '</text>'
        + '<text x="16" y="' + (bottom + 87) + '" font-size="17" fill="#202B33">Diferència total: '
        + esc(totalDelta) + '</text></svg>';
      charts.push({svg, width, height, caption});
    }
    return charts;
  }

  function renderTimingCharts(group) {
    return timingCharts(group).map(chart => '<figure class="scroll"><figcaption>' + esc(chart.caption)
      + '</figcaption>' + chart.svg + '</figure>').join('');
  }

  function updateTimingCharts(group, index) {
    const container = screen.querySelector('[data-timing-charts="' + index + '"]');
    if (container) container.innerHTML = renderTimingCharts(group);
  }

  function comparisonCharts(groups, stage) {
    const overall = globalFinal(groups, stage);
    const entries = groups.map(group => ({name:group.name, summary:groupFinal(group, stage)}));
    entries.push({name:'Global', summary:overall.pending ? null : overall, global:true});
    const charts = [];
    // Keep labels readable on paper without imposing a limit on selected groups.
    for (let start = 0; start < entries.length; start += 6) {
      const rows = entries.slice(start, start + 6);
      const width = 760;
      const top = 76;
      const bottom = top + rows.length * 64;
      const height = bottom + 62;
      const left = 178;
      const plotWidth = 486;
      const x = value => left + value * plotWidth / 100;
      let marks = '';
      rows.forEach((row, index) => {
        if (row.global) marks += '<rect x="12" y="' + (top + index * 64) + '" width="736" height="60" rx="6" fill="#EFF4F2"/>';
      });
      for (const tick of [0,20,40,60,80,100]) {
        marks += '<line x1="' + x(tick) + '" y1="' + top + '" x2="' + x(tick) + '" y2="' + bottom
          + '" stroke="#D8E0E2"/><text x="' + x(tick) + '" y="' + (top - 12)
          + '" text-anchor="middle" font-size="17" fill="#4B5966">' + tick + '%</text>';
      }
      for (const metric of [{key:'aprovats', target:70, color:'#087052'}, {key:'destacats', target:30, color:'#245AAF'}]) {
        marks += '<line x1="' + x(metric.target) + '" y1="' + top + '" x2="' + x(metric.target)
          + '" y2="' + bottom + '" stroke="' + metric.color + '" stroke-width="2" stroke-dasharray="6 5"/>';
      }
      rows.forEach((row, index) => {
        const rowY = top + index * 64;
        const label = row.name.length > 17 ? row.name.slice(0, 16) + '…' : row.name;
        marks += '<text x="164" y="' + (rowY + 31) + '" text-anchor="end" font-size="18"'
          + (row.global ? ' font-weight="bold"' : '') + ' fill="#202B33"><title>' + esc(row.name)
          + '</title>' + esc(label) + '</text>';
        const metrics = [{key:'aprovats', color:'#087052'}, {key:'destacats', color:'#245AAF'}];
        metrics.forEach((metric, metricIndex) => {
          const value = finalPercent(row.summary, metric.key, stage);
          const barY = rowY + 8 + metricIndex * 23;
          if (value === null) return;
          marks += '<rect x="' + left + '" y="' + barY + '" width="' + (value * plotWidth / 100)
            + '" height="16" rx="3" fill="' + metric.color + '"/>'
            + '<text x="' + (x(value) + 8) + '" y="' + (barY + 14)
            + '" font-size="17" fill="#202B33">' + esc(formatPercent(value)) + '</text>';
        });
        if (!row.summary || !row.summary.total) marks += '<text x="' + (left + 10) + '" y="' + (rowY + 31)
          + '" font-size="17" fill="#4B5966">' + (!row.summary ? 'Pendent de revisió' : 'Sense dades') + '</text>';
      });
      const caption = 'Resultats finals per grup i Global'
        + (entries.length > 6 ? ' (' + (charts.length + 1) + '/' + Math.ceil(entries.length / 6) + ')' : '');
      const legendY = height - 19;
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height
        + '" viewBox="0 0 ' + width + ' ' + height + '" font-family="Arial, sans-serif" role="img" aria-label="'
        + esc(caption) + '"><title>' + esc(caption) + '</title><rect width="760" height="' + height + '" fill="#FFFFFF"/>'
        + '<text x="178" y="25" font-size="17" fill="#087052">Referència aprovats: 70%</text>'
        + '<text x="455" y="25" font-size="17" fill="#245AAF">Referència destacats: 30%</text>'
        + marks + '<rect x="178" y="' + (legendY - 13) + '" width="23" height="14" rx="2" fill="#087052"/>'
        + '<text x="210" y="' + legendY + '" font-size="18" fill="#202B33">Aprovats</text>'
        + '<rect x="385" y="' + (legendY - 13) + '" width="23" height="14" rx="2" fill="#245AAF"/>'
        + '<text x="417" y="' + legendY + '" font-size="18" fill="#202B33">Destacats</text></svg>';
      charts.push({svg, width, height, caption});
    }
    return charts;
  }

  function svgTrend(group, stage, forWord = false) {
    const evaluations = ['t1','t2','t3'].map(key =>
      group.evaluations.find(item => item.key === key)
    );
    const summaries = evaluations.map(item => {
      if (!item || !group.resultsReviewed || !SeguimentModel.validSummary(item.summary, stage)) return null;
      if (item.summary.missing + item.summary.unclassified > 0 && !item.reconciled) return null;
      return item.summary;
    });
    const x = [92, 286, 480];
    const y = value => 226 - value * 1.72;
    const series = [
      {key:'aprovats', label:'Aprovats', color:'#00e676'},
      {key:'destacats', label:'Destacats', color:'#75f0b2'}
    ];
    let marks = '';
    for (const tick of [0,20,40,60,80,100]) {
      const tickY = y(tick);
      marks += '<line x1="62" y1="' + tickY + '" x2="526" y2="' + tickY + '" stroke="#687286" stroke-opacity=".35"/>'
        + '<text x="52" y="' + (tickY + 4) + '" text-anchor="end" fill="#aab2c0" font-size="12">' + tick + '%</text>';
    }
    if (stage === 'ESO' || stage === 'BATX') {
      marks += '<line x1="62" y1="' + y(70) + '" x2="526" y2="' + y(70) + '" stroke="#00e676" stroke-dasharray="5 5" stroke-opacity=".65"/>'
        + '<line x1="62" y1="' + y(30) + '" x2="526" y2="' + y(30) + '" stroke="#75f0b2" stroke-dasharray="5 5" stroke-opacity=".65"/>';
    }
    for (let seriesIndex = 0; seriesIndex < series.length; seriesIndex++) {
      if (seriesIndex === 1 && stage !== 'ESO' && stage !== 'BATX') continue;
      const item = series[seriesIndex];
      const values = summaries.map(summary => summary ? finalPercent(summary, item.key, stage) : null);
      for (let index = 0; index < values.length - 1; index++) {
        if (values[index] === null || values[index + 1] === null) continue;
        marks += '<line x1="' + x[index] + '" y1="' + y(values[index]) + '" x2="' + x[index + 1]
          + '" y2="' + y(values[index + 1]) + '" stroke="' + item.color + '" stroke-width="3"/>';
      }
      values.forEach((value, index) => {
        if (value === null) return;
        marks += '<circle cx="' + x[index] + '" cy="' + y(value) + '" r="5" fill="' + item.color + '"/>'
          + '<text x="' + x[index] + '" y="' + (y(value) - 10) + '" text-anchor="middle" fill="#e2e8f0" font-size="12">'
          + esc(formatPercent(value)) + '</text>';
      });
    }
    const legend = stage === 'ESO' || stage === 'BATX'
      ? '<line x1="92" y1="258" x2="118" y2="258" stroke="#00e676" stroke-width="3"/><text x="124" y="262" fill="#e2e8f0" font-size="12">Aprovats</text>'
        + '<line x1="230" y1="258" x2="256" y2="258" stroke="#75f0b2" stroke-width="3"/><text x="262" y="262" fill="#e2e8f0" font-size="12">Destacats</text>'
      : '';
    if (!summaries.some(summary => summary && summary.total > 0)) {
      marks += '<text x="286" y="142" text-anchor="middle" fill="#e2e8f0" font-size="13">'
        + 'Sense dades trimestrals per representar</text>';
    }
    let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="570" height="278" viewBox="0 0 570 278" font-family="Arial, sans-serif" role="img" aria-label="Tendència trimestral del grup ' + esc(group.name) + '">'
      + '<title>Tendència trimestral del grup ' + esc(group.name) + '</title>'
      + marks + '<line x1="62" y1="54" x2="62" y2="226" stroke="#aab2c0"/>'
      + '<line x1="62" y1="226" x2="526" y2="226" stroke="#aab2c0"/>'
      + '<text x="92" y="245" text-anchor="middle" fill="#e2e8f0" font-size="12">1r trimestre</text>'
      + '<text x="286" y="245" text-anchor="middle" fill="#e2e8f0" font-size="12">2n trimestre</text>'
      + '<text x="480" y="245" text-anchor="middle" fill="#e2e8f0" font-size="12">3r trimestre</text>'
      + '<text x="14" y="140" transform="rotate(-90 14 140)" text-anchor="middle" fill="#aab2c0" font-size="12">% de l’alumnat</text>'
      + legend + '</svg>';
    if (forWord) {
      // The app palette is designed for a dark screen. The editable Word uses
      // a white page, so export a dedicated high-contrast version of the chart.
      const palette = {'#00e676':'#087052', '#75f0b2':'#245AAF', '#e2e8f0':'#202B33',
        '#aab2c0':'#4B5966', '#687286':'#9BA7AE'};
      svg = svg.replace(/#(?:00e676|75f0b2|e2e8f0|aab2c0|687286)/g, color => palette[color]);
      svg = svg.replace('</title>', '</title><rect width="570" height="278" fill="#ffffff"/>');
      svg = svg.replace('</svg>',
        '<line x1="64" y1="24" x2="88" y2="24" stroke="#087052" stroke-width="2" stroke-dasharray="5 4"/>'
        + '<text x="94" y="28" fill="#202B33" font-size="11">Referència aprovats: 70%</text>'
        + '<line x1="318" y1="24" x2="342" y2="24" stroke="#245AAF" stroke-width="2" stroke-dasharray="5 4"/>'
        + '<text x="348" y="28" fill="#202B33" font-size="11">Referència destacats: 30%</text></svg>');
    }
    return svg;
  }

  function reviewFor(group, metric) {
    if (group === 'global') return app.globalReview;
    return app.groups.get(Number(group));
  }

  function renderReasonForm(groupKey, metric, summary, stage) {
    const review = reviewFor(groupKey, metric);
    const label = metric === 'aprovats' ? 'Aprovats' : 'Destacats';
    const actual = formatPercent(finalPercent(summary, metric, stage));
    const target = metric === 'aprovats' ? '70%' : '30%';
    const attrs = 'data-reason-group="' + groupKey + '" data-metric="' + metric + '"';
    return '<fieldset><legend>' + esc(label + ' · ' + actual + ' · llindar ' + target) + '</legend>'
      + '<p>Selecciona els motius que confirmes per a aquest indicador.</p>'
      + renderChecks(SeguimentModel.REASON_OPTIONS, review.reasonSelections[metric],
        attrs + ' data-reason-option')
      + '<label>Altres motius<textarea data-review-group="' + groupKey + '" data-metric="' + metric
      + '" data-review-field="reasonOther">' + esc(review.reasonOther[metric]) + '</textarea></label>'
      + '<label>Valoració del professor<textarea data-review-group="' + groupKey + '" data-metric="' + metric
      + '" data-review-field="explanation">' + esc(review.explanation[metric]) + '</textarea></label>'
      + '<label>Proposta de millora per al curs vinent<textarea data-review-group="' + groupKey
      + '" data-metric="' + metric + '" data-review-field="improvements">' + esc(review.improvements[metric]) + '</textarea></label>'
      + '</fieldset>';
  }

  function renderThresholdForms(groups, stage) {
    let html = '';
    for (const group of groups) {
      const summary = groupFinal(group, stage);
      if (!summary) continue;
      for (const metric of ['aprovats','destacats']) {
        if (below(summary, metric, stage)) html += renderReasonForm(String(groupIndex(group)), metric, summary, stage);
      }
    }
    const overall = globalFinal(groups, stage);
    if (!overall.pending) {
      for (const metric of ['aprovats','destacats']) {
        if (below(overall, metric, stage)) html += renderReasonForm('global', metric, overall, stage);
      }
    }
    return html ? '<h3>Valoració i millores per als indicadors sota el llindar</h3>' + html : '';
  }

  function renderAnnotations(group, index) {
    return '<h3>8. Anotacions pel curs vinent</h3>'
      + '<p class="hint">Selecciona les propostes que vols valorar i confirma-les abans d’incloure-les al Word.</p>'
      + renderChecks(SeguimentModel.ANNOTATIONS, group.annotations,
        'data-list="annotations" data-group="' + index + '"')
      + '<label>Altres anotacions<textarea data-group="' + index + '" data-group-field="annotationsOther">'
      + esc(group.annotationsOther) + '</textarea></label>';
  }

  function renderStudents(group, index) {
    const checked = group.includeStudents ? ' checked' : '';
    const rows = group.studentsNoAssolits.map((student, studentIndex) =>
      '<div class="student-row"><input type="checkbox" data-student-selected="' + index + ':' + studentIndex + '"'
      + (student.selected ? ' checked' : '') + ' aria-label="Inclou aquest alumne">'
      + '<input data-student-name="' + index + ':' + studentIndex + '" value="' + esc(student.name) + '" aria-label="Nom">'
      + '<input data-student-surname="' + index + ':' + studentIndex + '" value="' + esc(student.surname) + '" aria-label="Cognoms"></div>'
    ).join('');
    return '<h3>9. Llistat d’alumnes que no assoleixen</h3>'
      + '<p class="hint">El llistat s’ha generat a partir de la nota final de l’Excel. Les dades personals queden al dispositiu.</p>'
      + '<label class="check"><input type="checkbox" data-include-students="' + index + '"' + checked + '>'
      + '<span>Inclou al Word els noms i cognoms seleccionats.</span></label>'
      + '<div class="student-list" data-student-list-for="' + index + '"' + (group.includeStudents ? '' : ' hidden') + '>'
      + (group.studentsNoAssolits.length ? rows : '<p>No hi ha alumnes classificats automàticament com a no assolits.</p>')
      + (group.studentsNoAssolits.length ? '<label class="check"><input type="checkbox" data-students-reviewed="' + index + '"'
        + (group.studentListReviewed ? ' checked' : '') + '><span>He revisat el llistat abans d’incloure’l.</span></label>' : '')
      + '</div>';
  }

  function renderProposalList(title, options, selected, groupIndexValue, listName, other) {
    const otherField = listName.replace('Selections', '') + 'Other';
    return '<h3>' + esc(title) + '</h3>'
      + renderChecks(options, selected, 'data-list="' + listName + '" data-group="' + groupIndexValue + '"')
      + '<label>Altres propostes<textarea data-group="' + groupIndexValue + '" data-group-field="' + otherField + '">'
      + esc(other) + '</textarea></label>';
  }

  function renderPoint10(group, index) {
    return '<h3>10. Propostes de modificació</h3>'
      + '<p class="hint">Les propostes queden pendents de valoració i consens en reunió de Departament.</p>'
      + renderProposalList('10.1 Modificacions a la programació', SeguimentModel.PROGRAMMING_OPTIONS,
        group.programmingSelections, index, 'programmingSelections', group.programmingOther)
      + renderProposalList('10.2 Canvis metodològics', SeguimentModel.METHODOLOGY_OPTIONS,
        group.methodologySelections, index, 'methodologySelections', group.methodologyOther)
      + renderProposalList('10.3 Propostes de millora', SeguimentModel.IMPROVEMENT_OPTIONS,
        group.improvementSelections, index, 'improvementSelections', group.improvementOther);
  }

  function renderStep5() {
    const stage = app.project.identificacio.etapa;
    const groups = selectedGroups();
    const headers = stageTableHeaders(stage);
    const rows = comparisonRows(groups, stage);
    const groupCards = renderGroupDetails('Valoració final', groups, group => {
      const index = groupIndex(group);
      const summary = groupFinal(group, stage);
      const finalPercentages = summary
        ? '<p class="data-total">Final · Aprovats ' + esc(formatPercent(finalPercent(summary, 'aprovats', stage)))
          + ' · Destacats ' + esc(formatPercent(finalPercent(summary, 'destacats', stage))) + '</p>'
        : '<p class="notice warning">Resultat final pendent de revisar o sense dades.</p>';
      return finalPercentages
        + '<h3>6. Tendència trimestral</h3><div class="scroll">' + svgTrend(group, stage) + '</div>'
        + '<p>El resultat Final es mostra a la taula com a tancament del curs, separat de la tendència trimestral.</p>'
        + renderAnnotations(group, index)
        + renderStudents(group, index)
        + renderPoint10(group, index)
        + '<h3>11. Altres Observacions</h3><label>Text lliure del professor<textarea data-group="' + index
        + '" data-group-field="otherObservations">' + esc(group.otherObservations) + '</textarea></label>';
    });
    return '<h2>6. Valoració final</h2>'
      + '<h3>7. Nivells d’acceptació i objectius</h3>'
      + '<p>Llindars del document institucional · Aprovats 70% · Destacats 30%. A Batxillerat s’aprova amb 5 o més i es considera destacada una nota de 8 o més.</p>'
      + '<div class="scroll"><table><thead><tr><th>Grup</th>' + headers.map(item => '<th>' + esc(item) + '</th>').join('')
      + '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(cell => '<td>' + esc(cell) + '</td>').join('') + '</tr>').join('')
      + '</tbody></table></div>'
      + comparisonCharts(groups, stage).map(chart => '<figure class="scroll"><figcaption>' + esc(chart.caption)
        + '</figcaption>' + chart.svg + '</figure>').join('')
      + renderThresholdForms(groups, stage)
      + groupCards;
  }

  function thresholdText(summary, metric, review, stage) {
    const label = metric === 'aprovats' ? 'Aprovats' : 'Destacats';
    const current = formatPercent(finalPercent(summary, metric, stage));
    const target = metric === 'aprovats' ? '70%' : '30%';
    const motives = review.reasonSelections[metric].join('; ');
    const parts = [label + ' · ' + current + ' (llindar ' + target + ')'];
    if (motives) parts.push('Motius confirmats: ' + motives);
    if (review.reasonOther[metric].trim()) parts.push('Altres motius: ' + review.reasonOther[metric].trim());
    if (review.explanation[metric].trim()) parts.push('Valoració: ' + review.explanation[metric].trim());
    if (review.improvements[metric].trim()) parts.push('Proposta de millora per al curs vinent: ' + review.improvements[metric].trim());
    return parts.join('\n');
  }

  function evaluationText(group, stage) {
    const summary = groupFinal(group, stage);
    if (!summary) return 'Pendent de completar la valoració dels resultats finals.';
    const sections = [];
    for (const metric of ['aprovats','destacats']) {
      if (below(summary, metric, stage)) sections.push(thresholdText(summary, metric, group, stage));
    }
    const overall = globalFinal(selectedGroups(), stage);
    if (overall.pending) {
      sections.push('Resultat Global pendent de completar perquè falten recomptes finals revisats.');
    } else {
      for (const metric of ['aprovats','destacats']) {
        if (below(overall, metric, stage)) sections.push('Global · ' + thresholdText(overall, metric, app.globalReview, stage));
      }
    }
    if (!sections.length) return 'Els indicadors finals del grup i el Global assoleixen els llindars del document institucional.';
    return sections.join('\n\n');
  }

  function renderReviewGroup(group) {
    const stage = app.project.identificacio.etapa;
    const index = groupIndex(group);
    const summary = groupFinal(group, stage);
    const result = summary
      ? 'Aprovats ' + formatPercent(finalPercent(summary, 'aprovats', stage))
        + ' · Destacats ' + formatPercent(finalPercent(summary, 'destacats', stage))
      : 'Resultats finals pendents';
    const timingPending = group.timing.filter(item => item.actual === '' || item.actual == null).length;
    const linkReady = !!group.folderUrl;
    return '<details class="group-card"><summary>' + esc(group.name + ' · ' + result) + '</summary>'
      + '<p>Departament ' + esc(app.common.department || 'Pendent') + ' · '
      + esc(app.common.academic || 'Pendent') + ' · ' + esc(app.common.subject || 'Pendent')
      + ' · ' + esc(app.common.teacher || 'Pendent') + '</p>'
      + '<p>Carpeta de Diversitat ' + (linkReady ? 'indicada' : 'pendent')
      + ' · Hores reals pendents ' + timingPending + ' de ' + group.timing.length + ' unitats.</p>'
      + '<p>Alumnat que no assoleix ' + (group.includeStudents ? 'inclòs segons la selecció revisada' : 'omès del Word')
      + ' · Anotacions seleccionades ' + group.annotations.length + '.</p>'
      + '<button type="button" data-download-group="' + index + '"'
      + (groupErrors(group).length || commonErrors().length ? ' disabled' : '') + '>Descarrega el Word de ' + esc(group.name) + '</button>'
      + '</details>';
  }

  function renderStep6() {
    const errors = commonErrors();
    const groups = selectedGroups();
    const report = groups.map(group => {
      const issues = groupErrors(group);
      return '<div class="notice' + (issues.length ? ' warning' : '') + '"><strong>' + esc(group.name) + '</strong>'
        + (issues.length ? '<ul>' + issues.map(issue => '<li>' + esc(issue) + '</li>').join('') + '</ul>'
          : '<p>Preparat per generar el Word.</p>') + '</div>';
    }).join('');
    return '<h2>7. Revisió i Word</h2>'
      + '<p>Revisa els avisos i descarrega un Word per cada pestanya seleccionada. El lot també es pot descarregar en un ZIP.</p>'
      + (errors.length ? '<div class="notice warning"><strong>Dades comunes pendents</strong><ul>'
        + errors.map(issue => '<li>' + esc(issue) + '</li>').join('') + '</ul></div>' : '')
      + report
      + '<div class="tools"><button type="button" class="primary" id="download-all"'
      + (errors.length || groups.some(group => groupErrors(group).length) ? ' disabled' : '')
      + '>Descarrega tots els Word en un ZIP</button></div>';
  }

  function renderPreviewTable(previews) {
    const stage = app.project.identificacio.etapa;
    if (stage === 'ESO' && !app.codeConfirmed) return renderUnconfirmedESOPreview(previews);
    const extraHeaders = stage === 'ESO' ? ['NA','AS','AN','AE'] : ['No aprovats','Aprovats','Destacats'];
    const headings = ['Grup','Avaluació','Total'].concat(extraHeaders);
    const rows = previews.flatMap(preview => preview.evaluations.map(evaluation => {
      const summary = evaluation.summary;
      const categories = stage === 'ESO'
        ? [summary.na,summary.as,summary.an,summary.ae]
        : [summary.noAprovats,summary.aprovats,summary.destacats];
      return [preview.name,evaluation.label,summary.total].concat(categories);
    }));
    return '<fieldset><legend>Previsualització dels agregats</legend><div class="scroll"><table><thead><tr>'
      + headings.map(item => '<th>' + esc(item) + '</th>').join('')
      + '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(cell => '<td>' + esc(cell) + '</td>').join('') + '</tr>').join('')
      + '</tbody></table></div></fieldset>';
  }

  function renderUnconfirmedESOPreview(previews) {
    const headings = [
      'Grup','Avaluació','NA detectat','AS detectat','AN detectat','AE detectat',
      'Altres valors','Cel·les buides'
    ];
    const rows = previews.flatMap(preview => preview.evaluations.map(evaluation => {
      const summary = evaluation.summary;
      const detected = summary.detectedCodes || {};
      const recognized = ['NA','AS','AN','AE'].reduce((sum, code) => sum + (detected[code] || 0), 0);
      return [preview.name,evaluation.label,
        detected.NA || 0,detected.AS || 0,detected.AN || 0,detected.AE || 0,
        Math.max(0, summary.unclassified - recognized),summary.missing];
    }));
    return '<fieldset><legend>Previsualització agregada dels codis detectats</legend>'
      + '<p class="notice warning">Les notes s’han llegit i es mostren només com a recomptes agregats. Confirma la correspondència per veure els recomptes classificats. No es mostren notes individuals.</p>'
      + '<div class="scroll"><table><thead><tr>'
      + headings.map(item => '<th>' + esc(item) + '</th>').join('')
      + '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(cell => '<td>' + esc(cell) + '</td>').join('') + '</tr>').join('')
      + '</tbody></table></div></fieldset>';
  }

  function render() {
    const openGroups = app.renderedStep === app.step
      ? new Set([...screen.querySelectorAll('details[data-group-card][open]')].map(card => card.dataset.groupCard))
      : null;
    renderProgress();
    const renderers = [renderStep0,renderStep1,renderStep2,renderStep3,renderStep4,renderStep5,renderStep6];
    screen.innerHTML = renderers[app.step]();
    if (openGroups) {
      screen.querySelectorAll('details[data-group-card]').forEach(card => {
        card.open = openGroups.has(card.dataset.groupCard);
      });
    }
    app.renderedStep = app.step;
    actions.innerHTML = '<button type="button" id="back"' + (app.step === 0 ? ' disabled' : '') + '>← Enrere</button>'
      + (app.step < 6
        ? '<button type="button" class="primary" id="next">' + (app.step === 0 ? 'Importa i continua →' : app.step === 5 ? 'Revisa i continua →' : 'Accepta i continua →') + '</button>'
        : '<span></span>');
  }

  function commonErrors() {
    const errors = [];
    if (!app.project) errors.push('Carrega el JSON de la Fitxa d’inici.');
    if (!app.workbook) errors.push('Carrega l’Excel de notes.');
    if (!selectedSheets().length) errors.push('Selecciona almenys una pestanya de grup.');
    if (!mappingIsValid()) errors.push('Revisa el mapatge de les columnes obligatòries.');
    if (app.project?.identificacio.etapa === 'ESO' && !app.codeConfirmed) errors.push('Confirma el mapatge de les categories de notes d’ESO.');
    if (!app.imported) errors.push('Revisa la previsualització i continua per importar els recomptes.');
    if (!app.common?.department.trim()) errors.push('Completa el departament.');
    if (!app.common?.academic.trim()) errors.push('Completa el curs acadèmic.');
    if (!app.common?.subject.trim()) errors.push('Completa la matèria.');
    if (!app.common?.teacher.trim()) errors.push('Completa el professor.');
    return errors;
  }

  function validHttps(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !!url.hostname;
    } catch {
      return false;
    }
  }

  function groupErrors(group) {
    const errors = [];
    const stage = app.project.identificacio.etapa;
    if (!validHttps(group.folderUrl)) errors.push('Introdueix l’enllaç HTTPS de la carpeta de Diversitat.');
    if (!group.noChangesConfirmed && !group.changesConfirmed) errors.push('Indica si hi ha hagut modificacions a la temporització.');
    if (group.changesConfirmed && !group.changes.length) errors.push('Afegeix almenys un canvi o confirma que no n’hi ha hagut.');
    if (group.changes.length && group.noChangesConfirmed) errors.push('Elimina els canvis registrats abans de confirmar que no n’hi ha hagut.');
    for (const change of group.changes) {
      const motiveChoice = changeMotiveChoice(change);
      if (!motiveChoice) errors.push('Tria un motiu per a cada canvi de temporització.');
      else if (motiveChoice === CUSTOM_CHANGE_MOTIVE && !customChangeMotive(change).trim()) {
        errors.push('Escriu el motiu personalitzat de cada canvi.');
      }
    }
    if (!group.resultsReviewed) errors.push('Confirma la revisió dels resultats del grup.');
    for (const evaluation of group.evaluations) {
      if (!SeguimentModel.validSummary(evaluation.summary, stage)) {
        errors.push('Els recomptes de ' + evaluation.label + ' no coincideixen amb el total.');
        break;
      }
      if (evaluation.summary.missing + evaluation.summary.unclassified > 0 && !evaluation.reconciled) {
        errors.push('Revisa i reconcilia les dades pendents de ' + evaluation.label + ' amb el recompte oficial.');
      }
    }
    const summary = groupFinal(group, stage);
    if (summary) {
      for (const metric of ['aprovats','destacats']) {
        if (!below(summary, metric, stage)) continue;
        if (!hasReflection(group, metric)) errors.push('Completa la valoració i la millora de ' + metric + '.');
      }
    }
    const overall = globalFinal(selectedGroups(), stage);
    if (!overall.pending) {
      for (const metric of ['aprovats','destacats']) {
        if (!below(overall, metric, stage)) continue;
        if (!hasReflection(app.globalReview, metric)) errors.push('Completa la valoració i la millora de ' + metric + ' del Global.');
      }
    }
    if (group.includeStudents && group.studentsNoAssolits.length && !group.studentListReviewed) {
      errors.push('Revisa i confirma el llistat d’alumnes abans d’incloure’l.');
    }
    if (group.includeStudents && group.studentsNoAssolits.some(student =>
      student.selected && !student.name.trim() && !student.surname.trim()
    )) errors.push('Completa el nom o els cognoms de cada alumne seleccionat.');
    return errors;
  }

  function hasReflection(review, metric) {
    return review.reasonSelections[metric].length > 0
      || !!review.reasonOther[metric].trim()
      ? !!review.explanation[metric].trim() && !!review.improvements[metric].trim()
      : false;
  }

  function validateStep(step) {
    if (step === 0) return commonErrors();
    if (step === 1) {
      return selectedGroups().some(group => !validHttps(group.folderUrl))
        ? ['Afegeix l’enllaç HTTPS obligatori a la carpeta de Diversitat de cada grup.'] : [];
    }
    if (step === 2) {
      const invalid = selectedGroups().some(group => group.timing.some(item =>
        item.actual !== '' && (!Number.isFinite(Number(item.actual)) || Number(item.actual) < 0)
      ));
      return invalid ? ['Les hores realitzades han de ser nombres no negatius.'] : [];
    }
    if (step === 3) {
      return selectedGroups().some(group => groupErrors(group).some(error =>
        error.includes('modificacions') || error.includes('canvi') || error.includes('motiu')
      )) ? ['Confirma si no hi ha canvis o tria un motiu per a cada canvi registrat.'] : [];
    }
    if (step === 4) {
      return selectedGroups().some(group => !group.resultsReviewed
        || group.evaluations.some(item => !SeguimentModel.validSummary(item.summary, app.project.identificacio.etapa)
          || (item.summary.missing + item.summary.unclassified > 0 && !item.reconciled)))
        ? ['Revisa els recomptes i reconcilia les dades pendents amb els totals oficials abans de continuar.'] : [];
    }
    return [];
  }

  function currentReviewState(group, metric) {
    return group === 'global' ? app.globalReview : app.groups.get(Number(group));
  }

  function percentForColumn(evaluation, metric, stage, group) {
    if (!evaluation || !group.resultsReviewed || !SeguimentModel.validSummary(evaluation.summary, stage)) return null;
    if (evaluation.summary.missing + evaluation.summary.unclassified > 0 && !evaluation.reconciled) return null;
    return evaluationPercent(evaluation.summary, metric, stage, evaluation.reconciled);
  }

  function allGroupsReadyForExport() {
    return commonErrors().length === 0 && selectedGroups().every(group => groupErrors(group).length === 0);
  }

  function timeRows(group) {
    const rows = group.timing.map(item => {
      const actual = item.actual === '' || item.actual == null ? 'Pendent de completar' : item.actual;
      const difference = SeguimentModel.hoursDifference(item);
      const notes = [];
      if (difference !== null) notes.push('Diferència ' + (difference > 0 ? '+' : '') + difference + ' h');
      if (item.observations.trim()) notes.push(item.observations.trim());
      return [item.title,item.planned ?? 'Pendent',actual,notes.join('\n')];
    });
    const plannedTotal = group.timing.reduce((sum, item) => sum + (Number(item.planned) || 0), 0);
    const actualComplete = group.timing.every(item => item.actual !== '' && item.actual != null);
    const actualTotal = actualComplete ? group.timing.reduce((sum, item) => sum + Number(item.actual), 0) : 'Pendent';
    const totalDifference = actualComplete ? actualTotal - plannedTotal : null;
    rows.push(['Total',plannedTotal,actualTotal,totalDifference === null ? '' : 'Diferència ' + totalDifference + ' h']);
    return rows;
  }

  function evaluationCells(evaluation, stage, group) {
    const summary = evaluation.summary;
    const pending = !group.resultsReviewed || !SeguimentModel.validSummary(summary, stage)
      || (summary.missing + summary.unclassified > 0 && !evaluation.reconciled);
    if (pending) {
      return [evaluation.label,'Pendent','—','—','—','—','—'];
    }
    if (!summary.total) {
      return [evaluation.label,'Sense dades','—','—','—','—','—'];
    }
    if (stage === 'ESO') {
      return [
        evaluation.label,summary.total,summary.na,summary.as,(summary.an || 0) + (summary.ae || 0),
        formatPercent(evaluationPercent(summary, 'aprovats', stage, evaluation.reconciled)),
        formatPercent(evaluationPercent(summary, 'destacats', stage, evaluation.reconciled))
      ];
    }
    return [
      evaluation.label,summary.total,summary.noAprovats,summary.aprovats,summary.destacats,
      formatPercent(evaluationPercent(summary, 'aprovats', stage, evaluation.reconciled)),
      formatPercent(evaluationPercent(summary, 'destacats', stage, evaluation.reconciled))
    ];
  }

  function evaluationRows(group, stage) {
    const rows = group.evaluations.map(evaluation => evaluationCells(evaluation, stage, group));
    if (stage === 'ESO') {
      return {
        headers:['Avaluació','Total d’alumnat','NA','AS','Destacats AN + AE','% Aprovats','% Destacats'],
        rows:rows.map(row => [row[0],row[1],row[2],row[3],row[4],row[5],row[6]])
      };
    }
    return {
      headers:['Avaluació','Total d’alumnat','No aprovats (<5)','Aprovats (5–<8)','Destacats (≥8)','% Aprovats','% Destacats'],
      rows
    };
  }

  function groupTableRows(groups, stage) {
    const rows = groups.map(group => {
      const summary = groupFinal(group, stage);
      return [group.name].concat(summaryCells(summary, stage));
    });
    const overall = globalFinal(groups, stage);
    rows.push(['Global'].concat(overall.pending ? ['Pendent','—','—','—','—','—'] : summaryCells(overall, stage)));
    return rows;
  }

  function selectedText(options, other) {
    return options.concat(other.trim() ? [other.trim()] : []).join('\n');
  }

  function reportContent(group, stage) {
    const parts = [];
    const summary = groupFinal(group, stage);
    if (!summary) parts.push('Pendent de completar la valoració dels resultats finals.');
    else {
      for (const metric of ['aprovats','destacats']) {
        if (below(summary, metric, stage)) parts.push(thresholdText(summary, metric, group, stage));
      }
    }
    const overall = globalFinal(selectedGroups(), stage);
    if (overall.pending) parts.push('Resultat Global pendent de completar perquè falten recomptes finals revisats.');
    else {
      for (const metric of ['aprovats','destacats']) {
        if (below(overall, metric, stage)) {
          parts.push('Global\n' + thresholdText(overall, metric, app.globalReview, stage));
        }
      }
    }
    if (!parts.length) return 'Els indicadors finals del grup i el Global assoleixen els llindars del document institucional.';
    return parts.join('\n\n');
  }

  function wordContent(group) {
    const stage = app.project.identificacio.etapa;
    const groupResult = evaluationRows(group, stage);
    const groupHeaders = stageTableHeaders(stage);
    const final = finalEntry(group);
    const finalSummary = groupFinal(group, stage);
    const students = group.includeStudents
      ? group.studentsNoAssolits.filter(student => student.selected)
        .map(student => (student.name + ' ' + student.surname).trim()).filter(Boolean).join('\n')
      : '';
    const changes = group.noChangesConfirmed && !group.changes.length
      ? 'El docent confirma que no s’han fet modificacions a la temporització.'
      : group.changes.map(change => {
        const unit = group.timing.find(item => item.id === change.unitId);
        const motive = selectedChangeMotive(change);
        return [
          unit ? 'Unitat: ' + unit.title : 'Canvi general',
          'Motiu: ' + motive
        ].filter(Boolean).join('\n');
      }).join('\n\n');
    const chart = {
      stage,
      group:group.name,
      points:['t1','t2','t3'].map(key => {
        const evaluation = group.evaluations.find(item => item.key === key);
        return {
          approved:percentForColumn(evaluation, 'aprovats', stage, group),
          standout:percentForColumn(evaluation, 'destacats', stage, group)
        };
      }),
      final:{
        total:finalSummary?.total ?? null,
        approvedCount:finalSummary ? SeguimentModel.approved(finalSummary,stage) : null,
        standoutCount:finalSummary ? SeguimentModel.standout(finalSummary,stage) : null,
        approved:finalSummary ? finalPercent(finalSummary,'aprovats',stage) : null,
        standout:finalSummary ? finalPercent(finalSummary,'destacats',stage) : null
      },
      svg:svgTrend(group,stage,true)
    };
    const finalText = !finalSummary
      ? 'Final del curs: pendent de revisar.'
      : !finalSummary.total
        ? 'Final del curs: sense dades.'
        : 'Final del curs: ' + finalSummary.total + ' alumnes. Aprovats: '
          + formatPercent(chart.final.approved) + '. Destacats: ' + formatPercent(chart.final.standout) + '.';
    return {
      stage,
      identitat:[
        'Departament: ' + app.common.department,
        'Curs acadèmic: ' + app.common.academic,
        'Grup: ' + group.name,
        'Matèria: ' + app.common.subject,
        'Professor: ' + app.common.teacher
      ].join('\n'),
      pi:'Carpeta de Diversitat del grup',
      piLink:{text:'Carpeta de Diversitat del grup', url:group.folderUrl},
      adaptacions:SeguimentModel.STANDARD_ADAPTATIONS.join('\n\n'),
      hores:timeRows(group),
      canvis:changes,
      resultats:groupResult.rows,
      headers:{
        resultats:groupResult.headers,
        grups:['Grup'].concat(groupHeaders)
      },
      grups:groupTableRows(selectedGroups(),stage),
      valoracio:reportContent(group,stage),
      anotacions:selectedText(group.annotations,group.annotationsOther),
      alumnes:students,
      programacio:selectedText(group.programmingSelections,group.programmingOther),
      metodologia:selectedText(group.methodologySelections,group.methodologyOther),
      millora:selectedText(group.improvementSelections,group.improvementOther),
      observacions:group.otherObservations,
      chart,
      timingCharts:timingCharts(group),
      comparisonCharts:comparisonCharts(selectedGroups(),stage),
      finalSummary:finalText
    };
  }

  async function downloadGroup(index) {
    const group = app.groups.get(Number(index));
    if (!group || commonErrors().length || groupErrors(group).length) {
      setStatus('Completa les dades obligatòries abans de descarregar el Word.', true);
      return;
    }
    try {
      const blob = await SeguimentWord.build(wordContent(group));
      download(blob, fileName(group));
      setStatus('Word preparat i descarregat al dispositiu.');
    } catch {
      setStatus('No s’ha pogut preparar el Word. Revisa la plantilla i els camps obligatoris.', true);
    }
  }

  async function downloadAll() {
    if (!allGroupsReadyForExport()) {
      setStatus('Completa les dades obligatòries de tots els grups abans de preparar el lot.', true);
      return;
    }
    try {
      const files = [];
      for (const group of selectedGroups()) {
        const blob = await SeguimentWord.build(wordContent(group));
        files.push([fileName(group),new Uint8Array(await blob.arrayBuffer())]);
      }
      download(FitxaProjecte.zip(files), 'Seguiments - ' + safeFileName(app.common.subject) + '.zip');
      setStatus('Lot de Word preparat i descarregat al dispositiu.');
    } catch {
      setStatus('No s’ha pogut preparar el lot de Word. Revisa la plantilla i els camps obligatoris.', true);
    }
  }

  function safeFileName(value) {
    return String(value || 'Seguiment').replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').trim() || 'Seguiment';
  }

  function fileName(group) {
    return 'Seguiment - ' + safeFileName(app.common.subject) + ' - ' + safeFileName(group.name) + '.docx';
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (event.target.id === 'project-file') {
      app.project = null;
      app.common = null;
      app.codeConfirmed = false;
      app.groups.clear();
      app.globalReview = createReview();
      app.imported = false;
      app.previewed = false;
      render();
      SeguimentImport.readProject(file).then(project => {
        app.project = project;
        app.common = identityFromProject(project);
        app.codeConfirmed = false;
        app.groups.clear();
        app.globalReview = createReview();
        if (app.workbook) for (const sheet of selectedSheets()) ensureGroup(sheet);
        app.imported = false;
        app.previewed = canPreview();
        render();
        setStatus(app.previewed
          ? 'JSON carregat. Els recomptes agregats de l’Excel s’han actualitzat.'
          : 'JSON de la Fitxa d’inici carregat.');
      }).catch(error => {
        setStatus(error instanceof SyntaxError ? 'El fitxer JSON no té un format vàlid.' : error.message, true);
      });
      return;
    }
    app.workbook = null;
    app.selected.clear();
    app.mapping = {};
    app.groups.clear();
    app.globalReview = createReview();
    app.imported = false;
    app.previewed = false;
    app.codeConfirmed = false;
    render();
    SeguimentImport.readWorkbook(file).then(workbook => {
      app.workbook = workbook;
      app.selected = new Set(workbook.sheets.map(sheet => sheet.index));
      app.mapping = {...workbook.mapping};
      app.groups.clear();
      app.globalReview = createReview();
      if (app.project) for (const sheet of selectedSheets()) ensureGroup(sheet);
      app.imported = false;
      app.previewed = canPreview();
      app.codeConfirmed = false;
      render();
      setStatus(app.previewed
        ? 'Excel de notes carregat. Revisa els recomptes agregats i el mapatge.'
        : 'Excel carregat en memòria. Carrega el JSON i revisa el mapatge.');
    }).catch(error => {
      setStatus(error instanceof TypeError ? 'Aquest navegador no pot llegir aquest format Excel.' : error.message, true);
    });
  }

  function handleChange(event) {
    const target = event.target;
    if (target.matches('#project-file, #excel-file')) {
      handleFileChange(event);
      return;
    }
    if (target.matches('[data-common]')) {
      app.common[target.dataset.common] = target.value;
      return;
    }
    if (target.matches('[data-map]')) {
      app.mapping[target.dataset.map] = target.value;
      app.imported = false;
      app.previewed = canPreview();
      render();
      return;
    }
    if (target.matches('[data-sheet]')) {
      const index = Number(target.dataset.sheet);
      if (target.checked) app.selected.add(index);
      else app.selected.delete(index);
      app.imported = false;
      app.previewed = canPreview();
      render();
      return;
    }
    if (target.matches('[data-confirm-codes]')) {
      app.codeConfirmed = target.checked;
      app.imported = false;
      app.previewed = canPreview();
      render();
      setStatus(target.checked
        ? 'Codis confirmats; els recomptes classificats s’han actualitzat.'
        : 'Confirmació retirada; es mostren els codis detectats.');
      return;
    }
    if (target.matches('[data-group-field]')) {
      const group = app.groups.get(Number(target.dataset.group));
      if (group) group[target.dataset.groupField] = target.value;
      return;
    }
    if (target.matches('[data-time-field]')) {
      const group = app.groups.get(Number(target.dataset.group));
      const item = group?.timing[Number(target.dataset.timing)];
      if (!item) return;
      item[target.dataset.timeField] = target.value;
      if (target.dataset.timeField === 'actual') {
        const display = screen.querySelector('[data-difference="' + target.dataset.group + ':' + target.dataset.timing + '"]');
        const difference = SeguimentModel.hoursDifference(item);
        if (display) display.textContent = difference === null ? 'Pendent de completar'
          : 'Diferència ' + (difference > 0 ? '+' : '') + difference + ' h';
      }
      return;
    }
    if (target.matches('[data-change-decision]')) {
      const group = app.groups.get(Number(target.dataset.changeDecision));
      if (!group) return;
      if (target.value === 'no' && group.changes.length) {
        target.checked = false;
        setStatus('Elimina els canvis registrats abans de confirmar que no n’hi ha hagut.', true);
        return;
      }
      group.noChangesConfirmed = target.value === 'no';
      group.changesConfirmed = target.value === 'yes';
      render();
      setStatus(target.value === 'no'
        ? 'Absència de canvis confirmada per a ' + group.name + '.'
        : 'Afegeix els canvis de ' + group.name + '.');
      return;
    }
    if (target.matches('[data-change-field]')) {
      const group = app.groups.get(Number(target.dataset.group));
      const change = group?.changes[Number(target.dataset.changeIndex)];
      if (change) change[target.dataset.changeField] = target.value;
      return;
    }
    if (target.matches('[data-change-motive]')) {
      const group = app.groups.get(Number(target.dataset.group));
      const change = group?.changes[Number(target.dataset.changeIndex)];
      if (!change) return;
      change.reasonChoice = target.value;
      if (target.value !== CUSTOM_CHANGE_MOTIVE) change.customReason = '';
      const key = target.dataset.group + ':' + target.dataset.changeIndex;
      const customMotive = screen.querySelector('[data-custom-motive="' + key + '"]');
      if (customMotive) customMotive.hidden = target.value !== CUSTOM_CHANGE_MOTIVE;
      if (target.value !== CUSTOM_CHANGE_MOTIVE) {
        const field = customMotive?.querySelector('[data-change-field="customReason"]');
        if (field) field.value = '';
      }
      return;
    }
    if (target.matches('[data-summary-field]')) {
      const group = app.groups.get(Number(target.dataset.summaryGroup));
      const evaluation = group?.evaluations.find(item => item.key === target.dataset.summaryKey);
      if (!evaluation) return;
      evaluation.manual = true;
      evaluation.summary[target.dataset.summaryField] = target.value === '' ? null : Number(target.value);
      evaluation.summary.hasData = evaluation.summary.total > 0;
      evaluation.reconciled = false;
      group.resultsReviewed = false;
      const groupReview = screen.querySelector('[data-results-reviewed="' + target.dataset.summaryGroup + '"]');
      if (groupReview) groupReview.checked = false;
      const reconciliation = [...screen.querySelectorAll('[data-evaluation-reconciled]')]
        .find(node => node.dataset.evaluationReconciled === target.dataset.summaryGroup + ':' + evaluation.key);
      if (reconciliation) reconciliation.checked = false;
      return;
    }
    if (target.matches('[data-evaluation-reconciled]')) {
      const [groupIndexValue, evaluationKey] = target.dataset.evaluationReconciled.split(':');
      const evaluation = app.groups.get(Number(groupIndexValue))?.evaluations.find(item => item.key === evaluationKey);
      if (evaluation) evaluation.reconciled = target.checked;
      return;
    }
    if (target.matches('[data-results-reviewed]')) {
      const group = app.groups.get(Number(target.dataset.resultsReviewed));
      if (group) group.resultsReviewed = target.checked;
      return;
    }
    if (target.matches('[data-list]')) {
      const group = app.groups.get(Number(target.dataset.group));
      if (!group) return;
      group[target.dataset.list] = setSelection(group[target.dataset.list], target.dataset.item, target.checked);
      return;
    }
    if (target.matches('[data-include-students]')) {
      const group = app.groups.get(Number(target.dataset.includeStudents));
      if (!group) return;
      group.includeStudents = target.checked;
      const list = screen.querySelector('[data-student-list-for="' + target.dataset.includeStudents + '"]');
      if (list) list.hidden = !target.checked;
      return;
    }
    if (target.matches('[data-students-reviewed]')) {
      const group = app.groups.get(Number(target.dataset.studentsReviewed));
      if (group) group.studentListReviewed = target.checked;
      return;
    }
    if (target.matches('[data-student-selected]')) {
      const [groupIndexValue, studentIndex] = target.dataset.studentSelected.split(':').map(Number);
      const student = app.groups.get(groupIndexValue)?.studentsNoAssolits[studentIndex];
      if (student) {
        student.selected = target.checked;
        const group = app.groups.get(groupIndexValue);
        group.studentListReviewed = false;
        const confirm = screen.querySelector('[data-students-reviewed="' + groupIndexValue + '"]');
        if (confirm) confirm.checked = false;
      }
      return;
    }
    if (target.matches('[data-student-name], [data-student-surname]')) {
      const parts = (target.dataset.studentName || target.dataset.studentSurname).split(':').map(Number);
      const student = app.groups.get(parts[0])?.studentsNoAssolits[parts[1]];
      if (student) {
        student[target.matches('[data-student-name]') ? 'name' : 'surname'] = target.value;
        const group = app.groups.get(parts[0]);
        group.studentListReviewed = false;
        const confirm = screen.querySelector('[data-students-reviewed="' + parts[0] + '"]');
        if (confirm) confirm.checked = false;
      }
      return;
    }
    if (target.matches('[data-reason-option]')) {
      const review = currentReviewState(target.dataset.reasonGroup, target.dataset.metric);
      if (review) review.reasonSelections[target.dataset.metric] = setSelection(
        review.reasonSelections[target.dataset.metric], target.dataset.item, target.checked
      );
      return;
    }
    if (target.matches('[data-review-field]')) {
      const review = currentReviewState(target.dataset.reviewGroup, target.dataset.metric);
      if (review) review[target.dataset.reviewField][target.dataset.metric] = target.value;
    }
  }

  function handleInput(event) {
    const target = event.target;
    if (target.matches('[data-common]')) {
      app.common[target.dataset.common] = target.value;
      return;
    }
    if (target.matches('[data-group-field]')) {
      const group = app.groups.get(Number(target.dataset.group));
      if (group) group[target.dataset.groupField] = target.value;
      return;
    }
    if (target.matches('[data-time-field]')) {
      const group = app.groups.get(Number(target.dataset.group));
      const item = group?.timing[Number(target.dataset.timing)];
      if (!item) return;
      item[target.dataset.timeField] = target.value;
      if (target.dataset.timeField === 'actual') {
        const display = screen.querySelector('[data-difference="' + target.dataset.group + ':' + target.dataset.timing + '"]');
        const difference = SeguimentModel.hoursDifference(item);
        if (display) display.textContent = difference === null ? 'Pendent de completar'
          : 'Diferència ' + (difference > 0 ? '+' : '') + difference + ' h';
      }
      if (target.dataset.timeField === 'actual') updateTimingCharts(group, target.dataset.group);
      return;
    }
    if (target.matches('[data-change-field]')) {
      const change = app.groups.get(Number(target.dataset.group))?.changes[Number(target.dataset.changeIndex)];
      if (change) change[target.dataset.changeField] = target.value;
      return;
    }
    if (target.matches('[data-summary-field]')) {
      const group = app.groups.get(Number(target.dataset.summaryGroup));
      const evaluation = group?.evaluations.find(item => item.key === target.dataset.summaryKey);
      if (!evaluation) return;
      evaluation.manual = true;
      evaluation.summary[target.dataset.summaryField] = target.value === '' ? null : Number(target.value);
      evaluation.summary.hasData = evaluation.summary.total > 0;
      evaluation.reconciled = false;
      group.resultsReviewed = false;
      const groupReview = screen.querySelector('[data-results-reviewed="' + target.dataset.summaryGroup + '"]');
      if (groupReview) groupReview.checked = false;
      const reconciliation = [...screen.querySelectorAll('[data-evaluation-reconciled]')]
        .find(node => node.dataset.evaluationReconciled === target.dataset.summaryGroup + ':' + evaluation.key);
      if (reconciliation) reconciliation.checked = false;
      return;
    }
    if (target.matches('[data-student-name], [data-student-surname]')) {
      const parts = (target.dataset.studentName || target.dataset.studentSurname).split(':').map(Number);
      const student = app.groups.get(parts[0])?.studentsNoAssolits[parts[1]];
      if (student) {
        student[target.matches('[data-student-name]') ? 'name' : 'surname'] = target.value;
        const group = app.groups.get(parts[0]);
        group.studentListReviewed = false;
        const confirm = screen.querySelector('[data-students-reviewed="' + parts[0] + '"]');
        if (confirm) confirm.checked = false;
      }
      return;
    }
    if (target.matches('[data-review-field]')) {
      const review = currentReviewState(target.dataset.reviewGroup, target.dataset.metric);
      if (review) review[target.dataset.reviewField][target.dataset.metric] = target.value;
    }
  }

  function setSelection(values, value, checked) {
    const next = new Set(values || []);
    if (checked) next.add(value);
    else next.delete(value);
    return [...next];
  }

  function handleClick(event) {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.id === 'open-project') {
      document.getElementById('project-file').click();
      return;
    }
    if (target.id === 'open-excel') {
      document.getElementById('excel-file').click();
      return;
    }
    if (target.matches('[data-preview]')) {
      if (!canPreview()) {
        setStatus('Completa el mapatge de les columnes abans de previsualitzar.', true);
        return;
      }
      app.previewed = true;
      render();
      setStatus(app.project.identificacio.etapa === 'ESO' && !app.codeConfirmed
        ? 'Codis llegits i resumits en agregats; encara no classificats.'
        : 'Previsualització calculada al dispositiu.');
      return;
    }
    if (target.matches('[data-confirm-planned]')) {
      const groupIndexValue = Number(target.dataset.confirmPlanned);
      const group = app.groups.get(groupIndexValue);
      if (!group) return;
      for (let timingIndex = 0; timingIndex < group.timing.length; timingIndex++) {
        const item = group.timing[timingIndex];
        item.actual = item.planned === '' || item.planned == null ? '' : String(item.planned);
        const input = screen.querySelector('[data-group="' + groupIndexValue + '"][data-timing="' + timingIndex + '"][data-time-field="actual"]');
        if (input) input.value = item.actual;
        const differenceNode = screen.querySelector('[data-difference="' + groupIndexValue + ':' + timingIndex + '"]');
        const difference = SeguimentModel.hoursDifference(item);
        if (differenceNode) differenceNode.textContent = difference === null
          ? 'Pendent de completar'
          : 'Diferència ' + (difference > 0 ? '+' : '') + difference + ' h';
      }
      const plannedTotal = group.timing.reduce((sum, item) => sum + (Number(item.planned) || 0), 0);
      const complete = group.timing.every(item => item.actual !== '' && item.actual != null);
      const actualTotal = complete ? group.timing.reduce((sum, item) => sum + Number(item.actual), 0) : null;
      const actualNode = screen.querySelector('[data-timing-actual-total="' + groupIndexValue + '"]');
      const differenceNode = screen.querySelector('[data-timing-difference-total="' + groupIndexValue + '"]');
      if (actualNode) actualNode.textContent = actualTotal === null ? 'Pendent' : String(actualTotal);
      if (differenceNode) differenceNode.textContent = actualTotal === null ? 'Pendent' : (actualTotal - plannedTotal) + ' h';
      updateTimingCharts(group, groupIndexValue);
      setStatus('Hores de ' + group.name + ' confirmades com a iguals que les programades.');
      return;
    }
    if (target.matches('[data-add-change]')) {
      const group = app.groups.get(Number(target.dataset.addChange));
      if (group) {
        group.noChangesConfirmed = false;
        group.changesConfirmed = true;
        group.changes.push({
          unitId:'',
          reasonChoice:'',
          customReason:''
        });
      }
      render();
      return;
    }
    if (target.matches('[data-remove-change]')) {
      const [groupIndexValue, changeIndex] = target.dataset.removeChange.split(':').map(Number);
      const group = app.groups.get(groupIndexValue);
      if (group) group.changes.splice(changeIndex, 1);
      render();
      return;
    }
    if (target.matches('[data-add-extra]')) {
      const group = app.groups.get(Number(target.dataset.addExtra));
      if (group && !group.evaluations.some(item => item.key === 'extra')) {
        group.evaluations.push({
          key:'extra',
          label:'Grup després extraordinària',
          summary:SeguimentModel.emptyCounts(app.project.identificacio.etapa),
          manual:true
        });
      }
      render();
      return;
    }
    if (target.matches('[data-remove-extra]')) {
      const group = app.groups.get(Number(target.dataset.removeExtra));
      if (group) group.evaluations = group.evaluations.filter(item => item.key !== 'extra');
      render();
      return;
    }
    if (target.id === 'back') {
      app.step = Math.max(0, app.step - 1);
      render();
      setStatus('');
      return;
    }
    if (target.id === 'next') {
      if (app.step === 0 && !app.imported) {
        if (!canPreview()) {
          setStatus('Carrega el JSON i l’Excel, selecciona un grup i revisa el mapatge de columnes.', true);
          return;
        }
        if (!app.previewed) {
          setStatus('Previsualitza els recomptes abans de continuar.', true);
          return;
        }
        if (app.project.identificacio.etapa === 'ESO' && !app.codeConfirmed) {
          setStatus('Confirma que els codis NA, AS, AN i AE corresponen a aquestes categories.', true);
          return;
        }
        commitImport();
      }
      const errors = validateStep(app.step);
      if (errors.length) {
        setStatus(errors[0], true);
        return;
      }
      app.step = Math.min(6, app.step + 1);
      render();
      setStatus('');
      return;
    }
    if (target.matches('[data-download-group]')) {
      downloadGroup(target.dataset.downloadGroup);
      return;
    }
    if (target.id === 'download-all') downloadAll();
  }

  screen.addEventListener('change', handleChange);
  screen.addEventListener('input', handleInput);
  screen.addEventListener('click', handleClick);
  actions.addEventListener('click', handleClick);
  render();
})();
