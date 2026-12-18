const lessons=[
  ['Quina temperatura fa?', 'Llegeix la temperatura en graus Celsius. Canvia-la i observa el monitor.', 'Prova una temperatura inferior a 10 °C.'],
  ['La humitat relativa', 'Llegeix la humitat en percentatge. Comprova què passa si canvies només la temperatura.', 'Prova un ambient molt sec.'],
  ['Estació meteorològica','Mostra les dues lectures amb les unitats a la mateixa línia.', 'Canvia els separadors del missatge.'],
  ['Avís de calor','Encén el vermell a partir de 28 °C. Mostra la temperatura al monitor.', 'Canvia el llindar a 30 °C.'],
  ['Avís d’ambient sec','Encén el vermell si la humitat baixa del 40 %. Mostra la humitat.', 'Què passa exactament al 40 %?'],
  ['Calor i humitat','Encén el vermell només si fa 28 °C o més i la humitat arriba al 70 %. Observa les dues lectures.', 'Què canviaria si substituïssis && per ||?']
];
function climate(n){
  const led=n>=3;
  return {dht:true,n,led,pins:'DHT11 · VCC a 5 V, DATA a D8, GND'+(led?' · R a D2, GND':'')+' · 9600 bauds'};
}
export const weather=lessons.map(([name,goal,extra],n)=>({...climate(n),name,goal,extra}));
const common='Llegeix el DHT11 cada 2 segons. Si la lectura falla, mostra un avís.';
export const weatherFinals=[
  {group:6,sensor:climate(6),name:'L’hivernacle',goal:'Vigila la temperatura de les plantes.',
    instructions:[common,'Encén el vermell per sota de 18 °C o per sobre de 28 °C. Entre 18 i 28 °C, inclosos, apaga’l.','Mostra només la temperatura en una línia al monitor a 9600 bauds.']},
  {group:6,sensor:climate(7),name:'Cal ventilar?',goal:'Avisa si fa massa calor o si hi ha massa humitat.',
    instructions:[common,'Encén el vermell quan la temperatura arribi a 28 °C o la humitat arribi al 70 %. En la resta de casos, apaga’l.','Escriu VENTILA quan el llum estigui encès i BE quan estigui apagat. Un missatge per línia a 9600 bauds.']}
];
export function weatherCode({n,led},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#include "THOSDHT.h"','Biblioteca del DHT11 inclosa a THOSDRUINO');
  add('THOSDHT sensor(8);','Connecta les dades a D8');
  if(led)add('#define vermell 2','LED vermell del semàfor');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre la comunicació sèrie');
  if(led)add('  pinMode(vermell, OUTPUT);','Configura la sortida');
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les mesures');
  add('  delay(2000);','Espera dos segons abans de llegir');
  add('  if (!sensor.llegir()) {','Comprova si ha fallat la lectura');
  add('    Serial.println("Error");','Avisa pel monitor');
  add('    return;','Torna al principi de loop');
  add('  }','Fi de la comprovació');
  if(n!==1&&n!==4)add('  int t = sensor.temperatura();','Graus Celsius');
  if(n!==0&&n!==3)add('  int h = sensor.humitat();','Humitat relativa en %');
  if(n===2||n===5){
    add('  Serial.print(t);','Escriu la temperatura');
    add('  Serial.print(" C | ");','Afegeix la unitat i separa les lectures');
    add('  Serial.print(h);','Escriu la humitat');
    add('  Serial.println(" %");','Afegeix el símbol i salta de línia');
  }else add('  Serial.println('+(n===0||n===3?'t':'h')+');','Mostra la lectura');
  if(led){
    add('  if ('+['t >= 28','h < 40','t >= 28 && h >= 70'][n-3]+') {',n===5?'Cal que es compleixin totes dues condicions':'Compara amb el llindar');
    add('    digitalWrite(vermell, HIGH);','Encén l’avís');
    add('  } else {','En cas contrari');
    add('    digitalWrite(vermell, LOW);','Apaga l’avís');
    add('  }','Fi de la decisió');
  }
  add('}','Torna a començar');
  return lines.join('\n')+'\n';
}
export function checkWeather({n,led}){
  const both=[[22,50],[30,50],[30,75],[22,75],[22,50]];
  const steps=[[[22],[30]],[[null,50],[null,75]],[[22,50],[30,75]],[[22],[28],[27]],
    [[null,50],[null,39],[null,40]],both,[[22],[17],[18],[29],[28]],both][n];
  let step=0,line='',at=-1,seen=false,done=-1;
  return ({reading,tx,baud,active,mask,connected})=>{
    if(!connected)return 'Revisa DATA a D8, VCC i GND.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el simulador a 9600 bauds.';
    const [t,h]=steps[step];
    const hint='Prova '+[t!=null?t+' °C':'',h!=null?h+' %':''].filter(Boolean).join(' i ')+'. Espera la lectura.';
    if(!reading||reading.at===done)return hint;
    if(at!==reading.at){at=reading.at;seen=false;line=''}
    const {temp,rh}=reading;
    if((t!=null&&temp!==t)||(h!=null&&rh!==h))return hint;
    const on=[false,false,false,temp>=28,rh<40,temp>=28&&rh>=70,temp<18||temp>28,temp>=28||rh>=70][n];
    const pair=temp+' C | '+rh+' %';
    const expected=String([temp,rh,pair,temp,rh,pair,temp,on?'VENTILA':'BE'][n]);
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){seen=line.trim()===expected;line=''}
      else line=(line+String.fromCharCode(byte)).slice(-64);
    }
    if(!seen||led&&!!(mask&4)!==on)return 'Comprova el missatge i la resposta del circuit.';
    done=at;
    if(++step===steps.length)return true;
    return 'Lectura correcta';
  };
}
