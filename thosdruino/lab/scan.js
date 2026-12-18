const lessons=[
  ['Una funció per mesurar','Orienta el sensor a 90°. La funció mesura() retorna els centímetres. Canvia la distància del centre i comprova el resultat al monitor. Escriu 0 per retirar l’obstacle.','Quin valor retorna la funció si no arriba cap eco?'],
  ['L’angle com a paràmetre','Fes servir la mateixa funció per mirar primer a 45° i després a 135°. Escriu les dues distàncies al monitor, una per línia.','Per què esperem abans d’enviar l’impuls? Prova de reduir l’espera a 50 ms.'],
  ['Explorem tres direccions','Recorre 45°, 90° i 135° amb un bucle for. Escriu l’angle i la distància separats per dos punts, com ara 45:60.','Quin valor suma el bucle a cada volta? Quantes vegades cridem mesura()?'],
  ['Quin obstacle és més a prop?','Compara les tres mesures i mostra només la distància més curta de cada escombratge. Ignora els zeros. Si no hi ha cap eco, mostra 0.','Per què cal tornar a posar el mínim a zero al principi de cada escombratge?'],
  ['En quina direcció és?','Guarda també l’angle de l’obstacle més proper. Mostra només l’angle. Si hi ha empat, conserva el primer. Si no hi ha eco, mostra 0.','Prova dues distàncies iguals. Què canviaria si fessis servir <= en lloc de <?'],
  ['Apuntem a l’obstacle','Després de mirar les tres direccions, apunta a l’obstacle més proper durant un segon. Mostra el seu angle al monitor. Sense cap eco, mostra 0 i torna al centre.','Canvia l’obstacle de lloc durant un escombratge. Quan reacciona el servo?']
];
function config(n){
  return {scan:true,n,sonar:true,servo:true,serial:true,pins:'HC-SR04 · TRIG D8, ECHO D9, 5 V i GND · SG90 · S a D10, 5 V externs i GND comú · 9600 bauds'};
}
export const scanParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const explore='Mira a 45°, 90° i 135°, en aquest ordre. Espera que el servo arribi abans de mesurar. Repeteix l’escombratge.';
export const scanFinals=[
  {group:18,sensor:config(6),name:'Comptem obstacles',goal:'Quants obstacles hi ha a 30 cm o menys?',
    instructions:[explore,'Compta les distàncies entre 1 i 30 cm, inclosos. Ignora les lectures sense eco.',
      'Escriu només el recompte de cada escombratge, en una línia a 9600 bauds. Torna a començar el recompte a cada passada.']},
  {group:18,sensor:config(7),name:'L’obstacle més llunyà',goal:'Orienta el sensor cap a l’obstacle detectat més llunyà.',
    instructions:[explore,'Ignora les lectures sense eco. Si hi ha empat, tria el primer angle.',
      'Escriu només l’angle triat en una línia a 9600 bauds i apunta-hi durant un segon. Si no reps cap eco, escriu 0 i apunta a 90° durant un segon.']}
];

