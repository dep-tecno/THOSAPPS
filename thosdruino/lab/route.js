const lessons=[
  ['Una casella', 'Escriu A al monitor sèrie i prem «Envia». El robot ha d’avançar una casella de 24 cm, aturar-se i respondre A.', 'Què canviaries si el robot real es quedés curt?'],
  ['Gira i avança', 'Envia DAEA. D gira 90° a la dreta, A avança i E gira 90° a l’esquerra. El robot executa les lletres a mesura que les rep.', 'Després del primer gir, cap on mira el robot?'],
  ['Una ruta a la memòria', 'Envia EADAA. El robot desa les cinc ordres en un vector i espera quiet. Comprova el recompte al monitor i envia X per executar-les.', 'Per què el primer element de la ruta és ruta[0]?'],
  ['Esborra l’última ordre', 'Envia AAE. L’últim gir és incorrecte. Envia B per esborrar-lo i comprova que queden dues ordres. Afegeix DA i envia X.', 'Cal esborrar físicament la lletra o n’hi ha prou amb reduir el recompte?'],
  ['Una paret al camí', 'Envia AAAX. Abans de cada avanç, mesura l’espai amb l’HC-SR04. Si queden menys de 26 cm o no hi ha eco, cancel·la la ruta i escriu STOP.', 'El sensor és al davant. Per què cal deixar més espai que els 24 cm d’una casella?'],
  ['Canvi de ruta', 'Envia AAAX. Quan llegeixis STOP i FI, envia EADAADAX per vorejar la paret per dalt i arribar al punt 2. No reiniciïs el robot.', 'Quan acabes una ruta, què has de posar a zero per deixar lloc a la següent?']
];
const config=n=>({robot:'route',n,serial:true,
  pins:'L298N · E 3/6/7 · D 11/4/5 (EN/IN/IN) · '+(n>=4?'HC-SR04 TRIG D8, ECHO D9 · ':'')+'9600 bauds'});
export const routeParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const drive='L298N amb ENA, IN1 i IN2 a D3, D6 i D7 i ENB, IN3 i IN4 a D11, D4 i D5. A PWM 150, avança 1020 ms per casella o gira 400 ms amb les rodes en sentits oposats.';
const commands='Desa A (avança), D (dreta) i E (esquerra). Executa amb X. A 9600 bauds, escriu cada lletra en una línia quan acabis el moviment i atura les rodes almenys 100 ms entre ordres.';
const sonar='Abans de cada A, mesura amb TRIG D8 i ECHO D9. Si no hi ha eco o queden menys de 26 cm, cancel·la la ruta i escriu STOP.';
export const routeFinals=[
  {group:33,sensor:config(6),name:'La patrulla',goal:'Arriba al punt 1 i repeteix el recorregut per tornar a la sortida.',
    instructions:[drive,commands,sonar,'Envia ADADX. Quan arribis al punt 1, envia només R. Repeteix les quatre ordres desades fins al punt 2.']},
  {group:33,sensor:config(7),name:'El laberint',goal:'Arriba al punt 2 en dues rutes de sis ordres com a màxim cadascuna.',
    instructions:[drive,commands,sonar,'Tria tu les ordres. Acaba la primera ruta al punt 1. Buida la memòria i envia la segona ruta fins al punt 2. No travessis els murs.']}
];

