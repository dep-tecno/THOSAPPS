const base={gpioLab:true,dimmer:true,pins:'GPIO34 ← cursor de 10 kΩ entre GND i 3,3 V · GPIO4 → 330 Ω → LED → GND'};
export const dimmerParts=[
  {...base,mode:'read',serial:true,name:'Llegim el potenciòmetre',
    goal:'Mou el cursor i compara la lectura del monitor sèrie a 0 %, 50 % i 100 %. El convertidor analògic digital (ADC) de 12 bits distingeix 4096 valors.',
    extra:'L’escala virtual és ideal, de 0 a 4095. A la placa els extrems poden saturar i la lectura pot fluctuar. No connectis el cursor a 5 V.'},
  {...base,mode:'threshold',name:'Un interruptor a mig camí',
    goal:'Encén el LED quan la lectura arribi a 2048. Compara el punt mitjà amb la posició just anterior. Amb digitalWrite només tens dos estats.',
    extra:'El GPIO34 només és d’entrada. Què passa si canvies el llindar a 3072?'},
  {...base,mode:'fixed',name:'Un quart de llum',
    goal:'Aplica un valor PWM de 64 al GPIO4. Comprova que el LED manté la mateixa intensitat encara que moguis el potenciòmetre.',
    extra:'La modulació per amplada de polsos (PWM) encén i apaga el LED molt de pressa. Amb 64 de 255 està encès aproximadament un quart del temps. Prova 128 i 255.'},
  {...base,mode:'scale',name:'Llum a mida',
    goal:'Regula la brillantor amb el potenciòmetre. Passa de 4096 lectures possibles a 256 nivells PWM dividint per 16. Compara el mínim, el centre i el màxim.',
    extra:'La divisió entera descarta els decimals. Quina és la primera lectura que dona un valor PWM d’1?'}
];
export const dimmerFinals=[
  {group:46,sensor:{...base,mode:'reverse'},name:'Regulador invers',
    goal:'Fes que la llum disminueixi quan augmentes la lectura.',
    instructions:['Llegeix el GPIO34 i regula el LED al GPIO4 amb PWM.',
      'A 0 % cal la intensitat màxima (255). A 100 % el LED s’ha d’apagar (0).',
      'Fes una transició proporcional. A mig recorregut el valor ha de ser aproximadament 128.']},
  {group:46,sensor:{...base,mode:'zones'},name:'Tres nivells de llum',
    goal:'Converteix el recorregut del potenciòmetre en un selector de tres intensitats.',
    instructions:['Llegeix el GPIO34 contínuament. De 0 a 1023, mantén el LED del GPIO4 apagat.',
      'De 1024 a 3071, fixa el valor PWM a 96.',
      'De 3072 a 4095, aplica la intensitat màxima. Comprova els dos límits en tots dos sentits.']}
];

export function dimmerCode({mode},explain){
  const lines=[];
  const add=(code,note)=>lines.push(explain?code+' // '+note:code);
  const read=mode==='read',fixed=mode==='fixed';
  if(!fixed)add('const int cursor = 34;','Entrada analògica');
  if(!read)add('const int led = 4;','Sortida per al LED');
  add('void setup() {','Preparem la placa');
  if(read)add('  Serial.begin(9600);','Obrim el port sèrie');
  else add('  pinMode(led, OUTPUT);','Sortida GPIO4');
  add('}','Fi de la configuració');
  add('void loop() {','Repetim les ordres');
  if(!fixed)add('  int valor = analogRead(cursor);','Llegim de 0 a 4095');
  if(read){
    add('  Serial.println(valor);','Una lectura per línia');
    add('  delay(100);','Deu lectures per segon');
  }else if(mode==='threshold'){
    add('  digitalWrite(led, valor >= 2048);','Encenem a partir de la meitat');
  }else if(fixed){
    add('  analogWrite(led, 64);','Un quart del temps encès');
  }else{
    add('  int llum = valor / 16;','Convertim a 0–255');
    add('  analogWrite(led, llum);','Ajustem la brillantor');
  }
  add('}','Tornem al principi');
  return lines.join('\n');
}
