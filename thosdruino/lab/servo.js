const lessons=[
  ['La primera posició','Porta el braç a 60° i mantén-lo quiet. Fixa’t en la diferència entre l’angle demanat i el moviment del braç.','Canvia 60 per 120. Cap a quin costat es mou?'],
  ['D’un costat a l’altre','Alterna entre 45° i 135°. Mantén cada ordre durant un segon.','Canvia totes dues pauses a mig segon i compara el ritme.'],
  ['Passa pel centre','Recorre 30°, 90°, 150° i 90°. Espera 600 ms entre ordres i repeteix la seqüència.','Què passa si elimines el segon pas pel centre?'],
  ['Moviment gradual','Fes un recorregut d’anada i tornada de 30° a 150° en passos de 5° cada 50 ms.','Prova passos més petits. Què passa amb el temps total?'],
  ['Una roda per dirigir','Mou el potenciòmetre. Converteix la lectura d’A0 en un angle de 30° a 150° i escriu-lo al monitor.','Quin angle correspon a la meitat del recorregut?'],
  ['La barrera','Amb A0 per sota de 512, posa el braç a 45° i encén el vermell. A partir de 512, passa a 135° i encén el verd.','Canvia el llindar. A quin punt del regulador s’obre ara?']
];
function config(n){
  const pot=[4,5,7].includes(n),led=n===5,serial=n===4||n===7;
  return {servo:true,n,pot,led,serial,pins:['SG90 · S a D9, V a 5 V externs, G a GND comú',pot?'Potenciòmetre a A0':'',
    led?'R a D2, G a D4':'',serial?'9600 bauds':''].filter(Boolean).join(' · ')};
}
export const servoParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
export const servoFinals=[
  {group:13,sensor:config(6),name:'El pèndol amb pausa',goal:'Programa un pèndol que passi de pressa pel centre i s’aturi més temps als extrems.',
    instructions:['Comença a 45° i espera 800 ms.','Passa per 90° durant 400 ms. Després vés a 135° durant 800 ms.','Torna al centre durant 400 ms i repeteix el recorregut.']},
  {group:13,sensor:config(7),name:'El comandament invers',goal:'Fes que el servo es mogui en sentit contrari al potenciòmetre.',
    instructions:['Amb el potenciòmetre al mínim, demana 150°. Al màxim, demana 30°.','Fes que l’angle variï proporcionalment entre els dos extrems. Al centre ha de ser de 90°.','Mostra només l’angle demanat en una línia al monitor a 9600 bauds.']}
];
export function servoCode({n,pot,led,serial},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#include <Servo.h>','Incorpora la biblioteca Servo');
  add('Servo motor;','Crea un servo amb el nom motor');
  if(pot)add('#define roda A0','Cursor del potenciòmetre');
  if(led){
    add('#define vermell 2','Barrera tancada');
    add('#define verd 4','Barrera oberta');
  }
  add('void setup() {','Prepara la placa');
  add('  motor.attach(9);','Envia els impulsos per D9');
  if(!n)add('  motor.write(60);','Demana una posició de 60 graus');
  if(serial)add('  Serial.begin(9600);','Obre la comunicació sèrie');
  if(led){
    add('  pinMode(vermell, OUTPUT);','Configura el vermell');
    add('  pinMode(verd, OUTPUT);','Configura el verd');
  }
  add('}','Fi de la preparació');
  add('void loop() {',n?'Repeteix el moviment':'El servo manté la posició');
  if(n===1||n===2){
    for(const angle of n===1?[45,135]:[30,90,150,90]){
      add('  motor.write('+angle+');',angle===90?'Passa pel centre':'Demana '+angle+' graus');
      add(n===1?'  delay(1000);':'  delay(600);',n===1?'Espera un segon':'Espera sis dècimes de segon');
    }
  }
  if(n===3){
    for(const forward of [true,false]){
      add(forward?'  for (int a = 30; a <= 150; a += 5) {':'  for (int a = 145; a > 30; a -= 5) {',forward?'Avança de 5 en 5 graus':'Torna sense repetir els extrems');
      add('    motor.write(a);','Envia l’angle actual');
      add('    delay(50);','Espera abans del pas següent');
      add('  }',forward?'Fi de l’anada':'Fi de la tornada');
    }
  }
  if(pot){
    add('  int lectura = analogRead(roda);','Llegeix de 0 a 1023');
    if(led){
      add('  bool oberta = lectura >= 512;','Decideix si cal obrir');
      add('  if (oberta) {','Si cal obrir la barrera');
      add('    motor.write(135);','Obre');
      add('  } else {','En cas contrari');
      add('    motor.write(45);','Tanca');
      add('  }','Fi de la decisió');
      add('  digitalWrite(verd, oberta);','Verd quan està oberta');
      add('  digitalWrite(vermell, !oberta);','Vermell quan està tancada');
    }else{
      add('  int angle = map(lectura, 0, 1023, 30, 150);','Converteix la lectura en graus');
      add('  motor.write(angle);','Demana l’angle calculat');
      add('  Serial.println(angle);','Mostra els graus al monitor');
    }
    add('  delay(100);','Espera una dècima de segon');
  }
  add('}',n?'Torna al principi':'No cal repetir l’ordre');
  return lines.join('\n')+'\n';
}

