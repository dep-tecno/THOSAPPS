const base={gpioLab:true,mqtt:true,pair:true,serial:true,
  pins:'B · Aula 19 · Taller 18 · Laboratori 4 → GND   |   A · 9600 bauds'};
export const mqttParts=[
  {...base,mode:'hello',name:'El primer missatge',
    goal:'Obre Guia MQTT i escriu els dos programes. B publica un 1 cada segon al tema edifici/aula. A s’hi subscriu i mostra edifici/aula 1. Comprova que el missatge es repeteix sense prémer cap polsador.',
    extra:'Canvia el tema de la subscripció d’A per edifici/taller. Què rep la central?'},
  {...base,mode:'room',name:'Una sala ocupada',
    goal:'El polsador de l’aula representa la presència d’una persona. Prem Aula per mantenir-lo premut i torna a prémer per deixar-lo anar. Observa com el missatge passa de 0 a 1 i torna a 0. Espera cada lectura abans de continuar.',
    extra:'Per què enviem un 1 quan el GPIO19 llegeix LOW?'},
  {...base,mode:'filter',name:'Escoltem només l’aula',
    goal:'B publica l’estat de dues sales. A només s’ha subscrit a edifici/aula. Activa primer Taller i després Aula. Compara el que publica B al panell MQTT amb el que rep A al monitor.',
    extra:'Si el taller té activitat, per què no apareix al monitor? Prova de subscriure A només al taller.'},
  {...base,mode:'all',name:'Totes les sales',
    goal:'Canvia la subscripció d’A a edifici/+. El signe + accepta un nivell del tema. Activa Aula i després Taller. Deixa anar Aula. Ara el monitor ha d’identificar cada sala encara que només canviï una lectura.',
    extra:'El filtre edifici/+ també acceptaria edifici/planta1/aula? Compta els nivells separats per barres.'}
];

const setup='Utilitza les dades de Guia MQTT. A obre el monitor a 9600 bauds i se subscriu a edifici/+. B publica cada segon un caràcter per sala. Amb INPUT_PULLUP, envia 1 quan el polsador està premut i 0 quan està lliure.';
const output='A escriu una línia per missatge amb el tema, un espai i el valor. Per exemple, edifici/aula 1.';
export const mqttFinals=[
  {group:56,sensor:{...base,mode:'third'},name:'Una sala més',
    goal:'Afegeix el laboratori sense haver de canviar la subscripció de la central.',
    instructions:[setup,'Publica edifici/aula des del GPIO19, edifici/taller des del GPIO18 i edifici/lab des del GPIO4.',output,
      'Activa Laboratori, Aula i Taller, en aquest ordre. Deixa anar Laboratori. Comprova que les altres dues sales continuen ocupades.']},
  {group:56,sensor:{...base,mode:'stale'},name:'Una dada antiga',
    goal:'Detecta que falta la lectura de l’aula encara que el taller continuï enviant dades.',
    instructions:[setup,'Publica edifici/aula des del GPIO19 i edifici/taller des del GPIO18.',output,
      'Si passen tres segons des de l’última lectura de l’aula, escriu AULA ANTIGA una sola vegada. Els missatges del taller no reinicien aquest temps. Una nova lectura de l’aula torna a activar la vigilància.',
      'Prem Silencia Aula per interrompre només el lliurament d’aquest tema. Activa Aula durant el tall. Quan aparegui l’avís, recupera el tema i comprova l’estat actual. Repeteix el tall per verificar que la vigilància torna a funcionar.']}
];

export function mqttCode({mode},side,explain){
  const a=side==='A',fixed=mode==='hello',two=mode==='filter'||mode==='all';
  const lines=[],add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <WiFi.h>','Xarxa de l’ESP32');
  add('#include <PubSubClient.h>','Client MQTT');
  add('WiFiClient xarxa;','Connexió de xarxa');
  add('PubSubClient mqtt(xarxa);','Client de la placa');
  if(a){
    add('void rep(char* tema, byte* dades, unsigned int n) {','Arriba un missatge');
    add('  if (n != 1) return;','Esperem un sol caràcter');
    add('  Serial.print(tema);','Nom del tema');
    add('  Serial.print(" ");','Separem el valor');
    add('  Serial.println(char(dades[0]));','Mostrem el caràcter');
    add('}','Fi de la recepció');
  }else add('unsigned long enviat = 0;','Moment de l’últim enviament');
  add('void setup() {','Preparem la placa '+side);
  if(a)add('  Serial.begin(9600);','Obrim el monitor');
  else if(!fixed){
    add('  pinMode(19, INPUT_PULLUP);','Polsador de l’aula');
    if(two)add('  pinMode(18, INPUT_PULLUP);','Polsador del taller');
  }
  add('  WiFi.begin("THOS-LAB", "practica");','Xarxa de prova');
  add('  while (WiFi.status() != WL_CONNECTED) delay(50);','Esperem el Wi-Fi');
  add('  IPAddress ip(192,168,4,2);','Adreça de l’intermediari');
  add('  mqtt.setServer(ip, 1883);','Port MQTT de pràctiques');
  if(a)add('  mqtt.setCallback(rep);','Funció que rep els missatges');
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les instruccions');
  add('  if (!mqtt.connected()) {','Cal connectar el client?');
  add('    if (!mqtt.connect("'+(a?'central':'sales')+'")) {','Identificador únic');
  add('      delay(1000);','Esperem abans de reintentar');
  add('      return;','Provarem a la volta següent');
  add('    }','Fi del reintent');
  if(a)add('    mqtt.subscribe("edifici/'+(mode==='all'?'+':'aula')+'");',mode==='all'?'Totes les sales':'Només l’aula');
  add('  }','Fi de la connexió');
  add('  mqtt.loop();','Atenem els missatges');
  if(!a){
    add('  if (millis() - enviat >= 1000) {','Ha passat un segon?');
    add('    enviat = millis();','Reiniciem el comptador');
    if(fixed)add('    mqtt.publish("edifici/aula", "1");','Enviem un valor fix');
    else{
      add('    bool aula = digitalRead(19) == LOW;','Aula ocupada?');
      add('    mqtt.publish("edifici/aula", aula ? "1" : "0");','Publiquem l’estat');
      if(two){
        add('    bool taller = digitalRead(18) == LOW;','Taller ocupat?');
        add('    mqtt.publish("edifici/taller", taller ? "1" : "0");','Segon tema');
      }
    }
    add('  }','Fi de l’enviament');
  }
  add('}','Fi de la volta');
  return lines.join('\n');
}
