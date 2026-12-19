// The same assembled prototype is used throughout the project.
export const houseScenes=[
  {name:'Matí',temp:22,rh:50,soil:65},
  {name:'Migdia',temp:28,rh:45,soil:29},
  {name:'Boira',temp:22,rh:75,soil:20},
  {name:'Tarda',temp:26,rh:70,soil:30},
  {name:'Nit',temp:15,rh:85,soil:60}
];
const lessons=[
  ['Tres lectures, dos sensors','Construirem un hivernacle que ventili i avisi quan cal regar. Primer llegeix la temperatura, la humitat de l’aire i la del sòl cada dos segons. Mostra-les en aquest ordre, separades per comes. Prova «Matí» i «Boira».','Amb «Boira», per què la terra encara pot necessitar aigua? Mesura la teva sonda en terra seca i humida abans d’ajustar map().'],
  ['Cal regar?','Mantén les tres lectures. Fes servir només la humitat del sòl per encendre el semàfor. Per sota del 30 %, vermell. Del 30 % al 59 %, groc. A partir del 60 %, verd.','Canvia només la humitat de l’aire. Comprova que el semàfor no canvia.'],
  ['La finestra del sostre','Conserva el semàfor i afegeix el servo. A partir de 28 °C obre la finestra a 135°. Per sota, tanca-la a 45°. Compara «Migdia» amb «Boira».','Per què el semàfor pot estar vermell tant amb la finestra oberta com tancada?'],
  ['També ventilem amb boira','Afegeix una segona raó per obrir. Ventila a partir de 28 °C o amb una humitat de l’aire del 75 % o més. Mantén els avisos de reg.','Canvia || per &&. Què passa amb «Boira» i «Migdia»?'],
  ['Evitem obrir i tancar contínuament','Obre a partir de 28 °C o del 75 % d’humitat de l’aire. Tanca només a 25 °C o menys i amb una humitat del 65 % o menys. Entremig, conserva la posició anterior.','Prova «Tarda» després de «Matí» i després de «Migdia». Per què una mateixa lectura dona dues posicions?'],
  ['Prova final i avaria','Conserva els dos llindars de ventilació i el semàfor del sòl. Simula una avaria del DHT11. Si falla, escriu ERROR, tanca la finestra i apaga el semàfor. En recuperar el sensor, torna a avaluar les lectures.','Explica a un company què indiquen els tres valors del monitor i demostra quan cal ventilar i regar alhora.']
];
function config(n){
  return {house:true,n,dht:true,soil:true,servo:true,led:true,yellow:true,serial:true,
    pins:'DHT11 D8 · YL-69 AO a A0 · Sensors a 5 V i GND · R D2, Y D3, G D4 · SG90 D9, 5 V externs i GND comú · 9600 bauds'};
}
export const houseParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const data='Cada dos segons, escriu temperatura, humitat de l’aire i humitat del sòl en una línia a 9600 bauds, com ara 22,50,65. A0 va de 900 (0 %) a 300 (100 %).';
const soil='Sòl per sota del 30 %, vermell. Del 30 % al 59 %, groc. Des del 60 %, verd. Si falla el DHT11, escriu ERROR, apaga els llums i tanca a 45°.';
export const houseFinals=[
  {group:25,sensor:config(6),name:'Ventilació en tres posicions',goal:'Adapta l’obertura de la finestra només a la temperatura.',
    instructions:[data,soil,'Per sota de 24 °C, posa el servo a 45°. De 24 a 27 °C, a 90°. A partir de 28 °C, a 135°.']},
  {group:25,sensor:config(7),name:'Protegim les plantes del fred',goal:'Evita que la finestra s’obri en una nit freda i humida.',
    instructions:[data,soil,'Comença a 45°. Per sota de 18 °C tanca sempre a 45°. En cas contrari, obre a 135° des de 28 °C o amb un 75 % d’humitat de l’aire o més.',
      'Tanca també a 25 °C o menys i amb una humitat del 65 % o menys. En la resta de casos conserva la posició anterior.']}
];

