// Each checkpoint needs an actual GPIO34 conversion. With coverage, also
// match a new UDP packet to that conversion and to A's full serial line.
const trials={
  soil:[50,0,100],
  switch:[50,35,36,20],
  report:[50,20,70],
  alarm:[50,'cut','restore',50],
  band:[50,30,31,45,59,60,45],
  offline:[50,'cut',30,45,60,25,'restore',25]
};
const raw=h=>3400-24*h;
const humidity=value=>Math.round((3400-value)/24);

export function growPanel(box,{mode}){
  const steps=trials[mode],band=mode==='band'||mode==='offline',alarm=steps.includes('cut');
  box.querySelector('.gpio-panel').insertAdjacentHTML('beforeend',
    '<div class="wifi-meta"><span>Wi-Fi simulat · AVR · Sense USB</span><button type="button" popovertarget="grow-help">Guia del reg</button></div>'+
    '<div id="grow-help" popover><strong>Què controla cada placa?</strong>'+
    '<p>A crea la xarxa i mostra els paquets al monitor a 9600 bauds. B llegeix la terra i controla el LED verd. El LED representa una ordre de reg.</p>'+
    '<strong>Com calibro la sonda?</strong><p>Al simulador, 3400 és sec i 1000 és humit. A la placa, mesura els dos extrems amb la teva sonda i substitueix-los a map(). El percentatge indica la posició entre les dues referències.</p>'+
    '<p>Utilitza un mòdul compatible amb 3,3 V. Connecta AO al GPIO34 i deixa DO lliure. Descarrega els dos fitxers .ino i compila’ls per al teu model. Inicia A abans que B.</p>'+
    '<p>Utilitza el mateix nom i clau de prova a les dues plaques, diferents per a cada grup. No hi escriguis credencials del centre.</p>'+
    '<button type="button" popovertarget="grow-help" popovertargetaction="hide">Tanca</button></div>'+
    '<label class="wifi-sensor">Humitat del sòl<input type="range" min="0" max="100" value="50"><output></output></label>'+
    '<div class="wifi-network"><span></span><output></output><b></b></div>'+
    '<div class="desktop-check"><p role="status"></p><button type="button" hidden></button></div>');
  const get=sel=>box.querySelector(sel);
  const slider=get('input'),value=get('.wifi-sensor output'),network=get('.wifi-network span');
  const pin=get('.wifi-network b'),adc=get('.wifi-network output'),status=get('p[role=status]'),next=get('.desktop-check button');
  const text=(node,v)=>{if(node.textContent!==v)node.textContent=v};
  function show(){
    text(value,slider.value+' %');
    getProbe()?.setAttribute('opacity',Number(slider.value)*.005);
  }
  const getProbe=()=>document.querySelector('#components [data-moisture]');
  function reset(){
    next.hidden=true;
    slider.disabled=true;
    next.onclick=slider.oninput=null;
    slider.value=50;
    show();
    text(network,'Wi-Fi');
    text(adc,'GPIO34 · —');
    text(pin,'LED —');
    text(status,'Escriu els programes d’A i B i prem Simula.');
  }
  reset();
  function connect(free,worker){
    if(!free.devices.some(d=>d.type==='yl-69'&&d.gpio34)||!free.paths.some(p=>p.number===18)||free.issues.length)
      throw Error('Revisa la YL-69 al GPIO34, els 3,3 V i el LED del GPIO18 de B.');
    let step=0,verdict,expectedOn=false,stable,cut=false,restoring=false,alerted=false;
    let lastPacket,lastLine,pending,buffer='',error,cutAt,restoreAt,previousRead=0;
    function change(){
      show();
      stable=null;
      worker.postMessage({soil:raw(+slider.value)});
    }
    slider.oninput=change;
    next.onclick=()=>{
      const goal=steps[step];
      next.disabled=true;
      if(typeof goal==='number'){
        slider.value=goal;
        change();
      }else worker.postMessage({wifi:{coverage:goal==='restore'}});
    };
    function packet({bytes,reading},at){
      if(!reading?.reads||reading.at===lastPacket?.reading.at||at-reading.at/16000>250){
        error='Fes una lectura nova del GPIO34 abans d’enviar el paquet.';return;
      }
      if(lastPacket&&!restoring&&Math.abs(at-lastPacket.at-1000)>180){
        error='Envia una lectura cada segon.';return;
      }
      if(pending){error='A ha de mostrar una línia per paquet.';return}
      const h=humidity(reading.last),on=Number(reading.led);
      const fields=mode==='soil'?[h]:mode==='switch'?[on]:[h,on];
      if(fields.join(' ')!==bytes.join(' ')){
        error='Revisa el paquet de B. Esperàvem '+fields.join(' ')+'.';return;
      }
      lastPacket={reading,at};
      pending={line:fields.join(' '),reading,at};
      restoring=false;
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
        if(!cut||alerted||!lastPacket||Math.abs(at-lastPacket.at-3000)>200)
          error='Escriu SENSE DADES una sola vegada, tres segons després de la darrera mostra.';
        else alerted=true;
      }else if(!pending)error='No escriguis cap mesura a A sense haver rebut un paquet.';
      else if(line!==pending.line)error='Revisa el monitor d’A. Esperàvem '+pending.line+'.';
      else{lastLine=pending.reading;pending=null}
    }
    function advance(reads){
      step++;
      stable=null;
      previousRead=reads;
      return step===steps.length?true:'Prova correcta.';
    }
    function check(frame,now,baud,active){
      const {wifi,soil}=frame;
      if(error)return error+' Prem Reinicia.';
      if(wifi.problem)return wifi.problem;
      for(const {kind,value,at} of frame.events){
        if(kind==='packet')packet(value,at);
        if(kind==='print')print(value,at);
        if(kind==='coverage'){
          cut=!value;
          if(cut)cutAt=at;
          else{restoring=true;restoreAt=at;lastLine=null}
        }
        if(error)return error;
      }
      if(!active||now>500&&Math.abs(baud-9600)>384)return 'Configura el monitor i A a 9600 bauds.';
      if(pending&&now-pending.at>450)return error='Falta la línia del paquet al monitor d’A.';
      if(!cut&&!restoring&&now-(lastPacket?.at??0)>1600)
        return 'Esperant el paquet. Revisa la xarxa i el port UDP 4210.';
      const goal=steps[step];
      if(goal==='cut'){
        if(!cut)return 'Interromp la cobertura de B.';
        if(!alerted){
          const elapsed=now-lastPacket.at;
          if(elapsed>3250)return error='Falta SENSE DADES al cap de tres segons.';
          return 'Últim paquet fa '+(elapsed/1000).toFixed(1).replace('.',',')+' s.';
        }
        // Leave time for an incorrect program to repeat the warning.
        if(now-cutAt<4000)return 'Comprova que A avisi només una vegada.';
        return advance(soil.reads);
      }
      if(goal==='restore'){
        if(cut)return 'Torna a donar cobertura a B.';
        if(restoring)return now-restoreAt>2500?'Revisa la reconnexió de B.':'Esperant una lectura nova…';
        return advance(previousRead);
      }
      if(+slider.value!==goal)return 'Prova el '+goal+' % d’humitat.';
      if(soil.last!==raw(goal)||soil.reads<=previousRead||now-soil.at/16000>1300)
        return cut?'B ha de llegir el GPIO34 sense Wi-Fi.':'Esperant la lectura del GPIO34…';
      const on=band?(goal<=30||goal<60&&expectedOn):goal<=35;
      if(mode!=='soil'&&(!frame.output||frame.led!==on)){
        stable=null;
        return 'Amb el '+goal+' % el LED ha d’estar '+(on?'encès.':'apagat.');
      }
      if(!cut&&lastLine?.at!==soil.at)return 'Esperant la confirmació d’A…';
      stable??=now;
      if(now-stable<140)return 'Comprovant…';
      expectedOn=on;
      return advance(soil.reads);
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active,runMode){
        const {wifi,soil}=frame;
        for(const p of paths){p.active=frame.led;p.observed||=p.active}
        text(network,wifi.linked?'A ↔ B':wifi.online?'Connectant…':'Sense Wi-Fi');
        text(adc,'GPIO34 · '+(soil.last??'—'));
        text(pin,!frame.output?'LED —':frame.led?'Reg actiu':'Reg aturat');
        pin.style.color=frame.led?'#6ce7a8':'';
        if(verdict!==true)verdict=check(frame,cycles/16000,baud,active);
        const goal=steps[step],numeric=typeof goal==='number';
        slider.disabled=runMode!=='run'||(!numeric&&verdict!==true);
        next.hidden=verdict===true||!!error||(numeric?+slider.value===goal:goal==='cut'?cut:!cut);
        next.disabled=runMode!=='run';
        if(!next.hidden)text(next,numeric?'Ves al '+goal+' %':goal==='cut'?'Talla Wi-Fi':'Restableix Wi-Fi');
        text(status,verdict===true?'✓ Prova superada':(step+1)+'/'+steps.length+' · '+verdict);
        return {mask,pitch:0};
      },
      close:reset
    };
  }
  return {ready:()=>true,connect};
}
