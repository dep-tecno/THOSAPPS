const titles=['Llegim el potenciòmetre','Del 0 al 100 %','El llindar','Regulem la brillantor','Mesurem la llum','El fanal automàtic'];
const goals=[
  'Gira el potenciòmetre i observa com varia la lectura d’A0 entre 0 i 1023.',
  'Converteix la lectura en un percentatge enter i mostra’l al monitor.',
  'Encén el groc quan la lectura arribi a 512. Per sota, apaga’l.',
  'Regula la brillantor del groc amb el potenciòmetre. Mostra el valor PWM de 0 a 255.',
  'Canvia la llum que rep la LDR. Compara les lectures d’A0 a les fosques i amb molta llum.',
  'Encén el groc quan A0 sigui inferior a 512 i apaga’l quan hi hagi prou llum.'
];
function config(n){
  const ldr=[4,5,7].includes(n),led=[2,3,5,6,7].includes(n);
  return {analog:true,n,ldr,led,pins:(ldr?'5 V → LDR (fotoresistència) → A0 → 10 kΩ → GND':'Potenciòmetre · GND, cursor a A0, 5 V')+(led?' · Y a D3, GND':'')+' · 9600 bauds'};
}
export const analog=titles.map((name,n)=>({...config(n),name,goal:goals[n],extra:[
  'Quin valor llegeixes a mig recorregut?','Prova una escala del 0 al 10.',
  'Mou el llindar fins a 800.','Què passa si divideixes per 8 en lloc de 4?',
  'La lectura a mitja llum és la mitjana dels dos extrems?','Fes que el fanal només s’encengui quan sigui molt fosc.'
][n]}));
export const lightFinals=[
  {group:5,sensor:config(6),name:'Regulador invers',goal:'Fes que la brillantor disminueixi quan gires el potenciòmetre.',
    instructions:['Amb el potenciòmetre al mínim, el groc ha de tenir la màxima intensitat.','Redueix la intensitat proporcionalment fins a apagar el LED al màxim.','Mostra el valor PWM (255 a 0) en una línia al monitor a 9600 bauds.']},
  {group:5,sensor:config(7),name:'Fanal de baix consum',goal:'Adapta la brillantor del fanal a la foscor.',
    instructions:['Si A0 arriba a 512, apaga el groc.','Per sota de 512, augmenta la brillantor proporcionalment a la foscor. Amb A0 a 256 ha de ser la meitat i amb A0 a 0, la màxima.','Mostra la lectura d’A0 en una línia al monitor a 9600 bauds.']}
];
export function analogCode({n,led},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#define entrada A0','Entrada analògica');
  if(led)add('#define groc 3','D3 permet regular la brillantor');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  if(led)add('  pinMode(groc, OUTPUT);','Configura la sortida');
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les lectures');
  add('  int valor = analogRead(entrada);','Llegeix de 0 a 1023');
  if(n===1)add('  int percent = map(valor, 0, 1023, 0, 100);','Canvia l’escala a 0–100');
  if(n===3){
    add('  int nivell = valor / 4;','Passa de 0–1023 a 0–255');
    add('  analogWrite(groc, nivell);','Regula la llum amb impulsos PWM');
  }
  if(n===2||n===5){
    add('  if (valor '+(n===2?'>=':'<')+' 512) {',n===2?'A partir de la meitat':'Si hi ha poca llum');
    add('    digitalWrite(groc, HIGH);','Encén el groc');
    add('  } else {','En cas contrari');
    add('    digitalWrite(groc, LOW);','Apaga el groc');
    add('  }','Fi de la decisió');
  }
  add('  Serial.println('+(n===1?'percent':n===3?'nivell':'valor')+');','Mostra el resultat');
  add('  delay(150);','Espera 150 ms');
  add('}','Torna a llegir');
  return lines.join('\n')+'\n';
}

// LDR above a fixed 10 kΩ resistor. Relative illumination, not calibrated lux.
export function voltage(ldr,position){
  return ldr?5/(1+10**(1-position/50)):5*position/100;
}
export function checkAnalog({n,led}){
  const targets=n===7?[0,25,50,100]:[0,25,75,100];
  let step=0,line='',last=-1,matched=false,start;
  return ({position,duty,tx,connected,active,baud,cycles})=>{
    if(!connected)return 'Revisa les connexions a A0, 5 V i GND.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el simulador a 9600 bauds.';
    if(last!==position){matched=false;start=null;line='';last=position}
    const raw=Math.min(1023,Math.floor(voltage(n===4||n===5||n===7,position)*1024/5));
    const level=n===2?+(raw>=512):n===5?+(raw<512):n===7?Math.max(0,1-raw/512):n===6?1-raw/1023:raw/1023;
    const value=n===1?Math.floor(raw*100/1023):n===3||n===6?Math.round(level*255):raw;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-32);continue}
      matched=/^\d+$/.test(line)&&Math.abs(Number(line)-value)<=(n===3||n===6?1:0);
      line='';
    }
    const target=targets[step];
    if(Math.abs(position-target)>2)return 'Mou el control al '+target+' %.';
    if(!matched||led&&Math.abs(duty-level)>.045){start=null;return 'Comprova la lectura i la resposta del circuit.'}
    start??=cycles;
    if(cycles-start>1600000){
      if(++step===targets.length)return true;
      matched=false;start=null;
    }
    return 'Comprovant…';
  };
}
