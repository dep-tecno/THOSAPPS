const lessons=[
  ['La primera entrega','Avança fins que el KY-033 de D12 vegi la primera franja negra. Al monitor escriu la distància frontal i el color del terra, separats per una coma. El negre és 1 i el blanc és 0.','Compara la xifra de l’HC-SR04 amb la del KY-033. Quin dels dos mira el terra?'],
  ['Tres parades','Arriba a la parada 3. Suma una parada només en entrar en una franja. Ara el segon valor del monitor és el recompte.','Quan el robot es queda quiet sobre el negre, per què no continua sumant parades?'],
  ['Una caixa al passadís','Continua cap a la parada 3. Si la caixa és a 15 cm o menys, atura’t sense perdre el recompte. Quan el robot hagi frenat, prem «Retira la caixa» i comprova que reprèn la ruta.','La distància augmenta de cop en retirar la caixa. Què detecta ara el sensor?'],
  ['Envia un encàrrec','Deixa el robot quiet a la sortida. Escriu 1, 2 o 3 al monitor sèrie i prem «Envia». El robot ha d’anar a la parada que has triat.','Reinicia i prova una altra destinació. Per què restem el caràcter 0 a la dada rebuda?'],
  ['Una ordre equivocada','Envia 9 i comprova que el robot no surt. Després envia 3. Quan freni davant la caixa, envia 2. El robot ha de conservar el primer encàrrec vàlid. Retira la caixa.','Quina condició evita que una ordre nova substitueixi la destinació durant el trajecte?'],
  ['Dues entregues','Envia 1 i espera que el robot s’aturi a la primera parada. Després envia 3. Retira la caixa quan freni i acaba el segon encàrrec sense reiniciar el recompte.','A la primera parada, prova d’enviar 1 un altre cop. Què impedeix que el robot intenti tornar enrere?']
];
const config=n=>({robot:'delivery',n,serial:true,
  pins:'L298N · E 3/6/7 · D 11/4/5 (EN/IN/IN) · KY-033 S D12 · HC-SR04 TRIG D8, ECHO D9 · 9600 bauds'});
export const deliveryParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const drive='ENA, IN1 i IN2 a D3, D6 i D7. ENB, IN3 i IN4 a D11, D4 i D5. Per avançar posa la primera entrada de cada parella a HIGH i la segona a LOW.';
const observe='Compta cada entrada al negre (D12 a HIGH). Mesura amb TRIG D8 i ECHO D9 cada 65 ms com a mínim. Envia els cm i el recompte separats per una coma a 9600 bauds.';
const stop='Si no hi ha eco o queden 15 cm o menys, frena. Prem «Retira la caixa» quan el robot estigui aturat. Continua sense perdre el recompte.';
export const deliveryFinals=[
  {group:31,sensor:config(6),name:'Descàrrega automàtica',goal:'Surt sense esperar cap ordre. Atura’t un segon a la parada 1 i acaba a la 3.',
    instructions:[drive,observe,'Fes la pausa una sola vegada. Travessa la parada 2 sense aturar-te.',stop]},
  {group:31,sensor:config(7),name:'Un paquet fràgil',goal:'Fes dos encàrrecs amb velocitats diferents. Espera cada ordre al monitor sèrie.',
    instructions:[drive,observe,'Envia 2 i vés a la segona parada a PWM 150. Quan hi arribis, espera que enviïs 3. Fes l’últim tram a PWM 80 per protegir la càrrega.',stop]}
];

// The shared robot sketch supplies the wheel driver and ultrasonic measurement.
export function deliveryGlobals(add,n){
  add('const int lector = 12;','El KY-033 mira el terra');
  if(n>=1){
    add('int parada = 0;','Comencem abans de la primera franja');
    add('bool anterior = false;','El terra de sortida és blanc');
  }
  if(n>=3)add('int desti = 0;','Sense encàrrec, esperem');
}
export function deliveryLoop(add,n){
  add('  int cm = distancia();','Mesura l’espai lliure al davant');
  add('  bool negre = digitalRead(lector) == HIGH;','Som en una parada?');
  if(n>=1){
    add('  if (negre && !anterior) parada++;','Compta només en entrar al negre');
    add('  anterior = negre;','Desa el color del terra');
  }
  if(n>=3){
    if(n===5)add('  if (parada == desti) desti = 0;','Allibera el robot en arribar');
    add('  if (Serial.available() > 0) {','Ha arribat una ordre?');
    add("    int ordre = Serial.read() - '0';",'Converteix el caràcter en un nombre');
    const condition=(n>=4?'desti == 0 && ':'')+(n===5?'ordre > parada':'ordre >= 1')+' && ordre <= 3';
    add('    if ('+condition+') {',n===5?'Només accepta parades que quedin al davant':n===4?'Només accepta una ordre si està lliure':'Accepta les parades de l’1 al 3');
    add('      desti = ordre;','Desa la destinació');
    add('    }','Fi de la validació');
    add('  }','Fi de la recepció');
  }
  add('  Serial.print(cm);','Distància en centímetres');
  add('  Serial.print(",");','Separa els dos valors');
  add('  Serial.println('+(n?'parada':'negre')+');',n?'Mostra les parades comptades':'Mostra el color');
  if(n>=2)add('  if (cm <= 15) rodes(0, 0);','Frena davant un obstacle o sense eco');
  else add('  if (cm == 0) rodes(0, 0);','Sense eco, atura el robot');
  add('  else if ('+(!n?'negre':n<3?'parada >= 3':'parada >= desti')+') rodes(0, 0);',n>=3?'Espera si no hi ha encàrrec o ja hi ets':'Atura’t a la destinació');
  add('  else rodes(150, 150);','Avança si el pas és lliure');
  add('  delay(65);','Separa els impulsos d’ultrasons');
}

