import {firstButton,switches} from './buttons.js?v=uno-20261216-12';
import {firstSound} from './music.js?v=uno-20261216-12';

export const firstSerial=firstButton+switches.length;
export const familyOf=i=>i<firstSound?0:i<firstButton?1:i<firstSerial?2:3;
export const serialLessons=[
  {name:'Hola, classe!',goal:'Escriu el programa i prem Simula. L’Uno ha de mostrar «Hola, classe!» en una línia.',
    extra:'Canvia la salutació. Quan torna a aparèixer si prems Reinicia?',
    setup:[['Serial.println("Hola, classe!");','Escriu el missatge i salta de línia']],lines:['Hola, classe!']},
  {name:'Una línia, dues ordres',goal:'Escriu «Valor: 25» en una sola línia. Fes servir print per al text i println per al nombre.',
    extra:'Canvia print per println a la primera ordre. Quantes línies veus?',
    setup:[['Serial.print("Valor: ");','Escriu el text i deixa un espai'],['Serial.println(25);','Escriu el nombre i acaba la línia']],lines:['Valor: 25']},
  {name:'El comptador',goal:'Mostra 1, 2, 3… en línies separades, amb un segon entre nombres.',
    extra:'Fes que compti de dos en dos cada mig segon.',
    global:[['long nombre = 1;','Comença a comptar des d’1']],
    loop:[['Serial.println(nombre);','Mostra el nombre actual'],['nombre++;','Suma una unitat'],['delay(1000);','Espera un segon']],
    lines:['1','2','3'],timed:true},
  {name:'El retorn del teclat',goal:'Amb el final de línia «Cap», envia A i després B per separat. L’Uno ha de repetir cada lletra en una línia.',
    extra:'Envia una paraula. Per què apareix una lletra a cada línia?',
    commands:['A','B'],reply:['A','B'],
    loop:[['if (Serial.available() > 0) {','Comprova si ha arribat algun caràcter'],
      ['  char lletra = Serial.read();','Llegeix un caràcter'],['  Serial.println(lletra);','Retorna la lletra al monitor'],['}','Fi de la condició']]},
  {name:'Un 1 per encendre',goal:'Envia 1 per encendre el vermell i després 0 per apagar-lo. Deixa «Cap» com a final de línia.',
    extra:'Canvia les ordres per les lletres E i A.',
    led:true,commands:['1','0'],
    loop:[['if (Serial.available() > 0) {','Comprova si ha arribat una ordre'],['  char ordre = Serial.read();','Llegeix el caràcter rebut'],
      ["  if (ordre == '1') {",'Compara amb el caràcter 1'],['    digitalWrite(vermell, HIGH);','Encén el LED vermell'],['  }','Fi de la primera condició'],
      ["  if (ordre == '0') {",'Compara amb el caràcter 0'],['    digitalWrite(vermell, LOW);','Apaga el LED vermell'],['  }','Fi de la segona condició'],['}','Fi de la lectura']]},
  {name:'Ordres on i off',goal:'Amb el final de línia LF, envia on i després off. Comprova el LED vermell i les respostes ON i OFF.',
    extra:'Afegeix una resposta per avisar quan l’ordre és desconeguda.',
    led:true,commands:['on','off'],reply:['ON','OFF'],end:'lf',
    loop:[['if (Serial.available() > 0) {','Comprova si hi ha dades'],
      ["  String ordre = Serial.readStringUntil('\\n');",'Llegeix fins al salt de línia LF'],
      ['  ordre.trim();','Treu els espais dels extrems'],['  if (ordre == "on") {','Si reps la paraula on'],
      ['    digitalWrite(vermell, HIGH);','Encén el LED'],['    Serial.println("ON");','Confirma que està encès'],
      ['  } else if (ordre == "off") {','Si reps la paraula off'],['    digitalWrite(vermell, LOW);','Apaga el LED'],
      ['    Serial.println("OFF");','Confirma que està apagat'],['  }','Fi de les condicions'],['}','Fi de la lectura']]}
];

export function serialCode(part,comments){
  const rows=[];
  const add=(code,note)=>rows.push(comments?code+' // '+note:code);
  const body=lines=>lines?.forEach(([code,note])=>add('  '+code,note));
  if(part.led)add('#define vermell 2','LED vermell a D2');
  part.global?.forEach(pair=>add(...pair));
  if(rows.length)rows.push('');
  add('void setup() {','S’executa una vegada');
  add('  Serial.begin(9600);','Inicia la comunicació a 9600 bauds');
  if(part.led)add('  pinMode(vermell, OUTPUT);','Configura D2 com a sortida');
  body(part.setup);
  add('}','Fi de la configuració');
  rows.push('');
  add('void loop() {',part.loop?'Repeteix aquestes ordres':'El bucle queda buit');
  body(part.loop);
  add('}','Fi del bucle');
  return rows.join('\n')+'\n';
}

// Use UART bytes and the AVR clock, independently of the displayed monitor history.
export function checkSerial(part){
  let step=0,line='',input='',pending=false,replied=false,last=0;
  return ({tx=[],rx=[],cycles,mask,baud,active,connected})=>{
    if(!active)return 'Tria Simulador i 9600 bauds. Després prem Reinicia.';
    if(!baud)return 'Esperant Serial.begin(9600)…';
    if(Math.abs(baud-9600)>384)return 'Revisa la velocitat de Serial.begin(9600).';
    if(part.led && !connected)return 'Revisa el LED vermell a D2 i la connexió GND.';
    for(const byte of rx){
      if(!part.commands)break;
      if(part.end && byte!==10){
        input=(input+String.fromCharCode(byte)).slice(-64);
        continue;
      }
      const command=part.end?input.trim():String.fromCharCode(byte);
      input='';
      pending=command===part.commands[step];
      replied=false;
      line='';
    }
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-100);continue}
      const value=line;
      line='';
      if(part.lines){
        const elapsed=(cycles-last)/16000;
        if(value!==part.lines[step] || (step && part.timed && Math.abs(elapsed-1000)>120)){
          step=value===part.lines[0]?1:0;
          last=cycles;
          return part.timed?'Comença per '+part.lines[0]+' i espera un segon entre línies.':'Revisa el text, els espais i el salt de línia.';
        }
        last=cycles;
        if(++step===part.lines.length)return true;
      }else if(pending && value===part.reply?.[step])replied=true;
    }
    if(part.lines)return 'Esperant la línia «'+part.lines[step]+'»…';
    if(pending && (!part.reply || replied) && (!part.led || !!(mask&4)===(step===0))){
      if(++step===part.commands.length)return true;
      pending=false;
    }
    return pending?'Comprova la resposta de l’Uno.':'Envia «'+part.commands[step]+'» al monitor sèrie.';
  };
}
