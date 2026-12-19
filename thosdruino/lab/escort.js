const lessons=[
  ['Massa lluny o massa a prop?', 'Amb el robot quiet, resta 20 a la distància mesurada. Prem «Apropa el carro». Mira el signe de l’error al monitor. A la pista, el traç groc indica la distància i la franja verda marca l’objectiu.', 'Si el monitor diu 12,-8, quants centímetres falten per arribar als 20?'],
  ['Acosta-t’hi', 'Avança amb PWM 120 mentre l’error sigui positiu. Atura’t quan arribis als 20 cm. Observa la distància i l’error al monitor.', 'Per què el robot pot quedar a 19 cm encara que el límit sigui 20?'],
  ['Deixa espai', 'El carro és massa a prop. Ara el robot també ha de poder recular. Mantén les rodes aturades entre 18 i 22 cm.', 'Què passaria si féssim avançar les rodes quan l’error és negatiu?'],
  ['Frena a poc a poc', 'Multiplica l’error per 8 per obtenir el PWM. Limita’l entre −100 i 160. Observa com baixa la velocitat fins a arribar a 20 cm.', 'Quan l’error passa de 10 a 5 cm, com canvia la velocitat?'],
  ['Segueix el carro', 'Mantén el control proporcional i deixa un marge de 2 cm a cada costat dels 20 cm. Prem «Allunya el carro». Quan recuperis la distància, prem «Apropa el carro» i comprova que recula.', 'Per què un petit marge evita que les rodes canviïn de sentit contínuament?'],
  ['Quan es perd l’eco', 'Prem «Allunya el carro». Durant el trajecte es perdrà l’eco. Frena amb la primera lectura nul·la i espera tres mesures vàlides seguides abans de reprendre la marxa. Després prem «Apropa el carro».', 'Per què cal tornar a posar el comptador a zero cada vegada que es perd l’eco?']
];
const config=n=>({robot:'escort',n,serial:true,
  pins:'L298N · E 3/6/7 · D 11/4/5 (EN/IN/IN) · HC-SR04 TRIG D8, ECHO D9 · 9600 bauds'});
export const escortParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const drive='ENA, IN1 i IN2 a D3, D6 i D7. ENB, IN3 i IN4 a D11, D4 i D5. Per avançar posa la primera entrada de cada parella a HIGH i la segona a LOW. Per recular, inverteix-les.';
const read='Mesura amb TRIG D8 i ECHO D9 cada 65 ms com a mínim. Envia al monitor a 9600 bauds els cm i l’error (cm menys objectiu) separats per una coma. Sense eco, frena i envia 0,0.';
export const escortFinals=[
  {group:32,sensor:config(6),name:'Comboi lent',goal:'Segueix el carro a 30 cm sense superar un PWM de 90 en cap sentit.',
    instructions:[drive,read,'Atura’t entre 28 i 32 cm. Prem «Allunya el carro» i segueix-lo mentre es mou. Quan recuperis la distància, prem «Apropa el carro» i torna a ajustar-la.']},
  {group:32,sensor:config(7),name:'Canvi de distància',goal:'Canvia la separació amb dues ordres del monitor sèrie.',
    instructions:[drive,read,'Espera sense moure’t. Envia A per situar-te a 15 cm del carro. Quan estiguis aturat, envia B per separar-te fins a 30 cm. Admet un marge de 2 cm en cada cas.']}
];

export function escortGlobals(add,n){
  add('const int objectiu = 20;','Separació desitjada en centímetres');
  if(n===5)add('int bones = 0;','Compta les mesures vàlides seguides');
}
export function escortLoop(add,n){
  add('  int cm = distancia();','Mesura la separació amb el carro');
  add('  int errorCm = 0;','Sense eco no podem calcular l’error');
  add('  if (cm > 0) errorCm = cm - objectiu;','Positiu si som massa lluny');
  add('  Serial.print(cm);','Mostra la distància');
  add('  Serial.print(",");','Separa els dos valors');
  add('  Serial.println(errorCm);','Mostra l’error amb signe');
  if(n===5){
    add('  if (cm == 0) bones = 0;','Hem perdut l’eco');
    add('  else if (bones < 3) bones++;','Compta fins a tres lectures bones');
  }
  if(n){
    add('  int pwm = 0;','Comença amb les rodes aturades');
    if(n===1)add('  if (errorCm > 0) pwm = 120;','Avança si el carro és lluny');
    if(n===2){
      add('  if (errorCm > 2) pwm = 120;','Avança si passes de 22 cm');
      add('  if (errorCm < -2) pwm = -120;','Recula si no arribes a 18 cm');
    }
    if(n>=3){
      add('  pwm = constrain(errorCm * 8, -100, 160);','Limita la velocitat proporcional a l’error');
      if(n>=4)add('  if (abs(errorCm) <= 2) pwm = 0;','No corregeixis diferències petites');
      if(n===5)add('  if (bones < 3) pwm = 0;','Espera tres mesures bones abans de moure’t');
    }
    add('  rodes(pwm, pwm);','Dona la mateixa ordre a les dues rodes');
  }
  add('  delay(65);','Deixa passar 65 ms abans del proper impuls');
}

