import {firstSerial,serialLessons} from './serial-lessons.js?v=uno-20261216-35';
import {firstButton,switches} from './buttons.js?v=uno-20261216-35';
import {firstSound} from './music.js?v=uno-20261216-35';
import {catalog,reportCards} from './catalog.js?v=avr-82';
import {sensorAt,firstCombination,firstDigit,firstCoding,firstShift,firstClock,firstConversion,firstMemory,firstMux,firstComparator,firstGpio,firstDimmer,firstDesktop,firstLogger,firstPair,firstBle,firstWifi,firstSleep,firstClassroom,firstGrow,firstInbox,firstMqtt,firstVehicle,firstRemote,firstGates,firstExplorer,firstRoute,firstEscort,firstDelivery,firstLineBot,firstSonarBot,firstStation,firstMuseum,firstHome,firstHouse,firstLift,firstReflex,firstSorter,firstIrrigation,firstBox,firstArm,firstScan,firstDoor,firstAwning,firstParking,firstMotor,firstServo,firstEnvironment,firstInfrared,firstBalance,firstMic,firstGarden,firstDistance,firstWeather,firstAnalog,firstMotion,guidedCount,challengeAt,firstChallenge,familyOf,unlocked} from './challenges.js?v=avr-81';
const $=id=>document.getElementById(id);
const sessionKey='THOSDRUINO-QUADERN';
import {prepare} from './circuit.js?v=avr-81';
const empty=()=>({boards:[],components:[],texts:[],wires:[]});
function validate(book) {
  const check=ok=>{if(!ok) throw Error('Format de quadern no vàlid.')};
  const size=book?.parts?.length;
  const index=i=>Number.isInteger(i)&&i>=0&&i<size;
  check(book?.format===sessionKey && book.version===1 && typeof book.owner==='string' &&
    typeof book.group==='string' && Array.isArray(book.parts) && [4,firstSound,firstButton,firstSerial,firstChallenge,firstMotion,firstAnalog,firstWeather,firstDistance,firstGarden,firstMic,firstBalance,firstInfrared,firstEnvironment,firstServo,firstMotor,firstParking,firstAwning,firstDoor,firstScan,firstArm,firstBox,firstIrrigation,firstSorter,firstReflex,firstLift,firstHouse,firstHome,firstMuseum,firstStation,firstLineBot,firstSonarBot,firstDelivery,firstEscort,firstRoute,firstExplorer,firstGates,firstCombination,firstDigit,firstCoding,firstShift,firstClock,firstConversion,firstMemory,firstMux,firstComparator,firstGpio,firstDimmer,firstDesktop,firstLogger,firstPair,firstBle,firstWifi,firstSleep,firstClassroom,firstGrow,firstInbox,firstMqtt,firstVehicle,firstRemote,$('stage').length].includes(size) &&
    index(book.current) && Array.isArray(book.passed) && book.passed.every(index) &&
    new Set(book.passed).size===book.passed.length);
  for(const entry of book.parts) {
    if(entry===null) continue;
    check(typeof entry.code==='string' && (entry.codeB==null||typeof entry.codeB==='string') && (entry.codeC==null||typeof entry.codeC==='string'));
    const d=entry.circuit;
    for(const key of Object.keys(empty())) {
      check(Array.isArray(d[key]) && d[key].length<=5000);
      for(const item of d[key]) {
        check(Number.isSafeInteger(item.id)&&item.id>=0 && item.id<1e8);
        if(key!=='wires') check(Number.isFinite(item.x)&&Number.isFinite(item.y));
        if(item.label!=null) check(typeof item.label==='string');
        if(key==='texts') check(typeof item.text==='string');
        if(key==='components') check(Object.hasOwn(COMPS,item.type) &&
          (!item.mount || (Array.isArray(item.mount.holes)&&item.mount.holes.every(id=>typeof id==='string'))));
        if(key==='boards') check(Object.hasOwn(BOARDS,item.type));
        if(key==='wires') {
          for(const pin of [item.from,item.to]) check(['board','comp'].includes(pin.kind) &&
            Number.isInteger(pin.id) && typeof pin.pin==='string' && !/[<>]/.test(pin.pin));
          check(!item.points || Array.isArray(item.points)&&item.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
        }
      }
    }
  }
  while(book.parts.length<$('stage').length)book.parts.push(null);
  return book;
}
function restore(circuit) {
  cancelWire();
  select(null);
  const d=structuredClone(circuit);
  for(const [key,counter] of Object.entries({boards:'boardId',components:'compId',wires:'wireId',texts:'textId'})) {
    state[key]=d[key];
    state[counter]=Math.max(0,...d[key].map(item=>item.id+1));
  }
  if(d.view && [d.view.x,d.view.y,d.view.s].every(Number.isFinite) && d.view.s>0) state.view=d.view;
  hist.length=0;
  histIdx=-1;
  updateView();
  renderAll();
  snapshot();
}
export function notebook({loadPart,open,stop,restorePanels,pairDraft,reportGoal,excerpt}) {
  const modal=$('book'), stage=$('stage');
  const showFamilies=catalog();
  let book=null, free, switching=false;
  const capture=()=>({...JSON.parse(stateSnap()),view:{...state.view}});
  function persist(){
    try {sessionStorage.setItem(sessionKey,JSON.stringify(book))}
    catch {$('storage').textContent='No s’ha pogut desar la sessió. Descarrega el quadern.'}
  }
  function save(completed=false) {
    if(!book || switching) return;
    const previous=book.parts[book.current];
    book.parts[book.current]={code:$('sketch').value,circuit:previous?.circuit??capture()};
    const entry=book.parts[book.current];
    if(previous?.notes)entry.notes=previous.notes;
    if(previous?.result)entry.result=previous.result;
    if(sensorAt(book.current)?.pair)Object.assign(book.parts[book.current],pairDraft());
    if(sensorAt(book.current)?.gpioLab){
      book.gpioModel=state.boards[0].type;
      if(!entry.result)entry.circuit=capture();
    }
    if(sensorAt(book.current)?.period){
      const choices=Array.from($('truth').querySelectorAll('.clock-experiment button'));
      // A comparison should only combine measurements from the same sketch.
      if(previous&&previous.code!==$('sketch').value){
        for(const b of choices){
          delete b.dataset.ms;
          b.lastChild.textContent='–';
        }
      }
      book.parts[book.current].clockExperiment={
        selected:choices.findIndex(b=>b.getAttribute('aria-pressed')==='true'),
        readings:choices.map(b=>b.dataset.ms?Number(b.dataset.ms):null)
      };
      if(!entry.result)entry.circuit=capture();
    }
    if(sensorAt(book.current)?.gates){
      book.parts[book.current].prediction=Array.from($('truth').querySelectorAll('select'),s=>s.value).join('');
    }
    if(completed===true){
      entry.circuit=capture();
      const {code,codeB,codeC,prediction,clockExperiment}=entry;
      entry.result={code,codeB,codeC,prediction,clockExperiment,date:new Date().toLocaleDateString('ca-ES'),serial:excerpt()};
    }
    persist();
  }
  function nextIndex(){
    if(!book || !book.passed.includes(book.current))return -1;
    return Array.from(stage.options).findIndex((_,i)=>i>book.current &&
      familyOf(i)===familyOf(book.current) && unlocked(i,book.passed));
  }
  function display() {
    $('create').hidden=!!book;
    for(const id of ['active','exit-book','save-book']) $(id).hidden=!book;
    $('report').hidden=!book;
    $('report').disabled=!book?.passed.length;
    $('report').title=book?.passed.length?'Genera el PDF de les activitats superades':'Supera una activitat per generar l’informe';

    $('catalog').replaceChildren();
    $('challenge').hidden=!book || !!challengeAt(book.current) || !book.passed.includes(book.current);
    const next=nextIndex();
    $('next-part').disabled=next<0;
    const label=challengeAt(next)?'Repte següent':'Part següent';
    $('next-part').title=label;
    $('next-part').setAttribute('aria-label',label);
    $('next-part').querySelector('span').textContent=label+' ';
    const done=book?.passed.filter(i=>challengeAt(i)).length??0;
    const parts=(book?.passed.length??0)-done;
    $('notebook').textContent=book?'Quadern · '+parts+'/' +guidedCount+' · ★ '+done+'/'+(stage.length-guidedCount):'Quadern';
    $('from-code').textContent=$('notebook').textContent;
    if(book) {
      $('identity').textContent=book.owner+(book.group?' ('+book.group+')':'');
      $('identity').title=$('identity').textContent;
      $('total').textContent=parts+'/'+guidedCount+' parts';
      $('total').title=parts+' de '+guidedCount+' parts superades';
      $('total-challenges').textContent=done+'/'+(stage.length-guidedCount)+' reptes';
      $('total-challenges').title=done+' de '+(stage.length-guidedCount)+' reptes superats';
      $('meter').max=guidedCount;
      $('meter').value=parts;
      $('resume').disabled=!book.passed.length;
    }
    Array.from(stage.options).forEach((option,i)=>{
      const button=document.createElement('button');
      const passed=book?.passed.includes(i);
      button.textContent=(passed?'✓ ':'')+option.textContent+
        (i===2 && book?.legacyYellowPassed && !passed?' · Groc anterior superat':'');
      button.classList.toggle('passed',!!passed);
      const locked=!!book && !unlocked(i,book.passed);
      option.disabled=locked;
      button.disabled=!book || locked;
      button.classList.toggle('final-task',!!challengeAt(i));
      if(locked)button.textContent='🔒 '+button.textContent;
      button.onclick=()=>{change(i);modal.close();if(!$('lab').open)open()};
      $('catalog').append(button);
    });
    showFamilies(book?.passed??null,book?.current);
  }
  function change(i,initial=false) {
    if(!book) return false;
    if(!unlocked(i,book.passed)){stage.selectedIndex=book.current;return true}
    if(!initial) save();
    switching=true;
    const previous=book.current;
    book.current=i;
    stage.selectedIndex=i;
    const entry=book.parts[i];
    const task=challengeAt(i);
    const double=i===4, sound=familyOf(i)===1, lesson=task?.button??switches[i-firstButton];
    Array.from(stage.options).forEach((option,j)=>option.hidden=familyOf(j)!==familyOf(i));
    const sensor=sensorAt(i);
    const serial=task?.serial??serialLessons[i-firstSerial];
    if(initial || sensor || serial || previous>=firstSerial || lesson || state.components.some(c=>c.type==="button") || double!==(state.components.length===2) || sound!==(state.components[0]?.type==='buzzer')) {
      restore(empty());
      prepare(sensor?'R':serial?(serial.led?'R':''):'RYG',true,true,double,sound,lesson,sensor?.gpioLab?{...sensor,model:book.gpioModel}:sensor);
    }
    loadPart(entry?.code ?? null,entry?.prediction,entry?.clockExperiment,entry);
    switching=false;
    save();
    display();
    return true;
  }
  function activate(next) {
    restorePanels();
    if(!book) free={circuit:capture(),stage:stage.selectedIndex,code:$('sketch').value};
    if($('lab').open)$('lab').close();
    // Older books assessed yellow alone. Keep the saved code and the historical result.
    if(!next.threeLights && next.passed.includes(2)) {
      next.legacyYellowPassed=true;
      next.passed=next.passed.filter(i=>i!==2);
    }
    next.threeLights=true;
    book=next;
    if(!unlocked(book.current,book.passed))book.current=0;
    document.body.dataset.notebook='active';
    change(book.current,true);
  }
  $('create').onsubmit=e=>{
    e.preventDefault();
    const owner=$('owner').value.trim();
    if(!owner) return;
    activate({format:sessionKey,version:1,owner,group:$('group').value.trim(),current:0,parts:Array(stage.length).fill(null),passed:[]});
    $('create').reset();
  };
  $('notebook').onclick=$('from-code').onclick=()=>{
    stop();
    display();
    $('book-error').textContent='';
    modal.showModal();
  };
  modal.onclose=()=>{if(book && !$('lab').open)open()};
  $('book-back').onclick=()=>modal.close();
  $('resume').onclick=()=>$('catalog').children[book.passed.at(-1)].click();
  $('exit-book').onclick=()=>{
    if(!confirm('Has desat el quadern? Es tancarà la còpia temporal.'))return;
    $('lab').close();
    book=null;
    try {sessionStorage.removeItem(sessionKey)} catch {}
    delete document.body.dataset.notebook;
    stage.selectedIndex=free.stage;
    loadPart(free.code);
    restore(free.circuit);
    display();
  };
  $('report').onclick=async()=>{
    save();
    try {
      const {showReport}=await import('./report.js');
      const rows=reportCards.flatMap(card=>book.passed.filter(i=>familyOf(i)===card.group).sort((a,b)=>a-b).map(i=>({
        ...card,i,name:stage.options[i].text,goal:reportGoal(i),requirements:challengeAt(i)?.instructions,
        entry:book.parts[i],challenge:!!challengeAt(i)
      })));
      showReport(book,rows,persist);
    }catch(error){console.error(error);$('book-error').textContent='No s’ha pogut obrir l’informe.'}
  };
  $('save-book').onclick=()=>{
    save();
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:'application/json'}));
    a.download='Quadern-'+book.owner+'.thosdruino';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  $('load-book').onclick=()=>$('book-file').click();
  $('book-file').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file)return;
    try {
      if(file.size>16*1024*1024)throw Error('Fitxer massa gran.');
      const next=validate(JSON.parse(await file.text()));
      if(book&&!confirm('Vols substituir el quadern actiu? Desa primer els canvis.'))return;
      activate(next);
      $('book-error').textContent='';
    } catch {$('book-error').textContent='No s’ha pogut obrir el quadern. Tria un fitxer .thosdruino vàlid.'}
  };
  try {
    const saved=sessionStorage.getItem(sessionKey);
    if(saved) {activate(validate(JSON.parse(saved)));open()}
  } catch {$('storage').textContent='No s’ha pogut recuperar la sessió. Obre el fitxer del quadern.'}
  $('truth').addEventListener('change',save);
  window.addEventListener('pagehide',save);
  return {change,next(){const i=nextIndex();return i>=0 && change(i)},save,active:()=>!!book,pass(){
    if(!book)return;
    if(!book.passed.includes(book.current))book.passed.push(book.current);
    save(true);
    display();
  }};
}
