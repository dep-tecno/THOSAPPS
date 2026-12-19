import {climateControls} from './climate-controls.js?v=uno-20261216-37';

const scenes=[
  {name:'Clar',temp:22,rh:50,rain:0},
  {name:'Calor',temp:32,rh:40,rain:0},
  {name:'Boira',temp:16,rh:80,rain:40},
  {name:'Pluja',temp:18,rh:90,rain:50},
  {name:'Xàfec',temp:13,rh:87,rain:90}
];
const lessons=[
  ['El temps al pati','Cada dos segons, envia la temperatura i la humitat relativa del DHT11 separades per una coma. La gràfica dibuixa el primer valor de cada línia del monitor.','Canvia de «Clar» a «Calor». Quant triga a aparèixer un punt nou?'],
  ['Una placa que es mulla','Afegeix el percentatge de superfície mullada com a tercer valor. A1 passa de 950 amb la placa seca a 150 amb la placa ben molla.','Compara «Boira» i «Pluja». La humitat de l’aire i la de la placa són iguals? La placa no mesura litres de pluja.'],
  ['El semàfor del temps','Amb la placa mullada al 50 % o més, encén només el vermell. En cas contrari, si la humitat de l’aire arriba al 80 %, encén el groc. En la resta de casos, el verd.','A «Pluja» es compleixen dues condicions. Per què té prioritat el vermell?'],
  ['Mínima i màxima','Afegeix la temperatura mínima i la màxima des que has iniciat la simulació. Cada lectura pot establir un rècord nou.','Passa de «Calor» a «Xàfec» i torna a «Clar». Quins dos valors recorda l’estació?'],
  ['La mitjana mòbil','Afegeix la mitjana de les tres últimes temperatures vàlides, sense decimals. Al principi, divideix només pel nombre de lectures disponibles.','Passa de «Calor» a «Boira». Mantén la boira tres lectures i observa com la mitjana s’acosta als 16 °C.'],
  ['Canvi de temperatura i avaria','Afegeix el canvi respecte a l’última temperatura vàlida. Comença amb 0. Si falla el DHT11, escriu ERROR, apaga el semàfor i conserva les dades anteriors.','Desconnecta el DHT11 i canvia d’escenari. En recuperar-lo, comprova amb quina temperatura calcula la diferència.']
];
function config(n){
  return {station:true,n,dht:true,garden:true,rain:true,red:true,yellow:true,green:true,led:true,serial:true,
    pins:'DHT11 a D8 · Placa de pluja AO a A1 · Sensors a 5 V i GND · R D2, Y D3, G D4 i GND · 9600 bauds'};
}
export const stationParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const data='Amb #include "THOSDHT.h" i THOSDHT aire(8), llegeix cada dos segons. Envia temperatura, humitat de l’aire i percentatge de placa mullada (A1 de 950 a 150), seguits del quart valor del repte. Separa els quatre nombres amb comes a 9600 bauds.';
const failure='Si falla el DHT11, escriu només ERROR, apaga els LED i conserva la memòria fins a la propera lectura vàlida.';
export const stationFinals=[
  {group:28,sensor:config(6),name:'L’amplitud tèrmica',goal:'Quina diferència hi ha entre la temperatura més alta i la més baixa de la sessió?',
    instructions:[data,'El quart valor és la màxima menys la mínima. Comença a 0. Exemple de primera línia · 22,50,0,0.',
      'Encén només el verd si la diferència és inferior a 10 °C, el groc de 10 a 14 °C i el vermell a partir de 15 °C.',failure]},
  {group:28,sensor:config(7),name:'Quants ruixats han caigut?',goal:'Compta episodis de pluja encara que la placa es mantingui molla durant moltes lectures.',
    instructions:[data,'El quart valor és el recompte. Comença a 0 i suma un ruixat quan la placa arribi al 50 % o més. No en comptis cap altre fins que baixi del 30 %.',
      'Mentre duri el ruixat, encén només el vermell. Quan no plogui, posa el groc si la humitat de l’aire és del 80 % o més i el verd en la resta de casos.',failure]}
];

