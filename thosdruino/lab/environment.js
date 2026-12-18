const lessons=[
  ['Què llegeix l’MQ-2?', 'Mou el regulador i compara la lectura d’A0 amb el monitor sèrie. També pots escriure un valor de 0 a 1023 i prémer Retorn.', 'Una lectura de 600 no vol dir 600 ppm. Quins són els extrems de l’escala?'],
  ['El primer llindar', 'Mostra la lectura i encén el vermell a partir de 500. Compara 499 amb 500.', 'Què passaria si canviessis >= per >?'],
  ['Tres nivells', 'Indica el nivell amb el semàfor. Verd per sota de 400, groc de 400 a 699 i vermell a partir de 700.', 'Quin color esperes just a 400? I a 700?'],
  ['El receptor de flama', 'Activa i desactiva el senyal infraroig simulat del KY-026. Observa el canvi de 0 a 1 a D8.', 'El receptor també pot respondre a altres fonts d’infraroig. Quanta informació dona DO?'],
  ['Comptem deteccions', 'Activa i retira el senyal tres vegades. Compta només el pas de 0 a 1 i mostra cada nou total al monitor.', 'Deixa el senyal actiu uns segons. Per què el comptador no continua pujant?'],
  ['Dos sensors, un semàfor', 'Compta un avís si A0 arriba a 500 i un altre si D8 és HIGH. Mostra el total i encén verd amb 0, groc amb 1 i vermell amb 2.', 'Aconsegueix el groc de dues maneres diferents.']
];
function config(n){
  const mq=n<=2||n>=5,flame=n>=3&&n!==6,led=[1,2,5,6,7].includes(n),colors=n===2||n===5,buzz=n===7;
  return {environment:true,n,mq,flame,led,colors,buzz,pins:['5 V i GND',mq?'MQ-2 AO a A0':'',flame?'KY-026 DO a D8':'',
    colors?'R a D2, Y a D3, G a D4':led?'R a D2':'',buzz?'Brunzidor + D3, − GND':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const environment=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
export const environmentFinals=[
  {group:12,sensor:config(6),name:'Un avís amb memòria',goal:'Evita que el vermell parpellegi quan la lectura oscil·la a prop del llindar.',
    instructions:['Comença amb el vermell apagat. Encén-lo quan A0 sigui 700 o més i apaga’l quan sigui 400 o menys.',
      'Entre 401 i 699 conserva l’estat anterior. Prova el mateix valor mentre puges i mentre baixes.',
      'Escriu 1 si el vermell està encès i 0 si està apagat, en línies separades a 9600 bauds.']},
  {group:12,sensor:config(7),name:'Dos tons d’avís',goal:'Fes que el so indiqui quants sensors estan actius.',
    instructions:['Compta un avís si A0 és igual o superior a 500 i un altre si D8 és HIGH.',
      'Amb zero avisos, silenci. Amb un, fes sonar 440 Hz. Amb dos, 880 Hz. Encén el vermell només amb dos avisos.',
      'Mostra el total (0, 1 o 2) en una línia a 9600 bauds. Prova les quatre combinacions.']}
];
export function environmentCode({n,mq,flame,led,colors},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(mq)add('#define sensorGas A0','Entrada analògica de l’MQ-2');
  if(flame)add('#define receptor 8','Entrada digital del KY-026');
  const lamps=colors?['vermell','groc','verd']:led?['vermell']:[];
  lamps.forEach((name,i)=>add('#define '+name+' '+(2+i),'Pin del LED '+name));
  if(n===4){
    add('int total = 0;','Comença sense deteccions');
    add('bool anterior = false;','Al principi no hi ha senyal');
  }
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre la comunicació sèrie');
  if(flame)add('  pinMode(receptor, INPUT);','Configura D8 com a entrada');
  lamps.forEach(name=>add('  pinMode('+name+', OUTPUT);','Configura el '+name+' com a sortida'));
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les lectures');
  if(mq)add('  int lectura = analogRead(sensorGas);','Llegeix un valor de 0 a 1023');
  if(flame)add('  bool senyal = digitalRead(receptor) == HIGH;','En aquest model HIGH indica detecció');
  if(n===1)add('  digitalWrite(vermell, lectura >= 500);','Encén el LED si arribes al llindar');
  if(n<=1)add('  Serial.println(lectura);','Mostra la lectura d’A0');
  if(n===2){
    add('  digitalWrite(verd, lectura < 400);','Nivell baix');
    add('  digitalWrite(groc, lectura >= 400 && lectura < 700);','Nivell mitjà entre els dos llindars');
    add('  digitalWrite(vermell, lectura >= 700);','Nivell alt');
    add('  Serial.println(lectura);','Compara la lectura amb el color');
  }
  if(n===3)add('  Serial.println(senyal);','Escriu 1 si hi ha senyal i 0 si no');
  if(n===4){
    add('  if (senyal && !anterior) {','Només quan comença una detecció');
    add('    total++;','Suma una detecció');
    add('    Serial.println(total);','Mostra el nou recompte');
    add('  }','Fi de la condició');
    add('  anterior = senyal;','Recorda el senyal per a la volta següent');
  }
  if(n===5){
    add('  int avisos = 0;','Torna a comptar a cada volta');
    add('  if (lectura >= 500) avisos++;','Suma un avís per la lectura alta');
    add('  if (senyal) avisos++;','Suma un avís pel senyal infraroig');
    add('  digitalWrite(verd, avisos == 0);','Cap avís');
    add('  digitalWrite(groc, avisos == 1);','Un sol avís');
    add('  digitalWrite(vermell, avisos == 2);','Dos avisos alhora');
    add('  Serial.println(avisos);','Mostra quants avisos hi ha');
  }
  add('  delay('+(n===4?30:150)+');','Espera abans de tornar a llegir');
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

// Each step specifies the input and the expected UART line, LED mask and tone.
// Test both directions across a threshold and both ways of reaching one alert.
const combined=[[200,0,0],[500,0,1],[500,1,2],[499,1,1],[499,0,0],[499,1,1],[500,1,2],[500,0,1],[200,0,0]];
const tests=[
  [200,0,1023,650].map(v=>[v,0,v]),
  [200,499,500,800,499].map(v=>[v,0,v,v>=500?4:0]),
  [200,399,400,699,700,400,399].map(v=>[v,0,v,v>=700?4:v>=400?8:16]),
  [0,1,0].map(v=>[0,v,v]),
  [null,1,null,2,null,3,null].map(v=>[0,v===null?0:1,v]),
  combined.map(([a,b,v])=>[a,b,v,[16,8,4][v]]),
  [[200,0],[550,0],[699,0],[700,1],[550,1],[401,1],[400,0],[550,0]].map(([a,v])=>[a,0,v,4*v]),
  combined.map(([a,b,v])=>[a,b,v,v===2?4:0,v*440])
];
export function checkEnvironment({n,mq,flame,led,buzz}){
  let step=0,last='',line='',start=0,matched=false,failed=false;
  return ({env,tx,mask,hz,cycles,connected,active,baud,valid})=>{
    if(!connected||!valid)return 'Comprova el muntatge i les entrades.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor sèrie a 9600 bauds.';
    const [gas,ir,expected,color,tone]=tests[n][step];
    const key=env.gas+'-'+env.flame;
    if(key!==last){last=key;line='';matched=false;start=cycles}
    const changeGas=mq&&env.gas!==gas,changeIR=flame&&Number(env.flame)!==ir;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-32);continue}
      const value=line.trim();line='';
      if(n===4&&value&&(matched||changeIR||expected===null||value!==String(expected)))failed=true;
      matched=value===String(expected);
    }
    if(failed)return 'Revisa el recompte i prem Reinicia.';
    if(changeGas)return 'Posa A0 a '+gas+'.';
    if(changeIR)return ir?'Activa el senyal.':'Retira el senyal.';
    if(cycles-start<16000*(n===4?380:230))return 'Comprovant…';
    if((expected!==null&&!matched)||(led&&(mask&28)!==color)||(buzz&&Math.abs(hz-tone)>12))
      return 'Comprova el monitor i les sortides.';
    if(++step===tests[n].length)return true;
    return 'Correcte';
  };
}
