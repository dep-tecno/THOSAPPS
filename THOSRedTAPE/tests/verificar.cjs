'use strict';
// node THOSRedTAPE/tests/verificar.cjs [--informe] · Node 22+, sense xarxa.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {webcrypto,createHash}=require('node:crypto');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const root={addEventListener(){},querySelector(){return {}},querySelectorAll(){return []}};
const ctx=vm.createContext({document:{getElementById:()=>root,addEventListener(){}},window:{addEventListener(){}},console,crypto:webcrypto,
  TextEncoder,TextDecoder,Blob,atob,URL});
const run=code=>vm.runInContext(code,ctx);
const files=Array.from(read('fitxa-inici.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
for(const file of [...files,'programacio-peces.js','programacio-relacions-curades.js','programacio-motor.js',
  'seguiment-model.js','seguiment-import.js']){
  const src=read(file);
  vm.runInContext(file==='fitxa-assistent.js'?src.replace(/\bdraw\(\);\s*$/,''):src,ctx,{filename:file});
}
const {FitxaProjecte:projects,ProgramacioMotor:motor,SeguimentImport:follow}=
  run('({FitxaProjecte,ProgramacioMotor,SeguimentImport})');
const digest=createHash('sha256').update(JSON.stringify(run('[...catalegESO,...catalegReligioESO].map(c=>[c.sheet,c.sab])'))).digest('hex');
assert.equal(digest,'c838ea616442ca7a72aa7afe16b36dd737574dc466931ecd88bcfb3746229d5a','Revisar els índexs del diccionari de sabers d’ESO.');
// El mateix JSON ha de superar l'importador real de Programació i arribar
// al contingut del DOCX. La prova substitueix la descàrrega per una captura.
function programacio(){
  const nodes=new Map();
  function element(id){
    if(!nodes.has(id))nodes.set(id,{listeners:{},addEventListener(k,f){this.listeners[k]=f}});
    return nodes.get(id);
  }
  let xml;
  const ctx=vm.createContext({document:{getElementById:element,createElement:()=>({click(){},remove(){}}),body:{append(){}}},
    window:{scrollTo(){}},console,crypto:webcrypto,TextEncoder,TextDecoder,Blob,atob,setTimeout(){},URL:class extends URL {
      static createObjectURL(){return 'blob:test'}
    },capture:bytes=>{xml=new TextDecoder().decode(bytes)}});
  for(const [,file] of read('programacio.html').matchAll(/<script src="([^"?]+)/g))
    vm.runInContext(read(file),ctx,{filename:file});
  vm.runInContext(`const packageWord=FitxaProjecte.zip;
    FitxaProjecte.zip=files=>{capture(files.find(([name])=>name==='word/document.xml')[1]);return packageWord(files)}`,ctx);
  return async p=>{
    xml=null;
    const plan=p.planificacio,ud=plan.organitzacio==='UD',opt=p.identificacio.tipusMateria==='optativa-centre';
    const file=new Blob([JSON.stringify(p)]);
    await element('file').onchange({target:{files:[file]}});
    assert.match(element('status').textContent,/carregat correctament/);
    const screen=element('screen');
    assert.ok(screen.innerHTML.includes(ud?'unitats didàctiques':'situacions d’aprenentatge'));
    element('next').onclick();
    if((p.identificacio.materiaMare||p.identificacio.materia)==='Educació Física')assert.ok(screen.innerHTML.includes('Àmbit de l’educació física'));
    element('next').onclick();
    assert.ok(screen.innerHTML.includes(ud?'<h2>Unitats didàctiques':'<h2>Situacions d’aprenentatge'));
    assert.equal(screen.innerHTML.includes('>Trimestre<'),!opt);
    element('next').onclick();element('next').onclick();
    await screen.listeners.click({target:{id:'download-word'}});
    assert.ok(xml,element('status').textContent);
    const text=xml.replace(/<[^>]+>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&');
    const order=text.slice(text.lastIndexOf('4. Seqüenciació'),text.lastIndexOf('5. Avaluació,'));
    if(opt)assert.ok(order.includes('Durada')&&order.includes('4 mesos')&&text.includes(p.identificacio.materiaMare));
    const details=text.slice(text.lastIndexOf('9. Desenvolupament de les '));
    const vectorHeading='Vectors'+vm.runInContext('ProgramacioPlantilla.vectors[0][0]',ctx);
    let cursor=0;
    for(const [i,unit] of plan.situacions.entries()){
      const heading='9.'+(i+1)+' '+unit.titol+' · '+unit.horesPrevistes+' h';
      const start=details.indexOf(heading,cursor);
      assert.ok(start>=cursor,heading);
      cursor=start+heading.length;
      const end=details.indexOf(vectorHeading,cursor);
      assert.ok(end>cursor,heading);
      const content=details.slice(cursor,end);
      assert.ok(content.includes((ud?'Unitat didàctica ':'Situació d’Aprenentatge ')+(i+1)+': '+unit.titol));
      assert.ok(order.includes(unit.titol+unit.dataInici),unit.titol);
      for(const line of unit.contingutsOrigen?.length?unit.contingutsOrigen:[unit.contingutOrigen])assert.ok(content.includes(line.trim()),line);
      for(const line of unit.repteIntegrat?.split('\n')||[])assert.ok(content.includes(line),line);
      assert.equal(content.includes('Situació d’aprenentatge integrada'),Boolean(unit.repteIntegrat));
    }
    return details;
  };
}
const verifyWord=programacio();

// Mateixa interfície i contingut lliurat al generador Word, sense navegador.
// Les notes són sintètiques i corresponen sempre a un únic grup.
function seguiment(){
  const root={addEventListener(){},querySelectorAll(){return []},classList:{toggle(){}}};
  const ctx=vm.createContext({document:{getElementById:()=>root},console,crypto:webcrypto,
    TextEncoder,TextDecoder,Blob,atob,URL});
  for(const [,file] of read('seguiment.html').matchAll(/<script src="([^"?]+)/g)){
    const code=read(file).replace("  screen.addEventListener('change', handleChange);",
      "  globalThis.testUI={app,handleFileChange,ensureGroup,commitImport,renderStep0,renderStep2,renderStep3,wordContent};");
    vm.runInContext(code,ctx,{filename:file});
  }
  const ui=ctx.testUI,app=ui.app;
  return async p=>{
    app.workbook=null;
    await ui.handleFileChange({target:{id:'project-file',files:[new Blob([JSON.stringify(p)])]}});
    const project=app.project;
    assert.ok(project,root.textContent);
    const {planificacio:plan,identificacio:id}=project;
    const ud=plan.organitzacio==='UD',opt=id.tipusMateria==='optativa-centre';
    const grade=id.etapa==='ESO'?'AS':'7';
    const sheet={index:0,name:'Grup de prova',rows:[{}, {A:'1',B:'Prova',C:'Local',D:grade,E:grade,F:grade,G:grade}]};
    Object.assign(app,{workbook:{sheets:[sheet],columns:[],header:{}},
      mapping:{number:'A',name:'B',surname:'C',t1:'D',t2:'E',t3:'F',final:'G'},codeConfirmed:true,previewed:true});
    assert.ok(ui.renderStep0().includes(plan.situacions.length+(ud?' UD':' SA')));
    assert.ok(ui.commitImport());
    const group=ui.ensureGroup(sheet);
    assert.equal(group.name,sheet.name);
    const final=group.evaluations.find(e=>e.key==='final').summary;
    assert.equal(final[id.etapa==='ESO'?'as':'aprovats'],1);
    const html=ui.renderStep2();
    assert.ok(html.includes(ud?'<th>Unitat didàctica':'<th>Situació d’aprenentatge'));
    assert.equal(html.includes('4 mesos'),opt);
    assert.equal(html.includes('trimestre'),!opt);
    assert.equal(group.timing.length,plan.situacions.length);
    assert.ok(group.timing.every(item=>item.actual===''));
    group.changesConfirmed=true;
    group.changes=[{unitId:group.timing[0].id,motive:'Prova'}];
    const changes=ui.renderStep3(),word=ui.wordContent(group);
    assert.ok(word.identitat.includes('Grup: '+sheet.name));
    assert.ok(word.identitat.includes('Matèria: '+id.materia));
    if(opt)assert.ok(word.identitat.includes('Matèria mare: '+id.materiaMare)&&word.identitat.includes('Durada: 4 mesos'));
    assert.equal(word.hores.length,plan.situacions.length+1);
    assert.equal(word.hores.at(-1)[1],plan.situacions.reduce((sum,a)=>sum+a.horesPrevistes,0));
    assert.equal(word.hores.at(-1)[2],'Pendent');
    group.timing.forEach(item=>{item.actual=String(item.planned)});
    const confirmed=ui.wordContent(group);
    assert.equal(confirmed.hores.at(-1)[2],word.hores.at(-1)[1]);
    assert.equal(confirmed.timingCharts.length,Math.ceil(plan.situacions.length/6));
    assert.ok(word.canvis.includes(group.timing[0].label));
    for(const [i,unit] of plan.situacions.entries()){
      const item=group.timing[i],row=word.hores[i];
      const label=(ud?'UD ':'SA ')+(i+1)+' · '+unit.titol;
      assert.equal(item.label,label);
      assert.ok(row[0].startsWith(label+'\n')&&changes.includes('value="'+unit.id+'"'));
      assert.equal(row[1],unit.horesPrevistes);
      assert.equal(row[2],'Pendent de completar');
      assert.ok(row[0].includes(unit.dataInici.split('-').reverse().join('/')));
      assert.equal(item.term,unit.trimestre);
      same(item.contents,unit.contingutsOrigen??[unit.contingutOrigen]);
      same(item.challenges,ud?motor.integratedChallenges(project,unit):[]);
      for(const challenge of item.challenges)assert.ok(row[0].includes(challenge));
    }
    return {html,word,timing:group.timing};
  };
}
const verifyFollow=seguiment();

