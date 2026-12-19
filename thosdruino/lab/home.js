import {lightValue} from './awning.js?v=uno-20261216-35';

const lessons=[
  ['Llum i moviment','Quanta llum hi ha al carrer? Passa algú pel passadís? Al monitor, el primer valor és la lectura de la LDR (0–1023) i el segon indica si el PIR detecta moviment (1 o 0).','Tria «Nit» i després «Matí». Prem «Simula moviment» i observa quant dura el senyal del PIR.'],
  ['El llum del passadís','El groc del semàfor fa de llum interior. Encén-lo només si hi ha moviment i és fosc (A0 inferior a 512).','Si algú passa pel passadís quan ja és de dia, què fa el llum?'],
  ['Dos segons més','Mantén el llum encès dos segons després de l’última detecció. Amb llum de dia, apaga’l de seguida. Fes servir millis() per continuar llegint els sensors.','El PIR virtual manté el senyal durant tres segons. Comença a comptar els dos segons quan el monitor torni a mostrar un 0.'],
  ['La persiana automàtica','Conserva el llum de cortesia i mou la persiana amb el servo. De nit abaixa-la a 45° i de dia apuja-la a 135°.','Comprova què passa just a 512. A l’aula, prova primer el braç del servo sense càrrega.'],
  ['Protecció solar','Si la lectura arriba a 800, deixa la persiana a mitja altura (90°) per evitar el sol directe. Mantén les altres dues posicions i el llum de cortesia.','Compara «Matí» i «Sol fort». Per què convé comprovar primer si se superen els 800?'],
  ['A casa o fora','Comença a casa (verd). Cada pulsació de D8 canvia de mode una sola vegada. Quan ets fora (vermell), tanca la persiana i apaga el llum encara que el PIR detecti moviment.','Mantén D8 premut i després deixa’l anar. Explica per què cal recordar si ja estava premut a la volta anterior.']
];
function config(n){
  return {home:true,n,serial:true,analog:true,ldr:true,led:true,yellow:true,pir:true,servo:true,button:true,
    pins:'5 V → LDR (fotoresistència) → A0 → 10 kΩ → GND · PIR D9, 5 V i GND · Polsador D8 a GND · R D2, Y D3, G D4 · SG90 D10, 5 V externs i GND comú · 9600 bauds'};
}
export const homeParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const data='Configura D8 amb INPUT_PULLUP i D9 com a entrada. Cada 50 ms envia la lectura d’A0 i el moviment (0 o 1) a 9600 bauds, separats per una coma, com ara 512,0.';
const blind='A casa, posa la persiana a 45° per sota de 512, a 135° de 512 a 799 i a 90° a partir de 800.';
export const homeFinals=[
  {group:26,sensor:config(6),name:'Llum de matinada',goal:'Il·lumina el passadís sense enlluernar ningú a la nit.',
    instructions:[data,blind,'Amb moviment, usa analogWrite a D3 amb el valor 64 per sota de 200 i 255 de 200 a 511. A partir de 512 o sense moviment, apaga el llum de seguida. Deixa el verd i el vermell apagats.']},
  {group:26,sensor:config(7),name:'Simulem presència',goal:'Quan la casa és buida, encén i apaga el llum perquè sembli que hi ha algú.',
    instructions:[data,blind,'Comença a casa (verd) i canvia de mode una vegada per pulsació de D8. A casa, encén el groc només amb moviment i foscor (A0 inferior a 512), sense temps de cortesia.',
      'Fora (vermell), tanca a 45°. De dia apaga el groc. A les fosques alterna un segon encès i un segon apagat, independentment del PIR. Usa millis() per seguir llegint els sensors.']}
];

