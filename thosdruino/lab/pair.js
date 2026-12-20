const base={gpioLab:true,pair:true,serial:true,pins:'A · Monitor 9600   ↔   B · LED GPIO18 · 330 Ω · GND'};
export const pairParts=[
  {...base,mode:'hello',name:'El primer missatge',
    goal:'Escriu els dos exemples amb les pestanyes A i B i prem Simula. A envia el caràcter 1 cada segon per ESP-NOW. B encén el LED quan el rep. Les plaques no tenen cap cable entre elles.',
    extra:'La MAC identifica la placa. A escriu la de B i B la d’A. Prova de canviar el darrer número de la MAC de destinació. Què passa?'},
  {...base,mode:'remote',name:'Un comandament sense fils',
    goal:'Programa A perquè enviï només 1 o 0 quan els escrius al monitor. Fes que B encengui o apagui el LED. Envia primer 1 i després 0 amb el botó Envia.',
    extra:'Què passa si escrius una altra lletra? Recorda que el caràcter 1 i el número 1 són valors diferents.'},
  {...base,mode:'ack',name:'Confirma cada ordre',
    goal:'Després de canviar el LED, B retorna el caràcter rebut. A escriu la resposta al monitor. Envia 1, espera la confirmació i envia 0.',
    extra:'Prova de tallar l’enllaç. Per què escriure directament al monitor el que envia A no confirmaria res?'},
  {...base,mode:'timeout',name:'I si B no respon?',
    goal:'Envia 1 i espera la resposta. Talla l’enllaç, envia 0 i espera SENSE RESPOSTA al cap d’un segon. Restableix l’enllaç i torna a enviar 0. Comprova que el LED s’apaga.',
    extra:'El temps d’espera comença amb l’enviament. Per què convé seguir escoltant la ràdio mentre passa aquest segon?'}
];
const start='Programa les dues pestanyes amb ESP_NOW_Serial_Class. Canal 1, monitor d’A a 9600 bauds i LED de B al GPIO18. Utilitza les MAC del panell.';
export const pairFinals=[
  {group:49,sensor:{...base,mode:'toggle'},name:'Un sol botó',
    goal:'Utilitza la mateixa ordre per encendre i apagar el LED remot.',
    instructions:[start,'Envia C des del monitor. A transmet C i B canvia una sola vegada l’estat del LED, inicialment apagat.',
      'B retorna el nou estat com a caràcter 1 o 0. A mostra cada resposta en una línia. Envia C tres vegades per separat i comprova 1, 0 i 1.']},
  {group:49,sensor:{...base,mode:'pulse'},name:'Llum de pas',
    goal:'Programa una llum temporitzada que confirmi quan s’encén i quan s’apaga.',
    instructions:[start,'Envia P des del monitor. A transmet P. B encén el LED, retorna el caràcter 1 i, dos segons després, apaga el LED i retorna el caràcter 0.',
      'A mostra cada confirmació en una línia. Espera que s’apagui i envia P una altra vegada. Comprova els dos cicles.']}
];

export function pairCode({mode},side,explain){
  const lines=[],a=side==='A',first=mode==='hello',wait=mode==='timeout',ack=mode==='ack'||wait;
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <WiFi.h>','Biblioteca Wi-Fi de l’ESP32');
  add('#include <ESP32_NOW_Serial.h>','Comunicació directa ESP-NOW');
  add('const uint8_t desti[] = {2,0,0,0,0,'+(a?2:1)+'};','MAC de la placa '+(a?'B':'A')+' en decimal');
  add('ESP_NOW_Serial_Class radio(desti, 1, WIFI_IF_STA);','Canal 1 en mode estació');
  if(a&&wait){
    add('bool pendent = false;','Esperem una resposta?');
    add('unsigned long inici = 0;','Moment de l’enviament');
  }
  add('void setup() {','Preparem la placa '+side);
  if(a)add('  Serial.begin(9600);','Obrim el monitor d’A');
  else add('  pinMode(18, OUTPUT);','Sortida del LED de B');
  add('  WiFi.mode(WIFI_STA);','Mode estació, sense router');
  add('  while (!WiFi.STA.started()) delay(10);','Esperem que estigui a punt');
  add('  WiFi.setChannel(1);','Mateix canal a les dues plaques');
  add('  radio.begin(9600);','Iniciem ESP-NOW');
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les instruccions');
  if(a){
    if(first){
      add('  delay(1000);','Deixem un segon entre ordres');
      add("  radio.write('1');",'Enviem el caràcter 1 a B');
    }else{
      add('  if ('+(wait?'!pendent && ':'')+'Serial.available()) {','Hi ha una ordre al monitor?');
      add('    char ordre = Serial.read();','Llegim un caràcter');
      add("    if (ordre == '1' || ordre == '0') {",'Acceptem només 1 o 0');
      add('      radio.write(ordre);','Enviem l’ordre a B');
      if(wait){
        add('      inici = millis();','Comencem a comptar');
        add('      pendent = true;','Esperem la confirmació');
      }
      add('    }','Fi del filtre');
      add('  }','Fi de la lectura del monitor');
      if(ack){
        add('  if (radio.available()) {','Ha contestat B?');
        add('    Serial.println(char(radio.read()));','Mostrem el caràcter rebut');
        if(wait)add('    pendent = false;','Ja tenim resposta');
        add('  }','Fi de la recepció');
      }
      if(wait){
        add('  if (pendent && millis() - inici >= 1000) {','Un segon sense resposta?');
        add('    Serial.println("SENSE RESPOSTA");','Avisem qui porta el comandament');
        add('    pendent = false;','Admetem una altra ordre');
        add('  }','Fi del control de temps');
      }
    }
  }else{
    add('  if (radio.available()) {','Ha arribat un missatge?');
    add('    char ordre = radio.read();','Llegim el caràcter');
    add("    if (ordre == '1') digitalWrite(18, HIGH);",'Encenem el LED');
    if(!first)add("    if (ordre == '0') digitalWrite(18, LOW);",'Apaguem el LED');
    if(ack)add('    radio.write(ordre);','Confirmem l’ordre a A');
    add('  }','Fi del missatge');
  }
  add('}','Fi de la volta');
  return lines.join('\n');
}
