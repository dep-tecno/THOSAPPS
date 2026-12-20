import {breadboard} from './breadboard.js?v=avr-60';

const base={comparatorLab:true,pins:'D2 OUT1 · D3 OUT2 · D4 verd · D5 vermell'};
export const comparatorParts=[
  {...base,mode:'dark',name:'Falta llum?',
    goal:'La LDR transforma la llum en un canvi de resistència. Amb la resistència de 10 kΩ forma un divisor. Si la tensió del divisor és inferior a 2,50 V, OUT2 val 1. Copia D3 al vermell i prova els dos nivells de llum.',
    extra:'Una resistència de 10 kΩ uneix cada sortida del LM393 a 5 V. El xip pot portar-la a 0 o deixar que la resistència la porti a 1. Què passa si tapes la LDR?'},
  {...base,mode:'adjust',name:'Un llindar ajustable',
    goal:'El potenciòmetre fixa el llindar entre 0 i 2,50 V. OUT1 val 1 quan la tensió de la LDR supera aquest llindar. Copia D2 al verd. Prova de canviar el límit sense canviar la llum.',
    extra:'Un 60 % de recorregut fixa el llindar a 1,50 V. El percentatge de llum i el del potenciòmetre representen magnituds diferents.'},
  {...base,mode:'pair',name:'Dos comparadors en un xip',
    goal:'Copia OUT1 al verd i OUT2 al vermell. El verd indica que superes el límit ajustable. El vermell indica que encara ets per sota de 2,50 V. Troba la zona on s’encenen tots dos.',
    extra:'Quin dels dos LED s’apaga primer quan augmentes la llum des de la foscor?'},
  {...base,mode:'classify',name:'Tres zones de llum',
    goal:'Interpreta les dues sortides i envia un sol número al monitor sèrie. Envia 0 per sota del límit ajustable, 1 entre els dos límits i 2 per sobre de 2,50 V. En aquesta part els LED queden apagats.',
    extra:'Amb la mateixa llum, mou el llindar inferior. Pots canviar de zona sense tocar la LDR?'},
  {...base,mode:'hold',name:'Un fanal que recorda',
    goal:'Encén el verd amb poca llum i apaga’l quan superis 2,50 V. Entre els dos límits, conserva l’estat anterior. Aplica les proves en ordre. Aquest comportament s’anomena histèresi.',
    extra:'Compara el segon i el quart pas. Amb la mateixa llum, per què el fanal respon de manera diferent?'}
];
export const comparatorFinals=[
  {group:44,sensor:{...base,mode:'alarm'},name:'Alarma de llum',
    goal:'Fes saltar una alarma lluminosa quan se superi el llindar ajustable.',
    instructions:['Llegeix OUT1 a D2. Quan no se superi el llindar, mantén el verd de D4 encès i el vermell de D5 apagat.',
      'Si se supera, apaga el verd i fes parpellejar el vermell. Mantén-lo encès 250 ms i apagat 250 ms.',
      'Torna a comprovar D2 a cada cicle. Prova també de desactivar l’alarma movent només el potenciòmetre.']},
  {group:44,sensor:{...base,mode:'window'},name:'Detector de finestra',
    goal:'Indica si la llum es troba dins de l’interval permès.',
    instructions:['Llegeix OUT1 a D2 i OUT2 a D3. Encén només el verd de D4 quan se superi el llindar ajustable i encara no s’arribi a 2,50 V.',
      'Fora de la finestra, encén només el vermell de D5. Envia −1 si falta llum, 0 dins de la finestra o 1 si sobra llum.',
      'Envia només el número amb Serial.println a 9600 bauds. Repeteix la lectura i prova els canvis de llum i de llindar.']}
];

