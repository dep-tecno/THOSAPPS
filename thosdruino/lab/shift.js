import {breadboard} from './breadboard.js?v=avr-60';

const outPins='D2 SER · D3 SRCLK · D4 RCLK';
const inPins='D5 /PL · D6 CLK · D7 QH';
const output={shiftLab:true,led:true,pins:outPins};
const input={...output,readBits:true,pins:inPins+' · Verd D8'};
export const shiftParts=[
  {...output,mode:'fixed',name:'Tres pins, vuit LED',
    goal:'Envia 00000101 al 74HC595. D2 porta les dades i D3 marca el ritme. Quan D4 puja, el xip copia els bits als LED. Han de quedar encesos QA i QC.',
    extra:'Llegeix els LED de dreta a esquerra. Quins dos pesos sumen 5?'},
  {...output,mode:'alternate',name:'Dos patrons alterns',
    goal:'Alterna els patrons 10101010 i 01010101 cada mig segon. Amb MSBFIRST, el primer bit enviat acaba a QH, a l’esquerra.',
    extra:'Prova LSBFIRST. Quin dels dos grups de LED s’encén primer?'},
  {...output,mode:'hold',name:'Preparem el canvi',
    goal:'Mostra 00001111. Prepara 11110000 al registre sense tocar encara els LED. Espera un segon, copia el patró als LED i espera un altre segon. Repeteix.',
    extra:'Durant el primer segon, per què les dues files del panell són diferents?'},
  {...input,mode:'first',name:'El primer bit és H',
    goal:'El 74HC165 captura vuit entrades quan /PL és LOW. En tornar a HIGH, QH ofereix primer el bit H. Encén el verd si H està premut. Prova també G.',
    extra:'Si fas pujar CLK abans de llegir QH, quin polsador llegeixes?'},
  {...input,mode:'key',name:'Una clau de vuit bits',
    goal:'Llegeix QH abans de cada pols de rellotge. Reconstrueix el byte de H a A. Encén el verd només si estan premuts exactament H, C i A (10000101).',
    extra:'Quin valor decimal té la clau? Canvia un sol bit i observa el LED.'}
];
export const shiftFinals=[
  {group:39,sensor:{...output,mode:'travel'},name:'Llum viatgera',
    goal:'Fes viatjar un sol punt de llum pels vuit LED del 74HC595.',
    instructions:['Comença amb QA a la dreta. Avança fins a QH, un LED cada 250 ms.',
      'Mantén sempre un únic LED encès. Després de QH torna directament a QA.',
      'Repeteix el recorregut. El panell comprova els vuit passos i la tornada a QA.']},
  {group:39,sensor:{...input,copyBits:true,mode:'copy',pins:outPins+' · '+inPins},name:'Copiar vuit entrades a vuit LED',
    goal:'Connecta els dos registres amb el teu programa. Cada polsador ha de controlar el LED de la mateixa lletra.',
    instructions:['Captura A–H amb el 74HC165. Llegeix els bits en ordre, de H a A.',
      'Envia el byte al 74HC595. A controla QA, B controla QB i així fins a H i QH.',
      'Actualitza els LED contínuament. Prova cada entrada per separat i després les combinacions que proposa el panell.']}
];

