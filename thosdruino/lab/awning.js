import {voltage} from './analog.js?v=uno-20261216-28';
import {gardenValues} from './garden.js?v=uno-20261216-28';

const lessons=[
  ['Sol o ombra?', 'Mou el control de llum. Escriu SOL al monitor quan A0 arribi a 512 i OMBRA per sota. Compara el percentatge de llum amb la lectura d’A0.', 'Què marca A0 al 25 %, al 50 % i al 75 %? El valor puja sempre al mateix ritme?'],
  ['Despleguem el tendal', 'Quan A0 sigui 512 o més, desplega el tendal a 135°. Amb menys llum, recull-lo a 45°. Mostra l’angle al monitor.', 'Canvia el llindar. Quan es desplega ara?'],
  ['Ombra a mida', 'Transforma la lectura de la LDR, de 0 a 1023, en un angle de 45° a 135°. Com més llum hi hagi, més s’estendrà el tendal.', 'Observa els dos extrems del regulador. La LDR arriba a donar 0 o 1023?'],
  ['La pluja té prioritat', 'Desplega a 135° si A0 és igual o superior a 512 i la placa està seca. Si A1 baixa de 550, recull a 45° encara que faci sol.', 'Deixa la llum al màxim. Què passa si la placa passa del 50 % al 51 %?'],
  ['Núvols passatgers', 'Comença a 45°. En sec, desplega a 135° quan A0 arribi a 700 i recull a 45° quan baixi a 350 o menys. Entremig, conserva la posició. La pluja sempre recull el tendal.', 'Compara el 50 % de llum venint de la foscor i venint del sol intens.'],
  ['Recollida manual', 'Amb A0 a 512 o més i la placa seca, desplega a 135°. Mentre premis D8 o si A1 baixa de 550, recull a 45°. En deixar anar el botó, torna al mode automàtic.', 'Prova el botó amb sol i amb pluja. En quin cas torna a sortir el tendal?']
];
function config(n){
  const servo=n>0,rain=n>=3,button=n===5||n===7;
  return {awning:true,n,ldr:true,servo,rain,button,serial:true,pins:['5 V → LDR (fotoresistència) → A0 → 10 kΩ → GND',
    rain?'Pluja AO a A1':'',servo?'SG90 · D9, 5 V externs i GND comú':'',button?'Polsador D8 i GND':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const awningParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const serial='Mostra només l’angle en graus a cada volta, en línies a 9600 bauds.';
export const awningFinals=[
  {group:16,sensor:config(6),name:'Tres posicions',goal:'Regula l’ombra de la terrassa amb tres obertures i dona prioritat a la pluja.',
    instructions:['En sec, recull a 45° si A0 és inferior a 350. Entre 350 i 699, deixa el tendal a 90°. A partir de 700, desplega a 135°.',
      'Quan A1 baixi de 550, recull a 45° amb qualsevol nivell de llum.',serial]},
  {group:16,sensor:config(7),name:'El bloqueig de la terrassa',goal:'Fes que una pulsació bloquegi el tendal recollit i que una altra el desbloquegi.',
    instructions:['Comença en mode automàtic. Desplega a 135° si A0 arriba a 512 i A1 és igual o superior a 550. Altrament, recull a 45°.',
      'Amb la primera pulsació de D8, recull i mantén el bloqueig quan deixis anar el botó. Amb la següent, torna al mode automàtic.',
      'Canvia de mode una sola vegada per pulsació. Si plou, el tendal sempre ha d’estar recollit.',serial]}
];
export function awningCode({n,servo,rain,button},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(servo){
    add('#include <Servo.h>','Incorpora la biblioteca Servo');
    add('Servo tendal;','Crea el servo del tendal');
  }
  add('#define llum A0','Entrada del divisor amb la LDR');
  if(rain)add('#define placa A1','Sortida analògica de la placa de pluja');
  if(button)add('#define boto 8','Polsador connectat a massa');
  if(n===4)add('int angle = 45;','Recorda l’angle entre lectures');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre la comunicació sèrie');
  if(button)add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna');
  if(servo){
    add('  tendal.attach(9);','Envia els impulsos per D9');
    add('  tendal.write(45);','Comença amb el tendal recollit');
  }
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les lectures');
  add('  int valor = analogRead(llum);','Llegeix la llum a A0');
  if(rain){
    add('  int gotes = analogRead(placa);','Llegeix la placa de pluja a A1');
    add('  bool plou = gotes < 550;','Amb aigua, la lectura baixa');
  }
  if(button)add('  bool premut = digitalRead(boto) == LOW;','LOW indica que prems');
  if(n===0){
    add('  if (valor >= 512) {','Si hi ha prou llum');
    add('    Serial.println("SOL");','Indica que fa sol');
    add('  } else {','Si hi ha poca llum');
    add('    Serial.println("OMBRA");','Indica que hi ha ombra');
    add('  }','Fi de la decisió');
  }else{
    if(n===2){
      add('  int angle = map(valor, 0, 1023, 45, 135);','Converteix la lectura en graus');
    }else if(n===4){
      add('  if (plou || valor <= 350) {','Si plou o hi ha poca llum');
      add('    angle = 45;','Recull el tendal');
      add('  } else if (valor >= 700) {','Si està sec i fa molt sol');
      add('    angle = 135;','Desplega el tendal');
      add('  }','Al mig conserva l’angle anterior');
    }else{
      add('  int angle = 45;','Per defecte, recull el tendal');
      const condition='valor >= 512'+(rain?' && !plou':'')+(button?' && !premut':'');
      add('  if ('+condition+') {',button?'Sol, placa seca i botó lliure':rain?'Cal sol i una placa seca':'Si hi ha prou llum');
      add('    angle = 135;','Desplega el tendal');
      add('  }','Fi de la decisió');
    }
    add('  tendal.write(angle);','Mou el servo');
    add('  Serial.println(angle);','Mostra els graus al monitor');
  }
  add('  delay('+(button?60:150)+');','Espera abans de tornar a llegir');
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

export const lightValue=position=>Math.floor(voltage(true,position)*1024/5);
export const rainValue=position=>gardenValues(0,position)[1];

// Light %, wetness %, expected serial line / angle, button held.
// Repeated levels deliberately check whether the sketch remembers its previous state.
const steps=[
  [[0,0,'OMBRA'],[49,0,'OMBRA'],[50,0,'SOL'],[100,0,'SOL'],[0,0,'OMBRA']],
  [[0,0,45],[50,0,135],[49,0,45],[100,0,135],[0,0,45]],
  [0,25,50,75,100,50].map(p=>[p,0,45+Math.floor(lightValue(p)*90/1023)]),
  [[0,0,45],[100,0,135],[100,50,135],[100,51,45],[100,100,45],[100,0,135],[0,0,45]],
  [[0,0,45],[50,0,45],[75,0,135],[50,0,135],[25,0,45],[100,0,135],[100,100,45],[50,100,45],[50,0,45]],
  [[0,0,45],[100,0,135],[100,0,45,true],[100,0,135],[100,100,45],[100,100,45,true],[100,100,45],[100,0,135]],
  [[0,0,45],[50,0,90],[100,0,135],[100,51,45],[50,51,45],[50,50,90],[25,50,45],[75,50,135]],
  [[0,0,45],[100,0,135],[100,0,45,true],[100,0,45],[0,0,45],[100,0,45],[100,0,135,true],[100,0,135],[100,100,45],[100,0,135]]
];
export function checkAwning({n,servo:hasServo}){
  let step=0,last='',start=0,matched=0,line='';
  return ({connected,valid,active,baud,position,garden,held,servo,tx,cycles})=>{
    if(!connected||!valid)return 'Comprova la LDR, el servo i les entrades.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    const [light,rain,expected,down=false]=steps[n][step];
    const key=[position,garden[1],held].join('/');
    if(key!==last){last=key;start=cycles;line='';matched=0}
    if(position!==light)return 'Posa la llum al '+light+' %.';
    if(garden[1]!==rain)return 'Posa la placa de pluja al '+rain+' %.';
    if(!!(held&1)!==down)return down?'Mantén premut D8.':'Deixa anar D8.';
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-32);continue}
      matched=line.trim()===String(expected)?matched+1:0;
      line='';
    }
    if(cycles-start<6400000)return 'Comprovant…';
    if(matched<2)return 'Revisa la decisió i el valor del monitor.';
    if(hasServo&&(servo?.target==null||Math.abs(servo.target-expected)>2||Math.abs(servo.angle-expected)>2))
      return 'Comprova l’angle del servo a D9.';
    if(++step===steps[n].length)return true;
    return 'Correcte';
  };
}
