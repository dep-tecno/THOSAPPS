import {breadboard} from './breadboard.js?v=avr-58';

export const segments=['A','B','C','D','E','F','G','DP'];
export const patterns=[63,6,91,79,102,109,125,7,127,111];
const display={digit:true,led:true,pins:'D2–D8 → A–G · D9 → DP · K → GND'};
export const digitParts=[
  ['El primer 1','El 5161AS té un LED per segment. Els dos càtodes comuns (K) van a GND. Encén B i C amb HIGH per dibuixar un 1 fix.',
    'Abans de simular, toca B i C al panell. Quins dos pins has d’activar?'],
  ['De l’1 al 7','Mantén B i C encesos. Alterna l’1 i el 7 cada 500 ms canviant només el segment de dalt.',
    'Què tenen en comú l’1 i el 7? Quin pin controla la diferència?'],
  ['Un 8 amb punt','Fes servir un bucle per encendre A–G. Mostra un 8 i fes que el punt decimal (DP) s’encengui i s’apagui cada 500 ms.',
    'Cada segment té una resistència pròpia. Quants LED s’encenen quan es veu el punt?'],
  ['Una xifra en un byte','Cada bit controla un segment. De dreta a esquerra, el bit 0 és A i el 7 és DP. Alterna el 2 i el 5 cada segon.',
    'Explora el 2 al panell. Quins quatre segments has de canviar per formar el 5?'],
  ['Comptem del 0 al 9','Desa els deu patrons en una taula. Mostra cada xifra durant mig segon i torna a començar pel 0.',
    'Busca el 8 a la taula. Per què el seu patró val 127 i no 255?']
].map(([name,goal,extra],n)=>({...display,n,name,goal,extra}));

export const digitFinals=[
  {group:37,sensor:{...display,dice:true,pins:display.pins+' · Polsador D10'},name:'Dau electrònic',
    goal:'Fes rodar un dau amb el polsador i conserva el resultat quan el deixis anar.',
    instructions:['Comença mostrant un 1. Connectat a GND, el polsador de D10 necessita INPUT_PULLUP.',
      'Mentre el mantens premut, avança una cara cada 100 ms. Després del 6 torna a l’1. Deixa el punt apagat.',
      'Mantén-lo premut almenys una volta i deixa’l anar. L’última cara ha de quedar fixa.']},
  {group:37,sensor:{...display,countdown:true},name:'Compte enrere',
    goal:'Programa un compte enrere del 5 al 0 que indiqui el final amb el punt decimal.',
    instructions:['Mostra 5, 4, 3, 2, 1 i 0, un segon per xifra.',
      'Encén el punt decimal només mentre es vegi el 0.',
      'Torna directament al 5 amb el punt apagat i repeteix el compte.']}
];

export function digitCode({n},explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  if(n===4){
    add('const byte xifres[] = {','Posició 0 per al zero, 1 per a l’u…');
    add('  '+patterns.slice(0,5).join(', ')+',','Patrons del 0 al 4');
    add('  '+patterns.slice(5).join(', '),'Patrons del 5 al 9');
    add('};','Fi de la taula');
  }
  if(n>=3){
    add('void mostra(byte patro) {','Rebem vuit bits');
    add('  for (int i = 0; i < 8; i++) {','Del bit 0 al 7');
    add('    digitalWrite(i + 2, bitRead(patro, i));','Enviem cada bit al seu pin');
    add('  }','Fi dels vuit segments');
    add('}','Fi de la funció');
  }
  add('void setup() {','Preparem les sortides');
  if(n<2){
    if(n===1)add('  pinMode(2, OUTPUT);','A, a dalt');
    add('  pinMode(3, OUTPUT);','B, a dalt a la dreta');
    add('  pinMode(4, OUTPUT);','C, a baix a la dreta');
    add('  digitalWrite(3, HIGH);','Encenem B');
    add('  digitalWrite(4, HIGH);','Encenem C');
  }else{
    add('  for (int pin = 2; pin <= 9; pin++) {','De D2 a D9');
    add('    pinMode(pin, OUTPUT);','Una sortida per LED');
    if(n===2)add('    if (pin < 9) digitalWrite(pin, HIGH);','Encenem A–G');
    add('  }','Fi de la preparació dels pins');
  }
  add('}','Fi de setup');
  add('void loop() {','Arduino repeteix aquest bloc');
  if(n===0)add('  delay(500);','L’1 continua encès');
  else if(n===4){
    add('  for (int x = 0; x < 10; x++) {','Comptem de 0 a 9');
    add('    mostra(xifres[x]);','Llegim el patró de la xifra');
    add('    delay(500);','Mig segon per xifra');
    add('  }','Després del 9, tornem al 0');
  }else if(n===3){
    add('  mostra(0b01011011);','El 2 encén A, B, D, E i G');
    add('  delay(1000);','Un segon');
    add('  mostra(0b01101101);','El 5 encén A, C, D, F i G');
    add('  delay(1000);','Un segon');
  }else{
    const pin=n===1?2:9;
    add('  digitalWrite('+pin+', LOW);',n===1?'Sense A veiem un 1':'Apaguem el punt');
    add('  delay(500);','Mig segon');
    add('  digitalWrite('+pin+', HIGH);',n===1?'Amb A veiem un 7':'Encenem el punt');
    add('  delay(500);','Mig segon');
  }
  add('}','Fi de loop');
  return lines.join('\n');
}

export function mountDigit(task,board,proto){
  const {mount,wire,pad}=breadboard(board,proto);
  const ground='#273951';
  const pins=COMPS['5161as'].pins;
  const hole=(i,row)=>pad(i>=5,12+(i<5?i:9-i),row);
  mount('5161as',pins.map((_,i)=>hole(i,i<5?1:2)));
  wire('L14_4','P3_11',ground);
  wire('U14_0','P1_11',ground);
  wire('P1_0','P3_0',ground,[[24,72],[24,200]]);
  wire('@GND','P3_1',ground);
  const colors=['#d34b49','#dc8730','#daa726','#40a45d','#1496cb','#596edd','#a95bcc','#d85491'];
  const columns=[28,25,19,10,8,4,6,22];
  segments.forEach((key,bit)=>{
    const i=pins.findIndex(p=>p.signal===key),col=columns[bit];
    const inner=['A','F','D','C'].includes(key);
    const row=i>=5?(inner?0:1):(inner?4:3);
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'1kΩ'});
    const top=i>=5;
    const side=col<12?1:-1;
    const x=34+8*col;
    const offset=inner?8:0;
    wire(hole(i,row),pad(true,col,top?row:0),colors[bit],top?[]:
      [[x+8*side,168+offset],[x+8*side,82-offset],[x,82-offset]]);
    const d=bit+2;
    const pin=([3,5,6,9].includes(d)?'@~D':'@D')+d;
    wire(pin,pad(false,col,4),colors[bit],[[x,212]]);
  });
  if(task.dice){
    mount('button',['U0_0','U0_1','U3_0','U3_1']);
    wire('U0_4','P1_1',ground,[[29,120],[29,72]]);
    wire('U3_4','@~D10','#118576',[[58,219]]);
  }
}
