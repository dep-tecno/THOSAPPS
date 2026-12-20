// Check the serial input, the actual bytes crossing the link, B's GPIO and
// the line printed on A in sequence. An echo from A alone never earns credit.
function checkPair(mode){
  const one=mode==='hello',remote=mode==='remote',toggle=mode==='toggle',pulse=mode==='pulse';
  const sequence=toggle?'CCC':pulse?'PP':mode==='timeout'?'100':'10';
  let step=0,phase='idle',since=0,printed='',first=0,lit=false,error;
  const lost=()=>mode==='timeout'&&step===1;
  const order=()=>sequence[step];
  const wanted=()=>toggle?step!==1:pulse?phase!=='timer':order()==='1';
  const next=(state,at)=>{phase=state;since=at};
  function event({kind,value,ok,at}){
    if(kind==='link')return;
    if(kind==='input'){
      if(!sequence.includes(value)||one)return;
      if(phase!=='idle')return 'Espera a completar l’ordre anterior.';
      if(value!==order())return;
      next('send',at);
    }else if(kind==='A'){
      if(one){
        if(!ok||value!=='1')return 'A ha d’enviar el caràcter 1 a B.';
        if(!first){first=at;next('led',at)}
        else if(lit&&Math.abs(at-first-1000)<100)next('done',at);
        else return 'Comprova el LED i l’interval d’un segon.';
      }else{
        if(phase!=='send'||value!==order())return 'Revisa l’ordre que envia A.';
        if(ok===lost())return lost()?'Talla l’enllaç abans d’enviar 0.':'Restableix l’enllaç abans d’enviar.';
        next(lost()?'warning':'led',at);
      }
    }else if(kind==='led'){
      if(phase!=='led'&&phase!=='timer'||value!==wanted())return 'Revisa quan B canvia el LED.';
      if(phase==='timer'&&Math.abs(at-since-2000)>140)return 'El LED ha de durar dos segons encès.';
      lit=value;
      if(one)next('repeat',at);
      else if(remote){step++;next('idle',at)}
      else next('ack',at);
    }else if(kind==='B'){
      if(phase!=='ack'||!ok||value!==(lit?'1':'0'))return 'B ha de confirmar l’estat després de canviar el LED.';
      next('print',at);
    }else if(kind==='print'&&value!=='\r'){
      if(value!=='\n'){
        if(printed.length>=32)return 'Revisa el missatge del monitor.';
        printed+=value;
        return;
      }
      if(phase==='warning'){
        if(printed!=='SENSE RESPOSTA'||Math.abs(at-since-1000)>150)return 'Mostra SENSE RESPOSTA al cap d’un segon.';
      }else if(phase!=='print'||printed!==(lit?'1':'0'))return 'A ha de mostrar la confirmació rebuda de B.';
      printed='';
      if(pulse&&lit)next('timer',at);
      else{step++;next('idle',at)}
    }
  }
  return (frame,now,baud,active)=>{
    if(!error)for(const e of frame.events){
      error=event(e);
      if(error)break;
    }
    if(error)return error+' Prem Reinicia.';
    if(frame.a===false||frame.b===false)return 'Revisa la MAC de destinació, el mode estació i el canal 1 de '+(frame.a===false?'A.':'B.');
    if(!frame.a||!frame.b)return 'Esperant radio.begin() a les dues plaques…';
    if(!frame.output)return 'Configura el GPIO18 de B com a sortida.';
    if(!one&&(!active||Math.abs(baud-9600)>384))return 'Obre el monitor d’A a 9600 bauds.';
    if(phase==='done'||step===sequence.length)return frame.led===lit||'Comprova la sortida de B.';
    if(phase==='idle'){
      if(one)return 'Esperant el primer 1 d’A…';
      if(lost()&&frame.online)return 'Talla l’enllaç amb B.';
      if(!lost()&&!frame.online)return 'Restableix l’enllaç amb B.';
      return 'Envia '+order()+' al monitor d’A · '+(step+1)+'/'+sequence.length;
    }
    if(now-since>({timer:2200,repeat:1200,warning:1200}[phase]??750)){
      error='Falta una acció de '+(['send','print','warning'].includes(phase)?'la placa A.':'la placa B.');
      return error;
    }
    return {timer:'Espera que el LED s’apagui…',repeat:'Esperant un segon missatge…',warning:'Esperant l’avís d’A…',
      send:'A ha de transmetre l’ordre.',led:'B ha de canviar el LED.',ack:'B ha de confirmar l’ordre.',print:'A ha de mostrar la resposta.'}[phase];
  };
}