export function comparatorCode({mode},explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  const first=mode!=='dark',second=mode!=='adjust',serial=mode==='classify';
  if(mode==='hold')add('bool ences = false;','Recordem l’estat entre voltes');
  add('void setup() {','Preparem els pins');
  if(first)add('  pinMode(2, INPUT);','OUT1 compara la llum amb el límit ajustable');
  if(second)add('  pinMode(3, INPUT);','OUT2 compara 2,50 V amb la llum');
  if(serial)add('  Serial.begin(9600);','Obrim el port sèrie');
  else{
    if(first)add('  pinMode(4, OUTPUT);','LED verd');
    if(mode==='dark'||mode==='pair')add('  pinMode(5, OUTPUT);','LED vermell');
  }
  add('}','Fi de la configuració');
  add('void loop() {','Repetim la lectura');
  if(first)add('  bool supera = digitalRead(2);','1 si passem el límit ajustable');
  if(second)add('  bool sota = digitalRead(3);','1 si encara no arribem a 2,50 V');
  if(serial){
    add('  if (!supera) {','No superem el límit inferior');
    add('    Serial.println(0);','Zona baixa');
    add('  } else if (sota) {','Som entre els dos límits');
    add('    Serial.println(1);','Zona intermèdia');
    add('  } else {','Hem arribat al límit superior');
    add('    Serial.println(2);','Zona alta');
    add('  }','Fi de la decisió');
  }else if(mode==='hold'){
    add('  if (!supera) {','Hi ha poca llum');
    add('    ences = true;','Encenem el fanal');
    add('  } else if (!sota) {','Hi ha prou llum per apagar-lo');
    add('    ences = false;','Apaguem el fanal');
    add('  }','Al mig no canviem el valor');
    add('  digitalWrite(4, ences);','Apliquem l’estat desat');
  }else{
    if(first)add('  digitalWrite(4, supera);','El verd segueix OUT1');
    if(second)add('  digitalWrite(5, sota);','El vermell segueix OUT2');
  }
  add('  delay(100);','Esperem una dècima de segon');
  add('}','Tornem al principi');
  return lines.join('\n');
}

export function mountComparator(task,board,proto){
  const {wire,mount,pad}=breadboard(board,proto);
  const power='#e54e47',ground='#313749',light='#098e9b',reference='#ad70d8';
  const resistor=(a,b,rotation=90)=>mount('resistor',[a,b],rotation,{value:'10kΩ'});
  wire('@5V','P0_0',power,[[66,468],[-6,468],[-6,64]]);
  wire('@GND','P3_1',ground);
  wire('P1_0','P3_0',ground,[[24,72],[24,200]]);
  wire('P0_24','P2_24',power,[[289,64],[289,192]]);
  // The LDR uses the same visible leads and 24-unit spacing as LABS II.
  const id=state.compId++;
  state.components.push({id,type:'ldr',x:54,y:-2});
  wire({kind:'comp',id,pin:'1'},'U4_0',power);
  wire({kind:'comp',id,pin:'2'},'U7_0',light);
  wire('U4_2','P0_3',power,[[55,104],[55,64]]);
  resistor('U7_3','L7_1');
  wire('L7_4','P3_5',ground);
  // A 10 kΩ resistor and the full 10 kΩ track make the 2.50 V reference.
  mount('pot',['U10_0','U11_0','U12_0'],0,{value:'10kΩ'});
  wire('U10_2','P1_7',ground);
  resistor('U12_3','L12_1');
  wire('L12_4','P2_10',power);
  mount('lm393',['L16_0','L17_0','L18_0','L19_0','U19_4','U18_4','U17_4','U16_4'],270);
  wire('U16_0','P0_13',power);
  wire('L19_4','P3_16',ground);
  wire('U12_1','U19_0',reference,[[140,79],[186,79]]);
  wire('U11_4','L17_3','#df971c',[[114,128],[146,128],[146,168]]);
  wire('U7_2','U18_1',light,[[96,114],[145,114],[145,96]]);
  wire('U18_2','L18_2',light,[[205,104],[205,160]]);
  // Both outputs require their own pull-up, even when the Uno is an input.
  resistor('L11_2','L16_2',0);
  wire('L11_4','P2_9',power);
  resistor('U17_3','U22_3',0);
  wire('U22_0','P0_18',power);
  wire('L16_4','@D2','#3878c2',[[162,239]]);
  wire('U17_0','@~D3','#8060d6',[[170,86],[213,86],[213,232]]);
  for(const [i,col] of [24,27].entries()){
    mount('led',[pad(true,col,0),pad(true,col+1,0)],0,{ledColor:i?'red':'green'});
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'1kΩ'});
    wire(pad(true,col+1,2),i?'P1_23':'P1_20',ground);
    wire(pad(false,col,4),i?'@~D5':'@D4',i?'#dd6678':'#1aa477',[[34+8*col,224-9*i]]);
  }
}
