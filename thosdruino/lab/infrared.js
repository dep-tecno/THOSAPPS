const lessons=[
  ['Hi ha un obstacle?', 'Posa i retira un obstacle. Observa com D8 passa d’1 a 0 quan el sensor el detecta. No mesura la distància.', 'Ajusta el sensor real perquè detecti un objecte a prop. Prova materials diferents.'],
  ['Pas lliure o aturada', 'Encén el verd si el pas és lliure. Si apareix un obstacle, canvia al vermell i escriu ATURA.', 'Canvia els missatges del monitor.'],
  ['Comptem objectes', 'Fes passar tres objectes. Compta cada arribada una sola vegada, encara que l’objecte es quedi davant del sensor.', 'Deixa el segon objecte quiet uns segons i comprova el recompte.'],
  ['Blanc o negre?', 'Mou el lector del fons blanc a la línia negra i torna al blanc. Observa el valor de D9 en cada cas.', 'Compara els dos valors amb el sensor de classe i ajusta’n la sensibilitat.'],
  ['Seguim la línia', 'El verd indica que el lector és sobre la línia negra. Si torna al blanc, encén només el vermell.', 'Què pots saber amb un sol lector si perds la línia?'],
  ['Qui té prioritat?', 'Amb un obstacle, atura’t en vermell. Amb el pas lliure, indica verd si ets sobre la línia i groc si cal buscar-la.', 'Canvia el fons mentre hi ha un obstacle. Quin color es manté encès?']
];
function config(n){
  const obstacle=n<=2||n===5||n===7,track=n>=3,led=[1,4,5,7].includes(n),buzz=n===7;
  return {infrared:true,n,obstacle,track,led,buzz,pins:['5 V i GND',obstacle?'KY-032 OUT a D8, pont EN posat':'',track?'KY-033 S a D9':'',
    led?'R a D2, G a D4':'',n===5?'Y a D3':'',buzz?'Brunzidor + D3, − GND':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const infrared=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
export const infraredFinals=[
  {group:11,sensor:config(6),name:'La meta',goal:'Compta les voltes d’un circuit amb una franja negra sobre fons blanc.',
    instructions:['Comença a zero amb el lector sobre el blanc.','Suma una volta només quan entris a la franja. Cal tornar al blanc abans de comptar la següent.','Mostra només el nou total, en una línia a 9600 bauds, cada vegada que sumis una volta. Completa tres voltes.']},
  {group:11,sensor:config(7),name:'Ruta amb avís acústic',goal:'Indica si el robot podria avançar i avisa si té el pas bloquejat.',
    instructions:['Si hi ha un obstacle, encén només el vermell, fes sonar 440 Hz i escriu ATURA.','Sense obstacle, atura el so. Sobre el negre, encén només el verd i escriu SEGUEIX. Sobre el blanc, apaga tots els LED i escriu BUSCA.','Mostra cada missatge en una línia al monitor a 9600 bauds. Prova totes les combinacions.']}
];
export function infraredCode({n,obstacle,track,led},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(obstacle)add('#define frontal 8','Sortida del detector d’obstacles');
  if(track)add('#define lector 9','Sortida del lector de línia');
  if(led){
    add('#define vermell 2','Avís d’aturada');
    if(n===5)add('#define groc 3','Cal buscar la línia');
    add('#define verd 4','Pas lliure');
  }
  if(n===2){
    add('int total = 0;','Encara no ha passat cap objecte');
    add('bool anterior = false;','Al principi el pas és lliure');
  }
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre la comunicació sèrie');
  if(obstacle)add('  pinMode(frontal, INPUT);','Llegeix el detector a D8');
  if(track)add('  pinMode(lector, INPUT);','Llegeix el terra a D9');
  if(led){
    add('  pinMode(vermell, OUTPUT);','Configura el vermell');
    if(n===5)add('  pinMode(groc, OUTPUT);','Configura el groc');
    add('  pinMode(verd, OUTPUT);','Configura el verd');
  }
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les lectures');
  if(n===0||n===3)add('  Serial.println(digitalRead('+(obstacle?'frontal':'lector')+'));','Mostra 0 o 1 al monitor');
  else{
    if(obstacle)add('  bool bloquejat = digitalRead(frontal) == LOW;','LOW indica un obstacle');
    if(track)add('  bool linia = digitalRead(lector) == HIGH;','HIGH indica la línia negra');
    if(n===2){
      add('  if (bloquejat && !anterior) {','Només quan arriba un objecte nou');
      add('    total++;','Suma un objecte');
      add('    Serial.println(total);','Mostra el nou recompte');
      add('  }','Fi de la condició');
      add('  anterior = bloquejat;','Recorda la lectura per a la volta següent');
    }else{
      const show=(color,msg)=>{
        for(const pin of n===5?['vermell','groc','verd']:['vermell','verd']){
          const lit=pin===color;
          add('    digitalWrite('+pin+', '+(lit?'HIGH':'LOW')+');',(lit?'Encén':'Apaga')+' el '+pin);
        }
        add('    Serial.println("'+msg+'");','Mostra la decisió');
      };
      add(n===4?'  if (!linia) {':'  if (bloquejat) {',n===4?'Si has perdut la línia':'Primer comprova si hi ha un obstacle');
      show('vermell','ATURA');
      if(n===5){
        add('  } else if (!linia) {','Pas lliure però fora de la línia');
        show('groc','BUSCA');
      }
      add('  } else {','En la resta de casos');
      show('verd',n===1?'LLIURE':'SEGUEIX');
      add('  }','Fi de la decisió');
    }
  }
  add('  delay('+(n===2?30:150)+');','Espera abans de tornar a llegir');
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

// State bits represent the obstacle and the black line, independently of pin polarity.
export function checkInfrared({n,led,buzz}){
  const counting=n===2||n===6,bit=n===6?2:1;
  const sequence=counting?[0,bit,0,bit,0,bit,0]:n<=1?[0,1,0]:n<=4?[0,2,0]:[0,2,3,1,0,1,3,2];
  let step=0,last=-1,line='',matched=false,start=0,failed=false;
  return ({held,valid,tx,mask,hz,cycles,connected,active,baud})=>{
    if(!connected||!valid)return 'Comprova el muntatge i les entrades digitals.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el simulador a 9600 bauds.';
    const target=sequence[step],blocked=!!(held&1),black=!!(held&2);
    if(held!==last){last=held;line='';matched=false;start=cycles}
    const stop=blocked||n===4&&!black;
    const search=n>=5&&!blocked&&!black;
    const color=stop?4:search?(buzz?0:8):16;
    const expected=counting?String((step+1)/2):n===0?String(+!blocked):n===3?String(+black):
      stop?'ATURA':search?'BUSCA':n===1?'LLIURE':'SEGUEIX';
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-40);continue}
      const value=line.trim();line='';
      if(counting && value && (matched||held!==target||!(step%2)||value!==expected))failed=true;
      if(held===target)matched=value===expected;
    }
    if(failed)return 'Revisa el recompte i prem Reinicia.';
    if(held!==target){
      if((held^target)&1)return target&1?'Posa l’obstacle.':'Retira l’obstacle.';
      return target&2?'Tria la línia negra.':'Tria el fons blanc.';
    }
    if(cycles-start<16000*(counting?380:200))return 'Comprovant…';
    if((!counting||step%2)&&!matched||led&&(mask&(buzz?20:28))!==color||buzz&&Math.abs(hz-(blocked?440:0))>12)
      return 'Comprova la lectura, el missatge i les sortides.';
    if(++step===sequence.length)return true;
    return 'Correcte';
  };
}
