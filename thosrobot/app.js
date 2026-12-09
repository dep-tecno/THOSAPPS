const { maps, missions, families, commands, width, height, goalRadius } = window.robotModel;
const model = window.robotModel;
const byId = (id) => document.getElementById(id);
const workspace = byId('workspace');
const track = byId('track');
const divider = byId('divider');
const blocks = byId('blocks');
const startBlock = byId('start-block');
const missionSelect = byId('mission');
const mapSelect = byId('map');
const context = byId('canvas').getContext('2d');
const stopButton = byId('stop');
const runButton = byId('run');
const stepButton = byId('step');
const dropGuide = byId('drop-guide');
const dragType = 'application/x-thosrobot-block';
const moveType = 'application/x-thosrobot-position';

let family = 'motion';
let program = [];
let mission = missions[0];
let map = maps[0];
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

function button(label, listener, className = '') {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.className = className;
  element.addEventListener('click', listener);
  return element;
}

function addBlock(type, position = program.length) {
  if (playing || !Object.hasOwn(commands, type)) return;
  program.splice(position, 0, { type, value: commands[type].value });
  editProgram(position);
}

function pictogram(command) {
  const icon = document.createElement('span');
  icon.className = 'pictogram';
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function showPalette() {
  const navigation = byId('families');
  navigation.replaceChildren();
  for (const item of families) {
    const tab = button(item.label, () => {
      family = item.id;
      showPalette();
      navigation.querySelector('[aria-pressed="true"]').focus();
    }, `family-button ${item.id}`);
    const icon = document.createElement('span');
    icon.textContent = item.icon;
    icon.setAttribute('aria-hidden', 'true');
    tab.prepend(icon);
    tab.setAttribute('aria-pressed', String(family === item.id));
    navigation.append(tab);
  }
  const palette = byId('palette');
  palette.replaceChildren();
  for (const [type, command] of Object.entries(commands)) {
    if (command.family !== family) continue;
    const block = button('', () => addBlock(type), `palette-block ${family} ${type}`);
    block.title = command.label;
    block.setAttribute('aria-label', command.label);
    block.append(pictogram(command));
    block.draggable = true;
    block.addEventListener('dragstart', (event) => {
      event.dataTransfer.setData(dragType, type);
      event.dataTransfer.effectAllowed = 'copy';
    });
    palette.append(block);
  }
  updateControls();
}

function renderProgram() {
  blocks.replaceChildren(startBlock);
  program.forEach((block, index) => {
    const command = commands[block.type];
    const row = document.createElement('li');
    row.className = `block ${command.family} ${block.type}`;
    row.dataset.position = index;
    row.title = command.label;
    row.setAttribute('aria-label', command.label);
    row.append(pictogram(command));
    row.addEventListener('dragstart', (event) => {
      if (playing) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.setData(moveType, String(index));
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
        reset();
      });
      parameter.append(input, command.unit);
      row.append(parameter);
    }
    const actions = document.createElement('span');
    actions.className = 'block-actions';
    for (const [label, offset, description] of [['←', -1, 'Mou enrere'], ['→', 1, 'Mou endavant'], ['×', 0, 'Elimina']]) {
      const action = button(label, () => {
        if (offset) [program[index], program[index + offset]] = [program[index + offset], program[index]];
        else program.splice(index, 1);
        editProgram();
        const newPosition = Math.min(index + offset, program.length - 1);
        const newRow = blocks.querySelector(`[data-position="${newPosition}"]`);
        (newRow?.querySelector('button:not(:disabled)') ?? byId('example')).focus();
      });
      action.setAttribute('aria-label', `${description} el bloc ${index + 1}`);
      action.disabled = !!offset && !program[index + offset];
      if (action.disabled) action.dataset.boundary = '';
      actions.append(action);
    }
    row.append(actions);
    blocks.append(row);
  });
  byId('empty').hidden = program.length > 0;
}

