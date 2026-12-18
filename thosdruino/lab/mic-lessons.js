const lessons=[
  ['So o silenci?','Observa el 0 i l’1 de la sortida digital. El so fluix no supera el llindar. El fort sí. A la placa real, ajusta el cargol perquè DO canviï quan piquis de mans.','Ajusta el cargol del mòdul físic i compara els resultats.'],
  ['Llum de soroll','Encén el vermell quan el sensor detecti un so fort. Escriu SOROLL o SILENCI al monitor.','Canvia els missatges del monitor.'],
  ['La forma del so','Llegeix el senyal analògic a A0. Compara com varien les mostres en silenci i amb so.','Per què una sola lectura no indica la intensitat del so?'],
  ['Mesurem l’amplitud','Durant 40 ms, busca la lectura més alta i la més baixa. Mostra la diferència. No són decibels.','Canvia la durada de la mesura i observa el resultat.'],
  ['Comptem picades','Prem Picada tres vegades amb una pausa entre picades. Compta una vegada cada so nou.','Mantén un so fort. El comptador ha de pujar una sola vegada.'],
  ['El llum màgic','Encén el vermell amb una picada i apaga’l amb la següent. Escriu ON o OFF a cada canvi.','Prova quatre picades seguides.']
];
function config(n){
  const ao=n===2||n===3,led=[1,5,7].includes(n),buzz=n===6;
  return {mic:true,n,ao,led,buzz,pins:['KY-037 · + a 5 V, − a GND',ao?'AO a A0':'DO a D8',led?'R a D2, GND':'',buzz?'Brunzidor + D3, − GND':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const sounds=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
export const soundFinals=[
  {group:9,sensor:config(6),name:'La tercera picada',goal:'Respon amb una nota cada tres picades.',
    instructions:['Compta les picades de DO a D8. Mostra el total en una línia a 9600 bauds després de cada picada.','Cada tres picades, toca un La de 440 Hz durant 300 ms a D3.','Fes sis picades separades. El brunzidor només ha de respondre a la tercera i a la sisena.']},
  {group:9,sensor:config(7),name:'Dues per encendre',goal:'Controla un llum per parelles de picades.',
    instructions:['Comença amb el vermell apagat. La primera picada no ha de canviar el llum.','Canvia l’estat del LED cada dues picades. Prova quatre picades separades.','Després de cada picada, escriu ON o OFF segons l’estat del LED, en una línia a 9600 bauds.']}
];
export function soundLessonCode({n,ao,led},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#define micro '+(ao?'A0':'8'),ao?'Senyal analògic del micròfon':'Sortida digital del sensor');
  if(led)add('#define vermell 2','LED del semàfor');
  if(n===4)add('int total = 0;','Comença el recompte');
  if(n===5)add('bool ences = false;','El llum comença apagat');
  if(n>=4)add('bool anterior = false;','Recorda si ja hi havia so');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre la comunicació sèrie');
  if(!ao)add('  pinMode(micro, INPUT);','Llegeix DO');
  if(led)add('  pinMode(vermell, OUTPUT);','Configura el LED');
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les lectures');
  if(n===2){
    add('  int mostra = analogRead(micro);','Llegeix el senyal en aquest instant');
    add('  Serial.println(mostra);','Mostra el valor de 0 a 1023');
    add('  delay(17);','Separa les mostres');
  }else if(n===3){
    add('  int minim = 1023;','Comença pel valor més alt');
    add('  int maxim = 0;','Comença pel valor més baix');
    add('  unsigned long inici = millis();','Guarda el temps inicial');
    add('  while (millis() - inici < 40) {','Pren mostres durant 40 ms');
    add('    int mostra = analogRead(micro);','Llegeix una mostra');
    add('    minim = min(minim, mostra);','Conserva el valor més petit');
    add('    maxim = max(maxim, mostra);','Conserva el valor més gran');
    add('  }','Acaba la mesura');
    add('  Serial.println(maxim - minim);','Mostra l’amplitud de pic a pic');
    add('  delay(100);','Espera abans de tornar a mesurar');
  }else{
    add('  bool fort = digitalRead(micro) == HIGH;','El so supera el llindar?');
    if(n===0)add('  Serial.println(fort);','Escriu 1 o 0');
    if(n===1){
      add('  digitalWrite(vermell, fort);','Encén el llum si hi ha soroll');
      add('  if (fort) {','Si supera el llindar');
      add('    Serial.println("SOROLL");','Avisa del soroll');
      add('  } else {','En cas contrari');
      add('    Serial.println("SILENCI");','Indica que no supera el llindar');
      add('  }','Fi de la decisió');
    }
    if(n>=4){
      add('  if (fort && !anterior) {','Detecta només l’inici del so');
      if(n===4){
        add('    total++;','Suma una picada');
        add('    Serial.println(total);','Mostra el recompte');
      }else{
        add('    ences = !ences;','Inverteix l’estat del llum');
        add('    digitalWrite(vermell, ences);','Actualitza el LED');
        add('    Serial.println(ences ? "ON" : "OFF");','Si està encès, escriu ON. Si no, OFF');
      }
      add('    delay(200);','Ignora els impulsos de la mateixa picada');
      add('  }','Fi de la detecció');
      add('  anterior = fort;','Recorda l’estat per a la volta següent');
    }else add('  delay(50);','Espera abans de repetir');
  }
  add('}','Torna a començar');
  return lines.join('\n')+'\n';
}
export function checkMic({n,led,buzz}){
  let line='',last=-1,matched=false,low=1024,high=-1,step=0,stamp=0,toneStart=null,beep=false,failed=false;
  const levels=[0,1,2,0],count=[3,2,6,4][n-4];
  return ({mic,connected,active,baud,tx,mask,hz,cycles})=>{
    if(!connected||!mic)return 'Revisa les connexions del micròfon.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el simulador a 9600 bauds.';
    const {level,claps}=mic;
    const state=n>=4?claps:level;
    if(last!==state){
      last=state;line='';matched=false;low=1024;high=-1;stamp=cycles;beep=false;toneStart=null;
    }
    const on=n===1?level===2:n===5?claps%2===1:n===7&&Math.floor(claps/2)%2===1;
    if(n>=4 && claps===0)return 'Prem Picada per començar.';
    if(n<4&&level!==levels[step])return 'Tria «'+['Silenci','So fluix','So fort'][levels[step]]+'».';
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-40);continue}
      const value=line.trim();line='';
      if(n===2&&/^\d+$/.test(value)){
        low=Math.min(low,+value);high=Math.max(high,+value);
        matched=level===0?low===512&&high===512:high-low>(level===1?30:155);
      }else if(n===3)matched=/^\d+$/.test(value)&&Math.abs(+value-[0,48,220][level])<6;
      else matched=value===(n===0?String(+(level===2)):n===1?on?'SOROLL':'SILENCI':led?on?'ON':'OFF':String(claps));
    }
    if(buzz){
      if(hz){
        if(claps%3||Math.abs(hz-440)>12)failed=true;
        toneStart??=cycles;
        if(cycles-toneStart>400*16000)failed=true;
      }else if(toneStart!==null){
        beep=cycles-toneStart>200*16000;
        toneStart=null;
      }
    }
    if(failed||claps>step+1)return 'Revisa les picades i el so. Prem Reinicia.';
    if(n>=4&&claps===step)return 'Prem Picada · '+(step+1)+' de '+count;
    if(cycles-stamp<16000*(n>=4?480:180))return 'Espera un moment…';
    if(!matched||led&&!!(mask&4)!==on||buzz&&claps%3===0&&!beep)return 'Comprova el monitor i el circuit.';
    return ++step===(n>=4?count:levels.length)?true:'Correcte';
  };
}
