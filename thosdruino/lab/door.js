const lessons=[
  ['El rellotge de l’Uno','Fes canviar el vermell cada 500 ms. Amb millis() pots saber quant temps ha passat i continuar executant el programa entre dos canvis.','Canvia 500 per 1000. Quant dura ara un cicle complet?'],
  ['Una porta amb polsador','Comença amb la porta tancada. Mantén premut D8 per obrir i deixa’l anar per tancar. El verd indica oberta i el vermell, tancada.','Observa el nivell de D8 mentre prems. Per què és LOW?'],
  ['Dos segons més','Obre mentre prems D8. En deixar-lo anar, mantén la porta oberta dos segons més. Cada nova pulsació renova el temps.','Torna a prémer abans que es tanqui. Des de quina pulsació compta ara?'],
  ['Arriba algú','Prem «Simula moviment». El PIR virtual manté D9 a HIGH durant tres segons. Quan torni a LOW, espera dos segons més abans de tancar.','Torna a simular moviment mentre D9 és HIGH. Què passa amb el temps de detecció?'],
  ['Avís de tancament','Després de l’última detecció, espera tres segons. Al darrer segon canvia del verd al groc. Tanca amb el vermell.','Simula moviment quan vegis el groc. Comprova que torna al verd.'],
  ['Una altra arribada','Obre amb el PIR o amb D8. Quan tots dos quedin inactius, espera tres segons amb el darrer en groc. Prem D8 durant l’espera per tornar a començar.','Prova d’obrir només amb el botó. Com es combinen les dues entrades amb ||?']
];
function config(n){
  const servo=n>0,button=[1,2,5,6,7].includes(n),pir=n>=3,yellow=[4,5,7].includes(n);
  return {door:true,n,servo,led:true,button,pir,yellow,pins:[servo?'SG90 · D10, 5 V externs i GND comú':'',
    button?'Polsador D8 i GND':'',pir?'PIR · 5 V, D9 i GND':'',servo?'R D2'+(yellow?', Y D3':'')+', G D4':'Semàfor · R a D2 i GND'].filter(Boolean).join(' · ')};
}
export const doorParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const colors='Comença a 45° amb el vermell. Obre a 135° amb el verd. Encén només un color alhora.';
export const doorFinals=[
  {group:17,sensor:config(6),name:'Dos temps de pas',goal:'Dona un temps diferent a cada entrada.',
    instructions:[colors,'Obre amb D8 o amb el PIR. No tanquis mentre alguna entrada continuï activa.',
      'Després de deixar anar D8 espera un segon. Si el darrer senyal és el del PIR, espera tres segons des que D9 torni a LOW. Prova les dues entrades per separat.']},
  {group:17,sensor:config(7),name:'Avís intermitent',goal:'Fes parpellejar el groc abans de tancar la porta.',
    instructions:[colors,'Obre amb D8 o amb el PIR. Quan tots dos quedin inactius, mantén el verd dos segons.',
      'Durant el tercer segon apaga el verd i alterna 250 ms de groc i 250 ms de foscor, dues vegades. Després tanca amb el vermell.',
      'Si arriba algú durant l’espera, torna al verd i renova el temps. Prova primer el botó. Després simula moviment i prem D8 quan el PIR torni a LOW.']}
];
export function doorCode({n,servo,button,pir,yellow},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(servo){
    add('#include <Servo.h>','Incorpora la biblioteca Servo');
    add('Servo porta;','Crea el servo de la porta');
  }
  if(button)add('#define boto 8','Polsador connectat a massa');
  if(pir)add('#define pir 9','Sortida del detector de moviment');
  add('#define vermell 2','LED vermell del semàfor');
  if(yellow)add('#define groc 3','Avís abans de tancar');
  if(servo)add('#define verd 4','La porta està oberta');
  if(!n){
    add('unsigned long anterior = 0;','Moment de l’últim canvi en mil·lisegons');
    add('bool ences = false;','Comença apagat');
  }
  if(n>=2){
    add('unsigned long ultim = 0;','Recorda quan hi ha hagut senyal');
    add('bool oberta = false;','La porta comença tancada');
  }
  add('void setup() {','Prepara la placa');
  if(servo){
    add('  porta.attach(10);','Envia els impulsos al servo per D10');
    add('  porta.write(45);','Posició de porta tancada');
  }
  if(button)add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna');
  if(pir)add('  pinMode(pir, INPUT);','Llegeix el detector');
  add('  pinMode(vermell, OUTPUT);','Configura el vermell');
  if(yellow)add('  pinMode(groc, OUTPUT);','Configura el groc');
  if(servo)add('  pinMode(verd, OUTPUT);','Configura el verd');
  add('}','Fi de la preparació');
  add('void loop() {','Torna a comprovar les condicions');
  if(n!==1)add('  unsigned long ara = millis();','Temps des de l’inici del programa');
  if(!n){
    add('  if (ara - anterior >= 500) {','Si ha passat mig segon');
    add('    anterior = ara;','Guarda el moment del canvi');
    add('    ences = !ences;','Inverteix l’estat');
    add('    digitalWrite(vermell, ences);','Actualitza el llum');
    add('  }','Continua sense aturar el programa');
  }else{
    if(button)add('  bool premut = digitalRead(boto) == LOW;','LOW indica que prems');
    if(pir)add('  bool moviment = digitalRead(pir) == HIGH;','HIGH indica moviment');
    if(n===1)add('  bool oberta = premut;','Obre només mentre prems');
    else{
      const demand=button&&pir?'premut || moviment':button?'premut':'moviment';
      add('  if ('+demand+') {',n===5?'N’hi ha prou amb un dels dos senyals':'Si cal obrir');
      add('    oberta = true;','Mantén la porta oberta');
      add('    ultim = ara;','Renova el temps mentre hi ha senyal');
      add('  }','Fi de la detecció');
      add('  unsigned long espera = ara - ultim;','Temps sense senyal');
      add('  if (espera >= '+(yellow?3000:2000)+') oberta = false;',yellow?'Tanca després de tres segons':'Tanca després de dos segons');
    }
    if(yellow)add('  bool avis = oberta && espera >= 2000;','Avisa durant el darrer segon');
    add('  if (oberta) {','Si cal deixar pas');
    add('    porta.write(135);','Obre la porta');
    add('  } else {','En cas contrari');
    add('    porta.write(45);','Tanca la porta');
    add('  }','Fi del moviment');
    add('  digitalWrite(vermell, !oberta);','Vermell quan està tancada');
    if(yellow)add('  digitalWrite(groc, avis);','Groc durant l’avís');
    add('  digitalWrite(verd, '+(yellow?'oberta && !avis':'oberta')+');',yellow?'Verd si està oberta i sense avís':'Verd quan està oberta');
  }
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

// The leaves follow the decoded shaft angle. The clock measures the input, independently of the sketch.
export function doorDisplay({servo,n}){
  if(!servo)return;
  const get=id=>document.getElementById('door-'+id);
  const scene=get('scene'),left=get('left'),right=get('right'),signal=get('signal'),time=get('time'),light=get('light');
  let released=null,previous=0;
  return (shaft,held,mask,cycles)=>{
    scene.hidden=false;
    const offset=Math.round(41*Math.max(0,Math.min(1,((shaft?.angle??45)-45)/90)));
    left.setAttribute('transform','translate('+(-offset)+' 0)');
    right.setAttribute('transform','translate('+offset+' 0)');
    light.setAttribute('fill',mask&4?'#ff5252':mask&8?'#ffd24a':mask&16?'#48e795':'#405466');
    if(previous&&!held)released=cycles;
    previous=held;
    const timing=n>=2&&!held&&released!==null;
    signal.textContent=held?['','Polsador','Moviment','Polsador i PIR'][held]:timing?'Sense senyal':'En repòs';
    if(timing){
      if(shaft?.target>47||cycles===released)time.textContent=((cycles-released)/16e6).toFixed(1).replace('.',',')+' s';
    }else time.textContent=shaft?.target==null?'—':Math.round(shaft.angle)+'°';
  };
}

function blink(){
  let last=false,at=0,changes=0;
  return ({connected,mask,cycles})=>{
    if(!connected)return 'Revisa el vermell a D2 i GND.';
    const lit=!!(mask&4),ms=cycles/16000;
    if(lit!==last){
      changes=Math.abs(ms-at-500)<55?changes+1:0;
      at=ms;
      last=lit;
    }
    if(changes>=4)return true;
    return 'Comprova el canvi cada 500 ms. Canvis correctes: '+changes+'/4';
  };
}

// Read the actual pulse train and LED pins. Time advances only with CPU cycles.
export function checkDoor({n}){
  if(!n)return blink();
  const sources=n>=6?[1,2]:n>=3?[2]:[1];
  let phase='idle',index=0,from=0,renewed=false,failed='';
  const retry=msg=>{failed=msg+' Prem Reinicia.';return failed};
  return ({connected,valid,held,mask,cycles,servo})=>{
    if(failed)return failed;
    if(!connected||!valid)return 'Comprova les entrades i el muntatge.';
    const ms=cycles/16000,color=mask&28;
    const atAngle=angle=>servo?.target!=null&&Math.abs(servo.target-angle)<=2;
    const settled=angle=>atAngle(angle)&&Math.abs(servo.angle-angle)<=2;
    const closed=settled(45)&&color===4;
    const requested=sources[index];
    const renewalTest=requested===2&&(n===5||n===7);
    const hint=requested===2?'Simula moviment.':'Mantén premut D8.';
    if(phase==='idle'){
      if(held)return 'Deixa les entrades en repòs.';
      if(ms<300||!closed)return 'Comença a 45° amb el vermell.';
      phase='ready';
    }
    if(phase==='ready'){
      if(!held)return hint;
      if(held!==requested){phase='idle';return 'Prova les entrades per separat.'}
      phase='active';from=ms;
    }
    if(held){
      if(n===6&&held!==requested){
        phase='idle';
        return 'Prova les entrades per separat.';
      }
      if(phase==='waiting'){
        if(renewalTest&&held===1&&ms-from>=300&&ms-from<3000)renewed=true;
        phase='active';from=ms;
      }
      if(ms-from<300)return 'Comprovant l’obertura…';
      if(!settled(135)||color!==16)return retry('Obre a 135° amb el verd.');
      return held&1?'Deixa anar D8.':'Espera que el PIR torni a LOW.';
    }
    if(phase==='active'){
      if(ms-from<300){phase='idle';renewed=false;return 'Mantén la pulsació una mica més.'}
      phase='waiting';from=ms;
    }
    const elapsed=ms-from;
    const wait=n===1?0:n===6?(requested===1?1000:3000):n<=3?2000:3000;
    if(elapsed<wait-80){
      if(!atAngle(135)||(color&4))return retry('La porta s’ha tancat massa aviat.');
      let expected=16;
      if((n===4||n===5||n===7)&&elapsed>=2000){
        expected=n===7&&Math.floor((elapsed-2000)/250)%2?0:8;
      }
      const edge=n===7&&elapsed>=1920?Math.abs(elapsed-Math.round(elapsed/250)*250)<65:
        (n===4||n===5)&&Math.abs(elapsed-2000)<65;
      if(!edge&&color!==expected)return retry('Revisa els colors i els temps.');
      if(renewalTest&&!renewed&&elapsed>=300)return 'Mantén premut D8 ara per renovar el temps.';
      return 'Espera el tancament…';
    }
    if(elapsed<wait+300)return 'Comprovant el tancament…';
    if(!closed)return retry('Revisa el temps i el tancament a 45°.');
    if(renewalTest&&!renewed){
      phase='ready';
      return 'Torna a simular moviment i prem D8 durant l’espera.';
    }
    if(++index===sources.length)return true;
    phase='ready';
    return 'Correcte';
  };
}
