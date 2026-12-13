(() => {
  const compiler = 'https://api.edisonrobotics.net/ep/compile/ep_compile_usb_v3';
  const edisonV3 = { vendorId: 0x16d0, productId: 0x1207 };
  const packetPrefix = 0x58;
  const firmwareCommand = 0x10;
  const uploadCommand = 0x14;
  const eventCommands = [0x18, 0x19];
  const maxProgramBytes = 2048;
  const directions = { forward: 'FORWARD', backward: 'BACKWARD', left: 'SPIN_LEFT', right: 'SPIN_RIGHT' };
  const ledInstructions = { ledOn: 'Ed.LeftLed(Ed.ON)', ledOff: 'Ed.LeftLed(Ed.OFF)' };
  const turnSpeeds = { slow: 'SPEED_1', normal: 'SPEED_5' };
  const driveSpeeds = { slow: 'SPEED_1', medium: 'SPEED_5', fast: 'SPEED_10' };
  const continuous = { forward: 'FORWARD', backward: 'BACKWARD', left: 'FORWARD_LEFT', right: 'FORWARD_RIGHT' };
  const stop = 'Ed.Drive(Ed.STOP, Ed.SPEED_5, 0)';
  const setup = [
    'import Ed',
    'Ed.EdisonVersion = Ed.V3',
    'Ed.DistanceUnits = Ed.CM',
    'Ed.Tempo = Ed.TEMPO_MEDIUM',
  ];
  const ledProgram = [
    ...setup,
    ledInstructions.ledOn,
    waitInstruction(2),
    ledInstructions.ledOff,
    '',
  ].join('\n');

  function waitInstruction(seconds) {
    return `Ed.TimeWait(${Math.round(seconds * 1000)}, Ed.TIME_MILLISECONDS)`;
  }

  function programSource(program, commands, turnSpeed = 'slow') {
    if (!program.length) throw new Error('Afegeix un bloc al programa.');
    if (!Object.hasOwn(turnSpeeds, turnSpeed)) throw new Error('Tria una velocitat de gir vàlida.');
    const instructions = [];
    const contains = (sequence, type) => sequence.some(b => b.type === type ||
      (b.children && contains(b.children, type)) || (b.otherwise && contains(b.otherwise, type)));
    const variableSpeed = contains(program, 'setSpeed');
    const speed = variableSpeed ? 'driveSpeed' : 'Ed.SPEED_5';
    const lineSpeed = variableSpeed ? 'lineSpeed' : 'Ed.SPEED_3';
    if (variableSpeed) instructions.push('driveSpeed = Ed.SPEED_5', 'lineSpeed = Ed.SPEED_3');
    function body(sequence, depth, watching) {
      const start = instructions.length;
      emit(sequence, depth + 1, watching);
      if (start === instructions.length) instructions.push('pass');
      for (let i = start; i < instructions.length; i++) instructions[i] = '    ' + instructions[i];
    }
    function emit(sequence, depth = 0, watching = false) {
      for (const [index, block] of sequence.entries()) {
        const command = commands[block.type];
        if (command?.options && !Object.hasOwn(command.options, block.option)) throw new Error(`Revisa el bloc «${command.label}».`);
        if (block.type === 'distance') {
          if (!Number.isInteger(block.value) || block.value < command.min || block.value > command.max) {
            throw new Error('Revisa la distància en centímetres.');
          }
          instructions.push(`Ed.Drive(Ed.${directions[block.option]}, ${speed}, ${block.value})`);
          continue;
        }
        if (block.type === 'ifElse') {
          let condition;
          if (block.option === 'obstacle') {
            if (!watching) instructions.push('Ed.ObstacleDetectionBeam(Ed.ON)', 'Ed.ReadObstacleDetection()', waitInstruction(0.05));
            instructions.push('sensorValue = Ed.ReadObstacleDetection()');
            if (!watching) instructions.push('Ed.ObstacleDetectionBeam(Ed.OFF)');
            condition = 'sensorValue == Ed.OBSTACLE_AHEAD';
          } else if (block.option === 'black' || block.option === 'white') {
            instructions.push('Ed.LineTrackerLed(Ed.ON)', waitInstruction(0.02), 'sensorValue = Ed.ReadLineState()', 'Ed.LineTrackerLed(Ed.OFF)');
            condition = 'sensorValue == Ed.LINE_ON_' + (block.option === 'black' ? 'BLACK' : 'WHITE');
          } else {
            condition = 'Ed.ReadLeftLightLevel() ' + (block.option === 'lightLeft' ? '>' : '<') + ' Ed.ReadRightLightLevel()';
          }
          instructions.push(`if ${condition}:`);
          body(block.children, depth, watching);
          if (block.otherwise.length) {
            instructions.push('else:');
            body(block.otherwise, depth, watching);
          }
          continue;
        }
        const obstacleLoop = block.type === 'repeatUntilObstacle';
        const key = block.option === 'triangle' ? 'Ed.KEYPAD_TRIANGLE' : 'Ed.KEYPAD_ROUND';
        const needsBeam = obstacleLoop || ['untilObstacle','waitObstacle','followUntilObstacle'].includes(block.type);
        const ownBeam = needsBeam && !watching;
        if (ownBeam) instructions.push('Ed.ObstacleDetectionBeam(Ed.ON)', 'Ed.ReadObstacleDetection()');
        if (command?.loop) {
          if (block.type === 'repeat') {
            if (!Number.isInteger(block.value) || block.value < 1 || block.value > 20) throw new Error('El nombre de repeticions ha de ser entre 1 i 20.');
            instructions.push(`for repeat${depth} in range(${block.value}):`);
          } else if (block.type === 'repeatUntilButton') {
            instructions.push('Ed.ReadKeypad()', `while Ed.ReadKeypad() != ${key}:`);
          } else {
            instructions.push(obstacleLoop ? 'while Ed.ReadObstacleDetection() == Ed.OBSTACLE_NONE:' : 'while True:');
          }
          body(block.children ?? [], depth, watching || obstacleLoop);
          if (ownBeam) instructions.push('Ed.ObstacleDetectionBeam(Ed.OFF)');
          continue;
        }
        if (block.type === 'endProgram') {
          instructions.push(stop, 'Ed.Exit()');
          break;
        }
        if (block.type === 'waitButton') {
          instructions.push('Ed.ReadKeypad()', `while Ed.ReadKeypad() != ${key}:`, '    pass');
          continue;
        }
        if (block.type === 'waitClap' || block.type === 'waitDoubleClap') {
          const clap = ['Ed.ReadClapSensor()', 'while Ed.ReadClapSensor() == Ed.CLAP_NOT_DETECTED:', '    pass'];
          instructions.push(...clap);
          if (block.type === 'waitDoubleClap') instructions.push(waitInstruction(0.15), ...clap);
          continue;
        }
        if (block.type === 'waitBlack' || block.type === 'waitWhite') {
          const colour = block.type === 'waitBlack' ? 'BLACK' : 'WHITE';
          instructions.push('Ed.LineTrackerLed(Ed.ON)', `while Ed.ReadLineState() != Ed.LINE_ON_${colour}:`, '    pass', 'Ed.LineTrackerLed(Ed.OFF)');
          continue;
        }
        if (block.type === 'waitLight') {
          const comparison = block.option === 'left' ? '<=' : '>=';
          instructions.push(`while Ed.ReadLeftLightLevel() ${comparison} Ed.ReadRightLightLevel():`, '    pass');
          continue;
        }
        if (block.type === 'setSpeed') {
          instructions.push(`driveSpeed = Ed.${driveSpeeds[block.option]}`, 'lineSpeed = driveSpeed');
          continue;
        }
        if (block.type === 'drive') {
          instructions.push(`Ed.Drive(Ed.${continuous[block.option]}, ${speed}, Ed.DISTANCE_UNLIMITED)`);
          continue;
        }
        if (block.type === 'stopDrive') {
          instructions.push(stop);
          continue;
        }
        if (block.type === 'waitObstacle') {
          instructions.push('while Ed.ReadObstacleDetection() == Ed.OBSTACLE_NONE:', '    pass');
          if (ownBeam) instructions.push('Ed.ObstacleDetectionBeam(Ed.OFF)');
          continue;
        }
        if (Object.hasOwn(ledInstructions, block.type)) {
          const target = block.target ?? 'left';
          if (!['left', 'right', 'both'].includes(target)) throw new Error('Tria un LED vàlid.');
          const state = block.type === 'ledOn' ? 'ON' : 'OFF';
          if (target === 'left' || target === 'both') instructions.push(`Ed.LeftLed(Ed.${state})`);
          if (target === 'right' || target === 'both') instructions.push(`Ed.RightLed(Ed.${state})`);
          continue;
        }
        if (block.type === 'beep') {
          instructions.push('Ed.PlayBeep()', waitInstruction(0.24));
          continue;
        }
        if (block.type === 'untilLine' || block.type === 'untilObstacle') {
          const line = block.type === 'untilLine';
          if (line) instructions.push('Ed.LineTrackerLed(Ed.ON)');
          instructions.push(
            'Ed.StartCountDown(6000, Ed.TIME_MILLISECONDS)',
            `Ed.Drive(Ed.FORWARD, ${speed}, Ed.DISTANCE_UNLIMITED)`,
            'sensorFound = 0',
            'while Ed.ReadCountDown(Ed.TIME_MILLISECONDS) > 0 and sensorFound == 0:',
            `    if ${line ? 'Ed.ReadLineState() == Ed.LINE_ON_BLACK' : 'Ed.ReadObstacleDetection() == Ed.OBSTACLE_AHEAD'}:`,
            '        sensorFound = 1',
            stop,
            ...(line ? ['Ed.LineTrackerLed(Ed.OFF)'] : ownBeam ? ['Ed.ObstacleDetectionBeam(Ed.OFF)'] : []),
            'if sensorFound == 0:',
            '    Ed.Exit()',
          );
          continue;
        }
        if (block.type === 'followLine' || block.type === 'followUntilObstacle') {
          if (block.type === 'followLine' && (!Number.isFinite(block.value) || block.value < command.min || block.value > command.max)) {
            throw new Error(`El valor del bloc ${index + 1} (${command.label}) és fora del rang permès.`);
          }
          const milliseconds = Math.round(block.value * 1000);
          const followWhile = (unit) => instructions.push(
            unit ? `while Ed.ReadCountDown(Ed.${unit}) > 0:` : 'while Ed.ReadObstacleDetection() == Ed.OBSTACLE_NONE:',
            '    if Ed.ReadLineState() == Ed.LINE_ON_BLACK:',
            `        Ed.Drive(Ed.FORWARD_RIGHT, ${lineSpeed}, Ed.DISTANCE_UNLIMITED)`,
            '    else:',
            `        Ed.Drive(Ed.FORWARD_LEFT, ${lineSpeed}, Ed.DISTANCE_UNLIMITED)`,
          );
          instructions.push('Ed.LineTrackerLed(Ed.ON)');
          if (block.type === 'followUntilObstacle') {
            followWhile();
          } else if (milliseconds <= 10000) {
            instructions.push(`Ed.StartCountDown(${milliseconds}, Ed.TIME_MILLISECONDS)`);
            followWhile('TIME_MILLISECONDS');
          } else {
            const seconds = Math.floor(milliseconds / 1000);
            const remainder = milliseconds % 1000;
            instructions.push(`Ed.StartCountDown(${seconds}, Ed.TIME_SECONDS)`);
            followWhile('TIME_SECONDS');
            // Read the final second in milliseconds; seconds are returned as whole numbers.
            followWhile('TIME_MILLISECONDS');
            if (remainder) {
              instructions.push(`Ed.StartCountDown(${remainder}, Ed.TIME_MILLISECONDS)`);
              followWhile('TIME_MILLISECONDS');
            }
          }
          instructions.push('Ed.Drive(Ed.STOP, Ed.SPEED_3, 0)', 'Ed.LineTrackerLed(Ed.OFF)');
          if (ownBeam) instructions.push('Ed.ObstacleDetectionBeam(Ed.OFF)');
          continue;
        }
        if (block.type !== 'wait' && block.type !== 'pivot' && !Object.hasOwn(directions, block.type)) {
          throw new Error(`El bloc ${index + 1} (${command?.label ?? block.type}) encara no es pot enviar a l’Edison.`);
        }
        if (!Number.isFinite(block.value) || block.value < command.min || block.value > command.max) {
          throw new Error(`El valor del bloc ${index + 1} (${command.label}) és fora del rang permès.`);
        }
        if (block.type === 'wait') {
          instructions.push(waitInstruction(block.value));
        } else if (command.unit === 's') {
          instructions.push(
            `Ed.Drive(Ed.${directions[block.type]}, ${speed}, Ed.DISTANCE_UNLIMITED)`,
            waitInstruction(block.value),
            stop,
          );
        } else {
          const direction = block.type === 'pivot' ? continuous[block.option] : directions[block.type];
          instructions.push(`Ed.Drive(Ed.${direction}, Ed.${turnSpeeds[turnSpeed]}, ${Math.round(block.value)})`);
        }
      }
    }
    emit(program);
    if (contains(program, 'drive') && instructions.at(-1) !== stop) instructions.push(stop);
    return [...setup, '', ...instructions, ''].join('\n');
  }

  function decodeProgram(hex) {
    if (typeof hex !== 'string' || !hex.length || hex.length % 2 || !/^[0-9a-f]+$/i.test(hex)) {
      throw new Error('El compilador no ha retornat un programa vàlid.');
    }
    if (hex.length / 2 > maxProgramBytes) throw new Error('El programa és massa gran per a l’Edison.');
    return Uint8Array.from(hex.match(/../g), (pair) => Number.parseInt(pair, 16));
  }

  async function compileProgram(source, fetchProgram = fetch) {
    const response = await fetchProgram(compiler, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: source,
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`El compilador ha retornat HTTP ${response.status}.`);
    const result = await response.json();
    if (result.error !== false) throw new Error('El compilador d’EdPy ha rebutjat el programa.');
    return decodeProgram(result.hex);
  }

  function withinUsbTimeout(transfer) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('L’Edison no ha respost a temps. Torna’l a connectar i reintenta-ho.')), 8000);
    });
    return Promise.race([transfer, timeout]).finally(() => clearTimeout(timer));
  }

  async function writePacket(device, bytes) {
    const result = await withinUsbTimeout(device.transferOut(1, bytes));
    if (result.status !== 'ok' || result.bytesWritten !== bytes.length) {
      throw new Error('No s’han pogut enviar totes les dades a l’Edison.');
    }
  }

  async function readReply(device, command) {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const { status, data } = await withinUsbTimeout(device.transferIn(1, 64));
      if (status !== 'ok' || !data || data.byteLength < 2 || data.getUint8(0) !== packetPrefix) break;
      const replyCommand = data.getUint8(1);
      if (replyCommand === command) return data;
      if (!eventCommands.includes(replyCommand)) break;
    }
    throw new Error('L’Edison ha retornat una resposta USB inesperada.');
  }

  function uploadHeader(program) {
    let checksum = 0;
    for (const [index, byte] of program.entries()) checksum ^= byte << (index % 2 * 8);
    const header = new Uint8Array([packetPrefix, uploadCommand, 0, 0, 0, 0, 0, 0]);
    const fields = new DataView(header.buffer);
    fields.setUint16(2, program.length, true);
    fields.setUint16(5, checksum, true);
    return header;
  }

  async function uploadProgram(device, prepareProgram) {
    try {
      await device.open();
      if (device.configuration?.configurationValue !== 1) await device.selectConfiguration(1);
      try {
        await device.claimInterface(0);
      } catch (error) {
        if (error.name !== 'NetworkError') throw error;
        throw new Error('El navegador ha trobat l’Edison, però no ha pogut reservar l’USB. Tanca les altres pestanyes o finestres que puguin estar connectades al robot, desconnecta’l i torna’l a endollar. Després, reintenta la prova.', { cause: error });
      }
      await writePacket(device, Uint8Array.of(packetPrefix, firmwareCommand, 0, 0, 0, 0, 0, 0));
      const firmware = await readReply(device, firmwareCommand);
      if (firmware.byteLength < 4 || ![1, 2].includes(firmware.getUint8(2))) {
        throw new Error('L’Edison no està en mode de programació normal.');
      }

      const program = await prepareProgram();
      await writePacket(device, uploadHeader(program));
      await readReply(device, uploadCommand);
      await writePacket(device, program);
      const reply = await readReply(device, uploadCommand);
      if (reply.byteLength < 3 || reply.getUint8(2) !== 1) {
        throw new Error('L’Edison no ha confirmat que el programa s’hagi desat.');
      }
    } finally {
      if (device.opened) await withinUsbTimeout(device.close()).catch(() => {});
    }
  }

  async function sendEdison(usb, source, updateStatus) {
    updateStatus('Tria l’Edison V3 a la finestra USB.');
    const device = await usb.requestDevice({ filters: [edisonV3] });
    updateStatus('Connectant amb l’Edison…');
    await uploadProgram(device, async () => {
      updateStatus('Compilant el programa…');
      const program = await compileProgram(source);
      updateStatus('Enviant el programa al robot…');
      return program;
    });
  }

  const edison = { programSource, sendEdison, ledProgram, compileProgram, uploadProgram };
  if (typeof module !== 'undefined') module.exports = edison;
  else window.thosEdison = edison;
})();
