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
const {FitxaProjecte:projects,ProgramacioMotor:motor,SeguimentImport:follow,SeguimentModel:model}=
  run('({FitxaProjecte,ProgramacioMotor,SeguimentImport,SeguimentModel})');
const digest=createHash('sha256').update(JSON.stringify(run('[...catalegESO,...catalegReligioESO].map(c=>[c.sheet,c.sab])'))).digest('hex');
assert.equal(digest,'c838ea616442ca7a72aa7afe16b36dd737574dc466931ecd88bcfb3746229d5a','Revisar els índexs del diccionari de sabers d’ESO.');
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
  const imported=await follow.readProject(new Blob([JSON.stringify(p)]));
  const timing=model.createGroup('Grup de prova',imported.planificacio.situacions).timing;
  assert.equal(timing.length,units.length);
  let objectives=0;
  for(const [i,unit] of units.entries()){
    const item=timing[i];
    same([item.id,item.title,item.planned,item.saberIds,item.competenciaIds],
      [unit.id,unit.titol,unit.horesPrevistes,unit.saberIds,unit.competenciaIds]);
    assert.ok(xml.includes(run('esc(s.sa['+i+'].title)').replaceAll('&#39;',"'" )),unit.titol);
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
