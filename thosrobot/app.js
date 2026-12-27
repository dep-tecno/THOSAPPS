const { maps, missions, families, commands, width, height, goalRadius } = window.robotModel;
const model = window.robotModel;
const byId = (id) => document.getElementById(id);
const workspace = byId('workspace');
const track = byId('track');
const divider = byId('divider');
const blocks = byId('blocks');
const startBlock = byId('start-block');
const missionPicker = byId('mission-picker');
const missionCatalog = byId('mission-catalog');
const context = byId('canvas').getContext('2d');
const stopButton = byId('stop');
const runButton = byId('run');
const stepButton = byId('step');
const dropGuide = byId('drop-guide');
const projectFile = byId('project-file');
const projectStatus = byId('project-status');
const projectStorageKey = 'thosrobot.project.v1';
const dragType = 'application/x-thosrobot-block';
const moveType = 'application/x-thosrobot-position';

const navigation = byId('families');
const palette = byId('palette');
let activeFamily;
let closePaletteTimer;
let program = [];
let execution = [];
let steps;
let current;
let dynamic;
let lightCondition = false;
let mission = missions[0];
let map = maps[0];
let selectedScene = missions[0].id;
let catalogBoardId = model.boardFor(map).id;
let pose;
let trail;
let cursor;
let elapsed;
let playing = false;
let frame = 0;
let previousTime;
let stepOnly = false;
let audio;
let expandedFrom = 'docked';
let trackWidth;
let projectStatusTimer;
let canAutosave = true;
let storageWarningShown = false;
const notebooks = window.robotNotebook;
const bookKey = 'thosrobot.notebook.v1';
const bookDialog = byId('book-dialog');
let book = null;
let freeWorkspace;
let attemptStarted = false;
let bookWarning = false;
const boardMeters = new Map();

function showProjectStatus(message, error = false) {
  clearTimeout(projectStatusTimer);
  projectStatus.textContent = message;
  projectStatus.dataset.error = String(error);
  projectStatus.hidden = false;
  projectStatusTimer = setTimeout(() => { projectStatus.hidden = true; }, error ? 7000 : 4500);
}

function persistProject() {
  if (!book && !canAutosave) return;
  const data = window.robotProject.snapshot(program, mission, map);
  try { window.robotProject.read(data, model); }
  catch (error) {
    showProjectStatus(`No s’ha pogut desar automàticament: ${error.message}`, true);
    return false;
  }
  if (book) {
    book.last = selectedScene;
    notebooks.page(book, selectedScene).project = data;
    try {
      sessionStorage.setItem(bookKey, JSON.stringify(book));
      bookWarning = false;
    } catch {
      if (!bookWarning) showProjectStatus('No s’ha pogut actualitzar la còpia temporal. Prem Desa per descarregar el quadern.', true);
      bookWarning = true;
    }
    return true;
  }
  try {
    localStorage.setItem(projectStorageKey, JSON.stringify(data));
  } catch {
    canAutosave = false;
    if (!storageWarningShown) {
      storageWarningShown = true;
      showProjectStatus('Aquest navegador no pot desar automàticament. Fes servir Desa per guardar una còpia.', true);
    }
  }
}

function restoreProject() {
  try {
    const saved = localStorage.getItem(projectStorageKey);
    if (!saved) return;
    const restored = window.robotProject.read(JSON.parse(saved), model);
    program = restored.program;
    selectedScene = restored.missionId ?? `free:${restored.mapId}`;
    if (program.length) showProjectStatus('Programa recuperat en aquest navegador.');
  } catch {
    canAutosave = false;
    showProjectStatus('No s’ha pogut recuperar el projecte del navegador. Pots carregar-ne una còpia.', true);
  }
}

function button(label, listener, className = '') {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.className = className;
  element.addEventListener('click', listener);
  return element;
}

function sequenceAt(path) {
  let sequence = program;
  for (let i=0; i<path.length; i++) {
    const block = sequence[path[i]];
    if (block.type !== 'ifElse') sequence = block.children;
    else {
      const branch = path[++i];
      if (branch !== 0 && branch !== 1) throw new Error('Branca desconeguda.');
      sequence = branch === 0 ? block.children : block.otherwise;
    }
  }
  return sequence;
}

function addBlock(tool, position = program.length, parent = []) {
  // Both distance tools use the same project and Edison command.
  const type = tool === 'distance-backward' ? 'distance' : tool;
  if (playing || !Object.hasOwn(commands, type)) return;
  const block = { type, value: commands[type].value };
  if (commands[type].loop || type === 'ifElse') block.children = [];
  if (type === 'ifElse') block.otherwise = [];
  if (commands[type].options) block.option = commands[type].initial ?? Object.keys(commands[type].options)[0];
  if (tool === 'distance-backward') block.option = 'backward';
  sequenceAt(parent).splice(position, 0, block);
  editProgram([...parent, position].join('.'));
}

