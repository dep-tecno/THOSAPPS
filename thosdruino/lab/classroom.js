const base={gpioLab:true,iot:true,pair:true,wifi:true,pins:'A · OLED 0x3C · SDA 21 · SCL 22   |   B i C · DHT11 · GPIO4'};
export const classroomParts=[
  {...base,mode:'join',name:'Una central i dues estacions',
    goal:'Escriu el programa de cada pestanya. A crea una xarxa de prova i compta els clients. B i C s’hi connecten. Prem Simula i comprova que la pantalla d’A arribi a N 2.',
    extra:'A la placa, inicia primer A. Fes servir un nom i una clau de pràctiques iguals a les tres plaques i diferents per a cada grup. No escriguis mai la contrasenya del centre al quadern.'},
  {...base,mode:'identify',name:'Qui envia el paquet?',
    goal:'Cada dos segons, B envia un byte amb el número 1 i C envia un 2 al port UDP 4210. A mostra B OK i C OK quan ha rebut els dos identificadors. Fixa’t en la diferència entre els programes de B i C.',
    extra:'El paquet indica qui l’envia. Prova de posar el número 1 a les dues estacions. Per què la central ja no les pot distingir?'},
  {...base,mode:'zones',name:'La finestra i la porta',
    goal:'Afegeix un segon byte amb els graus enters de cada DHT11. A conserva la darrera lectura de cada zona i mostra B 22 i C 26. Prem Prova següent per variar cada sensor per separat.',
    extra:'Els paquets poden arribar en qualsevol ordre. Quin problema tindríem si assignéssim el primer paquet a B i el segon a C?'},
  {...base,mode:'mean',name:'La temperatura de l’aula',
    goal:'Afegeix a la tercera fila la mitjana entera de les dues temperatures. Amb 22 i 26 veuràs MIT 24. Prem Prova següent per comprovar què passa quan la suma és senar.',
    extra:'La divisió de dos enters positius descarta els decimals. Podrien tenir la mateixa mitjana dues aules amb temperatures molt diferents a cada zona?'}
];
const protocol='A crea la xarxa. Cada dos segons B i C envien a la passarel·la, port UDP 4210, dos bytes. Primer l’identificador (B és 1, C és 2) i després els graus enters del DHT11 al GPIO4.';
const rows='A mostra les últimes temperatures a l’OLED amb lletra doble, text blanc i fons negre. Escriu B 22 i C 26 a x = 0, files 0 i 24, amb els valors reals.';
export const classroomFinals=[
  {group:53,sensor:{...base,mode:'missing'},name:'L’estació absent',
    goal:'Com pot avisar la central quan una estació deixa d’enviar dades?',
    instructions:[protocol,rows,'Si passen cinc segons sense dades d’una estació, substitueix només els seus graus per ABSENT. Continua actualitzant l’altra fila. Recupera el valor quan tornin els paquets.',
      'Segueix les indicacions del panell per interrompre i restablir l’enviament de cada estació.']},
  {group:53,sensor:{...base,mode:'gap'},name:'El contrast entre zones',
    goal:'Quants graus separen la zona de la finestra i la de la porta?',
    instructions:[protocol,rows,'A la fila 48 escriu DIF i la diferència absoluta en graus enters. Amb 22 i 26 ha de sortir DIF 4.',
      'Comprova les dues temperatures intercanviades i un cas d’igualtat amb Prova següent.']}
];

export function classroomCode({mode},side,explain){
  const lines=[],central=side==='A',join=mode==='join',identify=mode==='identify',measure=!join&&!identify;
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <WiFi.h>','Xarxa local de les tres ESP32');
  if(!join)add('#include <WiFiUdp.h>','Paquets UDP');
  if(central){
    add('#include <Wire.h>','Bus I2C');
    add('#include <Adafruit_SSD1306.h>','Biblioteca de la pantalla');
    add('Adafruit_SSD1306 oled(128, 64, &Wire, -1);','Pantalla de la central');
    if(!join)add('int b = -1, c = -1;','Encara no tenim dades');
  }else if(measure){
    add('#include <DHT.h>','Biblioteca del sensor');
    add('DHT aire(4, DHT11);','Dades del sensor al GPIO4');
  }
  if(!join)add('WiFiUDP udp;','Canal de dades');
  add('void setup() {','Preparem la placa '+side);
  if(central){
    add('  WiFi.mode(WIFI_AP);','Punt d’accés');
    add('  WiFi.softAP("THOS-AULA", "aula2026");','Xarxa de pràctiques');
    if(!join)add('  udp.begin(4210);','Escoltem el port acordat');
    add('  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);','Adreça de la pantalla');
    add('  oled.setTextColor(SSD1306_WHITE);','Text blanc');
    add('  oled.setTextSize(2);','Lletra doble');
  }else{
    if(measure)add('  aire.begin();','Activem el sensor');
    add('  WiFi.mode(WIFI_STA);','Estació client');
    add('  WiFi.begin("THOS-AULA", "aula2026");','Busquem la central');
  }
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les instruccions');
  if(central){
    if(!join){
      add('  if (udp.parsePacket() != '+(identify?1:2)+') return;','Esperem el paquet');
      add('  int id = udp.read();','Qui envia les dades?');
      if(measure)add('  int t = udp.read();','Segon byte, graus enters');
      add('  if (id == 1) b = '+(identify?'1':'t')+';','Actualitzem només B');
      add('  if (id == 2) c = '+(identify?'1':'t')+';','Actualitzem només C');
      add('  if (b < 0 || c < 0) return;','Esperem les dues estacions');
    }
    add('  oled.clearDisplay();','Esborrem la imatge anterior');
    add('  oled.setCursor(0, 0);','Primera fila');
    if(join){
      add('  oled.print("N ");','Nombre de clients');
      add('  oled.print(WiFi.softAPgetStationNum());','Comptem les estacions');
    }else{
      for(const key of ['B','C']){
        if(key==='C')add('  oled.setCursor(0, 24);','Segona fila');
        add('  oled.print("'+key+(identify?' OK':' ')+'");','Zona de la '+(key==='B'?'finestra':'porta'));
        if(measure)add('  oled.print('+key.toLowerCase()+');','Graus de '+key);
      }
      if(mode==='mean'){
        add('  oled.setCursor(0, 48);','Tercera fila');
        add('  oled.print("MIT ");','Etiqueta de la mitjana');
        add('  oled.print((b + c) / 2);','Mitjana entera');
      }
    }
    add('  oled.display();','Enviem la imatge a l’OLED');
    if(join)add('  delay(200);','Actualitzem el recompte');
  }else if(join)add('  delay(100);','Mantenim la connexió');
  else{
    add('  delay(2000);','Un paquet cada dos segons');
    add('  if (WiFi.status() != WL_CONNECTED) return;','Esperem la connexió');
    if(measure){
      add('  float t = aire.readTemperature();','Temperatura en graus');
      add('  if (isnan(t)) return;','Ometem una lectura fallida');
    }
    add('  udp.beginPacket(WiFi.gatewayIP(), 4210);','Destinació i port');
    add('  udp.write(byte('+(side==='B'?1:2)+'));','Identificador de '+side);
    if(measure)add('  udp.write(byte(t));','Temperatura en un byte');
    add('  udp.endPacket();','Enviem el paquet a la central');
  }
  add('}','Fi de la volta');
  return lines.join('\n');
}