export function homeCode({n},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(n>=3){
    add('#include <Servo.h>','Incorpora la biblioteca del servo');
    add('Servo persiana;','Crea el control de la persiana');
  }
  add('const int pir = 9;','Entrada del detector de moviment');
  add('const int boto = 8;','Polsador per canviar de mode');
  if(n>=1)add('const int groc = 3;','Llum del passadís');
  if(n===5){
    add('const int verd = 4;','Indicador de casa ocupada');
    add('const int vermell = 2;','Indicador de casa buida');
    add('bool fora = false;','Comencem a casa');
    add('bool anterior = false;','El botó estava lliure');
  }
  if(n>=2){
    add('unsigned long ultima = 0;','Instant de l’última detecció');
    add('bool recent = false;','Encara no ha passat ningú');
  }
  add('void setup() {','Prepara la casa una vegada');
  add('  Serial.begin(9600);','Obre la comunicació amb el monitor');
  add('  pinMode(pir, INPUT);','Llegeix el senyal del PIR');
  add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna de D8');
  if(n>=1)add('  pinMode(groc, OUTPUT);','Controla el llum');
  if(n===5){
    add('  pinMode(verd, OUTPUT);','Prepara el verd');
    add('  pinMode(vermell, OUTPUT);','Prepara el vermell');
  }
  if(n>=3)add('  persiana.attach(10);','Envia els impulsos per D10');
  add('}','Fi de la preparació');
  add('void loop() {','Actualitza la casa contínuament');
  add('  int llum = analogRead(A0);','Mesura la llum exterior');
  add('  bool moviment = digitalRead(pir) == HIGH;','Hi ha moviment?');
  if(n>=1)add('  bool fosc = llum < 512;','Per sota de 512 és de nit');
  if(n===5){
    add('  bool premut = digitalRead(boto) == LOW;','En prémer, D8 va a GND');
    add('  if (premut && !anterior) {','Detecta una pulsació nova');
    add('    fora = !fora;','Canvia de mode');
    add('  }','Fi del canvi de mode');
    add('  anterior = premut;','Recorda el botó per a la volta següent');
    add('  digitalWrite(verd, !fora);','Verd a casa');
    add('  digitalWrite(vermell, fora);','Vermell quan som fora');
  }
  if(n===1)add('  digitalWrite(groc, fosc && moviment);','Cal que es compleixin totes dues condicions');
  if(n>=2){
    add('  if ('+(n===5?'!fora && ':'')+'fosc && moviment) {','Algú necessita llum');
    add('    ultima = millis();','Actualitza l’instant de detecció');
    add('    recent = true;','Activa el llum de cortesia');
    add('  }','Fi de la detecció');
    add('  if ('+(n===5?'fora || ':'')+'!fosc || millis() - ultima >= 2000) {','Ja no cal llum o han passat dos segons');
    add('    recent = false;','Acaba el temps de cortesia');
    add('  }','Fi de la comprovació');
    add('  digitalWrite(groc, recent);','Aplica l’estat del llum');
  }
  if(n>=3){
    add('  int angle = 45;','Comença amb la persiana abaixada');
    if(n>=4){
      add('  if ('+(n===5?'!fora && ':'')+'llum >= 800) {','Hi ha sol directe');
      add('    angle = 90;','Deixa passar menys llum');
      add('  } else if ('+(n===5?'!fora && ':'')+'!fosc) {','És de dia i no fa tant de sol');
    }else add('  if (!fosc) {','És de dia');
    add('    angle = 135;','Apuja la persiana');
    add('  }','Fi de la decisió');
    add('  persiana.write(angle);','Mou el braç del servo');
  }
  add('  Serial.print(llum);','Mostra la lectura de la LDR');
  add('  Serial.print(",");','Separa els dos valors');
  add('  Serial.println(moviment);','Escriu 1 o 0 i salta de línia');
  add('  delay(50);','Espera 50 mil·lisegons');
  add('}','Torna a llegir els sensors');
  return lines.join('\n')+'\n';
}

const presets=new Map([[0,'Nit'],[35,'Vespre'],[50,'Matí'],[90,'Sol fort']]);
// Each checkpoint asks for a real change in the inputs. The teacher's example
// and pupils' solutions are judged by the same serial and pin observations.
const arrive={light:0,motion:true,lamp:1};
const delayOff={light:0,timer:true};
const leave={light:50,away:true,down:true};
const away={light:50,away:true};
const back={light:0,down:true};
const night={light:0};
const morning={light:50};
const sun={light:90};
const dusk={light:35};
const routes=[
  [night,morning,{...morning,motion:true},morning],
  [night,arrive,night,{...morning,motion:true}],
  [night,arrive,delayOff,{...morning,motion:true}],
  [night,morning,dusk,arrive,delayOff],
  [night,morning,sun,dusk,arrive,delayOff],
  [morning,leave,away,{...arrive,away:true,lamp:0},{...night,away:true},back,night,arrive,delayOff],
  [night,{...arrive,lamp:64/255},{...dusk,motion:true,lamp:1},{...morning,motion:true},sun],
  [morning,leave,away,{...night,away:true,blink:true},away,{...night,away:true,blink:true,motion:true},
    {...night,away:true,anyLamp:true},back,night,arrive,night]
];

