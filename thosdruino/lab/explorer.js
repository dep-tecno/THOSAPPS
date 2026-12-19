import {arena,courses} from './rover-model.js?v=uno-20261216-42';

const lessons=[
  ['Arribem a la cruïlla','Avança fins que quedin 12 cm o menys fins al mur central. Frena i escriu la distància final al monitor sèrie.','Per què el centre del robot queda a més de 12 cm del mur?'],
  ['Una mirada a l’esquerra','A la cruïlla gira 90° a l’esquerra sense avançar. Amb les rodes aturades, mesura el camí i escriu els centímetres.','Què mesuraries si activessis el sensor a mig gir?'],
  ['Dos camins, un sensor','Mira primer a l’esquerra. Gira mitja volta a la dreta i torna a mesurar. Mostra els dos valors separats per una coma, esquerra primer.','Quina variable conserva la primera mesura quan el robot ja mira a la dreta?'],
  ['Tria el camí','Compara les dues distàncies. Orienta el robot cap al camí més llarg i queda’t quiet a la cruïlla. Si els dos camins estan barrats, atura’t.','Després de mirar a la dreta, quant has de girar per tornar a mirar a l’esquerra?'],
  ['Sortim del recinte','Tria el camí lliure. Avança fins a 8 cm de la paret lateral, gira cap a la meta i atura’t a 12 cm de la paret final.','Per què el darrer gir té un sentit diferent segons el camí escollit?'],
  ['Dues pistes, un programa','Envia M al monitor per començar. Quan arribis a la meta, prem «Canvia la pista» i torna a enviar M. El mur canviarà de lloc. Resol les dues pistes sense reiniciar el programa.','Què passaria a la segona pista si desessis sempre la primera decisió?']
];
const config=n=>({robot:'explorer',n,serial:true,
  pins:'L298N · E 3/6/7 · D 11/4/5 (EN/IN/IN) · HC-SR04 TRIG D8, ECHO D9 · 9600 bauds'});
export const explorerParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const drive='L298N amb ENA, IN1 i IN2 a D3, D6 i D7 i ENB, IN3 i IN4 a D11, D4 i D5. Per girar 90° al simulador, mou les rodes en sentits oposats a PWM 150 durant 400 ms.';
const scan='Frena a 12 cm del mur. Amb TRIG a D8 i ECHO a D9, mesura a l’esquerra i a la dreta, en aquest ordre. Escriu els dos valors separats per una coma a 9600 bauds. Deixa 65 ms entre mesures i atura’t si no hi ha eco.';
const back='Si cap costat no supera els 20 cm, gira fins a mirar la base i torna-hi. Atura’t a 12 cm de la paret de sortida.';
export const explorerFinals=[
  {group:34,sensor:config(6),name:'El carreró sense sortida',goal:'Detecta que els dos camins estan tancats i torna a la base sense fer marxa enrere.',
    instructions:[drive,scan,back,'Comença automàticament i atura les rodes en arribar.']},
  {group:34,sensor:config(7),name:'La triple expedició',goal:'Resol tres pistes amb un sol programa. Segons el que vegis, arriba a la meta o torna a la base.',
    instructions:[drive,scan,back,'Si hi ha sortida, pren el camí més llarg, frena a 8 cm del lateral i gira cap a la meta. Atura’t a 12 cm de la paret final.','Envia M per iniciar cada missió. Entre missions prem «Canvia la pista».']}
];