function pictogram(type, value = commands[type].value) {
  const command = commands[type];
  const icon = document.createElement('span');
  icon.className = 'pictogram';
  if (command.badge) icon.dataset.badge = command.badge;
  if (type === 'forward' || type === 'backward') icon.dataset.badge = 's';
  if (type === 'left' || type === 'right') icon.dataset.badge = value + '°';
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function positionPalette() {
  if (!activeFamily) return;
  const tab = activeFamily.getBoundingClientRect();
  const header = navigation.parentElement.getBoundingClientRect();
  const center = tab.left + tab.width / 2 - header.left;
  const left = Math.min(center - palette.offsetWidth / 2, header.width - palette.offsetWidth - 8);
  palette.style.left = Math.max(8, left) + 'px';
}

function closePalette(restoreFocus = false) {
  clearTimeout(closePaletteTimer);
  if (!activeFamily) return;
  const tab = activeFamily;
  activeFamily = undefined;
  tab.setAttribute('aria-expanded', 'false');
  palette.hidden = true;
  if (restoreFocus) tab.focus({ preventScroll: true });
}

function buildFamilies() {
  for (const item of families) {
    const tab = button(item.label, (event) => {
      if (activeFamily === tab) return closePalette();
      openPalette(tab, item);
      if (event.detail === 0) palette.querySelector('button:enabled')?.focus();
    }, `family-button ${item.id}`);
    const icon = document.createElement('span');
    icon.textContent = item.icon;
    icon.setAttribute('aria-hidden', 'true');
    tab.prepend(icon);
    tab.setAttribute('aria-controls', 'palette');
    tab.setAttribute('aria-expanded', 'false');
    navigation.append(tab);
  }
  for (const area of [navigation, palette]) {
    area.addEventListener('pointerenter', () => clearTimeout(closePaletteTimer));
    area.addEventListener('pointerleave', (event) => {
      if (!activeFamily || event.pointerType === 'touch') return;
      clearTimeout(closePaletteTimer);
      closePaletteTimer = setTimeout(() => closePalette(palette.contains(document.activeElement)), 250);
    });
  }
  function dismissOutside(event) {
    if (!navigation.contains(event.target) && !palette.contains(event.target)) closePalette();
  }
  document.addEventListener('pointerdown', dismissOutside, true);
  document.addEventListener('focusin', dismissOutside);
  navigation.addEventListener('scroll', positionPalette);
  window.addEventListener('resize', positionPalette);
}

function describeBlock(element, type, option) {
  const command = commands[type];
  let label = command.label;
  if (type === 'distance') label = command.options[option] + ' en cm';
  if (type === 'forward' || type === 'backward') label += ' en segons';
  element.title = command.help ? label + '. ' + command.help : label;
  element.setAttribute('aria-label', label);
}

function openPalette(tab, item) {
  closePalette();
  activeFamily = tab;
  tab.setAttribute('aria-expanded', 'true');
  const family = item.id;
  palette.className = family;
  palette.setAttribute('aria-label', item.label);
  palette.replaceChildren();
  function appendTool(type, option) {
    const tool = type === 'distance' && option === 'backward' ? 'distance-backward' : type;
    const block = button('', () => addBlock(tool), `palette-block ${family} ${type}`);
    if (option) block.dataset.option = option;
    describeBlock(block, type, option);
    block.append(pictogram(type));
    block.draggable = true;
    block.addEventListener('dragstart', (event) => {
      event.dataTransfer.setData(dragType, tool);
      event.dataTransfer.effectAllowed = 'copy';
      // Let the browser capture the drag image before hiding the source.
      requestAnimationFrame(() => {
        if (palette.contains(block)) closePalette();
      });
    });
    palette.append(block);
  }
  for (const [type, command] of Object.entries(commands)) {
    if (command.family !== family) continue;
    if (type === 'distance') {
      appendTool(type, 'forward');
      appendTool(type, 'backward');
    } else appendTool(type, command.initial);
  }
  palette.hidden = false;
  palette.scrollLeft = 0;
  positionPalette();
  updateControls();
}

function renderProgram(sequence = program, container = blocks, parent = []) {
  if (container === blocks) blocks.replaceChildren(startBlock);
  sequence.forEach((block, index) => {
    const path = [...parent, index].join('.');
    const command = commands[block.type];
    const row = document.createElement('li');
    row.className = `block ${command.family} ${block.type}`;
    if (command.loop || block.type === 'ifElse') row.classList.add('repeat');
    row.dataset.position = path;
    row.tabIndex = 0;
    row.setAttribute('aria-keyshortcuts', 'Delete');
    row.addEventListener('click', event => {
      if (!playing && event.target.closest('.block') === row && !event.target.closest('button, input, select, label')) {
        row.focus({ preventScroll: true });
      }
    });
    describeBlock(row, block.type, block.option);
    const icon = pictogram(block.type, block.value);
    row.append(icon);
    if (command.caption) {
      const caption = document.createElement('span');
      caption.className = 'block-caption';
      caption.textContent = command.caption;
      row.append(caption);
    }
    if (command.options) {
      const select = document.createElement('select');
      select.className = 'led-target';
      select.setAttribute('aria-label', command.field);
      for (const [value, label] of Object.entries(command.options)) select.add(new Option(label, value));
      select.value = row.dataset.option = block.option;
      select.addEventListener('change', () => {
        block.option = row.dataset.option = select.value;
        describeBlock(row, block.type, block.option);
        commitParameter();
      });
      row.append(select);
    }
    row.addEventListener('dragstart', (event) => {
      if (event.target.closest('.block') !== row) return;
      if (playing || event.target.closest('input, select, button')) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.setData(moveType, path);
      event.dataTransfer.effectAllowed = 'move';
    });
    if (command.unit) {
      const parameter = document.createElement('label');
      parameter.className = 'block-parameter';
      const input = document.createElement('input');
      input.type = 'number';
      input.value = block.value;
      input.min = command.min;
      input.max = command.max;
      input.step = command.step;
      input.setAttribute('aria-label', `${command.label} (${command.unit})`);
      input.addEventListener('change', () => {
        const value = input.valueAsNumber;
        const bounded = Math.max(command.min, Math.min(command.max, value));
        if (Number.isFinite(bounded)) block.value = Number((Math.round(bounded / command.step) * command.step).toFixed(2));
        input.value = block.value;
        if (block.type === 'left' || block.type === 'right') icon.dataset.badge = block.value + '°';
        commitParameter();
      });
      parameter.append(input, command.unit);
      row.append(parameter);
    }
    if (block.type === 'ledOn' || block.type === 'ledOff') {
      const target = document.createElement('select');
      target.className = 'led-target';
      target.setAttribute('aria-label', 'LED que controla el bloc');
      for (const [value, label] of [['left', 'Esquerre'], ['right', 'Dret'], ['both', 'Tots dos']]) {
        target.add(new Option(label, value));
      }
      target.value = block.target ?? 'left';
      target.addEventListener('change', () => { block.target = target.value; commitParameter(); });
      row.append(target);
    }
    const actions = document.createElement('span');
    actions.className = 'block-actions';
    for (const [label, offset, description] of [['←', -1, 'Mou enrere'], ['→', 1, 'Mou endavant'], ['×', 0, 'Elimina']]) {
      const action = button(label, () => {
        if (offset) [sequence[index], sequence[index + offset]] = [sequence[index + offset], sequence[index]];
        else sequence.splice(index, 1);
        editProgram();
        const newPosition = Math.min(index + offset, sequence.length - 1);
        const newRow = blocks.querySelector(`[data-position="${[...parent, newPosition].join('.')}"]`);
        (newRow?.querySelector('button:not(:disabled)') ?? byId('clear-program')).focus();
      });
      action.setAttribute('aria-label', `${description} el bloc ${index + 1}`);
      action.title = `${description} el bloc ${index + 1}`;
      action.disabled = !!offset && !sequence[index + offset];
      if (action.disabled) action.dataset.boundary = '';
      actions.append(action);
    }
    row.append(actions);
    function appendBody(items, address, branch) {
      const body = document.createElement('ol');
      body.className = 'repeat-body';
      body.dataset.parent = address.join('.');
      if (branch) body.dataset.branch = branch;
      body.setAttribute('aria-label', branch ?? `Blocs dins de «${command.label}»`);
      renderProgram(items, body, address);
      if (!items.length) {
        const hint = document.createElement('li');
        hint.className = 'repeat-hint';
        hint.textContent = 'Arrossega blocs aquí';
        body.append(hint);
      }
      row.append(body);
    }
    if (block.type === 'ifElse') {
      appendBody(block.children, [...parent,index,0], 'Aleshores');
      appendBody(block.otherwise, [...parent,index,1], 'Si no');
    } else if (command.loop) {
      appendBody(block.children, [...parent,index]);
      const progress = document.createElement('span');
      progress.className = 'repeat-progress';
      row.append(progress);
    }
    container.append(row);
  });
  byId('empty').hidden = program.length > 0;
}

// Store only the editable sequence, including nested branches, for this project.
const revisions = [];
let revision = 0;

function resetHistory() {
  revisions.length = 0;
  revisions.push(JSON.stringify(program));
  revision = 0;
}

function recordEdit() {
  const state = JSON.stringify(program);
  if (state === revisions[revision]) return;
  revisions.length = revision + 1;
  revisions.push(state);
  if (revisions.length > 51) revisions.shift();
  revision = revisions.length - 1;
}

function commitParameter() {
  recordEdit();
  canAutosave = true;
  reset();
}

function restoreRevision(delta) {
  if (playing || !revisions[revision + delta]) return;
  revision += delta;
  program = JSON.parse(revisions[revision]);
  editProgram();
}

byId('undo').addEventListener('click', () => restoreRevision(-1));
byId('redo').addEventListener('click', () => restoreRevision(1));

function editProgram(connectedPosition) {
  recordEdit();
  canAutosave = true;
  renderProgram();
  reset();
  if (connectedPosition !== undefined) blocks.querySelector(`[data-position="${connectedPosition}"]`)?.classList.add('just-connected');
}

function updateControls() {
  if (!playing) syncInputs();
  stopButton.disabled = !playing;
  runButton.disabled = stepButton.disabled = playing || !execution.length;
  byId('guide-open').disabled = byId('report-open').disabled = playing;
  byId('clear-program').disabled = playing;
  byId('load-project').disabled = playing;
  missionPicker.disabled = playing;
  byId('open-book').disabled = playing;
  byId('undo').disabled = playing || revision === 0;
  byId('redo').disabled = playing || revision >= revisions.length - 1;
  for (const control of blocks.querySelectorAll('input, select, button:not([data-boundary])')) control.disabled = playing;
  for (const block of blocks.querySelectorAll('.block')) block.draggable = !playing;
  for (const control of palette.querySelectorAll('button')) control.disabled = playing;
}

function highlight(entry) {
  for (const body of blocks.querySelectorAll('[data-branch]')) {
    body.classList.toggle('chosen', !!entry?.path.startsWith(body.dataset.parent + '.'));
  }
  for (const row of blocks.querySelectorAll('.block')) {
    row.classList.toggle('active', row.dataset.position === entry?.path);
    const repeat = entry?.repetitions.find((item) => item.path === row.dataset.position);
    row.classList.toggle('running-repeat', !!repeat);
    const progress = row.querySelector(':scope > .repeat-progress');
    if (progress) progress.textContent = !repeat ? '' : repeat.total ? `${repeat.count} / ${repeat.total}` : `Volta ${repeat.count}`;
  }
}

const missionScores = new Map();
let nextChallenge;
function bestScore(id) {
  if (book) return book.pages[id]?.stars ?? 0;
  let score = missionScores.get(id) || 0;
  try { score = Math.max(score, Number(localStorage.getItem('thosrobot.stars.' + id)) || 0); } catch {}
  return Math.min(3,score);
}
function stars(n) { return '★'.repeat(n) + '☆'.repeat(3-n); }
function countBlocks(items) {
  return items.reduce((total,b) => total + 1 + countBlocks(b.children ?? []) + countBlocks(b.otherwise ?? []), 0);
}
function finishChallenge() {
  const used = countBlocks(program);
  const score = pose.hitWall ? 1 : used <= mission.budget ? 3 : 2;
  reset.metrics.score = score;
  const previous = bestScore(mission.id);
  const best = Math.max(score,previous);
  if (book) {
    Object.assign(notebooks.page(book, selectedScene), { done: true, stars: best });
    book.lastWin = { id:selectedScene, score, blocks:used, seconds:pose.seconds ?? 0, attempts:book.pages[selectedScene].attempts };
  } else {
    missionScores.set(mission.id,best);
    try { localStorage.setItem('thosrobot.stars.' + mission.id,String(best)); } catch {}
  }
  status(stars(score) + '  Missió assolida! ' + (score===1 ? 'Prova-ho sense topar.' : score===2 ? 'Prova amb ' + mission.budget + ' blocs o menys.' : 'Repte complet!'));
  if(map.track && mission.laps){
    const record=window.circuitView.save(mission,pose);
    status(stars(score)+'  Missió assolida! '+window.circuitView.result(mission,pose,record));
    draw();
  }
  if (book) persistProject();
  nextChallenge = window.robotRewards.show({
    book, board:model.boardFor(map), mission, score, blocks:used,
    pose, first:previous===0, bestScore
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    byId('status').animate([{color:'#ffe07a', transform:'translateY(-5px)'},{color:'#60ffbe',transform:'translateY(0)'}],{duration:480,iterations:2});
  }
}

let trafficProgram;
function reset() {
  attemptStarted = false;
  if(!mission?.traffic || trafficProgram!==JSON.stringify(program))trafficProgram=undefined;
  execution = [];
  let executionError;
  try { execution = model.executionEntries(program); }
  catch (error) { executionError = error.message; }
  steps = model.executionSteps(program);
  current = execution.length ? steps.next().value : undefined;
  dynamic = execution.some(entry => entry.test);
  lightCondition = execution.some(({block}) => block.type === 'ifElse' && block.option.startsWith('light'));
  cursor = 0;
  elapsed = 0;
  pose = model.initialPose(map, mission,!!trafficProgram);
  reset.metrics = { cm:0, interval:0.05, points:[[0,0,model.detectsLine(pose,map),model.detectsObstacle(pose,map)]] };
  trail = [{ x: pose.x, y: pose.y }];
  halt();
  highlight();
  status(executionError ?? (lightCondition ? 'Situa la llum a la pista abans d’executar.' : execution.length ? 'A punt per executar.' : 'Afegeix un bloc per començar.'));
  draw();
  if (!executionError) persistProject();
}

function halt() {
  cancelAnimationFrame(frame);
  playing = false;
  if (pose?.opened) {
    pose.opened = undefined;
    draw();
  }
  updateControls();
}

function status(message) {
  const repeats = playing ? current?.repetitions ?? [] : [];
  byId('status').textContent = message + repeats.map(({count,total}) => ` · Repetició ${count}${total ? '/' + total : ''}`).join('');
}

function sound() {
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.15, now + 0.008);
  gain.gain.setValueAtTime(0.15, now + 0.16);
  gain.gain.linearRampToValueAtTime(0, now + 0.19);
  tone.frequency.value = 660;
  tone.connect(gain).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.19);
}

