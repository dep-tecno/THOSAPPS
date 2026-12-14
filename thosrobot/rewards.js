(() => {
  const model = window.robotModel;
  const totals = window.robotNotebook.totals;
  const id = key => document.getElementById(key);
  const medals = {
    basic:['🤖','Pilot de robots'], maze:['🧭','Guia del laberint'], shape:['🎨','Artista digital'],
    rover:['🌙','Astronauta lunar'], mars:['🪐','Explorador de Mart'], coral:['🐠','Explorador submarí'],
    castle:['🏰','Cavaller del castell'], disk:['⚙️','Expert en logística'], tipping:['🏗️','Mestre d’obres'],
    spin:['🏁','Pilot de competició'], slapshot:['🚦','Guia de la ciutat'], pitching:['⚽','Estrella de l’estadi']
  };
  const sets = model.boards.map(board => ({board, items:model.missionsFor(board)}));
  const order = sets.flatMap(set => set.items);
  const range = (n, count) => Array.from({length:count}, (_,i)=>(n+i)%count);

  function collection(book) {
    const list = id('medal-list');
    list.replaceChildren();
    let earned = 0;
    for (const {board,items} of sets) {
      const {done,total} = totals(book,items);
      const cell = document.createElement('div');
      const badge = document.createElement('span');
      const label = document.createElement('strong');
      const detail = document.createElement('small');
      const [symbol,name] = medals[board.id];
      if (done === total) earned++;
      cell.dataset.earned = String(done === total);
      cell.title = board.label;
      badge.textContent = symbol;
      badge.setAttribute('aria-hidden','true');
      label.textContent = name;
      detail.textContent = done === total ? '✓ Aconseguida' : done + '/' + total;
      cell.append(badge,label,detail);
      list.append(cell);
    }
    id('medal-count').textContent = 'Insígnies · ' + earned + '/' + sets.length;
    id('book-diploma').hidden = earned !== sets.length;
  }

  // Finish the current board first, including earlier missions the pupil skipped.
  function nextMission(board, mission, book) {
    const index = order.indexOf(mission);
    if (index < 0) return null;
    if (!book) return order[index+1] ?? null;
    const start = sets.findIndex(set => set.board.id === board.id);
    for (const n of range(start,sets.length)) {
      const items = sets[n].items;
      const offset = n === start ? items.indexOf(mission)+1 : 0;
      for (const j of range(offset,items.length)) {
        if (!book.pages[items[j].id]?.done) return items[j];
      }
    }
    return null;
  }

  function show({book,board,mission,score,blocks,pose,first,bestScore,review=false,attempts}) {
    const next = nextMission(board,mission,book);
    const fixed = order.includes(mission);
    const items = model.missionsFor(board);
    const done = items.filter(m=>bestScore(m.id)>0).length;
    const global = book && totals(book,model.missions);
    const complete = fixed && global && global.done === global.total;
    const unlocked = fixed && first && done === items.length && book;
    id('result-title').textContent = review ? (blocks == null ? 'Millor resultat de la missió' : 'Última missió superada') :
      complete && first ? '100 missions superades!' :
      unlocked ? 'Tauler completat!' : 'Missió superada!';
    id('result-mission').textContent = board.label + ' · ' + mission.label;
    const stars = id('result-stars');
    stars.replaceChildren();
    stars.setAttribute('aria-label',score + ' de 3 estrelles');
    for(let i=0;i<3;i++){
      const star=document.createElement('span');
      star.textContent=i<score?'★':'☆';
      star.className=i<score?'earned':'';
      stars.append(star);
    }
    const limit = mission.budget === 1 ? 'un sol bloc' : mission.budget + ' blocs o menys';
    id('result-feedback').textContent = score === 1 ? 'Has arribat a la meta! Prova de repetir el recorregut sense topar.' :
      score === 2 ? 'Sense cap topada! Ho pots aconseguir amb ' + limit + '?' :
      'Repte complet! Has respectat el límit de blocs sense topar.';
    id('result-blocks').textContent = blocks == null ? '—' : blocks + ' / ' + mission.budget;
    id('result-time').textContent = pose.seconds == null ? '—' : pose.seconds.toFixed(1).replace('.',',') + ' s';
    id('result-hits').textContent = pose.hitWall ? 'Sí' : 'Cap';
    id('result-attempts').hidden = !book;
    id('result-count').textContent = attempts ?? book?.pages[mission.id]?.attempts ?? '';
    id('result-board').hidden = !fixed;
    id('result-award').hidden = !unlocked;
    id('result-award').textContent = unlocked ? 'Nova insígnia · ' + medals[board.id].join(' ') : '';
    id('result-progress').textContent = board.label + ' · ' + done + '/' + items.length + ' missions';
    id('result-meter').max = items.length;
    id('result-meter').value = done;
    id('result-total').hidden = !book;
    id('result-total').textContent = book ? 'Quadern · ' + global.done + '/' + global.total + ' missions · ★ ' + global.stars + '/' + global.max : '';
    id('result-diploma').hidden = !complete;
    id('result-book').hidden = !book;
    id('result-next').textContent = next ? 'Següent missió →' : 'Tria una missió';
    id('result-destination').textContent = next ? 'A continuació · ' + model.boardFor(model.maps.find(m=>m.id===next.map)).label + ' · ' + next.label : '';
    id('results').showModal();
    return next;
  }
  window.robotRewards = {show, collection, nextMission};
})();
