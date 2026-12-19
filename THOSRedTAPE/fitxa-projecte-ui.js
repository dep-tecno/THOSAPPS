'use strict';
let projectBase=null, pendingProject=null, projectBusy=false;
function projectSnapshot(){
  s.sa.forEach(a=>{a.id ||= FitxaProjecte.uuid();});
  const orientation=!isCenterOptative()&&typeof orientacionsESO!=='undefined'&&typeof orientacionsESOManifest!=='undefined'&&s.stage==='ESO'?orientacionsESO[s.subject]:null;
  const orientationSource=orientation?.courses?.[s.year?.[0]]?{file:orientation.source,sha256:orientacionsESOManifest.sources[orientation.source]?.sha256||'',version:orientacionsESOManifest.version}:null;
  return {state:s,catalog:curriculumActiu,sheet:restoredSheet||loadedSheet||null,font,profiles,aliases:topicAliases,instruments,orientationSource,
    selectedTopics:[...selectedTopics],topicSabers:[...topicSabers].map(([id,set])=>[id,[...set]]),customTopics:[...customTopics],nextTopicId,
    step,identification,choosingTopics,evaluationPreset};
}
function projectFilename(){return ('Fitxa inici - '+(displaySubject()||'Esborrany')+' - '+s.year+' '+s.stage).replace(/[<>:"/\\|?*\x00-\x1f]/g,'-');}
function downloadProjectBlob(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function finalProjectError(){
  for(let i=0;i<6;i++){const error=valid(i);if(error)return error;}
  if(!s.teacher.trim())return 'Indica el professorat responsable.';
  return '';
}
async function saveFitxaProject(bundle=false){
  if(projectBusy)return;
  if(identification&&s.stage==='BATX'&&s.year==='2n'&&s.subject){
    if(!/^\d{4}[–-]\d{4}$/.test(s.academic)||Number(s.academic.slice(-4))!==Number(s.academic.slice(0,4))+1){
      q('notice').textContent='Completa el curs acadèmic abans de desar el projecte.';return;
    }
    if(!confirmAcademicVersion())return;
  }
  projectBusy=true;q('save-project').disabled=true;
  try{
    if(bundle){const error=finalProjectError();if(error)throw new Error(error);}
    const identity=projectBase?.identificacio;
    const sameSubject=!identity||(isCenterOptative()?identity.tipusMateria==='optativa-centre'&&identity.etapa===s.stage&&identity.nivell===s.year&&identity.materia===s.optativeName&&identity.materiaMare===s.motherSubject&&identity.cursAcademic===s.academic&&identity.quatrimestreInici===s.quatrimestreStart&&identity.quatrimestreFi===s.quatrimestreEnd:identity.tipusMateria!=='optativa-centre'&&['etapa','nivell','materia'].every((k,i)=>identity[k]===[s.stage,s.year,s.subject][i]));
    const project=await FitxaProjecte.create(projectSnapshot(),sameSubject?projectBase:null);
    await FitxaProjecte.validate(project);
    const json=JSON.stringify(project,null,2),name=projectFilename();
    if(bundle){
      const word=new Uint8Array(await buildWord(wordState(),rows()).arrayBuffer());
      downloadProjectBlob(FitxaProjecte.zip([[name+'.docx',word],[name+'.json',new TextEncoder().encode(json)]]),name+'.zip');
    } else downloadProjectBlob(new Blob([json],{type:'application/json'}),name+'.json');
    projectBase=project;
    q('project-status').textContent=bundle?'Descàrrega preparada: Word i projecte JSON dins del ZIP.':'Projecte JSON preparat per descarregar. Desa’l per continuar un altre dia.';
  }catch(error){q('project-status').textContent='No s’ha pogut desar: '+error.message;}
  finally{projectBusy=false;q('save-project').disabled=false;}
}
async function readFitxaProject(file){
  if(!file)return;
  try{
    if(file.size>12*1024*1024)throw new Error('El fitxer supera els 12 MB admesos.');
    const project=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
    await FitxaProjecte.validate(project);
    pendingProject=project;
    const id=project.identificacio;
    q('import-summary').textContent=[id.professor,id.materia,id.materiaMare?'Matèria mare: '+id.materiaMare:'',id.tipusMateria==='optativa-centre'?'Proposta de 4 mesos':'',id.nivell+' '+id.etapa,id.cursAcademic,project.planificacio.situacions.length+(project.planificacio.organitzacio==='UD'?' UD':' SA')].filter(Boolean).join(' · ');
    q('import-catalog').textContent='Es recuperarà el currículum desat al projecte i totes les seleccions de la Fitxa.';
    // Comparar amb el catàleg instal·lat sense canviar l'estat del professor.
    let list=id.etapa==='ESO'?[...catalegESO,...catalegReligioESO]:[...catalegBATX,...catalegReligioBATX];
    if(id.etapa==='BATX'&&id.nivell==='2n'&&Number(id.cursAcademic.slice(0,4))<2027){
      const oldNames=new Set(catalegBATX171.map(x=>x.names[0]));list=[...list.filter(x=>!oldNames.has(x.names[0])),...catalegBATX171];
    }
    const subjectSource=id.tipusMateria==='optativa-centre'?id.materiaMare:id.materia;
    const sheet=list.find(x=>x.sheet===(id.materiaMareFitxa||project.fitxa.sheet?.sheet))||list.find(x=>x.names.includes(subjectSource)&&x.years.includes(id.nivell[0]));
    const current=id.etapa==='ESO'&&subjectSource===techName?curriculum:sheet?.sheet==='Geog. i Hist. 1i2'?historia:sheet;
    if(current&&await FitxaProjecte.hash(current)!==project.curriculum.catalogHash)
      q('import-catalog').textContent='El catàleg actual és diferent. Es conservaran els textos del projecte. Pots iniciar una Fitxa nova amb el catàleg actual si vols canviar-los.';
    else if(project.orientacions?.sha256&&typeof orientacionsESOManifest!=='undefined'&&orientacionsESOManifest.sources[project.orientacions.file]?.sha256!==project.orientacions.sha256)
      q('import-catalog').textContent='El PDF d’orientacions ha canviat. Es conservaran les propostes i seleccions desades en aquest projecte.';
    const issue=FitxaProjecte.planIssue(project);
    q('import-catalog').textContent+=' '+FitxaProjecte.catalogNotice(project)+(issue?' Esborrany pendent. '+issue:'');
    q('import-project-dialog').showModal();
  }catch(error){pendingProject=null;q('project-status').textContent='No s’ha importat cap dada: '+(error instanceof SyntaxError?'el fitxer no conté un JSON vàlid.':error.message);}
}
function applyFitxaProject(project){
  const e=FitxaProjecte.restore(project);
  Object.keys(s).forEach(key=>delete s[key]);Object.assign(s,e.state);
  curriculumActiu=e.catalog;loadedSubject=isCenterOptative()?s.motherSubject:s.subject;restoredSheet=e.sheet;
  // Identitat de catàleg local per evitar que la simple selecció de la mateixa matèria reiniciï les dades.
  loadedSheet=isCenterOptative()?sheetsForStage().find(x=>x.sheet===s.motherSheet)||e.sheet:sheetsForCourse().find(x=>x.names.includes(s.subject))||e.sheet;
  font=e.font;profiles=e.profiles;topicAliases=e.aliases;
  selectedMergeSA.clear();
  instruments.splice(0,instruments.length,...e.instruments);
  selectedTopics.clear();e.selectedTopics.forEach(x=>selectedTopics.add(x));
  topicSabers.clear();e.topicSabers.forEach(([id,list])=>topicSabers.set(id,new Set(list)));
  customTopics.clear();e.customTopics.forEach(([id,title])=>customTopics.set(id,title));
  nextTopicId=e.nextTopicId;step=e.step;identification=e.identification;choosingTopics=e.choosingTopics;evaluationPreset=e.evaluationPreset||'custom';
  projectBase=project;draw();q('project-status').textContent='Projecte recuperat. Pots revisar-lo, modificar-lo i tornar-lo a desar.';
}
q('save-project').onclick=()=>saveFitxaProject();
q('open-project').onclick=()=>q('project-file').click();
q('project-file').onchange=async event=>{const file=event.target.files[0];event.target.value='';await readFitxaProject(file);};
q('cancel-import').onclick=()=>{pendingProject=null;q('import-project-dialog').close();};
q('confirm-import').onclick=()=>{if(pendingProject){applyFitxaProject(pendingProject);pendingProject=null;}q('import-project-dialog').close();};
root.addEventListener('click',event=>{if(event.target.id==='word-only'){const error=finalProjectError();if(error){q('notice').textContent=error;return;}exportWord(wordState(),rows());}});