export function stationCode({n},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#include "THOSDHT.h"','Biblioteca del DHT11 inclosa a THOSDRUINO');
  add('THOSDHT aire(8);','Dades del sensor a D8');
  if(n>=1)add('const int placa = A1;','Sortida analògica de la placa de pluja');
  if(n>=2){
    add('const int verd = 4;','Ambient sec');
    add('const int groc = 3;','Aire humit');
    add('const int vermell = 2;','Placa mullada');
  }
  if(n>=3){
    add('int minima = 51;','Per sobre dels 50 °C del simulador');
    add('int maxima = -1;','Per sota dels 0 °C del simulador');
  }
  if(n>=4){
    add('int anterior = 0;','Temperatura de la volta anterior');
    add('int penultima = 0;','Temperatura de fa dues voltes');
    add('int mostres = 0;','Nombre de lectures de la mitjana');
  }
  add('void setup() {','Prepara l’estació');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  if(n>=2)for(const c of ['verd','groc','vermell'])add('  pinMode('+c+', OUTPUT);','Prepara el '+c);
  add('}','Fi de la preparació');
  if(n>=2){
    add('void llum(int color) {','Tria un sol LED o apaga’ls amb 0');
    for(const c of ['verd','groc','vermell'])add('  digitalWrite('+c+', color == '+c+');','Controla el '+c);
    add('}','Fi del semàfor');
  }
  add('void loop() {','Registra una nova mostra');
  add('  delay(2000);','Separa les lectures dos segons');
  add('  if (!aire.llegir()) {','Comprova si ha fallat el DHT11');
  add('    Serial.println("ERROR");','Avisa que falta la lectura');
  if(n===5)add('    llum(0);','Apaga el semàfor durant l’avaria');
  add('    return;','Salta aquesta mostra sense desar-la');
  add('  }','Fi de la comprovació');
  add('  int t = aire.temperatura();','Temperatura en graus Celsius');
  add('  int h = aire.humitat();','Humitat relativa de l’aire');
  if(n>=1){
    add('  int valor = analogRead(placa);','Llegeix la placa de pluja');
    add('  int p = map(valor, 950, 150, 0, 100);','Converteix la lectura en percentatge');
    add('  p = constrain(p, 0, 100);','Limita el resultat de 0 a 100');
  }
  if(n>=2){
    add('  if (p >= 50) llum(vermell);','La placa mullada té prioritat');
    add('  else if (h >= 80) llum(groc);','Hi ha molta humitat a l’aire');
    add('  else llum(verd);','Cap dels dos avisos');
  }
  if(n>=3){
    add('  if (t < minima) minima = t;','Desa la temperatura més baixa');
    add('  if (t > maxima) maxima = t;','Desa la temperatura més alta');
  }
  if(n===5){
    add('  int canvi = 0;','A la primera mostra no tenim referència');
    add('  if (mostres > 0) canvi = t - anterior;','Positiu si puja i negatiu si baixa');
  }
  if(n>=4){
    add('  if (mostres < 3) mostres++;','Compta fins a tres mostres');
    add('  int mitjana = (t + anterior + penultima) / mostres;','Divisió entera sense decimals');
    add('  penultima = anterior;','Desplaça la lectura anterior');
    add('  anterior = t;','Recorda la temperatura actual');
  }
  const fields=[['t','Temperatura'],['h','Humitat de l’aire']];
  if(n>=1)fields.push(['p','Placa mullada']);
  if(n>=3)fields.push(['minima','Mínima'],['maxima','Màxima']);
  if(n>=4)fields.push(['mitjana','Mitjana mòbil']);
  if(n===5)fields.push(['canvi','Canvi en graus']);
  fields.forEach(([key,title],i)=>{
    if(i)add('  Serial.print(",");','Separa les dades');
    add('  Serial.'+(i===fields.length-1?'println':'print')+'('+key+');',title);
  });
  add('}','Torna a començar');
  return lines.join('\n')+'\n';
}

// A repeated scene asks for a second, independent sample. -1 interrupts the DHT11.
const routes=[
  [0,1,2], [0,2,3,4], [0,2,3,1], [0,1,4,0],
  [0,1,2,2,2,3], [0,1,-1,2,2,3,4],
  [0,1,3,-1,2,0], [0,2,3,3,2,-1,4,0,3]
];