function showCurrent() {
  highlight(current);
  syncInputs();
  const { type, option } = current.block;
  const command = commands[type];
  const label = type === 'distance' ? `${command.options[option]} ${current.block.value} cm` :
    command.label + (option ? ' · ' + command.options[option] : '');
  if (type === 'waitLight') {
    status(label + '. Situa la llum a la pista o fes servir les fletxes.');
    return;
  }
  if (type === 'waitBlack' && map.lineX == null && map.lineY == null && !map.track && !map.crossing) {
    status('Aquesta pista no té línia negra. Prem Atura i tria «El pas de vianants».');
    return;
  }
  if (['waitObstacle','followUntilObstacle','repeatUntilObstacle'].includes(type) && !map.obstacle && !map.walls?.length) {
    status('Aquesta pista no té obstacles. Prem Atura i tria una pista amb obstacles.');
    return;
  }
  status(dynamic ? label : `Bloc ${cursor + 1} de ${execution.length} · ${label}`);
}

function mazeSevenHint() {
  const [one, flag] = mission.route;
  const near = ([x,y]) => Math.hypot(pose.x-x,pose.y-y) <= model.goalRadius;
  if (pose.hitWall) {
    if (pose.completed === 1 && pose.decision && Math.abs(pose.x-one[0]) > 3 * model.pixelsPerCm)
      return 'Has topat després del gir. Fes el primer tram amb el bloc de cm i gira al centre de la fita 1.';
    return 'Has topat amb un mur. Revisa amb «Pas a pas» on gires i quants graus gires.';
  }
  if (pose.completed === 0) {
    if (near(flag)) return 'Has arribat a la bandera! Falta fer que el sensor decideixi el gir a la fita 1.';
    if (!near(one)) return 'Primer avança fins al centre de la fita 1. Comprova «Obstacle» quan hi arribis.';
  }
  if (pose.completed === 1) {
    if (pose.decision && near(flag)) return 'Ja ets a la bandera! Dins de «Si no», fes servir «Avança o recula en cm» amb l’opció «Avança».';
    if (pose.decision) return 'El sensor ja ha vist el camí lliure. Dins de «Si no», ajusta els cm per arribar a la bandera.';
    if (near(one)) return 'Ja has girat! Torna a mirar si hi ha mur. Repeteix la pregunta 2 cops des de la fita 1.';
  }
  return mission.tasks[pose.completed]?.hint ?? 'Acaba el programa amb el robot a la bandera.';
}

function basicHint() {
  const check = mission.checks[pose.checks];
  if (!check) return ({
    'clap-race': 'Ja has esperat la picada. Ajusta la distància fins a la meta.',
    'double-clap': 'El robot ha sentit les dues picades. Ara encén els dos LED.',
    crossing: 'Atura els motors tan bon punt el sensor torni a veure el blanc.',
    lighthouse: 'Al final han de quedar encesos els dos LED.',
    'round-trip': 'Acaba el programa just quan tornis a la sortida.',
    'rescue-signal': 'Acaba amb els dos LED apagats.'
  })[mission.id] ?? mission.tip;
  if (check.turn) return 'Volta ' + check.turn + ' de 3. ' + ({
    ledOn:'Encén els dos LED dins de «Repeteix».',
    beep:'Fes el bip amb els dos LED encesos.',
    ledOff:'Apaga els dos LED després del bip.'
  })[check.type];
  if (check.type === 'distance') return check.option === 'forward'
    ? 'Comença amb «Avança» de 30 cm. Tria el bloc que mesura en cm.'
    : 'Després del bip, tria «Recula» de 30 cm.';
  if (check.type === 'ledOn') return check.target === 'left' ? 'Encén el LED esquerre.' : 'Encén també el LED dret.';
  if (check.type === 'waitLight') return check.option === 'left' ? 'Espera llum a l’esquerra.' : 'Ara espera llum a la dreta.';
  return ({
    waitClap:'Espera la picada de mans abans de sortir.',
    waitDoubleClap:'Espera dues picades de mans amb tots dos LED apagats.',
    waitBlack:'Activa «Moviment continu» endavant i espera el negre.',
    waitWhite:'Continua avançant mentre esperes el blanc.',
    stopDrive:'Quan detectis el blanc, afegeix «Atura els motors».',
    waitButton:'Comença esperant que es premi el triangle ▲.',
    beep:check.inRoundLoop ? 'Posa el bip dins de «Repeteix fins a prémer un botó» i tria ●.' : 'Fes el bip a la fita abans de recular.',
    repeatUntilButton:'Fes que el bucle acabi quan es premi ●.',
    endProgram:'Posa «Finalitza el programa» després del bucle.'
  })[check.type] ?? mission.tip;
}

function start(singleStep) {
  if (!execution.length || playing) return;
  if (!current) reset();
  if (book && mission && !attemptStarted) {
    attemptStarted = true;
    notebooks.page(book, selectedScene).attempts++;
    persistProject();
  }
  if (map.pitch || execution.some(({block}) => block.type === 'beep')) {
    const warn = () => showProjectStatus('No s’ha pogut activar el so. Revisa els permisos d’àudio del navegador.', true);
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!audio || audio.state === 'closed') audio = new Context();
      if (audio.state !== 'running') audio.resume().catch(warn);
    } catch {
      warn();
    }
  }
  playing = true;
  previousTime = undefined;
  stepOnly = singleStep;
  updateControls();
  showCurrent();
  frame = requestAnimationFrame(tick);
}

