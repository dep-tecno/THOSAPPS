const base={gpioLab:true,grow:true,pair:true,wifi:true,serial:true,pins:'B · YL-69 AO → GPIO34 · LED → GPIO18 · 330 Ω · 3,3 V'};
export const growParts=[
  {...base,mode:'soil',name:'Del sòl a la central',
    goal:'Escriu els dos programes. B llegeix la sonda i envia la humitat a A cada segon. Comença al 50 % i prova els extrems amb els botons del panell. Què passa amb la lectura del GPIO34 quan la terra es mulla?',
    extra:'Al simulador, 3400 correspon a terra seca i 1000 a terra humida. Són referències de prova. A l’aula mesura els dos extrems de la teva sonda i ajusta map(). El percentatge és relatiu.'},
  {...base,mode:'switch',name:'Quan cal regar?',
    goal:'B encén el LED verd si la humitat és del 35 % o menys. A mostra només l’estat del reg, 1 o 0. Prova el 35 % i el 36 %. Qui pren la decisió?',
    extra:'El LED representa l’ordre de reg. La decisió es pren a B abans de comprovar si hi ha Wi-Fi. Deixa la sonda al 35 % i observa el pin 18.'},
  {...base,mode:'report',name:'La mesura i la decisió',
    goal:'Envia dos bytes per paquet. Primer la humitat i després l’estat del LED. A mostra els dos enters separats per un espai. Amb el sòl al 20 % d’humitat ha de sortir 20 1.',
    extra:'Una ordre de reg no garanteix que arribi aigua a les plantes. Quin altre sensor necessitaries per comprovar-ho?'},
  {...base,mode:'alarm',name:'Quan deixen d’arribar dades',
    goal:'Prem Talla Wi-Fi. Després de tres segons sense paquets, A ha d’escriure SENSE DADES una sola vegada. Restableix el Wi-Fi i comprova que torna a rebre mesures.',
    extra:'Compara el LED de B amb el que sap A. El silenci no indica si es rega o no. Per què és important avisar quan la lectura és antiga?'}
];

const wiring='B llegeix la YL-69 al GPIO34. Converteix 3400 a 0 % i 1000 a 100 %. El LED del GPIO18 comença apagat.';
const rule='Encén el LED al 30 % o menys i apaga’l al 60 % o més. Entre els dos límits conserva la decisió anterior.';
const network='A crea la xarxa. Cada segon B envia a la passarel·la pel port UDP 4210 dos bytes, humitat i estat del LED. A mostra els dos enters separats per un espai a 9600 bauds.';
export const growFinals=[
  {group:54,sensor:{...base,mode:'band'},name:'Reg sense oscil·lacions',
    goal:'Evita que el reg s’encengui i s’apagui cada vegada que la humitat varia un sol punt.',
    instructions:[wiring,rule,network,'Segueix les proves. Al 45 % el resultat ha de ser diferent segons si vens del 30 % o del 60 %.']},
  {group:54,sensor:{...base,mode:'offline'},name:'Reg sense cobertura',
    goal:'Mantén el control local i recupera les dades quan torni el Wi-Fi.',
    instructions:[wiring,rule,network,'Talla el Wi-Fi. Als tres segons sense paquets A ha d’escriure SENSE DADES una sola vegada. Prova els canvis d’humitat amb la xarxa tallada. Quan torni la cobertura, A ha de rebre l’estat actual.']}
];

export function growCode({mode},side,explain){
  const lines=[],central=side==='A',alarm=mode==='alarm',both=alarm||mode==='report';
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <WiFi.h>','Xarxa local de les ESP32');
  add('#include <WiFiUdp.h>','Paquets de dades');
  add('WiFiUDP udp;','Canal UDP');
  if(central&&alarm){
    add('unsigned long ultima = 0;','Instant de la darrera mostra');
    add('bool pendent = false;','Encara no tenim dades');
  }
  add('void setup() {','Preparem la placa '+side);
  if(central){
    add('  Serial.begin(9600);','Obrim el monitor');
    add('  WiFi.mode(WIFI_AP);','Punt d’accés');
    add('  WiFi.softAP("THOS-REG", "terra2026");','Xarxa de pràctiques');
    add('  udp.begin(4210);','Escoltem el port acordat');
  }else{
    if(mode!=='soil')add('  pinMode(18, OUTPUT);','LED de reg');
    add('  WiFi.mode(WIFI_STA);','Estació client');
    if(alarm)add('  WiFi.setAutoReconnect(false);','Controlarem els intents');
    add('  WiFi.begin("THOS-REG", "terra2026");','Busquem A');
  }
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les instruccions');
  if(central){
    add('  if (udp.parsePacket() == '+(both?2:1)+') {','Ha arribat el paquet?');
    if(both){
      add('    Serial.print(udp.read());','Primer byte, humitat');
      add('    Serial.print(" ");','Separem els dos valors');
    }
    add('    Serial.println(udp.read());',mode==='soil'?'Humitat en percentatge':'Estat del LED');
    if(alarm){
      add('    ultima = millis();','Anotem quan ha arribat');
      add('    pendent = true;','Vigilem si es perd el contacte');
    }
    add('  }','Fi de la recepció');
    if(alarm){
      add('  if (pendent && millis() - ultima >= 3000) {','Tres segons sense dades?');
      add('    Serial.println("SENSE DADES");','Avisem de la pèrdua');
      add('    pendent = false;','Evitem repetir el missatge');
      add('  }','Fi de la comprovació');
    }
  }else{
    add('  delay(1000);','Una lectura cada segon');
    add('  int valor = analogRead(34);','Llegim la sonda');
    add('  int h = map(valor, 3400, 1000, 0, 100);','De sec a humit');
    add('  h = constrain(h, 0, 100);','Limitem el percentatge');
    if(mode!=='soil')add('  digitalWrite(18, h <= 35);','Reguem si cal');
    if(alarm){
      add('  if (WiFi.status() != WL_CONNECTED) {','Hem perdut la xarxa?');
      add('    udp.stop();','Tanquem el canal anterior');
      add('    WiFi.reconnect();','Tornem a buscar A');
      add('    return;','Aquest cop no enviem res');
    }else add('  if (WiFi.status() == WL_CONNECTED) {','Tenim connexió?');
    if(alarm)add('  } else {','Tenim connexió');
    add('    udp.beginPacket(WiFi.gatewayIP(), 4210);','Destinació i port');
    if(mode!=='switch')add('    udp.write(byte(h));','Humitat en un byte');
    if(mode!=='soil')add('    udp.write(byte(digitalRead(18)));','Estat real del pin');
    add('    udp.endPacket();','Enviem les dades');
    add('  }','Fi de la comunicació');
  }
  add('}','Fi de la volta');
  return lines.join('\n');
}