export function checkStation({n},controls){
  let index=0,completed=null,frame=null,previousAt=null,buffer='',report=null,expected,light,plate;
  let min=Infinity,max=-Infinity,wet=false,showers=0;
  const recent=[];
  // Track every physical sample, including readings while a pupil explores freely.
  function sample({temp:t,rh:h,offline},rain){
    if(offline){expected='ERROR';light=0;return}
    const change=recent.length?t-recent.at(-1):0;
    recent.push(t);
    if(recent.length>3)recent.shift();
    const avg=Math.floor(recent.reduce((a,b)=>a+b,0)/recent.length);
    min=Math.min(t,min);
    max=Math.max(t,max);
    if(!wet&&rain>=50){wet=true;showers++}
    if(rain<30)wet=false;
    const values=[t,h];
    if(n>=1)values.push(rain);
    if(n>=3&&n<=5)values.push(min,max);
    if(n===4||n===5)values.push(avg);
    if(n===5)values.push(change);
    if(n===6)values.push(max-min);
    if(n===7)values.push(showers);
    expected=values.join(',');
    light=n<2?0:n===6?(max-min>=15?4:max-min>=10?8:16):
      (n===7?wet:rain>=50)?4:h>=80?8:16;
  }
  function prompt(){
    const step=routes[n][index];
    if(step!==-1&&controls.offline())return 'Prem «Reconnecta DHT11».';
    if(controls.choice()!==step)return step===-1?'Prem «Avaria DHT11».':'Tria «'+scenes[step].name+'».';
  }
  return ({connected,baud,active,reading,garden,cycles,tx,mask})=>{
    if(!connected)return 'Revisa el DHT11, la placa de pluja i el semàfor.';
    if(reading&&frame!==reading.at){
      previousAt=frame;
      frame=reading.at;
      report=null;
      buffer='';
      plate=garden[1];
      sample(reading,plate);
    }
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){report=buffer.trim();buffer=''}
      else buffer=(buffer+String.fromCharCode(byte)).slice(-64);
    }
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    const hint=prompt(),scene=scenes[routes[n][index]];
    if(hint)return hint;
    if(!reading||cycles-frame>48000000)return 'Espera la lectura del DHT11 a D8.';
    if(frame===completed)return 'Espera una altra lectura.';
    const sampled=scene?reading.temp===scene.temp&&reading.rh===scene.rh&&plate===scene.rain:reading.offline;
    if(!sampled||report===null)return 'Esperant les dades de l’estació…';
    if(previousAt!==null&&frame-previousAt<31000000)return 'Espera dos segons entre lectures.';
    if(report!==expected)return 'Revisa el monitor. Esperem '+expected+'.';
    if((mask&28)!==light)return light?'Revisa el color del semàfor.':'Apaga el semàfor.';
    completed=frame;
    return ++index===routes[n].length||prompt()||'Espera una altra lectura.';
  };
}

export function stationDisplay({n}){
  const controls=climateControls(n,'station',scenes,'rain','Placa');
  const get=id=>document.getElementById('station-'+id);
  const history=[],plot=get('plot');
  function shape(tag,attributes){
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
    plot.append(node);
  }
  function draw(){
    plot.replaceChildren();
    let last=null;
    history.forEach((value,i)=>{
      const x=203+22*i;
      if(value===null){
        shape('path',{d:'M'+(x-3)+' 51l6 8m0 -8l-6 8',stroke:'#ff9886','stroke-width':2});
        last=null;
        return;
      }
      const y=82-value*1.08;
      if(last)shape('line',{x1:last.x,y1:last.y,x2:x,y2:y,stroke:'#ffbe68','stroke-width':2});
      shape('circle',{cx:x,cy:y,r:3.5,fill:'#ffe0a2'});
      last={x,y};
    });
  }
  // Chart the serial output, never the positions of the simulator's sliders.
  function show(line){
    const fields=line?.split(',')??[];
    const [t,h,p,min,max,avg,change]=fields.map(Number);
    const valid=fields.length>=2&&fields.every(f=>/^-?\d+$/.test(f.trim()))&&
      t>=0&&t<=50&&h>=0&&h<=100;
    get('now').textContent=valid?t+' °C':'—';
    get('air').textContent=valid?'Aire · '+h+' %':'Sense dades';
    get('rain').textContent=valid&&p!=null?'Placa · '+p+' %':'';
    get('cloud').setAttribute('opacity',valid&&h>=80?1:.15);
    get('drops').setAttribute('opacity',valid&&p>=50?1:0);
    if(line!=null){
      history.push(valid?t:null);
      if(history.length>12)history.shift();
    }
    draw();
    let info='Esperant el monitor…';
    if(line==='ERROR')info='Error de lectura del DHT11';
    else if(line!=null&&!valid)info='Revisa el format de la línia';
    else if(valid){
      info='Del monitor sèrie';
      if(n===6&&min!=null)info='Amplitud · '+min+' °C';
      else if(n===7&&min!=null)info='Ruixats · '+min;
      else if(max!=null)info='Mín '+min+' · Màx '+max+(avg==null?'':' · Mitj '+avg)+
        (change==null?'':' · Δ '+(change>0?'+':'')+change);
    }
    get('info').textContent=info;
  }
  let buffer='',previous=null;
  show(null);
  return {
    ...controls,
    outputs(mask,tx){
      const lights=mask&28;
      if(lights!==previous){
        previous=lights;
        get('lamp').setAttribute('fill',({4:'#ff6e64',8:'#ffe375',16:'#60efaf'})[lights]||'#40566a');
      }
      for(const byte of tx){
        if(byte===13)continue;
        if(byte===10){show(buffer.trim());buffer=''}
        else buffer=(buffer+String.fromCharCode(byte)).slice(-64);
      }
    }
  };
}
