const base={remote:true,serial:true,pins:'KY-022 · S a D2 · + a 5 V · − a GND   |   R D4 · Y D5 · G D6'};
export const remoteParts=[
  {...base,mode:'hex',name:'Quin codi té cada tecla?',
    goal:'Escriu el programa i prem Simula. Prem A, B i C al comandament virtual. El KY-022 transforma els infrarojos en polsos. IRremote els descodifica i el monitor mostra cada ordre en hexadecimal.',
    extra:'Prova el comandament de l’aula. Anota tres codis a 9600 bauds i adapta els exemples si són diferents. El programa espera el protocol NEC.'},
  {...base,mode:'letters',name:'Del codi a la lletra',
    goal:'Tradueix cada ordre en una lletra. En prémer C, A i B han de sortir les lletres C, A i B al monitor. El prefix 0x indica que el nombre està escrit en hexadecimal.',
    extra:'0x45 equival a 69 en decimal. Què passa si escrius 45 sense el prefix?'},
  {...base,mode:'switch',name:'Encén i apaga el vermell',
    goal:'A encén el vermell i B l’apaga. C conserva l’estat. Prova C amb el llum encès i amb el llum apagat. A partir d’ara mostra el codi hexadecimal de cada tecla al monitor.',
    extra:'Per què el llum continua encès quan deixes de prémer A?'},
  {...base,mode:'color',name:'Un color per tecla',
    goal:'A selecciona el vermell, B el groc i C el verd. Cada ordre encén només el color escollit i apaga els altres dos. Observa els codis al monitor.',
    extra:'Si prems dues vegades la mateixa tecla, ha de canviar el color?'},
  {...base,mode:'toggle',name:'Tres interruptors',
    goal:'Ara cada tecla canvia només el seu llum. Prem-la una vegada per encendre’l i una altra per apagar-lo. Pots tenir els tres llums encesos alhora.',
    extra:'Què passaria si les variables que recorden els llums es creessin dins de loop()?'},
  {...base,mode:'cycle',name:'Un pas per pulsació',
    goal:'Comença en vermell. Cada A avança un color seguint l’ordre vermell, groc, verd i vermell. B torna al vermell i C manté el color. Una pulsació llarga no ha de comptar com diversos passos.',
    extra:'Quin valor dona (2 + 1) % 3? Relaciona el resultat amb el pas del verd al vermell.'}
];

const receive='Fes servir IRremote.hpp i el KY-022 a D2. Llegeix les ordres NEC A (0x45), B (0x46) i C (0x47). Ignora les repeticions d’una pulsació llarga i reprèn la recepció després de cada trama.';
const show='Al monitor a 9600 bauds escriu el codi hexadecimal de cada pulsació, sense prefix i en una línia nova. El semàfor té el vermell a D4, el groc a D5 i el verd a D6.';
export const remoteFinals=[
  {group:58,sensor:{...base,mode:'reverse'},name:'El semàfor reversible',
    goal:'Recorre els tres colors en tots dos sentits amb el comandament.',
    instructions:[receive,show,'Comença en vermell. A avança de vermell a groc, de groc a verd i de verd a vermell. B fa el recorregut invers. C torna al vermell. Mantén un sol color encès.']},
  {group:58,sensor:{...base,mode:'key'},name:'La clau de tres tecles',
    goal:'Obre un pany de llum amb la combinació A, C, B.',
    instructions:[receive,show,'Comença amb el vermell encès. Després d’A i després d’A, C mostra només el groc. Si completes A, C, B mostra només el verd.',
      'Una tecla incorrecta anul·la l’intent i torna al vermell. Després de l’encert, la tecla següent comença un altre intent.']}
];

export function remoteCode({mode},explain){
  const lines=[],add=(code,note)=>lines.push(explain?code+' // '+note:code);
  const lights=!['hex','letters'].includes(mode);
  const colors=['vermell','groc','verd'];
  add('#define DECODE_NEC','Protocol del comandament');
  add('#include <IRremote.hpp>','Biblioteca d’infrarojos');
  if(mode==='toggle')for(const color of colors)add('bool '+color+' = false;','Recordem el llum '+color);
  if(mode==='cycle')add('int color = 0;','0 vermell, 1 groc, 2 verd');
  add('void setup() {','Preparem l’Uno');
  add('  Serial.begin(9600);','Obrim el monitor');
  add('  IrReceiver.begin(2, DISABLE_LED_FEEDBACK);','Rebem per D2');
  if(lights)colors.slice(0,mode==='switch'?1:3).forEach((c,i)=>add('  pinMode('+(4+i)+', OUTPUT);','Sortida del '+c));
  if(mode==='cycle')add('  digitalWrite(4, HIGH);','Comencem en vermell');
  add('}','Fi de la preparació');
  add('void loop() {','Repetim les instruccions');
  add('  if (!IrReceiver.decode()) return;','Esperem una trama completa');
  add('  byte codi = IrReceiver.decodedIRData.command;','Desem l’ordre');
  add('  byte flags = IrReceiver.decodedIRData.flags;','Desem els indicadors');
  add('  IrReceiver.resume();','Preparem la trama següent');
  add('  if (flags & IRDATA_FLAGS_IS_REPEAT) return;','Ignorem les repeticions');
  if(mode==='letters'){
    for(let i=0;i<3;i++)add("  if (codi == 0x4"+(5+i)+") Serial.println('"+'ABC'[i]+"');",'Tecla '+'ABC'[i]);
  }else add('  Serial.println(codi, HEX);','Mostrem l’ordre en hexadecimal');
  if(mode==='switch'){
    add('  if (codi == 0x45) digitalWrite(4, HIGH);','A encén el vermell');
    add('  if (codi == 0x46) digitalWrite(4, LOW);','B apaga el vermell');
  }
  if(mode==='toggle')colors.forEach((c,i)=>add('  if (codi == 0x4'+(5+i)+') '+c+' = !'+c+';','Invertim el '+c));
  if(mode==='cycle'){
    add('  if (codi == 0x45) color = (color + 1) % 3;','A avança un pas');
    add('  if (codi == 0x46) color = 0;','B torna al vermell');
  }
  if(lights&&mode!=='switch')colors.forEach((c,i)=>{
    const value=mode==='toggle'?c:mode==='cycle'?'color == '+i:'codi == 0x4'+(5+i);
    add('  digitalWrite('+(4+i)+', '+value+');','Actualitzem el '+c);
  });
  add('}','Fi de la volta');
  return lines.join('\n');
}
