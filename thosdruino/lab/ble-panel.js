import {suffix} from './ble.js?v=avr-72';

const actions={
  discover:['connect','read'],
  write:['connect','1','0'],
  read:['connect','1','read','0','read'],
  resume:['connect','1','disconnect','connect','read','0','read'],
  filter:['connect','1','read','X','read','0','read','X','read'],
  off:['connect','1','disconnect','connect','read','1','read','0','read']
};
const labels={connect:'Prem Connecta',disconnect:'Prem Desconnecta',read:'Prem Llegeix',
  '1':'Envia 1','0':'Envia 0',X:'Envia X'};

export function blePanel(box,{mode}){
  const steps=actions[mode];
  const panel=box.querySelector('.gpio-panel');
  const write=mode!=='discover',read=mode!=='write';
  const uid=n=>'b100000'+n+suffix;
  panel.insertAdjacentHTML('beforeend',`
    <div class="ble-meta">Mòbil virtual · BLE sobre AVR<button type="button" popovertarget="ble-help">Guia BLE</button></div>
    <div id="ble-help" popover>
      <strong>Del mòbil a l’ESP32</strong>
      <p>La placa anuncia el servei. El mòbil el busca i s’hi connecta. Escriu una ordre o llegeix la dada que ha publicat la placa. El mòbil només actualitza la lectura quan prems Llegeix.</p>
      <p>Cada UUID identifica un element. Les cadenes seguides entre cometes s’uneixen en compilar. El final comú és <code>${suffix}</code>.</p>
      <dl><dt>SERVEI · THOS-LED</dt><dd>${uid(1)}</dd>
      <dt>ORDRE · escriptura de text</dt><dd>${uid(2)}</dd>
      <dt>ESTAT · lectura de text</dt><dd>${uid(3)}</dd></dl>
      <p>Al codi, <code>*</code> declara un punter. Per escriure la fletxa <code>-&gt;</code>, prem el guionet i el signe de més gran. La fletxa permet accedir a les funcions de l’objecte.</p>
      <strong>Amb una ESP32 física</strong>
      <p>Descarrega el .ino, posa un nom curt diferent per a cada grup i compila’l externament amb Arduino-ESP32. Amb un client BLE del mòbil, busca el nom i tria el servei. Envia text UTF-8 d’un caràcter i llegeix ESTAT. El text 1 correspon al byte hexadecimal 31.</p>
      <p>La simulació és local, sense Bluetooth físic ni càrrega USB.</p>
      <button type="button" popovertarget="ble-help" popovertargetaction="hide">Tanca</button>
    </div>
    <div class="ble-remote">
      <div class="ble-device"><span></span><button type="button" data-ble="connect">Connecta</button></div>
      ${write?'<div class="ble-send">Ordre<button type="button" data-ble="1">1 · Encén</button><button type="button" data-ble="0">0 · Apaga</button>'+(mode==='filter'?'<button type="button" data-ble="X">X</button>':'')+'</div>':''}
      ${read?'<div class="ble-read"><button type="button" data-ble="read">Llegeix</button><output aria-live="polite"></output></div>':''}
    </div>
    <p role="status"></p>`);
  const status=box.querySelector('[role=status]'),remote=box.querySelector('.ble-remote');
  const name=remote.querySelector('span'),toggle=remote.querySelector('button'),out=remote.querySelector('output');
  const buttons=[...remote.querySelectorAll('button')];
  const text=(node,s)=>{if(node&&node.textContent!==s)node.textContent=s};
  function reset(){
    remote.onclick=null;
    remote.dataset.state='idle';
    text(name,'Sense connexió');
    text(toggle,'Connecta');
    text(out,'Estat · —');
    text(status,'Escriu el programa i prem Simula.');
    for(const b of buttons){b.disabled=true;delete b.dataset.next}
  }
  reset();
  function connect(free,worker){
    if(!free.paths.some(p=>p.number===18)||free.issues.length)throw Error('Revisa el LED del GPIO18 i el retorn a GND.');
    let verdict,index=0,pending,since,connected=false,led=false,expected='0',edges=0,error,lastRead;
    remote.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      const value=b===toggle&&connected?'disconnect':b.dataset.ble;
      worker.postMessage({control:{index:'ble',value}});
    };
    function evaluate(frame,ms){
      const {ble}=frame,action=ble.event?.action;
      // Extra reads are useful for comparing before/after and do not change the device.
      if(action&&(action!=='read'||steps[index]==='read')){
        if(pending||action!==steps[index])error='Segueix l’ordre de la prova.';
        else{
          if(action==='read'&&lastRead!==expected)
            error='ESTAT ha de retornar '+expected+'. Revisa setValue().';
          if(action==='1'||action==='0'||action==='disconnect'&&mode==='off'){
            const on=action==='1';
            if(on!==led)edges++;
            led=on;
            expected=on?'1':'0';
          }
          if(action==='X')expected='E';
          pending=action;
          since=ms;
        }
      }
      if(!error&&frame.edges>edges)error='El LED ha canviat quan no tocava.';
      if(!error&&pending){
        const disconnected=pending==='disconnect';
        const unread=['1','0','X'].includes(pending)&&!ble.seen;
        if(ms-since>1300){
          error=unread?'Llegeix ORDRE amb getValue().':disconnected&&!ble.visible?'Torna a anunciar el servei després de desconnectar.':
            'El LED ha de quedar '+(led?'encès.':'apagat.');
        }else if(!unread&&ms-since>=120&&frame.levels[18]===led&&frame.edges===edges&&frame.floating==null&&(!disconnected||ble.visible)){
          pending=null;
          index++;
        }
      }
      if(error)return error+' Prem Reinicia.';
      if(!ble.connected&&!ble.visible&&!pending)return index?'Espera que la placa es torni a anunciar.':'Inicia el servei i l’anunci BLE.';
      if(!ble.service)return 'Revisa l’UUID del servei, start() i addServiceUUID().';
      if(!ble.name)return 'Dona un nom al dispositiu amb BLEDevice::init().';
      if(frame.floating!=null)return 'Configura el GPIO18 com a sortida.';
      if(write&&!ble.write)return 'Revisa l’UUID d’ORDRE i el permís PROPERTY_WRITE.';
      if(read&&!ble.read)return 'Revisa l’UUID d’ESTAT i el permís PROPERTY_READ.';
      if(pending)return pending==='disconnect'?'Esperant un nou anunci…':'Comprovant el LED…';
      return index===steps.length||labels[steps[index]]+' · '+(index+1)+'/'+steps.length;
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active,runMode){
        const {ble}=frame;
        connected=ble.connected;
        for(const p of paths){
          p.active=frame.levels[p.number];
          p.observed ||=p.active;
        }
        if(!connected)lastRead=undefined;
        if(ble.event?.action==='read')lastRead=ble.event.value;
        if(verdict!==true)verdict=evaluate(frame,cycles/16000);
        const available=ble.visible&&ble.name&&ble.service;
        const state=connected?'linked':available?'found':'idle';
        if(remote.dataset.state!==state)remote.dataset.state=state;
        text(name,connected||available?ble.name+(connected?' · Connectat':''):'Cercant…');
        text(toggle,connected?'Desconnecta':'Connecta');
        text(out,'Estat · '+(lastRead===undefined?'—':lastRead===''?'buit':lastRead));
        for(const b of buttons){
          const action=b===toggle&&connected?'disconnect':b.dataset.ble;
          b.disabled=runMode!=='run'||!!pending||(b===toggle?!connected&&!available:!connected||!(action==='read'?ble.read:ble.write));
          b.toggleAttribute('data-next',!b.disabled&&!error&&action===steps[index]);
        }
        text(status,verdict===true?'✓ Prova superada':verdict);
        return {mask,pitch:0};
      },
      close:reset
    };
  }
  return {ready:()=>true,connect};
}