export function routeGlobals(add,n){
  if(n<2)return;
  add('char ruta[8];','Vector amb espai per a vuit ordres');
  add('int total = 0;','Nombre d’ordres que hi hem desat');
}
export function routeLoop(add,n){
  add('  if (Serial.available() == 0) return;','Espera una lletra del monitor');
  add('  char tecla = Serial.read();','Llegeix la lletra rebuda');
  if(n>=2){
    add("  if (tecla == 'A' || tecla == 'D' || tecla == 'E') {",'És una ordre de moviment?');
    add('    if (total < 8) {','Comprova que hi ha lloc al vector');
    add('      ruta[total] = tecla;','Desa la lletra a la posició lliure');
    add('      total++;','Passa a la posició següent');
    add('    }','Fi de la comprovació');
    add('    Serial.println(total);','Mostra quantes ordres hi ha');
    add('  }','Fi de la gravació');
    if(n>=3){
      add("  if (tecla == 'B' && total > 0) {",'Hi ha una ordre per esborrar?');
      add('    total--;','Deixa lliure l’última posició');
      add('    Serial.println(total);','Mostra el nou recompte');
      add('  }','Fi de la correcció');
    }
    add("  if (tecla != 'X') return;",'Només X posa el robot en marxa');
    add('  for (int i = 0; i < total; i++) {','Recorre les ordres en el mateix ordre');
    add('    char pas = ruta[i];','Recupera el moviment actual');
  }else{
    add(n?"  if (tecla != 'A' && tecla != 'D' && tecla != 'E') return;":"  if (tecla != 'A') return;",'Ignora les altres lletres');
    add('  char pas = tecla;','Executa directament la tecla');
  }
  const step=(code,note)=>add((n>=2?'    ':'  ')+code,note);
  step("if (pas == 'A') {",'Avança una casella');
  if(n>=4){
    step('  int cm = distancia();','Mesura des del frontal');
    step('  if (cm < 26) {','També inclou el zero quan no hi ha eco');
    step('    Serial.println("STOP");','Avisa que el pas està bloquejat');
    step('    break;','Cancel·la la resta de la ruta');
    step('  }','Fi de la comprovació');
  }
  step('  rodes(150, 150);','Les dues rodes endavant');
  step('  delay(1020);','Uns 24 cm al simulador');
  if(n>=1){
    step("} else if (pas == 'D') {",'Gira a la dreta');
    step('  rodes(150, -150);','La roda dreta recula');
    step('  delay(400);','Un quart de volta');
    step('} else {','Gira a l’esquerra');
    step('  rodes(-150, 150);','La roda esquerra recula');
    step('  delay(400);','Un quart de volta');
  }
  step('}','Fi del moviment');
  step('rodes(0, 0);','Atura les dues rodes');
  step('Serial.println(pas);','Confirma la lletra executada');
  step('delay(120);','Separa els moviments');
  if(n>=2)add('  }','Fi del recorregut');
  if(n===5){
    add('  total = 0;','Deixa lliure tota la memòria de la ruta');
    add('  Serial.println("FI");','Ja pots enviar una altra ruta');
  }
}

// Compare the completed moves reported by the sketch with the actual AVR-driven
// pose. A received letter alone never moves the robot or awards a point.
const missions=[['A'],['DAEA'],['EADAAX'],['AAEBDAX'],['AAAX'],['AAAX','EADAADAX'],['ADADX','R']];
const targets=[[[51,38]],[[51,62]],[[75,14]],[[75,62]],[[51,38]],[[51,38],[99,38]],[[51,62],[27,38]],[[75,14],[123,62]]];
export function checkRoute({n},view){
  let leg=0,keys='',plan='',todo='',previous='',line='',failed='',ended=null;
  let x=27,y=38,turn=0,stopped=false,finished=false,lastEcho=0,latestCount=0;
  let movedAt=null;
  const counts=[];
  const fail=msg=>failed=msg+' Prem Reinicia.';
  const at=(r,a,b)=>Math.hypot(r.x-a,r.y-b)<3;
  const facing=r=>Math.cos(r.heading-turn*Math.PI/2)>.99;
  return ({connected,active,baud,rover:r,cycles,reading,rx,tx})=>{
    if(failed)return failed;
    if(!connected||!r)return 'Revisa els motors i l’HC-SR04.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor del simulador a 9600 bauds.';
    if(r.collision)return fail('Xoc. Revisa la ruta i la distància abans de cada avanç.');
    const moving=Math.max(Math.abs(r.left),Math.abs(r.right))>.01,ms=cycles/16000;
    const script=missions[n]?.[leg];
    for(const byte of rx){
      const c=String.fromCharCode(byte);
      if(/\s/.test(c))continue;
      if(script&&script[keys.length]!==c)return fail('En aquesta prova cal enviar '+script+'.');
      if(!script&&!/^[ADEX]$/.test(c))return fail('Fes servir A, D, E i X.');
      if(n>=2&&todo)return fail('Espera que el robot acabi la ruta.');
      keys+=c;
      if(c==='R')todo=plan=previous;
      else if(c==='X'){
        if(!plan)return fail('Desa les ordres abans d’enviar X.');
        todo=plan;
      }else if(c==='B')plan=plan.slice(0,-1);
      else{
        plan+=c;
        if(n<2)todo+=c;
      }
      if(n===7&&plan.length>6)return fail('Cada ruta pot tenir sis ordres com a màxim.');
      if(n>=2&&n<=5&&c!=='X')counts.push(plan.length);
      view.route(plan,todo?plan.length-todo.length:0,!!todo);
    }
    if(moving){
      if(!todo)return fail(n>=2?'Espera X per executar les ordres desades.':'Espera una ordre del monitor.');
      movedAt??=cycles;
    }
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-32);continue}
      const out=line.trim();
      line='';
      if(/^\d+$/.test(out)){
        if(n>=2&&n<=5&&Number(out)!==counts.shift())return fail('Revisa el recompte de les ordres desades.');
        latestCount=Number(out);
        continue;
      }
      if(out==='FI'){finished=true;continue}
      if(!todo||!['A','D','E','STOP'].includes(out))continue;
      const next=todo[0];
      if(next==='A'&&n>=4){
        if(!reading||reading.at<=lastEcho||reading.at>(movedAt??cycles))
          return fail('Mesura amb l’HC-SR04 abans de cada avanç.');
        lastEcho=reading.at;
      }
      if(out==='STOP'){
        if(![4,5].includes(n)||leg||next!=='A'||reading?.cm>=26||!at(r,51,38))
          return fail('Atura’t només quan la paret impedeixi avançar.');
        stopped=true;
        todo='';
      }else{
        if(out!==next)return fail('Revisa l’ordre de les lletres que executes.');
        if(next==='A'){
          x+=24*Math.round(Math.cos(turn*Math.PI/2));
          y+=24*Math.round(Math.sin(turn*Math.PI/2));
        }else turn+=next==='D'?1:-1;
        if(!at(r,x,y)||!facing(r))return fail('Revisa els 24 cm per casella i els girs de 90°.');
        todo=todo.slice(1);
      }
      movedAt=null;
      view.route(plan,stopped?1:plan.length-todo.length,!!todo,stopped);
    }
    if(todo)return 'En curs · '+todo[0]+' · Confirma cada moviment pel monitor.';
    if(!keys||(script?keys!==script:!keys.endsWith('X'))){
      if(n===7)return leg?'Envia la segona ruta i X per arribar al punt 2.':'Envia fins a sis ordres i X per arribar al punt 1.';
      if(n>=2&&plan&&keys.length===script.length-1)return 'Envia X per executar la ruta.';
      if(n===3&&keys==='AAE')return 'Envia B per esborrar el gir.';
      return (latestCount?latestCount+' ordres · ':'')+'Envia '+script.slice(keys.length)+' pel monitor.';
    }
    if(counts.length)return 'Mostra el recompte després de cada canvi.';
    if(n===5&&!finished)return 'Escriu FI quan s’acabi la ruta.';
    if(!leg&&(n===4||n===5)&&!stopped)return 'Atura la ruta i escriu STOP.';
    if(moving)return 'Atura les dues rodes.';
    ended??=ms;
    if(n!==5&&ms-ended<350)return 'Comprovant la posició final…';
    if(!at(r,...targets[n][leg])||!facing(r))return fail('La ruta no acaba al punt indicat.');
    if(leg+1===targets[n].length)return true;
    leg++;
    previous=plan;
    plan=keys='';
    finished=stopped=false;
    ended=null;
    latestCount=0;
    return n===5?'Envia EADAADAX per vorejar la paret.':n===6?'Envia R per repetir la ruta.':'Envia la segona ruta i X.';
  };
}

