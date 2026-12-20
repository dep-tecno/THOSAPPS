// Compare A's serial output with the actual DHT samples and the datagrams
// delivered by the virtual network. All times are in emulated milliseconds.
function assessment(mode){
  const join=mode==='join',plain=mode==='measure',humidity=mode==='maximum';
  const restore=mode==='recover'||mode==='silence',alarm=mode==='silence';
  let count=0,lastAt,lastValue,first,maximum=-1,previousSample,lastNumber=0,joined;
  let copied=false,lower=false,changed=false,afterCopy=false,cutAt,restored,alerted=false,resumed=false;
  let buffer='',error;
  const lines=[];
  function expect(line,at,done){
    lines.push({line,at,done});
  }
  function packet({bytes,repeat,reading},at){
    if(join){error='En aquesta part només cal establir la connexió.';return}
    if(repeat){
      expect('REPETIT',at,()=>{copied=true});
      return;
    }
    const value=humidity?reading?.rh:reading?.temp;
    if(value==null||reading.at===previousSample||at-reading.at/16000>450){
      error='Fes una lectura nova del DHT11 de B abans de cada enviament.';
      return;
    }
    previousSample=reading.at;
    if(lastAt!=null&&(!restore||cutAt==null||resumed)&&Math.abs(at-lastAt-2000)>200){
      error='Envia una mostra cada dos segons.';
      return;
    }
    lastAt=at;
    const number=(lastNumber+1)%256;
    if(bytes.length!==(plain?1:2)||bytes.at(-1)!==value){
      error='Revisa els bytes de B. El DHT11 ha mesurat '+value+(humidity?' %.':' °C.');
      return;
    }
    if(!plain&&bytes[0]!==number){
      error='El número de mostra ha de ser '+number+'.';
      return;
    }
    lastNumber=number;
    first??=value;
    maximum=Math.max(maximum,value);
    const line=plain?String(value):number+' '+value+(humidity?' '+maximum:'');
    expect(line,at,()=>{
      count++;
      if(copied){
        afterCopy=true;
        if(value<first)lower=true;
      }
      if(restore&&restored!=null){
        resumed=true;
        if(value!==lastValue)changed=true;
      }else if(!restore&&value!==first)changed=true;
      lastValue=value;
    });
  }
  function print(c,at){
    if(c==='\r')return;
    if(c!=='\n'){
      if(buffer.length<80)buffer+=c;
      else error='Acaba cada línia amb Serial.println().';
      return;
    }
    const line=buffer.trim().replace(/\s+/g,' ');
    buffer='';
    if(alarm&&line==='SENSE DADES'){
      if(alerted||lastAt==null||Math.abs(at-lastAt-4000)>200)
        error='Escriu SENSE DADES una sola vegada, quatre segons després de la darrera mostra.';
      else alerted=true;
      return;
    }
    const expected=lines.shift();
    if(!expected)error='El monitor ha rebut una línia sense cap paquet nou.';
    else if(line!==expected.line)error='Revisa el monitor d’A. Esperàvem '+expected.line+'.';
    else expected.done();
  }
  function check(frame,now,baud,active){
    const {wifi}=frame;
    if(error)return error+' Prem Reinicia.';
    if(wifi.problem)return wifi.problem;
    for(const {kind,value,at} of frame.events){
      if(kind==='connection'&&value){
        joined=at;
        if(join)expect('CONNECTAT',at,()=>{count++});
      }
      if(kind==='coverage'){
        if(!value)cutAt=at;
        else restored=at;
      }
      if(kind==='packet')packet(value,at);
      if(kind==='print')print(value,at);
      if(error)break;
    }
    if(error)return error;
    if(!active||now>500&&Math.abs(baud-9600)>384)return 'Configura el monitor d’A a 9600 bauds.';
    if(lines.length&&now-lines[0].at>700)return 'Falta una línia al monitor d’A. Revisa la recepció.';
    if(joined==null)return 'A ha de crear la xarxa i B s’hi ha de connectar.';
    if(join)return count>0&&wifi.linked||'Escriu CONNECTAT quan hi hagi un client.';
    if(!wifi.online){
      if(alarm&&!alerted)return now-lastAt>4400?'Falta l’avís SENSE DADES.':'Esperant quatre segons sense dades…';
      if(now-cutAt<2600)return 'Sense cobertura. Canvia la temperatura.';
      return 'Prem Restableix Wi-Fi.';
    }
    if(!wifi.linked)return 'B ha de tornar a demanar la connexió.';
    if(!count||now-Math.max(joined,lastAt??0)>2900)return 'Esperant una mostra de B al port 4210…';
    if(plain)return changed||'Canvia la temperatura del DHT11.';
    if(restore){
      if(cutAt==null)return 'Prem Talla Wi-Fi.';
      if(!resumed)return 'Connexió recuperada. Esperant la mostra següent…';
      return changed||'Canvia la temperatura per comprovar la nova lectura.';
    }
    if(!copied)return 'Prem Duplica per repetir l’últim paquet.';
    if(!humidity)return afterCopy||'Còpia detectada. Espera una mostra nova.';
    if(!lower)return 'Baixa la humitat per sota del '+first+' % i espera la lectura.';
    return lastValue>first||'Puja la humitat per sobre del '+first+' % i espera la lectura.';
  }
  return {
    check,
    canCopy:()=>count>0&&!lines.length&&!error,
    canAdjust:()=>!humidity||copied,
    canCut:()=>count>0&&cutAt==null&&!lines.length&&!error,
    canRestore:now=>cutAt!=null&&now-cutAt>=2600&&(!alarm||alerted)
  };
}

