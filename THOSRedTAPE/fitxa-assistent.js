'use strict';
const root=document.getElementById('fitxa'), q=id=>root.querySelector('#'+id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let curriculumActiu=curriculum;
let font='https://xtec.gencat.cat/web/.content/curriculum/eso/curriculum-175-2022/Tecnologia-i-Digitalitzacio.pdf';
const CENTER_OPTATIVE='__optativa_centre__';
const s={stage:'',year:'',subject:'',optativeName:'',motherSubject:'',motherSheet:'',motherChoice:'',group:'',quatrimestre:'1',quatrimestreStart:'',quatrimestreEnd:'',hours:'',weeks:33,margin:3,teacher:'',centre:'Institut Thos i Codina',town:'Mataró',centreCode:'08046748',department:'',academic:'2026–2027',code:'',ce:curriculumActiu.ces.map(()=>true),criteria:curriculumActiu.ces.map(c=>c.criteria.map(()=>true)),criterionTexts:curriculumActiu.ces.map(c=>[...c.criteria]),sa:[],weights:[30,30,10,30,0],assessment:'Avaluació contínua i formativa amb retroacció i oportunitats de millora.',recovery:'Revisió dels treballs, activitats específiques i presentació de noves evidències.',bib:'Decret 175/2022, annex 3. Tecnologia i Digitalització.\n'+font};
const instruments=['Projectes i prototips','Activitats pràctiques','Portafolis i documentació','Observació del procés','Proves individuals'];
const titles=['Quina matèria imparteixes?','Com distribuïm les hores?','Quines competències treballaràs?','Què farà l’alumnat?','Quan començarà cada situació?','Com avaluaràs l’alumnat?','Revisa la fitxa i descarrega-la'];
let step=0;
const opts=(items,value)=>items.map(x=>'<option '+(String(x)===String(value)?'selected':'')+'>'+esc(x)+'</option>').join('');
const field=(name,label,type='text')=>'<label>'+label+'<input data-key="'+name+'" type="'+type+'" value="'+esc(s[name])+'"></label>';
const select=(key,label,items)=>'<label>'+label+'<select data-key="'+key+'"><option value="">Selecciona</option>'+opts(items,s[key])+'</select></label>';
const box=(label,html)=>'<details class="box"><summary>'+label+'</summary><div>'+html+'</div></details>';
const check=(attr,on,txt)=>'<label class="pick"><input type="checkbox" '+attr+' '+(on?'checked':'')+'> '+esc(txt)+'</label>';
const total=()=>s.hours*s.weeks, planned=()=>s.sa.reduce((a,b)=>a+Number(b.hours),0);
const isCenterOptative=()=>s.subject===CENTER_OPTATIVE;

const displaySubject=()=>isCenterOptative()?(s.optativeName.trim()||'Optativa pròpia del centre'):s.subject;
const curriculumSubject=()=>isCenterOptative()?s.motherSubject:s.subject;
function wordState(){return {...s,units:usesUnits(),subject:displaySubject(),tipusMateria:isCenterOptative()?'optativa-centre':'curricular',materiaMare:s.motherSubject,duradaOptativa:isCenterOptative()?4:null,group:'',quatrimestre:null,quatrimestreStart:s.quatrimestreStart,quatrimestreEnd:s.quatrimestreEnd};}
function quarterDates(){const year=Number(s.academic.slice(0,4));return {start:`${year}-09-01`,end:`${year}-12-31`};}
function fourMonthEnd(start){if(!/^\d{4}-\d{2}-\d{2}$/.test(start))return '';const [year,month,day]=start.split('-').map(Number),source=new Date(Date.UTC(year,month-1,day));if(source.toISOString().slice(0,10)!==start)return '';const targetMonth=month-1+4,targetYear=year+Math.floor(targetMonth/12),monthIndex=targetMonth%12,lastDay=new Date(Date.UTC(targetYear,monthIndex+1,0)).getUTCDate(),exclusive=new Date(Date.UTC(targetYear,monthIndex,Math.min(day,lastDay)));exclusive.setUTCDate(exclusive.getUTCDate()-1);return exclusive.toISOString().slice(0,10);}
function validFourMonthPeriod(start,end){return !!start&&fourMonthEnd(start)===end;}
function resetOptative(){
  if(isCenterOptative()){
    s.weeks=33;s.margin=3;
    loadedSheet=undefined;
  }
  Object.assign(s,{optativeName:'',motherSubject:'',motherSheet:'',motherChoice:'',group:'',quatrimestre:'1',quatrimestreStart:'',quatrimestreEnd:''});}
function setDefaultQuatrimestre(){s.quatrimestre='1';const dates=quarterDates();s.quatrimestreStart=dates.start;s.quatrimestreEnd=dates.end;s.weeks=17;s.margin=1;s.sa.forEach(a=>{a.fixedDate=false;a.fixedTerm=false;a.date='';});}
let identification = true;
let choosingTopics = true;
const selectedTopics = new Set();
const topicSabers = new Map();
const techProfiles = [
  ['Estructures i disseny', 'Dissenyem una estructura que suporti una càrrega', [0,1,3,6,7,10,11]],
  ['Mecanismes i màquines', 'Construïm una màquina que ens ajudi', [2,4,7,8,9]],
  ['Circuits elèctrics', 'Dissenyem la il·luminació d’una maqueta', [0,5,7,10]],
  ['Programació, sensors i robòtica', 'Programem un sistema que respongui a un sensor', [13,14,15,16,17]],
  ['Entorn digital i seguretat', 'Preparem un entorn digital segur per a la classe', [18,19,20,22,23]],
  ['Comunicació tècnica digital', 'Publiquem una guia digital del nostre prototip', [9,10,11,12,21]],
  ['Energia i sostenibilitat', 'Com podem reduir el consum energètic de l’aula?', [1,2,24,25,26]]
];
let profiles = techProfiles;
const selectedMergeSA = new Set();
function orientationProfiles(subject, year){
  const record=typeof orientacionsESO==='undefined'?null:orientacionsESO[subject];
  if(!record?.courses?.[year?.[0]])return null;
  const years=[year[0],...Object.keys(record.courses).filter(y=>y!==year[0])];
  return years.flatMap(y=>{
    const sourceSheet=catalegESO.find(sheet=>sheet.names.includes(subject)&&sheet.years.includes(y));
    return record.courses[y].map(item=>{
      const exact=item.saberIds.map(index=>curriculumActiu.sab.indexOf(sourceSheet?.sab[index])).filter(index=>index>=0);
      const suggested=exact.length===item.saberIds.length?exact:matchSabers(item.text);
      return [item.text,
        'Explorem: '+item.text.replace(/^[A-ZÀ-Ú][^ ]*\s+(?:de |del |d’|d'|les |els |la |el )?/,'').slice(0,100).replace(/[\s,;:.]+$/,'')+'.',
        [...new Set(suggested)].sort((a,b)=>a-b),y,item.block,item.essential,item.page,
        item.section||item.block,exact.length===item.saberIds.length?item.matchStatus:'aproximada'];
    });
  });
}
const customTopics = new Map();
let nextTopicId = profiles.length;
// Correspondències didàctiques amb els sabers del catàleg local.
const techAliases = [
  [3,'pont|ponts|torre|encavallada'], [4,'engranatges|politges|palanques|transmissio mecanica'],
  [5,'led|leds|circuit|circuits|electricitat'], [7,'impressio 3d|fabricacio digital'],
  [10,'acotacio|acotar|dibuix a escala'], [11,'cad|autocad|tinkercad|freecad|sketchup|modelatge 3d'],
  [13,'diagrama de flux|algoritmes'], [14,'scratch|python|programar una app'],
  [15,'sensor|sensors|arduino|microbit|reg automatic|hort intelligent|hort intel ligent'],
  [16,'robot|robots|robotica'], [17,'debug|depurar'], [19,'wifi|bluetooth'],
  [22,'backup|copies de seguretat'], [23,'phishing|ciberseguretat|contrasenyes'],
  [25,'ecodisseny|economia circular'], [26,'plaques solars|fotovoltaica|estalvi energetic']
];
const techName = 'Tecnologia i Digitalització';
const historyName = 'Ciències Socials: Geografia i Història';
const religionName = 'Religió catòlica';
const techFont = font;
const historyAliases = [
  ['Primeres civilitzacions','egipte|mesopotamia|faraons'],
  ['Cronologia i temps històric','linia del temps|eix cronologic'],
  ['Ubicació espacial','cartografia|mapes|coordenades'],
  ['Origen de la humanitat','prehistoria|paleolitic|neolitic'],
  ['Les arrels de la cultura occidental','roma|grecia|mon classic']
].flatMap(([group,terms])=>historia.profiles.find(p=>p[0]===group)[2].map(index=>[index,terms]));
let topicAliases = techAliases;
let loadedSubject = techName;
let loadedSheet;
let restoredSheet=null;
const courseNames=['1r','2n','3r','4t'];
function sheetsForCourse(){
  let catalog=s.stage==='ESO'?[...catalegESO,...catalegReligioESO]:s.stage==='BATX'?[...catalegBATX,...catalegReligioBATX]:[];
  if(s.stage==='BATX'&&s.year==='2n'&&Number(s.academic.slice(0,4))<2027){
    const oldNames=new Set(catalegBATX171.map(sheet=>sheet.names[0]));
    catalog=[...catalog.filter(sheet=>!oldNames.has(sheet.names[0])),...catalegBATX171];
  }
  return catalog.filter(sheet=>sheet.years.includes(s.year[0]));
}
function sheetsForStage(){
  let catalog=s.stage==='ESO'?[...catalegESO,...catalegReligioESO]:s.stage==='BATX'?[...catalegBATX,...catalegReligioBATX]:[];
  if(s.stage==='BATX'&&s.year==='2n'&&Number(s.academic.slice(0,4))<2027){const oldNames=new Set(catalegBATX171.map(sheet=>sheet.names[0]));catalog=[...catalog.filter(sheet=>!oldNames.has(sheet.names[0])),...catalegBATX171];}
  return catalog;
}
function coverage(){
  return loadedSheet ? loadedSheet.years.map(y=>courseNames[Number(y)-1]).join(', ')+' de '+s.stage : '';
}
function curriculumWarning(){
  if(!loadedSheet||!s.subject||isCenterOptative())return '';
  if(loadedSheet.effectiveFrom&&Number(s.academic.slice(0,4))<2027)
    return 'El buidatge disponible d’aquesta matèria de 2n BATX correspon al Decret 103/2026, aplicable a 2n a partir de 2027–2028. Falta carregar la versió anterior per a '+s.academic+'.';
  if(loadedSheet.expectedCE&&loadedSheet.ces.length<loadedSheet.expectedCE)
    return 'El buidatge de '+s.subject+' està incomplet: hi falta la competència 2 i els criteris 2.1–2.4.';
  return '';
}
const usesUnits=()=>s.stage==='BATX'&&!!profiles[0]?.[9]?.challenge;
const secondYearUnits=()=>usesUnits()&&s.year==='2n';
function confirmAcademicVersion(){
  if(s.stage!=='BATX'||s.year!=='2n'||!s.subject)return true;
  const target=sheetsForCourse().find(entry=>entry.names.includes(s.subject));
  if(!target||target===loadedSheet)return true;
  if((s.sa.length||selectedTopics.size)&&!window.confirm('Aquest curs té una versió curricular diferent. Canviar de versió substituirà la planificació actual. Vols continuar?')){
    const field=root.querySelector('[data-key="academic"]');
    if(field)field.value=s.academic=field.defaultValue;
    return false;
  }
  changeSubject(s.subject);
  const field=root.querySelector('[data-key="academic"]');
  if(field)field.defaultValue=s.academic;
  return true;
}
const saLabel=()=>usesUnits()?'UD':'SA';
function changeSubject(name, sourceSheet=null) {
  const sheet=sourceSheet||sheetsForCourse().find(entry=>entry.names.includes(name));
  if(!sheet || (name===loadedSubject && sheet===loadedSheet && !sourceSheet)) return;
  restoredSheet=null;
  loadedSubject=name;
  loadedSheet=sheet;
  const isTech=s.stage==='ESO' && name===techName;
  const isHistory=s.stage==='ESO' && sheet.sheet==='Geog. i Hist. 1i2';
  const isReligion=name===religionName;
  curriculumActiu=isTech?curriculum:isHistory?historia:sheet;
  topicAliases=isTech?techAliases:isHistory?historyAliases:[];
  profiles=isCenterOptative()?(curriculumActiu.profiles?.length?curriculumActiu.profiles:sheet.profiles||[]):orientationProfiles(name,s.year)??(isTech?techProfiles:curriculumActiu.profiles);
  if(s.stage==='BATX'&&s.year==='1r'){
    profiles=perfilsBatx1(name)??profiles;
    if(name==='TECNOLOGIA I ENGINYERIA I'&&!selectedTopics.size&&!s.sa.length&&s.margin===3)s.margin=6;
  }
  if(s.stage==='BATX'&&s.year==='2n')profiles=perfilsBatx2(sheet)??profiles;
  font=isTech?techFont:isHistory?historia.font:sheet.font|| (s.stage==='BATX'
    ?'https://xtec.gencat.cat/ca/curriculum/batxillerat/curriculum-171-2022/'
    :'https://xtec.gencat.cat/ca/curriculum/eso/curriculum-175-2022/');
  s.ce=curriculumActiu.ces.map(()=>true);
  s.criteria=curriculumActiu.ces.map(c=>c.criteria.map(()=>true));
  s.criterionTexts=curriculumActiu.ces.map(c=>[...c.criteria]);
  s.sa=[]; delete s.esoPlan; selectedTopics.clear();topicSabers.clear();customTopics.clear();selectedMergeSA.clear();nextTopicId=profiles.length;
  choosingTopics=true;
  const normativa=isReligion?sheet.normativa:s.stage==='BATX'
    ?(sheet.normativa.startsWith('Decret')?sheet.normativa:'Decrets 171/2022 i 103/2026')
    :'Decret 175/2022, annex 3';
  s.bib=(isReligion?sheet.normativa+'. '+sheet.source+'. ':normativa+'. ')+name+(isCenterOptative()?' (matèria mare de l’optativa «'+displaySubject()+'»).':'.')+'\n'+font;
  instruments[0]=isHistory?'Projectes de recerca històrica i geogràfica':isTech?'Projectes i prototips':'Projectes i treballs de la matèria';
}
function normalizedWords(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
function matchSabers(title) {
  const phrase = ' '+normalizedWords(title)+' ';
  const words = new Set(phrase.trim().split(' ').filter(w=>w.length>=4));
  const entries = curriculumActiu.sab.map(text=>new Set(normalizedWords(text).split(' ')));
  const matched = new Set();
  for(const [index,aliases] of topicAliases){
    if(aliases.split('|').some(term=>phrase.includes(' '+term+' '))) matched.add(index);
  }
  const generic = new Set('projecte projectes treball activitats aplicacio aplicacions entorn diferents objectes utilitzacio desenvolupament sistemes eines creacio classe tecnologies resolucio problemes analisi disseny elaboracio basiques digital digitals construccio personal propis mitjancant sobre seves seus adequada tecnologia nostra nostre'.split(' '));
  for(const word of words){
    if(generic.has(word)) continue;
    const hits = entries.flatMap((entry,i)=>entry.has(word)?[i]:[]);
    if(hits.length===1) matched.add(hits[0]);
  }
  return [...matched].sort((a,b)=>a-b);
}

const ceStopwords=new Set('amb dels les els una unes uns per que com des del als al seu seva seus seves mitjancant partir aquesta aquest aquestes aquests manera forma diferents diferents activitats aprenentatge alumnat situacions aplicar desenvolupar utilitzar permetre valorar treball realitzar proces processos altres sobre coneixement coneixements propis adequada adequat'.split(' '));
function suggestCompetencies(title,sab){
  const source=normalizedWords(title+' '+sab.map(i=>curriculumActiu.sab[i]).join(' '));
  const words=new Set(source.split(' ').filter(w=>w.length>=5&&!ceStopwords.has(w)));
  const titleWords=new Set(normalizedWords(title).split(' ').filter(w=>w.length>=4&&!ceStopwords.has(w)));
  const ranks=curriculumActiu.ces.map((c,i)=>{
    if(!s.ce[i])return {id:c.id,score:0};
    const ceText=normalizedWords(c.text+' '+c.criteria.join(' '));
    const ceWords=new Set(ceText.split(' '));
    let score=0;
    for(const word of words)if(ceWords.has(word))score+=1;
    for(const word of titleWords)if(ceWords.has(word))score+=3;
    return {id:c.id,score};
  }).sort((a,b)=>b.score-a.score);
  const best=ranks[0]?.score||0;
  return ranks.filter((x,i)=>best>0&&x.score>=Math.max(2,best*.65)&&i<3).map(x=>x.id);
}
function customTopicRow([id, name]) {
  return '<div class="topic-card"><div class="row"><label>Contingut propi<input data-custom-topic="'+id+'" value="'+esc(name)+'"></label><button type="button" data-delete-topic="'+id+'">Eliminar fila</button></div>'
    +topicSaberControls(id,name.trim()&&selectedTopics.has(id))+'</div>';
}

function selectedSabersForTopic(id){
  return [...(topicSabers.get(id)??new Set(profiles[id]?.[2]??matchSabers(customTopics.get(id)??'')))].sort((a,b)=>a-b);
}
const techSituationTitles={
  'Procés tecnològic':'Com resolem un problema de l’entorn?',
  'Circuits elèctrics bàsics':'Com podem il·luminar una maqueta?',
  'Materials tecnològics':'Quin material triem per construir un objecte?',
  'Eines manuals i seguretat':'Com fabriquem un prototip amb seguretat?',
  'Emprenedoria i perseverança':'Com millorem una idea després de provar-la?',
  'Comunicació tècnica':'Com expliquem un projecte tecnològic?',
  'Dibuix tècnic i modelatge':'Com representem un objecte abans de construir-lo?',
  'Algorismes i programació':'Com donem instruccions precises a una màquina?',
  'Entorn digital i seguretat':'Com organitzem un entorn digital segur?',
  'Tecnologia sostenible':'Com reduïm l’impacte d’un producte?',
  'Disseny i anàlisi de productes':'Com millorem un producte de l’entorn?',
  'Estructures':'Com dissenyem una estructura resistent?',
  'Màquines i mecanismes':'Com construïm una màquina que ens ajudi?',
  'Prototips i creativitat':'Com convertim una idea en un prototip?',
  'Dibuix i modelatge':'Com representem i documentem un prototip?',
  'Algorismes i intel·ligència artificial':'Com resol un problema un programa?',
  'Sensors i depuració':'Com fem respondre un sistema als sensors?',
  'Energia i sostenibilitat':'Com podem consumir menys energia?',
  'Planificació de projectes':'Com organitzem un projecte en equip?',
  'Electricitat i electrònica':'Com dissenyem i comprovem un circuit electrònic?',
  'Construcció de prototips':'Com construïm i millorem un prototip?',
  'CAD i documentació':'Com comuniquem una idea amb CAD?',
  'Programació i control':'Com automatitzem un sistema?',
  'Maquinari i xarxes':'Com es comuniquen els dispositius?',
  'Entorn virtual i seguretat':'Com protegim la nostra informació digital?'
};
const religionSituationTitles={
  'Dignitat i projecte personal':'Com podem construir un projecte de vida amb sentit i dignitat?',
  'Cosmovisió, identitat cristiana i expressió cultural':'Com dialoguen la tradició cristiana i les cultures que ens envolten?',
  'Cura de les persones i del planeta':'Com podem contribuir a una societat més justa, inclusiva i sostenible?',
  'Vocació i projecte vital':'Com construïm un projecte vital i professional amb sentit?',
  'Diàleg entre fe, raó i cultura':'Com dialoguen la fe, la raó i les expressions culturals?',
  'Compromís crític en la societat':'Com podem respondre als reptes socials i ambientals del món actual?'
};
const orientationGroupKey=profile=>profile[3]+'|'+profile[4]+'|'+(profile[7]||profile[4]);
function topicSaberControls(id,visible){
  const chosen=selectedSabersForTopic(id);
  return '<details data-topic-sabers="'+id+'" '+(visible?'':'hidden')+'><summary>Sabers proposats: '+chosen.length+' seleccionats · Modificar</summary><p>Desmarca els sabers que no treballaràs o marca’n d’altres.</p>'
    +'<div class="row"><button type="button" data-topic-action="clear" data-topic-id="'+id+'">Desmarcar tots</button><button type="button" data-topic-action="reset" data-topic-id="'+id+'">Restablir proposta</button></div>'
    +'<div class="saber-picker">'+curriculumActiu.sab.map((saber,index)=>check('data-topic-saber="'+id+','+index+'"',chosen.includes(index),saber)).join('')+'</div></details>';
}
function setTopicSabers(id,chosen,details){
  topicSabers.set(id,new Set(chosen));
  const current=selectedSabersForTopic(id);
  const existing=s.sa.find(a=>a.topic===id||a.orientationGroup&&a.sourceTopics?.includes(id));
  if(existing){
    existing.sab=existing.orientationGroup?[...new Set(existing.sourceTopics.flatMap(selectedSabersForTopic))].sort((a,b)=>a-b):current;
    existing.unmatchedTexts=existing.orientationGroup?existing.sourceTopics.filter(topic=>!selectedSabersForTopic(topic).length).map(topic=>profiles[topic][0]):[];
    existing.unmatchedResolved=false;
    existing.manual=!existing.sab.length;
  }
  if(details){
    details.querySelector('summary').textContent='Sabers proposats: '+current.length+' seleccionats · Modificar';
    details.querySelectorAll('[data-topic-saber]').forEach(input=>{input.checked=current.includes(Number(input.dataset.topicSaber.split(',')[1]));});
  }
}

root.addEventListener('click', event => {
  const target = event.target;
  if (target.dataset.topicAction !== undefined) {
    const id=Number(target.dataset.topicId);
    const proposed=profiles[id]?.[2]??matchSabers(customTopics.get(id)??'');
    setTopicSabers(id,target.dataset.topicAction==='clear'?[]:proposed,target.closest('details'));
  } else if (target.id === 'add-topic') {
    const id = nextTopicId++;
    customTopics.set(id, '');
    draw();
    root.querySelector('[data-custom-topic="'+id+'"]').focus();
  } else if (target.dataset.deleteTopic !== undefined) {
    const id = Number(target.dataset.deleteTopic);
    customTopics.delete(id);
    selectedTopics.delete(id);
    topicSabers.delete(id);
    draw();
    q('add-topic').focus();
  }
});

root.addEventListener('input', event => {
  const id = Number(event.target.dataset.customTopic);
  if (!customTopics.has(id)) return;
  const name = event.target.value;
  const existing = s.sa.find(a => a.topic === id);
  if (existing && existing.title === customTopics.get(id).trim()) existing.title = name.trim();
  if(name!==customTopics.get(id))topicSabers.delete(id);
  customTopics.set(id, name);
  if (name.trim()) selectedTopics.add(id);
  else selectedTopics.delete(id);
});
root.addEventListener('change', event => {
  if(event.target.dataset.customTopic!==undefined) draw();
});

// Només es redistribueixen les durades automàtiques. Les hores manuals,
// les fusions i els projectes antics conserven el valor que tenien.
function allocateUnitHours(kept,additions){
  const budget=total()-s.margin;
  const changed=additions.length||kept.length!==s.sa.length||kept.some(a=>a.autoHours&&a.hoursBudget!==budget);
  if(!changed)return new Map();
  const flexible=kept.filter(a=>a.autoHours&&a.sab.length&&a.topic!==undefined);
  const reserved=kept.reduce((sum,a)=>sum+(flexible.includes(a)?0:Number(a.hours)),0);
  const targets=flexible.map(a=>a.topic).concat(additions.filter(id=>selectedSabersForTopic(id).length));
  const available=Math.max(0,Math.floor(budget-reserved));
  const hours=targets.length?unitHours(targets,profiles,available):[];
  const byTopic=new Map(targets.map((id,i)=>[id,hours[i]]));
  for(const a of flexible){
    a.hours=byTopic.get(a.topic);
    a.hoursBudget=budget;
  }
  return byTopic;
}
function proposeSituations() {
  // Els JSON anteriors conserven la planificació que ja tenien.
  if(s.stage==='ESO'&&(!s.sa.length||s.esoPlan))return proposeEsoPlan();
  if(s.stage==='ESO'&&profiles.some(p=>p[3]&&p[4]))return proposeOrientationSituations();
  const ids = [...selectedTopics].sort((a,b)=>a-b);
  const kept = s.sa.filter(a=>a.topic===undefined || (selectedTopics.has(a.topic) &&
    (!customTopics.has(a.topic) || a.sourceTitle===customTopics.get(a.topic).trim())));
  const additions = ids.filter(id=>!kept.some(a=>a.topic===id||a.sourceTopics?.includes(id)));
  const allocation=usesUnits()?allocateUnitHours(kept,additions):null;
  const available = Math.max(0,total()-s.margin-kept.reduce((sum,a)=>sum+Number(a.hours),0));
  additions.forEach((id,index)=>{
    const unit=usesUnits()?profiles[id]?.[9]:null;
    const ce=unit?.ce.filter(code=>curriculumActiu.ces.some((c,j)=>c.id===code&&s.ce[j]));
    const sourceTitle = customTopics.get(id)?.trim();
    const title = profiles[id]?.[1] ?? sourceTitle;
    const sab = selectedSabersForTopic(id);
    const wholeHours = Math.floor(available);
    const share = Math.floor(wholeHours / additions.length)
      + (index < wholeHours % additions.length ? 1 : 0);
    const suggested = allocation ? allocation.get(id) : sourceTitle ? Math.min(share, 2 + 2 * sab.length) : share;
    kept.push({id:crypto.randomUUID(),proposals:unit?[{text:unit.challenge,selected:false}]:undefined,competenciaIds:ce?.length?ce:suggestCompetencies(title,sab),topic:id,title,sourceTitle,
      contentTexts:unit?.contents|| (profiles[id]?.[3]?[profiles[id][0]]:sourceTitle?[sourceTitle]:[]),
      ...(allocation?{autoHours:!!sab.length,hoursBudget:total()-s.margin}:{}),
      hours:sab.length?suggested:'',manual:!sab.length,trim:1,date:'',sab:[...sab]});
  });
  s.sa=kept;
}
function proposeOrientationSituations(){
  const grouped=new Map();
  for(const id of [...selectedTopics].sort((a,b)=>a-b)){
    const profile=profiles[id];
    const key=profile?.[3]?orientationGroupKey(profile):'custom:'+id;
    if(!grouped.has(key))grouped.set(key,{ids:[],section:profile?.[7]||profile?.[4]||customTopics.get(id)||'',custom:!profile?.[3]});
    grouped.get(key).ids.push(id);
  }
  const mergedCovered=new Set(s.sa.filter(a=>!a.orientationGroup&&a.sourceTopics?.length).flatMap(a=>a.sourceTopics));
  const kept=s.sa.filter(a=>a.orientationGroup?grouped.has(a.orientationGroup)
    :a.topic===undefined||selectedTopics.has(a.topic)&&(!customTopics.has(a.topic)||a.sourceTitle===customTopics.get(a.topic).trim()));
  const additions=[];
  for(const [key,group] of grouped){
    const ids=group.ids.filter(id=>!mergedCovered.has(id));
    if(!ids.length)continue;
    const existing=kept.find(a=>a.orientationGroup===key||(group.custom&&a.topic===ids[0]));
    if(existing){
      if(existing.orientationGroup&&JSON.stringify(existing.sourceTopics)!==JSON.stringify(ids)){
        existing.sourceTopics=ids;
        existing.contentTexts=ids.map(id=>profiles[id][0]);
        existing.sab=[...new Set(ids.flatMap(selectedSabersForTopic))].sort((a,b)=>a-b);
        existing.unmatchedTexts=ids.filter(id=>!selectedSabersForTopic(id).length).map(id=>profiles[id][0]);
        existing.unmatchedResolved=false;
        existing.manual=!existing.sab.length;
      }
      continue;
    }
    additions.push({key,group,ids});
  }
  const available=Math.max(0,Math.floor(total()-s.margin-kept.reduce((sum,a)=>sum+Number(a.hours||0),0)));
  additions.forEach(({key,group,ids},index)=>{
    const sab=[...new Set(ids.flatMap(selectedSabersForTopic))].sort((a,b)=>a-b);
    const custom=group.custom;
    const title=custom?group.section:(curriculumSubject()===techName&&techSituationTitles[group.section])||(curriculumSubject()===religionName&&religionSituationTitles[group.section])||'Repte: '+group.section;
    const share=Math.floor(available/additions.length)+(index<available%additions.length?1:0);
    const hours=custom?Math.min(share,2+2*sab.length):share;
    kept.push({id:crypto.randomUUID(),competenciaIds:suggestCompetencies(title,sab),
      topic:custom?ids[0]:undefined,orientationGroup:custom?undefined:key,
      sourceTopics:custom?[]:ids,sourceTitle:group.section,title,
      contentTexts:ids.map(id=>profiles[id]?.[0]||customTopics.get(id)||group.section),
      unmatchedTexts:custom?[]:ids.filter(id=>!selectedSabersForTopic(id).length).map(id=>profiles[id][0]),
      unmatchedResolved:false,hours:sab.length?hours:'',manual:!sab.length,trim:isCenterOptative()?null:1,quatrimestre:null,date:'',sab});
  });
  s.sa=kept;
}
function motherCatalog(){return [...catalegESO,...catalegReligioESO];}
function motherChoices(){return motherCatalog().flatMap((sheet,index)=>sheet.names.map(name=>({sheet,index,name})));}
function currentMotherChoice(){const entry=motherChoices().find(x=>x.sheet.sheet===s.motherSheet&&x.name===s.motherSubject);return entry?JSON.stringify([entry.index,entry.name]):'';}
function motherSelect(){const choices=motherChoices().map(x=>{const courses=x.sheet.years.map(y=>courseNames[Number(y)-1]).join('–');return '<option value="'+esc(JSON.stringify([x.index,x.name]))+'" '+(currentMotherChoice()===JSON.stringify([x.index,x.name])?'selected':'')+'>'+esc(x.name+' · '+courses+' d’ESO')+'</option>';}).join('');return '<label>Matèria mare per al currículum de referència<select data-key="motherChoice"><option value="">Selecciona la matèria mare</option>'+choices+'</select></label>';}
function first(){
  if(identification) return '<article class="grid">'+[['teacher','Professorat responsable'],['academic','Curs acadèmic'],['centre','Centre'],['centreCode','Codi del centre'],['town','Municipi'],['code','Codi documental (si en tens)']].map(a=>field(...a)).join('')+'</article>';
  const subjects=[...new Set(sheetsForCourse().flatMap(sheet=>sheet.names))].sort((a,b)=>a.localeCompare(b,'ca'));
  const subjectOptions=subjects.map(name=>'<option value="'+esc(name)+'" '+(s.subject===name?'selected':'')+'>'+esc(name)+'</option>').join('')+(s.stage==='ESO'?'<option value="'+CENTER_OPTATIVE+'" '+(isCenterOptative()?'selected':'')+'>Optativa</option>':'');
  const optative=isCenterOptative()?'<article class="optative-fields"><h2>Optativa pròpia del centre</h2><p>El curs seleccionat ja identifica l’alumnat. Tria una matèria mare per carregar-ne el currículum; prepararem una proposta didàctica de quatre mesos i seqüenciarem les '+saLabel()+' amb dates automàtiques.</p><div class="grid">'+field('optativeName','Nom de l’optativa')+motherSelect()+'</div><small>Durada de la proposta: 4 mesos lectius. Les dates de les '+saLabel()+' són orientatives i es poden ajustar al pas 5.</small></article>':'';
  return '<article class="grid">'+select('stage','Estudis',['ESO','BATX'])+select('year','Curs',s.stage==='ESO'?['1r','2n','3r','4t']:s.stage==='BATX'?['1r','2n']:[])+ '<label>Matèria<select data-key="subject"><option value="">Selecciona</option>'+subjectOptions+'</select></label>'+field('hours','Hores setmanals','number')+'</article>'+optative+(curriculumWarning()?'<p class="weight-error">'+esc(curriculumWarning())+'</p>':'');
}
function topics(){
  const history = !isCenterOptative() && s.stage==='ESO' && loadedSheet?.sheet==='Geog. i Hist. 1i2';
  const orientated=!isCenterOptative()&&s.stage==='ESO'&&profiles.some(p=>p[3]&&p[4]);
  function topicCard(profile,index){
    const label=usesUnits()?(index+1)+'. '+profile[0]:profile[0];
    const active=selectedTopics.has(index);
    return '<div class="topic-card">'+check('data-topic="'+index+'"',active,label)
      +(usesUnits()&&profile[9]?.summary?'<small>'+esc(profile[9].summary)+'</small>':'')
      +(profile[5]?'<small class="essential-tag">Essencial</small>':'')
      +(profile[6]?'<small class="source-page">p. '+profile[6]+'</small>':'')
      +(profile[8]==='aproximada'?'<small class="source-page">Saber proposat per aproximació</small>':'')
      +(profile[8]==='sense-coincidencia'?'<small class="weight-error">Sense saber coincident</small>':'')
      +(active?topicSaberControls(index,true):'')+'</div>';
  }
  const blocks=[['Reptes del món actual',0,9],['Societats i territoris',9,24],['Compromís cívic',24,34]];
  let cards;
  if(orientated){
    const byYear=new Map();
    profiles.forEach((profile,index)=>{
      const year=profile[3],block=profile[4],section=profile[7]||block;
      if(!byYear.has(year))byYear.set(year,new Map());
      if(!byYear.get(year).has(block))byYear.get(year).set(block,new Map());
      if(!byYear.get(year).get(block).has(section))byYear.get(year).get(block).set(section,[]);
      byYear.get(year).get(block).get(section).push([profile,index]);
    });
    const sectionCard=(section,entries)=>{
      const ids=entries.map(([,i])=>i),chosen=ids.filter(i=>selectedTopics.has(i)).length;
      const essentials=entries.filter(([p])=>p[5]).length;
      return '<div class="orientation-topic"><div class="orientation-topic-head"><label class="orientation-topic-select"><input type="checkbox" data-topic-group="'+ids.join(',')+'" '+(chosen===ids.length?'checked':'')+'> <strong>'+esc(section)+'</strong></label><small data-group-count>'+chosen+' de '+ids.length+' triats'+(essentials?' · '+essentials+' essencials':'')+'</small></div>'+
        '<details class="orientation-items" '+(chosen?'open':'')+'><summary>Veure i ajustar els continguts</summary><div>'+entries.map(([p,i])=>topicCard(p,i)).join('')+'</div></details></div>';
    };
    const group=year=>[...byYear.get(year)].map(([block,sections])=>{
      const entries=[...sections.values()].flat();
      return '<details class="box orientation-block" '+(entries.some(([,i])=>selectedTopics.has(i))?'open':'')+'><summary>'+esc(block)+' · '+sections.size+' propostes</summary><div>'+[...sections].map(([section,items])=>sectionCard(section,items)).join('')+'</div></details>';
    }).join('');
    cards=group(s.year[0])+[...byYear.keys()].filter(y=>y!==s.year[0]).map(y=>'<details class="box other-course" '+(profiles.some((p,i)=>p[3]===y&&selectedTopics.has(i))?'open':'')+'><summary>Continguts orientats a '+esc(courseNames[Number(y)-1])+' d’ESO</summary><div>'+group(y)+'</div></details>').join('');
  }else cards=history?blocks.map(([name,start,end])=>box(name+' · '+(end-start)+' continguts',profiles.slice(start,end).map((p,i)=>topicCard(p,start+i)).join(''))).join(''):profiles.map(topicCard).join('');
  const esoInfo=s.stage==='ESO'&&(!s.sa.length||s.esoPlan)?'<p>'+esc(loadedSubject)+' · '+(isCenterOptative()?'Optativa quadrimestral · '+esc(displaySubject()):esc(s.year)+' d’ESO')+'</p>'+
    '<p>Tria els continguts i ajusta els sabers. Et proposarem <strong>'+(isCenterOptative()?'4 SA per als quatre mesos':'6 SA, dues per trimestre')+'</strong>. Podràs modificar-les, ordenar-les o fusionar-les.</p>'+
    '<button type="button" data-all-eso>'+(orientated?'Selecciona els continguts de '+esc(s.year):'Selecciona tots els continguts')+'</button>'+
    (!isCenterOptative()&&!orientated&&typeof orientacionsESO!=='undefined'&&orientacionsESO[curriculumSubject()]?'<p>Aquest curs no té orientacions específiques. Et mostrem el catàleg general.</p>':'')+
    (orientated?'<p>Pots afegir continguts d’altres cursos o escriure’n de propis.</p><label>Cerca un contingut<input data-topic-filter type="search" placeholder="Escriu una paraula clau"></label>':''):'';
  const info=usesUnits()?'<p>Et proposem '+profiles.length+' unitats didàctiques. Tria les que treballaràs i ajusta els sabers. Les hores es repartiran segons el pes de cada unitat.</p><button type="button" data-all-units>Selecciona les '+profiles.length+' unitats</button>':esoInfo||'<p>'+esc(loadedSubject)+' · '+coverage()+'. Tria els continguts que treballaràs. Et proposarem les '+saLabel()+' amb els sabers marcats i la durada estimada.'+(isCenterOptative()?'<br><strong>Optativa:</strong> '+esc(displaySubject())+' · <strong>Matèria mare:</strong> '+esc(s.motherSubject)+' · <strong>Durada:</strong> quatre mesos.':'')+(s.stage==='ESO'&&typeof orientacionsESO!=='undefined'&&orientacionsESO[curriculumSubject()]?' Aquest curs no té una proposta específica al PDF disponible.':'')+'</p>';
  return '<article><h2>Quins continguts treballaràs a '+esc(s.year)+' de '+esc(s.stage)+'?</h2>'+info+cards+[...customTopics].map(customTopicRow).join('')+'<button id="add-topic" type="button">+ Afegeix un contingut propi</button></article>';
}
function duration(){
  if(secondYearUnits()){
    const reserve=s.reviewWeek?Number(s.hours):0;
    return '<article><h2>Temps lectiu de segon</h2>'
      +'<p>Et proposem 30 setmanes amb un tercer trimestre més curt. Ajusta la previsió al calendari del centre.</p>'
      +'<div class="grid">'+field('weeks','Setmanes lectives estimades','number')
      +'<label>Hores de marge per a imprevistos<input type="number" min="0" data-buffer value="'+esc(s.margin===''?'':Number(s.margin)-reserve)+'"></label></div>'
      +check('data-review-week',s.reviewWeek,'Reservar una setmana final per al repàs o les PAU ('+s.hours+' h)')
      +'<p id="metric" aria-live="polite"></p></article>';
  }
  return '<article><h2>'+(isCenterOptative()?'Proposta de quatre mesos':'Proposta automàtica')+'</h2>'+(isCenterOptative()?'<p>La durada és de quatre mesos lectius (17 setmanes). Les hores disponibles es calculen automàticament.</p>':'')+'<p id="metric"></p>'+box('Modificar la previsió','<div class="grid">'+(isCenterOptative()?'':field('weeks','Setmanes estimades','number'))+field('margin','Hores de marge','number')+'</div>')+'</article>';}
function compet(){
  const intro='<p>'+esc(displaySubject())+(isCenterOptative()?' · Matèria mare: '+esc(s.motherSubject):'')+' · '+coverage()+(curriculumActiu===loadedSheet?' · Dades del buidatge curricular':'')+' · '+esc(s.bib.split('\n')[0])+' <a href="'+esc(font)+'" target="_blank" rel="noopener">Currículum XTEC</a></p>';
  const guidance=s.stage==='BATX'?'<p>Les frases per a l’alumnat i les agrupacions de sabers són propostes editables del buidatge.</p>':'';
  const cards=curriculumActiu.ces.map((c,i)=>'<article>'+check('data-ce="'+i+'"',s.ce[i],c.id+' · '+c.text)+box('Consultar i seleccionar criteris',c.criteria.map((v,j)=>
    check('data-criterion="'+i+','+j+'"',s.criteria[i][j],s.criterionTexts[i][j])
  ).join(''))+'</article>').join('');
  return intro+guidance+'<p id="metric"></p>'+cards;
}
function saField(i,k,label,type){return '<label>'+label+'<input data-sa="'+i+'" data-prop="'+k+'" type="'+type+'" value="'+esc(s.sa[i][k])+'"></label>';}
function saCompetencies(i){
  const selected=s.sa[i].competenciaIds||[];
  return box('Competències d’aquesta '+saLabel()+' ('+selected.length+')', '<p>Marca les competències treballades en aquesta '+(usesUnits()?'unitat':'situació')+'. Es desaran al projecte per a la Programació.</p>'+curriculumActiu.ces.map((c,j)=>s.ce[j]?check('data-sa-ce="'+i+','+j+'"',selected.includes(c.id),c.id+' · '+c.text):'').join(''));
}
function proposalsFor(a){
  // Els projectes anteriors ja incorporaven el repte al Word.
  return a.proposals??=[{text:a.challenge||'',selected:!!a.challenge}];
}
function proposalCards(a,i){
  if(!usesUnits())return '';
  return '<div class="ud-proposals">'+proposalsFor(a).map((p,j)=>{
    const key=i+','+j;
    return '<div class="ud-proposal"><label><input type="checkbox" data-proposal="'+key+'" '+(p.selected?'checked':'')+'> Incloure la SA a la Programació</label>'+
      '<p>'+esc(p.text||'Escriu una situació d’aprenentatge pròpia.')+'</p>'+
      '<details><summary>'+(p.text?'Editar proposta':'Escriure una SA')+'</summary><label>Situació d’aprenentatge<textarea rows="5" data-challenge="'+key+'">'+esc(p.text)+'</textarea></label></details></div>';
  }).join('')+'</div>';
}
function proposalHeader(){
  return '<div class="ud-head"><h2>Unitats didàctiques</h2><div><h2>Situacions d’aprenentatge</h2><div class="row"><button type="button" data-bulk="yes">Seleccionar totes</button><button type="button" data-bulk="no">Desmarcar totes</button></div><small id="ud-count" role="status"></small></div></div>';
}
function countProposals(){
  const count=q('ud-count');
  if(!usesUnits()||!count)return;
  const items=s.sa.flatMap(proposalsFor);
  count.textContent=items.filter(p=>p.selected).length+' de '+items.length+' SA seleccionades';
}
root.addEventListener('click',event=>{
  if(!event.target.dataset.bulk||!usesUnits())return;
  const checked=event.target.dataset.bulk==='yes';
  root.querySelectorAll('#sa-card-list [data-proposal]').forEach(input=>{
    const [i,j]=input.dataset.proposal.split(',');
    const p=s.sa[i].proposals[j];
    input.checked=p.selected=checked&&!!p.text.trim();
  });
  countProposals();
});
root.addEventListener('input',event=>{
  const el=event.target,key=el.dataset.proposal||el.dataset.challenge;
  if(!key||!usesUnits())return;
  const [i,j]=key.split(','),p=s.sa[i].proposals[j],card=el.closest('.ud-proposal');
  if(el.dataset.challenge){
    p.text=el.value;
    card.querySelector('p').textContent=p.text||'Escriu una situació d’aprenentatge pròpia.';
    if(!p.text.trim())card.querySelector('input').checked=p.selected=false;
  }else{
    p.selected=el.checked;
    if(p.selected&&!p.text.trim()){
      card.querySelector('details').open=true;
      card.querySelector('textarea').focus();
    }
  }
  countProposals();
});
function situationHeading(a,i){
  const term=s.esoPlan&&!isCenterOptative()&&s.sa.length===6
    ?['1r','2n','3r'][a.fixedTerm?Number(a.trim)-1:Math.floor(i/2)]+' trimestre · ':'';
  return saLabel()+' '+(i+1)+' · '+term+a.title;
}
function situations(){
  if(choosingTopics)return topics();
  const cards=s.sa.map((a,i)=>'<div class="sa-merge-row" role="listitem" data-sa-order="'+i+'"><div class="sa-card-tools"><button type="button" class="sa-drag-handle" data-sa-drag="'+i+'" aria-label="Moure '+saLabel()+' '+(i+1)+' · '+esc(a.title)+'" aria-describedby="sa-order-help" title="Arrossega per canviar l’ordre"><span aria-hidden="true">⠿</span></button><label class="sa-merge-pick"><input type="checkbox" data-merge-sa="'+i+'" '+(selectedMergeSA.has(i)?'checked':'')+'><span class="sr-only">Seleccionar '+saLabel()+' '+(i+1)+' per fusionar</span></label></div>'+
    '<details class="box" '+(a.manual&&(!a.sab.length||!(a.hours>0))||a.unmatchedTexts?.length&&!a.unmatchedResolved?'open':'')+'><summary>'+esc(situationHeading(a,i))+'</summary><div>'+
    (a.manual?'<p>Sense coincidència al catàleg. Selecciona els sabers i indica les hores d’aquesta '+saLabel()+'.</p>':a.esoOrigin?'<p>Pots ajustar els sabers, les competències i la durada d’aquesta SA.</p>':a.orientationGroup?'<p>Proposta basada en els continguts orientats al curs. Pots ajustar les hores i els sabers.</p>':a.sourceTitle?'<p>Sabers i durada proposats a partir del títol. Pots ajustar-los.</p>':'')+
    (a.contentTexts?.length&&(a.esoOrigin||a.contentTexts.length>1)?box('Continguts integrats ('+a.contentTexts.length+')','<ul>'+a.contentTexts.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'):'')+
    (a.unmatchedTexts?.length?'<p class="weight-error">'+a.unmatchedTexts.length+' continguts sense correspondència clara. Comprova els sabers i les hores d’aquesta '+saLabel()+'.</p><label><input type="checkbox" data-unmatched-confirm="'+i+'" '+(a.unmatchedResolved?'checked':'')+'> He comprovat que els sabers marcats cobreixen aquests continguts.</label>':'')+
    saField(i,'title','Títol','text')+saField(i,'hours','Durada (h)','number')+
    box('Seleccionar sabers ('+a.sab.length+')',curriculumActiu.sab.map((v,j)=>check('data-saber="'+i+','+j+'"',a.sab.includes(j),v)).join(''))+
    saCompetencies(i)+'<p class="sa-summary" data-summary="'+i+'">'+esc(fitxaResum(a,curriculumActiu,curriculumSubject()))+'</p><div class="row"><button data-action="up" data-i="'+i+'">↑ Pujar</button><button data-action="down" data-i="'+i+'">↓ Baixar</button><button data-action="remove" data-i="'+i+'">Eliminar '+saLabel()+'</button></div></div></details>'+proposalCards(a,i)+'</div>').join('');
  return '<p>Proposta didàctica editable · '+esc(displaySubject())+' · '+esc(s.year)+' de '+esc(s.stage)+(isCenterOptative()?' · proposta de 4 mesos':'')+'</p><p id="metric"></p><p id="sa-order-help">Arrossega les targetes pel botó ⠿ per canviar-ne l’ordre. Amb el teclat, enfoca aquest botó i fes servir les fletxes amunt i avall.</p>'+(usesUnits()?proposalHeader():'')+'<div id="sa-card-list" role="list" aria-label="'+(usesUnits()?'Unitats didàctiques':'Situacions d’aprenentatge')+'">'+cards+'</div>'+
    '<div class="row"><button data-action="add">Afegir '+saLabel()+'</button><button id="merge-sa" data-action="merge" '+(selectedMergeSA.size<2?'disabled':'')+'>Fusionar '+saLabel()+'</button></div>';
}
function mergeSituations(){
  const indexes=[...selectedMergeSA].filter(i=>i>=0&&i<s.sa.length).sort((a,b)=>a-b);
  if(indexes.length<2)return;
  if(s.esoPlan)s.esoPlan.edited=true;
  const parts=indexes.map(i=>s.sa[i]),first=parts[0];
  const titles=parts.map(a=>a.title.trim()).filter(Boolean);
  const summary=titles.slice(0,2).map(t=>t.replace(/^(?:Explorem|Investiguem|Dissenyem|Construïm|Programem|Preparem|Publiquem):?\s*/i,'').replace(/[.!?]+$/,''));
  const proposed='Projecte integrat: '+summary.join(' · ')+(titles.length>2?' i altres continguts':'');
  const contentTexts=[...new Set(parts.flatMap(a=>a.contentTexts?.length?a.contentTexts:[a.sourceTitle||profiles[a.topic]?.[0]||a.title]))];
  const merged={...first,esoOrigin:undefined,autoHours:undefined,hoursBudget:undefined,id:crypto.randomUUID(),title:proposed.slice(0,180),topic:undefined,orientationGroup:undefined,
    sourceTopics:[...new Set(parts.flatMap(a=>a.sourceTopics??(a.topic===undefined?[]:[a.topic])))],
    ...(s.stage==='ESO'?{summaryGroups:parts.flatMap(a=>Array.isArray(a.summaryGroups)?a.summaryGroups:[a.sab])}:{}),
    proposals:usesUnits()?parts.flatMap(proposalsFor):undefined,challenge:undefined,
    sourceTitle:contentTexts.join('\n'),contentTexts,
    unmatchedTexts:[...new Set(parts.flatMap(a=>a.unmatchedTexts||[]))],
    unmatchedResolved:parts.every(a=>!a.unmatchedTexts?.length||a.unmatchedResolved),
    hours:parts.reduce((sum,a)=>sum+Number(a.hours||0),0),
    sab:[...new Set(parts.flatMap(a=>a.sab))].sort((a,b)=>a-b),
    competenciaIds:[...new Set(parts.flatMap(a=>a.competenciaIds||[]))],
    manual:parts.every(a=>a.manual),fixedDate:false,fixedTerm:false};
  s.sa=s.sa.filter((_,i)=>!selectedMergeSA.has(i));
  s.sa.splice(indexes[0],0,merged);
  selectedMergeSA.clear();
}
function calculateSequence() {
  if(isCenterOptative()){
    const firstWeek=new Date(s.quatrimestreStart+'T00:00:00Z');firstWeek.setUTCDate(firstWeek.getUTCDate()+((8-firstWeek.getUTCDay())%7));
    const start=firstWeek.getTime(),weekMs=7*86400000;
    let usedHours=0;
    for(const sa of s.sa){
      const proposed=new Date(start+Math.floor(usedHours/Number(s.hours))*weekMs).toISOString().slice(0,10);
      sa.termHours=[Number(sa.hours)||0,0,0];sa.earliest=proposed;sa.quatrimestre=null;sa.trim=null;
      if(!sa.fixedDate)sa.date=proposed;
      usedHours+=Number(sa.hours)||0;
    }
    return;
  }
  const year = Number(s.academic.slice(0,4));
  const weekMs = 7 * 86400000;
  const anchorDates = [
    new Date(Date.UTC(year,8,14)),
    new Date(Date.UTC(year+1,0,11)),
    new Date(Date.UTC(year+1,3,6))
  ];
  const anchors = anchorDates.map(date=>date.getTime()-((date.getUTCDay()+6)%7)*86400000);
  const totalHours=planned();
  const base=Math.floor(totalHours/3);
  // A segon, 11 + 11 + 8 setmanes orientatives. El repàs surt del tram final.
  const limits=secondYearUnits()
    ?weightedHours([11,11,Math.max(1,8-(s.reviewWeek?30/Number(s.weeks):0))],Math.round(totalHours))
    :[base,base,base];
  if(!secondYearUnits())for(let extra=0;extra<totalHours-3*base;extra++) limits[extra%3]++;
  if(s.stage==='ESO'&&s.esoPlan&&s.sa.length===6){
    // En moure les targetes, cada parella ocupa el seu trimestre.
    for(let i=0;i<3;i++)limits[i]=Number(s.sa[2*i].hours)+Number(s.sa[2*i+1].hours);
  }
  const used=[0,0,0];
  let trimester=0;
  for (const sa of s.sa) {
    const allocation=[0,0,0];
    let remaining=Number(sa.hours);
    while(remaining>0 && trimester<3){
      if(used[trimester]>=limits[trimester] && trimester<2){trimester++;continue;}
      const amount=trimester===2?remaining:Math.min(remaining,limits[trimester]-used[trimester]);
      allocation[trimester]+=amount;
      used[trimester]+=amount;
      remaining-=amount;
    }
    const first=allocation.findIndex(value=>value>0);
    const term=first<0?0:first;
    const before=used[term]-allocation[term];
    const proposed=new Date(anchors[term]+Math.floor(before/Number(s.hours))*weekMs).toISOString().slice(0,10);
    sa.termHours=allocation;
    sa.earliest = proposed;
    if (!sa.fixedDate) sa.date = proposed;
    if (!sa.fixedTerm) sa.trim=term+1;
  }
}
function refreshSequenceInputs() {
  calculateSequence();
  for (const input of root.querySelectorAll('[data-sa]')) {
    const sa = s.sa[input.dataset.sa];
    input.value = sa[input.dataset.prop];
  }
}
function sequence(){
  calculateSequence();
  if(isCenterOptative())return '<p>La proposta cobreix quatre mesos lectius. Les dates d’inici de les '+saLabel()+' són propostes automàtiques; ajusta-les si el calendari del centre ho demana.</p><article class="term-summary"><h2>Planificació de 4 mesos</h2><p>'+planned()+' h planificades · '+(total()-s.margin)+' h disponibles</p></article>'+s.sa.map((a,i)=>'<article><h2>'+saLabel()+' '+(i+1)+' · '+esc(a.title)+'</h2><p>'+esc(a.hours)+' h · data proposada: '+esc(a.date)+'</p><div class="grid">'+saField(i,'date','Data d’inici','date')+'</div>'+(a.fixedDate?'<button data-action="auto-date" data-i="'+i+'">Restablir la proposta</button>':'')+'</article>').join('');
  const totals=[0,0,0];s.sa.forEach(sa=>sa.termHours.forEach((hours,i)=>totals[i]+=hours));
  const reviewNote=secondYearUnits()&&s.reviewWeek?'<p>La setmana final de repàs ('+esc(s.hours)+' h) ja està descomptada de les hores de les UD.</p>':'';
  return reviewNote+'<p>Proposta orientativa segons les hores planificades. Les '+saLabel()+' poden continuar d’un trimestre al següent. Ajusta les dates al calendari del centre.</p><article class="term-summary"><h2>Hores per trimestre</h2><div class="grid">'+totals.map((hours,i)=>'<p><strong>'+['1r','2n','3r'][i]+' trimestre</strong><br>'+hours+' h</p>').join('')+'</div></article>'+s.sa.map((a,i)=>'<article><h2>'+saLabel()+' '+(i+1)+' · '+esc(a.title)+'</h2><p>'+a.termHours.map((hours,term)=>hours?hours+' h al '+['1r','2n','3r'][term]+' trimestre':'').filter(Boolean).join(' · ')+'</p><div class="grid"><label>Trimestre d’inici<select data-sa="'+i+'" data-prop="trim">'+opts([1,2,3],a.trim)+'</select></label>'+saField(i,'date','Data d’inici','date')+'</div>'+(a.fixedDate||a.fixedTerm?'<button data-action="auto-date" data-i="'+i+'">Restablir la proposta</button>':'')+'</article>').join('');
}
const area=(key,label)=>'<label>'+label+'<textarea data-key="'+key+'">'+esc(s[key])+'</textarea></label>';
function evaluation(){
  const choices=[
    ['practical','Projectes i activitats pràctiques'],
    ['balanced','Avaluació equilibrada'],
    ['custom','Configuració personalitzada']
  ];
  const cards=choices.map(([id,label])=>'<button type="button" class="evaluation-choice" data-preset="'+id+'" aria-pressed="'+(evaluationPreset===id)+'">'+label+'</button>').join('');
  const sliders=instruments.map((name,i)=>'<div class="weight-row"><label for="weight-range-'+i+'">'+esc(name)+'</label><input id="weight-range-'+i+'" type="range" min="0" max="100" step="1" data-weight="'+i+'" value="'+esc(s.weights[i])+'"><label class="weight-value" for="weight-number-'+i+'"><input id="weight-number-'+i+'" type="number" min="0" max="100" step="1" data-weight="'+i+'" value="'+esc(s.weights[i])+'"> %</label></div>').join('');
  const segments=instruments.map((name,i)=>'<span class="weight-segment segment-'+i+'" data-segment="'+i+'" title="'+esc(name)+'"></span>').join('');
  return '<article><h2>Proposta de qualificació</h2><div class="evaluation-choices" role="group" aria-label="Model d’avaluació">'+cards+'</div><div class="weight-chart" role="img" aria-label="Distribució dels instruments d’avaluació">'+segments+'</div><p id="metric" role="status"></p>'+sliders+box('Com s’avaluarà i es recuperarà?',area('assessment','Avaluació i retroacció')+area('recovery','Recuperació'))+'</article>';
}
let evaluationPreset='practical';
function setEvaluationPreset(preset){
  evaluationPreset=preset;
  if(preset==='practical')s.weights=[30,30,10,30,0];
  if(preset==='balanced')s.weights=[25,25,20,20,10];
  root.querySelectorAll('[data-preset]').forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.preset===preset)));
  root.querySelectorAll('[data-weight]').forEach(input=>input.value=s.weights[input.dataset.weight]);
  updateWeightChart();
}
function updateWeightChart(){
  if(step!==5)return;
  const sum=s.weights.reduce((total,value)=>total+Number(value||0),0);
  root.querySelectorAll('[data-segment]').forEach(segment=>{
    const weight=Number(s.weights[segment.dataset.segment]);
    segment.style.width=Math.max(0,Math.min(100,weight))+'%';
  });
  const metric=q('metric');
  metric.textContent='Total: '+sum+' %'+(sum===100?' · Distribució completa':sum<100?' · Falten '+(100-sum)+' punts':' · Sobren '+(sum-100)+' punts');
  metric.classList.toggle('weight-error',sum!==100);
  q('forward').disabled=sum!==100;
}
function rows(){
  return {CE:curriculumActiu.ces.flatMap((c,i)=>s.ce[i]?[[c.id,c.textAlumnat,c.criteria.flatMap((original,j)=>{
    if(!s.criteria[i][j])return [];
    const code=s.criterionTexts[i][j].match(/^\s*\d+(?:\.\d+)+/)?.[0].trim()||original.match(/^\s*\d+(?:\.\d+)+/)?.[0].trim()||'Sense número';
    return [code];
  }).join(', ')]]:[]),SA:s.sa.map((a,i)=>[saLabel()+' '+(i+1)+' · '+a.title,fitxaResum(a,curriculumActiu,curriculumSubject()),a.hours+' h']),SEQ:s.sa.map((a,i)=>[isCenterOptative()?'4 mesos':a.trim,i+1,a.title,a.date]),EVAL:instruments.map((v,i)=>[v,s.weights[i]+' %'])};
}
function previewPanel(){
  return '<details class="box fitxa-preview"><summary>Vista prèvia del Word</summary>'+
    '<div><p>Contingut de la plantilla sense l’índex automàtic. Els salts de pàgina i els marges poden variar al Word.</p>'+
    '<div class="fitxa-paper" id="word-preview"></div></div></details>';
}
function updatePreview(){
  const panel=root.querySelector('.fitxa-preview');
  if(panel?.open)q('word-preview').innerHTML=fitxaPreview(wordState(),rows());
}
root.addEventListener('toggle',event=>{
  if(event.target.matches?.('.fitxa-preview'))updatePreview();
},true);
function review(){return (typeof saveFitxaProject==='function'?'<p>Pots descarregar el Word i el projecte JSON junts, o només el Word.</p><button type="button" id="word-only">Descarrega només Word (.docx)</button>':'')+'<article>'+area('bib','Bibliografia i documentació de referència')+'</article>'+previewPanel()+box('Identificació i durada',firstSummary())+Object.entries(rows()).map(([k,r])=>box(({CE:'Competències i criteris',SA:'Relació de sabers a cada SA',SEQ:'Seqüenciació',EVAL:'Avaluació i recuperació'})[k],r.map(row=>'<p>'+row.map(esc).join(' · ').replaceAll('\n','<br>')+'</p>').join('')+(k==='EVAL'?'<p>'+esc(s.assessment)+'</p><p>'+esc(s.recovery)+'</p>':''))).join('')+'<p id="metric"></p>';}
function firstSummary(){return [displaySubject(),s.year+' '+s.stage,s.academic,isCenterOptative()?'Matèria mare: '+s.motherSubject:'',isCenterOptative()?'Proposta de 4 mesos':'',s.teacher,s.centre,s.town,total()+(isCenterOptative()?' h estimades en quatre mesos lectius':' h anuals estimades')].filter(Boolean).map(esc).join(' · ');}
function saberCoverage(){
  // L'univers de la tria és el del docent, no tot el bloc pluriennal.
  const texts=ids=>new Set(ids.map(i=>curriculumActiu.sab[i]).filter(Boolean));
  const planned=texts(s.sa.flatMap(a=>a.sab));
  const chosen=texts([...selectedTopics].flatMap(selectedSabersForTopic));
  const assigned=[...chosen].filter(t=>planned.has(t)).length;
  return {assigned,selected:chosen.size,extra:planned.size-assigned,
    available:new Set(curriculumActiu.sab).size-chosen.size-(planned.size-assigned)};
}
function coverageLabel(){
  const {assigned,selected,extra,available}=saberCoverage();
  return 'Sabers seleccionats assignats: '+assigned+' de '+selected+
    (extra?' · Afegits directament a les '+saLabel()+': '+extra:'')+
    ' · Altres sabers disponibles al catàleg: '+available;
}
function metrics(){const m=q('metric');if(!m)return;
const coverage=step===3||step===6?coverageLabel():'';
m.textContent=({1:total()+(isCenterOptative()?' h estimades en quatre mesos lectius':' h anuals estimades')+' · '+(total()-s.margin)+' h distribuïbles · '+s.margin+' h de marge',2:s.ce.filter(Boolean).length+' competències seleccionades',3:planned()+' h planificades · '+(total()-s.margin)+' h disponibles · '+coverage,6:coverage+' · Diferència d’hores respecte de la previsió: '+(total()-s.margin-planned())})[step]||'';updateWeightChart();}
const screens=[first,duration,compet,situations,sequence,evaluation,review];
function draw(){root.classList.toggle('ud-layout',step===3&&!choosingTopics&&usesUnits());q('forward').disabled=false;q('count').textContent='Pas '+(step+1)+' de 7';root.querySelector('progress').value=step+1;q('screen').innerHTML='<h1>'+(step===0&&identification?'Identificació del document':(usesUnits()&&step===4?'Quan començarà cada unitat?':titles[step]))+'</h1>'+screens[step]();q('notice').textContent='';q('back').hidden=!step&&identification;q('forward').textContent=step===3&&choosingTopics?'Proposar '+saLabel()+' i sabers →':step===6?(typeof saveFitxaProject==='function'?'Descarrega Word i projecte (.zip)':'Descarregar Word (.docx)'):step?'Acceptar i continuar →':'Continuar →';q('screen').classList.remove('enter');void q('screen').offsetWidth;q('screen').classList.add('enter');q('screen').querySelectorAll('article, details.box, label.pick').forEach((card,index)=>{card.classList.add('card-enter');card.style.setProperty('--card-delay',Math.min(index,8)*35+'ms');});q('screen').querySelectorAll('.orientation-topic').forEach(updateOrientationGroup);metrics();if(step===3&&!choosingTopics)countProposals();}
function showNext(action){
  const change=()=>{action();draw();};
  if(document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.startViewTransition(change);
  } else {
    change();
  }
}
function valid(i){
  if(i===3&&usesUnits()&&(planned()>total()-Number(s.margin)||s.sa.some(a=>a.autoHours&&a.hours===0)))return 'No hi ha prou hores per a totes les unitats. Ajusta la durada, la selecció o el marge.';
  if(i===3&&usesUnits()&&s.sa.some(a=>proposalsFor(a).some(p=>p.selected&&!p.text.trim())))return 'Escriu el text de la SA seleccionada o desmarca-la.';
  if(i===0&&(!s.stage||!s.year||!s.subject||!(Number(s.hours)>0)||!/^\d{4}[–-]\d{4}$/.test(s.academic)||Number(s.academic.slice(-4))!==Number(s.academic.slice(0,4))+1))return 'Selecciona estudis, curs i matèria, indica les hores i comprova el curs acadèmic.';
  if(i===0&&isCenterOptative()&&(s.stage!=='ESO'||!s.optativeName.trim()||!s.motherSubject||!s.motherSheet||loadedSheet?.sheet!==s.motherSheet||!validFourMonthPeriod(s.quatrimestreStart,s.quatrimestreEnd)))return 'Completa el nom de l’optativa i selecciona la matèria mare; la durada de quatre mesos es configura automàticament.';
  if(i===0&&isCenterOptative()&&(s.quatrimestreStart<s.academic.slice(0,4)+'-09-01'||s.quatrimestreEnd>s.academic.slice(-4)+'-08-31'))return 'La proposta de quatre mesos ha de quedar dins del curs acadèmic seleccionat.';
  if(i===0&&curriculumWarning())return curriculumWarning();
  if(i===1&&secondYearUnits()&&(!Number.isInteger(Number(s.weeks))||!Number.isInteger(Number(s.margin))||!Number.isInteger(total())||Number(s.margin)<(s.reviewWeek?Number(s.hours):0)))return 'Comprova les setmanes i el marge. La previsió ha de donar hores senceres.';
  if(i===1&&(!(s.weeks>0)||s.margin===''||s.margin<0||s.margin>=total()))return 'Comprova les setmanes i el marge disponible.';
  if(i===2&&!s.ce.some(Boolean))return 'Selecciona almenys una competència.';
  if(i===3&&s.sa.some(a=>a.manual&&(!a.sab.length||!(a.hours>0))))return 'A les '+saLabel()+' sense coincidència, selecciona els sabers i indica la durada.';
  if(i===3&&s.sa.some(a=>a.unmatchedTexts?.length&&!a.unmatchedResolved))return 'Comprova els sabers de les '+saLabel()+' amb continguts sense correspondència clara.';
  if(i===3&&s.sa.some(a=>!Number.isInteger(Number(a.hours))))return 'Les hores de cada '+saLabel()+' han de ser enteres.';
  if(i===3&&(!s.sa.length||s.sa.some(a=>!a.title.trim()||!(a.hours>0))))return 'Cada '+saLabel()+' necessita un títol i una durada positiva.';
  if(i===3){
    const issue=FitxaProjecte.curricularIssue(
      s.sa.map(a=>({titol:a.title,saberIds:a.sab,competenciaIds:a.competenciaIds||[]})),
      curriculumActiu.ces.flatMap((c,j)=>s.ce[j]?[{id:c.id,criteris:s.criteria[j].filter(Boolean)}]:[]),saLabel());
    if(issue)return issue;
  }
  if(i===3&&s.esoPlan&&planned()>total()-s.margin)return 'Les SA superen les hores disponibles. Ajusta la durada o el marge.';
  if(i===3&&isCenterOptative()&&planned()>total()-Number(s.margin))return 'La suma d’hores de les '+saLabel()+' supera les hores disponibles en aquests quatre mesos lectius.';
  if(i===4&&isCenterOptative()&&s.sa.some((a,j)=>!a.date||a.date<s.quatrimestreStart||a.date>s.quatrimestreEnd||j&&a.date<s.sa[j-1].date||a.fixedDate&&a.date<a.earliest))return 'Comprova que totes les dates quedin dins dels quatre mesos planificats i respectin l’ordre de les '+saLabel()+'.';
  if(i===4&&!isCenterOptative()&&s.sa.some((a,j)=>j>0&&a.fixedDate&&a.date<a.earliest))return 'Una data manual se solapa amb les hores de la '+saLabel()+' anterior. Revisa la durada o la data.';
  if(i===4&&!isCenterOptative()&&s.sa.some((a,j)=>!a.date||a.date<s.academic.slice(0,4)+'-09-01'||a.date>s.academic.slice(-4)+'-08-31'||j&&(a.date<s.sa[j-1].date||Number(a.trim)<Number(s.sa[j-1].trim))))return 'Comprova les dates, els trimestres i l’ordre de les '+saLabel()+'.';
  if(i===5&&(s.weights.some(v=>v===''||!Number.isFinite(+v)||+v<0)||Math.abs(s.weights.reduce((a,v)=>a+Number(v),0)-100)>1e-8))return 'Els pesos han de ser positius o zero i sumar el 100 %.';
  return '';
}
function setTopicSelected(id,checked,card){
  if(checked)selectedTopics.add(id);else selectedTopics.delete(id);
  if(!card)return;
  const control=card.querySelector('[data-topic]');if(control)control.checked=checked;
  let details=card.querySelector('[data-topic-sabers]');
  if(checked&&!details){card.insertAdjacentHTML('beforeend',topicSaberControls(id,true));details=card.querySelector('[data-topic-sabers]');}
  if(details){details.hidden=!checked;if(checked)details.open=true;}
}
function updateOrientationGroup(card){
  const ids=card.querySelector('[data-topic-group]').dataset.topicGroup.split(',').map(Number);
  const chosen=ids.filter(id=>selectedTopics.has(id)).length;
  const control=card.querySelector('[data-topic-group]');
  control.checked=chosen===ids.length;control.indeterminate=chosen>0&&chosen<ids.length;
  const essentials=ids.filter(id=>profiles[id]?.[5]).length;
  card.querySelector('[data-group-count]').textContent=chosen+' de '+ids.length+' triats'+(essentials?' · '+essentials+' essencials':'');
}
root.addEventListener('input',e=>{const el=e.target,d=el.dataset;
if(secondYearUnits()&&(d.reviewWeek!==undefined||d.buffer!==undefined)){
  const buffer=root.querySelector('[data-buffer]').value;
  if(d.reviewWeek!==undefined)s.reviewWeek=el.checked;
  s.margin=buffer===''?'':Number(buffer)+(s.reviewWeek?Number(s.hours):0);
  metrics();return;
}
if(s.esoPlan&&(d.sa!==undefined||d.saCe||d.saber||d.unmatchedConfirm!==undefined))s.esoPlan.edited=true;
if(d.topicFilter!==undefined){
  const term=normalizedWords(el.value);
  root.querySelectorAll('.orientation-block').forEach(group=>{
    let visible=0;
    group.querySelectorAll('.orientation-topic').forEach(topic=>{
      const byTitle=normalizedWords(topic.querySelector('.orientation-topic-select')?.textContent||'').includes(term);
      let found=0;
      topic.querySelectorAll('.topic-card').forEach(card=>{
        const match=!term||byTitle||normalizedWords(card.querySelector('.pick')?.textContent||'').includes(term);
        card.hidden=!match;if(match)found++;
      });
      topic.hidden=!!term&&!found;
      if(term&&found&&!byTitle)topic.querySelector('.orientation-items').open=true;
      if(found)visible++;
    });
    group.hidden=!!term&&!visible;
    if(term&&visible)group.open=true;
  });
  root.querySelectorAll('.other-course').forEach(group=>{if(term)group.open=!!group.querySelector('.orientation-block:not([hidden])');else group.hidden=false;});
}
if(d.topicGroup!==undefined){
  const card=el.closest('.orientation-topic');
  d.topicGroup.split(',').map(Number).forEach(id=>setTopicSelected(id,el.checked,card.querySelector('[data-topic="'+id+'"]')?.closest('.topic-card')));
  updateOrientationGroup(card);
}
if(d.unmatchedConfirm!==undefined)s.sa[Number(d.unmatchedConfirm)].unmatchedResolved=el.checked;
if(d.mergeSa!==undefined){const index=Number(d.mergeSa);if(el.checked)selectedMergeSA.add(index);else selectedMergeSA.delete(index);const button=q('merge-sa');if(button)button.disabled=selectedMergeSA.size<2;}
if(d.topic!==undefined){const id=Number(d.topic),card=el.closest('.topic-card');setTopicSelected(id,el.checked,card);const group=card?.closest('.orientation-topic');if(group)updateOrientationGroup(group);}if(d.topicSaber!==undefined){const [id,index]=d.topicSaber.split(',').map(Number);const chosen=new Set(selectedSabersForTopic(id));if(el.checked)chosen.add(index);else chosen.delete(index);setTopicSabers(id,chosen,el.closest('details'));}if(d.key){
if(d.key==='motherChoice'){
  if(!el.value){s.motherChoice='';s.motherSubject='';s.motherSheet='';draw();return;}
  if((s.sa.length||selectedTopics.size)&&!window.confirm('Canviar la matèria mare substituirà les '+saLabel()+' i les seleccions curriculars. Vols continuar?')){el.value=currentMotherChoice();return;}
  const [index,name]=JSON.parse(el.value),sheet=motherCatalog()[Number(index)];
  if(!sheet||!sheet.names.includes(name)){q('notice').textContent='No s’ha trobat la matèria mare al catàleg local.';return;}
  s.motherChoice=el.value;s.motherSubject=name;s.motherSheet=sheet.sheet;changeSubject(name,sheet);draw();return;
}
if(d.key==='subject'){
  if(!el.value){if(isCenterOptative())resetOptative();s.subject='';draw();return;}
  if((s.sa.length||selectedTopics.size)&&!window.confirm('Canviar la matèria substituirà les '+saLabel()+' i les seleccions curriculars. Vols continuar?')){el.value=s.subject;return;}
  if(el.value===CENTER_OPTATIVE){resetOptative();s.subject=CENTER_OPTATIVE;setDefaultQuatrimestre();s.sa=[];delete s.esoPlan;selectedTopics.clear();topicSabers.clear();draw();return;}
  if(isCenterOptative())resetOptative();
  s.subject=el.value;changeSubject(el.value);draw();return;
}
if(d.key==='stage'||d.key==='year'){
  const wasSecond=s.stage==='BATX'&&s.year==='2n';
  const toSecond=d.key==='year'&&s.stage==='BATX'&&el.value==='2n';
  if(wasSecond!==toSecond){
    s.weeks=toSecond?30:33;
    s.margin=3;
    delete s.reviewWeek;
  }
  if(d.key==='stage')s.year='';
  if(isCenterOptative())resetOptative();
  s.subject='';s[d.key]=el.value;loadedSheet=undefined;draw();return;
}
if(d.key==='quatrimestre'){s.quatrimestre='1';setDefaultQuatrimestre();draw();return;}
if(d.key==='hours'&&secondYearUnits()&&s.reviewWeek&&s.margin!=='')s.margin=Number(s.margin)-Number(s.hours)+Number(el.value);
s[d.key]=el.value;
if(step===6&&d.key==='bib')updatePreview();
if(d.key==='academic'&&isCenterOptative())setDefaultQuatrimestre();
}if(d.sa!==undefined){s.sa[d.sa][d.prop]=el.value;if(d.prop==='hours'&&(usesUnits()||s.esoPlan))s.sa[d.sa].autoHours=false;if(step===4&&(d.prop==='date'||d.prop==='trim')){if(d.prop==='date')s.sa[d.sa].fixedDate=true;else s.sa[d.sa].fixedTerm=true;refreshSequenceInputs();const card=el.closest('article');if(!card.querySelector('[data-action]'))card.insertAdjacentHTML('beforeend','<button data-action="auto-date" data-i="'+Number(d.sa)+'">Restablir la proposta</button>');}if(d.prop==='title')el.closest('details').querySelector('summary').textContent=situationHeading(s.sa[d.sa],Number(d.sa));}if(d.weight!==undefined){
  s.weights[d.weight]=el.value;
  evaluationPreset='custom';
  root.querySelectorAll('[data-preset]').forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.preset==='custom')));
  root.querySelectorAll('[data-weight="'+d.weight+'"]').forEach(input=>{if(input!==el)input.value=el.value;});
}if(d.ce!==undefined){s.ce[d.ce]=el.checked;if(!el.checked)s.sa.forEach(a=>{a.competenciaIds=(a.competenciaIds||[]).filter(id=>id!==curriculumActiu.ces[d.ce].id);});}
if(d.saCe){const [i,j]=d.saCe.split(',').map(Number),a=s.sa[i],id=curriculumActiu.ces[j].id;const chosen=new Set(a.competenciaIds||[]);if(el.checked)chosen.add(id);else chosen.delete(id);a.competenciaIds=[...chosen];el.closest('details').querySelector('summary').textContent='Competències d’aquesta '+saLabel()+' ('+chosen.size+')';}if(d.criterion){const [i,j]=d.criterion.split(',');s.criteria[i][j]=el.checked;}if(d.saber){const [i,j]=d.saber.split(',').map(Number),a=s.sa[i];a.sab=el.checked?[...a.sab,j]:a.sab.filter(k=>k!==j);if(a.topic!==undefined)topicSabers.set(a.topic,new Set(a.sab));const summary=root.querySelector('[data-summary="'+i+'"]');if(summary)summary.textContent=fitxaResum(a,curriculumActiu,curriculumSubject());el.closest('details').querySelector('summary').textContent='Seleccionar sabers ('+a.sab.length+')';}metrics();});
root.addEventListener('click',e=>{
  if(e.target.hasAttribute('data-all-eso')){
    profiles.forEach((p,i)=>{if(!p[3]||p[3]===s.year[0])selectedTopics.add(i);});
    draw();return;
  }
  if(s.esoPlan&&['add','remove'].includes(e.target.dataset.action))s.esoPlan.edited=true;
  if(e.target.hasAttribute('data-all-units')){profiles.forEach((_,i)=>selectedTopics.add(i));draw();return;}if(e.target.dataset.preset){setEvaluationPreset(e.target.dataset.preset);return;}const {action,i}=e.target.dataset;if(!action)return;const n=Number(i);if(action==='merge'){mergeSituations();if(s.esoPlan)calculateSequence();draw();return;}if(action==='auto-date'){s.sa[n].fixedDate=false;s.sa[n].fixedTerm=false;}if(action==='add')s.sa.push({id:crypto.randomUUID(),competenciaIds:[],title:usesUnits()?'Nova unitat':'Nova situació',hours:1,trim:isCenterOptative()?null:1,quatrimestre:null,date:'',sab:[]});if(action==='remove')s.sa.splice(n,1);if(action==='up'||action==='down'){moveSituation(n,n+(action==='up'?-1:1));return;}selectedMergeSA.clear();draw();});
