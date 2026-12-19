const lessons=[
  ['A quina distància és?','El vigilant vol saber a quina distància de la vitrina hi ha el visitant. Mesura els centímetres amb ultrasons i mostra’ls al monitor. Sense eco, escriu 0.','Prem «Treu l’eco». El 0 indica que falta una mesura vàlida. Què passa quan recuperes l’eco?'],
  ['Tres zones a la sala','Encén un sol color. A més de 50 cm, verd. Entre 21 i 50 cm, groc. A 20 cm o menys, vermell. Sense eco, apaga els tres llums.','Compara 51 amb 50 cm i 21 amb 20 cm. A quina zona pertany cada límit?'],
  ['Un avís sonor','Afegeix el brunzidor passiu. Fes-lo sonar a 880 Hz només quan s’encengui el vermell. Conserva els colors i la lectura de distància.','Fes sortir el visitant de la zona vermella. Si el vigilant arriba més tard, com sabrà què ha passat?'],
  ['Una alarma amb memòria','Quan algú arribi a 20 cm o menys, mantén el vermell i el so encara que s’allunyi. Només una nova pulsació de D12 a més de 50 cm pot restablir el verd.','Prem D12 massa a prop i mantén-lo premut mentre t’allunyes. Per què cal deixar-lo anar i tornar a prémer?'],
  ['Silenciar o restablir?','Amb l’alarma activa, una pulsació a 50 cm o menys silencia el so però conserva el vermell. A més de 50 cm, una nova pulsació restableix la vigilància.','Resol l’avís i torna a entrar a la zona vermella. El brunzidor ha de tornar a sonar.'],
  ['Què passa si falla el sensor?','Si es perd l’eco, mostra 0, encén només el groc i fes sonar 440 Hz. Ignora D12 i conserva la memòria de l’alarma. Quan torni l’eco, recupera el funcionament anterior.','Compara una avaria amb una intrusió. Com pots distingir-les sense mirar el monitor?']
];
function config(n){
  return {museum:true,n,serial:true,sonar:true,led:true,yellow:true,button:true,buzz:true,
    pins:'HC-SR04 · TRIG D8, ECHO D9, 5 V i GND · R D2, Y D5, G D4 i GND · Brunzidor + D3, − GND · Polsador D12 a GND · 9600 bauds'};
}
export const museumParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const input='Mesura amb l’HC-SR04. Configura D12 amb INPUT_PULLUP. Escriu una línia per lectura a 9600 bauds. Deixa almenys 60 ms entre impulsos.';
export const museumFinals=[
  {group:27,sensor:config(6),name:'Una visita accessible',goal:'Fes que cada zona es pugui reconèixer pel so sense mirar el semàfor.',
    instructions:[input,'Escriu els centímetres. A més de 50 cm, verd i silenci. De 21 a 50 cm, groc i 440 Hz. A 20 cm o menys, vermell i 880 Hz.',
      'Silencia el so només mentre estigui premut D12. Sense eco, escriu 0 i apaga llums i so. No memoritzis l’alarma.']},
  {group:27,sensor:config(7),name:'El registre del vigilant',goal:'Compta les incidències del dia sense repetir la mateixa cada vegada que llegeixes el sensor.',
    instructions:[input,'Mostra només el total, començant per 0. A més de 50 cm, verd. De 21 a 50 cm, groc. A 20 cm o menys, suma una incidència i activa el vermell amb 880 Hz.',
      'Mantén l’avís sense sumar-ne cap més fins a una nova pulsació de D12 a més de 50 cm. Llavors torna al verd i conserva el total.',
      'Sense eco, encén només el groc amb 440 Hz. Ignora D12 i conserva l’alarma i el total fins que torni l’eco.']}
];

