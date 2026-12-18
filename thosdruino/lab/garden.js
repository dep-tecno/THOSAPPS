const lessons=[
  ['La sonda de terra','Compara la lectura d’A0 amb la terra seca i humida. Com més aigua hi ha en aquest model, més baixa és la lectura.','Anota les lectures reals de la teva sonda amb terra seca i humida.'],
  ['Calibrem la sonda','Converteix les lectures en una escala relativa. En el simulador, 900 és terra seca i 300 és terra molt humida.','Substitueix 900 i 300 pels valors mesurats a classe.'],
  ['La planta té set','Encén el LED vermell quan la lectura del sòl superi 600. Mostra la lectura al monitor.','Canvia el llindar i comprova quan s’encén el llum.'],
  ['Gotes de pluja','Llegeix la placa de pluja a A1. Compara el valor quan està seca i quan té gotes d’aigua.','Compara la lectura de la placa seca amb la del terra sec.'],
  ['Dos sensors alhora','Mostra les lectures del sòl i la pluja a la mateixa línia, separades per una coma. Canvia un sol control cada vegada.','Afegeix el nom de cada sensor abans del valor.'],
  ['Cal regar?','Encén el verd per recomanar regar només si el terra està sec i la placa no detecta pluja.','Ajusta els dos llindars a partir de les lectures reals.']
];
function config(n){
  const soil=n!==3,rain=n>=3,red=n===2||n>=6,green=n===5||n===7;
  return {garden:true,n,soil,rain,red,green,led:red||green,pins:[
    'VCC a 5 V · GND',soil?'YL-69 AO a A0':'',rain?'Pluja AO a A1':'','DO lliure',
    red?'R a D2':'',green?'G a D4':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const garden=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const limits='Terra sec si A0 supera 600. Pluja si A1 baixa de 550. Utilitza 9600 bauds i un missatge per línia.';
export const gardenFinals=[
  {group:8,sensor:config(6),name:'Protegim el planter',goal:'Detecta quan la terra ja és humida i continua plovent.',
    instructions:[limits,'Encén el vermell només quan el terra no sigui sec i plogui.','Mostra ALERTA si el llum està encès i BE en qualsevol altre cas.']},
  {group:8,sensor:config(7),name:'Semàfor de reg',goal:'Dona prioritat a la pluja abans de decidir si cal regar.',
    instructions:[limits,'Si plou, encén només el vermell i escriu PLUJA.','Si no plou i el terra està sec, encén només el verd i escriu REGA. En la resta de casos, apaga els dos llums i escriu ESPERA.']}
];
export function gardenCode({n,soil,rain,red,green},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(soil)add('#define sonda A0','Sortida analògica de la sonda');
  if(rain)add('#define placa A1','Sortida analògica de la placa de pluja');
  if(red)add('#define vermell 2','Avís de terra seca');
  if(green)add('#define verd 4','Recomanació de reg');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre la comunicació sèrie');
  if(red||green)add('  pinMode('+(red?'vermell':'verd')+', OUTPUT);','Configura el LED');
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les mesures');
  if(soil)add('  int terra = analogRead(sonda);','Llegeix A0');
  if(rain)add('  int gotes = analogRead(placa);','Llegeix A1');
  if(n===1){
    add('  int humitat = map(terra, 900, 300, 0, 100);','Transforma la lectura en un percentatge relatiu');
    add('  humitat = constrain(humitat, 0, 100);','Limita el resultat entre 0 i 100');
    add('  Serial.println(humitat);','Mostra el percentatge');
  }else if(n===4){
    add('  Serial.print(terra);','Mostra el sòl');
    add('  Serial.print(",");','Separa els valors');
    add('  Serial.println(gotes);','Mostra la pluja i salta de línia');
  }else if(n===5){
    add('  bool sec = terra > 600;','La terra necessita aigua?');
    add('  bool plou = gotes < 550;','Hi ha aigua sobre la placa?');
    add('  if (sec && !plou) {','Si està sec i no plou');
    add('    digitalWrite(verd, HIGH);','Encén el verd');
    add('    Serial.println("REGA");','Recomana regar');
    add('  } else {','En la resta de casos');
    add('    digitalWrite(verd, LOW);','Apaga el verd');
    add('    Serial.println("ESPERA");','Recomana esperar');
    add('  }','Fi de la decisió');
  }else{
    add('  Serial.println('+(soil?'terra':'gotes')+');','Mostra la lectura');
    if(red)add('  digitalWrite(vermell, terra > 600);','Encén el vermell si està sec');
  }
  add('  delay(300);','Espera abans de tornar a llegir');
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}
export const gardenValues=(soil,rain)=>[900-6*soil,950-8*rain];
export function checkGarden({n,red,green}){
  const pair=[[0,0],[100,0],[100,100],[0,100],[50,50],[0,50],[0,0]];
  const steps=n===3?[[0,0],[0,50],[0,100]]:n<3?[[0,0],[50,0],[100,0],[0,0]]:pair;
  let index=0,previous='',line='',matched=false;
  return ({garden,tx,mask,baud,active,connected})=>{
    if(!connected)return 'Revisa VCC, GND, AO i les sortides.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el simulador a 9600 bauds.';
    const [soil,rain]=steps[index];
    const key=garden.join(',');
    if(previous!==key){previous=key;line='';matched=false}
    if(garden[0]!==soil)return 'Posa la humitat del sòl al '+soil+' %.';
    if(garden[1]!==rain)return 'Posa la placa de pluja al '+rain+' %.';
    const [a,b]=gardenValues(soil,rain);
    const dry=a>600,wet=b<550,water=dry&&!wet,alert=!dry&&wet;
    const expected=String([a,soil,a,b,a+','+b,water?'REGA':'ESPERA',alert?'ALERTA':'BE',wet?'PLUJA':water?'REGA':'ESPERA'][n]);
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-64);continue}
      matched=line.trim()===expected;line='';
    }
    if(!matched||red&&!!(mask&4)!==(n===2?dry:n===6?alert:wet)||green&&!!(mask&16)!==water)
      return 'Comprova el monitor i la resposta del muntatge.';
    return ++index===steps.length?true:'Lectura correcta';
  };
}