export function houseCode({n},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#include "THOSDHT.h"','Llegeix el DHT11 amb la biblioteca inclosa');
  if(n>=2)add('#include <Servo.h>','Controla el servomotor');
  add('THOSDHT aire(8);','Dades del sensor d’aire a D8');
  add('#define sonda A0','Sortida analògica de la sonda de terra');
  if(n>=1){
    add('#define vermell 2','Cal regar');
    add('#define groc 3','Vigila la terra');
    add('#define verd 4','La terra és humida');
  }
  if(n>=2){
    add('Servo finestra;','El braç representa la finestra');
    if(n>=4)add('bool oberta = false;','Recorda la posició entre lectures');
  }
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  if(n>=1)for(const color of ['vermell','groc','verd'])add('  pinMode('+color+', OUTPUT);','Configura el '+color);
  if(n>=2){
    add('  finestra.attach(9);','Controla el servo per D9');
    add('  finestra.write(45);','Comença amb la finestra tancada');
  }
  add('}','Fi de la preparació');
  if(n>=1){
    add('void llum(int color) {','Encén només el color indicat');
    for(const color of ['vermell','groc','verd'])add('  digitalWrite('+color+', color == '+color+');','Controla el '+color);
    add('}','Fi del semàfor');
  }
  add('void loop() {','Actualitza l’hivernacle');
  add('  delay(2000);','Separa les lectures del DHT11');
  if(n>=2){
    add('  pulseInLong(9, HIGH, 25000);','Espera el final d’un impuls del servo');
    add('  delay(3);','Separa la lectura dels impulsos del motor');
  }
  add('  if (!aire.llegir()) {','Comprova si ha fallat el DHT11');
  add('    Serial.println("ERROR");','Avisa que falten dades');
  if(n===5){
    add('    oberta = false;','Esborra la posició anterior');
    add('    finestra.write(45);','Tanca la finestra');
    add('    llum(0);','Apaga tots els llums');
  }
  add('    return;','Torna a provar-ho a la volta següent');
  add('  }','Fi de la comprovació');
  add('  int t = aire.temperatura();','Temperatura en graus Celsius');
  add('  int h = aire.humitat();','Humitat relativa de l’aire');
  add('  int valor = analogRead(sonda);','Llegeix la sonda de terra');
  add('  int terra = map(valor, 900, 300, 0, 100);','Converteix la lectura en percentatge');
  add('  terra = constrain(terra, 0, 100);','Limita el resultat entre 0 i 100');
  if(n>=1){
    add('  if (terra < 30) llum(vermell);','Terra seca');
    add('  else if (terra < 60) llum(groc);','Humitat intermèdia');
    add('  else llum(verd);','Terra humida');
  }
  if(n>=2){
    if(n===2)add('  bool oberta = t >= 28;','Ventila quan fa calor');
    if(n===3)add('  bool oberta = t >= 28 || h >= 75;','N’hi ha prou amb una de les dues condicions');
    if(n>=4){
      add('  if (t >= 28 || h >= 75) oberta = true;','Obre per calor o excés d’humitat');
      add('  if (t <= 25 && h <= 65) oberta = false;','Tanca si es compleixen totes dues condicions');
    }
    add('  if (oberta) finestra.write(135);','Obre la finestra');
    add('  else finestra.write(45);','Tanca la finestra');
  }
  add('  Serial.print(t);','Escriu la temperatura');
  add('  Serial.print(",");','Separa les dades');
  add('  Serial.print(h);','Escriu la humitat de l’aire');
  add('  Serial.print(",");','Separa les dades');
  add('  Serial.println(terra);','Acaba amb la humitat del sòl');
  add('}','Torna a mesurar');
  return lines.join('\n')+'\n';
}

