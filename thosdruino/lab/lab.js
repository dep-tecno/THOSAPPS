import {notebook} from './book.js';
import {uno,lamps,prepare} from './circuit.js';
import {decodeHex,upload} from './uno.js';

const $=id=>document.getElementById(id);
const dialog=$('lab'), editor=$('sketch'), stage=$('stage');
const parts=[
  ['R','Fes parpellejar el vermell. Canvia els dos temps de 500 a 1000 ms. Què observes?', [['R',500],['',500]]],
  ['RG','Alterna el vermell i el verd cada segon. Conserva el cable del vermell i afegeix el verd.', [['R',1000],['G',1000]]],
  ['Y','Afegeix el groc i fes-lo parpellejar. Pots deixar el vermell i el verd connectats.', [['Y',500],['',500]]],
  ['RYG','Programa un cicle de semàfor. Vermell durant 3 s, verd durant 3 s i groc durant 1 s.', [['R',3000],['G',3000],['Y',1000]]]
];
const names={R:'vermell',Y:'groc',G:'verd'}, pins={R:2,Y:3,G:4};
function starter() {
  const [channels,,steps]=parts[stage.selectedIndex];
  const each=fn=>[...channels].map(fn).join('\n');
  return each(c=>'const int '+names[c]+' = '+pins[c]+';')+
    '\n\nvoid setup() {\n'+each(c=>'  pinMode('+names[c]+', OUTPUT);')+'\n}\n\nvoid loop() {\n'+
    steps.map(([on,ms])=>each(c=>'  digitalWrite('+names[c]+', '+(on===c?'HIGH':'LOW')+');')+
      '\n  delay('+ms+');').join('\n\n')+'\n}\n';
}
const key=()=> 'thosdruino.01.code.'+stage.selectedIndex;
function storage(fn) {
  try {return fn()} catch { $('storage').textContent='No s’ha pogut accedir al desament local.' }
}
let artifact, compiler, emulator, timer, busy=false, mask=0, seen=0, paths=[];
const serial=!!navigator.serial && (document.featurePolicy?.allowsFeature('serial')??true);
const idleUSB=serial?'USB · Sense carregar. Simula abans de carregar.':'USB no disponible. Usa Chrome d’escriptori amb HTTPS o descarrega el HEX després de simular.';
function controls() {
  $('simulate').disabled=!!compiler || busy || !uno();
  $('stop').disabled=busy || !(compiler||emulator);
  $('upload').disabled=busy || !serial || !artifact;
  for(const id of ['stage','reset-code','pieces','example','back','keep','sketch']) $(id).disabled=busy;
  $('direct').hidden=busy || top===window;
  $('running').hidden=!emulator || dialog.open;
}
function stop() {
  clearTimeout(timer);
  for(const worker of [compiler,emulator]) {
    if(!worker) continue;
    worker.onmessage=worker.onerror=null;
    worker.terminate();
  }
  compiler=emulator=null;
  $('components').classList.remove('simulating');
  $('components').querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'));
  $('virtual').textContent='Circuit virtual · Aturat';
  if(!artifact) $('build').textContent='Compilació pendent';
  controls();
}
function invalidate() {
  artifact=null;
  URL.revokeObjectURL($('hex').href);
  $('hex').removeAttribute('href');
  $('hex').hidden=true;
  $('errors').textContent='';
  $('usb').textContent=idleUSB;
  stop();
  if(!uno()) $('virtual').textContent='Prepara les peces o afegeix un únic Arduino Uno R3 al llenç.';
}
function loadPart(code) {
  const [channels,goal]=parts[stage.selectedIndex];
  $('goal').textContent=goal;
  $('pins').textContent='GND → GND\n'+[...channels].map(c=>'D'+pins[c]+'  → '+c+' · '+names[c]).join('\n');
  editor.value=(code===undefined ? storage(()=>localStorage.getItem(key())) : code)??starter();
  invalidate();
}
function open() {
  dialog.showModal();
  controls();
}
$('programa').onclick=$('reopen').onclick=open;
dialog.onclose=controls;
dialog.oncancel=e=>{if(busy)e.preventDefault()};
$('back').onclick=$('keep').onclick=()=>dialog.close();
$('stop').onclick=$('halt').onclick=stop;
$('pieces').onclick=$('example').onclick=e=>{
  if(prepare(parts[stage.selectedIndex][0],e.target.id==='example')) dialog.close();
};
editor.oninput=()=>{
  invalidate();
  if(book.active())return book.save();
  storage(()=>localStorage.setItem(key(),editor.value));
};
$('reset-code').onclick=()=>{
  if(confirm('Vols substituir el codi d’aquesta part pel codi inicial?')) {
    editor.value=starter();
    editor.oninput();
  }
};
stage.onchange=()=>{
  if(book.change(stage.selectedIndex))return;
  storage(()=>localStorage.setItem('thosdruino.01.stage',stage.selectedIndex));
  loadPart();
};
stage.selectedIndex=Number(storage(()=>localStorage.getItem('thosdruino.01.stage')))||0;
if(stage.selectedIndex<0) stage.selectedIndex=0;
loadPart();
const book=notebook({loadPart,open,stop});
window.addEventListener('circuitchange',()=>{
  if(book.active())book.save();
  else storage(saveCircuit);
  invalidate();
});
let passed=false;
function assess(index) {
  const [channels,,steps]=parts[index];
  const lights=paths.filter(p=>channels.includes(p.channel) && p.label==='D'+pins[p.channel]);
  const module=lights[0]?.component;
  if(!module || ![...channels].every(c=>lights.some(p=>p.channel===c && p.component===module)))return ()=>{};
  const connected=paths.filter(p=>p.component===module);
  let current='', start=0, step=0;
  return cycles=>{
    const next=connected.filter(p=>mask&p.bit).map(p=>p.channel).join('');
    if(next===current || passed)return;
    const duration=(cycles-start)/16000;
    // Ignore very short intermediate states between consecutive digitalWrite calls.
    if(duration>=20) {
      const [color,ms]=steps[step];
      const timeOK=(index===0||index===2) ? duration>=100 && duration<=3000 : Math.abs(duration-ms)<ms*.1;
      if(current===color && timeOK) step++;
      else step=0;
      if(step===steps.length) {
        if(next===steps[0][0]) {
          passed=true;
          book.pass();
        }
        step=0;
      }
    }
    current=next;
    start=cycles;
  };
}
function paint() {
  const active=[];
  for(const {element,bit,color,label} of paths) {
    element.style.setProperty('--glow',color);
    element.classList.toggle('lit',!!(mask&bit));
    if(mask&bit) active.push(label);
  }
  seen|=mask;
  const observed=paths.filter(p=>seen&p.bit);
  const msg=(passed?'✓ Part superada · ':'')+(!paths.length?'Revisa el cablejat, la polaritat i GND.':
    !observed.length?'Cap LED encès encara. Comprova els pins.':
    'Llum observada a '+observed.map(p=>p.label).join(', ')+' · '+(active.length?'Encès '+active.join(', '):'Apagat'));
  $('virtual').textContent='Circuit virtual · '+msg;
  $('running').querySelector('span').textContent=msg;
}
// Selection and dragging can recreate the SVG nodes.
new MutationObserver(()=>{
  if(emulator && uno()) {
    paths=lamps(uno());
    paint();
  }
}).observe($('components'),{childList:true});
function fail(message) {
  invalidate();
  $('build').textContent='Simulació no disponible';
  $('errors').textContent=message;
  if(!dialog.open) open();
}
$('simulate').onclick=()=>{
  invalidate();
  const source=editor.value, board=uno();
  if(!board) return;
  try {
    compiler=new Worker(new URL('./compiler.js',import.meta.url),{type:'module'});
    $('build').textContent='Compilant al dispositiu… El primer cop es baixa AVR-GCC (9,8 MB).';
    controls();
    timer=setTimeout(()=>fail('Temps de compilació exhaurit.'),90000);
    compiler.onerror=e=>fail(e.message||'No s’ha pogut iniciar AVR-GCC.');
    compiler.onmessage=({data})=>{
      if(data.error) {
        fail(data.error);
        $('build').textContent='No compila';
        return;
      }
      try {
        const image=decodeHex(data.hex);
        compiler.terminate();
        compiler=null;
        $('build').textContent='Compila · '+image.size+' bytes';
        paths=lamps(board);
        seen=0;
        passed=false;
        const check=assess(stage.selectedIndex);
        emulator=new Worker(new URL('./simulator.js',import.meta.url),{type:'module'});
        emulator.onerror=e=>fail(e.message||'No s’ha pogut iniciar AVR8js.');
        emulator.onmessage=({data:{mask:value,cycles}})=>{
          if(!artifact) {
            clearTimeout(timer);
            artifact={source,board,image};
            $('hex').href=URL.createObjectURL(new Blob([data.hex],{type:'text/plain'}));
            $('hex').hidden=false;
            $('usb').textContent=serial?'USB · A punt per carregar':idleUSB;
            $('components').classList.add('simulating');
            dialog.close();
            controls();
          }
          mask=value;
          check(cycles);
          paint();
        };
        emulator.postMessage(image.flash);
      } catch(e) {fail(e.message)}
    };
    compiler.postMessage(source);
  } catch(e) {fail(e.message)}
};
$('upload').onclick=async()=>{
  const current=artifact;
  if(!current || current.source!==editor.value || current.board!==uno()) return invalidate();
  stop();
  busy=true;
  controls();
  $('usb').textContent='USB · Tria el port de l’Uno R3…';
  try {
    const port=await navigator.serial.requestPort();
    if(current!==artifact || current.source!==editor.value || current.board!==uno()) throw Error('Torna a simular.');
    $('usb').textContent='USB · Escrivint i verificant…';
    await upload(port,current.image);
    $('usb').textContent='USB · Carregat i verificat a la placa';
  } catch(e) {
    const errors={NotFoundError:'Selecció cancel·lada.',SecurityError:'Permís denegat. Prova l’entrada directa.',
      NotAllowedError:'Permís denegat.',NetworkError:'Port ocupat o placa desconnectada.',InvalidStateError:'El port està ocupat.'};
    $('usb').textContent='USB · Càrrega no confirmada. '+(errors[e.name]||e.message);
  } finally {busy=false;controls()}
};