function editProgram(connectedPosition) {
  renderProgram();
  reset();
  if (Number.isInteger(connectedPosition)) blocks.querySelector(`[data-position="${connectedPosition}"]`)?.classList.add('just-connected');
}

function updateControls() {
  stopButton.disabled = !playing;
  runButton.disabled = stepButton.disabled = playing || !program.length;
  byId('example').disabled = playing;
  for (const control of blocks.querySelectorAll('input, button:not([data-boundary])')) control.disabled = playing;
  for (const block of blocks.querySelectorAll('.block')) block.draggable = !playing;
  for (const control of byId('palette').querySelectorAll('button')) control.disabled = playing;
}

function highlight(index) {
  for (const row of blocks.querySelectorAll('.block')) row.classList.toggle('active', Number(row.dataset.position) === index);
}

function reset() {
  halt();
  cursor = 0;
  elapsed = 0;
  pose = model.initialPose(map);
  trail = [{ x: pose.x, y: pose.y }];
  highlight(-1);
  status(program.length ? 'A punt per executar.' : 'Afegeix un bloc per començar.');
  draw();
}

function halt() {
  cancelAnimationFrame(frame);
  playing = false;
  updateControls();
}

function status(message) {
  byId('status').textContent = message;
}

function sound() {
  if (!audio || audio.state !== 'running') return;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  gain.gain.value = 0.045;
  tone.frequency.value = 660;
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.17);
}

function start(singleStep) {
  if (!program.length || playing) return;
  if (cursor >= program.length) reset();
  if (program.some((block) => block.type === 'beep') && window.AudioContext) {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  }
  playing = true;
  previousTime = undefined;
  stepOnly = singleStep;
  updateControls();
  highlight(cursor);
  status(`Bloc ${cursor + 1} de ${program.length} · ${commands[program[cursor].type].label}`);
  frame = requestAnimationFrame(tick);
}

function tick(time) {
  const block = program[cursor];
  const duration = model.duration(block);
  const dt = Math.min((time - (previousTime ?? time)) / 1000, 0.05, duration - elapsed);
  previousTime = time;
  if (elapsed === 0 && dt > 0 && block.type === 'beep') sound();
  const result = model.advance(pose, block, dt, map);
  pose = result.pose;
  const last = trail[trail.length - 1];
  if (Math.hypot(last.x - pose.x, last.y - pose.y) >= 1.5) trail.push({ x: pose.x, y: pose.y });
  elapsed += dt;
  draw();
  if (result.finished || elapsed >= duration - 0.00001) {
    if (block.type === 'untilLine' && !result.finished) {
      cursor = program.length;
      halt();
      status('El robot s’ha aturat perquè no ha detectat la línia en 6 segons.');
      return;
    }
    elapsed = 0;
    cursor += 1;
    if (cursor >= program.length) {
      halt();
      status(model.succeeds(pose, mission, map) ? 'Missió assolida.' : 'Programa acabat.');
      return;
    }
    if (stepOnly) {
      halt();
      status(`Pas completat. Següent bloc · ${commands[program[cursor].type].label}`);
      return;
    }
    highlight(cursor);
    status(`Bloc ${cursor + 1} de ${program.length} · ${commands[program[cursor].type].label}`);
  }
  frame = requestAnimationFrame(tick);
}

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