// Each step checks a fresh sensor transaction. Repeating Tarda after both
// opening and closing distinguishes hysteresis from a single threshold.
const routes=[
  [0,2,1],
  [0,1,3,4],
  [0,1,2],
  [0,2,3,1],
  [0,3,1,3,0],
  [0,2,-1,2,3,0],
  [0,3,1,2,-1,2],
  [0,2,4,1,3,-1,3,0]
];
export function checkHouse({n},controls){
  let index=0,frame=null,buffer='',report=null,opened=false,lastAt=null;
  return ({connected,baud,active,reading,garden,cycles,tx,mask,servo})=>{
    if(!connected)return 'Revisa les dues sondes, el semàfor, el servo i la massa comuna.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    const step=routes[n][index],scene=houseScenes[step];
    const hint=step===-1?'Prem «Avaria DHT11».':'Tria «'+scene.name+'».';
    if(!reading||cycles-reading.at>48000000)return 'Espera la lectura del DHT11 a D8.';
    if(frame!==reading.at){
      lastAt=frame;
      frame=reading.at;
      report=null;
      buffer='';
    }
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){report=buffer.trim();buffer=''}
      else buffer=(buffer+String.fromCharCode(byte)).slice(-40);
    }
    if(scene&&controls.offline())return 'Prem «Reconnecta DHT11».';
    if(controls.choice()!==step)return hint;
    const sampled=scene?reading.temp===scene.temp&&reading.rh===scene.rh&&garden[0]===scene.soil:reading.offline;
    if(!sampled)return 'Espera la lectura següent del DHT11.';
    if(cycles-frame<5600000)return 'Comprovant la lectura i les sortides…';
    if(lastAt!==null&&frame-lastAt<31000000)return 'Espera dos segons entre lectures del DHT11.';
    const expected=scene?[scene.temp,scene.rh,scene.soil].join(','):'ERROR';
    if(report!==expected)return 'Revisa el monitor. Esperem '+expected+'.';
    const light=!scene||!n?0:scene.soil<30?4:scene.soil<60?8:16;
    if((mask&28)!==light)return scene?'Revisa el semàfor de la terra.':'Apaga el semàfor quan falla el DHT11.';
    if(n>=2){
      if(!scene||n===7&&scene.temp<18)opened=false;
      else if(scene.temp>=28||n!==2&&scene.rh>=75)opened=true;
      else if(n<4||scene.temp<=25&&scene.rh<=65)opened=false;
      const angle=n===6&&scene?(scene.temp<24?45:scene.temp<28?90:135):opened?135:45;
      if(servo?.target==null||Math.abs(servo.target-angle)>2||Math.abs(servo.angle-angle)>2)
        return 'Revisa la finestra. Esperem '+angle+'° a D9.';
    }
    return ++index===routes[n].length||'Lectura correcta.';
  };
}

export function houseDisplay({n}){
  const get=id=>document.getElementById(id);
  const scene=get('house-scene'),row=get('house-scenes'),windowPane=get('house-pane');
  const temp=get('temp'),rh=get('rh'),soil=get('soil'),state=get('house-state'),water=get('house-water');
  const lamps=get('house-lights').querySelectorAll('circle');
  const buttons=[];
  let offline=false,selected=-2,last='';
  scene.hidden=false;
  row.replaceChildren();
  for(const sample of houseScenes){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=sample.name;
    button.title=sample.temp+' °C · Aire '+sample.rh+' % · Terra '+sample.soil+' %';
    button.onclick=()=>{
      temp.value=sample.temp;
      rh.value=sample.rh;
      soil.value=sample.soil;
      soil.oninput();
      temp.oninput();
    };
    row.append(button);
    buttons.push(button);
  }
  if(n>=5){
    const fault=document.createElement('button');
    fault.type='button';
    fault.textContent='Avaria DHT11';
    fault.setAttribute('aria-pressed','false');
    fault.onclick=()=>{
      offline=!offline;
      fault.textContent=offline?'Reconnecta DHT11':'Avaria DHT11';
      fault.setAttribute('aria-pressed',String(offline));
      temp.oninput();
    };
    row.append(fault);
  }
  return {
    offline:()=>offline,
    choice:()=>offline?-1:selected,
    update(){
      const match=houseScenes.findIndex(s=>s.temp===Number(temp.value)&&s.rh===Number(rh.value)&&s.soil===Number(soil.value));
      selected=match<0?-2:match;
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
      get('house-soil').setAttribute('opacity',Number(soil.value)/100);
      get('house-fog').setAttribute('opacity',Math.max(0,(Number(rh.value)-55)/45));
      get('house-sun').setAttribute('opacity',Math.min(1,Number(temp.value)/30));
      get('house-info').textContent=offline?'DHT11 sense senyal':temp.value+' °C · Aire '+rh.value+' % · Sòl '+soil.value+' %';
    },
    outputs(arm,mask){
      const angle=arm?.target==null?null:Math.round(arm.angle),lights=mask&28;
      const key=angle+'/'+lights;
      if(last===key)return;
      last=key;
      lamps.forEach((lamp,i)=>lamp.setAttribute('opacity',lights&(4<<i)?1:0.14));
      windowPane.setAttribute('transform','rotate('+(-Math.min(90,Math.max(0,(angle??45)-45))*.39)+' 108 28)');
      state.textContent=angle==null?'Finestra sense impulsos':angle<=47?'Finestra tancada':angle>=133?'Finestra oberta':'Finestra a '+angle+'°';
      water.textContent=({0:'Semàfor apagat',4:'Cal regar',8:'Vigila la terra',16:'Terra humida'})[lights]||'Diversos llums encesos';
    }
  };
}