function tick(time) {
  const block = current.block;
  const duration = model.duration(block, pose);
  const dt = Math.min((time - (previousTime ?? time)) / 1000, 0.05, duration - elapsed);
  previousTime = time;
  // Audio activation can take several frames. Each loop iteration has its own entry.
  if (block.type === 'beep' && !current.sounded && audio?.state === 'running') {
    current.sounded = true;
    sound();
  }
  const result = model.advance(pose, block, dt, map, current);
  if(map.pitch && result.pose.match.scoredAt!==pose.match.scoredAt){
    window.stadiumView.celebrate(result.pose.match,audio);
  }
  const metrics = reset.metrics;
  metrics.cm += Math.hypot(result.pose.x-pose.x, result.pose.y-pose.y) / model.pixelsPerCm;
  pose = result.pose;
  if (pose.seconds - metrics.points.at(-1)[0] >= metrics.interval) {
    metrics.points.push([pose.seconds, metrics.cm, model.detectsLine(pose,map), model.detectsObstacle(pose,map)]);
    if (metrics.points.length > 600) {
      metrics.points = metrics.points.filter((_,i) => i%2 === 0);
      metrics.interval *= 2;
    }
  }
  const last = trail[trail.length - 1];
  if (Math.hypot(last.x - pose.x, last.y - pose.y) >= 1.5) {
    trail.push({ x: pose.x, y: pose.y });
    if (trail.length > 6000) trail.splice(0, 1000);
  }
  elapsed += dt;
  const stepDone = result.finished || elapsed >= duration - 0.00001 || (current.settling && !model.rolling(pose));
  const expired = mission?.battery && pose.seconds > mission.battery;
  if (stepDone && !expired && !current.settling) model.recordStep(pose, mission, current, result.finished);
  draw();
  if (expired) {
    current = undefined;
    halt();
    status(map.pitch ? 'Final del partit! Prova de reduir el temps entre els dos defenses.' :
      map.track ? 'Temps esgotat. Revisa la velocitat i la durada del seguiment.' :
      map.crossing ? 'Temps esgotat. Revisa el trajecte fins a l’hospital.' :
      map.id==='tipping' ? 'S’ha acabat el temps. Prova un camí més curt fins al pont.' :
      map.id==='disk' ? 'S’ha acabat el temps de la comanda. Revisa el trajecte entre molls.' :
      map.id==='coral' ? 'S’ha acabat l’oxigen. Prova un camí més curt.' :
      map.id==='castle' ? 'S’ha acabat el temps. Prova un recorregut més curt.' : 'Bateria esgotada. Prova un camí més curt.');
    return;
  }
  if (stepDone) {
    if (['untilLine', 'untilObstacle'].includes(block.type) && !result.finished) {
      current = undefined;
      halt();
      status(`El robot s’ha aturat perquè no ha detectat ${block.type === 'untilLine' ? 'la línia' : 'l’obstacle'} en 6 segons.`);
      return;
    }
    elapsed = 0;
    const settling=current.settling;
    if(!settling)cursor += 1;
    current = settling ? undefined : steps.next(result.finished).value;
    // Leave the robot stopped while the last shot rolls. This adds no block to the USB program.
    if(!current && !settling && map.pitch && model.rolling(pose)){
      pose.drive=null;
      current={settling:true,block:{type:'wait',value:5},repetitions:[],path:''};
      highlight();status('La pilota encara roda…');
      frame=requestAnimationFrame(tick);
      return;
    }
    if (!current) {
      pose.drive = null;
      halt();
      if (model.succeeds(pose, mission, map, trail)) {
        if(mission.traffic){
          if(pose.gates.length){
            trafficProgram=JSON.stringify(program);
            status('1/2 · Desviament superat! Prem «Executa» sense canviar els blocs. Ara el carrer estarà lliure.');
            return;
          }
          trafficProgram=undefined;
        }
        if (mission.id==='tipping-open') { pose.inaugurated=true; draw(); }
        if (mission.budget) finishChallenge();
        else {
          if (book) {
            notebooks.page(book, selectedScene).done = true;
            persistProject();
          }
          reset.metrics.done = true;
          status('Missió assolida.');
        }
      }
      else if (mission?.trace && mission.tolerance) {
        const {next,off}=model.drawingProgress([...trail,pose],mission);
        status(next===mission.route.length ? 'Has acabat el dibuix. Atura’t a l’última fita.' :
          off ? `T’has desviat al tram ${next+1}. Revisa la distància i el gir.` :
          `Has completat ${next} de ${mission.route.length} trams. Continua fins al punt ${next+1}.`);
      }
      else if (map.pitch) status(window.stadiumView.hint(pose,mission));
      else if (map.crossing) status(window.cityView.hint(pose,mission));
      else if (map.track) status(window.circuitView.hint(pose,mission));
      else if (map.id==='tipping') status(window.siteView.hint(pose,mission));
      else if (mission?.cargo) status(model.deliveryHint(pose,mission,map));
      else if (mission?.id==='rover-dock' && pose.disc.roll>1e-6) status('Has desplaçat el rover. Escurça una mica el primer avanç.');
      else if (mission?.discGoal && map.id==='rover' && pose.completed>=mission.tasks.length && !model.delivered(pose,map)) status('El rover ha de quedar dins del taller verd.');
      else if (mission?.checks) status(basicHint());
      else if (mission?.id === 'maze-smart') status(mazeSevenHint());
      else if (mission?.tasks) status(mission.tasks[pose.completed]?.hint ??
        (mission.bothLeds ? 'Acaba a l’última fita amb els dos LED encesos.' : 'Atura’t al centre de l’última fita.'));
      else if (mission?.level) status('Encara no ets a la bandera. Cada casella fa 20 cm.');
      else if (block.type === 'drive') status('Afegeix una espera després de «Moviment continu» perquè el robot tingui temps de moure’s.');
      else if (mission?.id === 'line-stop') status('Segueix la línia, atura’t davant la barrera i encén tots dos LED.');
      else if (mission?.sensorFinish) status((pose.samples ?? 0) < 3
        ? 'Fes un bip al mineral ' + ((pose.samples ?? 0) + 1) + '.'
        : 'Ja tens les tres mostres. Acaba amb «Avança fins a un obstacle».');
      else if (mission?.battery) status('Passa per les dues fites i acaba a la base.');
      else if (mission?.avoidWalls && pose.hitWall) status(({
        'mars-crater':'Has tocat el cràter. Deixa més espai abans de girar.',
        'rover-craters':'Has tocat un cràter. Separa’t una mica més de la vora.',
        'coral-reef':'Has tocat un escull. Deixa més espai per a les rodes.',
        'castle-courts':'Has topat amb un mur o has arribat al fossat. Revisa el pas pel pont.'
      })[mission.id] ?? 'Has tocat un mur. Revisa on gires amb «Pas a pas».');
      else if (map.id==='castle' && mission) status('Atura’t dins del cercle de la bandera.');
      else if (mission?.requireSensor) status('Acaba dins la balisa amb «Avança fins a un obstacle».');
      else if (map.id==='rover' && mission) status('Atura’t dins del cercle de la bandera.');
      else if (map.id==='coral' && mission) status('Segueix les fites en ordre i atura’t dins del cercle de la boia.');
      else if (map.id === 'maze' && mission?.route && model.routeProgress([...trail,pose],mission) === mission.route.length) {
        status(mission.bothLeds ? 'Acaba a la T amb tots dos LED encesos.' : 'Atura’t dins de l’última fita.');
      }
      else if (mission?.route) status(`Has completat ${model.routeProgress([...trail,pose], mission)} de ${mission.route.length} fites. ${mission.tip ?? mission.objective}`);
      else if (mission?.tip) status(mission.tip);
      else status('Programa acabat.');
      return;
    }
    if (stepOnly) {
      halt();
      const feedback = block.type === 'ifElse' && block.option === 'obstacle'
        ? (result.finished ? 'Obstacle detectat → Aleshores' : 'Camí lliure → Si no')
        : block.type === 'ifElse' ? (result.finished ? 'Sí → Aleshores' : 'No → Si no') : 'Pas completat';
      status(`${feedback}. Següent bloc · ${commands[current.block.type].label}`);
      return;
    }
    showCurrent();
  }
  frame = requestAnimationFrame(tick);
}

function syncInputs() {
  const entry = playing ? current : null;
  const type = entry?.block.type;
  const claps = type === 'waitDoubleClap' ? 2 : type === 'waitClap' ? 1 : 0;
  const keys = type === 'waitButton' || entry?.repetitions.some(r => r.button);
  const lamp = type === 'waitLight' || (lightCondition && !!current);
  byId('sensor-pad').hidden = !(claps || keys || lamp);
  byId('virtual-keys').hidden = !keys;
  byId('lamp-keys').hidden = !lamp;
  byId('canvas').classList.toggle('place-lamp', lamp);
  byId('clap').hidden = !claps;
  if (claps) byId('clap').textContent = '👏 Picada ' + Math.min(entry.claps ?? 0, claps) + '/' + claps;
}

for (const input of ['clap','round','triangle']) {
  byId(input === 'clap' ? input : 'key-' + input).addEventListener('click', () => {
    if (!playing) return;
    model.signal(current, input);
    syncInputs();
  });
}

function placeLight(side) {
  if (byId('lamp-keys').hidden) return;
  pose.lamp = {x:pose.x - side*100*Math.sin(pose.angle), y:pose.y + side*100*Math.cos(pose.angle)};
  draw();
}
byId('lamp-left').addEventListener('click', () => placeLight(-1));
byId('lamp-right').addEventListener('click', () => placeLight(1));
byId('canvas').addEventListener('pointerdown', event => {
  if (byId('lamp-keys').hidden || event.button !== 0) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const dx = event.clientX - bounds.left - bounds.width/2;
  const dy = event.clientY - bounds.top - bounds.height/2;
  if (byId('camera-view').getAttribute('aria-pressed') === 'true') {
    placeLight(dx < 0 ? -1 : 1);
    return;
  }
  const scale = Math.min(bounds.width/width, bounds.height/height);
  const x = width/2 + dx/scale, y = height/2 + dy/scale;
  if (x < 0 || y < 0 || x > width || y > height) return;
  pose.lamp = {x,y};
  draw();
});

function marker(x, y, label, fill, radius) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = '#527363';
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = '#183a2c';
  context.font = 'bold 15px system-ui';
  context.textAlign = 'center';
  context.fillText(label, x, y - radius - 7);
}

// Scenery never advances the program or the mission timer.
let ambientFrame=0, lastAmbientFrame=0;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function animateScenery(time) {
  ambientFrame=0;
  if (playing || track.hidden || document.hidden || reducedMotion.matches) return;
  const moon=map.id==='rover' && !model.delivered(pose,map);
  if (!moon && !(map.pitch && window.stadiumView.active(pose)) && !map.crossing && map.id!=='tipping' && map.id!=='disk' && (map.id!=='coral' || byId('camera-view').getAttribute('aria-pressed')!=='true')) return;
  if (time-lastAmbientFrame<(moon?120:50)) ambientFrame=requestAnimationFrame(animateScenery);
  else {lastAmbientFrame=time;draw();}
}

