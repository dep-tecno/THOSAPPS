// HC-SR04 with default PB0 (TRIG) and PB1 (ECHO), 16 MHz Uno.
export function attachSonar(cpu,port,PinState,probe,trig=0,echoPort=port,echo=1){
  let start=null,next=0,distance=80,sample=null;
  echoPort.setPin(echo,false);
  port.addListener(()=>{
    const mode=port.pinState(trig);
    if(mode===PinState.High){start??=cpu.cycles;return}
    if(start===null)return;
    const duration=cpu.cycles-start;
    start=null;
    if(mode!==PinState.Low || duration<160 || cpu.cycles<next)return;
    next=cpu.cycles+60000*16;
    // Capture the scene at TRIG, even if the arm moves before the echo arrives.
    const reading=probe?probe():{cm:distance};
    const {cm}=reading;
    const end=()=>{
      echoPort.setPin(echo,false);
      sample={...reading,at:cpu.cycles};
    };
    if(cm===null){end();return}
    cpu.addClockEvent(()=>echoPort.setPin(echo,true),250*16);
    cpu.addClockEvent(end,(250+cm*58)*16);
  });
  return {set(value){distance=value},get(){return sample}};
}
const lessons=[
  ['El temps de l’eco','Mostra al monitor la durada de l’eco en microsegons. Compara 80 i 40 cm.','Què passa amb el temps si dupliques la distància?'],
  ['De microsegons a centímetres','Converteix el temps en centímetres. Compara el monitor amb la posició de l’obstacle.','Mesura la distància fins a un llibre.'],
  ['Sense eco','Retira l’obstacle i mostra «Sense eco» si el sensor no rep resposta. Torna a posar-lo.','Per què cal limitar el temps d’espera?'],
  ['Avís de proximitat','Encén el LED vermell quan l’obstacle sigui a 30 cm o menys. Sense eco, apaga’l.','Canvia el llindar a 50 cm.'],
  ['Alarma acústica','Fes sonar un La de 440 Hz a 20 cm o menys. En allunyar l’objecte o perdre l’eco, atura el so.','Prova una nota més aguda.'],
  ['Ajuda per aparcar','A 50 cm o menys, encén el vermell. A 15 cm o menys, afegeix un so de 440 Hz. Sense eco, apaga els dos avisos.','Ajusta els dos llindars a una maqueta.']
];
function config(n){
  const led=[3,5,6].includes(n),buzz=[4,5,7].includes(n);
  return {n,sonar:true,led,buzz,pins:'HC-SR04 · VCC a 5 V, TRIG a D8, ECHO a D9, GND'+(led?' · R a D2, GND':'')+(buzz?' · Brunzidor + D3, − GND':'')+' · 9600 bauds'};
}
export const distances=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const output='Mostra els centímetres enters en una línia a 9600 bauds. Sense resposta, escriu «Sense eco» i desactiva l’avís.';
export const distanceFinals=[
  {group:7,sensor:config(6),name:'La zona de pas',goal:'Detecta si un objecte és dins la zona marcada.',
    instructions:['Mesura la distància amb el sensor ultrasònic.','Encén el vermell només entre 20 i 40 cm, tots dos inclosos.',output]},
  {group:7,sensor:config(7),name:'Dues notes per aparcar',goal:'Avisa amb dues notes segons la distància.',
    instructions:['Per sobre de 50 cm, mantén el silenci.','De 21 a 50 cm, fes sonar 440 Hz. A 20 cm o menys, puja a 880 Hz.',output]}
];
export function distanceCode({n,led,buzz},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#define trig 8','Envia el senyal al sensor');
  add('#define eco 9','Rep la resposta');
  if(led)add('#define vermell 2','LED del semàfor');
  if(buzz)add('#define so 3','Brunzidor passiu');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre la comunicació sèrie');
  add('  pinMode(trig, OUTPUT);','TRIG és una sortida de l’Uno');
  add('  pinMode(eco, INPUT);','ECHO és una entrada de l’Uno');
  if(led)add('  pinMode(vermell, OUTPUT);','Configura el LED');
  if(buzz)add('  pinMode(so, OUTPUT);','Configura el brunzidor');
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix la mesura');
  add('  digitalWrite(trig, LOW);','Comença amb TRIG a zero');
  add('  delayMicroseconds(2);','Espera dos microsegons');
  add('  digitalWrite(trig, HIGH);','Inicia l’impuls');
  add('  delayMicroseconds(10);','Mantén-lo durant 10 microsegons');
  add('  digitalWrite(trig, LOW);','Acaba l’impuls');
  add('  unsigned long temps = pulseInLong(eco, HIGH, 30000);','Mesura l’eco en µs. Espera com a màxim 30 ms');
  if(n>0)add('  int cm = (temps + 29) / 58;','Divideix per 58 i arrodoneix');
  if(n<2)add(n?'  Serial.println(cm);':'  Serial.println(temps);',n?'Mostra els centímetres':'Mostra els microsegons');
  else{
    add('  if (temps == 0) {','Si no arriba cap resposta');
    add('    Serial.println("Sense eco");','Indica que falta la mesura');
    add('  } else {','Si hi ha resposta');
    add('    Serial.println(cm);','Mostra la distància');
    add('  }','Fi de la comprovació');
  }
  if(led){
    add('  bool aProp = temps > 0 && cm <= '+(n===3?30:50)+';','Comprova la lectura i el límit');
    add('  digitalWrite(vermell, aProp);','Encén el LED si és a prop');
  }
  if(buzz){
    add('  if (temps > 0 && cm <= '+(n===4?20:15)+') {','Si l’objecte és molt a prop');
    add('    tone(so, 440);','Fes sonar un La');
    add('  } else {','Si és lluny o no hi ha eco');
    add('    noTone(so);','Atura el so');
    add('  }','Fi de la decisió');
  }
  add('  delay(200);','Espera abans de tornar a mesurar');
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}
export function checkDistance({n,led,buzz}){
  const steps=[[80,40],[80,25,100],[80,null,80],[80,30,null,30,31],[80,20,null,20,21],
    [80,50,15,null,15,16,51],[80,40,20,19,30,null,41],[80,50,20,null,20,21,51]][n];
  let step=0,line='',at=-1,matched=false;
  return ({reading,tx,mask,hz,active,baud,connected})=>{
    if(!connected)return 'Revisa TRIG, ECHO, l’alimentació i els avisos.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el simulador a 9600 bauds.';
    const cm=steps[step];
    if(!reading)return 'Esperant l’impuls a D8. Comprova TRIG i ECHO.';
    if(reading.cm!==cm)return cm===null?'Retira l’obstacle.':'Situa l’obstacle a '+cm+' cm.';
    if(at!==reading.at){at=reading.at;line='';matched=false}
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-40);continue}
      matched=n===0?Math.abs(Number(line)-cm*58)<30:line.trim()===(cm===null?'Sense eco':String(cm));
      line='';
    }
    const red=cm!==null&&(n===6?cm>=20&&cm<=40:cm<=(n===3?30:50));
    const pitch=cm===null?0:n===7?(cm<=20?880:cm<=50?440:0):cm<=(n===4?20:15)?440:0;
    if(!matched||led&&!!(mask&4)!==red||buzz&&Math.abs(hz-pitch)>12)return 'Comprova la lectura i els avisos.';
    if(++step===steps.length)return true;
    return 'Mesura correcta';
  };
}
