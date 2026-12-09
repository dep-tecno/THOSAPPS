(() => {
  const maps = [
    { id: 'open', label: 'Pista oberta', start: [126, 330, 0], lineX: null },
    { id: 'line', label: 'Circuit amb línia', start: [126, 255, 0], lineX: 410 },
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
    untilLine: { family: 'sensor', label: 'Avança fins a la línia', icon: '⇥' },
    ledOn: { family: 'light', label: 'Encén el LED', icon: '☀' },
    ledOff: { family: 'light', label: 'Apaga el LED', icon: '☼' },
    beep: { family: 'sound', label: 'Fes un bip', icon: '♪' },
  };
  const speed = 112;
  const sensorOffset = 16;
  const width = 640;
  const height = 440;
  const goalRadius = 27;

  function initialPose(map) {
    const [x, y, angle] = map.start;
    return { x, y, angle, led: false, leftWheel: 0, rightWheel: 0 };
  }

  function detectsLine(pose, map) {
    const x = pose.x + sensorOffset * Math.cos(pose.angle);
    return map.lineX !== null && Math.abs(x - map.lineX) <= 8;
  }

  function duration(block) {
    switch (block.type) {
      case 'forward':
      case 'backward':
      case 'wait': return block.value;
      case 'left':
      case 'right': return block.value / 140;
      case 'untilLine': return 6;
      default: return 0.24;
    }
  }

  function advance(pose, block, dt, map) {
    let { x, y, angle, led } = pose;
    if (block.type === 'left' || block.type === 'right') {
      angle += (block.type === 'left' ? -1 : 1) * dt * 140 * Math.PI / 180;
    }
    if (['forward', 'backward', 'untilLine'].includes(block.type)) {
      const distance = dt * speed * (block.type === 'backward' ? -1 : 1);
      x = Math.max(19, Math.min(width - 19, x + Math.cos(angle) * distance));
      y = Math.max(19, Math.min(height - 19, y + Math.sin(angle) * distance));
    }
    if (block.type === 'ledOn') led = true;
    if (block.type === 'ledOff') led = false;
    const distance = (x - pose.x) * Math.cos(pose.angle) + (y - pose.y) * Math.sin(pose.angle);
    const rotation = angle - pose.angle;
    const leftWheel = (pose.leftWheel ?? 0) + (distance + rotation * 20) / 10;
    const rightWheel = (pose.rightWheel ?? 0) + (distance - rotation * 20) / 10;
    const next = { x, y, angle, led, leftWheel, rightWheel };
    return { pose: next, finished: block.type === 'untilLine' && detectsLine(next, map) };
  }

  function succeeds(pose, mission, map) {
    if (!mission) return false;
    if (mission.id === 'line') return detectsLine(pose, map);
    return Math.hypot(pose.x - mission.goal[0], pose.y - mission.goal[1]) <= goalRadius;
  }

  function example(mission) {
    if (mission?.id === 'line') return [{ type: 'untilLine' }, { type: 'ledOn' }];
    return [{ type: 'forward', value: 2 }, { type: 'left', value: 90 }, { type: 'forward', value: 1.5 }];
  }

  const model = { maps, missions, families, commands, width, height, goalRadius, initialPose, detectsLine, duration, advance, succeeds, example };
  if (typeof module !== 'undefined') module.exports = model;
  else window.robotModel = model;
})();