function draw() {
  const canvas = byId('canvas');
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const maze = map.id === 'maze';
  const castle = map.id === 'castle';
  const coral = map.id === 'coral';
  const moon = map.id === 'rover';
  const factory = map.id === 'disk';
  const drawing = map.id === 'shape';
  const site = map.id === 'tipping';
  const city=map.id==='slapshot';
  const customView = {pitching:window.stadiumView,slapshot:window.cityView,spin:window.circuitView,tipping:window.siteView,shape:window.drawingView,maze:window.mazeView,castle:window.castleView,coral:window.coralView,rover:window.moonView,mars:window.marsView,disk:window.factoryView}[map.id];
  const progress = map.pitch ? pose.match.stage : mission?.tasks ? pose.completed : mission?.sensorFinish ? pose.samples ?? 0 :
    customView && mission?.route ? model.routeProgress([...trail,pose],mission) : 0;
  if (customView && mission) {
    const goals = factory ? ' · ' + customView.counter(pose,mission) : mission.route ? ' · ' + progress + '/' + mission.route.length : '';
    const battery = mission.battery ? (coral ? ' · O₂ ' : castle || factory || site || city || map.track || map.pitch ? ' · ⏳ ' : ' · 🔋 ') + Math.max(0,mission.battery-(pose.seconds||0)).toFixed(1) + ' s' : '';
    const message = (goals + battery + (mission.traffic ? pose.gates.length?' · 1/2 Amb cotxe':' · 2/2 Carrer lliure' : '')).replace(/^ · /, '');
    if (byId('objective').textContent !== message) byId('objective').textContent = message;
  }
  const chase = byId('camera-view').getAttribute('aria-pressed') === 'true';
  const compass = byId('maze-compass');
  compass.hidden = !(maze || castle || coral || moon || factory || site || city) || !mission || chase;
  if (!compass.hidden) {
    const [x,y] = moon || factory || site || city ? customView.aim(mission,progress,pose) :
      mission.route?.[Math.min(progress,mission.route.length-1)] ?? mission.goal;
    const distance = Math.hypot(x-pose.x,y-pose.y);
    const arrow = compass.firstElementChild;
    arrow.textContent = distance < 1 ? '✓' : '➜';
    arrow.style.transform = distance < 1 ? '' : `rotate(${Math.atan2(y-pose.y,x-pose.x)}rad)`;
    compass.lastElementChild.textContent = Math.round(distance/model.pixelsPerCm) + ' cm';
  }
  if (!byId('lamp-keys').hidden) {
    const side = model.lightSide(pose);
    for (const key of ['left','right']) byId('lamp-'+key).setAttribute('aria-pressed',String(side === key));
  }
  if ((moon || factory || site || city || (map.pitch && customView.active(pose)) || (coral && chase)) && !ambientFrame && !reducedMotion.matches) ambientFrame=requestAnimationFrame(animateScenery);
  if (chase && customView) {
    if (customView.chase(context,bounds.width,bounds.height,pose,mission,byId('trail').checked ? trail : [],progress,map)) {
      return;
    }
    byId('camera-view').setAttribute('aria-pressed','false');
    showProjectStatus('La càmera 3D necessita WebGL. Pots continuar en vista superior.',true);
  } else if (chase) {
    window.drawChase(context, bounds.width, bounds.height, { pose, map, mission, trail, showTrail: byId('trail').checked });
    return;
  }
  const theme = model.themeFor(map);
  context.fillStyle = theme.surround;
  context.fillRect(0, 0, bounds.width, bounds.height);
  const scale = Math.min(bounds.width / width, bounds.height / height);
  context.translate((bounds.width - width * scale) / 2, (bounds.height - height * scale) / 2);
  context.scale(scale, scale);
  if (customView) customView.top(context,map,mission,progress,pose);
  else if (map.image) window.playgroundArt.drawTopDown(context, map);
  else {
    context.fillStyle = theme.floor;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = theme.grid;
    context.lineWidth = 1;
    context.beginPath();
    for (let x = 20; x < width; x += 20) { context.moveTo(x, 0); context.lineTo(x, height); }
    for (let y = 20; y < height; y += 20) { context.moveTo(0, y); context.lineTo(width, y); }
    context.stroke();
    context.strokeStyle = '#8ea798';
    context.strokeRect(1, 1, width - 2, height - 2);
  }
  if (map.lineX != null) {
    context.fillStyle = '#23352e';
    context.fillRect(map.lineX - 8, 0, 16, height);
  }
  if (map.lineY != null) {
    context.fillStyle = '#23352e';
    context.fillRect(0, map.lineY - 8, width, 16);
  }
  if (map.obstacle) {
    const { x, y, width: obstacleWidth, height: obstacleHeight } = map.obstacle;
    context.fillStyle = '#6d7f8e';
    context.fillRect(x - obstacleWidth / 2, y - obstacleHeight / 2, obstacleWidth, obstacleHeight);
    context.strokeStyle = '#273744';
    context.lineWidth = 3;
    context.strokeRect(x - obstacleWidth / 2, y - obstacleHeight / 2, obstacleWidth, obstacleHeight);
  }
  for (const wall of customView ? [] : map.walls ?? []) {
    context.fillStyle = '#0003';
    context.fillRect(wall.x - wall.width / 2 + 5, wall.y - wall.height / 2 + 5, wall.width, wall.height);
    context.fillStyle = theme.wall;
    context.fillRect(wall.x - wall.width / 2, wall.y - wall.height / 2, wall.width, wall.height);
    context.strokeStyle = theme.edge;
    context.lineWidth = 3;
    context.strokeRect(wall.x - wall.width / 2, wall.y - wall.height / 2, wall.width, wall.height);
  }
  if (map.target && !moon) {
    context.beginPath();
    context.arc(map.target.x, map.target.y, map.target.radius, 0, Math.PI * 2);
    context.lineWidth = 7;
    context.strokeStyle = '#38a85d';
    context.stroke();
  }
  const [startX, startY] = model.startFor(map, mission);
  if (!customView || map.id==='mars') marker(startX, startY, 'Sortida', '#cde4d2', 23);
  if (!customView && mission?.goal && !['line', 'obstacle'].includes(mission.id)) marker(...mission.goal, 'Meta', '#c4e77e', goalRadius);
  if (!customView && mission?.route) {
    const progress = model.routeProgress(trail, mission);
    mission.route.forEach(([x, y, label], index) => marker(x, y, label, index < progress ? '#a1e4b7' : '#f5dd86', 19));
  }
  if (pose.disc && !moon) {
    context.beginPath();
    context.arc(pose.disc.x, pose.disc.y, pose.disc.radius, 0, Math.PI * 2);
    context.fillStyle = '#458ccd';
    context.fill();
    context.lineWidth = 4;
    context.strokeStyle = '#174a7a';
    context.stroke();
    context.beginPath();
    context.arc(pose.disc.x, pose.disc.y, 5, 0, Math.PI * 2);
    context.fillStyle = '#d8eefa';
    context.fill();
  }
  if (drawing && byId('trail').checked) customView.ink(context,trail,pose);
  else if (byId('trail').checked && trail.length > 1) {
    context.beginPath();
    context.moveTo(trail[0].x, trail[0].y);
    for (const point of trail.slice(1)) context.lineTo(point.x, point.y);
    context.lineTo(pose.x, pose.y);
    context.strokeStyle = maze || moon || factory || city || map.track || map.pitch ? '#55f4cd' : castle ? '#60267e' : coral ? '#94256c' : '#127e69';
    context.lineWidth = 4;
    context.stroke();
  }
  context.save();
  if(map.pitch)customView.players(context,pose);
  if(site)customView.load(context,pose);
  if(factory)customView.discs(context,pose,mission);
  context.translate(pose.x, pose.y);
  context.rotate(pose.angle);
  context.fillStyle = '#182b26';
  context.fillRect(-13, -17, 25, 6);
  context.fillRect(-13, 11, 25, 6);
  context.beginPath();
  context.roundRect(-17, -12, 34, 24, 6);
  context.fillStyle = '#f18b49';
  context.fill();
  context.strokeStyle = '#7b431e';
  context.lineWidth = 2;
  context.stroke();
  context.beginPath();
  context.moveTo(5, -6);
  context.lineTo(13, 0);
  context.lineTo(5, 6);
  context.fillStyle = '#4b2813';
  context.fill();
  for (const [y, on] of [[-7, pose.led], [7, pose.rightLed]]) {
    context.beginPath();
    context.arc(10, y, 3, 0, Math.PI * 2);
    context.fillStyle = on ? '#fffaa0' : '#aa552b';
    context.fill();
  }
  context.restore();
  if(map.pitch)customView.hud(context,640,440,pose,mission,true);
  if (map.id === 'mars') window.marsView.navigation(context,640,440,pose,mission,progress,false);
  if (pose.lamp) {
    const {x,y} = pose.lamp;
    const glow = context.createRadialGradient(x,y,4,x,y,58);
    glow.addColorStop(0,'#fff7b2');
    glow.addColorStop(1,'#ffb30000');
    context.fillStyle = glow;
    context.fillRect(x-58,y-58,116,116);
    context.beginPath();
    context.arc(x,y,11,0,Math.PI*2);
    context.fillStyle = '#fff191';
    context.fill();
    context.strokeStyle = '#ab5d00';
    context.lineWidth = 3;
    context.stroke();
    for (let i=0;i<8;i++) {
      const a = i*Math.PI/4;
      context.beginPath();
      context.moveTo(x+16*Math.cos(a),y+16*Math.sin(a));
      context.lineTo(x+23*Math.cos(a),y+23*Math.sin(a));
      context.stroke();
    }
  }
}

function changeScene() {
  trafficProgram=undefined;
  const generated = model.randomMaze(selectedScene);
  mission = generated?.mission ?? model.missionById(selectedScene);
  const mapId = mission?.map ?? selectedScene.slice(5);
  map = generated?.map ?? maps.find((item) => item.id === mapId) ?? maps[0];
  renderBrief();
  const board = model.boardFor(map);
  const sceneName = `${board.label} · ${mission?.label ?? 'Mode lliure'}`;
  missionPicker.textContent = `▦ ${board.shortLabel ?? board.label} · ${mission?.shortLabel ?? mission?.label ?? 'Mode lliure'}`;
  missionPicker.title = `Tria un tauler i una missió. Actual: ${sceneName}`;
  missionPicker.setAttribute('aria-label', missionPicker.title);
  reset();
}