export function drawGrid(ctx,world,n){
  ctx.save();
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  rect(0,0,150,76,'#153346');
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const x=27+24*i,y=14+24*j;
    rect(x-12,y-12,24,24,'#92aebb');
    rect(x-11.7,y-11.7,23.4,23.4,(i+j)%2?'#e1edf0':'#f6faf8');
    rect(x-.65,y-.65,1.3,1.3,'#89a5ae');
  }
  for(const [x,y,w,h] of world.walls){
    rect(x,y,w,h,'#713828');
    rect(x+1,y+1,w-2,h-2,'#de8050');
    for(let i=1;i<4;i++)rect(x+1,y+5*i-.4,w-2,.8,'#84472e');
    for(let i=0;i<4;i++)for(const j of i%2?[5,15]:[10])rect(x+j-.4,y+i*5,.8,5,'#84472e');
  }
  ctx.textAlign='center';
  for(const x of [10,137]){
    for(let i=0;i<12;i++)rect(x,3+i*6,3,4,i%2?'#eabb63':'#395164');
  }
  targets[n].forEach(([x,y],i)=>{
    ctx.beginPath();ctx.arc(x,y,9,0,2*Math.PI);
    ctx.fillStyle=i===0&&targets[n].length>1?'#f8cb67':'#55e4b7';
    ctx.fill();
    ctx.strokeStyle='#115f5c';ctx.lineWidth=.8;ctx.stroke();
    if(targets[n].length>1){
      ctx.font='bold 8px system-ui';ctx.fillStyle='#073f4b';ctx.fillText(String(i+1),x,y+3);
    }else{
      rect(x-3.5,y-5,1.1,11,'#0c4c58');
      for(let j=0;j<3;j++)for(let k=0;k<4;k++)rect(x-2.5+2*k,y-5+j*2,2,2,(j+k)%2?'white':'#0c4c58');
    }
  });
  ctx.restore();
}
