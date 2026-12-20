import {breadboard} from './breadboard.js?v=avr-60';

const timer={clockLab:true,led:true,pins:'OUT → D2 · D6 → RST · D3 → LED'};
const measure={...timer,measure:true,pins:'OUT → D2 i LED · D6 → RST · 9600 bauds'};
const counter={...timer,decade:true,pins:'D2 OUT · D3 CLK · D4 RESET · D5 INH · D6 RST'};
const controlled={...counter,press:true,pins:counter.pins+' · D7 botó'};
export const clockParts=[
  {...timer,name:'El pols del NE555',
    goal:'El NE555 genera polsos tot sol. Activa’l amb D6 i copia el nivell de D2 al LED de D3. Observa el senyal sense fer servir delay().',
    extra:'Quin dels dos nivells dura més? Com ho veus a la gràfica?'},
  {...measure,name:'Quant dura el HIGH?',
    goal:'Mesura amb pulseInLong la durada del nivell alt a D2. Divideix els microsegons per 1000 i envia els mil·lisegons amb Serial.println. El panell mostra la lectura.',
    extra:'Canvia HIGH per LOW. Compara les dues durades i torna al programa inicial.'},
  {...measure,period:true,name:'Resistència, condensador i període',
    goal:'Suma els temps HIGH i LOW per obtenir el període i envia’l en ms. Mesura les tres parelles de RB i C amb el mateix codi. Atura la simulació abans de canviar de parella. Si edites el codi, esborres les mesures.',
    extra:'Amb RB de 22 kΩ, passa de 10 a 22 µF. Què passa amb el temps entre dues pujades?'},
  {...timer,press:true,pins:timer.pins+' · D7 botó',name:'Aturem el rellotge',
    goal:'Amb el polsador lliure, el LED segueix el NE555. Quan el prems, D6 posa RST a LOW i el rellotge s’atura. Torna a tocar el botó per deixar-lo anar.',
    extra:'Quin nivell pren OUT mentre RST està a LOW?'},
  {...counter,name:'De Q0 a Q9',
    goal:'L’Uno llegeix el NE555 a D2 i reprodueix el pols a D3. Inicialitza el CD4017 a Q0. Cada pujada de CLK encén el LED següent. Observa una volta completa.',
    extra:'Quants períodes del NE555 passen entre dues enceses de Q0?'}
];
export const clockFinals=[
  {group:40,sensor:{...controlled,pauseClock:true},name:'Seqüència amb pausa',
    goal:'Congela la llum a la posició actual sense aturar el rellotge.',
    instructions:['Comença a Q0 i avança a cada pujada. Mantén D6 a HIGH i copia D2 a D3 durant tota la prova.',
      'Quan el panell t’ho indiqui, prem el botó de D7. Fes servir INH a D5 per conservar el LED actual. No reiniciïs el comptador.',
      'Deixa anar el botó quan s’hagi comprovat la pausa. El comptador ha de continuar des del pas on era.']},
  {group:40,sensor:{...controlled,resetClock:true},name:'Comptador amb reinici',
    goal:'Torna a Q0 des de qualsevol pas i recomença el compte en deixar anar el botó.',
    instructions:['Arrenca a Q0 amb INH a LOW. Mantén el NE555 actiu a D6 i copia D2 a D3 sense interrupcions.',
      'Amb la seqüència en marxa, prem D7. Activa RESET a D4 per mantenir Q0 encès mentre el polsador estigui premut.',
      'Quan el panell ho indiqui, deixa anar el botó. Comprova que el primer pas sigui Q1.']}
];

export function clockCode({decade,measure,period,press},explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  add('void setup() {','Preparem els pins');
  add('  pinMode(2, INPUT);','D2 rep OUT del NE555');
  if(!measure)add('  pinMode(3, OUTPUT);',decade?'D3 envia CLK al comptador':'D3 governa el verd');
  if(decade){
    add('  pinMode(4, OUTPUT);','RESET del CD4017');
    add('  digitalWrite(4, HIGH);','Fixem el pas Q0');
    add('  pinMode(5, OUTPUT);','INH controla la pausa');
    add('  digitalWrite(5, LOW);','Permetem avançar');
  }
  add('  pinMode(6, OUTPUT);','RST del NE555');
  if(press)add('  pinMode(7, INPUT_PULLUP);','D7 val LOW en prémer');
  else add('  digitalWrite(6, HIGH);','Engeguem el NE555');
  if(decade){
    add('  digitalWrite(3, digitalRead(2));','Copiem el nivell inicial');
    add('  digitalWrite(4, LOW);','Alliberem RESET');
  }
  if(measure)add('  Serial.begin(9600);','Enviarem la mesura');
  add('}','Fi de setup');
  add('void loop() {','Repetim la prova');
  if(measure){
    add('  unsigned long alt = pulseInLong(2, HIGH, 2000000UL);','Temps alt en µs');
    if(period)add('  unsigned long baix = pulseInLong(2, LOW, 2000000UL);','Temps baix en µs');
    add('  unsigned long ms = '+(period?'(alt + baix)':'alt')+' / 1000;','Passem a mil·lisegons');
    add('  Serial.println(ms);','Una mesura per línia');
  }else{
    if(press){
      add('  int lliure = digitalRead(7);','HIGH si el botó està lliure');
      add('  digitalWrite(6, lliure);','LOW atura el rellotge');
    }
    add('  int nivell = digitalRead(2);','Llegim el pols real');
    add('  digitalWrite(3, nivell);',decade?'CLK segueix el pols':'El LED segueix OUT');
  }
  add('}','Fi de loop');
  return lines.join('\n');
}