function renderBrief() {
  byId('mission-brief').hidden = !mission;
  byId('objective').textContent = '';
  if (!mission) return;
  byId('guide-open').hidden = !mission.tip;
  byId('guide-title').textContent = mission.label;
  byId('guide-tip').textContent = mission.tip ?? '';
  byId('maze-readings').hidden = mission.id !== 'maze-smart';
  const usesObstacle = mission.traffic || mission.tasks?.some(task => task.obstacle !== undefined);
  byId('guide-branches').hidden = !usesObstacle || mission.id === 'maze-smart';
  for (const id of ['mission-steps', 'guide-steps']) {
    byId(id).replaceChildren(...(mission.instructions ?? [mission.objective]).map(text => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
  }
}

function openPage(id) {
  selectedScene = id;
  program = book.pages[id]?.project.program ?? [];
  resetHistory();
  renderProgram();
  changeScene();
}

function owner() {
  return [book.name, book.group].filter(Boolean).join(' · ');
}

function refreshProgress() {
  const summary = byId('catalog-summary');
  if (book) {
    const { done, total, stars, max } = notebooks.totals(book, missions);
    const text = `${done}/${total} missions superades · ★ ${stars}/${max}`;
    summary.textContent = owner() + ' · ' + text;
    byId('book-owner').textContent = owner();
    byId('book-totals').textContent = text;
    byId('book-meter').max = total;
    byId('book-meter').value = done;
    window.robotRewards.collection(book);
  } else summary.textContent = 'Un tauler pot tenir diverses missions o servir per experimentar en mode lliure.';
  missionCatalog.classList.toggle('personal', !!book);
  for (const { count, meter, items, label } of boardMeters.values()) {
    meter.hidden = !book;
    if (!book) { count.textContent = label; continue; }
    const { done, total, stars, max } = notebooks.totals(book, items);
    count.textContent = `${done}/${total} missions · ★ ${stars}/${max}`;
    meter.max = total;
    meter.value = done;
  }
}

function setBook(next) {
  if (!book && next) freeWorkspace = { program, selectedScene, canAutosave };
  book = next;
  window.circuitView.setPages(book?.pages);
  byId('open-book').dataset.active = String(!!book);
  byId('open-book').title = book ? 'Quadern · ' + owner() : 'Quadern';
  byId('save-project').title = book ? 'Desa tot el quadern' : 'Descarrega una còpia del projecte';
  byId('save-project').setAttribute('aria-label', book ? 'Desa tot el quadern' : 'Desa el projecte');
  if (book) {
    openPage(book.last || missions[0].id);
  } else {
    try { sessionStorage.removeItem(bookKey); } catch {}
    ({ program, selectedScene, canAutosave } = freeWorkspace);
    freeWorkspace = undefined;
    resetHistory();
    renderProgram();
    changeScene();
  }
  refreshProgress();
}

const results = byId('results');
byId('result-close').addEventListener('click', () => results.close());
byId('result-retry').addEventListener('click', () => {
  results.close();
  reset();
});
byId('result-book').addEventListener('click', () => {
  results.close();
  byId('open-book').click();
});
byId('result-next').addEventListener('click', () => {
  results.close();
  if (!nextChallenge) return missionPicker.click();
  if (book) {
    if (persistProject()) openPage(nextChallenge.id);
  } else {
    selectedScene = nextChallenge.id;
    changeScene();
  }
});
for (const id of ['book-diploma','result-diploma']) {
  byId(id).addEventListener('click', () => {
    if (!book) return;
    const total = notebooks.totals(book,missions);
    if (total.done !== total.total) return;
    try {
      const url = URL.createObjectURL(window.robotDiploma(book,total));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Diploma-THOSROBOT.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      alert('No s’ha pogut generar el diploma. Desa el quadern i torna-ho a provar.');
    }
  });
}
function completedPage() {
  if (book.lastWin) return book.lastWin.id;
  // Older notebooks record the last opened page but have no completion timestamps.
  if (book.pages[book.last]?.done) return book.last;
  return Object.keys(book.pages).reverse().find(id => book.pages[id].done);
}
byId('book-resume').addEventListener('click', () => {
  bookDialog.close();
  const id = completedPage();
  if (!id) return;
  if (selectedScene !== id) {
    if (!persistProject()) return;
    openPage(id);
  }
  const win = book.lastWin;
  nextChallenge = window.robotRewards.show({
    book, board:model.boardFor(map), mission, bestScore, first:false, review:true,
    score:win?.score ?? bestScore(id), blocks:win?.blocks, attempts:win?.attempts,
    pose:{ seconds:win?.seconds, hitWall:(win?.score ?? bestScore(id)) === 1 }
  });
});
byId('open-book').addEventListener('click', () => {
  byId('book-create').hidden = !!book;
  byId('book-active').hidden = !book;
  byId('book-exit').hidden = !book;
  if (book) {
    byId('book-resume').textContent = book.lastWin ? 'Última missió superada →' :
      completedPage() ? 'Revisa una missió superada →' : 'Continua la missió →';
  }
  refreshProgress();
  bookDialog.showModal();
});
byId('book-back').addEventListener('click', () => bookDialog.close());
byId('book-create').addEventListener('submit', event => {
  event.preventDefault();
  const next = notebooks.create(byId('book-name').value, byId('book-group').value);
  byId('book-name').value = byId('book-group').value = '';
  bookDialog.close();
  setBook(next);
  missionPicker.click();
});
byId('book-progress').addEventListener('click', () => { bookDialog.close(); missionPicker.click(); });
byId('book-load').addEventListener('click', () => { bookDialog.close(); projectFile.click(); });
byId('book-save').addEventListener('click', () => { bookDialog.close(); byId('save-project').click(); });
byId('book-exit').addEventListener('click', () => {
  if (!confirm('Has desat el quadern? En tancar-lo s’esborrarà la còpia temporal de la pestanya.')) return;
  bookDialog.close();
  setBook(null);
  byId('book-owner').textContent = byId('book-totals').textContent = '';
  byId('catalog-mission-list').replaceChildren();
  showProjectStatus('Quadern tancat. Has tornat al mode lliure.');
});

function showCatalogMissions() {
  refreshProgress();
  const board = model.boards.find(item => item.id === catalogBoardId);
  byId('catalog-board-title').textContent = board.label;
  for (const control of byId('catalog-boards').querySelectorAll('button')) {
    control.setAttribute('aria-pressed', String(control.dataset.board === board.id));
  }
  const list = byId('catalog-mission-list');
  list.replaceChildren();
  list.parentElement.scrollTop = 0;
  function choose(id) {
    if (book) {
      if (!persistProject()) return;
      openPage(id);
    } else {
      selectedScene = id;
      changeScene();
    }
    missionCatalog.close();
    missionPicker.focus();
  }
  if (board.id === 'maze') {
    const generator = document.createElement('section');
    generator.className = 'maze-generator';
    const title = document.createElement('strong');
    title.textContent = '⚄ Nou laberint aleatori';
    const code = document.createElement('input');
    code.type='number';code.min=1;code.max=999999;code.step=1;
    code.placeholder='Codi opcional';
    code.setAttribute('aria-label','Codi de laberint opcional, de l’1 al 999999');
    const info = document.createElement('span');
    info.textContent = (mission?.level ? mission.label + ' ' + stars(bestScore(mission.id)) + ' · ' : '') +
      'Tria un nivell. Amb el mateix codi i nivell, tota la classe obté la mateixa pista.';
    generator.append(title,code,info);
    for (const level of model.mazeLevels) {
      const create = button(level.label, () => {
        if (!code.reportValidity()) return;
        const seed = code.value ? code.valueAsNumber : crypto.getRandomValues(new Uint32Array(1))[0] % 999999 + 1;
        const prefix = 'maze-v1-' + level.key + '-';
        choose(prefix + (!code.value && selectedScene === prefix+seed ? seed%999999+1 : seed));
      });
      create.title = `Recorregut de ${level.min} a ${level.max} passos d’una casella.`;
      generator.append(create);
    }
    list.append(generator);
  }
  const choices = [{ id: `free:${board.freeMap ?? board.id}`, label: 'Mode lliure', objective: 'Explora el tauler i prova qualsevol programa sense un objectiu.' },
    ...model.missionsFor(board)];
  for (const choice of choices) {
    const option = button('', () => choose(choice.id), 'catalog-mission');
    const title = document.createElement('strong');
    title.textContent = choice.label;
    if (choice.budget) title.textContent += '  ' + stars(bestScore(choice.id));
    const description = document.createElement('span');
    description.textContent = choice.instructions?.length > 1
      ? choice.instructions.map((text,i) => (i+1) + '. ' + text).join('\n') : choice.objective;
    option.append(title, description);
    if (choice.budget) {
      const rating = document.createElement('span');
      rating.className = 'rating';
      rating.textContent = '★★ Sense topar · ★★★ ' + choice.budget + (choice.budget === 1 ? ' bloc' : ' blocs o menys');
      option.append(rating);
    }
    if (book && !choice.id.startsWith('free:')) {
      const page = book.pages[choice.id];
      const state = document.createElement('small');
      const n = page?.attempts ?? 0;
      state.dataset.state = page?.done ? 'done' : n || page?.project.program.length ? 'started' : 'empty';
      state.textContent = ({done:'✓ Superada', started:'En curs', empty:'Pendent'})[state.dataset.state] +
        (n ? ' · ' + n + (n === 1 ? ' intent' : ' intents') : '');
      option.append(state);
    }
    option.setAttribute('aria-current', String(selectedScene === choice.id));
    list.append(option);
  }
}

function missionPreview(board, view, missionId) {
  const mission = model.missions.find(item => item.id === missionId);
  const image = document.createElement('canvas');
  image.width = model.width / 2;
  image.height = model.height / 2;
  const ctx = image.getContext('2d');
  ctx.scale(0.5, 0.5);
  view.top(ctx, board, mission, 0, model.initialPose(board, mission));
  return image.toDataURL();
}

function buildCatalog() {
  const boards = byId('catalog-boards');
  for (const board of model.boards) {
    const control = button('', () => {
      catalogBoardId = board.id;
      showCatalogMissions();
    }, 'catalog-board');
    control.dataset.board = board.id;
    if (board.image) {
      const preview = document.createElement('img');
      preview.src = board.id==='shape' ? window.drawingView.preview() :
        board.id==='maze' ? missionPreview(board, window.mazeView, 'maze-numbers') :
        board.id==='mars' ? missionPreview(board, window.marsView, 'mars-solar') :
        board.id==='castle' ? window.castleView.preview() :
        board.id==='coral' ? window.coralView.preview() :
        board.id==='rover' ? window.moonView.preview() :
        board.id==='pitching' ? window.stadiumView.preview() :
        board.id==='slapshot' ? window.cityView.preview() :
        board.id==='spin' ? window.circuitView.preview() :
        board.id==='tipping' ? window.siteView.preview() :
        board.id==='disk' ? window.factoryView.preview() : `assets/playgrounds/${board.image}`;
      preview.alt = '';
      preview.loading = 'lazy';
      control.append(preview);
    } else {
      const preview = document.createElement('span');
      preview.className = 'board-placeholder';
      control.append(preview);
    }
    const name = document.createElement('strong');
    name.textContent = board.label;
    const count = document.createElement('small');
    const items = model.missionsFor(board);
    const total = items.length;
    count.textContent = `${total} ${total === 1 ? 'missió' : 'missions'}`;
    const meter = document.createElement('progress');
    meter.hidden = true;
    meter.setAttribute('aria-label', board.label);
    boardMeters.set(board.id, { count, meter, items, label: count.textContent });
    control.append(name, count, meter);
    boards.append(control);
  }
}

function setTrackMode(mode) {
  track.dataset.mode = mode;
  track.hidden = mode === 'hidden';
  divider.hidden = mode !== 'docked';
  byId('show-track').hidden = mode !== 'hidden';
  byId('float-track').hidden = mode === 'expanded';
  byId('hide-track').hidden = mode === 'expanded';
  byId('float-track').textContent = mode === 'floating' ? 'Acobla' : 'Desacobla';
  byId('expand-track').textContent = mode === 'expanded' ? 'Redueix' : 'Amplia';
}

function resizeTrack(value) {
  const max = Math.min(680, Math.max(320, workspace.clientWidth - 360));
  trackWidth = Math.max(320, Math.min(max, value));
  workspace.style.setProperty('--track-width', `${trackWidth}px`);
  divider.setAttribute('aria-valuemax', max);
  divider.setAttribute('aria-valuenow', Math.round(trackWidth));
}

function handleDrag(element, onStart, onMove) {
  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest('button, select, input, label')) return;
    const position = onStart();
    if (!position) return;
    element.setPointerCapture(event.pointerId);
    const move = (next) => onMove(position, next.clientX - event.clientX, next.clientY - event.clientY);
    element.addEventListener('pointermove', move);
    element.addEventListener('lostpointercapture', () => element.removeEventListener('pointermove', move), { once: true });
  });
}