function draw() {
  const canvas = byId('canvas');
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (byId('camera-view').getAttribute('aria-pressed') === 'true') {
    window.drawChase(context, bounds.width, bounds.height, { pose, map, mission, trail, showTrail: byId('trail').checked });
    return;
  }
  context.fillStyle = '#d4dfd0';
  context.fillRect(0, 0, bounds.width, bounds.height);
  const scale = Math.min(bounds.width / width, bounds.height / height);
  context.translate((bounds.width - width * scale) / 2, (bounds.height - height * scale) / 2);
  context.scale(scale, scale);
  context.fillStyle = '#eff5e9';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#d6e5d7';
  context.lineWidth = 1;
  context.beginPath();
  for (let x = 20; x < width; x += 20) { context.moveTo(x, 0); context.lineTo(x, height); }
  for (let y = 20; y < height; y += 20) { context.moveTo(0, y); context.lineTo(width, y); }
  context.stroke();
  context.strokeStyle = '#8ea798';
  context.strokeRect(1, 1, width - 2, height - 2);
  if (map.lineX !== null) {
    context.fillStyle = '#23352e';
    context.fillRect(map.lineX - 8, 0, 16, height);
  }
  marker(map.start[0], map.start[1], 'Sortida', '#cde4d2', 23);
  if (mission?.id === 'turn') marker(...mission.goal, 'Meta', '#c4e77e', goalRadius);
  if (byId('trail').checked && trail.length > 1) {
    context.beginPath();
    context.moveTo(trail[0].x, trail[0].y);
    for (const point of trail.slice(1)) context.lineTo(point.x, point.y);
    context.lineTo(pose.x, pose.y);
    context.strokeStyle = '#127e69';
    context.lineWidth = 4;
    context.stroke();
  }
  context.save();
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
  context.beginPath();
  context.arc(-7, 0, 4, 0, Math.PI * 2);
  context.fillStyle = pose.led ? '#fffaa0' : '#aa552b';
  context.fill();
  context.restore();
}

function changeScene() {
  mission = missions.find((item) => item.id === missionSelect.value);
  if (mission) mapSelect.value = mission.map;
  map = maps.find((item) => item.id === mapSelect.value);
  mapSelect.disabled = !!mission;
  byId('objective').textContent = mission?.objective ?? 'Tria una pista per provar el programa.';
  reset();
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
    if (event.button !== 0 || event.target.closest('button')) return;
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

function clearDropTarget() {
  dropTarget?.classList.remove('drop-before', 'drop-after');
  dropTarget = undefined;
  dropGuide.hidden = true;
}

function dropLocation(event) {
  const row = event.target.closest('.block, .start-block');
  if (row === startBlock) return { position: 0, anchor: row, after: true };
  if (!row) return { position: program.length, anchor: blocks.lastElementChild, after: true };
  const bounds = row.getBoundingClientRect();
  const after = event.clientX >= bounds.left + bounds.width / 2;
  return { position: Number(row.dataset.position) + Number(after), anchor: row, after };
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
  const { position } = dropLocation(event);
  if (type) {
    addBlock(type, position);
    return;
  }
  const index = Number(source);
  if (!Number.isInteger(index) || !program[index]) return;
  const destination = position > index ? position - 1 : position;
  if (index === destination) return;
  const [block] = program.splice(index, 1);
  program.splice(destination, 0, block);
  editProgram(destination);
});

for (const item of [...missions, { id: 'free', label: 'Mode lliure' }]) missionSelect.add(new Option(item.label, item.id));
for (const item of maps) mapSelect.add(new Option(item.label, item.id));
missionSelect.addEventListener('change', changeScene);
mapSelect.addEventListener('change', changeScene);
byId('example').addEventListener('click', () => { program = model.example(mission); editProgram(); });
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
  if (event.key === 'Escape' && track.dataset.mode === 'expanded') setTrackMode(expandedFrom);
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
  turnSpeedField.hidden = !navigator.usb || !program.some(({type}) => type === 'left' || type === 'right');
  sendLed.disabled = !navigator.usb;
  sendProgram.disabled = true;
  if (!navigator.usb) {
    edisonStatus.textContent = 'Obre THOSROBOT en Chrome o Edge per connectar l’Edison per USB.';
    return;
  }
  try {
    edisonCode = window.thosEdison.programSource(program, commands, turnSpeed.value);
    edisonStatus.textContent = 'Programa a punt per enviar.';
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
new ResizeObserver(() => { if (pose) draw(); }).observe(byId('canvas'));
showPalette();
renderProgram();
changeScene();
