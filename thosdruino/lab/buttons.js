import {firstSound,music} from './music.js';
export const firstButton=firstSound+music.length;
export const familyOf=i=>i<firstSound?0:i<firstButton?1:2;
const lessons=[
  ['Encén el LED','Llegeix D8 i encén el vermell mentre prems. Deixa’l anar per apagar-lo.','Prova de fer que el LED s’encengui en repòs.'],
  ['Una decisió amb if','Fes servir if i else per encendre el vermell mentre prems i apagar-lo quan deixes anar.','Canvia el vermell pel verd a D4.'],
  ['Dos polsadors, dos LED','Controla el vermell amb D8 i el verd amb D9. Prem i deixa anar primer D8 i després D9.','Què passa si els prems alhora?'],
  ['El timbre','Fes sonar un La de 440 Hz mentre prems. En deixar anar, ha de callar.','Prova una nota més aguda.'],
  ['L’interruptor','Prem i deixa anar per encendre el vermell. Repeteix per apagar-lo.','Fes que el LED comenci encès.'],
  ['El semàfor amb polsador','Comença en verd. Prem i deixa anar per demanar pas. Fes 1 s de groc i 2 s de vermell i torna al verd.','Allarga el temps per travessar.']
];
export const switches=lessons.flatMap(([title,task,extra],n)=>[false,true].map(up=>({
  n,up,extra,name:'3.'+(n+1)+(up?'B':'A')+' · '+title+(up?' · Interna':' · 10 kΩ'),
  goal:task+(up?' Amb INPUT_PULLUP, prémer dona LOW.':' Amb 10 kΩ a GND, prémer dona HIGH.'),
  pins:(n===2?'D8 i D9':'D8')+(up?' · Polsador a GND · Resistència interna':' · Polsador a 5 V · 10 kΩ a GND per entrada')+
    (n===3?' · Brunzidor + D3, − GND':' · GND, R D2, Y D3, G D4')
})));

export function buttonCode({n,up},explain) {
  const lines=[];
  const add=(code,hint)=>lines.push(code && explain?code+' // '+hint:code);
  const mode=up?'INPUT_PULLUP':'INPUT', pressed=up?'LOW':'HIGH';
  const outputs=n===3?{brunzidor:3}:n===5?{vermell:2,groc:3,verd:4}:n===2?{vermell:2,verd:4}:{vermell:2};
  add('#define boto 8','Primer polsador a D8');
  if(n===2)add('#define boto2 9','Segon polsador a D9');
  for(const [name,pin] of Object.entries(outputs))add('#define '+name+' '+pin,'Connecta el '+name+' a D'+pin);
  if(n===3)add('bool sonant = false;','El timbre comença en silenci');
  if(n===4){
    add('bool ences = false;','Recorda si el LED està encès');
    add('bool anterior = false;','Abans no es premia');
  }
  add('');
  add('void setup() {','S’executa una vegada');
  for(const b of n===2?['boto','boto2']:['boto'])add('  pinMode('+b+', '+mode+');',up?'Activa la resistència interna':'La resistència és externa');
  for(const name of Object.keys(outputs))add('  pinMode('+name+', OUTPUT);','Configura la sortida');
  add('}','Fi de la configuració');
  add('');
  add('void loop() {','Es repeteix sempre');
  const read='digitalRead(boto) == '+pressed;
  if(n===0 || n===2){
    add('  digitalWrite(vermell, '+read+');','Encén el vermell si prems D8');
    if(n===2)add('  digitalWrite(verd, digitalRead(boto2) == '+pressed+');','Encén el verd si prems D9');
  } else if(n===4){
    add('  bool premut = '+read+';','Llegeix el polsador');
    add('  if (premut && !anterior) {','Només quan comences a prémer');
    add('    ences = !ences;','Inverteix l’estat');
    add('    digitalWrite(vermell, ences);','Actualitza el LED');
    add('  }','Fi de la condició');
    add('  anterior = premut;','Recorda la lectura');
    add('  delay(30);','Espera per reduir els rebots');
  } else if(n===5){
    add('  digitalWrite(verd, HIGH);','Els cotxes passen');
    add('  if ('+read+') {','Algú demana pas');
    add('    digitalWrite(verd, LOW);','Apaga el verd');
    add('    digitalWrite(groc, HIGH);','Encén el groc');
    add('    delay(1000);','Espera un segon');
    add('    digitalWrite(groc, LOW);','Apaga el groc');
    add('    digitalWrite(vermell, HIGH);','Permet travessar');
    add('    delay(2000);','Espera dos segons');
    add('    digitalWrite(vermell, LOW);','Apaga el vermell');
    add('  }','Fi de la petició');
  } else if(n===3){
    add('  bool premut = '+read+';','Llegeix el polsador');
    add('  if (premut != sonant) {','Només si canvia l’estat');
    add('    sonant = premut;','Recorda el nou estat');
    add('    if (sonant) {','Si acabes de prémer');
    add('      tone(brunzidor, 440);','Fes sonar un La');
    add('    } else {','Si acabes de deixar anar');
    add('      noTone(brunzidor);','Atura el so');
    add('    }','Fi del control del so');
    add('  }','Fi de la condició');
  } else {
    add('  if ('+read+') {','Si prems el polsador');
    add('    digitalWrite(vermell, HIGH);','Encén el vermell');
    add('  } else {','En cas contrari');
    add('    digitalWrite(vermell, LOW);','Apaga el vermell');
    add('  }','Fi de la condició');
  }
  add('}','Torna a començar');
  return lines.join('\n')+'\n';
}

// Wait for stable input/output pairs in simulated time. Never grade the source text.
export function checkButtons({n}) {
  const steps=n===5?[[0,16],[1,8],[0,4],[0,16]]:
    n===4?[[0,0],[1,4],[0,4],[1,0],[0,0]]:
    n===2?[[0,0],[1,4],[0,0],[2,16],[0,0]]:[[0,0],[1,4],[0,0]];
  let index=0,start=null,phase=0;
  return ({held,mask,hz,cycles,valid})=>{
    if(!valid){index=0;start=null;return 'Revisa el pinMode dels polsadors.'}
    const [expected,result]=steps[index];
    const actual=n===3?(hz===0?0:Math.abs(hz-440)<12?4:-1):mask&28;
    const ms=cycles/16000;
    if(held===expected && actual===result){
      if(start===null)start=ms;
      if(ms-start>=50){
        if(n===5 && index>=2 && Math.abs(start-phase-(index===2?1000:2000))>130){
          index=0;start=null;return 'Revisa la durada del groc i del vermell.';
        }
        phase=start;start=null;
        if(++index===steps.length)return true;
      }
    } else start=null;
    const next=steps[index][0];
    return next===held?'Comprova la resposta del circuit':next?'Prem D'+(next===1?8:9):'Deixa anar el polsador';
  };
}
