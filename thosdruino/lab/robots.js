import {explorerFunctions,explorerLoop,drawJunction} from './explorer.js?v=uno-20261216-42';
import {routeGlobals,routeLoop,drawGrid} from './route.js?v=uno-20261216-42';
import {escortGlobals,escortLoop,drawCart,drawLane} from './escort.js?v=uno-20261216-42';
import {deliveryGlobals,deliveryLoop} from './delivery.js?v=uno-20261216-42';
import {arena,width,height} from './rover-model.js?v=uno-20261216-42';

const line=[
  ['Dues rodes i un xassís','Fes avançar les dues rodes a PWM 150 durant un segon i atura-les dins la zona verda. El motor A és l’esquerre, vist des del robot.','Canvia només la velocitat de la roda dreta. Cap a quin costat es desvia?'],
  ['Frena a la franja','Avança fins que el KY-033 de la part davantera detecti el negre. Atura les dues rodes. El monitor ha de passar de 0 a 1.','El punt de la punta representa el lector. Per què s’atura abans que les rodes toquin la franja?'],
  ['La tercera parada','Travessa dues franges i atura’t a la tercera. Compta només el canvi de blanc a negre i mostra el recompte.','Què passaria si sumessis 1 a cada volta del programa mentre el lector veu negre?'],
  ['Seguim una vora','Segueix la vora superior de la cinta durant 4,7 s. Sobre negre gira una mica a l’esquerra. Sobre blanc, a la dreta. Atura’t a la zona verda.','Observa el rastre i els valors del monitor. Per què alternen el 0 i l’1?'],
  ['Corbes en essa','Separa la velocitat base de la correcció. Fes que el robot segueixi les corbes durant 5,1 s i s’aturi a la zona verda.','Redueix la correcció de 55 a 10. En quin revolt perd la vora?'],
  ['Una meta ampla','Segueix la pista fins a detectar negre durant 250 ms seguits. Així distingiràs la meta de les correccions breus i podràs aturar-te sense saber la durada del trajecte.','Quina diferència hi ha entre comptar el temps sobre negre i esperar amb delay()?']
];
const sonar=[
  ['Frenada automàtica','Mesura la distància des del frontal amb l’HC-SR04. Avança a PWM 150 i atura’t quan quedin 25 cm o menys. Sense eco, atura els motors.','Compara la xifra del monitor amb la longitud del feix frontal.'],
  ['Aproximació suau','Avança a PWM 180. A 45 cm o menys redueix a 80 i atura’t quan quedin 15 cm.','Quants centímetres avança el robot entre dues mesures a cada velocitat?'],
  ['Guarda la distància','Comences massa a prop. A menys de 18 cm fes marxa enrere. Per sobre de 22 cm avança. Entre 18 i 22 cm queda’t quiet.','Per què un marge de distància evita correccions contínues?'],
  ['Un gir de 90°','Avança fins a 12 cm de la paret. Fes un quart de volta a la dreta amb les rodes en sentits oposats i atura’t mirant avall.','El gir depèn del xassís. Ajusta la durada i observa l’angle final.'],
  ['Sortim del carreró','Gira a la dreta davant la primera paret i continua avançant. Atura’t a 12 cm de la segona. Recorda quants girs has fet.','Per què cal tornar a mesurar la distància després de girar?'],
  ['Esquiva i continua','A la primera paret gira a la dreta. A la segona, a l’esquerra. Continua cap a la dreta de la pantalla i frena a 12 cm de la paret final.','Com podries canviar la seqüència si l’obstacle fos a l’altra banda?']
];
function config(robot,n){
  return {robot,n,serial:true,pins:'L298N · Esquerra A 3/6/7 · Dreta B 11/4/5 (EN/IN/IN) · '+
    (robot==='line'?'KY-033 S a D9':'HC-SR04 TRIG D8, ECHO D9')+' · 9600 bauds'};
}
const parts=(robot,lessons)=>lessons.map(([name,goal,extra],n)=>({...config(robot,n),name,goal,extra}));
export const lineParts=parts('line',line),sonarParts=parts('sonar',sonar);
const drive='Al L298N, ENA, IN1 i IN2 van a D3, D6 i D7. ENB, IN3 i IN4 van a D11, D4 i D5. Per avançar posa la primera entrada de cada parella a HIGH i la segona a LOW.';
const eye='Llegeix el KY-033 a D9. HIGH indica negre. Mostra la lectura o el recompte a 9600 bauds.';
const echo='Mesura amb TRIG D8 i ECHO D9. Escriu els cm a 9600 bauds. Deixa almenys 60 ms entre impulsos. Si no hi ha eco, atura’t.';
export const lineFinals=[
  {group:29,sensor:config('line',6),name:'La segona estació',goal:'Fes de repartidor i para exactament a la segona franja.',instructions:[drive,eye,'Travessa la primera sense aturar-te. Detecta cada entrada al negre una sola vegada i queda’t quiet sobre la segona.']},
  {group:29,sensor:config('line',7),name:'A l’altra banda',goal:'Segueix la vora inferior de la cinta i atura’t a la meta ampla.',instructions:[drive,eye,'El negre ara queda a l’esquerra del robot. Inverteix les correccions. La meta és un tram de negre continu durant almenys 250 ms.']}
];
export const sonarFinals=[
  {group:30,sensor:config('sonar',6),name:'Tornem al magatzem',goal:'Fes dos girs a l’esquerra i torna per la part superior del recinte.',instructions:[drive,echo,'Avança fins a 12 cm de cada paret. Gira a l’esquerra dues vegades. A la tercera paret atura’t mirant cap a l’esquerra. A PWM 150, 400 ms de gir sobre l’eix equivalen a uns 90° al simulador.']},
  {group:30,sensor:config('sonar',7),name:'Ruta en mirall',goal:'Esquiva el mur per dalt i arriba al racó superior dret.',instructions:[drive,echo,'Gira a l’esquerra davant del mur i a la dreta davant de la paret superior. Atura’t a uns 12 cm de la paret final. Prova girs de 400 ms a PWM 150.']}
];