export function explorerFunctions(add,n){
  if(n<5)add('bool fet = false;','Fes el recorregut una sola vegada');
  add('bool avancaFins(int limit) {','Avança fins a la distància indicada');
  add('  while (true) {','Continua observant el camí');
  add('    int cm = distancia();','Mesura des del frontal');
  add('    if (cm <= limit) {','Hem arribat o hem perdut l’eco');
  add('      rodes(0, 0);','Frena abans de decidir');
  if(!n)add('      Serial.println(cm);','Mostra la distància de frenada');
  add('      return cm > 0;','Retorna fals si no hi ha eco');
  add('    }','Fi de la comprovació');
  add('    rodes(150, 150);','Continua recte');
  add('    delay(65);','Separa els impulsos');
  add('  }','Fi de la repetició');
  add('}','Fi de l’avanç');
  if(!n)return;
  add('void gira(int quarts) {','Positiu cap a la dreta i negatiu cap a l’esquerra');
  add('  int v = quarts > 0 ? 150 : -150;','Tria el sentit de les rodes');
  add('  rodes(v, -v);','Gira sobre el centre del robot');
  add('  delay(400 * abs(quarts));','Uns 400 ms per quart de volta');
  add('  rodes(0, 0);','Atura les dues rodes');
  add('  delay(100);','Espera abans de mesurar');
  add('}','Fi del gir');
}
export function explorerLoop(add,n){
  if(n<5){
    add('  if (fet) return;','No repeteixis la missió');
    add('  fet = true;','Recorda que ja has començat');
  }else{
    add("  if (Serial.read() != 'M') return;",'Espera una M per iniciar cada missió');
  }
  add('  if (!avancaFins(12)) return;','Atura’t a la cruïlla o abandona si no hi ha eco');
  if(!n)return;
  add('  gira(-1);','Mira a l’esquerra');
  add('  int esquerra = distancia();','Desa l’espai de l’esquerra');
  if(n===1){
    add('  Serial.println(esquerra);','Mostra la mesura lateral');
    return;
  }
  add('  gira(2);','Fes mitja volta cap a la dreta');
  add('  int dreta = distancia();','Mesura l’altre camí');
  add('  Serial.print(esquerra);','Primer valor');
  add('  Serial.print(",");','Separa les mesures');
  add('  Serial.println(dreta);','Segon valor');
  if(n<3)return;
  add('  if (esquerra == 0 || dreta == 0) return;','No decideixis sense les dues mesures');
  add('  if (esquerra <= 20 && dreta <= 20) return;','Cap camí obert');
  add('  bool perEsquerra = esquerra > dreta;','Compara les dues opcions');
  add('  if (perEsquerra) gira(-2);','Ara mirem a la dreta i pot caldre mitja volta');
  if(n<4)return;
  add('  delay(65);','Deixa passar temps des de l’última lectura');
  add('  if (!avancaFins(8)) return;','Recorre el camí lliure');
  add('  if (perEsquerra) gira(1);','Des del camí superior gira a la dreta');
  add('  else gira(-1);','Des de l’inferior gira a l’esquerra');
  add('  avancaFins(12);','Frena davant de la paret final');
}

// Check sonar readings at the chassis pose, not just text in the monitor.
export function checkExplorer({n},view){
  const tracks=courses[n],manual=n===5||n===7;
  let index=-1,ready=false,started=false,failed='',track,side,junction;
  let front,left,right,lastSample=0,stoppedAt=null,output='',reported=false,corner=false,arrived=false;
  const fail=msg=>failed=msg+' Prem Reinicia.';
  return ({connected,active,baud,rover:r,reading,rx,tx,cycles})=>{
    if(failed)return failed;
    if(!connected||!r)return 'Revisa els motors i les connexions de l’HC-SR04.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor del simulador a 9600 bauds.';
    if(r.collision)return fail('Xoc. Revisa la frenada i el sentit dels girs.');
    if(r.course!==index){
      index=r.course;
      track=arena('explorer',n,index);
      side=tracks[index];
      junction=track.walls[0][0]-19;
      ready=reported=corner=arrived=false;
      started=!manual;
      front=left=right=stoppedAt=null;
      lastSample=reading?.at??0;
      output='';
      view.scan(index,tracks.length,left,right);
    }
    const moving=Math.max(Math.abs(r.left),Math.abs(r.right))>.01;
    const facing=q=>Math.cos(r.heading-q*Math.PI/2)>.992;
    const near=(x,y)=>Math.hypot(r.x-x,r.y-y)<3.5;
    const atFork=near(junction,38);
    if(ready){
      if(moving)return fail('Espera al final de la pista.');
      return 'Prem «Canvia la pista» i envia M.';
    }
    if(rx.includes(77))started=true;
    if(!started)return moving?fail('Espera la M abans de sortir.'):'Envia M per començar la pista '+(index+1)+'.';
    if(r.left<-.04&&r.right<-.04)return fail('Gira sobre el centre per canviar de sentit.');
    if(moving)stoppedAt=null;
    else stoppedAt??=cycles;
    if(reading&&reading.at!==lastSample){
      lastSample=reading.at;
      const {cm,pose}=reading;
      const aimed=q=>Math.cos(pose.heading-q*Math.PI/2)>.992;
      const from=(x,y)=>Math.hypot(pose.x-x,pose.y-y)<3.5;
      if(from(junction,38)&&aimed(0)&&cm>=10&&cm<=12)front=cm;
      if(front&&from(junction,38)&&!pose.left&&!pose.right&&cm>0){
        if(aimed(-1)&&!right)left=cm;
        if(aimed(1)&&left)right=cm;
        view.scan(index,tracks.length,left,right);
      }
      if(right&&side&&from(junction,38+23*side)&&aimed(side)&&cm>=6&&cm<=8)corner=true;
      if(right&&cm>=10&&cm<=12&&(side?from(131,38+23*side)&&aimed(0):from(19,38)&&aimed(2)))arrived=true;
    }
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){output=(output+String.fromCharCode(byte)).slice(-32);continue}
      const expected=n===0?front:n===1?left:right&&left+','+right;
      if(expected&&output.trim()===String(expected))reported=true;
      output='';
    }
    if(!front)return 'Mesura i frena a 12 cm del mur central.';
    if(n&&!left)return 'Atura les rodes i mesura a l’esquerra.';
    if(n>=2&&!right)return 'Gira mitja volta i mesura a la dreta.';
    if(!reported)return n<2?'Escriu la mesura al monitor.':'Mostra esquerra i dreta separades per una coma.';
    if(n<=3){
      if(!atFork)return fail('Gira sense sortir de la cruïlla.');
      if(!facing([0,-1,1,side][n]))return 'Revisa cap on ha de mirar el robot.';
    }else{
      if(side&&(r.y-38)*side< -4)return fail('Has triat el costat tancat.');
      if(side&&atFork&&!moving&&!facing(side)&&cycles-stoppedAt>5600000)
        return 'Continues a la cruïlla. Revisa si has triat el costat tancat.';
      if(side&&!corner)return 'Avança pel camí lliure i frena a 8 cm del lateral.';
      if(!arrived||!(side?near(131,38+23*side)&&facing(0):near(19,38)&&facing(2)))
        return side?'Gira cap a la meta i frena a 12 cm.':'Torna a la base i frena a 12 cm.';
    }
    if(moving||cycles-stoppedAt<5600000)return 'Comprovant l’aturada…';
    if(index===tracks.length-1)return true;
    ready=true;
    view.allowNextCourse();
    return 'Prem «Canvia la pista» i envia M.';
  };
}