const records=[],errors=[];
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const unique=items=>Array.from(new Set(items)).sort();
async function verify(stage,year,academic,subject,sheet,opt){
  const key=[stage,year,academic,subject,opt?'quadrimestral':'anual'].join(' · ');
  ctx.config={stage,year,academic,subject,sheet,opt};
  run(`Object.assign(s,{stage:config.stage,year:config.year,subject:config.opt?CENTER_OPTATIVE:config.subject,
    teacher:'Prova local',academic:config.academic,weeks:config.stage==='BATX'&&config.year==='2n'?30:33,
    hours:config.stage==='ESO'?2:4,margin:3,sa:[],reviewWeek:false,motherSubject:'',motherSheet:'',optativeName:''});
    selectedTopics.clear();
    if(config.opt){Object.assign(s,{optativeName:'Taller propi',motherSubject:config.subject,motherSheet:config.sheet.sheet});setDefaultQuatrimestre();}
    changeSubject(config.subject,config.sheet);
    step=3;identification=false;choosingTopics=false;
    profiles.forEach((p,i)=>{if(s.stage==='BATX'||!p[3]||p[3]===config.year[0])selectedTopics.add(i)});
    proposeSituations();calculateSequence();`);
  const pending=run("s.sa.reduce((n,a)=>n+(a.unmatchedTexts?.length||0),0)");
  if(pending){
    assert.match(run('valid(3)'),/sense correspondència clara/,key);
    // Simula la confirmació del docent exclusivament a les dades de prova.
    run("s.sa.forEach(a=>{if(a.unmatchedTexts?.length)a.unmatchedResolved=true})");
  }
  assert.equal(run('finalProjectError()'),'',key);
  const p=await run('FitxaProjecte.create(projectSnapshot())');
  const units=p.planificacio.situacions;
  const cv=p.curriculum;
  assert.equal(projects.planIssue(p),'',key);
  assert.equal(cv.catalogVersion,projects.catalogVersion(cv.catalogHash));
  const coverage=run('saberCoverage()');
  assert.equal(coverage.assigned,coverage.selected,key);
  assert.equal(coverage.extra,0,key);
  assert.equal(cv.sabers.length,coverage.assigned,key);
  assert.equal(new Set(units.map(u=>u.titol)).size,units.length,key);
  const xml=run('fitxaDocumentXml(wordState(),rows())');
  assert.ok(xml.includes('Relació de sabers')&&!xml.includes('{{SA}}'),key);
  assert.equal(run('planned()===total()-s.margin'),true,key);
  await verifyWord(p);
  if(subject==='TECNOLOGIA I ENGINYERIA I'&&!opt){
    run(`s.sa[0].proposals[0]={selected:true,text:'Primer repte propi\\nSegona línia del mateix repte'};
      s.sa[1].proposals[0]={selected:false,text:'Proposta no seleccionada'};
      s.sa[2].proposals[0]={selected:true,text:'Segon repte propi'};
      selectedMergeSA.add(0);selectedMergeSA.add(1);selectedMergeSA.add(2);
      mergeSituations();calculateSequence();`);
    const merged=await run('FitxaProjecte.create(projectSnapshot())');
    merged.fitxa.state.sa.reverse(); // L'enllaç s'ha de fer per identificador.
    const details=await verifyWord(merged);
    const result=await verifyFollow(merged);
    same(result.timing[0].challenges,['Primer repte propi\nSegona línia del mateix repte','Segon repte propi']);
    assert.ok(!result.html.includes('Proposta no seleccionada')&&!JSON.stringify(result.word).includes('Proposta no seleccionada'));
    assert.ok(result.word.hores[0][0].includes('SA integrada 2 · Segon repte propi'));
    const legacy=JSON.parse(JSON.stringify(merged));
    delete legacy.fitxa.state.sa.find(a=>a.id===legacy.planificacio.situacions[0].id).proposals;
    same((await verifyFollow(legacy)).timing[0].challenges,[legacy.planificacio.situacions[0].repteIntegrat]);
    const invalid=async (patch,pattern)=>{
      const copy=JSON.parse(JSON.stringify(merged));
      patch(copy.planificacio);
      await assert.rejects(follow.readProject(new Blob([JSON.stringify(copy)])),pattern);
    };
    await invalid(pl=>pl.organitzacio='ALTRE',/Organització/);
    await invalid(pl=>pl.situacions[0].repteIntegrat=3,/Repte integrat/);
    await invalid(pl=>pl.situacions[0].contingutsOrigen=[null],/Continguts/);
    await invalid(pl=>pl.situacions[0].horesPrevistes=null,/hores programades/);
    assert.ok(details.includes('Situació d’aprenentatge integrada 1Primer repte propiSegona línia del mateix repte'));
    assert.ok(details.includes('Situació d’aprenentatge integrada 2Segon repte propi'));
    assert.ok(!details.includes('Proposta no seleccionada'));
    assert.equal(merged.planificacio.situacions.length,units.length-2);
  }
  if(subject==='Tecnologia i Digitalització'&&year==='1r'){
    run('selectedMergeSA.add(0);selectedMergeSA.add(1);mergeSituations();calculateSequence()');
    const merged=await run('FitxaProjecte.create(projectSnapshot())');
    await verifyWord(merged);
    await verifyFollow(merged);
    run('loadedSheet=undefined;changeSubject(config.subject,config.sheet);profiles.forEach((p,i)=>{if(!p[3]||p[3]===config.year[0])selectedTopics.add(i)});proposeSituations();calculateSequence()');
  }
  const {timing}=await verifyFollow(p);
  assert.equal(timing.length,units.length);
  let objectives=0;
  for(const [i,unit] of units.entries()){
    const item=timing[i];
    same([item.id,item.title,item.planned,item.saberIds,item.competenciaIds],
      [unit.id,unit.titol,unit.horesPrevistes,unit.saberIds,unit.competenciaIds]);
    assert.ok(xml.includes(unit.titol.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')),unit.titol);
    try{
      const rows=motor.rowsForSA(p,unit);
      assert.ok(rows.length>=2);
      same(unique(rows.flatMap(r=>r.saberIds)),unique(unit.saberIds));
      same(unique(rows.map(r=>r.ceId)),unique(unit.competenciaIds));
      assert.ok(rows.every(r=>r.objectiu&&r.criteri&&r.criteriId&&r.nivells.AS&&r.nivells.AN&&r.nivells.AE));
      objectives+=rows.length;
    }catch(e){errors.push(key+' · '+unit.titol+' · '+e.message);}
  }
  if(stage==='ESO'){
    assert.equal(units.length,opt?4:6,key);
    assert.ok(run('s.sa.every(a=>FitxaSabersESO.editorial(a.sab.map(i=>curriculumActiu.sab[i])))'),key);
    assert.ok(run('curriculumActiu.sab.every(t=>FitxaSabersESO.concept(t))'),key);
    if(!opt&&subject==='Educació en Valors Cívics i Ètics'){
      assert.equal(coverage.assigned,44);
      assert.match(units[5].titol,/estereotips de gènere/);
    }
    if(!opt&&year==='4t'&&sheet.sheet==='Matemàtiques 4'){
      assert.match(units[3].titol,/rectes i triangles/);
      assert.doesNotMatch(units[3].titol,/tarifa/i);
    }
    if(subject==='Tecnologia i Digitalització'&&year==='1r'&&!opt){
      same(coverage,{assigned:20,selected:20,extra:0,available:7});
      run('s.sa[4].sab=s.sa[4].sab.filter(i=>i!==13)');
      assert.match(run('rows().SA[4][1]'),/seguretat a la xarxa/);
      assert.doesNotMatch(run('rows().SA[4][1]'),/algorismes/i);
      const line=run('rows().SA[4][1]');
      run('s.sa[4].sab.reverse()');
      assert.equal(run('rows().SA[4][1]'),line);
      assert.equal(run('saberCoverage().assigned'),19);
      const one=[{titol:'Prova',competenciaIds:['CE1'],saberIds:['a']}];
      assert.match(projects.curricularIssue(one,[{id:'CE1',criteris:[]}],'SA'),/criteri de CE1/);
      assert.match(projects.curricularIssue(one,[{id:'CE1',criteris:[true]}],'SA'),/dos objectius/);
      assert.equal(projects.curricularIssue(one,[{id:'CE1',criteris:[true,true]}],'SA'),'');
      run('s.sa[2].sab=[]');
      assert.match(run('finalProjectError()'),/SA 3.*saber/);
      const draft=await run('FitxaProjecte.create(projectSnapshot())');
      await projects.validate(draft);
      assert.match(projects.planIssue(draft),/SA 3/);
      run('s.sa[2].sab=[6,7];s.sa[2].competenciaIds=[]');
      assert.match(run('finalProjectError()'),/SA 3.*competència/);
      delete p.curriculum.catalogVersion;
      await verifyFollow(p);
      await projects.validate(p);
      assert.match(projects.catalogNotice(p),/anterior/);
      const restored=await projects.create(projects.restore(p),p);
      same(restored.planificacio,p.planificacio);
      assert.equal(restored.curriculum.catalogVersion,projects.catalogVersion(cv.catalogHash));
    }
  }
  const used=unique(units.flatMap(u=>u.competenciaIds)).length;
  records.push([stage,year,academic,subject,opt?'4 mesos':'Anual',units.length,coverage.assigned+'/'+coverage.selected,
    coverage.available,used+'/'+cv.competencies.length,objectives,pending]);
}
async function main(){
  for(const [stage,years,academic] of [['ESO',['1r','2n','3r','4t'],'2026–2027'],['BATX',['1r','2n'],'2026–2027'],['BATX',['2n'],'2027–2028']]){
    for(const year of years){
      Object.assign(run('s'),{stage,year,academic});
      for(const sheet of run('sheetsForCourse()'))for(const subject of sheet.names)for(const opt of stage==='ESO'?[false,true]:[false]){
        try{await verify(stage,year,academic,subject,sheet,opt)}
        catch(e){errors.push([stage,year,subject,opt,e.message].join(' · '))}
      }
    }
  }
  if(errors.length){console.error(errors.slice(0,12).join('\n'));throw Error(errors.length+' incidències');}
  assert.equal(records.length,252);
  const report=['# Cobertura de les propostes inicials de THOSredTAPE','',
    'Simulació local amb tots els continguts proposats per al curs i tots els criteris activats. Les optatives es proven amb cada matèria mare. Els dos cursos de 2n de Batxillerat comproven el canvi curricular.','',
    'Sabers indica assignats sobre seleccionats. Altres compta els disponibles fora de la tria. CE indica competències que intervenen en les SA o UD sobre les seleccionades. Una CE disponible sense assignar no implica necessàriament un error. Pendents compta els continguts sense correspondència inicial que demanen revisió al pas 4. Per provar la Programació se simula la confirmació del docent a la còpia de prova.','',
    'La prova verifica la coherència de les dades. La pertinència de cada proposta correspon a la revisió docent.','',
    '| Etapa | Nivell | Curs | Matèria o mare | Durada | SA o UD | Sabers | Altres | CE | Objectius | Pendents |',
    '|---|---|---|---|---|---:|---:|---:|---:|---:|---:|',
    ...records.map(row=>'| '+row.join(' | ')+' |'),''].join('\n');
  if(process.argv.includes('--informe'))fs.writeFileSync(path.join(__dirname,'COBERTURA.md'),report);
  else assert.ok(read('tests/COBERTURA.md').replaceAll('\r','')===report,'Revisa els canvis i regenera COBERTURA.md amb --informe.');
  console.log('Correcte',records.length,'plans',records.reduce((n,r)=>n+r[5],0),'SA/UD',records.reduce((n,r)=>n+r[9],0),'objectius');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
