import {classroomDashboard} from './classroom-dashboard.js?v=avr-80';
import {bitmap} from './desktop-panel.js?v=avr-75';
import {displayView} from './display-view.js?v=uno-20261216-50';

const trials={
  join:[[22,26]],identify:[[22,26]],
  zones:[[22,26],[31,26],[31,19]],
  mean:[[22,26],[29,26],[29,17]],
  missing:[[22,26],[22,31,0],[24,31],[17,31,1],[17,25]],
  gap:[[22,26],[26,22],[26,26],[18,33]]
};

function expected(mode,[b,c,missing]){
  if(mode==='join')return ['N 2'];
  if(mode==='identify')return ['B OK','C OK'];
  const lines=['B '+(missing===0?'ABSENT':b),'C '+(missing===1?'ABSENT':c)];
  if(mode==='mean')lines.push('MIT '+Math.trunc((b+c)/2));
  if(mode==='gap')lines.push('DIF '+Math.abs(b-c));
  return lines;
}
export function classroomPanel(box,{mode},fit){
  const tests=trials[mode],join=mode==='join',identify=mode==='identify',measure=!join&&!identify;
  const panel=document.createElement('div');
  panel.className='desktop-station classroom';
  panel.innerHTML='<div class="classroom-view">Muntatge <button>Tots</button><button>A</button><button>B</button><button>C</button></div>'+
    '<div class="desktop-screen">A · OLED <small></small></div><div class="desktop-sensor">'+
    ['B · Finestra','C · Porta'].map(s=>'<label>'+s+' <output></output><input type="range" min="0" max="50"><span></span></label>').join('')+
    '</div><div class="desktop-check"><p role="status"></p><button hidden>Prova següent</button></div>'+
    '<small>Wi-Fi simulat · AVR · Sense USB per a ESP32</small>';
  box.querySelector('.gpio-panel').append(panel);
  const get=sel=>panel.querySelector(sel);
  const screen=get('.desktop-screen'),status=get('p'),next=get('.desktop-check button');
  const inputs=[...panel.querySelectorAll('input')],outputs=panel.querySelectorAll('output'),links=panel.querySelectorAll('label span');
  const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  panel.querySelectorAll('button').forEach(button=>button.type='button');
  panel.querySelectorAll('.classroom-view button').forEach((btn,i)=>{
    btn.onclick=()=>fit(i?i-1:null);
    btn.title=i?'Enquadra la placa '+btn.textContent:'Enquadra les tres plaques';
  });
  const dashboard=measure?classroomDashboard(panel,screen):null;
  function reset(){
    dashboard?.clear();
    inputs.forEach((input,i)=>{
      input.disabled=true;
      input.hidden=!measure;
      input.oninput=null;
      input.value=tests[0][i];
      text(outputs[i],measure?input.value+' °C':'');
      text(links[i],'Sense connexió');
    });
    next.hidden=true;
    next.onclick=null;
    screen.querySelector('svg')?.remove();
    text(get('small'),'128 × 64');
    text(status,'Escriu el codi d’A, B i C i prem Simula.');
  }
  reset();
  function connect(free,worker,font){
    const display=free.devices.find(d=>d.type==='oled');
    const sensors=free.devices.filter(d=>d.type==='dht11'&&d.pins.data===4);
    if(!display||sensors.length!==2||free.issues.length)throw Error('Revisa l’OLED d’A i els DHT11 de B i C al GPIO4.');
    const view={type:'oled',status:get('small'),part:()=>document.getElementById('comp-'+display.id)};
    displayView(screen,view,display);
    const images=font&&tests.map(scene=>bitmap(expected(mode,scene),font));
    // Check the absent row independently: the other station keeps updating.
    const absentRows=mode==='missing'&&font&&[0,1].map(i=>{
      const start=i*3*128,ram=bitmap(i?['','C ABSENT']:['B ABSENT'],font);
      return pixels=>ram.subarray(start,start+256).every((v,k)=>pixels[start+k]===v);
    });
    const last=[null,null],counts=[0,0],second=16000000;
    let step=0,stable,verdict,error,waiting=false;
    function change(index,mute){
      const temp=+inputs[index].value;
      text(outputs[index],temp+' °C');
      worker.postMessage({wifi:{index,temp,mute}});
    }
    inputs.forEach((input,i)=>{
      input.disabled=!measure;
      input.oninput=()=>change(i);
    });
    next.onclick=()=>{
      if(waiting)step++;
      waiting=false;
      stable=null;
      next.hidden=true;
      const scene=tests[step];
      inputs.forEach((input,i)=>{
        input.value=scene[i];
        change(i,scene[2]===i);
      });
    };
    function packet({index,bytes,reading},at){
      const name='BC'[index];
      if(join)return;
      if(bytes.length!==(identify?1:2)||bytes[0]!==index+1)
        error='Revisa el paquet de '+name+'. El primer byte ha de ser '+(index+1)+'.';
      else if(measure&&(!reading||reading.temp!==bytes[1]||reading.at===last[index]?.reading?.at||Math.abs(at-reading.at)>second/2))
        error='Envia una lectura nova del DHT11 de '+name+' com a segon byte.';
      else if(Math.abs(at-(last[index]?.at??0)-2*second)>.4*second&&!last[index]?.muted)
        error='Envia un paquet de '+name+' cada dos segons.';
      counts[index]++;
      last[index]={at,reading};
    }
    function check({wifi,oled},cycles){
      if(error||wifi.problem)return error||wifi.problem;
      if(!images)return 'Inclou Adafruit_SSD1306.h a la central.';
      if(!wifi.linked.every(Boolean))return 'Espera les dues connexions. Revisa la xarxa i la clau de prova.';
      if(!oled.on)return 'Inicia l’OLED a l’adreça 0x3C.';
      if(waiting)return 'Correcte. Continua amb la prova següent.';
      const scene=tests[step],absent=scene[2];
      if(measure&&inputs.some((input,i)=>+input.value!==scene[i])){
        next.hidden=false;
        next.textContent='Aplica valors';
        return 'Prova B a '+scene[0]+' °C i C a '+scene[1]+' °C.';
      }
      next.hidden=true;
      for(let i=0;i<2&&!join;i++){
        const name='BC'[i],entry=last[i];
        if(!entry)return 'Esperant el paquet de '+name+' al port 4210…';
        const age=(cycles-entry.at)/second;
        if(absent===i){
          if(wifi.muted[i]&&age<4.9&&absentRows[i](oled.ram))
            return error='Avís massa aviat. Espera cinc segons des de l’últim paquet de '+name+'.';
          if(wifi.muted[i]&&age>5.8&&!absentRows[i](oled.ram))
            return error='Falta l’avís de '+name+' als cinc segons. Comprova el temps encara que no arribin paquets.';
          if(!wifi.muted[i]||age<5)return 'Sense paquets de '+name+' · '+Math.floor(age)+' / 5 s';
        }else if(entry.muted||age>2.5||measure&&entry.reading?.temp!==scene[i])
          return 'Esperant una nova mostra de '+name+'…';
        if(identify&&counts[i]<2)return 'Esperant el segon paquet de '+name+'…';
      }
      if(oled.full||oled.invert||oled.flipX||oled.flipY||oled.start!==oled.offset||
        !images[step].every((v,i)=>oled.ram[i]===v))
        return 'A l’OLED cal veure '+expected(mode,scene).join(' / ')+'.';
      stable??=cycles;
      if(cycles-stable<second*.18)return null;
      if(step===tests.length-1)return true;
      waiting=true;
      next.hidden=false;
      next.textContent=mode==='missing'?['Talla B','Recupera B','Talla C','Recupera C'][step]:'Prova següent';
      return 'Correcte. Continua amb la prova següent.';
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active,runMode){
        view.draw(frame.oled);
        dashboard?.update(frame,cycles,runMode);
        const {wifi}=frame;
        for(const e of frame.events)if(e.kind==='node')packet(e.value,e.at*16000);
        wifi.linked.forEach((online,i)=>{
          if(wifi.muted[i]&&last[i])last[i].muted=true;
          text(links[i],!online?'Sense connexió':wifi.muted[i]?'Enviament tallat':join?'Connectada':counts[i]+(counts[i]===1?' paquet':' paquets'));
        });
        if(verdict!==true){
          const result=check(frame,cycles);
          if(result!==null)stable=null;
          verdict=result??'Comprovant…';
          text(status,result===true?'✓ Prova superada':(step+1)+'/'+tests.length+' · '+verdict);
        }
        return {mask,pitch:0};
      },
      close(){view.clear();reset()}
    };
  }
  return {ready:()=>true,connect};
}
