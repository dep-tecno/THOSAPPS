const lessons=[
  ['Hi ha un cotxe?', 'Mou el cotxe amb el regulador. Mostra COTXE fins a 30 cm, LLIURE més enllà i ERROR si no arriba cap eco.', 'També pots escriure els centímetres i prémer Retorn. Compara 30 i 31.'],
  ['La barrera automàtica', 'Comença amb la barrera a 45°. A 30 cm o menys, obre a 135°. Més enllà, tanca a 45°. Si perds l’eco, mantén la posició.', 'Retira el cotxe amb la barrera oberta. Per què una lectura de zero no indica la distància?'],
  ['Dos llindars', 'Obre a 30 cm o menys. Tanca a 50 cm o més. Entre els dos llindars o sense eco, conserva la posició anterior.', 'Prova 40 cm primer quan t’acostes i després quan t’allunyes. Observa el valor del monitor.'],
  ['El semàfor de l’accés', 'Obre a 30 cm o menys i tanca a 50 cm o més. Indica verd si està oberta i vermell si està tancada. Sense eco, encén només el groc.', 'Recupera l’eco a 40 cm. Quin color torna a aparèixer?'],
  ['Comptem arribades', 'Suma un cotxe quan la barrera passa de tancada a oberta. Per tornar a comptar, primer cal allunyar-lo fins a 50 cm. Mira el total al monitor.', 'Deixa el cotxe a prop i retira l’eco. El recompte ha de mantenir-se.'],
  ['Només dues places', 'Comença amb dues places lliures i descompta’n una a cada obertura. Deixa passar el segon cotxe. Quan s’allunyi, impedeix una tercera entrada.', 'Quan el monitor indiqui zero, comprova que la barrera només es tanca quan el cotxe s’ha allunyat.']
];
function config(n){
  const servo=n>0,led=n>=3;
  return {parking:true,sonar:true,serial:true,n,servo,led,pins:['HC-SR04 · TRIG D8, ECHO D9, 5 V i GND',
    servo?'SG90 · S a D10, 5 V externs i GND comú':'',led?'R D2, Y D3, G D4':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const parkingParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
export const parkingFinals=[
  {group:15,sensor:config(6),name:'La zona d’aproximació',goal:'Indica al conductor si encara és lluny, si s’acosta o si pot entrar.',
    instructions:['Comença a 45°. Fins a 20 cm, obre a 135° i encén només el verd.',
      'A més de 20 cm, tanca a 45°. De 21 a 50 cm, encén només el groc. Més enllà, només el vermell.',
      'Sense eco, mantén la barrera i encén només el groc. Mostra els centímetres enters o bé 0 si no hi ha eco, en línies a 9600 bauds.']},
  {group:15,sensor:config(7),name:'Passos complets',goal:'Compta el cotxe només quan s’hagi allunyat després d’obrir la barrera.',
    instructions:['Comença a 45° amb el comptador a zero. Obre a 135° a 20 cm o menys. Tanca a 60 cm o més i suma un pas només quan tanquis.',
      'Entre 21 i 59 cm o sense eco, mantén la posició. Mostra només el verd quan estigui oberta i només el vermell quan estigui tancada. Sense eco, només el groc.',
      'Escriu el total a cada lectura, en línies a 9600 bauds. Completa dos passos.']}
];
export function parkingCode({n,servo,led},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(servo){
    add('#include <Servo.h>','Incorpora la biblioteca Servo');
    add('Servo barrera;','Crea el servo de la barrera');
    add('int angle = 45;','Comença amb la barrera tancada');
  }
  if(n===4)add('int total = 0;','Encara no ha entrat ningú');
  if(n===5)add('int lliures = 2;','Places disponibles al principi');
  add('#define trig 8','Envia l’impuls');
  add('#define eco 9','Rep l’eco');
  if(led){
    add('#define vermell 2','Accés tancat');
    add('#define groc 3','Falta la lectura');
    add('#define verd 4','Accés obert');
  }
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  add('  pinMode(trig, OUTPUT);','Configura la sortida');
  add('  pinMode(eco, INPUT);','Configura l’entrada');
  if(servo){
    add('  barrera.attach(10);','D9 ja rep l’eco, fem servir D10');
    add('  barrera.write(angle);','Tanca la barrera');
  }
  if(led)for(const color of ['vermell','groc','verd'])add('  pinMode('+color+', OUTPUT);','Configura el '+color);
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix la mesura');
  add('  digitalWrite(trig, LOW);','Comença amb TRIG a zero');
  add('  delayMicroseconds(2);','Espera dos microsegons');
  add('  digitalWrite(trig, HIGH);','Inicia l’impuls');
  add('  delayMicroseconds(10);','Mantén-lo deu microsegons');
  add('  digitalWrite(trig, LOW);','Acaba l’impuls');
  add('  unsigned long temps = pulseInLong(eco, HIGH, 30000);','Espera l’eco fins a 30 ms');
  add('  int cm = (temps + 29) / 58;','Arrodoneix la distància a centímetres');
  if(!n){
    add('  if (temps == 0) {','Si no arriba cap eco');
    add('    Serial.println("ERROR");','Indica que falta la mesura');
    add('  } else if (cm <= 30) {','Si hi ha un cotxe a prop');
    add('    Serial.println("COTXE");','Anuncia l’arribada');
    add('  } else {','Si el cotxe és lluny');
    add('    Serial.println("LLIURE");','Indica que el pas és lliure');
    add('  }','Fi de la decisió');
  }else{
    add('  bool valid = temps > 0;','Sense eco, conserva l’angle');
    if(n===4||n===5){
      add('  if (valid && cm <= 30 && angle == 45'+(n===5?' && lliures > 0':'')+') {',n===5?'Obre només si hi ha lloc':'Compta només una nova entrada');
      add('    angle = 135;','Obre la barrera');
      if(n===4)add('    total++;','Suma una arribada');
      else add('    lliures--;','Descompta una plaça');
      add('  }','Fi de la comprovació');
    }else add('  if (valid && cm <= 30) angle = 135;','Obre quan el cotxe és a prop');
    add('  if (valid && cm '+(n===1?'> 30':'>= 50')+') angle = 45;','Tanca quan el cotxe s’allunya');
    add('  barrera.write(angle);','Envia la posició al servo');
    if(led){
      add('  digitalWrite(vermell, valid && angle == 45);','Tancada amb una lectura vàlida');
      add('  digitalWrite(groc, !valid);','Falta l’eco');
      add('  digitalWrite(verd, valid && angle == 135);','Oberta amb una lectura vàlida');
    }
    const value=n===4?'total':n===5?'lliures':'angle';
    add('  Serial.println('+value+');',n===4?'Mostra les arribades':n===5?'Mostra les places lliures':'Mostra l’angle en graus');
  }
  add('  delay(150);','Espera abans de tornar a mesurar');
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

// Explicit expected states keep the two visits to an intermediate distance distinct.
// Each row holds distance, servo command, serial line and optional traffic light mask.
const tests=[
  [[80,null,'LLIURE'],[30,null,'COTXE'],[31,null,'LLIURE'],[null,null,'ERROR'],[15,null,'COTXE']],
  [[80,45],[30,135],[null,135],[31,45],[null,45],[20,135]],
  [[80,45],[40,45],[30,135],[40,135],[49,135],[50,45],[40,45]],
  [[80,45],[30,135],[null,135],[40,135],[50,45],[null,45],[40,45]],
  [[80,45,0],[30,135,1],[15,135,1],[null,135,1],[30,135,1],[50,45,1],[20,135,2],[80,45,2]],
  [[80,45,2],[30,135,1],[40,135,1],[50,45,1],[20,135,0],[null,135,0],[50,45,0],[20,45,0]],
  [[80,45,80,4],[50,45,50,8],[21,45,21,8],[20,135,20,16],[null,135,0,8],[51,45,51,4],[null,45,0,8]],
  [[80,45,0],[20,135,0],[null,135,0],[59,135,0],[60,45,1],[80,45,1],[21,45,1],[15,135,1],[60,45,2]]
];
export function checkParking({n,led}){
  let step=0,line='',last=-1,matched=0,start=null;
  return ({connected,active,baud,reading,servo,mask,cycles,tx})=>{
    if(!connected)return 'Revisa les connexions del muntatge.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    const [cm,angle,value=angle,light=cm===null?8:angle===135?16:4]=tests[n][step];
    if(!reading||cycles-reading.at>16000000)return 'Comprova TRIG i ECHO.';
    if(reading.cm!==cm){
      start=null;matched=0;line='';
      return cm===null?'Retira el cotxe.':'Situa el cotxe a '+cm+' cm.';
    }
    start??=cycles;
    if(last!==reading.at){last=reading.at;line=''}
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-32);continue}
      matched=line.trim()===String(value)?matched+1:0;
      line='';
    }
    if(cycles-start<5600000)return 'Comprovant…';
    if(matched<2)return [4,5,7].includes(n)?'Revisa el recompte. Si cal, reinicia.':'Revisa el que escrius al monitor sèrie.';
    if(angle!==null&&(servo?.target==null||Math.abs(servo.target-angle)>2||Math.abs(servo.angle-angle)>2))
      return 'Comprova l’angle de la barrera a D10.';
    if(led&&(mask&28)!==light)return 'Comprova el color del semàfor.';
    if(++step===tests[n].length)return true;
    start=null;matched=0;line='';
    return 'Correcte';
  };
}
