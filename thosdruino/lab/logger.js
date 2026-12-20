const base={gpioLab:true,logger:true,serial:true,pins:'DHT11 · 3,3 V · DATA GPIO4 · GND · 9600 bauds'};
export const loggerParts=[
  {...base,mode:'time',name:'Una mostra cada dos segons',
    goal:'Escriu al monitor els segons des de l’arrencada i la temperatura en °C, separats per un espai. La primera línia serà 2 22. Observa com canvia el sensor a cada lectura.',
    extra:'millis() compta mil·lisegons. Per què dividim per 1000? Aquest temps indica quan hem mesurat, sense saber l’hora del dia.'},
  {...base,mode:'range',name:'El mínim i el màxim',
    goal:'Afegeix el mínim i el màxim des que has arrencat. A la primera lectura tots tres valors coincideixen. Quan la temperatura torna a baixar, què passa amb el màxim?',
    extra:'El DHT11 mesura de 0 a 50 °C. Començar amb límits fora d’aquest interval fa que la primera lectura fixi els dos extrems.'},
  {...base,mode:'history',name:'Les tres últimes lectures',
    goal:'Mostra els segons i les tres temperatures més recents, de la més antiga a la més nova. El −1 indica una casella buida. Mira quina lectura desapareix a la quarta mostra.',
    extra:'Les tres caselles tenen els índexs 0, 1 i 2. Per què cal copiar la segona a la primera abans de moure la tercera?'},
  {...base,mode:'query',command:'R',name:'Consulta el registre',
    goal:'Mostra els segons i la temperatura cada dos segons. Després de quatre mostres, escriu R al monitor i prem Envia. Han de sortir R i les tres temperatures més recents. Espera la lectura següent.',
    extra:'Prova de consultar dues vegades entre lectures. El programa atén el monitor a cada volta. Les dades viuen a la memòria RAM i es perden quan reinicies.'}
];

export const loggerFinals=[
  {group:48,sensor:{...base,mode:'span'},name:'Amplitud tèrmica',
    goal:'Quant han variat les temperatures des que has iniciat el registre?',
    instructions:['Llegeix el DHT11 del GPIO4 cada dos segons a partir del segon 2. Utilitza el monitor a 9600 bauds.',
      'Escriu cinc enters separats per espais a cada línia. Per ordre, segons des de l’arrencada, temperatura, mínim, màxim i amplitud (màxim menys mínim).',
      'A la primera mostra l’amplitud és zero. Conserva els extrems de tot el registre encara que la temperatura torni a un valor intermedi.']},
  {group:48,sensor:{...base,mode:'average',command:'H'},name:'Historial d’humitat',
    goal:'Consulta les tres últimes humitats i la seva mitjana sense aturar el registre.',
    instructions:['Cada dos segons, des del segon 2, escriu els segons i la humitat del DHT11 del GPIO4 com a enters separats per un espai. Utilitza 9600 bauds.',
      'Després de quatre mostres envia H. Respon de seguida en una línia amb H, les tres últimes humitats de més antiga a més nova i la mitjana entera, sense arrodonir. Separa els camps amb espais.',
      'Per exemple, amb 40, 70 i 54 la resposta serà H 40 70 54 54. Mantén el ritme de les lectures després de la consulta.']}
];

export function loggerCode({mode},explain){
  const lines=[];
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  const history=mode==='history'||mode==='query';
  add('#include <DHT.h>','Biblioteca del sensor');
  add('DHT aire(4, DHT11);','Dades del sensor al GPIO4');
  add('unsigned long anterior = 0;','Instant de la darrera mostra en ms');
  if(mode==='range'){
    add('int minim = 51;','Per sobre de qualsevol lectura');
    add('int maxim = -1;','Per sota de qualsevol lectura');
  }
  if(history)add('int registre[3] = {-1, -1, -1};','Tres caselles buides');
  add('void setup() {','Preparem el registre');
  add('  Serial.begin(9600);','Obrim el monitor sèrie');
  add('  aire.begin();','Activem el DHT11');
  add('}','Fi de la configuració');
  add('void loop() {','Repetim sense pauses');
  add('  unsigned long ara = millis();','Temps des de l’arrencada');
  add('  if (ara - anterior >= 2000) {','Han passat dos segons?');
  add('    anterior = ara;','Guardem l’instant de la mostra');
  add('    float t = aire.readTemperature();','Llegim els graus Celsius');
  add('    if (isnan(t)) return;','Ometem una lectura fallida');
  add('    int valor = int(t);','Prenem la part entera');
  if(mode==='range'){
    add('    if (valor < minim) minim = valor;','Nou mínim?');
    add('    if (valor > maxim) maxim = valor;','Nou màxim?');
  }
  if(history){
    add('    registre[0] = registre[1];','Descartem la més antiga');
    add('    registre[1] = registre[2];','Desplacem la més recent');
    add('    registre[2] = valor;','Afegim la nova lectura');
  }
  add('    Serial.print(ara / 1000);','Escrivim els segons');
  const fields=mode==='range'?['valor','minim','maxim']:mode==='history'?['registre[0]','registre[1]','registre[2]']:['valor'];
  fields.forEach((field,i)=>{
    add('    Serial.print(" ");','Separem els camps');
    add('    Serial.'+(i===fields.length-1?'println':'print')+'('+field+');',
      mode==='history'?['La més antiga','La del mig','La més recent'][i]:['Temperatura actual','Mínim fins ara','Màxim fins ara'][i]);
  });
  add('  }','Fi de la presa de dades');
  if(mode==='query'){
    add("  if (Serial.available() && Serial.read() == 'R') {",'Ens demanen el registre?');
    add('    Serial.print("R");','Identifiquem la resposta');
    add('    for (int i = 0; i < 3; i++) {','Recorrem les tres caselles');
    add('      Serial.print(" ");','Separem els valors');
    add('      Serial.print(registre[i]);','Escrivim una temperatura');
    add('    }','Fi del recorregut');
    add('    Serial.println();','Acabem la línia');
    add('  }','Fi de la consulta');
  }
  add('}','Fi de la volta');
  return lines.join('\n');
}
