const titles=['Llegim el polsador','Premut o alliberat?','Comptador de pulsacions','Detector de moviment','Llum automàtica','Alarma de moviment'];
const goals=[
  'Observa el 0 en repòs. Prem D8 per veure un 1 i deixa’l anar per tornar al 0.',
  'Mostra Premut quan prems D8 i Lliure quan el deixes anar.',
  'Compta dues pulsacions. Mantén premut el botó i comprova que el nombre només augmenta un cop.',
  'Prem Simula moviment. El monitor ha de passar de Quiet a Moviment i tornar a Quiet.',
  'Encén el vermell mentre el PIR detecti moviment. Observa el canvi al monitor i espera que el llum s’apagui.',
  'Quan hi hagi moviment, encén el vermell i fes sonar un La de 440 Hz. En repòs, apaga tots dos.'
];
function sensor(n){
  const pir=n>=3,button=n<3||n===7,led=[4,5,7].includes(n),buzz=n>=5;
  const pins=[button?'D8 · Polsador a GND (interna)':'',pir?'HC-SR501 · VCC a 5 V, OUT a D9, GND · HIGH 3 s':'',led?'R a D2':'',buzz?'Brunzidor + D3, − GND':'',n===7?'':'9600 bauds'].filter(Boolean).join(' · ');
  return {n,pir,button,led,buzz,pins};
}
export const motion=titles.map((name,n)=>({...sensor(n),name,goal:goals[n],extra:[
  'Canvia la pausa a mig segon. Què passa si fas una pulsació molt curta?',
  'Canvia els dos missatges.','Fes que cada pulsació sumi dos punts.',
  'Torna a simular moviment abans que passin tres segons. Quan torna a LOW?',
  'Inverteix el funcionament del llum.','Canvia la nota de l’alarma.'
][n]}));
export const finals=[
  {group:4,sensor:sensor(6),name:'Cada cinc deteccions',goal:'Compta deteccions del PIR i avisa cada cinc.',
    instructions:['Comença a zero. Suma una unitat només quan comenci una detecció.','Mostra el total en una línia al monitor a 9600 bauds. Espera que D9 torni a LOW abans de simular un altre moviment.','Cada cinc deteccions fes sonar un La de 440 Hz durant mig segon. Prova sis deteccions.']},
  {group:4,sensor:sensor(7),name:'Alarma amb interruptor',goal:'Activa i desactiva la vigilància amb el polsador.',
    instructions:['Comença amb l’alarma desactivada. Cada pulsació a D8 ha de canviar l’estat.','Amb la vigilància activa i moviment a D9, encén el vermell i fes sonar 440 Hz. En qualsevol altre cas, apaga tots dos.','Prova moviment amb la vigilància apagada, activa-la en repòs, torna a simular moviment i desactiva-la mentre sona.']}
];
export function motionCode({n,pir,led,buzz},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add(pir?'#define sensor 9':'#define boto 8',pir?'Sortida OUT del PIR':'Polsador connectat a GND');
  if(led)add('#define vermell 2','LED del semàfor');
  if(buzz)add('#define so 3','Brunzidor passiu');
  if(n===2){
    add('int total = 0;','Comença el recompte a zero');
    add('bool anterior = false;','Al principi el botó està lliure');
  }
  add('void setup() {','Prepara la placa una vegada');
  add('  Serial.begin(9600);','Obre la comunicació amb el monitor');
  add(pir?'  pinMode(sensor, INPUT);':'  pinMode(boto, INPUT_PULLUP);',pir?'Llegeix el senyal del PIR':'Activa la resistència interna');
  if(led)add('  pinMode(vermell, OUTPUT);','Configura el LED');
  if(buzz)add('  pinMode(so, OUTPUT);','Configura el brunzidor');
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix la lectura');
  add(pir?'  bool actiu = digitalRead(sensor) == HIGH;':'  bool actiu = digitalRead(boto) == LOW;',pir?'HIGH indica moviment':'En prémer, D8 rep LOW');
  if(!n)add('  Serial.println(actiu);','Escriu 1 si prems i 0 si no');
  else if(n===2){
    add('  if (actiu && !anterior) {','Només quan comença la pulsació');
    add('    total++;','Suma una pulsació');
    add('    Serial.println(total);','Mostra el nou total');
    add('  }','Fi de la condició');
    add('  anterior = actiu;','Recorda la lectura per a la volta següent');
  }else{
    for(const on of [true,false]){
      add(on?'  if (actiu) {':'  } else {',on?'Si hi ha activitat':'En cas contrari');
      const msg=pir?(on?'Moviment':'Quiet'):(on?'Premut':'Lliure');
      add('    Serial.println("'+msg+'");','Mostra l’estat al monitor');
      if(led)add('    digitalWrite(vermell, '+(on?'HIGH':'LOW')+');',on?'Encén el LED':'Apaga el LED');
      if(buzz)add(on?'    tone(so, 440);':'    noTone(so);',on?'Fes sonar un La':'Atura el so');
    }
    add('  }','Fi de la decisió');
  }
  add('  delay('+(n===2?40:150)+');','Espera abans de tornar a llegir');
  add('}','Torna a començar');
  return lines.join('\n')+'\n';
}
export function checkMotion({n,led,buzz}){
  // Each step requires stable outputs and, where requested, fresh UART evidence.
  const steps=n===7?[[0],[2],[0],[1],[0],[2,null,true],[3],[2]]:
    n===6?[[0],...Array.from({length:6},(_,i)=>[[2,String(i+1),i===4],[0]]).flat()]:
    n===2?[[0],[1,'1'],[0],[1,'2'],[0]]:
    n>=3?[[0,'Quiet'],[2,'Moviment',true],[0,'Quiet']]:
    n===1?[[0,'Lliure'],[1,'Premut'],[0,'Lliure']]:[[0,'0'],[1,'1'],[0,'0']];
  let index=0,line='',seen=false,since=null,last=-1,failed=false,toneStart=null,beep=false;
  return ({held,valid,tx,mask,hz,cycles,active,baud,connected})=>{
    if(!connected || !valid)return 'Comprova el muntatge i el pinMode de les entrades.';
    if(n!==7 && (!active || Math.abs(baud-9600)>384))return 'Obre el simulador a 9600 bauds.';
    const [input,message,on=false]=steps[index];
    if(held!==last){last=held;seen=false;since=null;line=''}
    for(const b of tx){
      if(b===13)continue;
      if(b!==10){line=(line+String.fromCharCode(b)).slice(-40);continue}
      if(line===message)seen=true;
      else if(n===2||n===6)failed=true;
      line='';
    }
    if(n===6){
      if(hz){
        if(index!==9 || held!==2 || Math.abs(hz-440)>12)failed=true;
        toneStart??=cycles;
        if(cycles-toneStart>620*16000)failed=true;
      }else if(toneStart!==null){
        beep=cycles-toneStart>=380*16000;
        if(!beep)failed=true;
        toneStart=null;
      }
    }
    if(failed)return 'Revisa el recompte i els temps. Prem Reinicia.';
    if(held!==input)return input===3&&!(held&2)?'Torna a simular moviment':input&1?'Prem D8':held&1?'Deixa anar D8':input&2?'Simula moviment':'Espera que el PIR torni a LOW';
    if((message&&!seen)||(led&&!!(mask&4)!==on)||(n===6&&on?!beep:buzz&&(on?Math.abs(hz-440)>12:hz>0))){
      since=null;
      return 'Comprova la resposta del programa.';
    }
    since??=cycles;
    if(cycles-since>=16000*100){
      seen=false;since=null;
      if(++index===steps.length)return true;
    }
    return 'Comprovant…';
  };
}
