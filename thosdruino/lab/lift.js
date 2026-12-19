const lessons=[
  ['Un vaixell al canal','El semàfor és per als cotxes. Encén el verd si el vaixell és a més de 30 cm i el groc si és a 30 cm o menys. Sense eco, encén el vermell. Mostra els centímetres al monitor o 0 si falta l’eco.','Prova 31 cm i 30 cm. Per què una lectura de 0 no vol dir que el vaixell ja sigui sota el pont?'],
  ['La calçada és lliure?','El groc demana atenció. Quan hagis comprovat que no hi ha cotxes, mantén premut D12 per posar el semàfor en vermell. En deixar-lo anar, torna al groc. El monitor continua mostrant els centímetres.','Prem D12 amb el vaixell lluny. Per què el botó no canvia el semàfor?'],
  ['Autoritzem el pas','Amb el pont abaixat a 45°, acosta el vaixell fins al groc. Prem D12 per tallar el trànsit i alçar el pont a 135°. Mantén-lo alçat fins als 50 cm. Sense eco, conserva la posició i encén el vermell. Mostra l’angle.','Mantén premut D12 abans que arribi el vaixell. Per què cal deixar-lo anar i tornar a prémer?'],
  ['Un avís abans de pujar','Quan confirmis amb D12, encén el vermell i fes sonar 440 Hz durant un segon abans de pujar. Si durant l’avís el vaixell supera els 30 cm o es perd l’eco, anul·la l’obertura. Mostra l’angle.','Treu l’eco mentre sona el brunzidor. Recupera’l i comprova si et cal una altra autorització.'],
  ['Dos segons de marge','Per abaixar el pont, exigeix dos segons seguits a 50 cm o més. Si el vaixell torna o es perd l’eco, torna a comptar des de zero. Mantén el vermell fins que el pont sigui a baix. Mostra l’angle.','Què passaria si féssim servir delay(2000) sense tornar a llegir el sensor?'],
  ['El recompte del port','Coordina els cinc components. Compta un pas només quan el pont torni a baixar després d’obrir-se. Mostra el total en comptes de l’angle. Completa dos passos sense comptar dues vegades el mateix vaixell.','Prova què passa si es perd l’eco amb el pont alçat. Quin valor manté el comptador?']
];
function config(n){
  const button=n>=1,servo=n>=2,buzz=n>=3;
  return {lift:true,n,serial:true,sonar:true,led:true,yellow:true,button,servo,buzz,
    pins:['HC-SR04 · TRIG D8, ECHO D9, 5 V i GND','R D2, Y D5, G D4, GND',button?'D12 a GND':'',
      servo?'SG90 · D10, 5 V externs i GND comú':'',buzz?'Brunzidor + D3, − GND':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const liftParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const approach='Comença a 45° en verd. A 30 cm o menys, posa el groc. Una nova pulsació a D12 (INPUT_PULLUP) posa el vermell i inicia l’avís. Si el vaixell s’allunya abans de pujar, anul·la l’avís.';
const passage='Després de l’avís, apaga el so i puja a 135°. Mantén el vermell fins que el pont torni a baix. Sense eco, cancel·la l’avís, conserva la posició i posa només el vermell.';
export const liftFinals=[
  {group:24,sensor:config(6),name:'La sirena de dues notes',goal:'Programa dues notes consecutives abans de moure el pont.',
    instructions:[approach,'Fes sonar 440 Hz durant un segon i 880 Hz durant el segon següent.',passage,'A partir de 50 cm, baixa a 45° i torna al verd. Escriu l’angle a cada lectura en línies a 9600 bauds.']},
  {group:24,sensor:config(7),name:'Port en manteniment',goal:'Després de dos passos complets, tanca el canal fins que es reiniciï el programa.',
    instructions:[approach,'Fes un avís de 440 Hz durant un segon.',passage,'Baixa a 45° després de dos segons seguits a 50 cm o més. Escriu el total de passos complets a cada lectura a 9600 bauds.',
      'A partir del segon pas, mantén el pont abaixat, el vermell encès i el brunzidor apagat. No admetis noves autoritzacions.']}
];

export function liftCode({n,servo,button,buzz},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(servo){
    add('#include <Servo.h>','Incorpora la biblioteca Servo');
    add('Servo pont;','Mou el tauler del pont');
    add('int angle = 45;','Comença amb el pont abaixat');
    add('bool anterior = false;','Recorda el botó a la volta anterior');
  }
  add('#define trig 8','Envia l’impuls al sensor');
  add('#define eco 9','Rep l’eco');
  add('#define vermell 2','Atura els cotxes');
  add('#define groc 5','Avisa els conductors');
  add('#define verd 4','Permet el pas dels cotxes');
  if(button)add('#define boto 12','Confirma que la calçada és lliure');
  if(buzz){
    add('#define so 3','Brunzidor passiu');
    add('bool avis = false;','Indica si sona l’avís');
    add('unsigned long iniciAvis;','Instant en què comença l’avís');
  }
  if(n>=4){
    add('bool comptant = false;','Indica si el canal s’està buidant');
    add('unsigned long iniciMarge;','Inici dels dos segons de marge');
  }
  if(n===5)add('int passos = 0;','Nombre de passos complets');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  add('  pinMode(trig, OUTPUT);','Envia el senyal');
  add('  pinMode(eco, INPUT);','Llegeix la resposta');
  for(const color of ['vermell','groc','verd'])add('  pinMode('+color+', OUTPUT);','Configura el '+color);
  if(button)add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna');
  if(servo){
    add('  pont.attach(10);','Controla el servo per D10');
    add('  pont.write(angle);','Abaixa el pont');
  }
  add('}','Fi de la preparació');
  add('int distancia() {','Mesura la distància al vaixell');
  add('  digitalWrite(trig, LOW);','Comença a zero');
  add('  delayMicroseconds(2);','Espera dos microsegons');
  add('  digitalWrite(trig, HIGH);','Inicia l’impuls');
  add('  delayMicroseconds(10);','Mantén-lo deu microsegons');
  add('  digitalWrite(trig, LOW);','Acaba l’impuls');
  add('  unsigned long t = pulseInLong(eco, HIGH, 30000);','Espera l’eco fins a 30 ms');
  add('  return (t + 29) / 58;','Torna els cm arrodonits o 0 sense eco');
  add('}','Fi de la mesura');
  add('void llum(int color) {','Encén només el color triat');
  for(const color of ['vermell','groc','verd'])add('  digitalWrite('+color+', color == '+color+');','Controla el '+color);
  add('}','Fi del semàfor');
  add('void loop() {','Actualitza el pont');
  add('  int cm = distancia();','Llegeix el sensor');
  add('  bool prop = cm > 0 && cm <= 30;','Distingeix una arribada de la falta d’eco');
  if(button)add('  bool premut = digitalRead(boto) == LOW;','LOW indica que premem');
  if(servo){
    add('  bool nou = premut && !anterior;','Detecta una nova pulsació');
    add('  anterior = premut;','Recorda la lectura');
    if(buzz){
      add('  if (nou && prop && angle == 45 && !avis) {','Accepta l’autorització');
      add('    llum(vermell);','Talla el trànsit');
      add('    avis = true;','Inicia l’avís');
      add('    iniciAvis = millis();','Desa l’instant inicial');
      add('    tone(so, 440);','Fes sonar la nota la');
      add('  }','Fi de l’autorització');
      add('  if (avis && (!prop || millis() - iniciAvis >= 1000)) {','Anul·la o acaba l’avís');
      add('    noTone(so);','Atura el brunzidor');
      add('    avis = false;','Acaba l’avís');
      add('    if (prop) angle = 135;','Puja només si el vaixell encara hi és');
      add('  }','Fi de l’avís');
    }else{
      add('  if (nou && prop) {','Confirma el pas del vaixell');
      add('    llum(vermell);','Atura els cotxes abans de pujar');
      add('    angle = 135;','Prepara l’obertura');
      add('  }','Fi de l’autorització');
    }
    if(n>=4){
      add('  if (cm < 50) comptant = false;','Anul·la el marge també si falta l’eco');
      add('  if (angle == 135 && cm >= 50 && !comptant) {','El vaixell s’ha allunyat');
      add('    iniciMarge = millis();','Comença a mesurar el marge');
      add('    comptant = true;','Evita reiniciar el temps a cada volta');
      add('  }','Fi de la comprovació');
      add('  if (comptant && millis() - iniciMarge >= 2000) {','Dos segons seguits amb el canal lliure');
      add('    comptant = false;','Atura el recompte del temps');
    }else add('  if (angle == 135 && cm >= 50) {','El vaixell s’ha allunyat');
    add('    angle = 45;','Recupera la posició inicial');
    add('    pont.write(angle);','Abaixa el tauler');
    add('    delay(350);','Mantén el vermell durant la baixada');
    if(n===5)add('    passos++;','Suma el pas acabat');
    add('    return;','Torna a mesurar abans de donar pas als cotxes');
    add('  }','Fi del tancament');
    add('  pont.write(angle);','Mantén l’angle decidit');
  }
  const stop=servo?' || angle == 135'+(buzz?' || avis':''):button?' || (prop && premut)':'';
  add('  if (cm == 0'+stop+') llum(vermell);','Atura el trànsit si falta l’eco'+(n?' o el pas està tallat':''));
  add('  else if (prop) llum(groc);','El vaixell espera');
  add('  else llum(verd);','Permet circular');
  const output=n===5?'passos':servo?'angle':'cm';
  add('  Serial.println('+output+');','Mostra '+(n===5?'el total':servo?'l’angle':'els centímetres'));
  add('  delay(70);','Separa els impulsos del sensor');
  add('}','Torna a mesurar');
  return lines.join('\n')+'\n';
}

const RED=4,YELLOW=32,GREEN=16;
export function liftDisplay({servo:hasServo}){
  const get=id=>document.getElementById('lift-'+id);
  const scene=get('scene'),deck=get('deck'),boat=get('boat'),state=get('state'),detail=get('detail');
  const lamps=get('lamps').querySelectorAll('circle');
  let distance='',last='';
  scene.hidden=false;
  return {
    boat(cm){
      distance=cm==null?'Sense eco':cm+' cm';
      boat.setAttribute('visibility',cm==null?'hidden':'visible');
      const approach=1-Math.sqrt((cm??400)/400);
      boat.setAttribute('transform','translate('+(145+73*approach)+' '+(100+12*approach)+') scale('+(0.42+0.58*approach)+')');
      last='';
    },
    outputs(servo,mask,hz){
      const angle=Math.round(servo?.angle??45),lights=mask&(RED|YELLOW|GREEN);
      const key=[angle,lights,hz,distance,servo?.target].join('/');
      if(key===last)return;
      last=key;
      lamps.forEach((lamp,i)=>lamp.setAttribute('opacity',lights&[RED,YELLOW,GREEN][i]?1:0.16));
      deck.setAttribute('transform','rotate('+(-Math.max(0,Math.min(90,angle-45))*0.28)+' 124 78)');
      state.textContent=!hasServo?(lights===RED?'Atura’t':lights===YELLOW?'Atenció':lights===GREEN?'Pas lliure':'Semàfor'):
        servo?.target==null?'Sense impulsos':angle<=47?'Pont abaixat':angle>=133?'Pont alçat':'En moviment';
      detail.textContent=distance+(hz?' · '+hz+' Hz':'');
    }
  };
}

// cm, lamp, expected arm angle, optional action and completed passages.
function route(n){
  if(n===0)return [[80,GREEN],[30,YELLOW],[31,GREEN],[null,RED],[20,YELLOW]];
  if(n===1)return [[80,GREEN],[80,GREEN,0,'hold'],[80,GREEN],[30,YELLOW],[30,RED,0,'hold'],[30,YELLOW],[null,RED]];
  const rows=[[80,GREEN,45]];
  for(let i=0;i<([5,7].includes(n)?2:1);i++){
    const near=i?20:30;
    rows.push([near,YELLOW,45,'',i],[near,RED,135,'open',i]);
    if(!i)rows.push([40,RED,135],[null,RED,135],[40,RED,135]);
    rows.push([50,n===7&&i?RED:GREEN,45,'close',i+1]);
  }
  if(n===7)rows.push([20,RED,45,'',2],[20,RED,45,'hold',2]);
  return rows;
}

export function checkLift({n,servo:hasServo,button,buzz}){
  const rows=route(n),margin=n===4||n===5||n===7,warning=n===6?2000:1000;
  let index=0,buffer='',since=null,matches=0,failed='',pressedAt=null,soundAt=null,second=false;
  const fail=text=>failed=text+' Prem Reinicia.';
  const reset=()=>{since=null;matches=0;buffer='';pressedAt=null;soundAt=null;second=false};
  return ({connected,valid,active,baud,reading,mask,cycles,tx,hz,held,servo})=>{
    if(failed)return failed;
    if(!connected)return 'Revisa el sensor, el semàfor i la resta de connexions.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    if(button&&!valid)return 'Configura D12 amb INPUT_PULLUP.';
    const [cm,light,angle,action,total=0]=rows[index];
    const down=!!(held&16),lights=mask&(RED|YELLOW|GREEN),ms=cycles/16000;
    const at=value=>servo?.target!=null&&Math.abs(servo.target-value)<=2&&Math.abs(servo.angle-value)<=2;
    if(!reading||cycles-reading.at>16000000)return 'Comprova TRIG a D8 i ECHO a D9.';
    if(hasServo&&servo?.angle>48&&(lights&GREEN)&&ms>450)return fail('Mantén el vermell fins que el pont sigui a baix.');
    if(reading.cm!==cm){
      reset();
      if(cm===null)return 'Prem «Treu l’eco».';
      if(reading.cm===null)return 'Recupera l’eco.';
      return 'Situa el vaixell a '+cm+' cm.';
    }
    if(action==='hold'&&!down){reset();return 'Mantén premut D12.'}
    if(action==='open'){
      if(pressedAt===null){
        if(!down)return 'Confirma amb D12. Mantén-lo premut.';
        pressedAt=ms;
      }
      if(buzz){
        if(soundAt===null){
          if(Math.abs(hz-440)<=15)soundAt=ms;
          else if(ms-pressedAt>300)return fail('Falta l’avís de 440 Hz abans de pujar.');
          else return 'Mantén premut D12.';
        }
        const dt=ms-soundAt;
        if(lights!==RED)return fail('Talla el trànsit abans de l’avís.');
        if(dt<warning-55&&!at(45))return fail('Espera que acabi l’avís abans de pujar.');
        if(dt>100&&dt<940&&Math.abs(hz-440)>15)return fail('Mantén els 440 Hz durant un segon.');
        if(n===6&&dt>1130&&dt<1940){
          if(Math.abs(hz-880)>22)return fail('La segona nota ha de ser de 880 Hz.');
          second=true;
        }
        if(dt<warning-55)return down?'Deixa anar D12.':'Escolta l’avís.';
        if(n===6&&!second)return fail('Falta la segona nota.');
        if(dt>warning+260&&(hz||servo?.target<133))return fail('Acaba l’avís i puja el pont.');
      }
      if(!buzz&&ms-pressedAt<150)return 'Mantén premut D12.';
      if(down)return 'Deixa anar D12.';
    }else if(down&&action!=='hold')return 'Deixa anar D12.';
    since??=ms;
    const elapsed=ms-since;
    if(action==='close'&&margin&&elapsed<1940){
      if(!at(135)||lights!==RED)return fail('Espera dos segons seguits amb el canal lliure.');
      return 'Compta dos segons amb el canal lliure.';
    }
    const message=n<2?cm??0:n===5||n===7?total:angle;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){matches=buffer.trim()===String(message)?matches+1:0;buffer=''}
      else buffer=(buffer+String.fromCharCode(byte)).slice(-32);
    }
    if(elapsed<260||action==='close'&&elapsed<(margin?2450:460))return 'Comprovant el pas…';
    if(hasServo&&!at(angle))return 'Revisa el pont. Esperem '+angle+'° a D10.';
    if(lights!==light)return 'Revisa el semàfor de la carretera.';
    if(hz)return 'Comprova que el brunzidor s’aturi.';
    if(matches<2)return 'Comprova el monitor. Esperem '+message+'.';
    reset();
    return ++index===rows.length||'Pas correcte.';
  };
}