export function checkHome({n}){
  let step=0,last='',start=0,matched=0,line='',timerError=false,lastLevel,edge,intervals;
  return ({connected,valid,active,baud,position,duty,held,mask,cycles,tx,servo})=>{
    if(!connected||!valid)return 'Revisa la LDR, el PIR, D8, el semàfor i el servo.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    const row=routes[n][step],ms=cycles/16000;
    const motion=!!(held&2),down=!!(held&1);
    const key=[step,position,held].join('/');
    if(last!==key){
      last=key;start=ms;matched=0;line='';timerError=false;
      lastLevel=undefined;edge=undefined;intervals=0;
    }
    if(position!==row.light)return 'Tria «'+presets.get(row.light)+'» ('+row.light+' %).';
    if(motion!==!!row.motion)return motion?'Espera que el PIR torni a 0.':'Prem «Simula moviment».';
    if(down!==!!row.down)return down?'Deixa anar D8.':'Mantén premut D8.';
    const raw=lightValue(position);
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-32);continue}
      matched=line.trim()===raw+','+Number(motion)?matched+1:0;
      line='';
    }
    const elapsed=ms-start;
    if(row.timer){
      // D3 is averaged over 50 ms. Allow for sampling and the sketch's own loop.
      if(elapsed<1850&&duty<.95||elapsed>=2150&&duty>.05)timerError=true;
      if(timerError)return 'Revisa els dos segons. Torna a simular moviment i espera.';
    }
    if(elapsed<300)return 'Comprovant…';
    if(matched<2)return 'Revisa el monitor. Cal llegir '+raw+','+Number(motion)+'.';
    if((mask&20)!==((n===5||n===7)?row.away?4:16:0))
      return 'Revisa el mode i els indicadors verd i vermell.';
    if(n>=3){
      const angle=row.away||raw<512?45:n>=4&&raw>=800?90:135;
      if(servo?.target==null||Math.abs(servo.target-angle)>2||Math.abs(servo.angle-angle)>2)
        return 'Comprova la persiana. Calen '+angle+'° a D10.';
    }
    if(row.timer){
      if(elapsed<2150)return 'Comprovant els dos segons de cortesia…';
    }else if(row.blink){
      const level=duty>.95?1:duty<.05?0:null;
      if(level!==null&&level!==lastLevel){
        if(edge!==undefined)intervals=Math.abs(ms-edge-1000)<120?intervals+1:0;
        if(lastLevel!==undefined)edge=ms;
        lastLevel=level;
      }
      if(intervals<(motion?1:2))return elapsed>3300?
        'Revisa el groc. Ha de canviar cada segon.':'Comprovant el parpelleig d’un segon…';
    }else if(!row.anyLamp&&Math.abs(duty-(row.lamp??0))>.04)
      return 'Revisa el groc a D3. Cal un '+Math.round((row.lamp??0)*100)+' %.';
    if(++step===routes[n].length)return true;
    return 'Correcte';
  };
}

export function homeDisplay({n}){
  const el=id=>document.getElementById('home-'+id);
  const buttons=[];
  for(const [position,name] of presets){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=name;
    button.onclick=()=>{
      const slider=document.getElementById('analog-control');
      slider.value=position;
      slider.oninput();
    };
    el('scenes').append(button);
    buttons.push([position,button]);
  }
  el('scene').hidden=false;
  let previous='';
  return {
    light(position){
      for(const [p,b] of buttons)b.setAttribute('aria-pressed',String(p===position));
      el('day').setAttribute('opacity',position/100);
      el('sun').setAttribute('opacity',position>=50?1:0);
      el('moon').setAttribute('opacity',position<50?1:0);
    },
    outputs(servo,mask,duty,held){
      const angle=servo?.target==null?null:Math.round(servo.angle);
      const power=Math.round(duty*100),mode=mask&20;
      const key=[angle,power,mode,held].join('/');
      if(key===previous)return;
      previous=key;
      el('blind').setAttribute('height',angle===null?0:Math.max(3,Math.min(46,46-(angle-45)*.48)));
      el('glow').setAttribute('opacity',duty);
      el('person').setAttribute('opacity',held&2?1:0);
      el('state').textContent=(n===5||n===7)?({4:'Fora',16:'A casa'}[mode]||'Revisa el mode'):(held&2?'Moviment':'Sense moviment');
      el('state').setAttribute('fill',mode===4?'#ff998e':'#8af1cd');
      el('lamp').textContent='Passadís · '+power+' %';
      el('angle').textContent='Persiana · '+(angle===null?'—':angle+'°');
    }
  };
}