export function checkEscort({n},view){
  let buffer='',report=null,reportedAt=0,settled=null,requested=-1,failed='';
  let lastReading=0,missingAt=null,recovered=0,zeroSeen=false,tracked=false;
  let command='',ready=false,wrongAt=null,fast=false,slow=false;
  const fail=msg=>failed=msg+' Prem Reinicia.';
  return ({connected,active,baud,rover:r,cycles,reading,tx,rx})=>{
    if(failed)return failed;
    if(!connected||!r)return 'Revisa els dos motors i les connexions de l’HC-SR04.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor del simulador a 9600 bauds.';
    const ms=cycles/16000,cart=r.cart;
    const pwm=[r.left*255,r.right*255],speed=Math.max(...pwm.map(Math.abs));
    const moving=speed>2;
    if(r.collision)return fail('Xoc. Revisa la distància i el sentit de les rodes.');
    if(Math.abs(r.y-38)>3||Math.abs(r.heading)>.12)return fail('Les dues rodes han de mantenir la trajectòria recta.');
    if(!n&&moving)return fail('Mesura amb el robot quiet.');
    if(n===7){
      for(const byte of rx){
        if(byte===65&&!command)command='A';
        if(byte===66&&ready){command='B';settled=null}
      }
      if(!command)return moving?fail('Espera l’ordre A abans de sortir.'):'Envia A per apropar-te a 15 cm.';
    }
    const target=n===6||command==='B'?30:command==='A'?15:20;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){buffer=(buffer+String.fromCharCode(byte)).slice(-32);continue}
      report=/^\d+,-?\d+$/.test(buffer.trim())?buffer.trim().split(',').map(Number):null;
      buffer='';
      reportedAt=ms;
      if(cart.lost&&report?.[0]===0&&report[1]===0)zeroSeen=true;
    }
    if(n===5&&reading&&reading.at!==lastReading){
      lastReading=reading.at;
      if(reading.cm===null){
        missingAt??=ms;
        recovered=0;
      }else if(missingAt!==null)recovered++;
    }
    if(missingAt!==null&&ms-missingAt>150&&recovered<3&&moving)
      return fail('Sense eco, frena i espera tres mesures vàlides seguides.');
    if(n===6&&speed>91)return fail('El PWM de les dues rodes ha de quedar entre −90 i 90.');
    // Allow a measurement period and the motor PWM edges to settle.
    const expected=n===1?120:Math.max(-100,Math.min(160,8*(r.cm-target)));
    const checkPWM=n===1&&moving||n===3||((n===4||n===5)&&moving&&!cart.lost);
    if(checkPWM&&pwm.some(v=>Math.abs(v-expected)>(n===1?4:18))){
      wrongAt??=ms;
      if(ms-wrongAt>170)return fail(n===1?'Avança amb PWM 120 a les dues rodes.':'Multiplica l’error per 8 i limita el PWM entre −100 i 160.');
    }else wrongAt=null;
    if(n===3){
      if(speed>145)fast=true;
      if(speed>6&&speed<50)slow=true;
    }
    if(cart.moving){
      settled=null;
      const direction=cart.leg===1?1:-1;
      if(pwm.every(v=>direction*v>5))tracked=true;
      if(cart.lost)return 'Sense eco · frena i espera tres lectures bones.';
      return !n?'Observa quan l’error canvia de signe.':cart.leg===1?'El carro s’allunya.':'El carro s’apropa.';
    }
    if(moving){settled=null;return 'Objectiu '+target+' cm · Error '+(r.cm-target)+' cm'}
    settled??=ms;
    if(ms-settled<360)return 'Comprovant l’aturada…';
    if(!reading||ms-reading.at/16000>400||reading.cm!==r.cm)return 'Revisa les mesures de l’HC-SR04.';
    if(!report||ms-reportedAt>400||report[0]!==r.cm||report[1]!==r.cm-target)
      return 'Revisa el monitor. Esperem '+r.cm+','+(r.cm-target)+'.';
    if(n&&Math.abs(r.cm-target)>(n===3?0:2))return 'Corregeix la separació fins a '+target+' cm.';
    if(n===3&&(!fast||!slow))return fail('Redueix el PWM progressivament.');
    if(command==='A'){ready=true;return 'Envia B per separar-te fins a 30 cm.'}
    if(n===5&&cart.leg&&(!zeroSeen||missingAt===null))return fail('Quan perdis l’eco, envia 0,0.');
    if(n&&cart.leg&&requested!==cart.leg&&!tracked)return fail('Segueix el carro mentre es mou.');
    const moves=!n?1:[4,5,6].includes(n)?2:0;
    if(cart.leg<moves){
      if(requested!==cart.leg){
        requested=cart.leg;
        tracked=false;
        view.allowCart(cart.leg);
      }
      return !n||cart.leg?'Prem «Apropa el carro».':'Prem «Allunya el carro».';
    }
    return true;
  };
}