const power='#e55542',ground='#273951',out='#168ac4',reset='#a45acb',clk='#de8c1d';
export const presets=[
  {rb:'10kΩ',c:'10µF'},{rb:'22kΩ',c:'10µF'},{rb:'22kΩ',c:'22µF'}
];
function timerBoard(task,{wire,mount,pad},dy){
  // The NE555 drawing lists the left and right pins from top to bottom.
  mount('ne555',[false,true].flatMap(top=>[11,12,13,14].map(x=>pad(top,x,top?4:0))),270);
  mount('resistor',['U3_3','L3_1'],90,{value:'10kΩ'});
  mount('resistor',['U6_3','L6_1'],90,{value:'10kΩ',clockPart:'rb'});
  mount('cap-elec',['U8_0','U9_0'],0,{value:'10µF',clockPart:'c'});
  wire('U3_0','P0_2',power);
  wire('L3_3','L6_3','#e6a637');
  wire('L6_4','U12_0','#e6a637',[[94,176+dy],[94,82+dy],[130,82+dy]]);
  wire('U6_2','U8_2','#149571');
  wire('U8_1','U13_1','#149571');
  wire('U9_2','P1_7',ground);
  wire('U13_2','L12_2','#149571',[[160,104+dy],[160,160+dy]]);
  wire('L11_4','P3_9',ground);
  wire('U11_0','P0_9',power);
  mount('cap-cer',['U17_0','U18_0'],0,{value:'10nF'});
  wire('U14_3','U17_2','#a77c43');
  wire('U18_2','P1_15',ground);
  wire('L13_4','@D2',out,[[138,214+dy]]);
  wire('L14_4','@~D6',reset,[[146,227+dy]]);
  if(task.press){
    mount('button',['U20_0','U20_1','U23_0','U23_1'],0);
    wire('U20_2','P1_16',ground);
    wire('U23_4','@D7','#147e6d',[[218,210+dy]]);
  }
  if(!task.decade){
    mount('led',['U26_0','U27_0'],0,{ledColor:'green'});
    mount('resistor',['U26_3','L26_1'],90,{value:'1kΩ'});
    wire('U27_2','P1_22',ground);
    if(task.measure)wire('L13_3','L26_3',out);
    else wire('L26_4','@~D3','#1da671',[[242,214]]);
  }
}

function decadeBoard({wire,mount,pad}){
  const pins=COMPS.cd4017.pins;
  const hole=(i,row)=>pad(i>=8,i>=8?15-i:i,row??(i>=8?4:0));
  const pin=(name,row)=>hole(pins.findIndex(p=>p.signal===name),row);
  mount('cd4017',pins.map((_,i)=>hole(i)),270);
  wire(pin('VDD',0),'P0_1',power);
  wire(pin('VSS',4),'P3_6',ground);
  for(let i=0;i<10;i++){
    const col=9+2*i;
    mount('led',[pad(true,col,0),pad(true,col+1,0)],0,{ledColor:i===0?'green':'red'});
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'1kΩ'});
    wire(pad(true,col+1,2),'P1_'+(8+Math.floor(i*5/3)),ground);
    const n=pins.findIndex(p=>p.signal==='Q'+i);
    const y=212-3*i;
    const points=n<8?[[34+8*n,y]]:[[99,96+3*i],[99,y]];
    wire(hole(n,n<8?3:2),pad(false,col,4),i%2?'#308ac4':'#169474',[...points,[34+col*8,y]]);
  }
  for(const [i,name] of ['CLK','RESET','INH'].entries()){
    const x=294+6*i;
    wire(pin(name,0),['@~D3','@D4','@~D5'][i],[clk,reset,'#d26073'][i],
      [[42+8*[1,0,2][i],41-6*i],[x,41-6*i],[x,406+6*i]]);
  }
}

export function mountClock(task,board,proto){
  const tools=breadboard(board,proto);
  const dy=task.decade?186:0;
  board.y+=dy;
  tools.wire('@5V','P0_0',power,[[66,468+dy],[-6,468+dy],[-6,64]]);
  tools.wire('@GND','P3_1',ground,dy?[[9,257+dy],[9,200]]:[]);
  tools.wire('P1_0','P3_0',ground,[[24,72],[24,200]]);
  if(!task.decade)return timerBoard(task,tools,0);
  decadeBoard(tools);
  const lower={...proto,id:state.boardId++,y:proto.y+dy};
  state.boards.push(lower);
  const second=breadboard(board,lower,true);
  for(const rail of [0,1]){
    const x=rail?19:14;
    second.wire('P'+rail+'_0',{kind:'board',id:proto.id,pin:'P'+rail+'_3'},rail?ground:power,
      [[x,64+8*rail+dy],[x,64+8*rail]]);
  }
  second.wire('P1_24','P3_24',ground,[[284,72+dy],[284,200+dy]]);
  timerBoard(task,second,dy);
}