// Grade the measured pulse train in CPU time, including dwell times between moves.
export function checkServo({n,pot,serial,led},customSequence){
  const sequence=customSequence??(n===0?[[60,500]]:n===1?[[45,1000],[135,1000]]:
    n===2?[[30,600],[90,600],[150,600],[90,600]]:
    n===3?Array.from({length:48},(_,i)=>[30+5*Math.min(i,48-i),50]):
    [[45,800],[90,400],[135,800],[90,400]]);
  const targets=led?[0,49,50,100,25]:[0,25,50,75,100,0];
  let step=0,start=null,first=null,last=-1,line='',matched=false,failed=false;
  const retry='Revisa els angles i les pauses. Prem Reinicia.';
  return ({servo,cycles,connected,mask,position,baud,active,tx})=>{
    if(!connected)return 'Revisa D9, la font de 5 V i la massa comuna.';
    const ms=cycles/16000;
    if(failed)return retry;
    if(servo.target===null){
      if(first!==null)failed=true;
      return 'Esperant impulsos a D9.';
    }
    if(!pot){
      const [angle,delay]=sequence[step];
      if(start===null){
        if(Math.abs(servo.target-angle)>2)return 'Comprova la posició inicial de '+angle+'°.';
        first??=ms;
        start=ms;
      }
      const elapsed=ms-start;
      if(!n&&elapsed>=delay&&Math.abs(servo.target-angle)<=2)return true;
      if(Math.abs(servo.target-angle)>2){
        const next=(step+1)%sequence.length;
        if(!n||Math.abs(servo.target-sequence[next][0])>2||Math.abs(elapsed-delay)>(n===3?36:85))failed=true;
        else{
          if(next===0){
            if(n!==3||Math.abs(ms-first-2400)<=100)return true;
            failed=true;
            return retry;
          }
          step=next;
          start=ms;
        }
      }else if(elapsed>delay+100)failed=true;
      return failed?retry:'Posició '+(step+1)+' de '+sequence.length+' · '+servo.target+'°';
    }
    if(serial&&(!active||Math.abs(baud-9600)>384))return 'Obre el monitor a 9600 bauds.';
    if(position!==last){last=position;line='';matched=false;start=ms}
    const raw=Math.min(1023,Math.floor(position*1024/100));
    const expected=led?(raw>=512?135:45):n===7?150-Math.floor(raw*120/1023):30+Math.floor(raw*120/1023);
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-20);continue}
      matched=/^\d+$/.test(line)&&Math.abs(Number(line)-expected)<=1;
      line='';
    }
    if(position!==targets[step])return 'Posa el potenciòmetre al '+targets[step]+' %.';
    if(ms-start<350)return 'Comprovant…';
    if(Math.abs(servo.target-expected)>2||Math.abs(servo.angle-expected)>2||
       (led&&(mask&20)!==(raw>=512?16:4))||(serial&&!matched))return 'Revisa l’angle i les sortides.';
    if(++step===targets.length)return true;
    return 'Correcte';
  };
}
