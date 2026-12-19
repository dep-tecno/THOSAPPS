import {breadboard} from './breadboard.js?v=avr-58';

const encoder={coding:true,led:true,chip:'74hc148',pins:'/A0–/A2 → D2–D4 · /GS → D5 · LED D8, D7, D6'};
const decoder={coding:true,led:true,chip:'cd4511',pins:'D2–D5 → A–D · D6 → LE · a–g → 5161AS'};
export const inputs=['I1','I3','I6'];
export const codingParts=[
  {...encoder,signal:true,pins:'/GS → D5 · Verd D6',name:'Hi ha algú?',
    goal:'El 74HC148 rep tres polsadors. Quan en prems algun, /GS baixa a 0. Encén el verd si hi ha alguna petició. Prova les vuit combinacions del panell.',
    extra:'La barra de /GS indica que el senyal és actiu a nivell baix. Què passa amb el LED si canvies LOW per HIGH?'},
  {...encoder,name:'Qui té prioritat?',
    goal:'Si prems més d’un polsador, guanya el número més alt. Inverteix les tres sortides del 74HC148 per llegir el número en binari als LED. De dreta a esquerra valen 1, 2 i 4.',
    extra:'Prova I3 amb I6. Per què s’encenen els LED de pes 4 i 2, però no el d’1?'},
  {...decoder,mode:'pair',name:'Quatre bits, set segments',
    goal:'El CD4511 converteix quatre bits en una xifra. En BCD, A, B, C i D valen 1, 2, 4 i 8. Amb LE a LOW, alterna el 3 i el 6 cada segon.',
    extra:'Compara el codi amb la pràctica 03. Qui decideix ara quins segments s’encenen?'},
  {...decoder,mode:'count',name:'Del 0 al 9 en BCD',
    goal:'Envia cada xifra al CD4511 amb bitRead. Compta del 0 al 9, mig segon per xifra. El xip segueix les entrades amb LE a LOW.',
    extra:'Quan passes del 7 al 8 canvien els quatre bits. Quins pesos necessites per escriure el 9?'},
  {...decoder,mode:'hold',name:'La memòria del CD4511',
    goal:'Envia un 3 amb LE baix. Puja LE i envia un 7. El visualitzador conserva el 3 fins que tornes a abaixar LE. Dedica un segon a cada pas.',
    extra:'Compara el valor enviat i el que es veu. Per què és important pujar LE abans de canviar el número?'}
];

export const codingFinals=[
  {group:38,sensor:{...encoder,indicator:true},name:'Indicador de prioritat',
    goal:'Fes un indicador amb un únic LED per a la petició guanyadora.',
    instructions:['Llegeix el 74HC148. Sense peticions, apaga tots els LED.',
      'Si guanya I1, encén només el verd de D6. Per a I3, només el blau de D7. Per a I6, només el vermell de D8.',
      'Quan hi ha més d’una petició guanya la de número més alt. Prova les vuit combinacions.']},
  {group:38,sensor:{...decoder,freeze:true},name:'Dígit congelat',
    goal:'Fes avançar les entrades del CD4511 mentre la pantalla conserva el 4.',
    instructions:['Envia 4, 5, 6 i 7 en BCD. Mantén cada valor un segon.',
      'Amb LE a LOW mostra el 4. Fes servir la memòria del xip perquè el 4 continuï visible quan enviïs el 5 i el 6.',
      'Torna a obrir la memòria amb LE a LOW per mostrar el 7 i repeteix el cicle.']}
];

export function codingCode({signal,chip,mode},explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  const encode=chip==='74hc148';
  if(!encode&&mode!=='pair'){
    add('void envia(byte x) {','Rebem la xifra');
    add('  for (int i = 0; i < 4; i++) {','Quatre bits BCD');
    add('    digitalWrite(i + 2, bitRead(x, i));','Del bit 0 a A fins al 3 a D');
    add('  }','Fi dels quatre bits');
    add('}','Fi de la funció');
  }
  add('void setup() {','Preparem els pins');
  if(signal){
    add('  pinMode(5, INPUT);','D5 rep /GS del xip');
    add('  pinMode(6, OUTPUT);','D6 controla el verd');
  }else if(encode){
    for(let i=0;i<3;i++)add('  pinMode('+(2+i)+', INPUT);','Llegim /A'+i);
    for(let i=0;i<3;i++)add('  pinMode('+(6+i)+', OUTPUT);','LED de pes '+(1<<i));
  }else{
    add('  for (int p = 2; p <= 6; p++) {','A, B, C, D i LE');
    add('    pinMode(p, OUTPUT);','L’Uno envia el senyal');
    add('  }','Fi dels cinc pins');
    add('  digitalWrite(6, LOW);','LE baix deixa passar la xifra');
  }
  add('}','Fi de setup');
  add('void loop() {','Repetim la seqüència');
  if(signal){
    add('  bool avis = digitalRead(5) == LOW;','Hi ha alguna petició?');
    add('  digitalWrite(6, avis);','Encenem el LED si n’hi ha');
  }else if(encode){
    for(let i=0;i<3;i++){
      add('  bool b'+i+' = digitalRead('+(i+2)+') == LOW;','Invertim /A'+i);
      add('  digitalWrite('+(i+6)+', b'+i+');',['Verd, pes 1','Blau, pes 2','Vermell, pes 4'][i]);
    }
  }else if(mode==='pair'){
    for(const x of [3,6]){
      for(let i=0;i<4;i++)add('  digitalWrite('+(i+2)+', '+(x&(1<<i)?'HIGH':'LOW')+');','ABCD'[i]+' aporta '+(x&(1<<i)));
      add('  delay(1000);','Mostrem el '+x+' un segon');
    }
  }else if(mode==='count'){
    add('  for (int x = 0; x < 10; x++) {','Del 0 al 9');
    add('    envia(x);','Transmetem la xifra');
    add('    delay(500);','Mig segon');
    add('  }','Tornem al zero');
  }else{
    add('  envia(3);','El 3 passa al visualitzador');
    add('  delay(1000);','Un segon amb el 3');
    add('  digitalWrite(6, HIGH);','LE alt reté el 3');
    add('  envia(7);','Canviem les entrades a 7');
    add('  delay(1000);','Encara veiem el 3');
    add('  digitalWrite(6, LOW);','LE baix deixa passar el 7');
    add('  delay(1000);','Un segon amb el 7');
  }
  add('}','Fi de loop');
  return lines.join('\n');
}