export function museumCode({n},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('const int trig = 8;','Envia l’impuls d’ultrasons');
  add('const int eco = 9;','Rep la resposta del sensor');
  add('const int boto = 12;','Polsador del vigilant');
  if(n>=1){
    add('const int verd = 4;','Zona de visita');
    add('const int groc = 5;','Zona de precaució');
    add('const int vermell = 2;','Zona protegida');
  }
  if(n>=2)add('const int so = 3;','Brunzidor passiu');
  if(n>=3){
    add('bool alarma = false;','Recorda si hi ha una incidència pendent');
    add('bool anterior = false;','Recorda si el botó estava premut');
  }
  if(n>=4)add('bool silenci = false;','El vigilant encara no ha silenciat l’avís');
  add('void setup() {','Prepara la sala una vegada');
  add('  Serial.begin(9600);','Obre la comunicació amb el monitor');
  add('  pinMode(trig, OUTPUT);','Controla l’emissor');
  add('  pinMode(eco, INPUT);','Llegeix el receptor');
  add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna de D12');
  if(n>=1)for(const color of ['verd','groc','vermell'])add('  pinMode('+color+', OUTPUT);','Prepara el '+color);
  add('}','Fi de la preparació');
  add('int distancia() {','Mesura la distància al visitant');
  add('  digitalWrite(trig, LOW);','Comença amb el senyal baix');
  add('  delayMicroseconds(2);','Espera dos microsegons');
  add('  digitalWrite(trig, HIGH);','Inicia l’impuls');
  add('  delayMicroseconds(10);','Mantén-lo deu microsegons');
  add('  digitalWrite(trig, LOW);','Acaba l’impuls');
  add('  unsigned long t = pulseInLong(eco, HIGH, 30000);','Mesura l’eco fins a 30 ms');
  add('  return (t + 29) / 58;','Arrodoneix els cm o retorna 0 sense eco');
  add('}','Fi de la mesura');
  add('void loop() {','Vigila la vitrina contínuament');
  add('  int cm = distancia();','Obté una nova lectura');
  add('  Serial.println(cm);','Envia els centímetres al monitor');
  if(n>=1){
    add('  bool prop = cm > 0 && cm <= 20;','Descarta el 0 i comprova la zona protegida');
    if(n>=3){
      add('  bool premut = digitalRead(boto) == LOW;','En prémer, D12 va a GND');
      add('  bool nou = premut && !anterior;','Detecta una pulsació nova');
      add('  anterior = premut;','Desa l’estat per a la volta següent');
      add('  if (prop) alarma = true;','Recorda la incidència');
      if(n>=4)add('  if (nou && alarma && cm > 0 && cm <= 50) silenci = true;','Silencia sense esborrar');
      add('  if (nou && cm > 50) {','El vigilant confirma que la zona és lliure');
      add('    alarma = false;','Esborra la incidència pendent');
      if(n>=4)add('    silenci = false;','Prepara el proper avís sonor');
      add('  }','Fi de la confirmació');
    }
    const red=n>=3?'alarma':'prop';
    add('  int color = 0;','Comença amb tots els llums apagats');
    if(n===5)add('  if (cm == 0) color = groc;','Dona prioritat a la falta d’eco');
    add('  '+(n===5?'else ':'')+'if ('+red+') color = vermell;',n>=3?'Mantén visible la incidència':'Algú és massa a prop');
    add('  else if (cm > 50) color = verd;','Distància suficient');
    add('  else if (cm > 0) color = groc;','Cal anar amb compte');
    for(const c of ['verd','groc','vermell'])add('  digitalWrite('+c+', color == '+c+');','Encén el '+c+' si és el color triat');
    if(n>=2){
      if(n===5)add('  if (cm == 0) tone(so, 440);','Avís greu de falta d’eco');
      add('  '+(n===5?'else ':'')+'if ('+red+(n>=4?' && !silenci':'')+') tone(so, 880);','Avís agut de proximitat');
      add('  else noTone(so);','Atura el brunzidor');
    }
  }
  add('  delay(70);','Separa els impulsos del sensor');
  add('}','Torna a mesurar');
  return lines.join('\n')+'\n';
}

