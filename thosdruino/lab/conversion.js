import {breadboard} from './breadboard.js?v=avr-60';

const input={conversionLab:true,useADC:true,pins:'CH0 · D10 CS · D11 DIN · D12 DOUT · D13 CLK'};
const output={conversionLab:true,useDAC:true,pins:'D9 CS · D11 DIN · D13 CLK · VOUT → A0'};
const both={...input,...output,pins:'D10 A/D · D9 D/A · D11–D13 SPI · VOUT → A0'};
export const conversionParts=[
  {...input,name:'El potenciòmetre en 10 bits',
    goal:'El convertidor A/D MCP3008 tradueix la tensió de CH0 a un nombre de 0 a 1023. Llegeix-lo per SPI i envia’l pel port sèrie. Prova les cinc posicions marcades.',
    extra:'Quants valors diferents caben en 10 bits, si també comptes el zero?'},
  {...input,millivolts:true,name:'Dels bits als mil·livolts',
    goal:'Estima la tensió en mil·livolts. Assigna 0 mV al codi 0 i 5000 mV al 1023. Imprimeix només el nombre enter i prova les cinc posicions.',
    extra:'Per què la lectura a mig recorregut no dona exactament 2500 mV?'},
  {...output,fixed:true,name:'Mitja tensió',
    goal:'El convertidor D/A MCP4921 transforma un codi de 12 bits en tensió. Envia 2048 per obtenir 2,50 V. Llegeix la sortida amb A0 i imprimeix la lectura de 10 bits.',
    extra:'Per què A0 retorna 512 si has enviat 2048?'},
  {...output,steps:[1024,3072],name:'Dues tensions',
    goal:'Alterna 1,25 V i 3,75 V cada segon. Després de cada canvi, llegeix A0 i imprimeix el valor. Observa una volta completa.',
    extra:'Quina part de la tensió de referència representa cada codi?'},
  {...both,name:'Del potenciòmetre a la sortida',
    goal:'Comparteix el bus SPI entre els dos xips. Llegeix CH0, amplia el rang de 0–1023 a 0–4095 i envia el resultat al D/A. Imprimeix el retorn d’A0 i prova les cinc posicions.',
    extra:'El codi 4095 produeix 5 × 4095 / 4096 volts. Per què queda just per sota de 5 V?'}
];
export const conversionFinals=[
  {group:41,sensor:{...output,steps:[0,1024,2048,3072]},name:'Escala de quatre tensions',
    goal:'Construeix una escala que es repeteixi amb el convertidor D/A.',
    instructions:['Comença a 0 V i continua amb 1,25 V, 2,50 V i 3,75 V. Fes servir el guany ×1.',
      'Després de cada canvi llegeix A0 i envia la lectura de 10 bits amb Serial.println a 9600 bauds.',
      'Mantén cada tensió un segon. Torna directament a zero i repeteix el cicle.']},
  {group:41,sensor:{...both,invert:true},name:'Regulador invertit',
    goal:'Fes que la tensió de sortida baixi quan augmenta la d’entrada.',
    instructions:['Llegeix CH0 de l’MCP3008 per SPI. Amb el potenciòmetre al mínim, envia el codi 4095 a l’MCP4921. Al màxim, envia 0.',
      'Fes una conversió lineal amb guany ×1 al D/A. Llegeix A0 i envia el valor de 10 bits amb Serial.println a 9600 bauds.',
      'Actualitza la sortida contínuament i comprova les cinc posicions del potenciòmetre.']}
];