export function robotCode({robot,n},explain){
  const lines=[],track=robot==='line',delivery=robot==='delivery';
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  const grid=robot==='route',sonar=!track&&(!grid||n>=4);
  if(grid)routeGlobals(add,n);
  if(track){
    add('const int lector = 9;','El KY-033 veu la pista');
    if(n===2){
      add('bool anterior = false;','Comencem sobre blanc');
      add('int franges = 0;','Encara no hem entrat a cap franja');
    }
    if(n>=4){
      add('const int base = 150;','Velocitat de creuer');
      add('const int canvi = 55;','Correcció per entrar al revolt');
    }
    if(n===5)add('unsigned long blanc = 0;','Últim instant en què hem vist blanc');
  }else if(sonar){
    add('const int trig = 8;','Envia l’impuls');
    add('const int eco = 9;','Rep el retorn');
    if(robot==='escort')escortGlobals(add,n);
    else if(delivery)deliveryGlobals(add,n);
    else if(robot!=='explorer'&&!grid&&n>=3)add('int girs = 0;','Recorda els girs acabats');
  }
  add('void rodes(int e, int d) {','Velocitats esquerra i dreta de -255 a 255');
  for(const [v,a,b,p,side] of [['e',6,7,3,'esquerra'],['d',4,5,11,'dreta']]){
    add('  digitalWrite('+a+', '+v+' > 0);','Roda '+side+' endavant');
    add('  digitalWrite('+b+', '+v+' < 0);','Roda '+side+' enrere');
    add('  analogWrite('+p+', abs('+v+'));','Potència de la roda '+side);
  }
  add('}','Fi del control de motors');
  add('void setup() {','Prepara el robot');
  add('  Serial.begin(9600);','Connecta el monitor');
  add('  for (int i = 3; i <= 7; i++) {','Recorre les connexions de D3 a D7');
  add('    pinMode(i, OUTPUT);','Activa cada sortida del controlador');
  add('  }','Fi del recorregut');
  add('  pinMode(11, OUTPUT);','PWM de la roda dreta');
  if(track||delivery)add('  pinMode(lector, INPUT);','Llegeix el color del terra');
  if(sonar){
    add('  pinMode(trig, OUTPUT);','Controla l’emissor');
    add('  pinMode(eco, INPUT);','Escolta la resposta');
  }
  if(track&&!n){
    add('  rodes(150, 150);','Avança en línia recta');
    add('  delay(1000);','Mantén el moviment un segon');
  }
  add('  rodes(0, 0);','Atura les dues rodes');
  add('}','Fi de la preparació');
  if(sonar){
    add('int distancia() {','Mesura davant del robot');
    add('  digitalWrite(trig, LOW);','Comença amb el senyal baix');
    add('  delayMicroseconds(2);','Espera dos microsegons');
    add('  digitalWrite(trig, HIGH);','Inicia l’impuls');
    add('  delayMicroseconds(10);','Mantén-lo deu microsegons');
    add('  digitalWrite(trig, LOW);','Acaba l’impuls');
    add('  unsigned long t = pulseInLong(eco, HIGH, 30000);','Espera com a màxim 30 ms');
    add('  return (t + 29) / 58;','Arrodoneix els cm o retorna 0 sense eco');
    add('}','Fi de la mesura');
  }
  if(robot==='explorer')explorerFunctions(add,n);
  add('void loop() {','Actualitza les decisions');
  if(robot==='explorer')explorerLoop(add,n);
  else if(grid)routeLoop(add,n);
  else if(robot==='escort')escortLoop(add,n);
  else if(delivery)deliveryLoop(add,n);
  else if(track){
    add('  bool negre = digitalRead(lector) == HIGH;','Som sobre la cinta?');
    if(n===2){
      add('  if (negre && !anterior) franges++;','Compta només quan entrem al negre');
      add('  anterior = negre;','Recorda el color');
      add('  Serial.println(franges);','Mostra el recompte');
    }else add('  Serial.println(negre);','1 és negre i 0 és blanc');
    if(n===1||n===2){
      add(n===1?'  if (negre) rodes(0, 0);':'  if (franges >= 3) rodes(0, 0);','Atura’t a la destinació');
      add('  else rodes(150, 150);','Continua avançant');
    }else if(n>=3){
      if(n===5){
        add('  if (!negre) blanc = millis();','Reinicia el temps quan vegis blanc');
        add('  if (millis() - blanc >= 250) rodes(0, 0);','Negre continu a la meta');
      }else add('  if (millis() >= '+(n===3?4700:5100)+') rodes(0, 0);','Atura’t al final del recorregut');
      add(n===3?'  else if (negre) rodes(115, 185);':'  else if (negre) rodes(base - canvi, base + canvi);','Corregeix cap a l’esquerra');
      add(n===3?'  else rodes(185, 115);':'  else rodes(base + canvi, base - canvi);','Corregeix cap a la dreta');
    }
    add('  delay(10);','Torna a llegir al cap de 10 ms');
  }else{
    add('  int cm = distancia();','Distància a la paret');
    add('  Serial.println(cm);','Envia els centímetres');
    add('  if (cm == 0) rodes(0, 0);','Atura’t si falta l’eco');
    if(n<3){
      if(n===2){
        add('  else if (cm < 18) rodes(-100, -100);','Separa’t del mur');
        add('  else if (cm > 22) rodes(100, 100);','Acosta-t’hi');
        add('  else rodes(0, 0);','Dins del marge');
      }else{
        add('  else if (cm <= '+(n?15:25)+') rodes(0, 0);','Frena davant el mur');
        if(n)add('  else if (cm <= 45) rodes(80, 80);','Aproxima’t a poc a poc');
        add(n?'  else rodes(180, 180);':'  else rodes(150, 150);','Avança');
      }
    }else{
      if(n===3)add('  else if (girs == 1) rodes(0, 0);','Ja hem fet el quart de volta');
      add('  else if (cm > 12) rodes(150, 150);','Tens espai per avançar');
      add('  else if (girs < '+(n===5?2:1)+') {','Queda algun gir per fer?');
      if(n===5){
        add('    if (girs == 0) rodes(150, -150);','Primer gir a la dreta');
        add('    else rodes(-150, 150);','Segon gir a l’esquerra');
      }else add('    rodes(150, -150);','Gira a la dreta sobre l’eix');
      add('    delay(400);','Uns 90 graus al xassís virtual');
      add('    rodes(0, 0);','Acaba el gir');
      add('    girs++;','Registra la maniobra');
      add('  }','Fi del gir');
      if(n>=4)add('  else rodes(0, 0);','Has arribat a l’última paret');
    }
    add('  delay(65);','Separa els impulsos del sensor');
  }
  add('}','Torna a observar el recorregut');
  return lines.join('\n')+'\n';
}

