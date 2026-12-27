(() => {
  const format = 'THOSROBOT-QUADERN';
  const model = window.robotModel;
  const project = window.robotProject;
  function create(name, group) {
    if (typeof name !== 'string' || !name.trim() || name.length > 50 ||
        typeof group !== 'string' || group.length > 30) throw new Error('Revisa el nom i el grup.');
    return { format, version: 1, name: name.trim(), group: group.trim(), last: '', pages: Object.create(null) };
  }
  function page(book, id) {
    return book.pages[id] ??= { attempts: 0, stars: 0, done: false, record: 0 };
  }
  function read(data) {
    if (data?.format !== format || data.version !== 1 || !data.pages || typeof data.pages !== 'object' ||
        Array.isArray(data.pages) || typeof data.last !== 'string' || !Object.hasOwn(data.pages, data.last)) {
      throw new Error('El format del quadern no és vàlid.');
    }
    const book = create(data.name, data.group);
    for (const [id, entry] of Object.entries(data.pages)) {
      const restored = project.read(entry?.project, model);
      const { attempts, stars, done, record } = entry;
      const mission = model.missionById(id) ?? model.randomMaze(id)?.mission;
      if (id !== (restored.missionId ?? 'free:' + restored.mapId) ||
          !Number.isSafeInteger(attempts) || attempts < 0 || !Number.isInteger(stars) ||
          stars < 0 || stars > (mission?.budget ? 3 : 0) || typeof done !== 'boolean' ||
          (mission?.budget ? done !== (stars > 0) : !mission && done) ||
          !Number.isFinite(record) || record < 0 || (record && !mission?.laps)) {
        throw new Error('Hi ha dades de progrés no vàlides al quadern.');
      }
      const board = model.maps.find(m => m.id === restored.mapId);
      book.pages[id] = { attempts, stars, done, record, project: project.snapshot(restored.program, mission, board) };
      if (entry.report) {
        const notes = {};
        for (const key of ['date','setup','steps','math','answer','conclusion']) {
          const value = entry.report[key];
          if (typeof value === 'string') notes[key] = value.slice(0, key === 'date' ? 10 : 3000);
        }
        book.pages[id].report = notes;
      }
    }
    book.last = data.last;
    if (data.lastWin != null) {
      const { id, score, blocks, seconds, attempts } = data.lastWin;
      const entry = book.pages[id];
      if (typeof id !== 'string' || !entry?.done || !Number.isInteger(score) || score < 1 || score > entry.stars ||
          !Number.isSafeInteger(blocks) || blocks < 1 || blocks > 500 ||
          !Number.isFinite(seconds) || seconds < 0 ||
          !Number.isSafeInteger(attempts) || attempts < 0 || attempts > entry.attempts) {
        throw new Error('El resultat de l’última missió no és vàlid.');
      }
      book.lastWin = { id, score, blocks, seconds, attempts };
    }
    return book;
  }
  function totals(book, items) {
    let done = 0, stars = 0, max = 0;
    for (const item of items) {
      const entry = book.pages[item.id];
      if (entry?.done) done++;
      stars += entry?.stars ?? 0;
      if (item.budget) max += 3;
    }
    return { done, stars, max, total: items.length };
  }
  window.robotNotebook = { format, create, read, page, totals };
})();