export function drawJunction(ctx,world,n,course){
  ctx.save();
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  const label=(x,y,text,color)=>{
    ctx.fillStyle=color;
    ctx.font='bold 4.4px system-ui';
    ctx.textAlign='center';
    ctx.fillText(text,x,y);
  };
  const side=courses[n][course],center=world.walls[0][0]-19;
  rect(0,0,150,76,'#e6f0f2');
  for(let i=5;i<150;i+=5)for(let j=3;j<76;j+=5)rect(i,j,.45,.45,'#9fb5bd');
  for(const y of [0,74.5])rect(0,y,150,1.5,'#567788');
  for(const x of [0,148.5])rect(x,0,1.5,76,'#567788');
  for(let x=22;x<center;x+=5)rect(x,37.5,2.6,1,'#93b8c2');
  ctx.beginPath();
  ctx.arc(center,38,10,0,Math.PI*2);
  ctx.fillStyle='#ffdc87';ctx.fill();
  ctx.strokeStyle='#b98134';ctx.lineWidth=.8;ctx.stroke();
  for(const [x,y,w,h] of world.walls){
    rect(x,y,w,h,'#233e54');
    rect(x+1,y+1,w-2,h-2,'#45647b');
    for(let i=3;i<h-2;i+=4)rect(x+2,y+i,w-4,1,'#608197');
    for(let i=1;i<w-1;i+=4)rect(x+i,y?y:y+h-1.6,2,1.6,'#ffb747');
  }
  rect(10,29,18,18,'#c7dee5');
  label(19,26,'BASE','#174357');
  if(n<=3)label(115,40,'CRUÏLLA','#446172');
  if(n>=4){
    const x=side?131:19,y=38+side*23;
    ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);
    ctx.fillStyle='#6be1b9';ctx.fill();
    ctx.strokeStyle='#117561';ctx.stroke();
    if(side)label(x,y-12*side+1.6,'META','#0a695c');
    rect(x-3.5,y-5,1.1,11,'#0c4c58');
    for(let j=0;j<3;j++)for(let k=0;k<4;k++)rect(x-2.5+2*k,y-5+j*2,2,2,(j+k)%2?'white':'#0c4c58');
  }
  ctx.restore();
}