export function conversionCode({useADC,useDAC,fixed,millivolts,steps},explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  add('#include <SPI.h>','Comuniquem l’Uno amb els convertidors');
  add('void setup() {','Preparem els ports');
  for(const [pin,chip] of [[10,'A/D'],[9,'D/A']]){
    if(pin===10?!useADC:!useDAC)continue;
    add('  pinMode('+pin+', OUTPUT);','Seleccionem el xip '+chip+' amb D'+pin);
    add('  digitalWrite('+pin+', HIGH);','El deixem inactiu');
  }
  add('  Serial.begin(9600);','Enviem les lectures a 9600 bauds');
  add('  SPI.begin();','Activem el bus SPI');
  add('  SPI.beginTransaction(','Fixem els paràmetres compartits');
  add('    SPISettings(1000000, MSBFIRST, SPI_MODE0));','1 MHz, primer el bit de més pes, mode 0');
  add('}','Fi de la configuració');
  if(steps)add('void escriu(int codi) {','Funció que fixa i comprova la tensió');
  else add('void loop() {','Repetim la conversió');
  if(useADC){
    add('  digitalWrite(10, LOW);','Activem l’MCP3008');
    add('  SPI.transfer(1);','Enviem el bit d’inici');
    add('  int alt = SPI.transfer(0x80) & 3;','Triem CH0 i conservem els 2 bits alts');
    add('  int baix = SPI.transfer(0);','Rebem els 8 bits baixos');
    add('  digitalWrite(10, HIGH);','Alliberem el bus');
    add('  int valor = (alt << 8) | baix;','Unim els 10 bits');
    if(millivolts)add('  long mv = valor * 5000L / 1023;','Calculem en 32 bits per evitar desbordaments');
    if(!useDAC)add('  Serial.println('+(millivolts?'mv':'valor')+');',millivolts?'Mostrem els mil·livolts':'Mostrem un valor de 0 a 1023');
  }
  if(useDAC){
    if(fixed)add('  int codi = 2048;','La meitat de 4096 nivells');
    if(useADC)add('  int codi = map(valor, 0, 1023, 0, 4095);','Passem de 10 a 12 bits');
    add('  digitalWrite(9, LOW);','Activem l’MCP4921');
    add('  SPI.transfer16(0x3000 | codi);','Sortida activa, guany ×1 i 12 bits de dades');
    add('  digitalWrite(9, HIGH);','Actualitzem la tensió de sortida');
    add('  Serial.println(analogRead(A0));','Mesurem la sortida amb l’Uno');
  }
  if(steps){
    add('}','Fi de la funció');
    add('void loop() {','Alternem dues tensions');
    add('  escriu(1024);','Generem 1,25 V');
    add('  delay(1000);','Esperem un segon');
    add('  escriu(3072);','Generem 3,75 V');
    add('  delay(1000);','Esperem un segon');
  }else add('  delay(100);','Actualitzem cada dècima de segon');
  add('}','Tornem al principi');
  return lines.join('\n');
}

export function mountConversion({useADC,useDAC},board,proto){
  const {mount,wire,pad}=breadboard(board,proto);
  const power='#e54747',ground='#313749',clock='#b47af0',data='#2193da',signal='#059e7b';
  function chip(type,col){
    const pins=COMPS[type].pins,half=pins.length/2;
    const hole=(i,row)=>pad(i>=half,col+(i>=half?pins.length-1-i:i),row??(i>=half?4:0));
    mount(type,pins.map((_,i)=>hole(i)),270);
    return (name,row)=>hole(pins.findIndex(p=>p.signal===name),row);
  }
  wire('@5V','P0_0',power,[[66,468],[-6,468],[-6,64]]);
  wire('@GND','P3_1',ground);
  wire('P1_0','P3_0',ground,[[24,72],[24,200]]);
  let adc;
  if(useADC){
    mount('pot',['U1_0','U2_0','U3_0'],0,{value:'10kΩ'});
    wire('U1_3','P1_1',ground,[[31,112],[31,79]]);
    wire('U3_2','P0_3',power,[[71,104],[71,80]]);
    wire('U2_4','L7_2',signal,[[50,160]]);
    adc=chip('mcp3008',7);
    wire(adc('VDD',0),'P0_5',power);
    wire(adc('VREF',0),'P0_6',power);
    wire(adc('AGND',0),'P1_7',ground);
    wire(adc('DGND',0),'P1_11',ground);
    wire('@D13',adc('CLK',2),clock,[[64,214],[80,214],[80,104]]);
    wire('@D12',adc('DOUT',1),'#d88724',[[78,220],[73,220],[73,96]]);
    wire('@~D11',adc('DIN',3),data,[[92,226],[165,226],[165,112]]);
    wire('@~D10',adc('/CS',0),'#da5799',[[106,233],[172,233],[172,88]]);
  }
  if(useDAC){
    const dac=chip('mcp4921',20);
    wire(dac('VDD',3),'P0_15',power,[[185,168],[185,64]]);
    wire(dac('VSS',0),'P1_17',ground);
    wire(dac('VREF',0),'P0_18',power);
    wire(dac('/LDAC',0),'P1_19',ground);
    wire(dac('VOUT',2),'@A0',signal,[[304,104],[304,478],[166,478]]);
    wire('@~D9',dac('/CS',4),'#d5a327',[[120,239],[202,239]]);
    wire(adc?adc('CLK',0):'@D13',dac('CLK',2),clock,adc?[[179,88],[179,181],[210,181]]:[[64,217],[210,217]]);
    wire(adc?adc('DIN',1):'@~D11',dac('DIN',4),data,adc?[[239,96],[239,176]]:[[92,231],[218,231]]);
  }
}
