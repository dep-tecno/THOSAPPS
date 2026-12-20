import {pairGuide} from './pair-panel.js?v=avr-77';

// A step is satisfied only after observing the returned byte, the complete
// serial line and the corresponding motor state on B.
const plans={
  orders:['F','P'],drive:['F','P'],range:[35,null],control:['F',25,'P'],
  obstacle:['F',21,20,null,40,'P'],timeout:['F',20,null,40,false,'P',true,'F','P']
};
const label=step=>typeof step==='boolean'?(step?'Restableix l’enllaç':'Talla l’enllaç'):
  step===null?'Sense eco':'Obstacle a '+step+' cm';

function checkVehicle(mode){
  const plan=plans[mode],range=!['drive','orders'].includes(mode);
  const protect=mode==='obstacle'||mode==='timeout',drive=!['orders','range'].includes(mode);
  let desired='P',distance=80,online=true,index=0,waiting=true,rounds=0;
  let lastTx,lastRx,pending,reply,buffer='',moving=false,changed=0,error,cutAt,stopped=false;
  function observe({kind,value:v,ok,at}){
    if(kind==='input'||kind==='link'||kind==='obstacle'){
      if(kind==='input'){
        if(!['F','P'].includes(v))return;
        desired=v;
      }else if(kind==='link'){
        online=v;
        if(!v){cutAt=at;stopped=false}
      }else distance=v;
      if(!waiting&&plan[index]===v){
        index++;
        waiting=true;
        rounds=0;
      }
    }else if(kind==='A'){
      if(v!==desired)return 'A ha d’enviar la lletra '+desired+' del comandament.';
      if(lastTx!=null&&Math.abs(at-lastTx-200)>45)return 'Repeteix l’ordre cada 200 ms.';
      lastTx=at;
      if(!ok)return online?'Revisa les MAC i el canal 1.':null;
      if(pending||reply)return 'Falta la resposta anterior de B al monitor.';
      lastRx=at;
      pending={order:v,index,at};
    }else if(kind==='probe'){
      if(!range||!pending||pending.cm!==undefined)return 'Fes una sola mesura per ordre rebuda.';
      pending.cm=v??0;
    }else if(kind==='B'){
      if(!pending||!ok)return 'B ha de respondre una vegada per ordre.';
      if(range&&pending.cm===undefined)return 'Falta l’impuls de TRIG al GPIO4 abans de respondre.';
      const value=range?v.charCodeAt(0):v;
      if(value!==(range?pending.cm:pending.order))return range?'Retorna els centímetres en un byte. Sense eco envia 0.':'B ha de retornar la lletra rebuda.';
      const run=drive&&pending.order==='F'&&(!protect||pending.cm>20);
      if(run!==moving){moving=run;changed=at}
      reply={text:String(value),index:pending.index,at};
      pending=null;
    }else if(kind==='print'){
      if(v==='\r')return;
      if(v!=='\n'){
        buffer+=v;
        if(buffer.length>32)return 'Acaba la línia amb Serial.println().';
        return;
      }
      if(!reply||buffer.trim()!==reply.text)return 'Mostra només la resposta rebuda al monitor d’A.';
      if(reply.index===index)rounds++;
      reply=null;
      buffer='';
    }else if(kind==='led'&&!online&&!v){
      if(Math.abs(at-lastRx-600)>65)return 'Atura els motors als 600 ms de l’última ordre rebuda.';
      stopped=true;
      moving=false;
      changed=at;
    }
  }
  return (frame,now,baud,active)=>{
    if(error)return error+' Prem Reinicia.';
    for(const ev of frame.events){
      error=observe(ev);
      if(error)return error;
    }
    if(!frame.a||!frame.b)return 'Revisa les MAC i el canal 1.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor d’A a 9600 bauds.';
    if(!frame.output)return 'Configura el GPIO18 de B com a sortida.';
    if(now-(lastTx??0)>350)return error='A ha d’enviar l’ordre cada 200 ms.';
    if(pending&&now-pending.at>120)return error='B ha de respondre cada ordre.';
    if(reply&&now-reply.at>100)return error='Falta la resposta de B al monitor d’A.';
    if(!online&&now-lastRx>670&&!stopped)return error='B ha d’aturar els motors després de 600 ms sense ordres.';
    if(frame.led!==moving){
      if(!pending&&now-changed>55&&now>60)
        return error=moving?'Activa les rodes amb el GPIO18.':'Els motors han d’estar aturats.';
      return 'Comprovant els motors…';
    }
    if(waiting){
      if(online&&rounds<2)return 'Comprovant les ordres i les respostes…';
      if(!online&&(!stopped||now-cutAt<800))return 'Espera l’aturada sense ordres…';
      if(!online&&desired==='P'&&now-lastTx>180)return 'Comprovant l’ordre de parada…';
      waiting=false;
    }
    if(index===plan.length)return true;
    const step=plan[index];
    if(typeof step==='string')return 'Envia '+step+' des del monitor d’A.';
    return {action:step,text:'Prem «'+label(step)+'».'};
  };
}

