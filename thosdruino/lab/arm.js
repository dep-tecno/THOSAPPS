import {checkServo} from './servo.js?v=uno-20261216-34';

const lessons=[
  ['On comença la llista?', 'Desa 45°, 75° i 135° en una llista anomenada angles. Demana angles[1]. Com que els índexs comencen a 0, el braç anirà a la segona posició.', 'Canvia l’índex 1 per 0 i després per 2. Quin angle obtens en cada cas?'],
  ['Tres ordres amb un bucle', 'Recorre la llista amb un for. Envia 45°, 75° i 135° al servo, amb 800 ms entre ordres. Repeteix la seqüència.', 'Canvia només el segon valor de la llista. Cal modificar el bucle?'],
  ['Marxa enrere', 'Conserva la llista i recorre-la des de l’índex 2 fins al 0. Espera 800 ms entre ordres.', 'Per què el bucle ha d’incloure el valor 0?'],
  ['Un pas per pulsació', 'Comença a 90°. Cada vegada que premis D8, avança una posició. Després de 135° torna a 45°. Mantén premut el botó i comprova que només avança un pas.', 'Què passaria si comprovessis només premut i no miressis l’estat anterior?'],
  ['Desem un angle', 'Comença a 90°. Tria un angle amb el potenciòmetre i prem D8 per desar-lo. El braç conserva aquest angle fins a la pròxima pulsació. Mira el valor al monitor.', 'Mou la roda sense prémer. Quina diferència hi ha entre la lectura d’A0 i l’angle desat?'],
  ['Grava i reprodueix', 'El braç segueix la roda. Tria tres angles separats almenys 15° entre si i prem D8 una vegada per cada angle. En deixar anar el botó per tercer cop, el braç els repeteix cada 800 ms i torna al control manual.', 'Grava un segon recorregut. Com evita el programa escriure fora de la llista?']
];
function config(n){
  const button=[3,4,5,7].includes(n),pot=button&&n!==3;
  return {arm:true,n,servo:true,pot,button,serial:pot,pins:['SG90 · S a D9, 5 V externs i GND comú',
    button?'Polsador D8 i GND':'',pot?'Potenciòmetre A0 · 9600 bauds':''].filter(Boolean).join(' · ')};
}
export const armParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
export const armFinals=[
  {group:19,sensor:config(6),name:'Una pausa per a cada angle',goal:'Combina una llista d’angles amb una altra de durades.',
    instructions:['Envia al servo de D9 les posicions 45°, 135°, 90° i 60°, en aquest ordre.',
      'Mantén la primera ordre 400 ms, la segona 800 ms, la tercera 400 ms i l’última 1200 ms.',
      'Utilitza el mateix índex per llegir l’angle i la durada. Repeteix el recorregut.']},
  {group:19,sensor:config(7),name:'Desfem el camí',goal:'Grava tres posicions i reprodueix-les en ordre invers.',
    instructions:['Fes que el servo de D9 segueixi el potenciòmetre d’A0 de 30° a 150°. Tria angles separats almenys 15° entre si.',
      'Desa un angle per pulsació de D8 amb INPUT_PULLUP. Escriu només l’angle desat en una línia a 9600 bauds.',
      'Quan deixis anar D8 per tercer cop, reprodueix el tercer angle, el segon i el primer, 800 ms cadascun.',
      'Torna al control amb la roda i prepara una nova gravació.']}
];

