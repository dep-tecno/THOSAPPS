const base={gpioLab:true,vehicle:true,pair:true,serial:true,
  pins:'B · ENA i ENB 18 · TRIG 4 · ECHO 19 amb divisor'};
export const vehicleParts=[
  {...base,mode:'orders',name:'Del teclat al vehicle',
    goal:'Escriu els dos programes. Al monitor d’A, envia F per avançar i després P per parar. A repeteix l’ordre cada 200 ms. B retorna la lletra rebuda. De moment els motors queden aturats.',
    extra:'Observa que el monitor ja mostra P abans de tocar el teclat. Per què convé començar amb aquesta ordre?'},
  {...base,mode:'drive',name:'Les dues rodes',
    goal:'Envia F i observa els dos motors. B activa els dos canals del L298N amb el GPIO18. Envia P i comprova que es desactiven. A mostra la resposta de B. Fes les proves amb les rodes aixecades.',
    extra:'Els pins de sentit estan fixats al muntatge. Podríem fer girar una sola roda amb aquest cablejat?'},
  {...base,mode:'range',name:'A quina distància?',
    goal:'Deixa els motors aturats. Per cada ordre rebuda, B mesura amb l’HC-SR04 i envia un byte amb els centímetres. A mostra el número. Passa de 80 a 35 cm i retira l’obstacle. Sense eco, B envia 0.',
    extra:'Un byte admet valors de 0 a 255. Per què limitem la lectura abans d’enviar-la?'},
  {...base,mode:'control',name:'Conducció amb telemetria',
    goal:'Envia F per activar els motors. Acosta l’obstacle a 25 cm i llegeix la distància al monitor. Envia P per parar. En aquesta part el conductor decideix quan parar. Prova-ho només al simulador o amb les rodes aixecades.',
    extra:'Què passaria si es perdés l’enllaç amb l’última ordre F? Al segon repte ho posaràs a prova.'}
];

const commands='Configura ESP-NOW al canal 1 amb les MAC del panell. A llegeix F o P al monitor a 9600 bauds. Comença en P i envia l’última ordre cada 200 ms.';
const feedback='Per cada ordre, B mesura la distància amb TRIG al GPIO4 i ECHO al GPIO19. Envia els centímetres en un byte, limitats a 255. Sense eco envia 0. A mostra un número per línia.';
const stop='B activa el GPIO18 només amb F i una mesura superior a 20 cm. Amb P, a 20 cm o menys o sense eco, desactiva els dos motors.';
export const vehicleFinals=[
  {group:57,sensor:{...base,mode:'obstacle'},name:'Aturada davant d’un obstacle',
    goal:'Fes que el vehicle comprovi la distància abans d’activar les rodes.',
    instructions:[commands,feedback,stop,'Envia F. Prova 21 cm, 20 cm i sense eco. Torna a 40 cm amb F encara activa i comprova que les rodes tornen a girar. Acaba enviant P.']},
  {group:57,sensor:{...base,mode:'timeout'},name:'Si es perd el comandament',
    goal:'Conserva la protecció davant d’obstacles i afegeix una aturada per pèrdua de comunicació.',
    instructions:[commands,feedback,stop,'Si B passa 600 ms sense cap ordre nova, ha de desactivar els motors encara que l’última ordre fos F. Comprova el temps també quan la ràdio no rep res.',
      'Envia F. Prova 20 cm, sense eco i 40 cm. Talla l’enllaç mentre avança. Quan s’aturi, envia P abans de restablir-lo. Amb la connexió recuperada, envia F i després P.']}
];

export function vehicleCode({mode},side,explain){
  const a=side==='A',drive=mode==='drive'||mode==='control',range=mode==='range'||mode==='control';
  const lines=[],add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <WiFi.h>','Ràdio de l’ESP32');
  add('#include <ESP32_NOW_Serial.h>','Enllaç ESP-NOW');
  add('const uint8_t desti[] = {2,0,0,0,0,'+(a?2:1)+'};','MAC de la placa '+(a?'B':'A'));
  add('ESP_NOW_Serial_Class radio(desti, 1, WIFI_IF_STA);','Canal 1');
  if(a){
    add("char ordre = 'P';",'Comencem aturats');
    add('unsigned long enviat = 0;','Moment de l’última ordre');
  }
  add('void setup() {','Preparem la placa '+side);
  if(a)add('  Serial.begin(9600);','Obrim el monitor');
  else{
    add('  pinMode(18, OUTPUT);','ENA i ENB del controlador');
    add('  digitalWrite(18, LOW);','Motors desactivats');
    if(range){
      add('  pinMode(4, OUTPUT);','Impuls de TRIG');
      add('  pinMode(19, INPUT);','ECHO amb divisor');
    }
  }
  add('  WiFi.mode(WIFI_STA);','Mode estació');
  add('  while (!WiFi.STA.started()) delay(10);','Esperem la ràdio');
  add('  WiFi.setChannel(1);','Mateix canal a les dues plaques');
  add('  radio.begin(9600);','Iniciem ESP-NOW');
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les instruccions');
  if(a){
    add('  if (Serial.available()) {','Hi ha una tecla nova?');
    add('    char c = Serial.read();','Llegim un caràcter');
    add("    if (c == 'F' || c == 'P') ordre = c;",'Només acceptem F o P');
    add('  }','Fi de la lectura');
    add('  if (millis() - enviat >= 200) {','Han passat 200 ms?');
    add('    radio.write(ordre);','Repetim l’ordre vigent');
    add('    enviat = millis();','Anotem l’instant');
    add('  }','Fi de l’enviament');
    add('  if (radio.available()) {','Ha respost el vehicle?');
    if(range)add('    Serial.println(radio.read());','Mostrem els centímetres');
    else add('    Serial.println(char(radio.read()));','Mostrem la lletra');
    add('  }','Fi de la recepció');
  }else{
    add('  if (radio.available()) {','Ha arribat una ordre?');
    add('    char ordre = radio.read();','Llegim la lletra');
    if(range){
      add('    digitalWrite(4, LOW);','Preparem l’impuls');
      add('    delayMicroseconds(2);','Esperem dos microsegons');
      add('    digitalWrite(4, HIGH);','Iniciem l’impuls');
      add('    delayMicroseconds(10);','Mantenim TRIG alt');
      add('    digitalWrite(4, LOW);','Acabem l’impuls');
      add('    unsigned long us = pulseInLong(19, HIGH, 30000);','Esperem fins a 30 ms');
      add('    int cm = (us + 29) / 58;','Arrodonim a centímetres');
      add('    if (cm > 255) cm = 255;','Límit d’un byte');
    }
    if(drive)add("    digitalWrite(18, ordre == 'F');",'Activem o aturem les rodes');
    if(range)add('    radio.write(byte(cm));','Retornem la distància');
    else add('    radio.write(ordre);','Confirmem la lletra');
    add('  }','Fi de la recepció');
  }
  add('}','Fi de la volta');
  return lines.join('\n');
}