const power='#e55542',ground='#273951';
const colors=['#269e65','#318cc8','#e55f4d','#d5a22d','#9d66d2','#1496aa','#de668d'];
export function mountCoding(task,board,proto){
  const tools=breadboard(board,proto);
  const {mount,wire,pad}=tools;
  const encoder=task.chip==='74hc148',col=encoder?14:1;
  const pins=COMPS[task.chip].pins;
  function hole(signal,row){
    const i=pins.findIndex(p=>p.signal===signal);
    return pad(i>=8,col+(i>=8?15-i:i),row??(i>=8?4:0));
  }
  mount(task.chip,pins.map(p=>hole(p.signal)),270);
  wire('@5V','P0_0',power,[[66,468],[-6,468],[-6,64]]);
  wire('@GND','P3_1',ground);
  wire('P1_0','P3_0',ground,[[24,72],[24,200]]);
  wire(hole(encoder?'VCC':'VDD',0),encoder?'P0_11':'P0_1',power);
  wire(hole(encoder?'GND':'VSS',4),encoder?'P3_17':'P3_6',ground);
  if(encoder)mountEncoder(task,tools,hole);
  else mountDecoder(tools,hole);
}

function mountEncoder(task,{wire,mount,pad},hole){
  wire('P0_24','P2_24',power,[[282,64],[282,192]]);
  wire(hole('/EI',4),'P3_15',ground);
  for(const [key,rail] of [['I0',16],['I2',15]])wire(hole(key,0),'P0_'+rail,power);
  for(const [key,rail] of [['I4',11],['I5',12],['I7',14]])wire(hole(key,4),'P2_'+rail,power);
  inputs.forEach((key,i)=>{
    const col=3+5*i;
    mount('button',[col-3,col].flatMap(x=>[pad(true,x,0),pad(true,x,1)]),0,{gateInput:key});
    wire(pad(true,col-3,2),'P1_'+(1+4*i),ground);
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'10kΩ'});
    wire(pad(false,col,4),'P2_'+(2+4*i),power);
    const y=112+5*i;
    const route=i===2?[[141,104],[141,160]]:[[34+8*col+5,y],[i?170:178,y]];
    wire(pad(true,col,2),hole(key,i===2?2:2-i),colors[i],route);
  });
  wire(hole('/GS',0),'@~D5','#a165cd',[[162,80],[214,80],[214,213]]);
  if(!task.signal){
    wire(hole('/A0',1),'@D2',colors[0],[[211,96],[211,206]]);
    wire(hole('/A1',3),'@~D3',colors[1],[[194,213]]);
    wire(hole('/A2',3),'@D4',colors[2],[[186,213]]);
  }
  for(const i of task.signal?[0]:[0,1,2]){
    const col=27-i*2;
    mount('led',[pad(true,col,0),pad(true,col+1,0)],0,{ledColor:['green','blue','red'][i]});
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'1kΩ'});
    wire(pad(true,col+1,2),'P1_'+(23-i*2),ground);
    wire(pad(false,col,4),['@~D6','@D7','@D8'][i],colors[i],[[34+8*col,220+7*i]]);
  }
}

function mountDecoder({wire,mount,pad},hole){
  wire('P0_2',hole('/LT',3),power,[[51,64],[33,80],[33,168]]);
  wire(hole('/LT',2),hole('/BI',2),power);
  ['A','B','C','D','LE'].forEach((key,i)=>{
    const terminal=hole(key,4);
    const x=34+8*Number(terminal.slice(1,-2));
    wire(terminal,['@D2','@~D3','@D4','@~D5','@~D6'][i],colors[i],[[x,211+5*i]]);
  });
  const pins=COMPS['5161as'].pins;
  const contact=(i,row)=>pad(i>=5,24+(i<5?i:9-i),row);
  mount('5161as',pins.map((_,i)=>contact(i,i<5?1:2)));
  wire('U26_0','P1_21',ground);
  wire('L26_4','P3_21',ground);
  // One series resistor per output. The CD4511 has no decimal point output.
  [...'edcbagf'].forEach((key,i)=>{
    const col=10+i*2,x=34+8*col;
    const j=pins.findIndex(p=>p.signal===key.toUpperCase());
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'1kΩ'});
    const y=106-i*7;
    wire(hole(key,2),pad(true,col,1),colors[i],[[98-i*8,y],[x,y]]);
    const upper=j>=5;
    const points=upper?[[x+8,177],[x+8,81-5*(i-3)],[226+(9-j)*8,81-5*(i-3)]]:[[x,184+i*5]];
    wire(pad(false,col,4),contact(j,upper?1:4),colors[i],points);
  });
}
