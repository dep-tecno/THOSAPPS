'use strict';
const ProgramacioMotor = (() => {
  const stop = new Set('a al als amb de del dels el els en entre es i la les o per que un una uns unes sobre seu seva seus seves aquesta aquest aquestes aquests cada altres diferents mitjançant aprenentatge alumnat matèria saber sabers'.split(' '));
  const normal = text => String(text || '').replace(/\s+/g, ' ').trim().replace(/-\s+(?=\w)/g, '-').replace(/[ .]+$/, '');
  const words = text => new Set((String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{4,}/g) || []).filter(w => !stop.has(w)));
  const stems = text => new Set([...words(text)].map(w => w.endsWith('cions') ? w.slice(0, -5) + 'c' : w.endsWith('cio') ? w.slice(0, -3) + 'c' : w.endsWith('s') && w.length > 5 ? w.slice(0, -1) : w));
  const generic = ['reconeix','identific','analisi','analitz','aplic','interpret','avalu','desenvolup','informac','coneix','situac','proces','probleme','activitat','diferent','moviment','cause','liderat','real','actual','llengua','llengue','dificultat'];
  function completeFragment(text) {
    const stack = [];
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '(') stack.push(i);
      if (text[i] === ')') {
        if (!stack.length) return normal(text.slice(0, i));
        stack.pop();
      }
    }
    return normal(stack.length ? text.slice(0, stack[0]) : text);
  }
  function overlap(a, b) {
    const first = stems(a);
    return [...stems(b)].filter(token => !generic.some(root => token.startsWith(root)) && [...first].some(other => token === other || token.length >= 7 && other.length >= 7 && token.slice(0, 6) === other.slice(0, 6)));
  }
  function sheetFor(project) {
    const saved = project.fitxa.sheet || {};
    const stage = project.identificacio.etapa;
    let matches = pecesDidactiques.sheets.filter(x => x.sheet === saved.sheet && (x.stage === 'ESO' ? 'ESO' : 'BATX') === stage);
    if (matches.length > 1) {
      const legacy = /171\/2022/.test(saved.normativa || '') && !/103\/2026/.test(saved.normativa || '');
      matches = matches.filter(x => (x.stage === 'BATX171') === legacy);
    }
    if (matches.length !== 1) throw Error('No hi ha peces didàctiques per a aquesta matèria i versió curricular.');
    return matches[0];
  }
  function focus(text) {
    const clauses = normal(text).split(/(?<=\.)\s+(?=[A-ZÀ-Ú])/);
    let value = clauses.length > 1 && clauses[0].split(' ').length < 10 ? clauses[1] : clauses[0];
    if (value.includes(';') && value.split(';')[0].split(' ').length >= 8) value = value.split(';')[0];
    if (value.split(' ').length > 32) {
      const prefix = value.split(/[,;:]/).find(x => x.split(' ').length >= 12);
      if (prefix) value = prefix;
    }
    return completeFragment(value);
  }
  function purposeFor(ce) {
    let purpose = normal(ce.finalitat);
    if (purpose.toLowerCase() === 'per a l’estudiant') return 'per interpretar textos i explicar-ne les estructures lingüístiques';
    const replacements = {
      'per a la contribució del ':'per contribuir al ',
      'per a la resolució de ':'per resoldre ',
      'per a l’assoliment de ':'per assolir ',
      'per a la millora de ':'per millorar ',
      'per a l’adopció de ':'per adoptar ',
      'per a la superació de ':'per superar ',
      'per al disseny de ':'per dissenyar ',
      'per al reconeixement de ':'per reconèixer ',
      'per a l’aprenentatge':'per aprendre'
    };
    for (const [oldValue, newValue] of Object.entries(replacements)) if (purpose.startsWith(oldValue)) {
      purpose = newValue + purpose.slice(oldValue.length);
      break;
    }
    if (!purpose.startsWith('per ')) throw Error(`La finalitat de ${ce.id} és incompleta.`);
    return completeFragment(purpose);
  }
  const selectedIds = project => new Map(project.fitxa.saberIds.map((id, i) => [id, i]));
  function rowsForSA(project, sa) {
    const sheet = sheetFor(project);
    const saberIndex = selectedIds(project);
    const selected = project.curriculum.competencies;
    const sabers = new Map(project.curriculum.sabers.map(x => [x.id, x.enunciat]));
    if (!sa.saberIds.length || !sa.competenciaIds.length) throw Error(`La SA «${sa.titol}» necessita sabers i competències seleccionats a la Fitxa.`);
    for (const id of sa.saberIds) {
      const index = saberIndex.get(id);
      if (index === undefined || !sabers.has(id) || normal(sabers.get(id)) !== normal(project.fitxa.catalog.sab[index])) throw Error(`El saber ${id} no coincideix amb el catàleg de la Fitxa.`);
    }
    const curated = new Map(ProgramacioRelacions.entrades.map(entry => [[entry.etapa, entry.fitxa, entry.ceId, entry.criteriId, entry.saberIndex].join('|'), entry]));
    const choices = [];
    for (const [ceOrder, ceId] of sa.competenciaIds.entries()) {
      const ce = sheet.ces.find(x => x.id === ceId);
      const official = selected.find(x => x.id === ceId);
      if (!ce || !official || !official.criteris.length) throw Error(`La CE ${ceId} de «${sa.titol}» necessita un criteri seleccionat a la Fitxa.`);
      if (normal(official.enunciat) !== normal(project.fitxa.catalog.ces.find(x => x.id === ceId)?.text)) throw Error(`El text de ${ceId} no coincideix amb la Fitxa.`);
      const candidates = [];
      for (const [pieceOrder, piece] of ce.criteris.entries()) {
        const source = official.criteris.find(x => x.id === piece.id);
        if (!source) continue;
        const catalogCriterion = project.fitxa.catalog.ces.find(x => x.id === ceId).criteria.find(x => x.match(/^\s*(\d+(?:\.\d+)+)/)?.[1] === piece.id);
        if (catalogCriterion && normal(source.enunciat) !== normal(catalogCriterion)) throw Error(`El criteri ${piece.id} no coincideix amb la Fitxa.`);
        for (const id of sa.saberIds) {
          const index = saberIndex.get(id), saber = sabers.get(id);
          const relation = curated.get([sheet.stage, sheet.sheet, ceId, piece.id, index].join('|'));
          if (relation && (normal(relation.saberEnunciat) !== normal(saber) || normal(relation.criteriEnunciat) !== normal(source.enunciat))) throw Error(`La relació curada ${ceId}/${piece.id} no coincideix amb el catàleg.`);
          const shared = overlap(piece.accio, saber).length + overlap(source.enunciat, saber).length;
          const direct = piece.saberIds.includes(index);
          const score = shared * 18 + (direct ? 10 : 0) + (relation?.relacio === 'incloure' && relation.estatRevisio === 'contrastat-localment' ? 100 : 0) - (relation?.relacio === 'excloure' ? 1000 : 0);
          candidates.push({ceId, ceOrder, piece, pieceOrder, source, id, saber, relation, score, direct, shared});
        }
      }
      if (!candidates.length) throw Error(`La CE ${ceId} de «${sa.titol}» no té criteris seleccionats disponibles.`);
      choices.push(candidates);
    }
    const best = list => [...list].sort((a, b) => b.score - a.score || a.pieceOrder - b.pieceOrder || saberIndex.get(a.id) - saberIndex.get(b.id))[0];
    const chosen = choices.map(best);
    for (const id of sa.saberIds) if (!chosen.some(x => x.id === id)) chosen.push(best(choices.flat().filter(x => x.id === id)));
    if (chosen.length === 1) {
      const alternate = choices[0].filter(x => x.id === chosen[0].id && x.piece.id !== chosen[0].piece.id && normal(x.piece.accio) !== normal(chosen[0].piece.accio));
      if (!alternate.length) throw Error(`La SA «${sa.titol}» necessita dos objectius diferents. Reviseu les seleccions de la Fitxa.`);
      chosen.push(best(alternate));
    }
    const rows = chosen.sort((a, b) => a.ceOrder - b.ceOrder || saberIndex.get(a.id) - saberIndex.get(b.id)).map(candidate => {
      const {ceId, piece, source, saber, id, relation, direct, shared} = candidate;
      const ce = sheet.ces.find(x => x.id === ceId);
      const reviewed = relation?.relacio === 'incloure' && relation.estatRevisio === 'contrastat-localment' ? relation.redaccio : null;
      let action = completeFragment(piece.accio).replace(/[.]+$/, '');
      if (action.split(' ').length > 30) {
        const cut = action.search(/ a partir de | mitjançant | per mitjà de /i);
        if (cut > 0 && action.slice(0,cut).split(' ').length >= 8) action = action.slice(0,cut);
      }
      const shortSaber = focus(saber);
      const purpose = purposeFor(ce);
      const repeatedPurpose = action.toLowerCase().indexOf(purpose.toLowerCase());
      if (repeatedPurpose >= 0) action = normal(action.slice(0,repeatedPurpose));
      const scope = action.toLowerCase().includes(shortSaber.toLowerCase()) ? '' : ` en relació amb «${shortSaber}»`;
      const objectiu = `${action}${scope} ${purpose}.`;
      const officialText = source.enunciat.replace(/^\s*\d+(?:\.\d+)+\.?\s*/, '');
      const criterionSource = completeFragment(officialText).replace(/[.]+$/, '');
      const context = /a partir de|mitjançant|seguint|durant|en (una?|els|les) (tasca|activitat|projecte|situació|text|context)/i.test(criterionSource) ? '' : `, en una tasca sobre «${sa.titol}», mostrant el procés i el resultat`;
      const criteri = `${criterionSource}${context}${criterionSource.toLowerCase().includes(shortSaber.toLowerCase()) ? '' : `, pel que fa a «${shortSaber}»`}.`;
      const levelAction = `${action} en relació amb «${shortSaber}»`;
      const levels = {
        analisi:['amb una pauta, identificant els elements rellevants','amb autonomia, relacionant els elements i justificant les conclusions amb evidències','en un cas nou, contrastant evidències i argumentant una interpretació fonamentada'],
        produccio:['seguint un model, amb els elements essencials','amb autonomia, complint els requisits i revisant el resultat','amb autonomia, ajustant les decisions al context i millorant el resultat després de revisar-lo'],
        resolucio:['amb suport, identificant els passos essencials','amb autonomia, explicant el procediment i comprovant el resultat','en un cas nou, justificant les decisions i contrastant el resultat'],
        comunicacio:['amb una pauta, expressant les idees principals de manera comprensible','amb autonomia, organitzant les idees i adequant el missatge al destinatari','amb autonomia, argumentant amb precisió i adaptant el missatge al context'],
        collaboracio:['amb suport, assumint la tasca acordada i escoltant el grup','amb autonomia, contribuint als acords i complint les responsabilitats','amb iniciativa, integrant aportacions diverses i ajudant a millorar el resultat col·lectiu'],
        investigacio:['amb una pauta, recollint les dades essencials','amb autonomia, contrastant les dades i explicant el procediment','en un cas nou, valorant la fiabilitat de les dades i justificant les conclusions'],
        altres:['amb suport i una evidència de l’acció','amb autonomia i una evidència clara del resultat','amb autonomia, precisió i justificació de les decisions']
      }[piece.tipusAccio] || ['amb suport','amb autonomia','amb autonomia i precisió'];
      return {ceId, criteriId:piece.id, saberIds:[id], objectiu:reviewed?.objectiu || objectiu, criteri:reviewed?.criteri || criteri,
        nivells:reviewed?.nivells || Object.fromEntries(['AS','AN','AE'].map((key,i) => [key, `${levelAction} ${levels[i]}.`])),
        redaccioRevisada:!!reviewed, qualitatAlineament:relation?.relacio || (direct && shared ? 'vincle-i-contingut' : direct ? 'vincle-sense-coincidencia' : shared ? 'coincidencia-textual' : 'reserva-sense-vincle')};
    });
    const merged = [];
    for (const row of rows) {
      const previous = merged.find(x => x.ceId === row.ceId && x.criteriId === row.criteriId && x.objectiu === row.objectiu);
      if (previous) previous.saberIds.push(...row.saberIds.filter(id => !previous.saberIds.includes(id)));
      else merged.push(row);
    }
    if (merged.length < 2 || new Set(merged.map(x => x.objectiu)).size !== merged.length || new Set(merged.flatMap(x => x.saberIds)).size !== sa.saberIds.length) throw Error(`La cobertura d’objectius de «${sa.titol}» és incompleta.`);
    return merged;
  }
  // El camp compartit és la font del Word. Les targetes només aporten
  // els límits entre reptes si reprodueixen exactament el text exportat.
  function integratedChallenges(project,unit){
    const text=unit.repteIntegrat?.trim();
    if(!text)return [];
    const cards=project.fitxa.state.sa.find(a=>a.id===unit.id)?.proposals;
    if(Array.isArray(cards)){
      const selected=cards.filter(p=>p?.selected===true&&typeof p.text==='string')
        .map(p=>p.text.trim()).filter(Boolean);
      if(selected.join('\n')===text)return selected;
    }
    return [text];
  }
  return {sheetFor, rowsForSA, integratedChallenges};
})();
if (typeof module !== 'undefined') module.exports = ProgramacioMotor;
