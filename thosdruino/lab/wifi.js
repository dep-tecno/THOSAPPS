const base={gpioLab:true,pair:true,wifi:true,serial:true,pins:'A · Monitor 9600   ←   B · DHT11 al GPIO4 · 3,3 V'};
export const wifiParts=[
  {...base,mode:'join',name:'Una xarxa per a dues plaques',
    goal:'Escriu els dos programes. A crea la xarxa THOS-LAB i B s’hi connecta. El monitor d’A ha de mostrar CONNECTAT quan hi hagi una placa connectada. Utilitza només les dades de prova.',
    extra:'Canvia el nom de la xarxa només a B i torna a simular. Què passa? Una xarxa local pot funcionar sense Internet.'},
  {...base,mode:'measure',name:'Una temperatura per Wi-Fi',
    goal:'B envia la temperatura del DHT11 cada dos segons. A escolta al port UDP 4210 i escriu els graus enters al monitor. Després de la primera lectura, mou el lliscador i comprova que arriba la temperatura nova.',
    extra:'El nom de xarxa permet connectar les plaques. Per a què serveix el port? Prova de canviar el port de destinació només a B.'},
  {...base,mode:'repeat',name:'Dues mesures iguals o un duplicat?',
    goal:'B envia dos bytes, primer el número de mostra i després la temperatura. A escriu els dos nombres separats per un espai. Prem Duplica. A ha de mostrar REPETIT i acceptar la mostra següent encara que tingui la mateixa temperatura.',
    extra:'Un byte admet de 0 a 255. Per què comparem el número amb l’últim que hem rebut en lloc de comprovar si és més gran?'},
  {...base,mode:'recover',name:'Recupera la connexió',
    goal:'Quan arribi una mostra, prem Talla Wi-Fi. Canvia la temperatura i espera que es pugui restablir l’enllaç. Prem Restableix Wi-Fi. B s’ha de tornar a connectar i continuar la numeració sense reiniciar el programa.',
    extra:'Restablir la cobertura permet que B torni a connectar-se. Busca al codi la instrucció que inicia el nou intent.'}
];

const start='Programa les dues pestanyes. A crea THOS-LAB amb la clau de prova thos2026, rep per UDP al port 4210 i escriu al monitor a 9600 bauds. B llegeix el DHT11 del GPIO4 cada dos segons.';
export const wifiFinals=[
  {group:51,sensor:{...base,mode:'maximum'},name:'Màxim d’humitat',
    goal:'Conserva el màxim d’humitat i detecta les còpies de l’últim paquet.',
    instructions:[start,'Envia dos bytes, número de mostra des d’1 i humitat entera. A escriu tres nombres separats per espais, número, humitat i màxim des de l’inici. Si es repeteix el número anterior, mostra només REPETIT.',
      'Després de la primera lectura, prem Duplica. Baixa la humitat i comprova que es conserva el màxim. Després puja-la per sobre del màxim anterior.']},
  {group:51,sensor:{...base,mode:'silence'},name:'Avís de pèrdua',
    goal:'Detecta quan deixen d’arribar mesures i reprèn el registre.',
    instructions:[start,'B envia dos bytes, número de mostra des d’1 i temperatura entera. A escriu els dos nombres separats per un espai. Si passen quatre segons sense dades després d’una mostra, escriu SENSE DADES una sola vegada.',
      'Talla la Wi-Fi, canvia la temperatura i espera l’avís. Restableix l’enllaç quan s’activi el botó. B s’ha de reconnectar, continuar la numeració i enviar la nova temperatura.']}
];

export function wifiCode({mode},side,explain){
  const a=side==='A',join=mode==='join',numbered=mode==='repeat'||mode==='recover',recover=mode==='recover';
  const lines=[];
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  add('#include <WiFi.h>','Wi-Fi de l’ESP32');
  if(!join){
    add('#include <WiFiUdp.h>','Paquets de dades UDP');
    if(!a)add('#include <DHT.h>','Biblioteca del sensor');
    add('WiFiUDP udp;','Canal de comunicació');
    if(!a)add('DHT aire(4, DHT11);','Dades del sensor al GPIO4');
    if(numbered)add(a?'int ultim = -1;':'byte numero = 0;',a?'Encara no tenim cap número':'Comptador de mostres');
  }
  add('void setup() {','Preparem la placa '+side);
  if(a){
    add('  Serial.begin(9600);','Obrim el monitor d’A');
    add('  WiFi.mode(WIFI_AP);','A farà de punt d’accés');
    add('  WiFi.softAP("THOS-LAB", "thos2026");','Xarxa i clau de pràctiques');
    if(join){
      add('  while (WiFi.softAPgetStationNum() == 0) {','Encara no hi ha cap client?');
      add('    delay(100);','Esperem una mica');
      add('  }','Ja tenim un client');
      add('  Serial.println("CONNECTAT");','Avisem una sola vegada');
    }else add('  udp.begin(4210);','Escoltem el port 4210');
  }else{
    if(!join)add('  aire.begin();','Activem el DHT11');
    add('  WiFi.mode(WIFI_STA);','B farà de client');
    if(recover)add('  WiFi.setAutoReconnect(false);','Controlarem els intents');
    add('  WiFi.begin("THOS-LAB", "thos2026");','Demanem connexió a A');
    add('  while (WiFi.status() != WL_CONNECTED) {','Encara no tenim connexió?');
    add('    delay(100);','Esperem la xarxa');
    add('  }','Ja tenim connexió');
  }
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les instruccions');
  if(join)add('  delay(100);','Mantenim la connexió');
  else if(a){
    add('  if (udp.parsePacket() != '+(numbered?2:1)+') return;','Esperem un paquet de '+(numbered?'dos bytes':'un byte'));
    if(numbered)add('  int numero = udp.read();','Primer byte, número de mostra');
    add('  int graus = udp.read();',numbered?'Segon byte, temperatura':'Llegim la temperatura');
    if(numbered){
      add('  if (numero == ultim) {','Ja hem rebut aquest paquet?');
      add('    Serial.println("REPETIT");','Avisem de la còpia');
      add('    return;','No la tornem a comptar');
      add('  }','Fi del filtre');
      add('  ultim = numero;','Recordem l’última mostra');
      add('  Serial.print(numero);','Escrivim el número');
      add('  Serial.print(" ");','Separem els dos valors');
    }
    add('  Serial.println(graus);','Mostrem els graus al monitor');
  }else{
    add('  delay(2000);','Esperem dos segons');
    if(recover){
      add('  if (WiFi.status() != WL_CONNECTED) {','Hem perdut la connexió?');
      add('    udp.stop();','Tanquem el canal anterior');
      add('    WiFi.reconnect();','Tornem a buscar la xarxa');
      add('    return;','Aquesta volta no enviem res');
      add('  }','Fi de la recuperació');
    }
    add('  float t = aire.readTemperature();','Llegim els graus Celsius');
    add('  if (isnan(t)) return;','Ometem una lectura fallida');
    add('  udp.beginPacket(WiFi.gatewayIP(), 4210);','Paquet per a A al port 4210');
    if(numbered){
      add('  numero++;','Numerem la nova mostra');
      add('  udp.write(numero);','Primer byte, número de mostra');
    }
    add('  udp.write(byte(t));','Temperatura en un byte');
    add('  udp.endPacket();','Enviem el paquet');
  }
  add('}','Fi de la volta');
  return lines.join('\n');
}
