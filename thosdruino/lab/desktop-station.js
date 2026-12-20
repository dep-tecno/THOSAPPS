const base={gpioLab:true,desktop:true,pins:'3,3 V i GND · DHT11 a GPIO4 · OLED 0x3C · SDA 21 · SCL 22'};
export const desktopParts=[
  {...base,mode:'hello',name:'Hola, pantalla!',
    goal:'Escriu HOLA a la pantalla OLED. Utilitza lletra de mida 2 i situa el cursor a (0, 0). Amb display() envies a la pantalla el que has preparat a la memòria.',
    extra:'L’OLED té 128 columnes i 64 files de píxels. Prova de moure el cursor a (20, 16). Què canvia?'},
  {...base,mode:'temp',name:'Un termòmetre digital',
    goal:'Llegeix la temperatura cada dos segons i mostra-la sense decimals, per exemple T 22 C. Canvia la temperatura i comprova que la pantalla s’actualitza.',
    extra:'El sensor necessita temps entre lectures. Si el desconnectes, pots rebre nan, que vol dir que falta un número vàlid.'},
  {...base,mode:'both',name:'Temperatura i humitat',
    goal:'Afegeix la humitat relativa en una segona línia. Mostra T 22 C a (0, 0) i H 50 % a (0, 24) amb els valors que llegeixis. Prova de canviar-los per separat.',
    extra:'Què passaria si esborressis la pantalla just abans de dibuixar la segona línia?'},
  {...base,mode:'recover',name:'Quan el sensor no respon',
    goal:'Si falla una lectura, esborra les dades i mostra només ERROR. Torna a provar-ho cada dos segons. En reconnectar el sensor, han de tornar les dues lectures.',
    extra:'Una dada que falta és diferent d’una mesura de zero. Per què seria enganyós mantenir a la pantalla l’última lectura bona?'}
];

export const desktopFinals=[
  {group:47,sensor:{...base,mode:'heat'},name:'Avís de calor',
    goal:'Programa un avís de temperatura amb recuperació automàtica.',
    instructions:['Llegeix el DHT11 del GPIO4 cada dos segons. Utilitza la pantalla 0x3C amb text blanc de mida 2.',
      'A (0, 0) escriu la temperatura sense decimals, per exemple T 28 C. A (0, 24) mostra CALOR a partir de 28 °C i NORMAL per sota.',
      'Si falla la lectura, mostra només ERROR a (0, 0). Quan torni el senyal, recupera el valor i l’avís.']},
  {group:47,sensor:{...base,mode:'humidity'},name:'Tres zones d’humitat',
    goal:'Classifica la humitat de l’aire amb dos llindars de prova.',
    instructions:['Llegeix el DHT11 del GPIO4 cada dos segons. Escriu la humitat a (0, 0) sense decimals, per exemple H 50 %. Fes servir l’OLED 0x3C amb text blanc de mida 2.',
      'A (0, 24) escriu SEC si la lectura és inferior al 40 %, OK del 40 % al 60 % inclosos i HUMIT si supera el 60 %.',
      'Si el sensor no respon, mostra només ERROR a (0, 0). Reprèn les lectures quan torni a respondre.']}
];

export function desktopCode({mode},explain){
  const lines=[];
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  const hello=mode==='hello',both=mode==='both'||mode==='recover',safe=mode==='recover';
  add('#include <Wire.h>','Comunicació I2C');
  add('#include <Adafruit_SSD1306.h>','Biblioteca de la pantalla');
  if(!hello)add('#include <DHT.h>','Biblioteca del sensor');
  add('Adafruit_SSD1306 oled(128, 64, &Wire, -1);','Pantalla sense pin de reinici');
  if(!hello)add('DHT aire(4, DHT11);','Dades al GPIO4');
  add('void setup() {','Preparem els mòduls');
  if(!hello)add('  aire.begin();','Activem el DHT11');
  add('  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);','Adreça I2C de la pantalla');
  add('  oled.setTextColor(SSD1306_WHITE);','Text clar sobre fons fosc');
  add('  oled.setTextSize(2);','Lletra doble');
  if(!hello){
    add('}','Fi de la configuració');
    add('void loop() {','Actualitzem les dades');
    add('  float t = aire.readTemperature();','Temperatura en graus Celsius');
    if(both)add('  float h = aire.readHumidity();','Humitat relativa en percentatge');
  }
  add('  oled.clearDisplay();','Esborrem la imatge anterior');
  add('  oled.setCursor(0, 0);','Cantonada superior esquerra');
  if(hello)add('  oled.print("HOLA");','Preparem la salutació');
  else{
    if(safe){
      add('  if (isnan(t) || isnan(h)) {','Falta alguna lectura?');
      add('    oled.print("ERROR");','Avisem que falten dades');
      add('  } else {','Les dues lectures són vàlides');
    }
    const pad=safe?'    ':'  ';
    add(pad+'oled.print("T ");','Etiqueta de temperatura');
    add(pad+'oled.print(t, 0);','Sense decimals');
    add(pad+'oled.print(" C");','Graus Celsius');
    if(both){
      add(pad+'oled.setCursor(0, 24);','Segona línia');
      add(pad+'oled.print("H ");','Etiqueta d’humitat');
      add(pad+'oled.print(h, 0);','Sense decimals');
      add(pad+'oled.print(" %");','Percentatge');
    }
    if(safe)add('  }','Fi de la comprovació');
  }
  add('  oled.display();','Enviem la imatge completa');
  if(hello){
    add('}','Fi de la configuració');
    add('void loop() {','La imatge queda a la pantalla');
  }else add('  delay(2000);','Esperem dos segons');
  add('}','Fi de la volta');
  return lines.join('\n');
}
