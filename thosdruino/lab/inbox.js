const base={gpioLab:true,inbox:true,pair:true,serial:true,pins:'B · PIR → GPIO19 · LED → GPIO18 · 330 Ω   |   A · 9600 bauds'};
export const inboxParts=[
  {...base,mode:'pulse',name:'Algú ha passat!',
    goal:'Escriu els dos programes. Prem Simula moviment. El PIR de B manté la sortida alta tres segons i el LED la segueix. B envia la lletra M només quan comença el moviment. A ha d’escriure MOVIMENT una sola vegada.',
    extra:'Compara el valor actual amb l’anterior. Quantes vegades passaria el programa per loop() mentre el senyal es manté alt?'},
  {...base,mode:'number',name:'Un número per avís',
    goal:'Simula dos moviments separats. Quan el PIR passi de baix a alt, B incrementa el número i l’envia com un byte. A escriu AVIS 1 i després AVIS 2. Espera que el PIR torni al repòs entre les dues proves.',
    extra:'El número 1 i el caràcter 1 no són el mateix byte. Què apareix al monitor si llegeixes el byte com un enter?'},
  {...base,mode:'confirm',name:'Rebut i confirmat',
    goal:'Ara el LED de B indica que espera resposta. A escriu el número de l’avís i el retorna a B després de mig segon. Simula moviment. El LED s’ha d’apagar quan B rep el mateix número, encara que el PIR continuï actiu.',
    extra:'La pausa de mig segon permet veure el recorregut de la confirmació. Qui pot saber si ha arribat a B?'},
  {...base,mode:'retry',name:'Una confirmació perduda',
    goal:'Prem Perd la confirmació i després Simula moviment. La primera resposta d’A es perd. B ha de repetir el mateix número al cap d’un segon. Observa dues línies AVIS 1 al monitor tot i que només ha passat una persona.',
    extra:'B guarda un únic avís pendent. A encara registra totes les còpies. Com podria distingir un reintent d’un moviment nou?'}
];

const network='Fes servir ESP_NOW_Serial_Class, les MAC del panell i el canal 1. A obre el monitor a 9600 bauds. B llegeix el PIR del GPIO19 i encén el LED del GPIO18 mentre té avisos pendents.';
const protocol='Numera cada pujada del PIR des de l’1. Envia el número en un byte i repeteix-lo cada segon fins que A retorni el mateix número. A escriu AVIS i el número separats per un espai una sola vegada per avís, però confirma totes les còpies.';
export const inboxFinals=[
  {group:55,sensor:{...base,mode:'unique'},name:'Un avís, una línia',
    goal:'Evita que una confirmació perduda dupliqui una entrada al monitor.',
    instructions:[network,protocol,'Prem Perd la confirmació i simula un moviment. A ha de confirmar el reintent sense tornar a escriure AVIS 1. Simula un segon moviment. Comprova que el monitor mostra AVIS 2.']},
  {group:55,sensor:{...base,mode:'queue'},name:'Dos avisos pendents',
    goal:'Conserva dos moviments mentre no hi ha enllaç i lliura els avisos en ordre.',
    instructions:[network,protocol,'Talla l’enllaç i simula dos moviments separats. Continua llegint el PIR mentre reintentes l’avís 1. Conserva també el 2 sense enviar-lo encara.',
      'Restableix l’enllaç. A ha de mostrar AVIS 1 i AVIS 2, en aquest ordre. Envia el segon només quan B rebi la confirmació del primer. Apaga el LED després de la segona confirmació.']}
];

export function inboxCode({mode},side,explain){
  const a=side==='A',pulse=mode==='pulse',retry=mode==='retry',ack=mode==='confirm'||retry;
  const lines=[],add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <WiFi.h>','Ràdio de l’ESP32');
  add('#include <ESP32_NOW_Serial.h>','Comunicació directa ESP-NOW');
  add('const uint8_t desti[] = {2,0,0,0,0,'+(a?2:1)+'};','MAC de la placa '+(a?'B':'A'));
  add('ESP_NOW_Serial_Class radio(desti, 1, WIFI_IF_STA);','Canal 1');
  if(!a){
    add('bool abans = false;','Estat anterior del PIR');
    if(!pulse)add('byte numero = 0;','Numerem els moviments');
    if(ack)add('bool pendent = false;','Esperem resposta?');
    if(retry)add('unsigned long enviat = 0;','Moment de l’últim intent');
  }
  add('void setup() {','Preparem la placa '+side);
  if(a)add('  Serial.begin(9600);','Obrim el monitor');
  else{
    add('  pinMode(19, INPUT);','Senyal del PIR');
    add('  pinMode(18, OUTPUT);','LED de B');
  }
  add('  WiFi.mode(WIFI_STA);','Mode estació');
  add('  while (!WiFi.STA.started()) delay(10);','Esperem la ràdio');
  add('  WiFi.setChannel(1);','Mateix canal a les dues plaques');
  add('  radio.begin(9600);','Iniciem ESP-NOW');
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les instruccions');
  if(a){
    add('  if (radio.available()) {','Ha arribat un avís?');
    if(pulse){
      add("    if (radio.read() == 'M') {",'Comprovem la lletra');
      add('      Serial.println("MOVIMENT");','Registrem el pas');
      add('    }','Fi de la comprovació');
    }else{
      add('    int id = radio.read();','Llegim el número');
      add('    Serial.print("AVIS ");','Etiqueta amb espai');
      add('    Serial.println(id);','Número rebut');
      if(ack){
        add('    delay(500);','Fem visible l’espera');
        add('    radio.write(byte(id));','Confirmem el número rebut');
      }
    }
    add('  }','Fi de la recepció');
  }else{
    add('  bool ara = digitalRead(19);','Llegim el PIR');
    if(!ack)add('  digitalWrite(18, ara);','El LED segueix el PIR');
    add('  if (ara && !abans'+(ack?' && !pendent':'')+') {','Comença un moviment?');
    if(pulse)add("    radio.write('M');",'Avisem la central');
    else{
      add('    numero++;','Identificador nou');
      if(ack)add('    pendent = true;','Esperem la confirmació');
      add('    radio.write(numero);','Enviem el número');
      if(retry)add('    enviat = millis();','Anotem el primer intent');
    }
    add('  }','Fi de la detecció');
    add('  abans = ara;','Guardem el valor per comparar');
    if(ack){
      add('  if (radio.available()) {','Ha respost A?');
      add('    if (radio.read() == numero) pendent = false;','Número correcte');
      add('  }','Fi de la comprovació');
      if(retry){
        add('  if (pendent && millis() - enviat >= 1000) {','Fa un segon?');
        add('    radio.write(numero);','Repetim el mateix número');
        add('    enviat = millis();','Reiniciem el temps d’espera');
        add('  }','Fi del reintent');
      }
      add('  digitalWrite(18, pendent);','LED encès fins a la resposta');
    }
  }
  add('}','Fi de la volta');
  return lines.join('\n');
}