export function shiftCode({mode,readBits},explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  if(mode==='alternate'){
    add('void mostra(byte valor) {','Rebem vuit bits');
    add('  digitalWrite(4, LOW);','Preparem RCLK');
    add('  shiftOut(2, 3, MSBFIRST, valor);','Enviem del bit 7 al 0');
    add('  digitalWrite(4, HIGH);','Actualitzem els LED');
    add('}','Fi de la funció');
  }
  add('void setup() {','Preparem els pins');
  if(readBits){
    add('  pinMode(5, OUTPUT);','/PL controla la captura');
    add('  pinMode(6, OUTPUT);','CLK desplaça els bits');
    add('  pinMode(7, INPUT);','QH dona un bit cada vegada');
    add('  pinMode(8, OUTPUT);','LED verd');
    add('  digitalWrite(6, LOW);','Rellotge en repòs');
  }else{
    add('  pinMode(2, OUTPUT);','SER rep les dades');
    add('  pinMode(3, OUTPUT);','SRCLK mou els bits');
    add('  pinMode(4, OUTPUT);','RCLK actualitza els LED');
  }
  add('}','Fi de setup');
  add('void loop() {','Repetim el procés');
  if(readBits){
    add('  digitalWrite(5, LOW);','Capturem els polsadors');
    add('  digitalWrite(5, HIGH);','Preparem la lectura');
    if(mode==='first'){
      add('  int h = digitalRead(7);','Llegim H sense cap pols');
      add('  digitalWrite(8, h);','El verd segueix H');
    }else{
      add('  byte clau = 0;','Comencem amb zero');
      add('  for (int i = 0; i < 8; i++) {','De H a A');
      add('    clau = clau << 1;','Fem lloc a la dreta');
      add('    clau += digitalRead(7);','Afegim el bit actual');
      add('    digitalWrite(6, HIGH);','Avancem al següent');
      add('    digitalWrite(6, LOW);','Acabem el pols');
      add('  }','Ja tenim els vuit bits');
      add('  bool oberta = clau == 0b10000101;','Només H, C i A');
      add('  digitalWrite(8, oberta);','Verd si coincideixen');
    }
    add('  delay(50);','Actualitzem vint cops per segon');
  }else if(mode==='alternate'){
    add('  mostra(0b10101010);','Primer grup');
    add('  delay(500);','Mig segon');
    add('  mostra(0b01010101);','Segon grup');
    add('  delay(500);','Mig segon');
  }else{
    add('  digitalWrite(4, LOW);','Preparem RCLK');
    if(mode==='fixed'){
      add('  shiftOut(2, 3, MSBFIRST, 0b00000101);','Bits de QC i QA');
      add('  digitalWrite(4, HIGH);','Copiem el patró als LED');
      add('  delay(500);','Mantenim el patró');
    }else{
      add('  shiftOut(2, 3, MSBFIRST, 0b00001111);','Meitat dreta');
      add('  digitalWrite(4, HIGH);','Encenem QA–QD');
      add('  digitalWrite(4, LOW);','Preparem un altre canvi');
      add('  shiftOut(2, 3, MSBFIRST, 0b11110000);','Només canvia el registre');
      add('  delay(1000);','Encara veiem QA–QD');
      add('  digitalWrite(4, HIGH);','Ara encenem QE–QH');
      add('  delay(1000);','Un segon amb la meitat esquerra');
    }
  }
  add('}','Fi de loop');
  return lines.join('\n');
}

const red='#e45443',black='#263952',data='#118cbe',clock='#9a5bd3',latch='#db8a19';
function dip(tools,type,col){
  const {mount,pad}=tools;
  const pins=COMPS[type].pins;
  function hole(key,row){
    const i=pins.findIndex(p=>p.signal===key);
    return pad(i>=8,col+(i>=8?15-i:i),row??(i>=8?4:0));
  }
  mount(type,pins.map(p=>hole(p.signal)),270);
  return hole;
}

function outputs(tools,combined){
  const {wire,pad,mount}=tools;
  const hole=dip(tools,'74hc595',2);
  wire(hole('VCC',0),'P0_1',red);
  wire(hole('/SRCLR',0),'P0_6',red);
  wire(hole('/OE',0),'P1_4',black);
  wire(hole('GND',4),'P3_7',black);
  for(const [key,pin,color,x,y] of [['SER','@D2',data,119,216],['SRCLK','@~D3',clock,114,224],['RCLK','@D4',latch,109,232]]){
    const turn=key==='SER'?82:key==='RCLK'?95:89;
    const route=[[x,turn],[x,y]];
    // Route the three control lines around the second board, clear of the buttons.
    if(combined){
      const edge=294+(232-y)*.75;
      route.push([edge,y],[edge,600-y]);
    }
    wire(hole(key,key==='SER'?0:1),pin,color,route);
  }
  for(let i=0;i<8;i++){
    const col=27-i*2;
    mount('led',[pad(true,col,0),pad(true,col+1,0)],0,{ledColor:'red'});
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'1kΩ'});
    wire(pad(true,col+1,2),'P1_'+(23-2*i),black);
    const y=212-4*i;
    const points=i?[[42+8*i,y],[34+8*col,y]]:[[39,104],[39,212],[250,212]];
    wire(hole('Q'+'ABCDEFGH'[i],i?3:2),pad(false,col,4),i%2?'#1a9c7d':'#4a72d0',points);
  }
}

