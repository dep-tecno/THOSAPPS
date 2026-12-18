const lessons=[
  ['Dret o inclinat?','Inclina el KY-020 i torna’l a posar dret. Observa com D8 passa d’1 a 0 i torna a 1.','Gira el sensor real fins a trobar el punt on canvia la lectura.'],
  ['Avís d’inclinació','Encén el vermell mentre el sensor estigui inclinat. Mostra INCLINAT o DRET al monitor.','Inverteix la resposta del llum.'],
  ['Detectem un cop','Fes un cop al KY-002. Quan arribi l’impuls a D9, escriu COP i encén el vermell durant 300 ms.','Allarga l’avís fins a mig segon.'],
  ['Comptador de cops','Fes tres cops separats. Mostra el total després de cada cop.','Canvia el temps d’espera i comprova si un sol cop pot comptar dues vegades.'],
  ['Transport delicat','Encén el vermell si la caixa està inclinada o rep un cop. Mostra ALERTA o BE segons l’estat.','Prova un cop mentre la caixa ja està inclinada.'],
  ['Alarma de la caixa','Inclina la caixa per activar la vigilància. Només si rep un cop mentre està inclinada ha de sonar un La de 440 Hz durant 300 ms.','Canvia la freqüència del so.']
];
function config(n){
  const tilt=n<2||n>=4&&n!==6,shock=n>=2,led=[1,2,4,6,7].includes(n),buzz=n===5;
  return {balance:true,n,tilt,shock,led,buzz,pins:['+ a 5 V, − a GND',tilt?'KY-020 · S a D8':'',shock?'KY-002 · S a D9':'',led?'R a D2, GND':'',buzz?'Brunzidor + D3, − GND':'','9600 bauds'].filter(Boolean).join(' · ')};
}
export const balance=lessons.map(([name,goal,extra],n)=>({...config(n),name,goal,extra}));
export const balanceFinals=[
  {group:10,sensor:config(6),name:'Un llum a cops',goal:'Converteix el sensor de vibració en un interruptor.',
    instructions:['Comença amb el vermell apagat.','Canvia l’estat del llum una sola vegada per cop i conserva’l fins al següent.','Després de cada cop, escriu ON o OFF en una línia a 9600 bauds. Prova tres cops.']},
  {group:10,sensor:config(7),name:'Caixa amb memòria',goal:'Recorda si la caixa ha rebut un cop mentre estava inclinada.',
    instructions:['Amb la caixa dreta, ignora els cops i mantén el vermell apagat.','Inclina la caixa. Al primer cop, encén el vermell. Ha de continuar encès encara que acabi la vibració.','Apaga’l i esborra l’avís quan torni a estar dreta. Mostra ALERTA si el LED està encès i BE si està apagat, en línies a 9600 bauds.']}
];
export function balanceCode({n,tilt,shock,led,buzz},explain){
  const lines=[];
  const add=(code,note)=>lines.push(code+(explain?' // '+note:''));
  if(tilt)add('#define posicio 8','Senyal del KY-020');
  if(shock)add('#define vibracio 9','Senyal del KY-002');
  if(led)add('#define vermell 2','LED del semàfor');
  if(buzz)add('#define so 3','Brunzidor passiu');
  if(n===3)add('int total = 0;','Comença el recompte a zero');
  add('void setup() {','Prepara la placa');
  add('  Serial.begin(9600);','Obre la comunicació sèrie');
  if(tilt)add('  pinMode(posicio, INPUT_PULLUP);','Activa la resistència interna a D8');
  if(shock)add('  pinMode(vibracio, INPUT_PULLUP);','Activa la resistència interna a D9');
  if(led)add('  pinMode(vermell, OUTPUT);','Configura el LED');
  if(buzz)add('  pinMode(so, OUTPUT);','Configura el brunzidor');
  add('}','Fi de la preparació');
  add('void loop() {','Repeteix les lectures');
  if(!n)add('  Serial.println(digitalRead(posicio));','Escriu 1 o 0 segons el contacte');
  if(n&&tilt)add('  bool inclinat = digitalRead(posicio) == LOW;','El contacte es tanca en inclinar');
  if(shock)add('  bool cop = digitalRead(vibracio) == LOW;','Detecta el contacte breu de la molla');
  if(n===1||n===4){
    add(n===1?'  if (inclinat) {':'  if (inclinat || cop) {',n===1?'Si està inclinat':'N’hi ha prou amb una de les dues condicions');
    add('    digitalWrite(vermell, HIGH);','Encén l’avís');
    add(n===1?'    Serial.println("INCLINAT");':'    Serial.println("ALERTA");','Informa del canvi');
    if(n===4)add('    delay(300);','Mantén visible un cop breu');
    add('  } else {','En cas contrari');
    add('    digitalWrite(vermell, LOW);','Apaga l’avís');
    add(n===1?'    Serial.println("DRET");':'    Serial.println("BE");','Indica que tot està bé');
    add('  }','Fi de la decisió');
  }
  if(n===2||n===3||n===5){
    add(n===5?'  if (inclinat && cop) {':'  if (cop) {',n===5?'Cal que es compleixin les dues condicions':'Si arriba un cop');
    if(n===2)add('    digitalWrite(vermell, HIGH);','Encén el LED');
    if(n===3)add('    total++;','Suma un cop');
    if(n===5)add('    tone(so, 440);','Fes sonar un La');
    add(n===3?'    Serial.println(total);':n===5?'    Serial.println("ALARMA");':'    Serial.println("COP");','Mostra el resultat');
    add('    delay(300);','Espera 300 ms per evitar rebots');
    if(n===2)add('    digitalWrite(vermell, LOW);','Apaga el LED');
    if(n===5)add('    noTone(so);','Atura la nota');
    add('    while (digitalRead(vibracio) == LOW) {','Espera que el contacte s’obri');
    add('      delay(1);','Torna a comprovar-ho en 1 ms');
    add('    }','Fi de l’espera');
    add('  }','Fi de la detecció');
  }
  if(n<2)add('  delay(150);','Separa les lectures');
  add('}','Torna al principi');
  return lines.join('\n')+'\n';
}
export function checkBalance({n}){
  // [tilt, number of impacts, LED, UART line]. Evaluate after the spring has settled.
  const steps=[
    [[0,0,0,'1'],[1,0,0,'0'],[0,0,0,'1']],
    [[0,0,0,'DRET'],[1,0,1,'INCLINAT'],[0,0,0,'DRET']],
    [[0,0,0],[0,1,0,'COP']],
    [[0,0,0],[0,1,0,'1'],[0,2,0,'2'],[0,3,0,'3']],
    [[0,0,0,'BE'],[0,1,0,'ALERTA'],[1,1,1,'ALERTA'],[0,1,0,'BE']],
    [[0,0,0],[0,1,0],[1,1,0],[1,2,0,'ALARMA'],[0,2,0],[0,3,0]],
    [[0,0,0],[0,1,1,'ON'],[0,2,0,'OFF'],[0,3,1,'ON']],
    [[0,0,0,'BE'],[0,1,0],[1,1,0],[1,2,1,'ALERTA'],[0,2,0,'BE'],[1,2,0]]
  ][n];
  let step=0,last='',line='',start=0,seen=false,pulse=null,duration=0,failed=false;
  return ({held,hits,valid,tx,baud,active,mask,hz,cycles,connected})=>{
    if(!connected||!valid)return 'Comprova el muntatge i INPUT_PULLUP.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el simulador a 9600 bauds.';
    const [tilt,count,led,message]=steps[step],key=(held&1)+'/'+hits;
    const red=!!(mask&4);
    if(last!==key){last=key;line='';seen=false;start=cycles;pulse=null;duration=0}
    if((n===7&&hits===1&&red&&step<=2)||hits>count || (n===5&&hz&&(!(held&1)||hits!==2||Math.abs(hz-440)>12)))failed=true;
    if(failed)return 'Revisa la seqüència i prem Reinicia.';
    if((held&1)!==tilt)return tilt?'Inclina el sensor.':'Posa el sensor dret.';
    if(hits<count)return 'Simula un cop · '+count;
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){line=(line+String.fromCharCode(byte)).slice(-40);continue}
      if(line.trim()===message)seen=true;
      else if(n===3&&line.trim())failed=true;
      line='';
    }
    const timed=(n===2||n===4)&&count===1&&!tilt&&step===1||n===5&&step===3;
    if(timed){
      if(n===5?hz:red)pulse??=cycles;
      else if(pulse!==null){duration=(cycles-pulse)/16000;pulse=null}
    }
    if(cycles-start<16000*(count?550:180))return 'Comprovant…';
    if((message&&!seen)||red!==!!led||hz||timed&&(duration<230||duration>390))return 'Comprova la resposta i la durada de l’avís.';
    return ++step===steps.length?true:'Correcte';
  };
}
