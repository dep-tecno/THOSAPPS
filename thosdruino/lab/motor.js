const lessons=[
  ['Fem girar el motor','Activa el canal A del controlador. IN1 i IN2 trien el sentit de gir. ENA permet el moviment.','Intercanvia HIGH i LOW a les dues entrades de sentit. Què canvia?'],
  ['Arrenca i atura','Fes girar el motor durant un segon i deixa’l aturat un altre segon. Repeteix el cicle.','Allarga només el temps d’aturada.'],
  ['Canvi de sentit','Gira un segon en cada sentit. Desactiva ENA durant mig segon abans de cada canvi de sentit.','Quina entrada manté el motor aturat mentre canvies el sentit?'],
  ['Regulem amb PWM','Envia 128, 255 i 0 a ENA, un segon a cada nivell. Compara els valors amb el percentatge que mostra el simulador.','PWM indica la fracció del temps que el controlador està actiu. Quin percentatge dona 64?'],
  ['Només mentre prems','Mantén premut el polsador o el botó «Prem D8» per fer girar el motor. Quan el deixis anar, atura’l.','Amb INPUT_PULLUP, quin nivell llegeixes quan prems?'],
  ['Un regulador manual','Mou el potenciòmetre amb el ratolí o les fletxes. Converteix la lectura d’A0 en un valor PWM de 0 a 255 i mostra’l al monitor sèrie.','Compara el valor del monitor amb el percentatge d’activació.']
];
function config(n){
  const button=n===4||n===7,pot=n===5||n===7,serial=pot;
  return {motor:true,n,button,pot,serial,pins:['L298N · ENA a D3, IN1 a D6, IN2 a D7','Motor a OUT1 i OUT2',
    button?'Polsador a D8 i GND':'',pot?'Potenciòmetre a A0 · 9600 bauds':''].filter(Boolean).join(' · ')};
}
export const motorParts=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
export const motorFinals=[
  {group:14,sensor:config(6),name:'Arrencada en tres passos',goal:'Programa una arrencada progressiva i una pausa abans de tornar a començar.',
    instructions:['Mantén el sentit de gir amb IN1 a HIGH i IN2 a LOW.','Envia els valors PWM 85, 170 i 255 a ENA, durant 600 ms cadascun.','Desactiva ENA durant un segon i repeteix el cicle.']},
  {group:14,sensor:config(7),name:'El trepant de banc',goal:'Combina el regulador i el polsador per controlar un trepant virtual.',
    instructions:['Amb el polsador lliure, mantén ENA a 0 encara que moguis el potenciòmetre.','Mentre prems, activa el gir amb IN1 a HIGH i IN2 a LOW. Regula el PWM de 0 a 255 proporcionalment a la lectura d’A0.','Escriu només el valor enviat a ENA en una línia al monitor a 9600 bauds. Prova més d’una posició.']}
];
export function motorCode({n,pot,button},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  add('#define activa 3','ENA permet el gir i admet PWM');
  add('#define entrada1 6','Primera entrada de sentit');
  add('#define entrada2 7','Segona entrada de sentit');
  if(button)add('#define boto 8','Polsador connectat a massa');
  if(pot)add('#define roda A0','Cursor del potenciòmetre');
  add('void setup() {','Prepara la placa');
  add('  pinMode(activa, OUTPUT);','Controla ENA');
  add('  pinMode(entrada1, OUTPUT);','Controla IN1');
  add('  pinMode(entrada2, OUTPUT);','Controla IN2');
  if(button)add('  pinMode(boto, INPUT_PULLUP);','Activa la resistència interna');
  if(pot)add('  Serial.begin(9600);','Obre la comunicació sèrie');
  const direction=forward=>{
    add('  digitalWrite(entrada1, '+(forward?'HIGH':'LOW')+');',forward?'Posa IN1 a 1':'Posa IN1 a 0');
    add('  digitalWrite(entrada2, '+(forward?'LOW':'HIGH')+');',forward?'Tria el primer sentit':'Tria el sentit contrari');
  };
  if(n!==2)direction(true);
  if(!n)add('  digitalWrite(activa, HIGH);','Activa el motor');
  add('}','Fi de la preparació');
  add('void loop() {',n?'Repeteix les ordres':'El motor continua girant');
  if(n===1||n===2){
    for(const forward of n===1?[true]:[true,false]){
      if(n===2)direction(forward);
      add('  digitalWrite(activa, HIGH);','Activa el gir');
      add('  delay(1000);','Espera un segon');
      add('  digitalWrite(activa, LOW);','Desactiva el motor');
      add(n===1?'  delay(1000);':'  delay(500);',n===1?'Espera un segon':'Espera mig segon abans d’invertir');
    }
  }
  if(n===3){
    for(const value of [128,255,0]){
      add('  analogWrite(activa, '+value+');',value===128?'Activa durant mig cicle':value?'Activació contínua':'Desactiva el motor');
      add('  delay(1000);','Mantén el nivell un segon');
    }
  }
  if(button){
    add('  bool premut = digitalRead(boto) == LOW;','LOW indica que prems');
    add('  digitalWrite(activa, premut);','Activa només mentre prems');
    add('  delay(20);','Espera abans de tornar a llegir');
  }
  if(pot){
    add('  int lectura = analogRead(roda);','Llegeix de 0 a 1023');
    add('  int pwm = map(lectura, 0, 1023, 0, 255);','Converteix la lectura a l’escala PWM');
    add('  analogWrite(activa, pwm);','Regula el motor');
    add('  Serial.println(pwm);','Mostra el valor enviat');
    add('  delay(100);','Espera una dècima de segon');
  }
  add('}',n?'Torna al principi':'No cal repetir l’ordre');
  return lines.join('\n')+'\n';
}