export function checkDelivery({n},view){
  const first=n===5?1:n===7?2:0;
  let dest=n===0?1:n<3||n===6?3:0;
  let buffer='',report=null,reportedAt=0,stopped=null,failed='',doneFirst=false;
  let invalidTest=false,reroutedAt=null,waitingAt=null,blocked=false,wrongSpeedAt=null,cruiseAt=null;
  const fail=message=>failed=message+' Prem Reinicia.';
  return ({connected,active,valid,baud,rover:r,reading,cycles,tx,rx})=>{
    if(failed)return failed;
    if(!connected||!r)return 'Revisa els motors, el KY-033 i l’HC-SR04.';
    if(!valid)return 'Configura el KY-033 a D12 com a entrada.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor del simulador a 9600 bauds.';
    const ms=cycles/16000;
    const moving=Math.max(Math.abs(r.left),Math.abs(r.right))>.01;
    if(moving)stopped=null;
    else stopped??=ms;
    const still=stopped!==null&&ms-stopped>=360;
    const at=i=>r.crossings===i&&r.black&&still;
    if(r.collision)return fail('Xoc. Frena abans de la caixa o la paret.');
    if(Math.abs(r.y-38)>5||r.left<-.02||r.right<-.02)return fail('Mantén el robot al passadís i avança recte.');
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){
        report=/^\d+,\d+$/.test(buffer.trim())?buffer.trim().split(',').map(Number):null;
        reportedAt=ms;
        buffer='';
      }else buffer=(buffer+String.fromCharCode(byte)).slice(-32);
    }
    const telemetry=()=>reading&&cycles-reading.at<16000000&&report&&ms-reportedAt<800&&
      Math.abs(report[0]-r.cm)<=1&&report[1]===r.crossings;
    for(const byte of rx){
      const command=byte-48;
      if(n===4&&command===9&&!dest)invalidTest=true;
      if(n===4&&command===2&&blocked)reroutedAt=ms;
      if(dest||command<1||command>3)continue;
      if(n===4&&!invalidTest)return fail('Comença amb la prova de l’ordre 9.');
      if(first&&command<=r.crossings)continue;
      if(n!==3&&command!==(first&&!doneFirst?first:3))return fail('Comprova la destinació demanada.');
      dest=command;
    }
    if(!dest){
      if(moving)return fail('Espera una ordre vàlida abans de sortir.');
      if(n===4&&!invalidTest)return 'Envia 9 pel monitor sèrie.';
      if(n===3)return 'Envia 1, 2 o 3 pel monitor sèrie.';
      return 'Envia '+(first&&!doneFirst?first:3)+' pel monitor sèrie.';
    }
    if(n===7){
      // Check both wheels throughout each leg, allowing short PWM transitions.
      const pwm=doneFirst?80:150;
      if(moving&&Math.max(Math.abs(r.left*255-pwm),Math.abs(r.right*255-pwm))>=6){
        wrongSpeedAt??=ms;
        if(ms-wrongSpeedAt>120)return fail('Revisa el PWM. Calen '+pwm+' a les dues rodes.');
      }else{
        wrongSpeedAt=null;
        if(moving)cruiseAt=ms;
      }
    }
    if(n===6&&!doneFirst){
      if(r.black&&r.crossings===1&&!moving)waitingAt??=ms;
      if(waitingAt!==null&&moving){
        if(Math.abs(ms-waitingAt-1000)>160)return fail('La descàrrega ha de durar un segon.');
        doneFirst=true;
      }
      if(!doneFirst&&r.crossings===1&&!r.black)return fail('Cal parar un segon a la primera franja.');
      if(!doneFirst&&waitingAt!==null){
        if(ms-waitingAt>1160)return fail('La descàrrega ha de durar un segon.');
        return 'Comprovant el segon de descàrrega…';
      }
    }
    if(n===6&&at(2))return fail('Travessa la parada 2 sense frenar.');
    if(r.box&&r.cm<=15&&still){
      if(r.cm<12)return fail('Has frenat massa a prop de la caixa.');
      if(!telemetry())return 'Mostra els cm i el recompte separats per una coma.';
      blocked=true;
      if(n===4&&reroutedAt===null)return 'Envia 2 mentre esperes davant la caixa.';
      if(n===4&&ms-reroutedAt<350)return 'Comprovant que conserva l’encàrrec…';
      view.allowRemoval();
      return 'Prem «Retira la caixa».';
    }
    if(r.crossings>dest||r.crossings===dest&&!r.black)return fail('Has passat de llarg la parada '+dest+'.');
    if(at(dest)){
      if(!telemetry())return 'Revisa el monitor. Esperem '+r.cm+','+r.crossings+'.';
      if(first&&!doneFirst){
        if(n===7&&cruiseAt===null)return fail('Revisa el PWM del primer tram.');
        cruiseAt=null;
        dest=0;
        doneFirst=true;
        return 'Envia 3 pel monitor sèrie.';
      }
      if(view.hasBox&&(!blocked||r.box))return fail('Cal aturar-se davant la caixa.');
      if(n===7&&cruiseAt===null)return fail('Revisa el PWM del paquet fràgil.');
      return true;
    }
    if(still&&!telemetry())return 'Revisa el monitor. Esperem '+r.cm+','+r.crossings+'.';
    if(still)return 'Comprova la lectura dels sensors i la destinació.';
    return 'En ruta · Parada '+r.crossings+' · Destinació '+dest;
  };
}