const editor = document.querySelector('.program');
let dropTarget;

const zoomKey = 'thosrobot.blockZoom';
let blockZoom = 100;
try {
  const saved = Number(localStorage.getItem(zoomKey));
  if (saved >= 60 && saved <= 160 && saved % 10 === 0) blockZoom = saved;
} catch {}

function renderBlockZoom() {
  blocks.style.zoom = String(blockZoom / 100);
  byId('zoom-out').disabled = blockZoom <= 60;
  byId('zoom-in').disabled = blockZoom >= 160;
  const resetZoom = byId('zoom-reset');
  resetZoom.textContent = blockZoom + '%';
  resetZoom.setAttribute('aria-label', 'Zoom dels blocs al ' + blockZoom + '%. Torna al 100%');
}

for (const [id, delta] of [['zoom-out', -10], ['zoom-reset', 0], ['zoom-in', 10]]) {
  byId(id).addEventListener('click', () => {
    blockZoom = delta ? Math.max(60, Math.min(160, blockZoom + delta)) : 100;
    clearDropTarget();
    renderBlockZoom();
    try { localStorage.setItem(zoomKey, String(blockZoom)); } catch {}
  });
}
renderBlockZoom();

function clearDropTarget() {
  dropTarget?.classList.remove('drop-before', 'drop-after');
  dropTarget = undefined;
  dropGuide.hidden = true;
}

function dropLocation(event) {
  const row = event.target.closest('.block, .start-block');
  if (row === startBlock) return { position: 0, parent: [], anchor: row, after: true };
  const body = event.target.closest('.repeat-body');
  if (body && (!row || row.contains(body))) {
    const parent = body.dataset.parent.split('.').map(Number);
    return { position: sequenceAt(parent).length, parent, anchor: body, after: true };
  }
  if (!row) return { position: program.length, parent: [], anchor: blocks.lastElementChild, after: true };
  const path = row.dataset.position.split('.').map(Number);
  const position = path.pop();
  const bounds = row.getBoundingClientRect();
  const after = event.clientX >= bounds.left + bounds.width / 2;
  return { position: position + Number(after), parent: path, anchor: row, after };
}

function showDropTarget(location) {
  const { anchor, after } = location;
  if (dropTarget !== anchor) clearDropTarget();
  dropTarget = anchor;
  anchor.classList.toggle('drop-before', !after);
  anchor.classList.toggle('drop-after', after);
  const bounds = anchor.getBoundingClientRect();
  dropGuide.style.left = `${after ? bounds.right + 7 : bounds.left + 5}px`;
  dropGuide.style.top = `${bounds.top - 4}px`;
  dropGuide.style.height = `${bounds.height + 8}px`;
  dropGuide.hidden = false;
}

