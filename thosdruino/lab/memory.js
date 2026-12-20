import {breadboard} from './breadboard.js?v=avr-60';

const base={memoryLab:true,pins:'D2 → D · D3 → CLK · D4 → /CLR'};
const feedback={...base,feedback:true,pins:'/Q → D · D3 → CLK · D4 → /CLR'};
export const memoryParts=[
  {...base,direct:true,pins:'D5 → /PRE · D4 → /CLR · D i CLK a GND',name:'Encén, recorda i esborra',
    goal:'El 74HC74 pot desar un bit. Amb el rellotge aturat, posa /PRE a LOW per encendre el verd. Allibera /PRE i observa com el verd continua encès. Esborra el bit amb /CLR.',
    extra:'La barra indica que l’entrada s’activa amb LOW. Què indiquen el verd Q i el vermell /Q quan deixes els dos controls a HIGH?'},
  {...base,capture:true,name:'El moment de desar',
    goal:'Prepara un 1 a D. Fes pujar CLK per desar-lo a Q. Canvia D a 0 mentre CLK és alt. Observa Q quan CLK baixa i quan torna a pujar. Una pujada de 0 a 1 s’anomena flanc ascendent.',
    extra:'Si D canvia sense cap pujada de CLK, quin valor conserva el biestable?'},
  {...base,buttons:[7,8],manual:true,pins:base.pins+' · D7 dada · D8 rellotge',name:'Escriu un bit a mà',
    goal:'D7 governa la dada i D8 el rellotge. Toca cada polsador per prémer-lo o deixar-lo anar. Segueix el panell per desar primer un 1 i després un 0.',
    extra:'Prova de canviar D7 diverses vegades sense tocar D8. Què fa el LED verd?'},
  {...base,chain:true,name:'Dos bits en cadena',
    goal:'Ara el vermell indica Q2. El primer biestable envia Q1 a l’entrada del segon. Comparteixen el rellotge. Envia un 1 i després dos zeros. Segueix el bit del verd al vermell.',
    extra:'A la primera pujada, per què el segon biestable encara desa un 0?'},
  {...feedback,buttons:[7],pins:feedback.pins+' · D7 polsador',name:'Un botó que commuta',
    goal:'El cable de /Q a D prepara el valor contrari al que hi ha desat. Fes servir el botó de D7 per generar el rellotge. Prem i deixa anar dues vegades. Observa quan canvia Q.',
    extra:'Quantes pujades de CLK fan falta per tornar a l’estat inicial?'}
];
export const memoryFinals=[
  {group:42,sensor:{...base,alarm:true,buttons:[7,8],pins:'D a 5 V · D3 CLK · D4 /CLR · D7 avís · D8 reinici'},
    name:'Avís memoritzat',goal:'Fes que el LED verd recordi un avís fins que algú el rearmi.',
    instructions:['Comença amb Q a 0. D està a 5 V. Fes que CLK estigui a HIGH només mentre es prem D7.',
      'Quan deixis anar D7, el verd s’ha de mantenir encès. Fes servir el biestable per conservar l’avís.',
      'Mentre es prem D8, activa /CLR. Després de deixar-lo anar, comprova que pots registrar un altre avís. Els dos botons van a GND.']},
  {group:42,sensor:{...feedback,divider:true},name:'Divisor per dos',
    goal:'Genera un rellotge d’1 Hz perquè la sortida Q completi un cicle cada dos segons.',
    instructions:['Comença amb CLK i Q a 0. Inicialitza el biestable amb /CLR i deixa’l lliure durant la prova.',
      'Genera a D3 un rellotge amb el mateix temps a HIGH que a LOW. La sortida /Q ja està connectada a D.',
      'Observa almenys quatre períodes sencers de CLK. El verd ha de canviar a cada pujada i mantenir-se a cada baixada.']}
];

