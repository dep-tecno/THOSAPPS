import {breadboard} from './breadboard.js?v=avr-60';

const base={gpioLab:true,pins:'GPIO18 → 330 Ω → LED → GND · GPIO19 → polsador → GND'};
export const gpioParts=[
  {...base,mode:'on',name:'Del pin al GPIO',
    goal:'Un GPIO és un pin que pots configurar com a entrada o sortida. Busca el 18 (IO18 o D18) i deixa el LED encès. El 18 identifica el senyal, no la posició del connector.',
    extra:'L’ESP32 treballa amb lògica de 3,3 V. No connectis cap GPIO a 5 V. El càtode del LED va a GND.'},
  {...base,mode:'blink',name:'El primer parpelleig',
    goal:'Encén el LED durant mig segon i apaga’l durant mig segon. Observa dos cicles complets.',
    extra:'Quants segons dura un cicle? Prova de duplicar només el temps que el LED està apagat.'},
  {...base,mode:'press',name:'Mentre premo',
    goal:'Encén el LED només mentre prems el polsador. Simula, espera l’avís i mantén premut fins que et demani deixar-lo anar.',
    extra:'INPUT_PULLUP manté l’entrada a HIGH en repòs. En prémer, el polsador connecta el GPIO19 a GND i llegim LOW.'},
  {...base,mode:'toggle',name:'Una pulsació, un canvi',
    goal:'Comença amb el LED apagat. Cada vegada que premis, canvia el seu estat una sola vegada. En deixar anar, conserva’l.',
    extra:'Compara la lectura actual amb l’anterior. La pausa curta ajuda a evitar que els rebots d’un contacte físic comptin com a pulsacions.'}
];
export const gpioFinals=[
  {group:45,sensor:{...base,mode:'inverse'},name:'Llum de repòs',
    goal:'Inverteix la resposta del polsador.',
    instructions:['Configura el LED al GPIO18 i el polsador al GPIO19 amb la resistència interna de pujada.',
      'Deixa el LED encès en repòs. Apaga’l durant tota la pulsació.',
      'Quan deixis anar, torna a encendre’l. Repeteix la prova dues vegades.']},
  {group:45,sensor:{...base,mode:'pairs'},name:'Dues pulsacions per canvi',
    goal:'Fes un interruptor que necessiti dues pulsacions per canviar d’estat.',
    instructions:['Comença amb el LED del GPIO18 apagat. Fes servir INPUT_PULLUP al GPIO19.',
      'Compta una sola vegada cada pulsació, per llarga que sigui. Canvia l’estat del LED en prémer per segona vegada.',
      'Mantén el nou estat en deixar anar. La tercera pulsació no el canvia i la quarta l’apaga. Repeteix el cicle.']}
];

export function gpioCode({mode},explain){
  const lines=[];
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  const input=mode==='press'||mode==='toggle';
  add('const int led = 18;','Sortida GPIO18');
  if(input)add('const int boto = 19;','Entrada GPIO19');
  if(mode==='toggle'){
    add('bool ences = false;','Comencem amb el LED apagat');
    add('bool abans = false;','Al principi no premem');
  }
  add('void setup() {','Preparem la placa');
  add('  pinMode(led, OUTPUT);','El LED és una sortida');
  if(input)add('  pinMode(boto, INPUT_PULLUP);','HIGH quan no premem');
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les ordres');
  if(input){
    add('  bool premut = digitalRead(boto) == LOW;','LOW vol dir premut');
    if(mode==='toggle'){
      add('  if (premut && !abans) {','Acabem de prémer');
      add('    ences = !ences;','Invertim l’estat');
      add('  }','Fi del canvi');
      add('  if (premut != abans) delay(30);','Esperem si canvia el contacte');
      add('  abans = premut;','Recordem la lectura');
      add('  digitalWrite(led, ences);','Mostrem l’estat');
    }else add('  digitalWrite(led, premut);','Només encenem si premem');
  }else{
    add('  digitalWrite(led, HIGH);','Encenem el LED');
    if(mode==='blink'){
      add('  delay(500);','Esperem mig segon');
      add('  digitalWrite(led, LOW);','Apaguem el LED');
      add('  delay(500);','Esperem mig segon');
    }
  }
  add('}','Tornem al principi');
  return lines.join('\n');
}