export function wifiPanel(box,{mode}){
  const humidity=mode==='maximum',duplicate=mode==='repeat'||humidity,restore=mode==='recover'||mode==='silence';
  const unit=humidity?' %':' °C',label=humidity?'Humitat':'Temperatura';
  box.querySelector('.gpio-panel').insertAdjacentHTML('beforeend',`
    <div class="wifi-meta"><span>Wi-Fi simulat · AVR · Sense USB</span><button type="button" popovertarget="wifi-help">Guia Wi-Fi</button></div>
    <div id="wifi-help" popover>
      <strong>Una xarxa sense Internet</strong>
      <p>A crea un punt d’accés. B busca el mateix nom de xarxa i utilitza la mateixa clau. El simulador no obre cap connexió real. No escriguis contrasenyes personals ni del centre.</p>
      <p><b>THOS-LAB</b> i <b>thos2026</b> són dades de prova. A la pràctica física cada grup ha de triar un nom i una clau de prova propis, iguals als dos programes.</p>
      <strong>Com arriba la mesura?</strong>
      <p><code>WiFi.gatewayIP()</code> dona a B l’adreça d’A. El port 4210 identifica on rep A els paquets UDP. El DHT11 és al GPIO4 de B.</p>
      <p>Un paquet pot perdre’s o arribar més d’una vegada. A partir de la tercera part, B afegeix un número a cada mesura. Duplica injecta una còpia del darrer paquet sense tornar a llegir el sensor.</p>
      <p>Per a les plaques físiques, descarrega cada .ino i compila’l externament amb Arduino-ESP32. B també necessita DHT sensor library. Inicia primer A i després B.</p>
      <button type="button" popovertarget="wifi-help" popovertargetaction="hide">Tanca</button>
    </div>
    <div class="wifi-network"><span>Sense connexió</span><output></output></div>
    ${mode==='join'?'':'<label class="wifi-sensor">'+label+'<input type="range" min="'+(humidity?20:0)+'" max="'+(humidity?90:50)+'"><output></output></label>'}
    ${duplicate||restore?'<button type="button" id="wifi-action"></button>':''}
    <p role="status"></p>`);
  const status=box.querySelector('[role=status]'),button=box.querySelector('#wifi-action');
  const network=box.querySelector('.wifi-network span'),packet=box.querySelector('.wifi-network output');
  const slider=box.querySelector('input'),value=box.querySelector('label output');
  const text=(node,s)=>{if(node&&node.textContent!==s)node.textContent=s};
  function reset(){
    text(network,'Sense connexió');
    text(packet,'');
    text(status,'Escriu els dos programes i prem Simula.');
    if(slider){
      slider.disabled=true;
      slider.value=humidity?50:22;
      slider.oninput=null;
      text(value,slider.value+unit);
    }
    if(button){
      button.disabled=true;
      button.onclick=null;
      text(button,duplicate?'Duplica':'Talla Wi-Fi');
    }
  }
  reset();
  function connect(free,worker){
    if(!free.devices.some(d=>d.type==='dht11'&&d.pins.data===4)||free.issues.length)
      throw Error('Revisa el DHT11 de B, 3,3 V, el GPIO4 i GND.');
    const test=assessment(mode);
    let verdict,online=true;
    if(slider)slider.oninput=()=>{
      text(value,slider.value+unit);
      worker.postMessage({wifi:{climate:humidity?{temp:22,rh:+slider.value}:{temp:+slider.value,rh:50}}});
    };
    if(button)button.onclick=()=>{
      button.disabled=true;
      worker.postMessage({wifi:duplicate?{duplicate:true}:{coverage:!online}});
    };
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active,runMode){
        const {wifi,events}=frame,now=cycles/16000;
        online=wifi.online;
        if(verdict!==true)verdict=test.check(frame,now,baud,active);
        const running=runMode==='run';
        if(slider)slider.disabled=!running||!test.canAdjust();
        if(button){
          if(!duplicate)text(button,online?'Talla Wi-Fi':'Restableix Wi-Fi');
          button.disabled=!running||verdict!==true&&!(duplicate?test.canCopy():online?test.canCut():test.canRestore(now));
        }
        text(network,wifi.linked?'A ↔ B · Connectades':online?'Esperant B…':'Sense cobertura');
        for(const e of events)if(e.kind==='packet'){
          const {bytes,repeat}=e.value;
          text(packet,(repeat?'Còpia · ':'B → A · ')+bytes.join(' '));
        }
        text(status,verdict===true?'✓ Prova superada':verdict);
        return {mask,pitch:0};
      },
      close:reset
    };
  }
  return {ready:()=>true,connect};
}