function lineGoal(n){
  if(!n)return [35,40];
  if(n===1)return [63,70];
  if(n===2)return [101,106];
  if(n===6)return [67,72];
  return n===5||n===7?[115,132]:[112,139];
}
function target(n){
  const end=[[80,38],[90,38],[85,38],[56,17],[56,57],[131,57],[19,19],[131,19]][n];
  return [...end,[0,0,0,1,1,0,-2,0][n]*Math.PI/2];
}
export function checkRobot({robot,n}){
  let stopped=null,buffer='',report=null,fast=false,slow=false,reverse=false,bend=false;
  let darkAt=null,seenWhite=false,seenBlack=false,passedCorner=false;
  const line=robot==='line';
  return ({rover:r,valid,connected,active,baud,cycles,tx,reading})=>{
    if(!connected||!r)return 'Revisa els dos motors, el L298N i el sensor.';
    if(!valid)return 'Configura el lector de D9 com a entrada.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    const ms=cycles/16000;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){
        const value=buffer.trim();
        report=/^\d+$/.test(value)?Number(value):null;
        if(report===0)seenWhite=true;
        if(report===1)seenBlack=true;
        buffer='';
      }else buffer=(buffer+String.fromCharCode(byte)).slice(-20);
    }
    const {x,y,left,right,heading}=r;
    if(r.collision)return 'Xoc. Revisa la frenada i prem Reinicia.';
    if(r.lost)return 'Has perdut la vora. Revisa els girs i prem Reinicia.';
    if(r.black)darkAt??=ms;
    else darkAt=null;
    if(Math.abs(left-right)>.15)bend=true;
    if(left<-.15&&right<-.15)reverse=true;
    if(r.cm>48&&Math.min(left,right)>.6)fast=true;
    if(r.cm<42&&r.cm>18&&left>.15&&right>.15&&Math.max(left,right)<.45)slow=true;
    if(x>48&&x<65&&(n>=6?y<25:y>51))passedCorner=true;
    if(Math.max(Math.abs(left),Math.abs(right))>.01){
      stopped=null;
      return line?(r.black?'Lector sobre negre':'Lector sobre blanc'):'Distància frontal · '+r.cm+' cm';
    }
    stopped??=ms;
    if(ms-stopped<400)return 'Comprovant l’aturada…';
    if(line){
      const [a,b]=lineGoal(n);
      if(x<a-.4||x>b+.4||Math.abs(y-38)>12)return 'Revisa on frena el robot.';
      if(!n&&(stopped<930||stopped>1100||Math.abs(y-38)>1))return 'Avança recte durant un segon.';
      if([1,2,6].includes(n)&&(!r.black||r.crossings!==({1:1,2:3,6:2})[n]))return 'Revisa el recompte de franges.';
      if(n===2&&report!==3)return 'Mostra les tres franges al monitor.';
      if([3,4,5,7].includes(n)&&(!bend||r.crossings<4))return 'Comprova les correccions a banda i banda.';
      if((n===5||n===7)&&(darkAt===null||stopped-darkAt<205))return 'Cal detectar negre continu a la meta.';
      if(n<6&&n!==2&&(!seenWhite||n>0&&!seenBlack))return 'Mostra el color del lector amb 0 o 1.';
      if(n>=6&&report===null)return 'Mostra la lectura o el recompte al monitor.';
    }else{
      if(!reading||cycles-reading.at>16000000||report===null||Math.abs(report-r.cm)>2)
        return 'Llegeix l’eco i mostra els cm al monitor.';
      const [gx,gy,angle]=target(n);
      if(Math.abs(x-gx)>(n<3?2.6:5)||Math.abs(y-gy)>5)return 'Comprova la distància i el punt de frenada.';
      if(Math.abs(heading-angle)>.16)return 'Revisa el sentit i la durada del gir.';
      if(n===1&&(!fast||!slow))return 'Cal una aproximació ràpida i una de lenta.';
      if(n===2&&(!reverse||r.cm<18||r.cm>22))return 'Fes marxa enrere fins al marge indicat.';
      if(n>=5&&!passedCorner)return 'Completa els dos girs abans de frenar.';
    }
    return true;
  };
}

