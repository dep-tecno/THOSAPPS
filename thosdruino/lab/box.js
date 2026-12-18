const lessons=[
  ['Quatre xifres amb una roda','Divideix la lectura d’A0 per 256. La divisió entera dona una xifra del 0 al 3. Mou la roda i comprova les quatre zones al monitor sèrie.','Quina és la primera lectura d’A0 que dona la xifra 2?'],
  ['Una pulsació, una xifra','Tria la xifra amb la roda. Escriu-la al monitor només quan comencis a prémer D8. Encara que mantinguis el botó premut, ha de sortir una sola línia.','Gira la roda mentre mantens D8 premut. Quan arribarà la nova xifra al monitor?'],
  ['El pestell','Comença amb el pestell tancat a 45°. Confirma la xifra 2 amb D8 per obrir a 135°. Qualsevol altra xifra confirmada torna a tancar.','Canvia la xifra sense prémer D8. Què fa el pestell?'],
  ['Dues xifres amb switch','Obre amb 1 i després 3. La variable pas recorda quantes xifres has encertat. Cada case tracta un estat. Prova un error i després la clau correcta. Una nova pulsació tanca la caixa. Mira el pas al monitor.','Què evita cada break? Observa què passa si treus el primer.'],
  ['Una combinació en una llista','Desa la combinació 1, 3, 2 en una llista. El pas indica l’índex de la pròxima xifra. En arribar al pas 3, obre. Prova un error i després la clau correcta. Un error o una nova pulsació amb la caixa oberta torna al pas 0.','Per què comprovem si pas val 3 abans de llegir clau[pas]?'],
  ['Una pista de color','Obre amb 1, 3, 2. Mostra vermell al pas 0, groc mentre la combinació és incompleta i verd quan la caixa és oberta. Prova una combinació incorrecta i després la bona. Prem una altra vegada per tancar.','Canvia la combinació a la llista. Quines altres línies cal modificar per fer servir tres xifres diferents?']
];
function config(n){
  const button=n>0,servo=n>=2,led=n>=5;
  return {box:true,n,button,servo,led,yellow:led,pot:true,serial:true,
    pins:['Potenciòmetre A0',button?'Polsador D8 i GND':'',servo?'SG90 · D9, 5 V externs i GND comú':'',
      led?'R D2, Y D3, G D4':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const boxParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const dial='Divideix A0 en quatre zones iguals, del 0 al 3. Confirma una sola xifra per pulsació de D8 amb INPUT_PULLUP.';
const colors='Comença al pas 0 amb vermell. Encén només el groc als passos 1 i 2, i només el verd al pas 3. Mantén D9 a 45° fins al pas 3, quan obres a 135°.';
const monitor='Escriu només el pas resultant en una línia a 9600 bauds per cada pulsació acceptada. Una xifra incorrecta torna al pas 0.';
export const boxFinals=[
  {group:20,sensor:config(6),name:'La tecla d’esborrar',goal:'Permet corregir una xifra sense tornar a començar.',
    instructions:[dial,colors,'Obre amb 1, 2, 1. Abans d’obrir, el 3 esborra l’última xifra encertada. Al pas 0, el 3 manté el 0. Amb la caixa oberta, qualsevol pulsació tanca i torna a 0.',monitor]},
  {group:20,sensor:config(7),name:'Tancament automàtic',goal:'Obre la caixa durant tres segons i torna-la a tancar amb millis().',
    instructions:[dial,colors,'Obre amb 3, 0, 1. Ignora les pulsacions mentre està oberta. Al cap de tres segons, tanca, torna al pas 0 i escriu també aquest 0 al monitor.',monitor]}
];

export function boxCode({n,servo,button,led},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(servo){
    add('#include <Servo.h>','Incorpora la biblioteca Servo');
    add('Servo pestell;','Crea el servo que mou el pestell');
  }
  add('#define roda A0','Cursor del potenciòmetre');
  if(button){
    add('#define boto 8','Polsador connectat a GND');
    add('bool anterior = false;','El botó comença lliure');
  }
  if(n>=3)add('int pas = 0;','Nombre de xifres correctes');
  if(n>=4)add('int clau[3] = {1, 3, 2};','Combinació de tres xifres');
  if(led){
    add('#define vermell 2','Inici');
    add('#define groc 3','Combinació incompleta');
    add('#define verd 4','Caixa oberta');
  }
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  if(button)add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna');
  if(servo){
    add('  pestell.attach(9);','Envia els impulsos per D9');
    add('  pestell.write(45);','Comença amb la caixa tancada');
  }
  if(led)for(const color of ['vermell','groc','verd'])add('  pinMode('+color+', OUTPUT);','Configura el '+color);
  add('}','Fi de la preparació');
  add('void loop() {','Llegeix la roda');
  add('  int xifra = analogRead(roda) / 256;','Transforma 0–1023 en 0, 1, 2 o 3');
  if(!button){
    add('  Serial.println(xifra);','Mostra la xifra de la roda');
    add('  delay(150);','Dona temps per llegir el monitor');
  }else{
    add('  bool premut = digitalRead(boto) == LOW;','LOW indica que prems');
    add('  if (premut && !anterior) {','Només en començar a prémer');
    if(n===2){
      add('    if (xifra == 2) {','Si és la xifra correcta');
      add('      pestell.write(135);','Obre');
      add('    } else {','Amb qualsevol altra xifra');
      add('      pestell.write(45);','Tanca');
      add('    }','Fi de la decisió');
    }
    if(n===3){
      add('    switch (pas) {','Tria el cas de l’estat actual');
      add('      case 0:','Encara no tenim cap encert');
      add('        if (xifra == 1) pas = 1;','Avança si reps un 1');
      add('        break;','Surt del switch');
      add('      case 1:','Ja tenim el primer encert');
      add('        if (xifra == 3) pas = 2;','Un 3 completa la combinació');
      add('        else pas = 0;','Una altra xifra reinicia el procés');
      add('        break;','Surt del switch');
      add('      case 2:','La caixa ja és oberta');
      add('        pas = 0;','Torna al principi');
      add('        break;','Surt del switch');
      add('    }','Fi dels casos');
    }
    if(n>=4){
      add('    if (pas == 3) {','Si ja era oberta');
      add('      pas = 0;','Torna a tancar');
      add('    } else if (xifra == clau[pas]) {','Compara amb la xifra esperada');
      add('      pas++;','Avança un pas');
      add('    } else {','En cas d’error');
      add('      pas = 0;','Comença de nou');
      add('    }','Fi de la comprovació');
    }
    if(n>=3){
      add('    if (pas == '+(n===3?2:3)+') pestell.write(135);','Obre si tens tots els encerts');
      add('    else pestell.write(45);','En els altres casos, tanca');
      add('    Serial.println(pas);','Mostra el pas resultant');
    }else add('    Serial.println(xifra);','Mostra la xifra confirmada');
    add('  }','Fi de la pulsació nova');
    if(led){
      add('  digitalWrite(vermell, pas == 0);','Al principi');
      add('  digitalWrite(groc, pas == 1 || pas == 2);','Falten xifres');
      add('  digitalWrite(verd, pas == 3);','Caixa oberta');
    }
    add('  if (premut != anterior) delay(25);','Espera que el contacte s’estabilitzi');
    add('  anterior = premut;','Recorda el botó per a la volta següent');
  }
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}

// Four bands of 256 ADC values. The maximum reading on an Uno is 1023.
export const dialDigit=percent=>Math.min(3,Math.floor(percent/25));

function serialLines(){
  let buffer='';
  return bytes=>{
    const lines=[];
    for(const byte of bytes){
      if(byte===13)continue;
      if(byte===10){lines.push(buffer.trim());buffer=''}
      else buffer=(buffer+String.fromCharCode(byte)).slice(-32);
    }
    return lines;
  };
}

// Follow actual presses, even when the learner tries a different sequence from the hint.
export function checkBox({n,servo:hasServo,led}){
  const read=serialLines();
  const code=n===3?[1,3]:n===6?[1,2,1]:n===7?[3,0,1]:[1,3,2];
  const trials=n===1?[1,3,0]:[1,2,0];
  const seen=new Set();
  let lastDigit=-1,consistent=0;
  let step=0,trial=0,wrong=false,erased=false,complete=false;
  let down=false,ready=false,autoAt=null,pending=null,failed='';
  const fail=text=>{failed=text+' Prem Reinicia.';return failed};
  return ({connected,active,baud,position,tx,held,valid,servo,cycles,mask})=>{
    if(failed)return failed;
    if(!connected)return 'Revisa el muntatge i la massa comuna.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    const lines=read(tx),digit=dialDigit(position);
    if(!n){
      if(lastDigit!==digit){consistent=0;lastDigit=digit}
      for(const line of lines)consistent=line===String(digit)?consistent+1:0;
      if(consistent>=2)seen.add(digit);
      const next=[0,1,2,3].find(d=>!seen.has(d));
      if(next==null)return true;
      return digit===next?'Comprova la divisió per 256 al monitor.':'Tria la xifra '+next+' amb la roda.';
    }
    if(!valid)return 'Configura D8 amb INPUT_PULLUP.';
    const ms=cycles/16000,pressed=!!(held&1),rise=pressed&&!down;
    down=pressed;
    const opened=()=>n===2?step===2:step===code.length;
    const rightAngle=()=>{
      const angle=opened()?135:45;
      return !hasServo||servo?.target!=null&&Math.abs(servo.target-angle)<=2&&Math.abs(servo.angle-angle)<=2;
    };
    const rightColor=()=>!led||(mask&28)===(opened()?16:step?8:4);
    if(!ready){
      if(pressed||ms<280||!rightAngle()||!rightColor())return !hasServo?'Deixa el polsador lliure.':
        'Comença a 45°'+(led?' amb el vermell.':'.');
      ready=true;
    }
    if(autoAt!=null&&ms-autoAt>=2910){
      if(lines.length){
        if(lines.length!==1||lines[0]!=='0')return fail('Escriu un 0 quan es tanqui.');
        step=0;autoAt=null;pending={at:ms,reported:true,automatic:true};
      }else if(ms-autoAt>3150)return fail('Tanca als tres segons i escriu un 0.');
      else return 'Esperant el tancament…';
    }else{
      if(rise&&autoAt==null){
        if(pending)return fail('Espera que acabi el pas abans de tornar a prémer.');
        if(n<3){
          step=digit;
          if(digit===trials[trial])trial++;
          complete=trial===trials.length;
        }else if(opened()){
          step=0;
          complete=n===6?erased:wrong;
        }else if(n===6&&digit===3){
          if(step===2)erased=true;
          step=Math.max(0,step-1);
        }else if(digit===code[step]){
          step++;
          if(n===7&&opened())autoAt=ms;
        }else{
          if(step>0)wrong=true;
          step=0;
        }
        pending={at:ms,reported:false};
      }
      for(const line of lines){
        if(!pending||pending.reported)return fail('Envia una sola línia per pulsació.');
        if(line!==String(step))return fail(n<3?'Revisa la xifra confirmada.':'Revisa el canvi de pas i el monitor.');
        pending.reported=true;
      }
    }
    if(pending){
      const elapsed=ms-pending.at;
      if(elapsed>350){
        if(!pending.reported)return fail('Falta el valor al monitor.');
        if(!rightAngle())return fail('Revisa la posició del pestell.');
        if(!rightColor())return fail('Revisa el color del semàfor.');
      }
      if(pressed)return 'Deixa anar D8.';
      if(elapsed<80||!pending.reported||!rightAngle()||!rightColor())return 'Comprovant el pas…';
      if(pending.automatic||complete)return true;
      pending=null;
    }
    if(!rightAngle()||!rightColor())return fail('El pestell o el llum han canviat abans d’hora.');
    if(autoAt!=null)return 'Espera tres segons sense tancar manualment.';
    const undo=n===6&&!erased&&step===2;
    const testError=n>=3&&n<=5&&!wrong&&step===code.length-1;
    const next=n<3?trials[trial]:opened()?0:undo?3:testError?0:code[step];
    const reason=n<3?'':opened()?'Tanca · ':undo?'Esborra · ':testError?'Prova d’error · ':'';
    return reason+(digit===next?'Prem D8 per confirmar la xifra '+next+'.':'Tria la xifra '+next+' amb la roda.');
  };
}

// The bolt follows the emulated shaft. The readout comes from UART, not the grader.
export function boxDisplay({n,servo,led}){
  const read=serialLines(),get=id=>document.getElementById('box-'+id);
  const scene=get('scene'),bolt=get('bolt'),state=get('state'),output=get('output');
  const lights=get('lights');
  scene.querySelector('svg').setAttribute('viewBox',servo?'0 0 360 96':'0 0 220 96');
  get('lock').setAttribute('visibility',servo?'visible':'hidden');
  lights.setAttribute('visibility',led?'visible':'hidden');
  get('caption').textContent=n>=3?'PAS AL MONITOR':'XIFRA AL MONITOR';
  output.textContent='—';
  return (shaft,mask,tx)=>{
    scene.hidden=false;
    for(const line of read(tx))output.textContent=/^[0-3]$/.test(line)?line:'?';
    if(!servo)return;
    const valid=shaft?.target!=null;
    const angle=shaft?.angle??45;
    bolt.setAttribute('visibility',valid?'visible':'hidden');
    bolt.setAttribute('transform','translate('+(-Math.round(34*Math.max(0,Math.min(1,(angle-45)/90))))+' 0)');
    state.textContent=!valid?'Sense impulsos':angle<=47?'Tancada':angle>=133?'Oberta':'En moviment';
    if(led)for(let i=0;i<3;i++)lights.children[i].setAttribute('opacity',mask&(4<<i)?1:.18);
  };
}