export function mountGpio(board,proto,model,{dimmer,desktop,logger,pair,ble,wifi,sleep,iot,grow,inbox,mqtt,vehicle}){
  const dhtOnly=logger||sleep;
  board.type=model==='esp32v1'?'esp32v1':'esp32';
  board.x=24;
  if(iot)return mountClassroom(board,proto);
  const {mount,wire}=breadboard(board,proto);
  const y=id=>board.y+BOARDS[board.type].pins.find(p=>p.id===id).y;
  const left=board.type==='esp32',edge=left?4:296;
  if(pair){
    // B owns the components. A only connects through the wireless link.
    board.x=160;
    const a=state.boards[2]??{id:state.boardId++,x:12,y:board.y};
    a.type=board.type;
    state.boards=[board,proto,a];
    state.texts=(vehicle?['A · Comandament','B · Vehicle']:mqtt?['A · Central','B · Sales']:inbox?['A · Bústia','B · Detector']:grow?['A · Central','B · Reg']:wifi?['A · Xarxa','B · DHT11']:['A · Monitor','B · LED']).map((text,i)=>({
      id:state.textId++,text,x:17+i*150,y:235,size:16,color:'#71f4d0'
    }));
  }
  if(vehicle)return mountVehicle(board,proto,state.boards[2],{mount,wire},y);
  if(mqtt){
    // Left to right, each switch bridges the centre trench to ground.
    [19,18,4].forEach((n,i)=>{
      const col=6+i*8,edge=294+i*9,top=82+i*6;
      mount('button',['U'+(col+1)+'_4','U'+col+'_4','L'+(col+1)+'_0','L'+col+'_0'],90);
      wire('L'+col+'_4','P3_'+(4+i*7),'#252c39');
      wire('@IO'+n,'U'+col+'_2',['#2580cb','#008d76','#da820b'][i],[[edge,y('IO'+n)],[edge,top],[30+col*8,top]]);
    });
    wire('@GND2','P3_23','#252c39',[[322,y('GND2')],[322,200]]);
    return;
  }
  if(inbox){
    // Use the external supply for the PIR only. Both ESP32s use their own USB.
    const supply={id:state.compId++,type:'supply5',x:14,y:6};
    const pir={id:state.compId++,type:'pir',x:92,y:4};
    state.components.push(supply,pir);
    const pin=(part,pin)=>({kind:'comp',id:part.id,pin});
    wire(pin(supply,'5V'),'P0_4','#dd4343');
    wire(pin(supply,'GND'),'P1_0','#46536b');
    wire(pin(pir,'V'),'P0_8','#dd4343');
    wire(pin(pir,'G'),'P1_11','#46536b');
    wire(pin(pir,'O'),'U12_0','#2580cb');
    wire('@IO19','U12_4','#2580cb',[[310,y('IO19')],[310,213],[130,213]]);
  }else if(grow){
    mount('yl-69',['U6_0','U7_0','U8_0','U9_0']);
    wire('@3V3',left?'P0_12':'P0_24','#dd4343',[[left?152:302,y('3V3')],[left?152:302,64]]);
    wire('U6_2','P0_3','#dd4343',[[60,104],[60,64]]);
    wire('U7_2','P1_4','#46536b',[[72,104],[72,72]]);
    wire('@IO34','U9_4','#2580cb',[[145,y('IO34')],[145,120]]);
  }else if(wifi){
    mount('dht11',['U18_0','U19_0','U20_0']);
    wire('@3V3',left?'P0_12':'P0_24','#dd4343',[[left?152:302,y('3V3')],[left?152:302,64]]);
    wire('@GND2','P1_23','#46536b',[[314,y('GND2')],[314,72]]);
    wire('U18_2','P0_13','#dd4343',[[162,104],[162,64]]);
    wire('U20_2','P1_19','#46536b',[[214,104],[214,72]]);
    wire('@IO4','U19_4','#2580cb',[[296,y('IO4')],[296,219],[186,219]]);
    return;
  }
  if(dimmer||desktop||dhtOnly)
    wire('@3V3',left?'P0_0':'P0_24','#dd4343',[[edge,y('3V3')],[edge,64]]);
  if(desktop||dhtOnly){
    mountStation({mount,wire},y,true,desktop);
    return;
  }
  mount('led',['U22_0','U23_0'],0,{ledColor:grow?'green':'red'});
  mount('resistor',['U22_3','L22_1'],90,{value:'330Ω'});
  wire('U23_2','P1_19','#252c39');
  if(pair){
    wire('@IO18','L22_4','#e24842',[[302,y('IO18')],[302,176],[210,176]]);
    wire('@GND2','P1_23','#252c39',[[314,y('GND2')],[314,72]]);
    return;
  }
  wire('P1_0','P3_0','#252c39',[[24,72],[24,200]]);
  if(dimmer){
    mount('pot',['U7_0','U8_0','U9_0'],0,{value:'10kΩ'});
    wire('U7_2','P1_4','#252c39',[[78,104],[78,72]]);
    wire('U9_2','P0_8','#dd4343',[[126,104],[126,64]]);
    wire('@IO34','U8_4','#2580cb',[[14,y('IO34')],[14,120]]);
    wire('@IO4','L22_4','#e39327',[[210,y('IO4')]]);
  }else{
    if(!ble){
      mount('button',['U7_4','U6_4','L7_0','L6_0'],90);
      wire('L6_4','P3_4','#252c39');
      wire('@IO19','U6_1','#2580cb',[[174,y('IO19')],[174,228],[64,228],[64,96]]);
    }
    wire('@IO18','L22_4','#e24842',[[210,y('IO18')]]);
  }
  wire('@GND2','P3_23','#252c39',[[260,y('GND2')]]);
}

