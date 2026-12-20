const base={gpioLab:true,ble:true,pins:'ESP32 · GPIO18 → 330 Ω → LED → GND'};
export const bleParts=[
  {...base,mode:'discover',name:'Descobreix el dispositiu',
    goal:'L’ESP32 anuncia un servei Bluetooth LE. Prem Simula, busca THOS-LED al mòbil virtual i prem Connecta. Amb Llegeix has de rebre 0, que indica que el LED està apagat.',
    extra:'Una característica és una dada que el mòbil pot llegir o escriure si té permís. El nom ajuda a trobar la placa. L’UUID identifica el servei o la dada.'},
  {...base,mode:'write',name:'Escriu una ordre',
    goal:'Ara el mòbil escriu a la característica ORDRE. Connecta’t, envia el text 1 i espera que el LED s’encengui. Envia 0 per apagar-lo. Encara no hi ha cap dada per llegir.',
    extra:'El valor arriba com a text. Per què comparem amb "1" entre cometes?'},
  {...base,mode:'read',name:'Comprova la resposta',
    goal:'Combina ORDRE i ESTAT. Connecta’t, envia 1 i prem Llegeix. Fes el mateix amb 0. Compara el valor que torna de la placa amb el LED.',
    extra:'El mòbil mostra l’última lectura. Canvia l’ordre sense prémer Llegeix. Coincideixen encara el valor llegit i el LED?'},
  {...base,mode:'resume',name:'Torna a connectar',
    goal:'Connecta’t i envia 1. Desconnecta el mòbil sense apagar la placa. Quan torni a anunciar-se, connecta’t i prem Llegeix abans d’enviar res. El LED continua encès. Envia 0 i llegeix de nou.',
    extra:'La placa conserva l’estat mentre funciona. Quina diferència hi ha entre desconnectar el mòbil i reiniciar el programa?'}
];
const start='Crea el servei de THOS-LED amb ORDRE per escriure i ESTAT per llegir. Consulta els UUID a «Guia BLE». Comença amb el LED del GPIO18 apagat i ESTAT a 0.';
export const bleFinals=[
  {group:50,sensor:{...base,mode:'filter'},name:'Filtra les ordres',
    goal:'Indica quan arriba una ordre desconeguda sense alterar el LED.',
    instructions:[start,'Connecta’t. Envia 1, X, 0 i X, en aquest ordre. Prem Llegeix després de cada enviament.',
      'Amb 1 i 0 canvia el LED i publica el seu estat. Amb X mantén el LED com estava i publica E d’error. Les quatre lectures han de ser 1, E, 0 i E.']},
  {group:50,sensor:{...base,mode:'off'},name:'Apagada per desconnexió',
    goal:'Si es perd la connexió, apaga el LED i deixa la placa a punt per a una altra sessió.',
    instructions:[start,'Connecta’t, envia 1 i desconnecta el mòbil. Apaga el LED, publica 0 i torna a anunciar el servei.',
      'Connecta’t de nou i llegeix 0 sense enviar res. Comprova que el LED continua responent. Envia 1 i llegeix 1, després envia 0 i llegeix 0.']}
];

export const suffix='-2a14-4b79-860b-54484f534c45';
export function bleCode({mode},explain){
  const read=mode!=='write',write=mode!=='discover',resume=mode==='resume';
  const lines=[];
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <BLEDevice.h>','Bluetooth LE de l’ESP32');
  add('#define BASE_BLE "'+suffix+'"','Final comú dels identificadors');
  add('#define SERVEI "b1000001" BASE_BLE','Identificador del servei');
  if(write)add('#define ORDRE "b1000002" BASE_BLE','Dada que escriu el mòbil');
  if(read)add('#define ESTAT "b1000003" BASE_BLE','Dada que llegeix el mòbil');
  if(resume){
    add('BLEServer *servidor;','Accés al servidor des de loop');
    add('bool abans = false;','Hi havia connexió?');
  }
  if(write)add('BLECharacteristic *ordre;','Accés a les ordres');
  if(read)add('BLECharacteristic *estat;','Accés a la resposta');
  add('void setup() {','Preparem la placa');
  add('  pinMode(18, OUTPUT);','Sortida del LED');
  add('  digitalWrite(18, LOW);','Comencem amb el LED apagat');
  add('  BLEDevice::init("THOS-LED");','Nom que veurà el mòbil');
  add('  '+(resume?'':'BLEServer *')+'servidor = BLEDevice::createServer();','L’ESP32 fa de servidor');
  add('  BLEService *servei = servidor->createService(SERVEI);','Creem el servei');
  if(write)add('  ordre = servei->createCharacteristic(ORDRE, BLECharacteristic::PROPERTY_WRITE);','Permís d’escriptura');
  if(read){
    add('  estat = servei->createCharacteristic(ESTAT, BLECharacteristic::PROPERTY_READ);','Permís de lectura');
    add('  estat->setValue("0");','Valor inicial de la resposta');
  }
  add('  servei->start();','Activem el servei');
  add('  BLEDevice::getAdvertising()->addServiceUUID(SERVEI);','Identifiquem el servei a l’anunci');
  add('  BLEDevice::startAdvertising();','Ens fem visibles');
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les instruccions');
  if(resume){
    add('  bool ara = servidor->getConnectedCount() > 0;','Hi ha un mòbil connectat?');
    add('  if (abans && !ara) {','Hem perdut la connexió?');
    add('    delay(500);','Deixem temps a la ràdio');
    add('    BLEDevice::startAdvertising();','Tornem a ser visibles');
    add('  }','Fi de la desconnexió');
    add('  abans = ara;','Recordem si hi ha connexió');
  }
  if(write){
    add('  String dada = ordre->getValue();','Llegim el text rebut');
    add('  if (dada == "1" || dada == "0") {','És una ordre vàlida?');
    add('    digitalWrite(18, dada == "1" ? HIGH : LOW);','Amb 1 encenem i amb 0 apaguem');
    if(read)add('    estat->setValue(dada);','Actualitzem la resposta');
    add('    ordre->setValue("");','Buidem la casella de l’ordre');
    add('  }','Fi del tractament de l’ordre');
  }
  add('  delay(20);','Pausa curta entre voltes');
  add('}','Fi de la volta');
  return lines.join('\n');
}