export function armCode({n,button,pot},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#include <Servo.h>','Incorpora la biblioteca Servo');
  add('Servo motor;','Crea el servo del braç');
  if(n<=3)add('int angles[3] = {45, 75, 135};','Llista amb tres angles');
  if(button){
    add('#define boto 8','Polsador connectat a GND');
    add('bool anterior = false;','Al principi el botó està lliure');
  }
  if(n===3)add('int i = 0;','Índex de la pròxima posició');
  if(pot)add('#define roda A0','Cursor del potenciòmetre');
  if(n===4)add('int desat = 90;','Recorda l’angle triat');
  if(n===5){
    add('int angles[3];','Reserva tres espais per als angles');
    add('int total = 0;','Encara no hem gravat cap angle');
  }
  add('void setup() {','Prepara la placa');
  add('  motor.attach(9);','Controla el braç per D9');
  if(!n)add('  motor.write(angles[1]);','L’índex 1 indica el segon angle');
  if(button)add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna');
  if(n===3)add('  motor.write(90);','Comença al centre');
  if(pot)add('  Serial.begin(9600);','Obre la comunicació sèrie');
  add('}','Fi de la preparació');
  add('void loop() {',n?'Repeteix les ordres':'El servo conserva la posició');
  if(n===1||n===2){
    if(n===1)add('  for (int i = 0; i < 3; i++) {','Recorre els índexs 0, 1 i 2');
    else add('  for (int i = 2; i >= 0; i--) {','Recorre els índexs 2, 1 i 0');
    add('    motor.write(angles[i]);','Llegeix l’angle de la llista');
    add('    delay(800);','Mantén l’ordre durant 800 ms');
    add('  }','Fi del recorregut');
  }
  if(button){
    add('  bool premut = digitalRead(boto) == LOW;','LOW indica que prems');
    if(pot)add('  int angle = map(analogRead(roda), 0, 1023, 30, 150);','Transforma la lectura en graus');
    if(n===5)add('  if (total < 3) motor.write(angle);','Segueix la roda mentre graves');
    add(n===5?'  if (premut && !anterior && total < 3) {':'  if (premut && !anterior) {',n===5?'Una pulsació nova i espai lliure':'Detecta l’inici de la pulsació');
    if(n===3){
      add('    motor.write(angles[i]);','Ves a la posició indicada');
      add('    i++;','Prepara el pas següent');
      add('    if (i == 3) i = 0;','Després del tercer pas torna al primer');
    }
    if(n===4)add('    desat = angle;','Guarda l’angle de la roda');
    if(n===5){
      add('    angles[total] = angle;','Guarda l’angle al primer espai lliure');
      add('    total++;','Compta una posició més');
    }
    if(pot)add('    Serial.println(angle);','Mostra només l’angle gravat');
    add('  }','Fi de la pulsació nova');
    if(n===4)add('  motor.write(desat);','Mantén l’últim angle gravat');
    add('  if (premut != anterior) delay(25);','Deixa passar els rebots del contacte');
    add('  anterior = premut;','Recorda l’estat per a la volta següent');
    if(n===5){
      add('  if (total == 3 && !premut) {','Comença en deixar anar el botó');
      add('    for (int i = 0; i < 3; i++) {','Recorre la llista gravada');
      add('      motor.write(angles[i]);','Recupera una posició');
      add('      delay(800);','Mantén l’ordre durant 800 ms');
      add('    }','Fi de la reproducció');
      add('    total = 0;','Prepara una nova gravació');
      add('  }','Torna al control amb la roda');
    }
  }
  add('}',n?'Torna al principi':'Repeteix el bucle buit');
  return lines.join('\n')+'\n';
}

