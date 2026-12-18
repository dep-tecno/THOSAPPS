const lessons=[
  ['Quina peça hi ha?', 'Tria una peça blanca o negra. El KY-033 distingeix la llum reflectida. Al simulador, D9 val LOW amb la blanca i HIGH amb la negra. Escriu BLANCA o NEGRA al monitor.', 'A l’aula, prova dues cartolines a la mateixa distància del lector i ajusta’n la sensibilitat. Què passa si el mòdul dona els valors al revés?'],
  ['Una sortida per color', 'El servo fa de desviador. Envia la peça blanca cap a l’esquerra (45°) i la negra cap a la dreta (135°). Mostra l’angle al monitor.', 'Canvia la peça sense tocar el servo. Quina instrucció fa girar el braç?'],
  ['Mentre prems el botó', 'En repòs, centra el braç a 90°. Mantén premut D8 per desviar la peça segons el color. Quan el deixis anar, torna al centre. Mostra l’angle.', 'Amb INPUT_PULLUP, quin valor llegeix D8 quan prems el botó?'],
  ['Una ordre per pulsació', 'Comença a 90°. Llegeix la peça només en el moment de prémer D8. Envia l’angle al monitor una sola vegada i mantén la posició fins a la pulsació següent.', 'Canvia la peça després de deixar anar el botó. Per què el braç ara es queda quiet?'],
  ['Dos comptadors', 'Suma una peça per pulsació al comptador del color corresponent. Escriu primer el total de blanques i després el de negres, separats per una coma. Per exemple, 2,1.', 'Mantén premut el botó. Com evita el programa comptar dues vegades la mateixa peça?'],
  ['Un lot de quatre', 'Classifica quatre peces. A partir de la cinquena pulsació, centra el braç a 90° i escriu PLE sense sumar cap peça. Prem Reinicia per començar un altre lot.', 'Què hauries de canviar perquè cada lot admetés sis peces?']
];