export function pairGuide(box){
  box.querySelector('.gpio-panel').insertAdjacentHTML('beforeend',
    '<div class="pair-meta"><div>MAC A · 2,0,0,0,0,1　 B · 2,0,0,0,0,2<br>ESP-NOW simulat · AVR · Sense USB</div>'+
    '<button type="button" popovertarget="pair-help" aria-label="Com trobo la MAC de la meva placa?">MAC?</button></div>'+
    '<div id="pair-help" popover>'+
    '<strong>Com sap cada placa on enviar el missatge?</strong>'+
    '<p>Cada ràdio té una adreça de sis bytes, la MAC. A <code>desti</code> escriu l’adreça de <b>l’altra placa</b>. Al simulador, A envia a {2,0,0,0,0,2} i B envia a {2,0,0,0,0,1}.</p>'+
    '<strong>Amb dues ESP32 físiques</strong>'+
    '<p>Compila aquest programa auxiliar per a cada placa amb Arduino-ESP32. Obre el monitor a 9600 bauds i prem EN per llegir la MAC en mode estació.</p>'+
    '<pre>#include &lt;WiFi.h&gt;\nvoid setup() {\n  Serial.begin(9600);\n  WiFi.mode(WIFI_STA);\n  while (!WiFi.STA.started()) delay(10);\n  Serial.println(WiFi.macAddress());\n}\nvoid loop() {}</pre>'+
    '<p>Per exemple, si B indica <code>02:12:34:56:78:AB</code>, escriu a A <code>{0x02,0x12,0x34,0x56,0x78,0xAB}</code>. Fes el mateix a B amb la MAC d’A.</p>'+
    '<p>Descarrega el .ino de cada pestanya, canvia les adreces a les còpies i compila-les externament per a cada ESP32.</p>'+
    '<button type="button" popovertarget="pair-help" popovertargetaction="hide">Tanca</button></div>');
}

export function pairPanel(box,{mode}){
  pairGuide(box);
  box.querySelector('.gpio-panel').insertAdjacentHTML('beforeend',
    '<div class="pair-link"><button type="button" disabled>Talla l’enllaç</button><output></output></div><p role="status"></p>');
  const button=box.querySelector('.pair-link button'),status=box.querySelector('[role=status]'),output=box.querySelector('output');
  function reset(){
    button.disabled=true;
    button.onclick=null;
    button.textContent='Talla l’enllaç';
    output.textContent='A ↔ B · Canal 1';
    status.textContent='Programa A i B i prem Simula.';
  }
  reset();
  function connect(free,worker){
    if(!free.paths.some(p=>p.number===18)||free.issues.length)throw Error('Revisa el LED del GPIO18 de B.');
    const check=checkPair(mode);
    let verdict,online=true;
    button.onclick=()=>{online=!online;worker.postMessage({online})};
    button.disabled=false;
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active){
        for(const p of paths){
          p.active=frame.led;
          p.observed ||=p.active;
        }
        for(const {kind,value,ok} of frame.events){
          if(kind==='link'){
            button.textContent=value?'Talla l’enllaç':'Restableix l’enllaç';
            output.textContent=value?'A ↔ B · Canal 1':'Sense enllaç';
          }else if(kind==='A'||kind==='B'){
            output.textContent=kind+(ok?' → ':' ✕ ')+(kind==='A'?'B':'A')+' · '+value;
          }
        }
        if(verdict!==true)verdict=check(frame,cycles/16000,baud,active);
        const label=verdict===true?'✓ Prova superada':verdict;
        if(status.textContent!==label)status.textContent=label;
        return {mask,pitch:0};
      },
      close:reset
    };
  }
  return {ready:()=>true,connect};
}