const RED=4,YELLOW=32,GREEN=16;
const colours={[RED]:'Vermell',[YELLOW]:'Groc',[GREEN]:'Verd',0:'Apagat'};
// Each checkpoint describes distance, observed LED, tone, D12 and optional serial count.
const far=[80,GREEN],near=[20,RED,880],remember=[80,RED,880],fault=[null,YELLOW,440];
const press=(cm,light,hz=0,count)=>[[cm,light,hz,true,count],[cm,light,hz,false,count]];
const routes=[
  [[80,0],[50,0],[10,0],[null,0],[10,0]],
  [far,[51,GREEN],[50,YELLOW],[21,YELLOW],[20,RED],[null,0],[20,RED]],
  [far,[21,YELLOW],near,[10,RED,880],[null,0],[10,RED,880],far],
  [far,near,...press(20,RED,880),remember,...press(80,GREEN)],
  [far,near,...press(20,RED),[50,RED],[80,RED],...press(80,GREEN),near],
  [far,fault,far,near,...press(20,RED),fault,...press(null,YELLOW,440),[20,RED],
    [80,RED],...press(80,GREEN),near,fault,near],
  [far,[50,YELLOW,440],[50,YELLOW,0,true],[50,YELLOW,440],
    near,[20,RED,0,true],near,[null,0],near,far],
  [[80,GREEN,0,false,0],[50,YELLOW,0,false,0],[20,RED,880,false,1],
    ...press(20,RED,880,1),[80,RED,880,false,1],[10,RED,880,false,1],
    [null,YELLOW,440,false,1],...press(null,YELLOW,440,1),[10,RED,880,false,1],
    [80,RED,880,false,1],...press(80,GREEN,0,1),[20,RED,880,false,2],
    [80,RED,880,false,2],...press(80,GREEN,0,2)]
];
export function checkMuseum({n}){
  let index=0,buffer='',since=null,matches=0;
  const reset=()=>{since=null;matches=0;buffer=''};
  return ({connected,valid,active,baud,reading,mask,cycles,tx,hz,held})=>{
    if(!connected)return 'Revisa l’HC-SR04, D12, el semàfor i el brunzidor.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    if(!valid)return 'Configura D12 amb INPUT_PULLUP.';
    if(!reading||cycles-reading.at>16000000)return 'Comprova TRIG a D8 i ECHO a D9.';
    const [cm,light,tone=0,down=false,count]=routes[n][index];
    if(reading.cm!==cm){
      reset();
      if(cm===null)return 'Prem «Treu l’eco».';
      if(reading.cm===null)return 'Prem «Recupera l’eco».';
      return 'Situa el visitant a '+cm+' cm.';
    }
    if(!!(held&16)!==down){
      reset();
      return down?'Mantén premut D12.':'Deixa anar D12.';
    }
    since??=cycles;
    const value=count??cm??0;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){matches=buffer.trim()===String(value)?matches+1:0;buffer=''}
      else buffer=(buffer+String.fromCharCode(byte)).slice(-32);
    }
    if(cycles-since<4800000)return 'Comprovant la sala…';
    if(matches<2)return 'Revisa el monitor. Esperem '+value+'.';
    if((mask&(RED|YELLOW|GREEN))!==light)return 'Revisa el semàfor. Estat esperat · '+colours[light]+'.';
    if(Math.abs(hz-tone)>tone*.035)return tone?'Revisa el so. Calen '+tone+' Hz.':'Apaga el brunzidor amb noTone().';
    reset();
    return ++index===routes[n].length||'Correcte';
  };
}

export function museumDisplay(){
  const el=id=>document.getElementById('museum-'+id);
  const buttons=[];
  for(const cm of [80,51,50,21,20,10]){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=cm+' cm';
    button.onclick=()=>{
      const slider=document.getElementById('distance');
      slider.value=cm;
      slider.oninput();
    };
    el('scenes').append(button);
    buttons.push([cm,button]);
  }
  el('scene').hidden=false;
  let previous='';
  return {
    visitor(cm){
      for(const [d,b] of buttons){
        b.setAttribute('aria-pressed',String(cm===d));
        b.disabled=cm===null;
      }
      el('visitor').setAttribute('visibility',cm==null?'hidden':'visible');
      const x=83+Math.min(cm,80)*1.6+Math.max(0,cm-80)*.14;
      el('visitor').setAttribute('transform','translate('+x+' 0)');
      el('range').textContent=cm===null?'Sense eco':cm+' cm';
    },
    outputs(mask,hz){
      const lights=mask&(RED|YELLOW|GREEN);
      const key=lights+'/'+hz;
      if(key===previous)return;
      previous=key;
      const colour=({[RED]:'#ff776e',[YELLOW]:'#ffdc73',[GREEN]:'#65efbc'})[lights]||'#aec6d7';
      el('beacon').setAttribute('fill',colour);
      el('state').setAttribute('fill',colour);
      el('state').textContent=colours[lights]??'Revisa els LED';
      el('sound').textContent=hz?Math.round(hz)+' Hz':'Silenci';
      el('waves').setAttribute('visibility',hz?'visible':'hidden');
    }
  };
}