function config(n){
  const servo=n>=1,button=n>=2;
  return {sorter:true,n,serial:true,servo,button,
    pins:['KY-033 · S a D9, 5 V i GND',button?'Polsador D8 a GND':'',
      servo?'SG90 · D10, 5 V externs i GND comú':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const sorterParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const common='Comença a 90°. Llegeix D9 una vegada per pulsació de D8 (INPUT_PULLUP). Mantén l’angle de D10 fins a la pulsació següent. Escriu una sola línia per pulsació a 9600 bauds.';
export const sorterFinals=[
  {group:22,sensor:config(6),name:'Una de cada color',goal:'Accepta les peces alternant blanca i negra. Comença per la blanca.',
    instructions:[common,'Si toca blanca (LOW), accepta-la a 45° i escriu BLANCA. Si toca negra (HIGH), accepta-la a 135° i escriu NEGRA.',
      'Si el color no toca, centra el braç a 90° i escriu NO. Continua esperant el mateix color.']},
  {group:22,sensor:config(7),name:'Dues a cada caixa',goal:'Cada caixa només admet dues peces. Una caixa plena no bloqueja l’altra.',
    instructions:[common,'Classifica les blanques (LOW) a 45° i les negres (HIGH) a 135°. Quan acceptis una peça, mostra els totals de blanques i negres separats per una coma, com ara 1,2.',
      'Si la caixa del seu color ja té dues peces, centra el braç a 90° i escriu PLE. Conserva tots dos comptadors.']}
];

export function sorterCode({n,servo,button},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(servo){
    add('#include <Servo.h>','Incorpora la biblioteca Servo');
    add('Servo desviador;','Crea el servo que guia les peces');
  }
  add('#define lector 9','Senyal del KY-033 a D9');
  if(button)add('#define boto 8','Polsador entre D8 i GND');
  if(n>=3)add('bool anterior = false;','Al principi el botó està lliure');
  if(n>=4){
    add('int blanques = 0;','Peces de la caixa esquerra');
    add('int negres = 0;','Peces de la caixa dreta');
  }
  if(n===5)add('const int limit = 4;','Nombre màxim de peces per lot');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  add('  pinMode(lector, INPUT);','Llegeix el senyal del sensor');
  if(button)add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna');
  if(servo){
    add('  desviador.attach(10);','Envia els impulsos per D10');
    add('  desviador.write(90);','Centra el braç');
  }
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les comprovacions');
  if(button)add('  bool premut = digitalRead(boto) == LOW;','LOW indica que premem');
  if(n>=3)add('  if (premut && !anterior) {','Actua només en començar a prémer');
  if(n===5){
    add('    if (blanques + negres >= limit) {','Comprova si el lot ja és ple');
    add('      desviador.write(90);','Bloqueja les dues sortides');
    add('      Serial.println("PLE");','Avisa que no admet més peces');
    add('    } else {','Encara hi ha lloc');
  }
  const pad=n===5?'      ':n>=3?'    ':'  ';
  const row=(code,note)=>add(pad+code,note);
  row('bool negra = digitalRead(lector) == HIGH;','HIGH indica una peça negra');
  if(!servo){
    row('if (negra) Serial.println("NEGRA");','Identifica la peça negra');
    row('else Serial.println("BLANCA");','Identifica la peça blanca');
  }else if(n<4){
    row('int angle = 45;','Sortida de les blanques');
    row('if (negra) angle = 135;','Sortida de les negres');
    if(n===2)row('if (!premut) angle = 90;','En repòs torna al centre');
    row('desviador.write(angle);','Mou el braç');
    row('Serial.println(angle);','Mostra l’angle demanat');
  }else{
    row('if (negra) {','Comprova el color');
    row('  desviador.write(135);','Desvia cap a la dreta');
    row('  negres++;','Suma una peça negra');
    row('} else {','La peça és blanca');
    row('  desviador.write(45);','Desvia cap a l’esquerra');
    row('  blanques++;','Suma una peça blanca');
    row('}','Fi de la classificació');
    row('Serial.print(blanques);','Escriu el primer total');
    row('Serial.print(",");','Separa els totals');
    row('Serial.println(negres);','Escriu el segon total i salta de línia');
  }
  if(n===5)add('    }','Fi de la comprovació del lot');
  if(n>=3){
    add('  }','Fi de la pulsació nova');
    add('  anterior = premut;','Recorda el botó per a la volta següent');
  }
  add('  delay('+(n>=2?30:100)+');','Espera abans de tornar a llegir');
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

const colors=['blanca','negra'];
const angles=[45,135];
const select=color=>'Tria la peça '+colors[color]+'.';
const at=(servo,angle)=>servo?.target!=null&&Math.abs(servo.target-angle)<=2&&Math.abs(servo.angle-angle)<=2;

// The first three sketches report continuously. Check both directions and return to rest.
function follow(n){
  const trials=n===2?[[0,0],[0,1],[0,0],[1,0],[1,1],[1,0]]:[[0,0],[1,0],[0,0]];
  let step=0,last=-1,changed=0,reading='';
  return (color,down,lines,servo,ms)=>{
    if(last!==2*color+down){
      last=2*color+down;
      changed=ms;
      reading='';
    }
    const [target,press]=trials[step];
    if(color!==target)return select(target);
    if(press!==down)return press?'Mantén premut D8 amb la peça '+colors[color]+'.':'Deixa anar D8.';
    if(lines.length)reading=lines.at(-1);
    const angle=n===2&&!down?90:angles[color];
    if(ms-changed<270)return 'Observa la resposta del muntatge.';
    if(n&&!at(servo,angle))return 'Revisa la posició del braç. Esperem '+angle+'°.';
    if(reading!==(n?String(angle):colors[color].toUpperCase()))return 'Revisa la lectura del monitor.';
    return ++step===trials.length||'Lectura correcta.';
  };
}

export function checkSorter({n,button}){
  const continuous=n<3?follow(n):null;
  const counts=[0,0],refused=[false,false];
  let buffer='',failed='',previous=0,ready=false,action=null,angle=90;
  const fail=text=>failed=text+' Prem Reinicia.';
  const total=()=>counts[0]+counts[1];
  // Guide the next test from the pieces actually presented, even out of order.
  function next(){
    if(n===6){
      const wanted=total()%2;
      if(!refused[1-wanted])return 1-wanted;
      return total()<3?wanted:null;
    }
    if(n===7)return !refused[0]?0:!refused[1]?1:null;
    if(n===5)return total()<4?total()%2:refused.some(Boolean)?null:0;
    if(!counts[0])return 0;
    if(!counts[1])return 1;
    return n===4&&counts[0]<2?0:null;
  }
  function accept(color){
    if(n===5&&total()>=4||n===6&&color!==total()%2||n===7&&counts[color]>=2){
      refused[color]=true;
      angle=90;
      return n===6?'NO':'PLE';
    }
    counts[color]++;
    angle=angles[color];
    if(n===3)return String(angle);
    if(n===6)return colors[color].toUpperCase();
    return counts.join(',');
  }
  return ({connected,valid,active,baud,held,tx,servo,cycles})=>{
    if(failed)return failed;
    if(!connected)return 'Revisa el KY-033, el servo i la massa comuna.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    if(!valid)return button?'Configura D8 amb INPUT_PULLUP i D9 com a entrada.':'Configura D9 com a entrada.';
    const color=(held>>1)&1,down=held&1,ms=cycles/16000,lines=[];
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){lines.push(buffer.trim());buffer=''}
      else buffer=(buffer+String.fromCharCode(byte)).slice(-32);
    }
    if(continuous)return continuous(color,down,lines,servo,ms);
    const pressed=down&&!previous;
    previous=down;
    if(!ready){
      if(lines.length)return fail('Espera una pulsació abans d’escriure al monitor.');
      if(down||ms<250||!at(servo,90))return 'Comença amb el braç a 90° i el botó lliure.';
      ready=true;
    }
    if(pressed){
      if(action)return fail('Espera que el braç acabi el moviment abans de confirmar.');
      action={at:ms,expected:accept(color),seen:false};
    }
    for(const line of lines){
      if(!action||action.seen)return fail('Envia una sola línia per pulsació.');
      if(line!==action.expected)return fail('Revisa el monitor. Esperem '+action.expected+'.');
      action.seen=true;
    }
    if(action){
      if(ms-action.at<320)return 'Mantén la peça mentre es mou el braç.';
      if(!action.seen)return fail('Falta el missatge de la pulsació.');
      if(!at(servo,angle))return fail(action.released!=null?'Mantén la posició fins a la pulsació següent.':'Revisa la posició del braç. Esperem '+angle+'°.');
      if(down)return 'Deixa anar D8.';
      action.released??=ms;
      if(ms-action.released<150)return 'Comprova que el braç manté la posició.';
      action=null;
    }
    if(!at(servo,angle))return fail('Mantén la posició fins a la pulsació següent.');
    const target=next();
    if(target==null)return true;
    return color===target?'Prem D8 amb la peça '+colors[color]+'.':select(target);
  };
}

export function sorterDisplay({servo:hasServo}){
  const get=id=>document.getElementById('sorter-'+id);
  const scene=get('scene'),piece=get('piece'),name=get('color'),arm=get('arm'),state=get('state');
  get('routing').setAttribute('visibility',hasServo?'visible':'hidden');
  let last='';
  return (servo,held)=>{
    const angle=servo?.target==null?null:Math.round(servo.angle);
    const key=held+'/'+angle;
    if(key===last)return;
    last=key;
    scene.hidden=false;
    const color=(held>>1)&1;
    piece.setAttribute('fill',color?'#101622':'#fff');
    name.textContent='Peça '+colors[color];
    arm.setAttribute('transform','rotate('+(90-(angle??90))+' 194 24)');
    arm.setAttribute('opacity',angle==null?0.25:1);
    state.textContent=!hasServo?'D9 · '+(color?'HIGH':'LOW'):angle==null?'Sense impulsos':
      angle<50?'Esquerra':angle>130?'Dreta':Math.abs(angle-90)<=2?'Centre':'En moviment';
  };
}