// Mirror analogRead(A0) and the integer arithmetic of map() on the Uno.
export function dialAngle(percent){
  const adc=Math.min(1023,Math.floor(percent*1024/100));
  return 30+Math.floor(adc*120/1023);
}
const near=(a,b)=>a!=null&&Math.abs(a-b)<=2;
const steps=[45,75,135,45];
export function checkArm(task){
  const {n,serial}=task;
  if(!task.button){
    const sequence=n===0?[[75,500]]:n===6?[[45,400],[135,800],[90,400],[60,1200]]:
      (n===1?[45,75,135]:[135,75,45]).map(angle=>[angle,800]);
    return checkServo(task,sequence);
  }
  const record=n===5||n===7;
  const saved=[];
  let phase='start',down=false,at=0,previous=90,selected=90,printed=false,line='',failure='';
  const fail=msg=>{failure=msg+' Prem Reinicia.';return failure};
  return ({connected,valid,held,servo,cycles,position,baud,active,tx})=>{
    if(failure)return failure;
    if(!connected)return 'Revisa les connexions del servo i les entrades.';
    if(!valid)return 'Configura D8 amb INPUT_PULLUP.';
    if(serial&&(!active||Math.abs(baud-9600)>384))return 'Obre el monitor a 9600 bauds.';
    if(servo?.target==null)return 'Esperant impulsos a D9.';
    const ms=cycles/16000,pressed=!!(held&1),rise=pressed&&!down;
    down=pressed;
    const settled=a=>near(servo.target,a)&&near(servo.angle,a);
    const dial=dialAngle(position);
    if(phase==='start'){
      if(!settled(record?dial:90)||pressed)return record?'Fes que el braç segueixi la roda.':'Comença a 90° amb D8 lliure.';
      phase='ready';
    }
    if(phase==='ready'){
      if(serial&&!rise&&tx.length)return fail('Escriu només una línia per pulsació.');
      if(!record&&!settled(previous))return fail('El braç ha canviat sense prémer D8.');
      if(n===4){
        const target=[25,100,50][saved.length];
        if(position!==target){
          at=ms;
          if(pressed)return fail('Ajusta primer la roda.');
          return 'Posa la roda al '+target+' %.';
        }
        if(saved.length===2)return ms-at>350?true:'Comprovant que conserva l’angle…';
      }
      if(record){
        if(saved.some(a=>Math.abs(a-dial)<15)){
          if(pressed)return fail('Cal separar els angles almenys 15°.');
          return 'Tria un altre angle, a 15° o més dels gravats.';
        }
        if(!settled(dial)&&!pressed)return 'El braç ha de seguir la roda.';
      }
      if(rise){
        selected=serial?dial:steps[saved.length];
        at=ms;phase='press';printed=false;
      }
    }
    if(serial)for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-20);continue}
      if(phase!=='press'||printed)return fail('Escriu només una línia per pulsació.');
      if(!/^\d+$/.test(line.trim())||Math.abs(Number(line)-selected)>1)return fail('Revisa l’angle enviat al monitor.');
      line='';printed=true;
    }
    if(phase==='ready')return serial?'Prem D8 per gravar '+dial+'° ('+(saved.length+1)+'/'+(record?3:2)+').':'Prem D8 per anar a '+steps[saved.length]+'°.';
    if(phase==='press'){
      if(ms-at>350&&(!settled(selected)||serial&&!printed))return fail('Revisa la pulsació i l’angle.');
      if(pressed)return ms-at<100?'Comprovant la pulsació…':'Deixa anar D8.';
      if((serial&&!printed)||!settled(selected))return 'Comprovant la pulsació…';
      saved.push(selected);
      previous=selected;
      at=ms;
      if(n===3&&saved.length===steps.length)return true;
      if(!record||saved.length<3){phase='ready';return 'Correcte'}
      phase='play';
    }
    if(phase==='play'){
      const elapsed=ms-at;
      if(elapsed<2400){
        const i=Math.floor(elapsed/800),target=saved[n===7?2-i:i];
        const within=elapsed%800;
        if(within>100&&within<750&&(!near(servo.target,target)||within>350&&!settled(target)))
          return fail('Revisa l’ordre de reproducció i les pauses de 800 ms.');
        return 'Reproduint '+(i+1)+'/3 · '+target+'°';
      }
      phase='manual';
    }
    const last=saved[n===7?0:2];
    const target=[0,50,100].find(p=>[last,saved[2]].every(a=>Math.abs(a-dialAngle(p))>=15));
    if(position!==target)return 'Torna al control manual. Posa la roda al '+target+' %.';
    return settled(dial)?true:'Comprova que el braç torni a seguir la roda.';
  };
}

// Show what the sketch actually sent. Serial values are not a view into AVR memory.
export function armDisplay({n,serial}){
  const get=id=>document.getElementById('arm-'+id);
  const scene=get('scene'),link=get('link'),history=get('history');
  get('label').textContent=serial?'Últims angles al monitor':'Últimes ordres a D9';
  const cells=Array.from({length:n===6?4:3},()=>document.createElement('li'));
  history.replaceChildren(...cells);
  const values=[];
  let line='',last=null;
  function append(angle){
    if(values.length===cells.length)values.shift();
    values.push(angle);
  }
  return (servo,tx)=>{
    scene.hidden=false;
    const target=servo?.target;
    link.setAttribute('visibility',target==null?'hidden':'visible');
    if(servo)link.setAttribute('transform','rotate('+(servo.angle-90)+')');
    if(serial){
      for(const byte of tx){
        if(byte===13)continue;
        if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-20);continue}
        if(/^\d+$/.test(line.trim())&&Number(line)<=180)append(Number(line));
        line='';
      }
    }else if(target!=null&&(last==null||!near(target,last))){
      append(target);
      last=target;
    }
    const active=values.findLastIndex(a=>near(target,a));
    cells.forEach((cell,i)=>{
      const label=values[i]==null?'—':values[i]+'°';
      if(cell.textContent!==label)cell.textContent=label;
      cell.classList.toggle('active',i===active);
    });
  };
}