export function robotDisplay({robot:kind,n},motors){
  const world=arena(kind,n),line=kind==='line',delivery=kind==='delivery';
  const get=id=>document.getElementById('rover-'+id);
  const scene=get('scene'),canvas=get('map'),expand=get('expand');
  const ctx=canvas.getContext('2d');
  const wheels=['left','right'].map(side=>motors.find(m=>m.side===side));
  const cart=get('cart'),escort=kind==='escort';
  cart.hidden=!escort||![0,4,5,6].includes(n);
  cart.disabled=true;
  cart.textContent=n===0?'Apropa el carro':'Allunya el carro';
  scene.classList.toggle('escort',escort);
  const orders=get('route'),explorer=kind==='explorer';
  orders.hidden=kind!=='route'&&!explorer;
  orders.textContent='Envia les ordres pel monitor sèrie';
  const next=get('course');
  next.hidden=true;
  next.disabled=true;
  scene.classList.toggle('explorer',explorer);
  let course=0;
  const remove=get('box'),hasBox=delivery&&world.walls.length>0;
  remove.hidden=!hasBox;
  remove.disabled=true;
  scene.classList.toggle('delivery',delivery);
  scene.hidden=false;
  expand.textContent='Amplia';
  expand.onclick=()=>{expand.textContent=scene.classList.toggle('large')?'Redueix':'Amplia'};
  const trail=[];
  const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)};
  const circle=(x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()};
  const path=(points,color,size)=>{
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke();
  };
  const floor=document.createElement('canvas');
  floor.width=canvas.width;floor.height=canvas.height;
  ctx.setTransform(6,0,0,6,0,0);
  rect(0,0,width,height,'#e1ebee');
  for(let i=5;i<width;i+=5)for(let j=3;j<height;j+=5)circle(i,j,.22,'#acbdc9');
  if(delivery){
    rect(0,0,width,15,'#354e61');
    rect(0,61,width,15,'#354e61');
    for(let i=0;i<width;i+=10){
      for(const row of [2,64]){
        rect(i+1,row,8,10,'#192e42');
        rect(i+1.6,row+1,6.8,8,i%30?'#7b9cad':'#70b7af');
        rect(i+3.4,row+2,3.2,1.3,'#e1ebee');
      }
    }
    for(const y of [16,59])rect(0,y,width,1,'#e7b248');
    for(let x=1;x<width;x+=7)rect(x,37.5,4,1,'#9bb2bf');
    ctx.textAlign='center';
    ctx.font='bold 5px system-ui';
    world.bars.forEach(([start,size],i)=>{
      rect(start,25,size,26,'#1d2c37');
      for(const y of [20.5,55]){
        circle(start+size/2,y,4.4,'#036357');
        ctx.fillStyle='white';
        ctx.fillText(String(i+1),start+size/2,y+1.7);
      }
    });
    ctx.textAlign='start';
    ctx.font='bold 3.2px system-ui';
    ctx.fillStyle='#175b45';
    ctx.fillText('SORTIDA',5,23);
  }else if(explorer)drawJunction(ctx,world,n,course);
  else if(kind==='route')drawGrid(ctx,world,n);
  else if(escort)drawLane(ctx);
  else drawCourse();
  function drawCourse(){
    const [a,b]=lineGoal(n),[gx,gy]=target(n);
    const goal=line?[(a+b)/2,38]:[gx,gy];
    circle(...goal,9,'#90dbb7');
    circle(...goal,6,'#b3f0d4');
    if(line){
      if(world.track){
        const points=[];
        for(let x=5;x<=146;x++)points.push([x,world.edge(x)+4*world.mirror]);
        path(points,'#212d38',8);
      }
      for(const [start,size] of world.bars)rect(start,15,size,46,'#212d38');
    }else{
      for(const [x,y,w,h] of world.walls){
        rect(x,y,w,h,'#95442f');rect(x+1,y+1,w-2,h-2,'#ee9865');
        for(let i=y+3;i<y+h-2;i+=5)rect(x+1,i,w-2,1,'#c56e49');
      }
      ctx.strokeStyle='#4b6376';ctx.lineWidth=2;ctx.strokeRect(0,0,width,height);
    }
    ctx.font='bold 3.4px system-ui';ctx.fillStyle='#175b45';
    ctx.fillText('META',goal[0]-5,line?12:goal[1]<27?goal[1]+13:goal[1]-10);
  }
  floor.getContext('2d').drawImage(canvas,0,0);
  let last='';
  return {
    config:{kind,n,polarities:wheels.map(m=>m?.polarity??0)},
    connected:motors.length===2&&wheels.every(Boolean),
    hasBox,
    route(plan,index,running,blocked){
      orders.replaceChildren(blocked?'STOP':running?'En curs':index?'Fet':'Ordres');
      Array.from(plan).forEach((letter,i)=>{
        const chip=document.createElement('span');
        chip.textContent=letter;
        chip.className=i<index?'done':i===index&&running?'current':'';
        orders.append(chip);
      });
    },
    scan(index,count,left,right){
      const metric=value=>value===null?'—':value+' cm';
      orders.textContent='Pista '+(index+1)+'/'+count+'  ·  Esquerra '+metric(left)+'  ·  Dreta '+metric(right);
    },
    allowNextCourse(){
      next.hidden=false;
      next.disabled=false;
    },
    allowCart(leg){
      if(cart.disabled){
        cart.textContent=leg||n===0?'Apropa el carro':'Allunya el carro';
        cart.disabled=false;
      }
    },
    allowRemoval(){remove.disabled=false},
    draw(r){
      const {x,y,heading,left,right}=r;
      if(explorer&&r.course!==course){
        course=r.course;
        next.hidden=true;
        trail.length=0;
        drawJunction(ctx,arena(kind,n,course),n,course);
        floor.getContext('2d').drawImage(canvas,0,0);
      }
      const key=[x,y,heading,left,right,r.course,r.collision,r.turnA,r.turnB,r.cm,r.box,r.cart?.x,r.cart?.lost,r.cart?.moving].join('/');
      if(last===key)return;
      last=key;
      wheels.forEach((motor,i)=>{
        if(motor)document.getElementById('comp-'+motor.id)?.querySelector('[data-dc-rotor]')?.setAttribute('transform','rotate('+(i?r.turnB:r.turnA)+' 40 42)');
      });
      const tip=trail.at(-1);
      if(!tip||Math.hypot(x-tip[0],y-tip[1])>.6)trail.push([x,y]);
      if(trail.length>400)trail.shift();
      ctx.drawImage(floor,0,0,width,height);
      if(delivery){
        remove.hidden=!r.box;
        if(r.box){
          const [a,b,w,h]=world.walls[0];
          rect(a,b,w,h,'#794427');
          rect(a+.6,b+.6,w-1.2,h-1.2,'#d98844');
          rect(a+w/2-1,b+.6,2,h-1.2,'#f3bf80');
          rect(a+1.5,b+3,4,2.4,'#fff6d8');
        }
      }
      if(escort){
        if(r.cart.moving||r.collision)cart.disabled=true;
        if(!r.cart.moving&&r.cart.leg===(n===0?1:2))cart.hidden=true;
        drawCart(ctx,r,n);
      }
      path(trail,'#118caa',.85);
      ctx.save();
      ctx.translate(x,y);ctx.rotate(heading);
      if(!line&&!r.cart?.lost&&(kind!=='route'||n>=4)){
        ctx.setLineDash([1.5,1]);
        path([[7,0],[7+r.cm,0]],'#dc5132',.7);
        ctx.setLineDash([]);
        circle(7+r.cm,0,.85,'#d63428');
      }
      circle(0,0,6.6,r.collision?'#d64434':'#0c4561');
      circle(0,0,5.8,'#087aab');
      for(const sign of [-1,1]){
        rect(-4,sign*6-1.25,8,2.5,'#13283a');
        for(let i=-3;i<=3;i+=2)rect(i,sign*6-1,.6,2,'#637889');
      }
      rect(-3,-3,3.8,6,'#143947');
      for(let j=-2;j<=2;j+=2)rect(-2.4,j,2.5,.65,'#8bdac8');
      path([[1.5,-2],[3.6,0],[1.5,2]],'#fff',.9);
      if(line){
        rect(4,-1.7,4,3.4,'#186253');
        circle(7,0,1.3,'#ffb32f');circle(7,0,.83,r.black?'#101820':'#fff');
      }else for(const j of [-2,2]){
        circle(5.5,j,1.9,'#dbe5e9');circle(5.5,j,1.2,'#112635');
      }
      if(delivery){
        rect(-3.8,-3.3,6.5,6.6,'#a05b2d');
        rect(-3.2,-2.7,5.3,5.4,'#e89e55');
        rect(-1.3,-2.7,1.4,5.4,'#ffe0a6');
        circle(7,0,1.25,'#ffc549');circle(7,0,.8,r.black?'#101820':'#fff');
      }
      ctx.restore();
      get('wheels').textContent='PWM · E '+Math.round(left*255)+'   D '+Math.round(right*255);
      get('eye').textContent=r.collision?'Xoc':kind==='route'&&n<4?'Pas de 24 cm':r.cart?.lost?'Sense eco':delivery?r.cm+' cm · '+(r.black?'Negre':'Blanc'):line?(r.black?'D9 · Negre':'D9 · Blanc'):r.cm+' cm';
    }
  };
}