export function scanCode({n},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#include <Servo.h>','Incorpora la biblioteca Servo');
  add('Servo cap;','Suport giratori del sensor');
  add('#define trig 8','Impuls de sortida');
  add('#define eco 9','Resposta del sensor');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  add('  pinMode(trig, OUTPUT);','Envia l’impuls');
  add('  pinMode(eco, INPUT);','Rep l’eco');
  add('  cap.attach(10);','Connecta el servo a D10');
  if(!n)add('  cap.write(90);','Mira al centre');
  add('}','Fi de la preparació');
  add(n?'int mesura(int angle) {':'int mesura() {',n?'Rep un angle i retorna un enter':'Aquesta funció retorna un enter');
  if(n)add('  cap.write(angle);','Gira cap a l’angle rebut');
  add('  delay(350);','Espera que el servo arribi');
  add('  digitalWrite(trig, LOW);','Comença amb TRIG a zero');
  add('  delayMicroseconds(2);','Espera dos microsegons');
  add('  digitalWrite(trig, HIGH);','Inicia l’impuls');
  add('  delayMicroseconds(10);','Mantén-lo deu microsegons');
  add('  digitalWrite(trig, LOW);','Acaba l’impuls');
  add('  unsigned long temps = pulseInLong(eco, HIGH, 30000);','Espera l’eco fins a 30 ms');
  add('  return (temps + 29) / 58;','Retorna els cm arrodonits o 0 sense eco');
  add('}','Fi de la funció');
  add('void loop() {','Repeteix les mesures');
  if(!n){
    add('  int cm = mesura();','Crida la funció i desa el resultat');
    add('  Serial.println(cm);','Mostra la distància del centre');
  }else if(n===1){
    add('  Serial.println(mesura(45));','Mesura a l’esquerra i mostra els cm');
    add('  Serial.println(mesura(135));','Repeteix a la dreta');
  }else{
    if(n>=3)add('  int minim = 0;','Encara no tenim cap distància');
    if(n>=4)add('  int direccio = 0;','Encara no tenim cap angle');
    add('  for (int a = 45; a <= 135; a += 45) {','Mira a 45°, 90° i 135°');
    add('    int cm = mesura(a);','Mesura en aquesta direcció');
    if(n===2){
      add('    Serial.print(a);','Escriu l’angle');
      add('    Serial.print(":");','Separa els dos valors');
      add('    Serial.println(cm);','Acaba la línia amb els cm');
    }else{
      add('    if (cm > 0 && (minim == 0 || cm < minim)) {','Primer eco o distància més curta');
      add('      minim = cm;','Recorda el nou mínim');
      if(n>=4)add('      direccio = a;','Guarda també el seu angle');
      add('    }','Fi de la comparació');
    }
    add('  }','Fi de l’escombratge');
    if(n===3)add('  Serial.println(minim);','Mostra el mínim o 0 sense eco');
    if(n>=4)add('  Serial.println(direccio);','Mostra l’angle o 0 sense eco');
    if(n===5){
      add('  if (direccio == 0) direccio = 90;','Sense eco, mira al centre');
      add('  cap.write(direccio);','Apunta a l’angle escollit');
      add('  delay(1000);','Mantén l’ordre un segon');
    }
  }
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

const angles=[45,90,135];
const directions=n=>n===0?[90]:n===1?[45,135]:angles;
const initial=n=>[60,40,80].map((cm,i)=>directions(n).includes(angles[i])?cm:0);

export function scanDisplay({n},send){
  const get=id=>document.getElementById('scan-'+id);
  const scene={distances:initial(n),revision:0};
  const arm=get('arm'),output=get('reading');
  const controls=get('controls');
  get('scene').hidden=false;
  output.textContent='Esperant l’impuls…';
  angles.forEach((angle,i)=>{
    const target=get('targets').children[i];
    const enabled=directions(n).includes(angle);
    const draw=()=>{
      const cm=scene.distances[i];
      target.setAttribute('visibility',enabled&&cm?'visible':'hidden');
      target.setAttribute('transform','rotate('+(angle-90)+') translate(0 '+(-12-cm*.52)+')');
    };
    draw();
    if(!enabled)return;
    const label=document.createElement('label'),input=document.createElement('input');
    label.textContent=angle+'°';
    Object.assign(input,{type:'number',min:0,max:120,step:1,id:'scan-'+angle,value:scene.distances[i],
      title:'De 2 a 120 cm o 0 per retirar l’obstacle. Prem Retorn.'});
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}};
    input.onchange=()=>{
      const value=input.valueAsNumber;
      if(!input.validity.valid||!Number.isFinite(value)||value===1){
        input.value=scene.distances[i];
        return;
      }
      if(scene.distances[i]===value)return;
      scene.distances[i]=value;
      scene.revision++;
      draw();
      output.textContent='Esperant l’impuls…';
      send(scene);
    };
    label.append(input);
    controls.append(label);
  });
  let lastEcho=-1;
  return {scene,render(servo,reading){
    arm.setAttribute('visibility',servo?.target==null?'hidden':'visible');
    if(servo)arm.setAttribute('transform','rotate('+(servo.angle-90)+')');
    if(reading?.revision===scene.revision&&reading.at!==lastEcho){
      lastEcho=reading.at;
      output.textContent=reading.bearing?reading.bearing+'° · '+(reading.cm?reading.cm+' cm':'Sense eco'):'Entre direccions';
    }
  }};
}

