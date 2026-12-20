import {vehiclePanel} from './vehicle-panel.js?v=avr-79';
import {mqttPanel} from './mqtt-panel.js?v=avr-79';
import {inboxPanel} from './inbox-panel.js?v=avr-79';
import {growPanel} from './grow-panel.js?v=avr-76';
import {classroomPanel} from './classroom-panel.js?v=avr-75';
import {sleepPanel} from './sleep-panel.js?v=avr-74';
import {wifiPanel} from './wifi-panel.js?v=avr-73';
import {blePanel} from './ble-panel.js?v=avr-72';
import {pairPanel} from './pair-panel.js?v=avr-79';
import {loggerPanel} from './logger-panel.js?v=avr-70';
import {desktopPanel} from './desktop-panel.js?v=avr-75';
import {dimmerPanel} from './dimmer-panel.js?v=avr-68';
import {mountGpio} from './gpio.js?v=avr-79';

// Each test starts released. Require a stable hold and a stable release,
// counting all output transitions in the worker, even between two frames.
function sequence(mode){
  const count=mode==='pairs'?4:2;
  const initial=mode==='inverse'?1:0;
  let step=0,start,previous,changes=0;
  return ({active,needsPull},high,edges,ms)=>{
    if(mode==='on')return high&&ms>=500&&edges===1||'Deixa el LED encès al GPIO18.';
    if(mode==='blink'){
      if(edges!==previous){
        if(previous!=null&&(edges!==previous+1||Math.abs(ms-start-500)>55))changes=0;
        else if(previous!=null)changes++;
        start=ms;
        previous=edges;
      }
      return changes>=4||'Mesurem dos cicles de 500 ms encès i 500 ms apagat.';
    }
    if(needsPull)return 'Configura el GPIO19 amb INPUT_PULLUP.';
    const pressed=step%2===1,n=Math.ceil(step/2);
    const expected=mode==='pairs'?n===2||n===3:mode==='toggle'?n===1:mode==='inverse'?!pressed:pressed;
    const required=mode==='pairs'?Math.floor(n/2):mode==='toggle'?n:step;
    if(edges>initial+required)return 'Hi ha canvis de més. Revisa el codi i prem Reinicia.';
    if(active!==pressed){
      start=undefined;
      return pressed?'Prem i mantén el polsador · '+n+'/'+count:'Deixa anar el polsador.';
    }
    if(high!==expected||edges!==initial+required){
      start=undefined;
      return 'El LED ha d’estar '+(expected?'encès.':'apagat.');
    }
    start??=ms;
    if(ms-start<(pressed?550:250))return pressed?'Mantén premut…':'Espera un moment…';
    if(step===count*2)return true;
    step++;
    start=undefined;
    return pressed?'Deixa anar el polsador.':'Prem i mantén el polsador · '+(n+1)+'/'+count;
  };
}

export function gpioPanel(task,invalidate,fit){
  const {mode,dimmer,desktop,logger,pair,ble}=task;
  const box=document.getElementById('truth');
  box.hidden=false;
  box.innerHTML='<div class="gpio-panel">'+
    '<select aria-label="Model ESP32"><option value="esp32">ESP32 DevKitC V4 · 38 pins</option><option value="esp32v1">ESP32 DevKit V1 · 30 pins</option></select>'+
    (pair||ble||task.sleep?'':
    '<div>3,3 V · Simulació GPIO sobre AVR. Sense càrrega USB per a ESP32.</div>')+
    (dimmer||desktop||logger||pair||ble||task.sleep?'':'<button type="button" disabled>Polsador · GPIO19</button><output></output><p role="status"></p>')+'</div>';
  const select=box.querySelector('select'),push=box.querySelector('button');
  const status=box.querySelector('p'),output=box.querySelector('output');
  const [board,proto]=state.boards;
  select.value=board.type;
  select.onchange=()=>{
    invalidate();
    mountGpio(board,proto,select.value,task);
    renderAll();
  };
  if(task.sleep)return sleepPanel(box,task);
  if(task.iot)return classroomPanel(box,task,fit);
  if(task.vehicle)return vehiclePanel(box,task);
  if(task.mqtt)return mqttPanel(box,task);
  if(task.inbox)return inboxPanel(box,task);
  if(task.grow)return growPanel(box,task);
  if(task.wifi)return wifiPanel(box,task);
  if(ble)return blePanel(box,task);
  if(pair)return pairPanel(box,task);
  if(logger)return loggerPanel(box,task);
  if(desktop)return desktopPanel(box,mode);
  if(dimmer)return dimmerPanel(box,mode);
  function reset(){
    push.disabled=true;
    push.setAttribute('aria-pressed','false');
    output.textContent='';
    status.textContent='Escriu el programa i prem Simula.';
  }
  reset();
  function connect(free,worker){
    const index=free.devices.findIndex(d=>d.type==='button'&&d.pins.digital===19&&d.up);
    if(index<0||!free.paths.some(p=>p.number===18)||free.issues.length)
      throw Error('Revisa el GPIO18, el GPIO19 i els retorns a GND.');
    const part=document.getElementById('comp-'+free.devices[index].id);
    const events=new AbortController(),opts={signal:events.signal};
    const check=sequence(mode);
    let held=false,verdict;
    function press(value){
      if(value===held)return;
      held=value;
      worker.postMessage({control:{index,value}});
    }
    push.disabled=false;
    const surface=document.getElementById('pan-surface');
    function down(e){
      if(!e.isPrimary||e.button!==0)return;
      if(e.currentTarget===surface){
        const r=part.querySelector('[data-switch]').getBoundingClientRect();
        if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>Math.max(10,r.height))return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      press(true);
    }
    for(const node of [surface,push]){
      node.addEventListener('pointerdown',down,{...opts,capture:true});
      for(const type of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(type,()=>press(false),opts);
    }
    for(const type of ['keydown','keyup'])push.addEventListener(type,e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();press(type==='keydown')}
    },opts);
    for(const node of [push,window])node.addEventListener('blur',()=>press(false),opts);
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles){
        const button=frame.values[index],lit=frame.levels[18];
        part.classList.toggle('pushed',button.active);
        push.setAttribute('aria-pressed',String(button.active));
        for(const path of paths){
          path.active=frame.levels[path.number];
          path.observed ||=path.active;
        }
        const read=button.needsPull?'—':button.level?'HIGH':'LOW';
        const label='GPIO19 · '+read+'   /   LED · '+(lit?'encès':'apagat');
        if(output.textContent!==label)output.textContent=label;
        if(verdict!==true)verdict=frame.blocked[index]!=null?'El GPIO19 ha de ser una entrada.':
          frame.floating!=null?'Configura el GPIO18 com a sortida.':check(button,lit,frame.edges,cycles/16000);
        const msg=verdict===true?'✓ Prova superada':verdict;
        if(status.textContent!==msg)status.textContent=msg;
        return {mask,pitch:0};
      },
      close(){events.abort();part.classList.remove('pushed');reset()}
    };
  }
  return {ready:()=>true,connect};
}