q('back').onclick=()=>{
  showNext(()=>{
    if(step===0) identification=true;
    else if(step===3&&!choosingTopics) choosingTopics=true;
    else step--;
  });
};
q('forward').onclick=()=>{
  if(step===0&&identification){
    if(!s.teacher.trim()||!/^\d{4}[–-]\d{4}$/.test(s.academic)||Number(s.academic.slice(-4))!==Number(s.academic.slice(0,4))+1){
      q('notice').textContent='Indica el professorat responsable i un curs acadèmic com 2026–2027.';
      return;
    }
    if(!confirmAcademicVersion())return;
    showNext(()=>{identification=false;});
    return;
  }
  if(step===3&&choosingTopics){
    if(!selectedTopics.size){q('notice').textContent='Selecciona almenys un contingut o escriu-ne un de propi.';return;}
    if(s.stage==='ESO'&&(!s.sa.length||s.esoPlan)){
      const changed=s.esoPlan&&s.esoPlan.selection!==esoSelection();
      if((!s.sa.length||changed)&&total()-s.margin<esoCount()){
        q('notice').textContent='Per proposar '+esoCount()+' SA cal almenys una hora per SA. Revisa les hores disponibles al pas 2.';return;
      }
      if(changed&&s.esoPlan.edited&&!window.confirm('Has canviat la selecció de continguts. Tornar a proposar les SA substituirà les edicions i les fusions actuals. Vols continuar?'))return;
    }
    showNext(()=>{proposeSituations();choosingTopics=false;});
    return;
  }
  const err=valid(step);
  if(err){q('notice').textContent=err;return;}
  if(step===6){if(typeof saveFitxaProject==='function')saveFitxaProject(true);else exportWord(s,rows());return;}
  showNext(()=>{step++;});
};
draw();
