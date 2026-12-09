(() => {
  const maps = [
    { id: 'open', label: 'Pista oberta', start: [126, 330, 0], lineX: null, lineY: null },
    { id: 'line', label: 'Circuit amb línia', start: [126, 255, 0], lineX: 410, lineY: null },
    { id: 'follow', label: 'Pista per seguir la línia', start: [126, 255, 0], lineX: null, lineY: 240 },
    { id: 'obstacle', label: 'Pista amb obstacle', start: [126, 255, 0], lineX: null, lineY: null, obstacle: { x: 420, y: 255, width: 28, height: 90 } },
  ];
  const missions = [
    {
      id: 'turn', label: 'Arriba a la meta amb un gir', map: 'open',
      goal: [350, 163], objective: 'Surt de la marca inicial i atura’t dins de la meta.',
    },
    {
      id: 'line', label: 'Atura’t a la línia', map: 'line',
      goal: [410, 255], objective: 'Fes avançar el robot i atura’l quan detecti la línia negra.',
    },
    {
      id: 'follow', label: 'Segueix la línia', map: 'follow',
      goal: [500, 247], objective: 'Comença amb el sensor sobre blanc i segueix la vora de la línia fins a la meta.',
    },
    {
      id: 'obstacle', label: 'Atura’t davant l’obstacle', map: 'obstacle',
      goal: [420, 255], objective: 'Fes avançar el robot i atura’l quan detecti l’obstacle.',
    },
  ];
  const families = [
    { id: 'motion', label: 'Moviment', icon: '↗' },
    { id: 'control', label: 'Control', icon: '◷' },
    { id: 'sensor', label: 'Sensors', icon: '◎' },
    { id: 'light', label: 'Llums', icon: '☼' },
    { id: 'sound', label: 'So', icon: '♪' },
  ];
  const commands = {
    forward: { family: 'motion', label: 'Avança', icon: '↑', unit: 's', value: 2, min: 0.1, max: 10, step: 0.1 },
    backward: { family: 'motion', label: 'Recula', icon: '↓', unit: 's', value: 1, min: 0.1, max: 10, step: 0.1 },
    left: { family: 'motion', label: 'Gira a l’esquerra', icon: '↶', unit: '°', value: 90, min: 1, max: 360, step: 1 },
    right: { family: 'motion', label: 'Gira a la dreta', icon: '↷', unit: '°', value: 90, min: 1, max: 360, step: 1 },
    wait: { family: 'control', label: 'Espera', icon: '◷', unit: 's', value: 1, min: 0.1, max: 10, step: 0.1 },
    repeat: { family: 'control', label: 'Repeteix', icon: '↻', unit: '×', value: 4, min: 1, max: 20, step: 1 },
    untilLine: { family: 'sensor', label: 'Avança fins a la línia', icon: '⇥' },
    followLine: { family: 'sensor', label: 'Segueix la línia', icon: '〰', unit: 's', value: 4, min: 0.5, max: 10, step: 0.1 },
    untilObstacle: { family: 'sensor', label: 'Avança fins a un obstacle', icon: '▣' },
    ledOn: { family: 'light', label: 'Encén el LED', icon: '☀' },
    ledOff: { family: 'light', label: 'Apaga el LED', icon: '☼' },
    beep: { family: 'sound', label: 'Fes un bip', icon: '♪' },
  };
  const speed = 112;
  const sensorOffset = 16;
  const width = 640;
  const height = 440;
  const goalRadius = 27;

  function executionEntries(program) {
    const entries = [];
    let visited = 0;
    function visit(sequence, prefix, repetitions) {
      if (++visited > 10000) throw new Error('Aquest programa té massa repeticions imbricades.');
      sequence.forEach((block, index) => {
        const path = [...prefix, index];
        if (block.type === 'repeat') {
          if (!Number.isInteger(block.value) || block.value < 1 || block.value > 20) throw new Error('El nombre de repeticions ha de ser entre 1 i 20.');
          for (let count = 1; count <= block.value; count++) {
            visit(block.children ?? [], path, [...repetitions, { path: path.join('.'), count, total: block.value }]);
          }
        } else {
          if (entries.length >= 10000) throw new Error('Aquest programa té massa passos. Redueix les repeticions.');
          entries.push({ block, path: path.join('.'), repetitions });
        }
      });
    }
    visit(program, [], []);
    return entries;
  }

  function initialPose(map) {
    const [x, y, angle] = map.start;
    return { x, y, angle, led: false, rightLed: false, leftWheel: 0, rightWheel: 0 };
  }

  function detectsLine(pose, map) {
    const x = pose.x + sensorOffset * Math.cos(pose.angle);
    const y = pose.y + sensorOffset * Math.sin(pose.angle);
    return (map.lineX !== null && Math.abs(x - map.lineX) <= 8) ||
      (map.lineY !== null && Math.abs(y - map.lineY) <= 8);
  }

  function detectsObstacle(pose, map) {
    const obstacle = map.obstacle;
    if (!obstacle) return false;
    const left = obstacle.x - obstacle.width / 2;
    const right = obstacle.x + obstacle.width / 2;
    const top = obstacle.y - obstacle.height / 2;
    const bottom = obstacle.y + obstacle.height / 2;
    for (let distance = sensorOffset; distance <= sensorOffset + 48; distance += 4) {
      const x = pose.x + distance * Math.cos(pose.angle);
      const y = pose.y + distance * Math.sin(pose.angle);
      if (x >= left && x <= right && y >= top && y <= bottom) return true;
    }
    return false;
  }

  function duration(block) {
    switch (block.type) {
      case 'forward':
      case 'backward':
      case 'wait': return block.value;
      case 'left':
      case 'right': return block.value / 140;
      case 'untilLine': return 6;
      case 'untilObstacle': return 6;
      case 'followLine': return block.value;
      default: return 0.24;
    }
  }

  function advance(pose, block, dt, map) {
    let { x, y, angle, led } = pose;
    let rightLed = pose.rightLed ?? false;
    if (block.type === 'left' || block.type === 'right') {
      angle += (block.type === 'left' ? -1 : 1) * dt * 140 * Math.PI / 180;
    }
    if (block.type === 'followLine') {
      angle += (detectsLine(pose, map) ? 1 : -1) * dt * 0.75;
    }
    if (['forward', 'backward', 'untilLine', 'untilObstacle', 'followLine'].includes(block.type)) {
      const distance = dt * (block.type === 'followLine' ? 95 : speed) * (block.type === 'backward' ? -1 : 1);
      x = Math.max(19, Math.min(width - 19, x + Math.cos(angle) * distance));
      y = Math.max(19, Math.min(height - 19, y + Math.sin(angle) * distance));
    }
    if (block.type === 'ledOn' || block.type === 'ledOff') {
      const target = block.target ?? 'left';
      if (target === 'left' || target === 'both') led = block.type === 'ledOn';
      if (target === 'right' || target === 'both') rightLed = block.type === 'ledOn';
    }
    const distance = (x - pose.x) * Math.cos(pose.angle) + (y - pose.y) * Math.sin(pose.angle);
    const rotation = angle - pose.angle;
    const leftWheel = (pose.leftWheel ?? 0) + (distance + rotation * 20) / 10;
    const rightWheel = (pose.rightWheel ?? 0) + (distance - rotation * 20) / 10;
    const next = { x, y, angle, led, rightLed, leftWheel, rightWheel };
    return { pose: next, finished: (block.type === 'untilLine' && detectsLine(next, map)) ||
      (block.type === 'untilObstacle' && detectsObstacle(next, map)) };
  }

  function succeeds(pose, mission, map) {
    if (!mission) return false;
    if (mission.id === 'line') return detectsLine(pose, map);
    if (mission.id === 'obstacle') return detectsObstacle(pose, map);
    return Math.hypot(pose.x - mission.goal[0], pose.y - mission.goal[1]) <= goalRadius;
  }

  function example(mission) {
    if (mission?.id === 'line') return [{ type: 'untilLine' }, { type: 'ledOn' }];
    if (mission?.id === 'follow') return [{ type: 'followLine', value: 4 }, { type: 'beep' }];
    if (mission?.id === 'obstacle') return [{ type: 'untilObstacle' }, { type: 'beep' }];
    return [{ type: 'forward', value: 2 }, { type: 'left', value: 90 }, { type: 'forward', value: 1.5 }];
  }

  const model = { maps, missions, families, commands, width, height, goalRadius, executionEntries, initialPose, detectsLine, detectsObstacle, duration, advance, succeeds, example };
  if (typeof module !== 'undefined') module.exports = model;
  else window.robotModel = model;
})();