editor.addEventListener('dragover', (event) => {
  if (playing || !event.dataTransfer.types.some((type) => type === dragType || type === moveType)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = event.dataTransfer.types.includes(moveType) ? 'move' : 'copy';
  showDropTarget(dropLocation(event));
});
editor.addEventListener('dragleave', (event) => {
  if (!editor.contains(event.relatedTarget)) clearDropTarget();
});
document.addEventListener('dragend', clearDropTarget);
editor.addEventListener('scroll', clearDropTarget);
editor.addEventListener('drop', (event) => {
  clearDropTarget();
  if (playing) return;
  const type = event.dataTransfer.getData(dragType);
  const source = event.dataTransfer.getData(moveType);
  if (!type && source === '') return;
  event.preventDefault();
  const { position, parent } = dropLocation(event);
  if (type) {
    addBlock(type, position, parent);
    return;
  }
  const sourcePath = source.split('.').map(Number);
  if (sourcePath.some((value) => !Number.isInteger(value) || value < 0)) return;
  if (parent.slice(0, sourcePath.length).join('.') === sourcePath.join('.')) return;
  const index = sourcePath.pop();
  let sourceSequence;
  let targetSequence;
  try {
    sourceSequence = sequenceAt(sourcePath);
    targetSequence = sequenceAt(parent);
  } catch { return; }
  if (!sourceSequence?.[index] || !targetSequence) return;
  const destination = sourceSequence === targetSequence && position > index ? position - 1 : position;
  if (sourceSequence === targetSequence && index === destination) return;
  const [block] = sourceSequence.splice(index, 1);
  targetSequence.splice(destination, 0, block);
  editProgram();

});

buildCatalog();
byId('guide-open').addEventListener('click', () => byId('mission-help').showModal());
missionPicker.addEventListener('click', () => {
  catalogBoardId = model.boardFor(map).id;
  showCatalogMissions();
  missionCatalog.showModal();
  byId('catalog-boards').querySelector('[aria-pressed="true"]')?.focus();
});
byId('close-catalog').addEventListener('click', () => missionCatalog.close());
missionCatalog.addEventListener('close', () => missionPicker.focus());
byId('save-project').addEventListener('click', () => {
  try {
    if (book && !persistProject()) return;
    const data = book ? notebooks.read(book) : window.robotProject.snapshot(program, mission, map);
    if (!book) window.robotProject.read(data, model);
    const file = new Blob([JSON.stringify(data, null, book ? 0 : 2)], { type: 'application/json' });
    if (book && file.size > 16 * 1024 * 1024) throw new Error('Quadern massa gran');
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = book ? owner().replace(/[^\p{L}\p{N}-]+/gu,'_') + '.thosrobot' : 'thosrobot-projecte.thosrobot';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showProjectStatus(book ? 'Còpia del quadern descarregada.' : 'Còpia del projecte descarregada.');
  } catch {
    showProjectStatus('No s’ha pogut descarregar el projecte.', true);
  }
});
byId('load-project').addEventListener('click', () => projectFile.click());
projectFile.addEventListener('change', async () => {
  const file = projectFile.files?.[0];
  if (!file) return;
  try {
    if (file.size > 16 * 1024 * 1024) throw new Error('El fitxer supera els 16 MiB.');
    const data = JSON.parse(await file.text());
    if (data?.format === notebooks.format) {
      const next = notebooks.read(data);
      if (book && !confirm('Vols substituir el quadern actiu? Desa primer els canvis que vulguis conservar.')) return;
      setBook(next);
      showProjectStatus('Quadern carregat · ' + owner());
      return;
    }
    if (file.size > 256 * 1024) throw new Error('El fitxer és massa gran per a un projecte de THOSROBOT.');
    const restored = window.robotProject.read(data, model);
    if (book) {
      if (!confirm('Vols importar aquest programa al quadern? Substituirà els blocs de la missió corresponent.')) return;
    }
    program = restored.program;
    selectedScene = restored.missionId ?? `free:${restored.mapId}`;
    resetHistory();
    renderProgram();
    changeScene();
    canAutosave = true;
    persistProject();
    showProjectStatus('Projecte carregat.');
  } catch (error) {
    showProjectStatus(error instanceof SyntaxError ? 'El fitxer no conté un projecte JSON vàlid.' : error.message, true);
  } finally {
    projectFile.value = '';
  }
});
byId('clear-program').addEventListener('click', () => {
  if (!program.length) { reset(); return; }
  if (!confirm('Vols esborrar tots els blocs del programa i començar de zero?')) return;
  program = [];
  editProgram();
});
runButton.addEventListener('click', () => start(false));
stepButton.addEventListener('click', () => start(true));
stopButton.addEventListener('click', () => { halt(); status('Execució aturada.'); });
byId('reset').addEventListener('click', reset);
byId('trail').addEventListener('change', draw);
byId('show-track').addEventListener('click', () => { setTrackMode('docked'); byId('hide-track').focus(); });
byId('hide-track').addEventListener('click', () => { setTrackMode('hidden'); byId('show-track').focus(); });
byId('float-track').addEventListener('click', () => {
  if (track.dataset.mode === 'floating') {
    for (const name of ['left', 'top', 'width', 'height']) track.style.removeProperty(name);
    setTrackMode('docked');
  } else {
    const bounds = track.getBoundingClientRect();
    setTrackMode('floating');
    track.style.left = `${Math.max(0, Math.min(bounds.left, innerWidth - track.offsetWidth - 10))}px`;
    track.style.top = `${Math.max(0, Math.min(bounds.top, innerHeight - track.offsetHeight - 10))}px`;
  }
});
byId('expand-track').addEventListener('click', () => {
  if (track.dataset.mode === 'expanded') setTrackMode(expandedFrom);
  else { expandedFrom = track.dataset.mode; setTrackMode('expanded'); }
});
document.addEventListener('keydown', (event) => {
  if (byId('report').open) return;
  if (event.key === 'Escape' && activeFamily) {
    closePalette(true);
    return;
  }
  if (event.key === 'Escape' && track.dataset.mode === 'expanded') setTrackMode(expandedFrom);
  if (playing || event.defaultPrevented || event.altKey || results.open || byId('mission-help').open || missionCatalog.open || bookDialog.open || edisonDialog.open ||
      event.target.isContentEditable || event.target.closest('input, textarea, select')) return;
  if (event.ctrlKey || event.metaKey) {
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    event.preventDefault();
    restoreRevision(key === 'y' || event.shiftKey ? 1 : -1);
  } else if (event.key === 'Delete' && event.target.matches('#blocks .block')) {
    event.preventDefault();
    if (event.repeat) return;
    const path = event.target.dataset.position.split('.').map(Number);
    const index = path.pop();
    sequenceAt(path).splice(index, 1);
    editProgram();
  }
});
window.addEventListener('resize', () => {
  if (trackWidth) resizeTrack(trackWidth);
  if (track.dataset.mode === 'floating') {
    track.style.left = `${Math.max(0, Math.min(track.offsetLeft, innerWidth - 100))}px`;
    track.style.top = `${Math.max(0, Math.min(track.offsetTop, innerHeight - 42))}px`;
  }
});
divider.addEventListener('keydown', (event) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  resizeTrack(track.offsetWidth + (event.key === 'ArrowLeft' ? 16 : -16));
});
handleDrag(divider, () => ({ width: track.offsetWidth }), (position, dx) => resizeTrack(position.width - dx));
handleDrag(byId('track-header'), () => track.dataset.mode === 'floating' && { left: track.offsetLeft, top: track.offsetTop }, (position, dx, dy) => {
  track.style.left = `${Math.max(0, Math.min(position.left + dx, innerWidth - 100))}px`;
  track.style.top = `${Math.max(0, Math.min(position.top + dy, innerHeight - 42))}px`;
});

const edisonDialog = byId('edison-dialog');
const edisonStatus = byId('edison-status');
const sendLed = byId('send-led');
const sendProgram = byId('send-program');
const closeEdison = byId('close-edison');
const turnSpeedField = byId('turn-speed-field');
const turnSpeed = byId('turn-speed');
let edisonCode;

function prepareEdisonCode() {
  edisonCode = undefined;
  turnSpeedField.hidden = !navigator.usb || !execution.some(({block}) => ['left', 'right', 'pivot'].includes(block.type));
  sendLed.disabled = !navigator.usb;
  sendProgram.disabled = true;
  if (!navigator.usb) {
    edisonStatus.textContent = 'Obre THOSROBOT en Chrome o Edge per connectar l’Edison per USB.';
    return;
  }
  try {
    edisonCode = window.thosEdison.programSource(program, commands, turnSpeed.value);
    edisonStatus.textContent = execution.some(({ block }) => ['untilLine', 'followLine', 'followUntilObstacle','waitBlack','waitWhite'].includes(block.type) ||
      (block.type === 'ifElse' && ['black','white'].includes(block.option)))
      ? 'Programa a punt. Per detectar la línia, inicia el robot sobre una superfície blanca.'
      : 'Programa a punt per enviar.';
    if (execution.some(({block}) => ['waitClap','waitDoubleClap'].includes(block.type))) {
      edisonStatus.textContent += ' Atura els motors abans d’esperar picades per evitar falses deteccions.';
    }
    if (execution.some(({block}) => (commands[block.type].loop && block.type !== 'repeat') || model.duration(block) === Infinity)) {
      edisonStatus.textContent += ' Pot continuar indefinidament. Prem el botó quadrat de l’Edison per aturar-lo.';
    }
    sendProgram.disabled = false;
  } catch (error) {
    edisonStatus.textContent = error.message;
  }
}

byId('show-edison').addEventListener('click', () => {
  edisonDialog.showModal();
  prepareEdisonCode();
});
turnSpeed.addEventListener('change', prepareEdisonCode);
closeEdison.addEventListener('click', () => edisonDialog.close());
edisonDialog.addEventListener('cancel', (event) => {
  if (closeEdison.disabled) event.preventDefault();
});
async function sendToEdison(source, successMessage) {
  sendLed.disabled = sendProgram.disabled = closeEdison.disabled = turnSpeed.disabled = true;
  try {
    await window.thosEdison.sendEdison(navigator.usb, source, (message) => { edisonStatus.textContent = message; });
    edisonStatus.textContent = successMessage;
  } catch (error) {
    edisonStatus.textContent = error.name === 'NotFoundError'
      ? 'No s’ha seleccionat cap Edison V3.'
      : `No s’ha pogut enviar el programa. ${error.message}`;
  } finally {
    sendLed.disabled = closeEdison.disabled = turnSpeed.disabled = false;
    sendProgram.disabled = !edisonCode;
  }
}

sendLed.addEventListener('click', () => {
  sendToEdison(window.thosEdison.ledProgram, 'Prova desada. Desconnecta l’USB i prem el botó triangular de l’Edison. El LED esquerre s’ha d’encendre durant dos segons.');
});
sendProgram.addEventListener('click', () => {
  sendToEdison(edisonCode, 'Programa desat. Desconnecta l’USB, posa el robot a la pista i prem el botó triangular per executar-lo.');
});

byId('camera-view').addEventListener('click', () => {
  const control = byId('camera-view');
  const active = control.getAttribute('aria-pressed') !== 'true';
  control.setAttribute('aria-pressed', String(active));
  control.title = active ? 'Torna a la vista superior 2D' : 'Activa la càmera darrere del robot';
  draw();
});
reducedMotion.addEventListener('change',()=>{if(['coral','rover','disk','tipping','slapshot'].includes(map.id))draw();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden && ['coral','rover','disk','tipping','slapshot'].includes(map.id))draw();});
new ResizeObserver(() => { if (pose) draw(); }).observe(byId('canvas'));
buildFamilies();
restoreProject();
resetHistory();
renderProgram();
changeScene();
try {
  const saved = window.sessionStorage?.getItem(bookKey);
  if (saved) {
    setBook(notebooks.read(JSON.parse(saved)));
    showProjectStatus('Quadern recuperat · ' + owner());
  }
} catch { showProjectStatus('No s’ha pogut recuperar el quadern temporal. Obre la còpia desada.', true); }
