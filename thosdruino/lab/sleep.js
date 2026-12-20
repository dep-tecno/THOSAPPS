const base={gpioLab:true,sleep:true,serial:true,pins:'DHT11 · 3,3 V · DATA GPIO4 · GND · 9600 bauds'};
export const sleepParts=[
  {...base,mode:'wake',name:'El despertador de la placa',
    goal:'Programa dos segons de repòs lleuger. Quan la placa es desperti, ha d’escriure DESPERT al monitor. Observa dues voltes. On continua el programa en despertar?',
    extra:'Un segon són 1.000.000 de microsegons. El temporitzador desperta la placa i el programa continua després de la crida a esp_light_sleep_start(). ULL indica un enter gran sense signe. A la part següent farem servir el DHT11.'},
  {...base,mode:'read',name:'Mesura en despertar',
    goal:'Després de cada repòs de dos segons, llegeix la temperatura del DHT11 i escriu els graus enters al monitor. Compara dues lectures diferents.',
    extra:'Durant el repòs el sensor continua alimentat. El simulador canvia la temperatura automàticament. Pots desmarcar Automàtic i moure el cursor mentre la placa dorm.'},
  {...base,mode:'count',name:'Un comptador que recorda',
    goal:'Allarga el repòs a quatre segons. Escriu el número de mostra, un espai i els graus enters. Comprova que el comptador arribi a tres.',
    extra:'El repòs lleuger conserva les variables. Què passaria si inicialitzessis el comptador a zero al principi de loop()? Prova-ho i compara el resultat.'},
  {...base,mode:'compare',name:'Dos ritmes, el mateix repòs',
    goal:'Compara dos blocs de vuit segons de repòs acumulat. Primer dorm dos segons abans de cada lectura. A partir de la quarta mostra, dorm quatre segons. Quantes lectures obtens a cada bloc?',
    extra:'El temps de llegir el sensor i escriure al monitor se suma al repòs. Quin ritme triaries per detectar un canvi breu? El simulador compta mostres i temps, sense estimar el consum de la placa.'}
];
export const sleepFinals=[
  {group:52,sensor:{...base,mode:'maximum'},name:'El rècord d’humitat',
    goal:'Recorda el màxim d’humitat entre despertars, fins i tot quan la humitat torna a baixar.',
    instructions:['Comença amb tres segons de repòs lleuger i repeteix aquest interval abans de cada lectura del DHT11 al GPIO4.',
      'Escriu al monitor a 9600 bauds tres enters separats per espais. Per ordre, número de mostra des de l’1, humitat i màxim des de l’inici.',
      'Comprova almenys quatre mostres. La humitat ha de pujar i baixar. La primera línia amb el sensor automàtic serà 1 50 50.']},
  {group:52,sensor:{...base,mode:'adaptive'},name:'Repòs a mida',
    goal:'Quan fa calor, la placa ha de comprovar la temperatura més sovint.',
    instructions:['Comença amb dos segons de repòs lleuger. Cada cop que et despertis, llegeix els graus enters del DHT11 al GPIO4.',
      'Si la temperatura és de 28 °C o més, dorm dos segons a la volta següent. Per sota de 28 °C, dorm quatre segons.',
      'A 9600 bauds, escriu la temperatura i els segons del pròxim repòs separats per un espai. Fes almenys cinc lectures. Comprova els intervals després de 27 °C, 28 °C i una temperatura superior.']}
];

export function sleepCode({mode},explain){
  const lines=[],sensor=mode!=='wake',count=mode==='count'||mode==='compare';
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <esp_sleep.h>','Repòs de l’ESP32');
  if(sensor){
    add('#include <DHT.h>','Biblioteca del sensor');
    add('DHT aire(4, DHT11);','Dades al GPIO4');
  }
  if(count)add('int numero = 0;','Comptador entre despertars');
  add('void setup() {','Preparem la placa una sola vegada');
  add('  Serial.begin(9600);','Obrim el monitor sèrie');
  if(sensor)add('  aire.begin();','Activem el DHT11');
  add('}','Fi de la configuració');
  add('void loop() {','Comencem una volta');
  add('  Serial.flush();','Acabem d’enviar les dades pendents');
  if(mode==='compare'){
    add('  if (numero % 6 < 4) {','El residu de dividir per 6 és de 0 a 3?');
    add('    esp_sleep_enable_timer_wakeup(2000000ULL);','Dormirem 2 s');
    add('  } else {','Dues mostres restants');
    add('    esp_sleep_enable_timer_wakeup(4000000ULL);','Dormirem 4 s');
    add('  }','Fi de la tria');
  }else{
    add('  esp_sleep_enable_timer_wakeup('+(count?4:2)+'000000ULL);','Temps en microsegons');
  }
  add('  esp_light_sleep_start();','Dormim fins que soni el temporitzador');
  if(sensor){
    add('  float t = aire.readTemperature();','Ja desperts, llegim els graus');
    add('  if (isnan(t)) return;','Ometem una lectura fallida');
    if(count){
      add('  numero++;','Comptem la lectura');
      add('  Serial.print(numero);','Número de mostra');
      add('  Serial.print(" ");','Separem els dos camps');
    }
    add('  Serial.println(int(t));','Temperatura en graus enters');
  }else add('  Serial.println("DESPERT");','Avisem després del repòs');
  add('}','Tornem a començar');
  return lines.join('\n');
}
