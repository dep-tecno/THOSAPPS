(() => {
  const format = 'THOSROBOT';
  const version = 1;

  function snapshot(program, mission, map) {
    return { format, version, scene: { mission: mission?.id ?? null, map: map.id }, program };
  }

  function read(data, model) {
    if (!data || typeof data !== 'object' || data.format !== format) {
      throw new Error('El fitxer no és un projecte de THOSROBOT.');
    }
    if (data.version !== version) throw new Error('Aquesta versió del projecte encara no és compatible.');
    if (!data.scene || typeof data.scene !== 'object') throw new Error('Falta la pista del projecte.');
    const mission = data.scene.mission === null ? null :
      model.missionById(data.scene.mission) ?? model.randomMaze(data.scene.mission)?.mission;
    // Els antics projectes de Llenç artístic comparteixen ara el tauler de Figures i art.
    const mapId = data.scene.map === 'art' ? 'shape' : data.scene.map;
    const map = model.maps.find((item) => item.id === mapId);
    if (!map || (data.scene.mission !== null && !mission) || (mission && mission.map !== map.id)) {
      throw new Error('La missió o la pista del projecte no és vàlida.');
    }

    let count = 0;
    function clean(sequence, depth) {
      if (!Array.isArray(sequence)) throw new Error('La seqüència de blocs no és vàlida.');
      if (depth > 20) throw new Error('Hi ha massa blocs de control imbricats.');
      return sequence.map((block) => {
        if (++count > 500) throw new Error('El projecte conté massa blocs.');
        if (!block || typeof block !== 'object' || !Object.hasOwn(model.commands, block.type)) {
          throw new Error('El projecte conté un bloc desconegut.');
        }
        const command = model.commands[block.type];
        const result = { type: block.type };
        if (command.unit) {
          const value = block.value;
          if (!Number.isFinite(value) || value < command.min || value > command.max ||
              Math.abs((value - command.min) / command.step - Math.round((value - command.min) / command.step)) > 1e-7) {
            throw new Error(`El valor del bloc «${command.label}» no és vàlid.`);
          }
          result.value = value;
        }
        if (command.options) {
          if (typeof block.option !== 'string' || !Object.hasOwn(command.options, block.option)) {
            throw new Error(`L’opció del bloc «${command.label}» no és vàlida.`);
          }
          result.option = block.option;
        }
        if (block.type === 'ifElse') {
          result.children = clean(block.children, depth + 1);
          result.otherwise = clean(block.otherwise, depth + 1);
        } else if (command.loop) {
          result.children = clean(block.children, depth + 1);
        } else if (block.children !== undefined) {
          throw new Error('El projecte conté un grup de blocs no vàlid.');
        }
        if (block.type !== 'ifElse' && block.otherwise !== undefined) throw new Error('Branca «Si no» fora de lloc.');
        if (block.type === 'ledOn' || block.type === 'ledOff') {
          const target = block.target ?? 'left';
          if (!['left', 'right', 'both'].includes(target)) throw new Error('El projecte conté un LED no vàlid.');
          result.target = target;
        }
        return result;
      });
    }
    const program = clean(data.program, 0);
    model.executionEntries(program);
    return { program, missionId: mission?.id ?? null, mapId: map.id };
  }

  const project = { snapshot, read };
  if (typeof module !== 'undefined') module.exports = project;
  else window.robotProject = project;
})();
