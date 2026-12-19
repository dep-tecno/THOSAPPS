import {opening} from './valve.js?v=uno-20261216-32';

const lessons=[
  ['Quanta humitat falta?', 'A la simulació, 900 representa terra seca i 300, terra molt humida. A l’aula, mesura aquests valors amb la teva sonda. L’objectiu és un 60 % d’humitat. Calcula quants punts falten per arribar-hi i mostra’ls al monitor. Si ja hi ha prou humitat, mostra 0.', 'Amb el sòl al 75 %, què mostraria el programa si traguessis max()?'],
  ['Una vàlvula amb servo', 'El braç del servo representa una vàlvula. Mou el regulador d’humitat. Per sota del 60 %, obre la vàlvula a 135°. A partir del 60 %, tanca a 45°. Mostra l’angle al monitor.', 'Compara el 59 % amb el 60 %. Què passaria si la lectura oscil·lés entre aquests valors?'],
  ['Regulem el cabal', 'Com més humitat falta, més obrim la vàlvula. Transforma els 0–60 punts que falten en un angle de 45° a 135°. Mostra l’angle al monitor.', 'Amb un 30 % d’humitat, quants punts falten? A quin angle correspon?'],
  ['Dos llindars de reg', 'Obre al 30 % o menys i tanca al 60 % o més. Entremig, conserva la decisió anterior. Mostra l’angle al monitor. Prova el 45 % pujant i baixant.', 'Per què el mateix 45 % pot correspondre a dues posicions diferents?'],
  ['El reg canvia la lectura', 'Ara el reg fa pujar la humitat de la terra virtual. Obre al 30 % o menys i tanca al 60 % o més. Mostra la humitat al monitor. Quan s’aturi el reg, prem «Asseca el sòl».', 'Això és la realimentació. El programa torna a mesurar allò que acaba de modificar. Per què la humitat pot passar una mica del 60 %?'],
  ['La pluja té prioritat', 'Mantén els dos llindars. Si la placa de pluja està mullada, tanca encara que la terra estigui seca. La placa indica pluja quan A1 baixa de 550. Mostra la humitat del sòl al monitor.', 'Mulla la placa a mig reg i torna a assecar-la. Quina variable recorda si cal acabar de regar?']
];
function config(n){
  const servo=n>0,rain=n===5||n===7;
  return {irrigation:true,n,soil:true,rain,servo,serial:true,feedback:n>=4,
    pins:['YL-69 · AO a A0',rain?'Pluja · AO a A1':'','Sensors a 5 V i GND',
      servo?'SG90 · D9, 5 V externs i GND comú':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const irrigationParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
const read='Converteix A0 en humitat del 0 % al 100 %. A0 val 900 en sec i 300 amb la terra molt humida. Escriu només el percentatge enter, sense símbol, en una línia a 9600 bauds cada 100 ms.';
export const irrigationFinals=[
  {group:21,sensor:config(6),name:'Un final suau',goal:'Redueix el cabal abans d’arribar a l’objectiu.',
    instructions:[read,'Amb menys del 40 % d’humitat, obre el servo de D9 a 135°. Del 40 % fins a menys del 60 %, obre a mitges a 90°.',
      'A partir del 60 %, tanca a 45°. Prem «Asseca el sòl» per comprovar que el cicle torna a començar.']},
  {group:21,sensor:config(7),name:'Després de la pluja',goal:'Espera dos segons seguits sense pluja abans de regar.',
    instructions:[read,'Comença a 45°. Si A1 baixa de 550, tanca immediatament i reinicia el temps d’espera.',
      'Utilitza millis() per esperar dos segons seguits sense pluja. Continua mesurant mentre esperes.',
      'Si la terra encara no arriba al 60 %, obre a 135°. En arribar al 60 %, tanca a 45°.']}
];

export function irrigationCode({n,servo,rain,feedback},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(servo){
    add('#include <Servo.h>','Incorpora la biblioteca Servo');
    add('Servo valvula;','Crea el servo de la vàlvula');
  }
  add('#define sonda A0','Sortida analògica de la sonda de terra');
  if(rain)add('#define placa A1','Sortida analògica de la placa de pluja');
  add('const int objectiu = 60;','Percentatge que volem assolir');
  if(n>=3)add('bool calRegar = false;','Recorda si hi ha un reg pendent');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre el monitor sèrie');
  if(servo){
    add('  valvula.attach(9);','Controla el servo per D9');
    add('  valvula.write(45);','Comença amb la vàlvula tancada');
  }
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix la mesura');
  add('  int lectura = analogRead(sonda);','Llegeix la sonda');
  add('  int humitat = map(lectura, 900, 300, 0, 100);','Passa de la lectura al percentatge');
  add('  humitat = constrain(humitat, 0, 100);','Limita el resultat al rang de la sonda');
  if(!n||n===2)add('  int falta = max(0, objectiu - humitat);','Evita un resultat negatiu');
  if(n>=3){
    add('  if (humitat <= 30) calRegar = true;','Comença un cicle de reg');
    add('  if (humitat >= objectiu) calRegar = false;','Acaba el cicle');
  }
  if(rain)add('  bool plou = analogRead(placa) < 550;','Comprova si hi ha gotes a la placa');
  if(servo){
    if(n===2)add('  int angle = map(falta, 0, objectiu, 45, 135);','Converteix els punts que falten en graus');
    else{
      add('  int angle = 45;','Per defecte, tanca la vàlvula');
      if(n===1)add('  if (humitat < objectiu) angle = 135;','Obre si falta humitat');
      else if(rain)add('  if (calRegar && !plou) angle = 135;','Obre només si cal regar i no plou');
      else add('  if (calRegar) angle = 135;','Mantén oberta la vàlvula mentre calgui');
    }
    add('  valvula.write(angle);','Envia la posició al servo');
  }
  if(!n)add('  Serial.println(falta);','Mostra els punts que falten');
  else if(feedback)add('  Serial.println(humitat);','Observa com canvia la humitat mesurada');
  else add('  Serial.println(angle);','Mostra l’angle demanat');
  add('  delay(100);','Espera una dècima de segon');
  add('}','Torna a llegir la sonda');
  return lines.join('\n')+'\n';
}

export function irrigationDisplay({servo:hasValve,feedback},probe){
  const get=id=>document.getElementById('irrigation-'+id);
  const scene=get('scene'),stream=get('stream'),lever=get('lever'),flow=get('flow');
  const percent=get('percent'),level=get('level'),soil=get('soil');
  const electrodes=document.getElementById('comp-'+probe?.id)?.querySelector('[data-moisture]');
  get('pipe').setAttribute('visibility',hasValve?'visible':'hidden');
  let last=-1;
  return (servo,[moisture],cycles)=>{
    scene.hidden=false;
    const fraction=opening(servo);
    if(last!==moisture){
      last=moisture;
      percent.textContent=moisture+' %';
      level.setAttribute('width',1.68*moisture);
      soil.setAttribute('opacity',moisture/100);
      if(feedback)electrodes?.setAttribute('opacity',moisture/100);
    }
    if(hasValve){
      lever.setAttribute('transform','rotate('+(90-90*fraction)+' 142 17)');
      stream.setAttribute('opacity',fraction?1:0);
      stream.setAttribute('stroke-width',2+4*fraction);
      stream.setAttribute('stroke-dashoffset',-(cycles/16000000*50)%10);
    }
    flow.textContent=!hasValve?'Sòl manual':servo?.target==null?'Sense impulsos':
      (feedback?'Reg automàtic':'Sòl manual')+' · Cabal '+Math.round(fraction*100)+' %';
  };
}

// Each pair is a manual soil setting and the expected serial reading.
const trials=[
  [[0,60],[40,20],[60,0],[80,0]],
  [[0,135],[59,135],[60,45],[100,45],[30,135]],
  [[0,135],[30,90],[50,60],[60,45],[100,45]],
  [[0,135],[45,135],[60,45],[45,45],[31,45],[30,135]]
];

export function checkIrrigation({n,rain,feedback}){
  let index=0,previous=-1,since=0,buffer='',reading=null,printed=-Infinity;
  let phase=rain?'wet':'water',full=false,middle=false,opened=false,failed='';
  const fail=text=>failed=text+' Prem Reinicia.';
  return ({connected,active,baud,tx,servo,garden:[h,plate],cycles})=>{
    if(failed)return failed;
    if(!connected)return 'Revisa les connexions i la massa comuna.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
    const ms=cycles/16000;
    const at=angle=>servo?.target!=null&&Math.abs(servo.target-angle)<=2&&Math.abs(servo.angle-angle)<=2;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte===10){
        reading=/^\d+$/.test(buffer.trim())?Number(buffer):null;
        printed=ms;
        buffer='';
      }else buffer=(buffer+String.fromCharCode(byte)).slice(-32);
    }
    if(!feedback){
      if(previous!==h){previous=h;since=ms}
      const hint=()=>'Posa la humitat del sòl al '+trials[n][index][0]+' %.';
      const [target,value]=trials[n][index];
      if(h!==target)return hint();
      if(ms-since<300)return 'Mantén la humitat al '+h+' %.';
      if(n&&!at(value))return 'Revisa l’angle de la vàlvula a D9. Esperem '+value+'°.';
      if(printed<since+150||printed<ms-250||reading!==value)return 'Revisa la dada del monitor. Esperem '+value+'.';
      return ++index===trials[n].length||hint();
    }

    // Follow the measured response, including the time taken to move the arm.
    const writes=printed>ms-230&&reading!==null&&Math.abs(reading-h)<=2;
    const wet=plate>50;
    if(phase==='wet'){
      if(plate!==100)return 'Posa la placa de pluja al 100 %.';
      if(ms<400||!at(45)||h!==20)return 'Amb pluja i terra seca, tanca a 45°.';
      if(!writes)return 'Mostra la humitat al monitor cada 100 ms.';
      phase='ready';
    }
    if(phase==='ready'){
      if(wet)return 'Posa la placa de pluja al 0 %.';
      phase='water';
      opened=false;
      since=ms;
    }
    if(phase==='water'){
      if(rain&&wet){
        phase='ready';
        return 'Torna a posar la placa de pluja al 0 %.';
      }
      const elapsed=ms-since;
      if(n===7&&elapsed<1850){
        if(elapsed>80&&servo?.target>47)return fail('Espera dos segons seguits sense pluja.');
        if(elapsed>300&&!writes)return fail('Continua mesurant durant l’espera.');
        return 'Compta dos segons sense pluja.';
      }
      if(n===7&&!opened&&h<60){
        if(elapsed>2300)return fail('Obre a 135° en acabar els dos segons sense pluja.');
        if(servo?.target>=133)opened=true;
      }
      if(h>=33&&h<=37&&at(135)&&writes)full=true;
      if(h>=44&&h<=48&&at(n===6?90:135)&&writes)middle=true;
      if(n===6&&h>=50&&h<=57&&!at(90))return fail('Mantén el cabal a la meitat entre el 40 % i el 60 %.');
      if(h>64)return fail('Tanca la vàlvula a 45° quan arribis al 60 %.');
      if(h>=60&&at(45)){
        if(!full||!middle)return fail('Revisa el cabal i les lectures del monitor durant el reg.');
        phase='closed';
        since=ms;
      }else if(h===20&&elapsed>(n===7?2500:700))return 'Amb terra seca, obre la vàlvula a 135°.';
      else if(h<60&&elapsed>(n===7?2500:900)&&at(45))return 'Encara no has arribat al 60 %. Comprova quan tanques la vàlvula.';
      else return 'Observa el reg fins que la vàlvula es tanqui.';
    }
    if(phase==='closed'){
      if(h<60)return fail('Espera la indicació abans d’assecar el sòl.');
      if(!at(45))return fail('Mantén la vàlvula tancada al 60 % o més.');
      if(ms-since<350||!writes||reading!==h)return 'Comprova la humitat final al monitor.';
      phase='dry';
    }
    if(rain&&plate!==100)return 'Posa la placa de pluja al 100 %.';
    if(phase==='dry'){
      if(h>=60)return 'Prem «Asseca el sòl» per tornar al 20 %.';
      phase='repeat';
      since=ms;
    }
    if(ms-since<350)return 'Comprova què passa amb la terra seca.';
    if(rain)return h===20&&at(45)&&writes||'Amb pluja, mantén la vàlvula tancada.';
    return h<35&&at(135)&&writes||'Amb terra seca, torna a obrir a 135°.';
  };
}