// Coordinates are in centimetres, as in the other rover arenas.
export function drawLane(ctx){
  ctx.save();
  ctx.fillStyle='#15364b';
  ctx.fillRect(0,0,150,76);
  ctx.fillStyle='#e2edef';
  ctx.fillRect(0,16,150,39);
  ctx.fillStyle='#e3ae48';
  for(const y of [16,54])ctx.fillRect(0,y,150,1);
  ctx.fillStyle='#92afbf';
  for(let i=0;i<150;i+=8)ctx.fillRect(i,37.6,4,.8);
  ctx.fillStyle='#a5cdde';
  for(let i=5;i<=145;i+=5){
    const h=i%10===5?2:4;
    ctx.fillRect(i,16-h,.4,h);
  }
  ctx.restore();
}
export function drawCart(ctx,r,n){
  const {x,leg,moving,lost}=r.cart;
  const target=n===6?30:20;
  ctx.save();
  ctx.font='bold 4.7px system-ui';
  ctx.fillStyle='#fff';
  ctx.fillText(lost?'SENSE ECO':moving?(n===0||leg===2?'← EL CARRO S’APROPA':'EL CARRO S’ALLUNYA →'):'CARRO ATURAT',5,8.5);
  ctx.textAlign='right';
  ctx.fillStyle='#88ead7';
  ctx.fillText(n===7?'A 15  /  B 30 cm':'OBJECTIU  '+target+' cm',145,8.5);
  // A package cart, with its back face at the position used by the raycast.
  ctx.translate(x,28);
  ctx.fillStyle='#243c51';
  for(const i of [2,12])for(const j of [-1,18])ctx.fillRect(i,j,5,3);
  ctx.fillStyle='#804124';
  ctx.fillRect(0,0,18,20);
  ctx.fillStyle='#ed8736';
  ctx.fillRect(1,1,16,18);
  ctx.fillStyle='#ffc374';
  ctx.fillRect(7.5,1,3,18);
  ctx.fillStyle='#fff6df';
  ctx.fillRect(2.4,3,4.2,5);
  ctx.fillStyle='#724723';
  for(let i=0;i<3;i++)ctx.fillRect(3,4+i,3,.4);
  ctx.restore();
  ctx.save();
  ctx.font='bold 4.5px system-ui';
  ctx.textAlign='center';
  ctx.fillStyle='#fff';
  ctx.fillText(lost?'Esperant el senyal…':'Separació  '+r.cm+' cm',75,62);
  ctx.fillStyle='#49677b';
  ctx.fillRect(10,67,130,3);
  const mark=cm=>10+Math.min(cm,50)*2.6;
  ctx.fillStyle='#55dbc3';
  for(const goal of n===7?[15,30]:[target]){
    const margin=n===3?.5:2;
    ctx.fillRect(mark(goal-margin),66,margin*5.2,5);
  }
  if(!lost){
    ctx.fillStyle='#ffc25c';
    ctx.fillRect(mark(r.cm)-.8,64.5,1.6,8);
  }
  ctx.restore();
}
