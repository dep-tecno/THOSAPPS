const lessons=[
  ['Quant dura una pulsació?', 'Mantén premut D8 i deixa’l anar. Calcula la durada restant dues lectures de millis(). Escriu els mil·lisegons al monitor. Fes una pulsació curta i una de llarga.', 'Quina diferència hi ha entre l’instant en què prems el botó i la durada de la pulsació?'],
  ['El senyal de sortida', 'Prem i deixa anar D8 per començar. Encén el vermell durant 1,5 segons. Després canvia al verd i escriu ARA al monitor.', 'Amb delay(), què passa si tornes a prémer mentre el semàfor està vermell?'],
  ['El temps de reacció', 'Prem i deixa anar D8 per iniciar una ronda. Quan aparegui el verd, torna a prémer tan ràpid com puguis. Apaga el verd i mostra els mil·lisegons que has trigat.', 'Per què guardem l’instant de sortida quan s’encén el verd i no quan comença la ronda?'],
  ['Sortida falsa!', 'Fes variar l’espera entre 1.200 i 2.500 ms. Si prems en vermell, encén només el groc i escriu FALS. Prova una sortida falsa i una de vàlida.', 'Per què el programa comprova el botó dins del while en lloc d’utilitzar delay() durant tota l’espera?'],
  ['Un marcador amb agulla', 'El servo assenyala el temps de reacció. Converteix de 0 a 1.000 ms en un angle de 30° a 150°. Si trigues més, deixa el braç a 150° i mostra el temps real al monitor.', 'Quin angle correspon a 500 ms? Dibuixa l’escala en una cartolina per al servo de l’aula.'],
  ['El rècord personal', 'Guarda el temps més baix de les rondes vàlides. Mostra el temps i el rècord separats per una coma, per exemple 420,310. L’agulla indica el rècord. Fes una ronda ràpida i després una de més lenta.', 'Per què declarem millor fora de loop()? Què passa amb el rècord si fas una sortida falsa?']
];