export function memoryCode(task,explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  const write=(pin,level,note)=>add('  digitalWrite('+pin+', '+level+');',note);
  const wait=()=>add('  delay(700);','Observem els LED');
  add('void setup() {','Preparem les connexions');
  if(task.direct){
    add('  digitalWrite(5, HIGH);','Preparem /PRE inactiu');
    add('  pinMode(5, OUTPUT);','D5 governa /PRE');
  }
  add('  pinMode(4, OUTPUT);','D4 governa /CLR');
  write(4,'LOW','Esborrem la memòria');
  if(!task.direct){
    if(!task.feedback)add('  pinMode(2, OUTPUT);','D2 envia la dada');
    add('  pinMode(3, OUTPUT);','D3 envia el rellotge');
    write(3,'LOW','Comencem amb el rellotge a zero');
  }
  for(const n of task.buttons||[])add('  pinMode('+n+', INPUT_PULLUP);','El botó de D'+n+' premut dona LOW');
  add('  delay(100);','Mantenim el reinici un instant');
  write(4,'HIGH','Alliberem la memòria');
  add('}','Fi de la preparació');
  if(task.chain){
    add('void pols(int dada) {','Fem avançar els dos bits');
    write(2,'dada','Preparem la dada del primer biestable');
    write(3,'HIGH','Tots dos desen la seva entrada');
    wait();
    write(3,'LOW','Preparem la pujada següent');
    add('  delay(300);','Deixem CLK baix');
    add('}','Fi del pols');
  }
  add('void loop() {','Repetim la prova');
  if(task.direct){
    for(const [pin,level,note] of [[5,'LOW','Forcem Q a 1'],[5,'HIGH','Q conserva el valor 1'],
      [4,'LOW','Forcem Q a 0'],[4,'HIGH','Q conserva el valor 0']]){
      write(pin,level,note);
      wait();
    }
  }else if(task.capture){
    for(const [pin,level,note] of [[2,'HIGH','Preparem un 1 sense desar-lo'],[3,'HIGH','La pujada desa un 1'],
      [2,'LOW','Canviem la dada sense tocar CLK'],[3,'LOW','La baixada conserva l’1'],
      [3,'HIGH','La nova pujada desa el 0'],[3,'LOW','Deixem el rellotge a zero']]){
      write(pin,level,note);
      wait();
    }
  }else if(task.chain){
    add('  pols(HIGH);','El verd rep l’1');
    add('  pols(LOW);','L’1 passa al vermell');
    add('  pols(LOW);','Sortim amb dos zeros');
  }else{
    if(task.manual){
      add('  bool dada = !digitalRead(7);','D7 premut equival a un 1');
      write(2,'dada','Preparem el bit');
    }
    add('  bool rellotge = !digitalRead('+(task.manual?8:7)+');','En prémer fem pujar CLK');
    write(3,'rellotge','En deixar anar, CLK baixa');
    add('  delay(30);','Espaiem les lectures del botó');
  }
  add('}','Tornem al principi');
  return lines.join('\n');
}

export function mountMemory(task,board,proto){
  const {mount,wire,pad}=breadboard(board,proto);
  const power='#e54747',ground='#313749',clock='#b47af0',data='#2193da',reset='#dd9125';
  const pins=COMPS['74hc74'].pins;
  const hole=(i,row)=>pad(i>=7,12+(i>=7?13-i:i),row??(i>=7?4:0));
  const pin=(name,row)=>hole(pins.findIndex(p=>p.signal===name),row);
  mount('74hc74',pins.map((_,i)=>hole(i)),270);
  wire('@5V','P0_0',power,[[66,468],[-6,468],[-6,64]]);
  wire('@GND','P3_1',ground);
  wire('P1_0','P3_0',ground,[[24,72],[24,200]]);
  wire('P0_24','P2_24',power,[[293,64],[293,192]]);
  wire(pin('VCC',0),'P0_9',power);
  wire(pin('GND',4),'P3_14',ground);
  wire(pin('/2PRE',0),'P0_13',power);
  wire(pin('/1CLR',4),'@D4',reset,[[130,234]]);
  if(task.direct){
    wire(pin('1D',4),'P3_10',ground);
    wire(pin('1CLK',4),'P3_11',ground);
    wire(pin('/1PRE',4),'@~D5','#e766aa',[[154,216]]);
  }else{
    wire(pin('/1PRE',4),'P2_12',power);
    wire(pin('1CLK',4),'@~D3',clock,[[146,226]]);
    if(task.alarm)wire(pin('1D',4),'P2_10',power);
    else if(task.feedback)wire(pin('/1Q',2),pin('1D',2),data);
    else wire(pin('1D',4),'@D2',data,[[138,241]]);
  }
  if(task.chain){
    wire(pin('/1CLR',2),pin('/2CLR',0),reset,[[118,160],[118,88]]);
    wire(pin('1CLK',3),pin('2CLK',1),clock,[[193,168],[193,96]]);
    wire(pin('1Q',1),pin('2D',2),data,[[201,152],[201,104]]);
  }else{
    wire(pin('/2CLR',0),'P0_10',power);
    wire(pin('2D',0),'P1_11',ground);
    wire(pin('2CLK',0),'P1_12',ground);
  }
  for(const [i,col] of [23,27].entries()){
    const color=i?'#d65768':'#179f77';
    mount('led',[pad(true,col,0),pad(true,col+1,0)],0,{ledColor:i?'red':'green'});
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'1kΩ'});
    wire(pad(true,col+1,2),'P1_'+(i?23:19),ground);
    if(i&&task.chain)wire(pin('2Q',0),pad(false,col,3),color,[[209,88],[209,168]]);
    else wire(pin(i?'/1Q':'1Q',i?4:2),pad(false,col,i?4:2),color);
  }
  for(const [i,n] of (task.buttons||[]).entries()){
    const col=i?6:1;
    mount('button',[col,col+3].flatMap(c=>[pad(true,c,0),pad(true,c,1)]),0);
    wire(pad(true,col,2),'P1_'+(i?5:1),ground);
    wire(pad(true,col+3,4),'@D'+n,i?clock:'#179f77',[[34+8*(col+3),i?215:224]]);
  }
}
