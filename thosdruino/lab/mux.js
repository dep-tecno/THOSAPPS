import {breadboard} from './breadboard.js?v=avr-60';
import {dip,inputBank} from './eight-inputs.js?v=avr-64';

const base={muxLab:true,pins:'D2 A · D3 B · D4 C · D5 /G · D6 Y · D7 W · D8 LED'};
export const muxParts=[
  {...base,channel:0,name:'Una entrada entre vuit',
    goal:'El 74HC151 permet triar un de vuit senyals. Els polsadors E0–E7 van a les entrades D0–D7 del xip. Posa C, B i A a 0 per triar E0. Amb /G a LOW, copia la sortida Y al LED verd.',
    extra:'Prem E1 sense prémer E0. Per què el LED continua apagat?'},
  {...base,channel:5,name:'Tres bits per triar',
    goal:'A val 1, B val 2 i C val 4. Activa C i A per sumar 5. Comprova que amb CBA = 101 només el polsador E5 controla el verd.',
    extra:'Quins nivells hauries de posar a C, B i A per triar E6?'},
  {...base,channel:3,inverse:true,name:'Habilitem i bloquegem',
    goal:'Tria E3 i mantén el polsador premut. Alterna /G cada segon. Amb /G a LOW, Y copia E3. Amb /G a HIGH, Y queda a 0. Ara copia al verd la sortida inversa W de D7.',
    extra:'Deixa anar E3. Per què el verd queda encès encara que /G vagi canviant?'},
  {...base,scan:true,name:'Una volta pels vuit canals',
    goal:'Recorre E0–E7 amb un bucle. bitRead llegeix un bit del número del canal. Mostra Y al LED durant mig segon per canal. Aplica la combinació proposada i observa una volta completa.',
    extra:'Si només prems E0, quant temps passa entre dues enceses del verd?'},
  {...base,total:true,name:'Quants polsadors hi ha premuts?',
    goal:'Llegeix els vuit canals i suma els valors de Y. Després de cada volta, imprimeix el total a 9600 bauds i encén el verd si hi ha algun polsador premut. Prova les combinacions del panell.',
    extra:'Què passaria si posessis el comptador a zero només quan arrenca la placa?'}
];
export const muxFinals=[
  {group:43,sensor:{...base,zones:true},name:'Selector de zones',
    goal:'Vigila només tres zones del circuit amb un sol LED.',
    instructions:['Activa el multiplexor amb /G a LOW. Tria E1, E4 i E7 en aquest ordre i torna a començar per E1.',
      'A l’inici de cada zona copia Y al verd de D8 i mantén la selecció un segon. Ignora la resta de canals.',
      'Aplica les dues combinacions del panell. Mantén cadascuna durant una volta completa.']},
  {group:43,sensor:{...base,firstActive:true},name:'Explorador d’entrades',
    goal:'Indica quin polsador premut té el número més baix.',
    instructions:['Explora E0–E7 amb /G a LOW. Si hi ha més d’un polsador premut, dona prioritat al número més petit.',
      'Després de cada exploració envia només el número amb Serial.println a 9600 bauds. Si no n’hi ha cap, envia −1.',
      'Encén el LED de D8 quan hi hagi alguna entrada activa, també si és E0. Repeteix la lectura i prova les combinacions proposades.']}
];

export function muxCode(task,explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  add('void setup() {','Preparem el multiplexor');
  for(const [i,key] of ['A','B','C','/G'].entries())
    add('  pinMode('+(i+2)+', OUTPUT);','L’Uno governa '+key);
  add('  pinMode('+(task.inverse?7:6)+', INPUT);',task.inverse?'Llegim W, la sortida inversa':'Llegim Y, la sortida directa');
  add('  pinMode(8, OUTPUT);','Control del LED verd');
  if(task.total)add('  Serial.begin(9600);','Enviem el recompte al monitor');
  add('  digitalWrite(5, LOW);','Habilitem el multiplexor');
  if(task.channel!=null){
    for(const [i,key] of ['A','B','C'].entries()){
      const high=!!(task.channel&(1<<i));
      add('  digitalWrite('+(i+2)+', '+(high?'HIGH':'LOW')+');',key+' aporta '+(high?1<<i:0)+' al número del canal');
    }
  }
  add('}','Fi de la configuració');
  if(task.scan||task.total){
    add('void tria(int canal) {','Convertim el número en tres nivells');
    for(const [i,key] of ['A','B','C'].entries())
      add('  digitalWrite('+(2+i)+', bitRead(canal, '+i+'));',key+' correspon al bit de pes '+(1<<i));
    add('}','El canal ja està seleccionat');
  }
  add('void loop() {','Repetim la prova');
  if(task.scan||task.total){
    if(task.total)add('  int total = 0;','Comencem cada volta a zero');
    add('  for (int i = 0; i < 8; i++) {','Del canal 0 al 7');
    add('    tria(i);','Seleccionem l’entrada');
    if(task.total)add('    total += digitalRead(6);','Sumem 1 si el polsador està premut');
    else{
      add('    digitalWrite(8, digitalRead(6));','Mostrem Y al LED');
      add('    delay(500);','Observem el canal mig segon');
    }
    add('  }','Fi del recorregut');
    if(task.total){
      add('  Serial.println(total);','Imprimim un sol valor per volta');
      add('  digitalWrite(8, total > 0);','Encenem el verd si hi ha activitat');
      add('  delay(150);','Donem temps per llegir el resultat');
    }
  }else if(task.inverse){
    for(const active of [true,false]){
      add('  digitalWrite(5, '+(active?'LOW':'HIGH')+');',active?'Deixem passar E3':'Bloquegem les entrades');
      add('  digitalWrite(8, digitalRead(7));','Mostrem W al LED');
      add('  delay(1000);','Mantenim el nivell un segon');
    }
  }else{
    add('  digitalWrite(8, digitalRead(6));','Copiem el nivell de Y al verd');
    add('  delay(20);','Espaiem les lectures');
  }
  add('}','Tornem al principi');
  return lines.join('\n');
}

export function mountMux(task,board,proto){
  const tools=breadboard(board,proto),{wire,mount}=tools;
  const pin=dip(tools,'74hc151',12);
  const red='#e45443',black='#263952';
  wire('@5V','P0_0',red,[[66,468],[-6,468],[-6,64]]);
  wire('@GND','P3_1',black);
  wire('P1_0','P3_0',black,[[24,72],[24,200]]);
  wire('P0_24','P2_24',red,[[284,64],[284,192]]);
  wire(pin('VCC',0),'P0_10',red);
  wire(pin('GND',4),'P3_15',black);
  inputBank(tools,pin,['D4','D5','D6','D7'],['D3','D2','D1','D0']);
  for(const [i,key] of ['A','B','C'].entries()){
    const x=202-6*i,y=88+8*i;
    wire(pin(key,i),['@D2','@~D3','@D4'][i],['#2273be','#9263cb','#cf8394'][i],[[x,y],[x,240-5*i]]);
  }
  wire(pin('/G',4),'@~D5','#c4851f',[[178,224]]);
  wire(pin('Y',4),'@~D6','#059875',[[162,218]]);
  wire(pin('W',3),'@D7','#de5f4e',[[170,210]]);
  mount('led',['U10_0','U11_0'],0,{ledColor:'green'});
  mount('resistor',['U10_3','L10_1'],90,{value:'1kΩ'});
  wire('U11_2','P1_9',black);
  wire('L10_4','@D8','#1a9c7d',[[114,231]]);
}