// A communicates only by radio. B drives both enables together, with fixed
// direction inputs. The 5 V rail is external and ECHO crosses a 1:2 divider.
function mountVehicle(board,proto,a,{mount,wire},y){
  board.y=a.y=380;
  proto.y=184;
  state.texts.forEach(t=>t.y=368);
  const add=(type,x,y)=>{
    const id=state.compId++;
    state.components.push({id,type,x,y});
    return pin=>({kind:'comp',id,pin});
  };
  const red='#e34444',gnd='#384960',go='#eb941b',blue='#2189d8',echo='#9553db';
  const d=add('l298n2',78,19),l=add('motor',0,18),r=add('motor',224,18);
  const sonar=add('hc-sr04',1,108),power=add('supply5',229,108);
  wire(d('OUT1'),l('+'),red,[[76,40],[76,5],[24,5]]);
  wire(d('OUT2'),l('-'),gnd,[[73,59],[73,12],[56,12]]);
  wire(d('OUT3'),r('+'),red,[[229,40],[229,12],[248,12]]);
  wire(d('OUT4'),r('-'),gnd,[[226,59],[226,5],[280,5]]);
  wire(power('5V'),'P0_24',red);
  wire(power('GND'),'P1_21',gnd);
  for(const [pin,col] of [['VS',7],['GND',9],['5V',11],['ENA',13],['IN1',15],['IN2',17],['IN3',19],['IN4',21],['ENB',23]]){
    const enable=pin.startsWith('EN'),low=['GND','IN2','IN4'].includes(pin);
    const color=enable?go:low?gnd:red;
    wire(d(pin),'U'+col+'_0',color,col<=9?[[col===7?112:117,106],[col===7?112:117,175]]:[]);
    if(!enable)wire('U'+col+'_2','P'+(low?1:0)+'_'+(col-Math.floor(col/6)),color);
  }
  wire('U13_1','U23_1',go);
  mount('resistor',['U13_3','L13_1'],90,{value:'10kΩ'});
  wire('L13_3','P3_10',gnd);
  wire('P1_24','P3_24',gnd,[[291,204],[291,332]]);
  wire('@GND2','P3_23',gnd,[[318,y('GND2')],[318,332]]);
  wire('@IO18','U23_4',go,[[310,y('IO18')],[310,272],[214,272]]);
  for(const [p,col,color] of [['V',0,red],['T',2,blue],['E',4,echo],['G',6,gnd]])
    wire(sonar(p),'U'+col+'_0',color);
  wire('U0_2','P0_0',red);
  wire('U6_2','P1_4',gnd);
  mount('resistor',['U4_3','L4_1'],90,{value:'1kΩ'});
  mount('resistor',['L4_2','L9_2'],0,{value:'2kΩ'});
  wire('L9_4','P3_7',gnd);
  wire('@IO19','L4_4',echo,[[302,y('IO19')],[302,344],[62,344]]);
  wire('@IO4','U2_4',blue,[[326,y('IO4')],[326,351],[46,351]]);
}

function mountStation({mount,wire},y,sensor,screen){
  if(sensor){
    mount('dht11',['U6_0','U7_0','U8_0']);
    wire('U6_2','P0_3','#dd4343',[[66,104],[66,64]]);
    wire('U8_2','P1_7','#252c39',[[110,104],[110,72]]);
    wire('@GND','P1_0','#252c39',[[14,y('GND')],[14,72]]);
    wire('@IO4','U7_4','#2580cb',[[172,y('IO4')],[172,224],[90,224]]);
  }
  if(screen){
    mount('oled',['U19_0','U20_0','U21_0','U22_0']);
    wire('U19_2','P1_14','#252c39',[[174,104],[174,72]]);
    wire('U20_2','P0_18','#dd4343',[[194,104],[194,64]]);
    wire('@IO22','U21_4','#d97706',[[202,y('IO22')]]);
    wire('@IO21','U22_4','#008d76',[[220,y('IO21')],[220,120]]);
  }
}

// Three isolated breadboards. Keep each board immediately before its own
// breadboard so the verifier can resolve the duplicated GPIO4 independently.
function mountClassroom(board,proto){
  const boards=[board,proto];
  state.texts=[];
  for(let i=1;i<=2;i++){
    const dx=i*340;
    boards.push({...board,id:state.boardId++,x:board.x+dx},{...proto,id:state.boardId++,x:proto.x+dx});
  }
  state.boards=boards;
  const left=board.type==='esp32';
  for(let i=0;i<3;i++){
    const dx=i*340,unit=boards[i*2],base=boards[i*2+1];
    const y=id=>unit.y+BOARDS[unit.type].pins.find(p=>p.id===id).y;
    const {mount,wire:connect}=breadboard(unit,base,i!==0);
    const wire=(from,to,color,points=[])=>connect(from,to,color,points.map(([x,y])=>[x+dx,y]));
    const edge=left?4:296;
    wire('@3V3',left?'P0_0':'P0_24','#dd4343',[[edge,y('3V3')],[edge,64]]);
    if(!i)wire('@GND','P1_0','#252c39',[[14,y('GND')],[14,72]]);
    mountStation({mount,wire},y,i!==0,i===0);
    state.texts.push({id:state.textId++,text:['A · Central','B · Finestra','C · Porta'][i],
      x:dx+42,y:236,size:19,color:'#71f4d0'});
  }
}
