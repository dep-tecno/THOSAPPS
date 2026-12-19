'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const today = () => new Date().toLocaleDateString('sv-SE');
  const field = (label, value, path, type='text') => `<label>${label}<input type="${type}" data-path="${path}" value="${esc(value)}"></label>`;
  const area = (label, value, path, rows=5) => `<label>${label}<textarea rows="${rows}" data-path="${path}">${esc(value)}</textarea></label>`;
  const check = (label, checked, list, value) => `<label class="check"><input type="checkbox" data-list="${list}" value="${esc(value)}" ${checked?'checked':''}><span>${esc(label)}</span></label>`;
  const spaces = [
    {id:'aula-ordinaria',nom:'Aula ordinària',usHabitual:'Explicacions, debats, planificació, problemes i treball individual o cooperatiu.',equipament:'Disposició de taules adaptable.'},
    {id:'aula-desdoblament',nom:'Aula de desdoblament',usHabitual:'Treball de grup reduït i suport diferenciat.',equipament:''},
    {id:'taller-tecnologia',nom:'Tallers de Tecnologia',usHabitual:'Construcció, muntatge i ús d’eines i materials.',equipament:'Equipament del taller segons disponibilitat.'},
    {id:'laboratori-fisica-quimica',nom:'Laboratori de física i química',usHabitual:'Pràctiques experimentals amb instrumental i normes de seguretat.',equipament:''},
    {id:'laboratori-biologia-geologia',nom:'Laboratori de biologia i geologia',usHabitual:'Pràctiques experimentals amb instrumental i normes de seguretat.',equipament:''},
    {id:'aula-informatica',nom:'Aules d’informàtica',usHabitual:'Tasques que necessiten els equips o programes de l’aula.',equipament:''},
    {id:'sala-actes',nom:'Sala d’actes',usHabitual:'Presentacions i exposicions amb públic.',equipament:''}
  ];
  const isOptativa = identity => identity.tipusMateria === 'optativa-centre';
  const curriculumMatter = identity => isOptativa(identity) ? identity.materiaMare : identity.materia;
  const optativaSummary = identity => isOptativa(identity) ? ` · Matèria mare: ${identity.materiaMare} · Proposta de 4 mesos` : '';
  function ambitCurricular(identity) {
    if (identity.etapa !== 'ESO') return '';
    const materia = curriculumMatter(identity).toLocaleLowerCase('ca').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/llengua|literatura|aranes/.test(materia)) return 'Àmbit lingüístic';
    if (/matemati/.test(materia)) return 'Àmbit matemàtic';
    if (!/educacio fisica/.test(materia) && /biologia|geologia|fisica|quimica|tecnolog|digitalitz|robotica|programacio/.test(materia)) return 'Àmbit cientificotecnològic';
    if (/geografia|historia|economia|emprenedoria/.test(materia)) return 'Àmbit social';
    if (/artist|plastica|visual|audiovisual|musica|arts esceniques|dansa/.test(materia)) return 'Àmbit artístic';
    if (/educacio fisica/.test(materia)) return 'Àmbit de l’educació física';
    if (/valors civics/.test(materia)) return 'Àmbit de cultura i valors';
    return '';
  }
  let project = null, step = 0;
  function defaultMethodology(p){
    const identity=p.identificacio;
    return `${ProgramacioPlantilla.metodologia}\n\nA ${isOptativa(identity)?`l’optativa ${identity.materia}, vinculada curricularment a ${identity.materiaMare}`:`${identity.materia} de ${identity.nivell} ${identity.etapa}`}${isOptativa(identity)?` (proposta de quatre mesos)`:''}, les ${p.planificacio.organitzacio==='UD'?'unitats didàctiques':'situacions'} «${p.planificacio.situacions.map(sa => sa.titol).join('», «')}» articulen els sabers seleccionats a la Fitxa. L’organització i el guiatge s’ajusten als objectius de cada ${p.planificacio.organitzacio==='UD'?'unitat':'situació'}, a les activitats que es concretin i a les necessitats del grup.`;
  }
  function initialProgramacio(p) {
    const identity = p.identificacio, existing = p.programacio || {};
    const gestio = existing.gestioDocumental || {};
    const t = today();
    const centreThos = /thos i codina/i.test(identity.centre);
    const suggested = centreThos ? ['aula-ordinaria'] : [];
    if (centreThos && /tecnolog/i.test(curriculumMatter(identity))) suggested.push('taller-tecnologia');
    if (centreThos && !/educació física/i.test(curriculumMatter(identity)) && /física|química/i.test(curriculumMatter(identity))) suggested.push('laboratori-fisica-quimica');
    if (centreThos && /biologia|geologia/i.test(curriculumMatter(identity))) suggested.push('laboratori-biologia-geologia');
    if (centreThos && /informàtica|digital/i.test(curriculumMatter(identity))) suggested.push('aula-informatica');
    p.programacio = {
      ...existing,
      ambit:existing.ambit?.trim() || ambitCurricular(identity),
      moodleCursUrl:existing.moodleCursUrl ?? '',
      gestioDocumental:{
        versioActual:'1.0',actualitzatPer:identity.professor,carrecActualitzacio:'Professor/a',dataActualitzacio:t,
        modificacions:'Creació inicial de la programació',revisatPer:'',carrecRevisio:'Cap d’àmbit',aprovatPer:'',
        carrecAprovacio:'Cap d’estudis d’ESO i Batxillerat',distribucio:['Web pública','Web de Qualitat','Correu electrònic'],
        historial:[{versio:'1.0',data:t,resum:'Creació inicial de la programació',responsable:identity.professor}],
        ...gestio,
        distribucio:Array.isArray(gestio.distribucio) ? gestio.distribucio : ['Web pública','Web de Qualitat','Correu electrònic'],
        historial:Array.isArray(gestio.historial) ? gestio.historial : [{versio:'1.0',data:t,resum:'Creació inicial de la programació',responsable:identity.professor}]
      },
      avaluacioText:p.planificacio.avaluacio.text,
      recuperacioText:p.planificacio.avaluacio.recuperacio,
      metodologiaText:existing.metodologiaText ?? defaultMethodology(p),
      radiografiaInclusioUrl:existing.radiografiaInclusioUrl ?? '',
      espaisCentre:Array.isArray(existing.espaisCentre) ? existing.espaisCentre : centreThos ? spaces.map(x => ({...x})) : [],
      espaisConfirmatsIds:Array.isArray(existing.espaisConfirmatsIds) ? existing.espaisConfirmatsIds : suggested,
      espaisText:existing.espaisText ?? '',
      recursosConfirmats:Array.isArray(existing.recursosConfirmats) ? existing.recursosConfirmats : centreThos ? ['Portàtil personal o facilitat pel centre','Moodle de la matèria i fòrum de dubtes'] : [],
      bibliografiaAddicional:Array.isArray(existing.bibliografiaAddicional) ? existing.bibliografiaAddicional : []
    };
  }
  function valueAt(path) { return path.split('.').reduce((value, key) => value?.[key], project); }
  function setAt(path, value) {
    const keys = path.split('.'), key = keys.pop(), target = keys.reduce((part, next) => part[next], project);
    target[key] = value;
    if (path === 'programacio.avaluacioText') project.planificacio.avaluacio.text = value;
    if (path === 'programacio.recuperacioText') project.planificacio.avaluacio.recuperacio = value;
  }
  function getRows() { return project.planificacio.situacions.map(sa => ProgramacioMotor.rowsForSA(project, sa)); }
  function preflight() {
    const p = project.planificacio, pr = project.programacio;
    const id = project.identificacio;
    const validUrl = value => {
      try { return ['http:','https:'].includes(new URL(value).protocol); }
      catch { return false; }
    };
    const issue=FitxaProjecte.planIssue(project);
    if(issue)throw Error(issue);
    const label=p.organitzacio==='UD'?'UD':'SA';
    if(isOptativa(id)&&(!id.materia.trim()||!id.materiaMare||!id.quatrimestreInici||!id.quatrimestreFi))throw Error('La Fitxa de l’optativa necessita nom, matèria mare i la planificació automàtica de quatre mesos.');
    if (p.situacions.some(sa => !sa.titol.trim() || !Number.isInteger(sa.horesPrevistes) || sa.horesPrevistes <= 0 || !sa.dataInici)) throw Error('Cada '+label+' necessita títol, hores positives i data d’inici.');
    if(isOptativa(project.identificacio)&&p.situacions.some(sa=>sa.trimestre!==null||sa.dataInici<project.identificacio.quatrimestreInici||sa.dataInici>project.identificacio.quatrimestreFi))throw Error('Les dates proposades de les SA de l’optativa han de quedar dins dels quatre mesos planificats.');
    if (Math.abs(p.avaluacio.instruments.reduce((sum,x) => sum + Number(x.pes || 0), 0)-100)>1e-8) throw Error('Els pesos dels instruments han de sumar el 100 %.');
    if (pr.moodleCursUrl && !validUrl(pr.moodleCursUrl)) throw Error('Introdueix un enllaç vàlid del Moodle del curs.');
    if (pr.radiografiaInclusioUrl && !validUrl(pr.radiografiaInclusioUrl)) throw Error('Introdueix un enllaç vàlid de la radiografia.');
    return getRows();
  }
  function render() {
    $('import-tools').hidden = !!project;
    $('actions').hidden = !project;
    $('back').disabled = step === 0;
    $('next').disabled = !project || step === 4;
    $('next').hidden = step === 4;
    $('steps').textContent = project ? `Pas ${step + 1} de 5` : '';
    if (!project) {
      $('screen').innerHTML = '<h2>Obre la Fitxa d’inici</h2><p>Selecciona el JSON descarregat de la Fitxa per recuperar la planificació i el currículum d’ESO o Batxillerat.</p>';
      return;
    }
    const {identificacio:id,programacio:pr,planificacio:pl,curriculum:cv} = project;
    const units=pl.organitzacio==='UD';
    const label=units?'UD':'SA';
    const challenges=pl.situacions.map(a=>ProgramacioMotor.integratedChallenges(project,a));
    const integrated=challenges.filter(list=>list.length).length;
    const total=pl.situacions.reduce((n,a)=>n+Number(a.horesPrevistes),0);
    if (step === 0) $('screen').innerHTML = `<h2>Projecte importat</h2><p><strong>${esc(id.materia)}</strong>${esc(optativaSummary(id))} · ${esc(id.nivell)} ${esc(id.etapa)} · ${esc(id.cursAcademic)}</p><p>${esc(id.centre)} · ${esc(id.professor)}</p><p>${pl.situacions.length} ${units?'unitats didàctiques':'situacions d’aprenentatge'} · ${total} h planificades · ${cv.competencies.length} competències · ${cv.sabers.length} sabers seleccionats</p>${units?'<p>SA integrades: '+challenges.flat().length+' · Unitats amb SA: '+integrated+' de '+pl.situacions.length+'</p>':''}<p class="muted">Els ajustos d’aquesta sessió s’apliquen al Word. El JSON original es manté intacte.</p>`;
    if (step === 1) {
      const g = pr.gestioDocumental;
      $('screen').innerHTML = `<h2>Gestió del document</h2><div class="grid">${field('Àmbit',pr.ambit,'programacio.ambit')}${field('Codi de la programació',id.codiCentre,'identificacio.codiCentre')}${field('Moodle del curs',pr.moodleCursUrl,'programacio.moodleCursUrl','url')}</div><div class="grid"><label>Versió actual<input value="${esc(g.versioActual)}" readonly></label>${field('Data d’actualització',g.dataActualitzacio,'programacio.gestioDocumental.dataActualitzacio','date')}${field('Actualització realitzada per',g.actualitzatPer,'programacio.gestioDocumental.actualitzatPer')}${field('Càrrec',g.carrecActualitzacio,'programacio.gestioDocumental.carrecActualitzacio')}</div>${area('Modificacions',g.modificacions,'programacio.gestioDocumental.modificacions',2)}<div class="grid">${field('Revisat per',g.revisatPer,'programacio.gestioDocumental.revisatPer')}${field('Càrrec de revisió',g.carrecRevisio,'programacio.gestioDocumental.carrecRevisio')}${field('Aprovat per',g.aprovatPer,'programacio.gestioDocumental.aprovatPer')}${field('Càrrec d’aprovació',g.carrecAprovacio,'programacio.gestioDocumental.carrecAprovacio')}</div><h3>Distribució</h3>${['Web pública','Web de Qualitat','Correu electrònic'].map(x => check(x,g.distribucio.includes(x),'distribution',x)).join('')}<h3>Control de versions</h3><div class="scroll"><table><thead><tr><th>Data</th><th>Versió</th><th>Resum</th><th>Responsable</th></tr></thead><tbody>${g.historial.map(x => `<tr><td>${esc(x.data)}</td><td>${esc(x.versio)}</td><td>${esc(x.resum)}</td><td>${esc(x.responsable)}</td></tr>`).join('')}</tbody></table></div><div class="grid">${field('Nova versió','','new-version')}${field('Descripció dels canvis','','new-summary')}</div><button id="add-version">Afegeix la nova versió</button>`;
    }
    if (step === 2) {
      $('screen').innerHTML = `<h2>${units?'Unitats didàctiques':'Situacions d’aprenentatge'}</h2><p class="muted">Ajusta les dades compartides amb la Fitxa si cal. Els objectius, criteris i nivells del punt 9 es proposaran automàticament al Word.${isOptativa(id)?` Aquesta optativa té una proposta de quatre mesos lectius.`:''}</p>${pl.situacions.map((sa,i) => `<details><summary>${label} ${i+1} · ${esc(sa.titol)} · ${sa.horesPrevistes ?? '—'} h</summary>${challenges[i].map((text,j)=>'<h3>SA integrada'+(challenges[i].length>1?' '+(j+1):'')+'</h3><p>'+esc(text).replaceAll('\n','<br>')+'</p>').join('')}<div class="grid">${field('Títol',sa.titol,`sa.${i}.titol`)}${field('Hores previstes',sa.horesPrevistes,`sa.${i}.horesPrevistes`,'number')}${field('Data d’inici',sa.dataInici,`sa.${i}.dataInici`,'date')}${isOptativa(id)?'' : field('Trimestre',sa.trimestre,`sa.${i}.trimestre`,'number')}</div><h3>Competències</h3><div class="compact">${cv.competencies.map(ce => check(`${ce.id} · ${ce.enunciat}`,sa.competenciaIds.includes(ce.id),`ce.${i}`,ce.id)).join('')}</div><h3>Sabers</h3><div class="compact">${cv.sabers.map(saber => check(saber.enunciat,sa.saberIds.includes(saber.id),`saber.${i}`,saber.id)).join('')}</div></details>`).join('')}`;
    }
    if (step === 3) {
      $('screen').innerHTML = `<h2>Avaluació i organització</h2>${area('Avaluació i qualificació',pr.avaluacioText,'programacio.avaluacioText')}<h3>Instruments i pesos</h3><div class="grid">${pl.avaluacio.instruments.map((x,i) => `<div>${field('Instrument',x.nom,`instrument.${i}.nom`)}${field('Pes (%)',x.pes,`instrument.${i}.pes`,'number')}</div>`).join('')}</div>${area('Recuperació',pr.recuperacioText,'programacio.recuperacioText')}${area('Metodologia i organització',pr.metodologiaText,'programacio.metodologiaText',12)}${field('Radiografia de la inclusió del nivell · enllaç opcional',pr.radiografiaInclusioUrl,'programacio.radiografiaInclusioUrl','url')}<h3>Espais del centre</h3>${pr.espaisCentre.map((x,i) => `<details><summary>Detalls de ${esc(x.nom)}</summary>${check(x.nom,pr.espaisConfirmatsIds.includes(x.id),'spaces',x.id)}<div class="grid">${field('Nom',x.nom,`space.${i}.nom`)}${field('Ús habitual',x.usHabitual,`space.${i}.usHabitual`)}${field('Equipament',x.equipament,`space.${i}.equipament`)}${field('Condicions d’ús',x.condicionsUs || '',`space.${i}.condicionsUs`)}</div></details>`).join('')}<div class="grid">${field('Afegeix un espai del centre','','new-space')}<div style="align-self:end"><button id="add-space">Afegeix l’espai</button></div></div>${area('Detalls addicionals dels espais',pr.espaisText,'programacio.espaisText',3)}${area('Recursos confirmats · un per línia',pr.recursosConfirmats.join('\n'),'resources',3)}${area('Bibliografia addicional · títol | URL per línia',pr.bibliografiaAddicional.map(x => `${x.titol} | ${x.url || ''}`).join('\n'),'bibliography',3)}`;
    }
    if (step === 4) {
      let html = `<h2>Revisió i descàrrega</h2><p>${esc(id.materia)}${esc(optativaSummary(id))} · ${esc(id.nivell)} ${esc(id.etapa)} · ${pl.situacions.length} ${pl.organitzacio==='UD'?'UD':'SA'}</p>`;
      html += '<div class="tools"><button class="primary" id="download-word">Descarrega Programació (Word)</button></div>';
      try {
        const rows = preflight();
        html += `<p>El punt 9 inclourà ${rows.reduce((n,x)=>n+x.length,0)} objectius. Tots els sabers seleccionats queden coberts. Cada objectiu té un criteri amb AS, AN i AE.</p>`;
        const approximate = rows.flat().filter(x => !x.redaccioRevisada).length;
        if (approximate) html += `<p class="muted">${approximate} correspondències inclouen una proposta didàctica automàtica editable al Word.</p>`;
        if (!pr.moodleCursUrl) html += '<p class="muted">No s’ha indicat l’enllaç del Moodle del curs. El podràs afegir més endavant al Word.</p>';
      } catch (error) { html += `<p id="review-error" role="alert">${esc(error.message)}</p>`; }
      $('screen').innerHTML = html;
    }
  }
  function download(blob,name) {
    const a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href=url; a.download=name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url),30000);
  }
  async function importProject(file) {
    if (!file || file.size > 25_000_000) throw Error('Selecciona un JSON de projecte de menys de 25 MB.');
    const parsed = JSON.parse((await file.text()).replace(/^\uFEFF/,''));
    await FitxaProjecte.validate(parsed);
    const plan=parsed.planificacio;
    if(plan.organitzacio!=null&&!['SA','UD'].includes(plan.organitzacio))throw Error('Organització de la planificació desconeguda.');
    for(const entry of plan.situacions){
      if(entry.contingutsOrigen!=null&&(!Array.isArray(entry.contingutsOrigen)||entry.contingutsOrigen.some(t=>typeof t!=='string')))
        throw Error('Continguts d’origen incorrectes a «'+entry.titol+'».');
      if(entry.repteIntegrat!=null&&typeof entry.repteIntegrat!=='string')
        throw Error('Repte integrat incorrecte a «'+entry.titol+'».');
    }
    const issue=FitxaProjecte.planIssue(parsed);
    if(issue)throw Error(issue+' Obre el JSON a la Fitxa d’inici per completar-lo.');
    initialProgramacio(parsed); project=parsed; step=0;
    $('status').textContent = 'Projecte carregat correctament. '+FitxaProjecte.catalogNotice(project); render();
  }
  async function exportResult() {
    $('status').textContent = '';
    try {
      const rows = preflight();
      await FitxaProjecte.validate(project);
      const word = ProgramacioWord.build(project,rows);
      const base = `Programació - ${project.identificacio.materia} - ${project.identificacio.nivell} ${project.identificacio.etapa}`.replace(/[\\/:*?"<>|]/g,'-');
      download(word,base+'.docx');
      $('status').textContent = 'Descàrrega preparada.';
    } catch (error) {
      $('status').textContent = error.message;
      const reviewError = $('review-error');
      if (reviewError) reviewError.textContent = error.message;
    }
  }
  $('open').onclick = () => $('file').click();
  $('file').onchange = async event => {
    try { await importProject(event.target.files[0]); } catch (error) { $('status').textContent = `No s’ha pogut obrir el projecte. ${error.message}`; }
    event.target.value = '';
  };
  $('back').onclick = () => { if (step > 0) {step--;render();window.scrollTo(0,0);} };
  $('next').onclick = () => {if (step < 4) {step++;render();window.scrollTo(0,0);} };
  $('screen').addEventListener('input', event => {
    const input = event.target, path = input.dataset.path;
    if (!path || !project || path.startsWith('new-')) return;
    if (path.startsWith('sa.')) {
      const [,i,key] = path.split('.');
      const automatic=key==='titol'&&project.programacio.metodologiaText===defaultMethodology(project);
      project.planificacio.situacions[Number(i)][key] = ['horesPrevistes','trimestre'].includes(key) ? (input.value ? Number(input.value) : null) : input.value;
      if(automatic)project.programacio.metodologiaText=defaultMethodology(project);
      if(key==='titol'||key==='horesPrevistes'){
        const unit=project.planificacio.situacions[Number(i)],label=project.planificacio.organitzacio==='UD'?'UD':'SA';
        const summary=input.closest?.('details')?.querySelector('summary');
        if(summary)summary.textContent=label+' '+(Number(i)+1)+' · '+unit.titol+' · '+(unit.horesPrevistes??'—')+' h';
      }
    } else if (path.startsWith('instrument.')) {
      const [,i,key] = path.split('.');
      project.planificacio.avaluacio.instruments[Number(i)][key] = key === 'pes' ? (input.value ? Number(input.value) : null) : input.value;
    } else if (path.startsWith('space.')) {
      const [,i,key] = path.split('.');
      project.programacio.espaisCentre[Number(i)][key] = input.value;
    } else if (path === 'resources') project.programacio.recursosConfirmats = input.value.split('\n').map(x => x.trim()).filter(Boolean);
    else if (path === 'bibliography') project.programacio.bibliografiaAddicional = input.value.split('\n').filter(Boolean).map(line => {const [titol,...rest]=line.split('|');return {titol:titol.trim(),url:rest.join('|').trim()};});
    else setAt(path,input.value);
  });
  $('screen').addEventListener('change', event => {
    const input = event.target, list = input.dataset.list;
    if (!list || !project) return;
    const values = list === 'distribution' ? project.programacio.gestioDocumental.distribucio : list === 'spaces' ? project.programacio.espaisConfirmatsIds : list.startsWith('ce.') ? project.planificacio.situacions[Number(list.slice(3))].competenciaIds : project.planificacio.situacions[Number(list.slice(6))].saberIds;
    if (input.checked && !values.includes(input.value)) values.push(input.value);
    if (!input.checked) {const i=values.indexOf(input.value);if(i>=0)values.splice(i,1);}
  });
  $('screen').addEventListener('click', event => {
    if (event.target.id === 'add-version') {
      const version = $('screen').querySelector('[data-path="new-version"]').value.trim();
      const summary = $('screen').querySelector('[data-path="new-summary"]').value.trim();
      const g = project.programacio.gestioDocumental;
      if (!version || !summary || g.historial.some(x => x.versio === version)) { $('status').textContent = 'Introdueix una versió nova i un resum dels canvis.';return; }
      g.versioActual=version;g.dataActualitzacio=today();g.modificacions=summary;
      g.historial.push({versio:version,data:today(),resum:summary,responsable:g.actualitzatPer});
      $('status').textContent='Nova versió afegida.';render();
    }
    if (event.target.id === 'add-space') {
      const name=$('screen').querySelector('[data-path="new-space"]').value.trim();
      if (!name) return;
      const id=`espai-${Date.now()}`;
      project.programacio.espaisCentre.push({id,nom:name,usHabitual:'',equipament:''});
      project.programacio.espaisConfirmatsIds.push(id);render();
    }
    if (event.target.id === 'download-word') return exportResult();
  });
  render();
})();