function config(n){
  const led=n>0,yellow=n>=3,servo=n>=4;
  return {reflex:true,n,serial:true,button:true,led,yellow,servo,
    pins:['Polsador D8 a GND',led?'Semàfor · R D2, '+(yellow?'Y D3, ':'')+'G D4 i GND':'',
      servo?'SG90 · D9, 5 V externs i GND comú':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const reflexParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const start='Comença amb el servo de D9 a 30° i els llums apagats. Prem i deixa anar D8 (INPUT_PULLUP). Encén el vermell 1.500 ms i canvia al verd.';
const stop='Prova una sortida falsa en vermell. Encén només el groc, conserva l’angle i escriu FALS. Si prems en verd, apaga els llums i mesura el temps des que s’ha encès. Una línia per ronda a 9600 bauds.';
export const reflexFinals=[
  {group:23,sensor:config(6),name:'Mig segon',goal:'Indica amb el servo si has reaccionat en mig segon o menys.',
    instructions:[start,stop,'Mostra el temps en mil·lisegons. Fins a 500 ms inclosos, mou el servo a 45°. Si trigues més, mou-lo a 135°. Prova els dos casos.']},
  {group:23,sensor:config(7),name:'La mitjana de tres',goal:'Calcula la mitjana després de cada ronda vàlida. Completa tres rondes amb temps diferents.',
    instructions:[start,stop,'Escriu el temps i la mitjana entera de les rondes vàlides separats per una coma. Les sortides falses no compten.',
      'Indica la mitjana amb el servo. Converteix 0–1.000 ms en 30°–150°. A partir de 1.000 ms, mantén 150°.']}
];

export function reflexCode({n,servo,led,yellow},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(servo){
    add('#include <Servo.h>','Incorpora la biblioteca Servo');
    add('Servo agulla;','El braç fa d’agulla');
  }
  add('#define boto 8','Polsador entre D8 i GND');
  if(led){
    add('#define vermell 2','Espera');
    if(yellow)add('#define groc 3','Sortida falsa');
    add('#define verd 4','Senyal de sortida');
  }
  if(n===5){
    add('unsigned long millor = 0;','Conserva el rècord entre rondes');
    add('bool primera = true;','Encara no tenim cap temps');
  }
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  add('  pinMode(boto, INPUT_PULLUP);','LOW indica que premem');
  if(led){
    add('  pinMode(vermell, OUTPUT);','Configura el vermell');
    if(yellow)add('  pinMode(groc, OUTPUT);','Configura el groc');
    add('  pinMode(verd, OUTPUT);','Configura el verd');
  }
  if(servo){
    add('  agulla.attach(9);','Envia els impulsos per D9');
    add('  agulla.write(30);','Posa l’agulla al zero');
  }
  add('}','Fi de la preparació');
  if(led){
    add('void deixaAnar() {','Agrupa els passos per esperar que deixis anar D8');
    add('  delay(25);','Espera que el contacte s’estabilitzi');
    add('  while (digitalRead(boto) == LOW) {}','Espera mentre el botó estigui premut');
    add('  delay(25);','Evita els rebots en deixar-lo anar');
    add('}','Fi de la funció');
  }
  add('void loop() {','Prepara una nova ronda');
  add('  if (digitalRead(boto) == HIGH) return;','Espera la primera pulsació');
  if(!led){
    add('  unsigned long inici = millis();','Desa l’instant inicial');
    add('  while (digitalRead(boto) == LOW) {}','Espera que deixis anar el botó');
    add('  unsigned long temps = millis() - inici;','Calcula la durada en ms');
    add('  Serial.println(temps);','Mostra la durada');
    add('  delay(25);','Evita els rebots del contacte');
  }else{
    add('  deixaAnar();','Comença quan deixes anar el botó');
    if(n===1)add('  digitalWrite(verd, LOW);','Apaga el verd de la ronda anterior');
    if(yellow)add('  digitalWrite(groc, LOW);','Esborra l’avís anterior');
    add('  digitalWrite(vermell, HIGH);','Encén el vermell');
    if(yellow){
      add('  unsigned long espera = random(1200, 2501);','Tria de 1.200 a 2.500 ms');
      add('  unsigned long inici = millis();','Anota quan comença l’espera');
      add('  while (millis() - inici < espera) {','Mentre duri el vermell');
      add('    if (digitalRead(boto) == LOW) {','Detecta una sortida falsa');
      add('      digitalWrite(vermell, LOW);','Apaga el vermell');
      add('      digitalWrite(groc, HIGH);','Encén el groc');
      add('      Serial.println("FALS");','Avisa al monitor');
      add('      deixaAnar();','Espera que deixis anar el botó');
      add('      return;','Anul·la la ronda sense comptar-la');
      add('    }','Fi de la comprovació');
      add('  }','Fi de l’espera');
    }else add('  delay(1500);','Espera un segon i mig');
    add('  digitalWrite(vermell, LOW);','Apaga el vermell');
    add('  digitalWrite(verd, HIGH);','Dona la sortida');
    if(n===1)add('  Serial.println("ARA");','Anuncia la sortida');
    else{
      add('  unsigned long sortida = millis();','Desa l’instant del verd');
      add('  while (digitalRead(boto) == HIGH) {}','Espera la resposta');
      add('  unsigned long temps = millis() - sortida;','Mesura la reacció en ms');
      add('  digitalWrite(verd, LOW);','Apaga el verd');
      if(n===5){
        add('  if (primera || temps < millor) {','Primer temps o nou rècord');
        add('    millor = temps;','Desa la millor marca');
        add('    primera = false;','Ja tenim un temps vàlid');
        add('  }','Fi de la comparació');
        add('  Serial.print(temps);','Mostra el temps de la ronda');
        add('  Serial.print(",");','Separa els dos valors');
        add('  Serial.println(millor);','Mostra el rècord');
      }else add('  Serial.println(temps);','Mostra el temps de reacció');
      if(servo){
        add('  int marca = min('+(n===5?'millor':'temps')+', 1000UL);','Limita només l’escala a un segon');
        add('  int angle = map(marca, 0, 1000, 30, 150);','Transforma mil·lisegons en graus');
        add('  agulla.write(angle);','Mou l’agulla del marcador');
      }
      add('  deixaAnar();','Evita que la mateixa pulsació iniciï una altra ronda');
    }
  }
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

function serialLines(){
  let buffer='';
  return bytes=>{
    const lines=[];
    for(const byte of bytes){
      if(byte===13)continue;
      if(byte===10){lines.push(buffer.trim());buffer=''}
      else buffer=(buffer+String.fromCharCode(byte)).slice(-40);
    }
    return lines;
  };
}

const red=4,yellow=8,green=16;
const atAngle=(arm,angle)=>arm?.target!=null&&Math.abs(arm.target-angle)<=2&&Math.abs(arm.angle-angle)<=2;
const scale=ms=>30+Math.floor(Math.min(1000,ms)*120/1000);

// Compare the sketch's UART report with D8 and D4 in AVR time. The worker samples
// at intervals of up to 20 ms, including when a browser is slower than the Uno.
export function checkReflex({n,servo:hasServo}){
  const read=serialLines(),times=[];
  let phase='ready',since=0,previous=false,failed='',early=false,angle=30;
  let outcome='',report=null,elapsed=0,expectedLights=0;
  const fail=text=>failed=text+' Prem Reinicia.';
  const needsFalse=()=>!early&&(n===3||n===6||n===7&&times.length>=1);
  function complete(){
    if(n===0||n===6)return times.some(t=>t<=500)&&times.some(t=>t>500);
    if(n===4)return times.some(t=>t<1000)&&times.some(t=>t>=1000);
    if(n===5)return times.length>=2&&times.at(-1)>Math.min(...times);
    if(n===7)return times.length>=3&&new Set(times).size>1;
    return times.length>0;
  }
  function next(){
    if(needsFalse())return 'Prova una sortida falsa.';
    if(n===4)return times.some(t=>t<1000)?'Espera més d’un segon en verd.':'Respon abans d’un segon.';
    if(n===5&&times.length)return 'Prova de trigar més que el teu rècord.';
    if(n===6)return times.some(t=>t<=500)?'Triga més de 500 ms.':'Respon en 500 ms o menys.';
    if(n===7)return 'Ronda '+(times.length+1)+'. Varia el temps de resposta.';
    return 'Espera el verd.';
  }
  return ({connected,valid,active,baud,held,cycles,tx,mask,servo})=>{
    if(failed)return failed;
    if(!connected)return 'Revisa D8 i les connexions del muntatge.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    if(!valid)return 'Configura D8 amb INPUT_PULLUP.';
    const ms=cycles/16000,down=!!(held&1),press=down&&!previous,lights=mask&28;
    previous=down;
    const enter=state=>{phase=state;since=ms};
    const finish=kind=>{outcome=kind;report=null;enter('result')};
    if(phase==='ready'){
      if(hasServo&&!atAngle(servo,angle))return 'Situa l’agulla a '+angle+'°.';
      if(lights!==expectedLights)return 'Revisa els llums abans de començar.';
      if(press)enter('held');
    }else if(phase==='held'&&!down){
      if(!n){elapsed=ms-since;finish('time')}
      else enter('start');
    }else if(phase==='start'){
      if(lights===red)enter('red');
      else if(ms-since>350)return fail('Encén només el vermell quan deixis anar D8.');
    }else if(phase==='red'){
      const wait=ms-since,variable=n>=3&&n<=5;
      if(lights===green){
        if(variable?wait<1160||wait>2540:Math.abs(wait-1500)>45)return fail('Revisa la durada del vermell.');
        if(n===1)finish('signal');
        else enter('green');
      }else if(press){
        if(n<3)return fail('Espera el verd abans de tornar a prémer.');
        finish('false');
      }else if(wait>(variable?2600:1600))return fail('Apaga el vermell i dona la sortida amb el verd.');
    }else if(phase==='green'){
      if(press){elapsed=ms-since;finish('time')}
      else if(lights!==green)return fail('Mantén el verd fins que es premi D8.');
    }
    for(const line of read(tx)){
      if(phase!=='result'||report!==null)return fail('Escriu una sola línia al final de cada ronda.');
      report=line;
    }
    if(phase==='result'){
      if(ms-since<350)return 'Comprovant la ronda…';
      if(report===null)return fail('Falta el resultat al monitor.');
      expectedLights=outcome==='false'?yellow:outcome==='signal'?green:0;
      if(lights!==expectedLights)return fail('Revisa el color del semàfor al final de la ronda.');
      if(outcome==='signal')return report==='ARA'||fail('Escriu ARA en encendre el verd.');
      if(outcome==='false'){
        if(report!=='FALS')return fail('Escriu FALS si prems en vermell.');
        early=true;
      }else{
        const pair=n===5||n===7;
        if(!(pair?/^\d+,\d+$/:/^\d+$/).test(report))return fail('Revisa el format del resultat al monitor.');
        const [time,value]=report.split(',').map(Number);
        if(Math.abs(time-elapsed)>30)return fail(n?'Mesura des del verd fins a la pulsació.':'Mesura des que prems fins que deixes anar.');
        times.push(time);
        if(n===5&&value!==Math.min(...times))return fail('Conserva el temps més baix de les rondes vàlides.');
        if(n===7&&value!==Math.floor(times.reduce((a,b)=>a+b,0)/times.length))return fail('Revisa la mitjana. Compta només les rondes vàlides.');
        if(hasServo)angle=n===6?(time<=500?45:135):scale(pair?value:time);
      }
      if(hasServo&&!atAngle(servo,angle))return fail('Revisa el marcador. Esperem '+angle+'°.');
      if(complete()&&!needsFalse())return true;
      enter('release');
    }
    if(phase==='release'){
      if(down)return 'Deixa anar D8.';
      enter('ready');
    }
    if(phase==='held')return n?'Deixa anar D8 per començar.':ms-since>520?'Deixa anar D8.':'Deixa anar D8 per mesurar la durada.';
    if(phase==='start')return 'Espera el vermell.';
    if(phase==='red')return needsFalse()?'Prem ara en vermell.':'En vermell, espera.';
    if(phase==='green'){
      const slow=n===4&&times.some(t=>t<1000)||n===6&&times.some(t=>t<=500)||n===5&&times.length;
      return 'Verd! '+(slow?next():'Prem D8.');
    }
    if(!n)return times.some(t=>t<=500)?'Mantén premut D8 més de mig segon.':'Fes una pulsació curta a D8.';
    return 'Prem i deixa anar D8. '+next();
  };
}

// The lamps and needle follow the outputs. Only the sketch supplies the score.
export function reflexDisplay({n,servo:hasServo}){
  const get=id=>document.getElementById('reflex-'+id);
  const scene=get('scene'),dial=get('dial'),lights=get('lights'),needle=get('needle');
  const lamps=[get('red'),get('yellow'),get('green')],read=serialLines();
  const time=get('time'),caption=get('caption');
  lights.hidden=!n;
  dial.toggleAttribute('hidden',!hasServo);
  get('left').textContent=n===6?'45°':'0';
  get('middle').textContent=n===6?'500 ms':'500';
  get('right').textContent=n===6?'135°':'1000';
  dial.setAttribute('aria-label',n===6?'Posició del servo en graus':'Temps de 0 a 1.000 mil·lisegons');
  time.textContent='—';
  caption.textContent=n?'Temps de reacció':'Durada de la pulsació';
  if(n===1)caption.textContent='Senyal de sortida';
  let last=-1,position=-1;
  return (servo,held,mask,tx)=>{
    scene.hidden=false;
    const state=mask&28;
    if(last!==state){
      last=state;
      lamps.forEach((lamp,i)=>lamp.classList.toggle('lit',!!(state&(4<<i))));
      if(state===red){time.textContent='Espera';caption.textContent='Vermell'}
      if(state===green){time.textContent='ARA';caption.textContent='Verd'}
      if(state===yellow){time.textContent='Groc';caption.textContent='Sortida falsa'}
    }
    if(!n&&(held&1))time.textContent='Premut';
    if(hasServo&&position!==servo?.angle){
      position=servo?.angle;
      needle.setAttribute('transform','rotate('+((position??90)-90)+' 98 99)');
    }
    for(const line of read(tx)){
      if(line==='FALS'){time.textContent='FALS';caption.textContent='Sortida falsa'}
      else if(/^\d+(,\d+)?$/.test(line)){
        const [ms,summary]=line.split(',');
        time.textContent=ms+' ms';
        caption.textContent=summary?(n===5?'Rècord':'Mitjana')+' · '+summary+' ms':n?'Temps de reacció':'Durada de la pulsació';
      }
    }
  };
}