// Each edit requests a fresh sweep. Never combine measurements from different scenes.
const changes=[
  [[90,25],[90,0]],
  [[45,20],[135,0]],
  [[90,0],[135,25]],
  [[135,15],[135,0],[90,0],[45,0]],
  [[45,40],[45,0],[135,15]],
  [[135,20],[135,0],[90,0],[45,0]],
  [[45,30],[90,20],[135,31],[45,0]],
  [[135,0],[90,60],[45,0],[90,0]]
];
function expected(n,values){
  if(n<3)return directions(n).map(a=>(n===2?a+':':'')+values[a/45-1]);
  if(n===6)return [String(values.filter(cm=>cm>0&&cm<=30).length)];
  const valid=values.filter(Boolean);
  const cm=valid.length?(n===7?Math.max(...valid):Math.min(...valid)):0;
  return [String(n===3?cm:cm?angles[values.indexOf(cm)]:0)];
}

export function checkScan({n}){
  const order=directions(n),goal=initial(n),point=n===5||n===7;
  let step=0,revision=-1,last=-1,count=0,lines=[],partial='',aimed=null,hint='';
  function reset(){
    count=0;lines=[];partial='';aimed=null;
  }
  return ({connected,active,baud,scene,reading,servo,cycles,tx})=>{
    if(!connected||!scene)return 'Revisa TRIG, ECHO, el servo i GND.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    if(revision!==scene.revision){
      revision=scene.revision;reset();hint='';
    }
    const wrong=goal.findIndex((cm,i)=>cm!==scene.distances[i]);
    if(wrong!==-1)return 'A '+angles[wrong]+'° posa '+goal[wrong]+' cm i prem Retorn.';
    if(servo?.target==null)return 'Comprova el senyal del servo a D10.';
    if(!reading||reading.revision!==revision||cycles-reading.at>32000000)return 'Esperant una mesura amb TRIG i ECHO.';
    if(last!==reading.at){
      last=reading.at;
      if(!reading.bearing){
        reset();
        hint='Espera que el servo arribi abans de mesurar.';
        return hint;
      }
      if(reading.bearing!==order[count]){
        reset();
        hint='Mesura a '+order.join('°, ')+'° en aquest ordre.';
        if(reading.bearing!==order[0])return hint;
      }
      if((reading.cm??0)!==goal[reading.bearing/45-1]){reset();return 'Revisa l’eco.'}
      count++;
      hint='';
    }
    if(!count)return hint||'Esperant el primer angle…';
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){
        if(lines.length<=order.length)lines.push(partial.trim());
        partial='';
      }else partial=(partial+String.fromCharCode(byte)).slice(-32);
    }
    if(count!==order.length)return 'Mesurant… '+count+'/'+order.length;
    const result=expected(n,goal);
    if(lines.length!==result.length||lines.some((v,i)=>v!==result[i]))
      return cycles-last<1600000?'Llegint el monitor…':'Revisa el resultat al monitor sèrie.';
    if(point){
      const angle=Number(result[0])||90;
      if(Math.abs(servo.target-angle)>2||Math.abs(servo.angle-angle)>2){
        aimed=null;
        return 'Apunta a '+angle+'° durant un segon.';
      }
      aimed??=cycles;
      if(cycles-aimed<8000000||cycles-last<14400000)return 'Mantén la posició…';
    }
    if(step===changes[n].length)return true;
    const [angle,cm]=changes[n][step++];
    goal[angle/45-1]=cm;
    reset();
    return 'Correcte';
  };
}
