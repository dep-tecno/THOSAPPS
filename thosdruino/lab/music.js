// The score specifies the exercise and the checks. Sound comes only from AVR pin transitions.
export const firstSound=5;
const scale=[262,294,330,349,392,440,494,523];
const noteNames=['DO','RE','MI','FA','SOL','LA','SI','DO_AGUT'];
export const music=[
  {name:'El primer so',goal:'Fes sonar un La de 440 Hz durant 1 segon i deixa 1 segon de silenci.',
    score:[[440,1000],[0,1000]],extra:'Redueix el silenci a mig segon.'},
  {name:'Sons greus i aguts',goal:'Compara un La greu (220 Hz) i un La agut (880 Hz). Fes durar cada so 1 segon i acaba amb mig segon de silenci.',
    score:[[220,1000],[880,1000],[0,500]],extra:'Prova 330 Hz i 660 Hz. Què canvia?'},
  {name:'La sirena',goal:'Alterna dos tons de 440 i 660 Hz cada 300 ms. Repeteix la parella tres vegades amb un for i descansa 1 segon.',
    score:[[440,300],[660,300]],repeats:3,rest:1000,extra:'Fes que la sirena alterni els tons el doble de ràpid.'},
  {name:'L’escala musical',goal:'Puja de Do a Do agut. Dona 350 ms a cada nota i deixa mig segon de silenci al final.',
    score:[...scale.map(hz=>[hz,350]),[0,500]],named:true,extra:'Afegeix l’escala descendent després de la pausa.'},
  {name:'Una petita melodia',goal:'Toca Do, Mi, Sol i Mi amb dues durades diferents. Repeteix la frase dues vegades i fes una pausa.',
    score:[[262,250],[330,250],[392,500],[330,500],[0,250]],named:true,repeats:2,rest:500,extra:'Canvia el Sol per un La i escolta la diferència.'},
  {name:'La meva cançó',goal:'Inventa una melodia amb almenys 4 notes seguides de 3 altures diferents o més i una pausa al final. Fes durar cada nota i la pausa almenys 150 ms. Canvia la proposta de l’exemple.',
    score:[[294,250],[349,250],[440,500],[392,500],[0,500]],named:true,creative:true,extra:'Posa títol a la teva peça amb un comentari // i afegeix una segona frase.'}
];

export function soundCode(index,comments) {
  const part=music[index-firstSound], rows=[];
  const add=(code,hint)=>rows.push(comments?code+' // '+hint:code);
  add('#define brunzidor 3','Senyal a D3');
  if(part.named) {
    for(const [hz] of new Map(part.score)) {
      if(hz)add('#define '+noteNames[scale.indexOf(hz)]+' '+hz,'Freqüència en Hz');
    }
  }
  rows.push('');
  add('void setup() {','S’executa una vegada');
  add('  pinMode(brunzidor, OUTPUT);','D3 és una sortida');
  add('}','Fi de la configuració');
  rows.push('');
  add('void loop() {','Es repeteix sempre');
  const pad=part.repeats?'    ':'  ';
  if(part.repeats)add('  for (int i = 0; i < '+part.repeats+'; i++) {','Repeteix '+part.repeats+' cops');
  function play(hz,ms,indent) {
    const value=part.named?noteNames[scale.indexOf(hz)]:hz;
    if(hz)add(indent+'tone(brunzidor, '+value+');','So de '+hz+' Hz');
    else add(indent+'noTone(brunzidor);','Atura el so');
    add(indent+'delay('+ms+');','Espera '+ms+' ms');
  }
  for(const [hz,ms] of part.score)play(hz,ms,pad);
  if(part.repeats) {
    add('  }','Fi de la repetició');
    play(0,part.rest,'  ');
  }
  add('}','Torna a començar');
  return rows.join('\n')+'\n';
}

const near=(x,y)=>Math.abs(x-y)<=y*.025;
export function checkMusic(index) {
  const part=music[index-firstSound], target=[];
  for(let n=0;n<(part.repeats||1);n++)target.push(...part.score.map(pair=>pair.slice()));
  if(part.rest) {
    if(target.at(-1)[0]===0)target.at(-1)[1]+=part.rest;
    else target.push([0,part.rest]);
  }
  let active=0, start=0, history=[];
  return (hz,cycles)=>{
    if(near(hz,active))return false;
    const duration=(cycles-start)/16000;
    if(duration>=50)history.push([active,duration]);
    active=hz;
    start=cycles;
    if(history.length>128)history.shift();
    if(part.creative) {
      if(!hz || history.at(-1)?.[0]!==0 || history.at(-1)[1]<140)return false;
      const phrase=history.slice(history.slice(0,-1).findLastIndex(([f])=>!f)+1,-1);
      const notes=phrase.filter(([,ms])=>ms>=140);
      const pitches=new Set(notes.map(([f])=>Math.round(12*Math.log2(f/440))));
      const same=notes.length===4 && notes.every(([f,t],i)=>near(f,target[i][0]) && Math.abs(t-target[i][1])<40);
      return !same && notes.length>=4 && pitches.size>=3;
    }
    const last=history.slice(-target.length);
    return last.length===target.length && near(hz,target[0][0]) && last.every(([f,t],i)=>
      near(f,target[i][0]) && Math.abs(t-target[i][1])<=Math.max(45,target[i][1]*.12));
  };
}