// Signed duty measured by the emulator, in the order and for the times requested.
const rhythms={
  0:[[255,600]],1:[[255,1000],[0,1000]],2:[[255,1000],[0,500],[-255,1000],[0,500]],
  3:[[128,1000],[255,1000],[0,1000]],6:[[85,600],[170,600],[255,600],[0,1000]]
};
const actions={
  4:[[0,false],[0,true],[0,false],[0,true],[0,false]],
  5:[[0,false],[25,false],[50,false],[75,false],[100,false],[0,false]],
  7:[[0,false],[50,false],[50,true],[50,false],[100,false],[100,true],[100,false],[25,false],[25,true],[25,false]]
};
export function checkMotor({n,pot,button}){
  let step=0,start=null,last='',line='',matched=false,failed=false;
  const retry='Revisa el sentit, el PWM i les pauses. Prem Reinicia.';
  return ({motor,cycles,connected,held,valid,position,tx,baud,active})=>{
    if(!connected)return 'Revisa el controlador, el motor i l’alimentació.';
    if(!motor.ready||!valid)return 'Configura les entrades i sortides amb pinMode.';
    const ms=cycles/16000;
    if(failed)return retry;
    if(rhythms[n]){
      const seq=rhythms[n],[value,delay]=seq[step];
      const close=v=>Math.abs(motor.drive-v/255)<0.04;
      if(start===null){
        if(!close(value))return 'Comprova el sentit i el PWM inicial.';
        start=ms;
      }
      const elapsed=ms-start;
      if(n===0&&elapsed>=delay&&close(value))return true;
      if(!close(value)){
        const next=(step+1)%seq.length;
        // Allow one measurement window straddling a change of state.
        if(elapsed<delay-100||elapsed>delay+130)failed=true;
        else if(close(seq[next][0])){
          if(!next)return true;
          step=next;
          start=ms;
        }
      }else if(elapsed>delay+130)failed=true;
      return failed?retry:'Fase '+(step+1)+' de '+seq.length;
    }
    if(pot&&(!active||Math.abs(baud-9600)>384))return 'Obre el monitor a 9600 bauds.';
    const [target,press]=actions[n][step],down=!!(held&1);
    const key=position+'-'+down;
    if(last!==key){last=key;start=ms;line='';matched=false}
    const raw=Math.min(1023,Math.floor(position*1024/100));
    const value=button&&!down?0:pot?Math.floor(raw*255/1023):255;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-20);continue}
      matched=/^\d+$/.test(line)&&Number(line)===value;
      line='';
    }
    if(pot&&position!==target)return 'Posa el potenciòmetre al '+target+' %.';
    if(button&&press!==down)return press?'Mantén premut D8.':'Deixa anar D8.';
    if(ms-start<300)return 'Comprovant…';
    if(Math.abs(motor.drive-value/255)>.04||pot&&!matched)return 'Comprova el PWM, el sentit i la lectura.';
    if(++step===actions[n].length)return true;
    return 'Correcte';
  };
}