export function vehiclePanel(box,{mode}){
  pairGuide(box);
  const panel=box.querySelector('.gpio-panel');
  panel.querySelector('#pair-help strong').insertAdjacentHTML('beforebegin',
    '<strong>Vehicle en línia recta</strong><p>El monitor d’A accepta F per avançar i P per parar. El GPIO18 de B activa ENA i ENB alhora. L’HC-SR04 utilitza TRIG al GPIO4 i ECHO amb divisor d’1 kΩ i 2 kΩ al GPIO19.</p>'+
    '<p>Feu les primeres proves amb les rodes aixecades i el docent. Retireu els ponts ENA, ENB i 5V-EN del L298N del muntatge. Cal una font externa adequada i GND comú. No connecteu ECHO directament a l’ESP32.</p>');
  panel.insertAdjacentHTML('beforeend','<div class="wifi-network"><span></span><output></output></div>'+
    '<div class="pair-link"><button type="button" id="vehicle-action" hidden></button><p role="status"></p></div>');
  const action=panel.querySelector('#vehicle-action'),status=panel.querySelector('[role=status]');
  const scene=panel.querySelector('.wifi-network span'),out=panel.querySelector('output');
  const text=(node,v)=>{if(node.textContent!==v)node.textContent=v};
  function reset(){
    action.hidden=action.disabled=true;
    action.onclick=null;
    text(scene,'Obstacle a 80 cm');
    text(out,'Motors aturats');
    text(status,'Escriu els programes A i B i prem Simula.');
  }
  reset();
  function connect(free,worker){
    const motors=free.devices.filter(d=>d.type==='motor'&&d.pins.enable===18&&d.polarity===1);
    const sonar=free.devices.find(d=>d.type==='hc-sr04'&&d.pins.trig===4&&d.pins.echo===19);
    if(!sonar||new Set(motors.map(d=>d.channel)).size!==2||free.issues.length)
      throw Error('Revisa el L298N, el GPIO18 i el divisor de tensió de l’HC-SR04.');
    const wheels=motors.map(d=>document.querySelector('#comp-'+d.id+' [data-dc-rotor]'));
    const check=checkVehicle(mode);
    let verdict,turn=0,last=0,step;
    action.onclick=()=>{
      action.disabled=true;
      worker.postMessage(typeof step==='boolean'?{online:step}:{vehicle:{cm:step}});
    };
    return {
      connected:true,issues:[],get verdict(){return verdict?.text??verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active,runMode){
        if(frame.led)turn=(turn+(cycles-last)/16000*.45)%360;
        last=cycles;
        for(const wheel of wheels)wheel?.setAttribute('transform','rotate('+turn+' 40 42)');
        text(scene,frame.online?label(frame.distance):'Sense enllaç');
        text(out,frame.led?'Rodes en marxa':'Motors aturats');
        if(verdict!==true)verdict=check(frame,cycles/16000,baud,active);
        step=verdict?.action;
        action.hidden=step===undefined;
        action.disabled=action.hidden||runMode!=='run';
        if(!action.hidden)text(action,label(step));
        text(status,verdict===true?'✓ Prova superada':verdict?.text?'':verdict);
        return {mask,pitch:0};
      },
      close:reset
    };
  }
  return {ready:()=>true,connect};
}