function inputs(tools,combined){
  const {wire,pad,mount}=tools;
  const hole=dip(tools,'74hc165',12),offset=combined?186:0;
  wire(hole('VCC',0),'P0_10',red);
  wire(hole('GND',4),'P3_15',black);
  wire(hole('INH',0),'P1_10',black);
  wire(hole('SER',0),'P1_15',black);
  wire('P0_24','P2_24',red,[[280,64+offset],[280,192+offset]]);
  wire(hole('/PL',4),'@~D5',latch,[[130,214+offset]]);
  wire(hole('CLK',4),'@~D6',clock,[[138,223+offset]]);
  wire(hole('QH',1),'@D7',data,[[190,96+offset],[190,215+offset]]);
  for(const upper of [true,false]){
    const keys=upper?'DCBA':'EFGH';
    for(let i=0;i<4;i++){
      const left=(upper?[0,6,20,26]:[1,5,21,25])[i];
      const signal=left+((i%2===0)===upper?3:0);
      const supply=2*left+3-signal;
      const row=upper?0:3;
      mount('button',[left,left+3].flatMap(x=>[pad(upper,x,row),pad(upper,x,row+1)]),0,{gateInput:keys[i]});
      mount('resistor',[pad(true,signal,3),pad(false,signal,1)],90,{value:'10kΩ'});
      const supplyX=34+8*supply;
      wire(pad(upper,supply,2),'P'+(upper?0:2)+'_'+[1,7,17,22][i],red,
        [[supplyX,offset+(upper?80:185)]]);
      const groundX=34+8*signal+(i%2===0?-1:1)*(upper?-12:12);
      wire(pad(!upper,signal,2),'P'+(upper?3:1)+'_'+[2,5,18,21][i],black,
        [[groundX,offset+(upper?160:104)],[groundX,offset+(upper?187:78)]]);
      const y=offset+(upper?112:153)+(i%2?5:0);
      wire(pad(upper,signal,2),hole(keys[i],2),i%2?'#219675':'#3375c5',
        [[34+8*signal+(i<2?5:-5),y],[i<2?123:192,y]]);
    }
  }
  if(!combined){
    mount('led',['U10_0','U11_0'],0,{ledColor:'green'});
    mount('resistor',['U10_3','L10_1'],90,{value:'1kΩ'});
    wire('U11_2','P1_9',black);
    wire('L10_4','@D8','#1a9c7d',[[114,231]]);
  }
}

export function mountShift(task,board,proto){
  const tools=breadboard(board,proto);
  const offset=task.copyBits?186:0;
  board.y+=offset;
  tools.wire('@5V','P0_0',red,[[66,468+offset],[-6,468+offset],[-6,64]]);
  tools.wire('@GND','P3_1',black,offset?[[9,257+offset],[9,200]]:[]);
  tools.wire('P1_0','P3_0',black,[[24,72],[24,200]]);
  if(!task.readBits||task.copyBits)outputs(tools,task.copyBits);
  if(task.copyBits){
    const lower={...proto,id:state.boardId++,y:proto.y+offset};
    state.boards.push(lower);
    const second=breadboard(board,lower,true);
    for(const rail of [0,1]){
      const x=rail?19:14;
      second.wire('P'+rail+'_0',{kind:'board',id:proto.id,pin:'P'+rail+'_3'},rail?black:red,
        [[x,64+8*rail+offset],[x,64+8*rail]]);
    }
    second.wire('P1_24','P3_24',black,[[285,72+offset],[285,200+offset]]);
    inputs(second,true);
  }else if(task.readBits)inputs(tools,false);
}
