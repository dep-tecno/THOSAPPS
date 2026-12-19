'use strict';
const $=id=>document.getElementById(id);
const paths={
 play:'M6 4v16l14-8Z',pause:'M8 5v14m8-14v14',step:'M5 5v14l11-7zM19 5v14',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',open:'M3 18V5h7l2 3h9v3M3 20l3-9h16l-3 9Z',
 save:'M4 3h12l5 5v13H3V3ZM8 3v6h8V3M8 21v-8h8v8',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.3q-2 1-2 2.7M12 17h.01',
 close:'M6 6l12 12M18 6 6 18',down:'m6 9 6 6 6-6',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 data:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 map:'M3 3v18h18M6 16l5-6 4 3 6-8',chart:'M2 18l6-8 5 5 9-11M2 22h20',
 settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M7 4h4v4H7zm6 6h4v4h-4zm-4 6h4v4H9z',
 result:'M4 20v-6h3v6zM11 20V4h3v16zM18 20V9h3v11z',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',erase:'m3 13 10-10 8 8-10 10H9l-6-6zM8 8l8 8M9 21h13',
 probe:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 12h.01',
 undo:'M3 10h11q7 0 7 8M3 10l5-5m-5 5 5 5',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',book:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1zM12 6v14'
};
function icon(name){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=(n,d=2)=>n==null?'—':Number(n).toLocaleString('ca-ES',{maximumFractionDigits:d});
const pct=v=>v==null?'—':fmt(100*v,1)+' %';
const letter=i=>String.fromCharCode(65+i);
const title=(name,label)=>'<h2>'+icon(name)+label+'</h2>';
const btn=(id,name,label='',tip=label,cls='')=>`<button id="${id}" class="${cls}" title="${tip}" aria-label="${tip}">${name?icon(name):''}${label}</button>`;
const dot=(i)=>`<i class="dot" style="--c:${Charts.colors[i]}"></i>`;
const on=(id,fn,event='click')=>{if($(id))$(id)['on'+event]=fn};
function range(id,label,value,min,max,step=1,unit=''){
  return `<label class="field"><span class="row"><span>${label}</span><output id="${id}Val">${fmt(value,3)}${unit}</output></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}" style="--fill:${100*(value-min)/(max-min)}%"></label>`;
}
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.type!=='range')return;
  el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%');
  if($(el.id+'Val'))$(el.id+'Val').value=el.dataset.display??(fmt(el.value,3)+el.dataset.unit);
});
const check=(id,label,state)=>`<label>${label}<input type="checkbox" id="${id}" ${state?'checked':''}></label>`;
const select=(id,label,options,value)=>`<label class="field">${label}<select id="${id}">${Object.entries(options).map(([v,t])=>`<option value="${v}" ${v==value?'selected':''}>${t}</option>`).join('')}</select></label>`;
const bar=(label,value,color)=>`<div><div class="metric"><span>${label}</span><strong style="color:${color}">${pct(value)}</strong></div><div class="bar"><div style="width:${100*value}%;--c:${color}"></div></div></div>`;
const key=(text,color)=>`<span class="key"><i class="line" style="--c:${color}"></i>${text}</span>`;
const tip=(heading,body)=>`<div class="card tip stack tight">${title('bulb',heading)}<p>${body}</p></div>`;
let timer,toastTimer,lab=0,advanced=false,s,mode='probe',selected=null,edges=[],undo=[],lesson=0;
const sessions=[];
const guides=[FruitLesson,NeuralLesson,VisionLesson,RegressionLesson,ReinforcementLesson,GenerativeLesson,JepaLesson];
const learnMode=guides.map(()=>true);
const learning=()=>lab<guides.length&&learnMode[lab];
function toast(message){
  clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=message;
  toastTimer=setTimeout(()=>$('toast').hidden=true,3600);
}
function help(content){
  pause();
  if(lab<2)refresh();
  document.querySelector('article').innerHTML=content;
  document.querySelector('dialog').showModal();
}
const lessons=[
 [
 ['Com sap de quin color és un punt?', 'Cada punt és un exemple. La màquina ha vist els punts plens i ha pintat el fons segons el color que espera trobar. Tria un lloc, imagina’n el color i fes clic al mapa per comprovar-ho.', 'Prova un punt'],
 ['Què ha après la màquina?', 'La línia blanca separa les zones blava i taronja. Prova dos punts gairebé junts, un a cada costat. El color pot canviar amb un desplaçament molt petit.', 'Prova a prop de la línia'],
 ['Com podem saber si encerta?', 'Els cercles buits són l’examen. La màquina no els ha vist en aprendre. Busca un cercle d’un color sobre el fons de l’altre. Això és un error de validació.', 'Mostra l’examen'],
 ['Podria aprendre amb exemples equivocats?', 'Puja «Etiquetes equivocades» al 30 %. Canviarem el color d’alguns punts plens. Prem «Entrena» i compara els encerts de validació amb els d’abans.', 'Canvia les etiquetes'],
 ['Una recta ho pot separar tot?', 'Tria «Cercles» i el model «Recta». Entrena’l. Després prova «Xarxa neuronal» amb les mateixes dades. Quin dels dos pot envoltar els punts del centre?', 'Prova un altre model']
 ],
 [
 ['Què és una neurona artificial?', 'És una petita calculadora. Rep nombres, els combina i envia un resultat. Segueix les línies des de les coordenades X i Y fins a les dues sortides, una per color.', 'Segueix el camí'],
 ['Què indiquen els cercles?', 'Toca punts diferents al mapa petit. El farciment de cada neurona mostra la intensitat de la seva resposta. Compara els percentatges finals per saber quin color tria la xarxa.', 'Canvia l’entrada'],
 ['Què és un pes?', 'És el nombre que multiplica un senyal. Una línia gruixuda indica més influència. Toca una línia, modifica’n el pes i observa si canvia la predicció.', 'Toca una connexió'],
 ['Com aprèn la xarxa?', 'Reinicia el model i prem «Pas a pas». A cada volta compara les respostes amb les etiquetes correctes i ajusta els pesos per reduir l’error. Ara prem «Entrena».','Observa l’error'],
 ['Més neurones sempre ajuden?', 'Anota els encerts de validació. Afegeix una neurona i torna a entrenar durant el mateix nombre de voltes. Compara els resultats. Una xarxa gran també pot memoritzar errors.', 'Compara dues xarxes']
 ]
];
function guide(){
  if(advanced)return '';
  const steps=lab<2?lessons[lab]:Experiments.lessons[lab-2];
  const [heading,body]=steps[lesson];
  return `<div class="guide" id="guide"><div class="row"><div class="row"><strong class="badge">PAS ${lesson+1} DE ${steps.length}</strong><b>${heading}</b></div><div class="row compact">${btn('quiz','bulb','Ho he entès?','Comprova què has entès')}${lesson?btn('prev','prev','','Pas anterior'):''}${btn('next',lesson===steps.length-1?'reset':'next','',lesson===steps.length-1?'Torna al primer pas':'Pas següent')}</div></div><p>${body}</p></div>`;
}
function bindGuide(){
  on('quiz',askQuestion);
  function move(delta){
    const steps=lab<2?lessons[lab]:Experiments.lessons[lab-2];
    lesson=(lesson+delta+steps.length)%steps.length;
    $('guide').outerHTML=guide();bindGuide();
    if(lab<2 && lesson<3){
      mode='probe';s.showTest=true;
      if($('showTest'))$('showTest').checked=true;
      tools();refresh();
    }
  }
  on('next',()=>move(1));on('prev',()=>move(-1));
}
function toolbar(){
  $('learn').hidden=lab>=guides.length;
  $('basic').textContent=lab<guides.length?'Experimenta':'Bàsic';
  document.querySelector('.actions').hidden=learning();
  $('run').innerHTML=icon(timer?'pause':'play')+(timer?'Pausa':lab===5?'Genera':'Entrena');
  $('step').disabled=!!timer;
  $('step').hidden=[2,3].includes(lab)||lab===0&&s.method==='knn';
  $('step').title=lab===5?'Genera una paraula':lab===6?'Entrena una volta':lab===4?'Fes un moviment':'Entrena una època';
  for(const id of ['learn','basic','advanced']){
    const active=id===(learning()?'learn':advanced?'advanced':'basic');
    $(id).classList.toggle('active',active);
    $(id).setAttribute('aria-pressed',String(active));
  }
}
function pause(){
  clearInterval(timer);timer=null;
  if(s)toolbar();
}
function run(){
  if(timer){pause();refresh();return}
  if(lab>=2){Experiments.run();return}
  if(!canTrain())return;
  if(selected){selected=null;weightPanel()}
  if(s.method==='knn'){step();return}
  let remaining=200;
  timer=setInterval(()=>{
    const n=Math.min(remaining,s.speed);
    step(n);remaining-=n;
    if(!remaining){pause();refresh();toast('200 èpoques completades. Pots continuar entrenant.')}
  },50);
  toolbar();
}
function canTrain(){
  if(!s.model.train.length||new Set(s.model.train.map(p=>p.c)).size<2){
    toast('Dibuixa exemples de dos colors diferents abans d’entrenar.');return false;
  }
  return true;
}
function step(n=1){
  if(lab>=2){Experiments.step();return}
  if(!canTrain())return;
  if(selected){selected=null;weightPanel()}
  if(s.model.steps+n>5000){pause();toast('Has arribat a 5.000 èpoques. Reinicia el model per començar de nou.');return}
  ML.advance(s,n);refresh();
}
function reset(){
  pause();
  if(lab>=2){Experiments.reset();return}
  ML.reset(s);selected=null;
  if(lab===1)weightPanel();
  refresh();
}
function regenerate(){
  pause();undo=[];selected=null;s.classes=2;s.probe=null;
  s.points=ML.dataset(s);ML.reset(s);mode=s.points.length?'probe':0;
  render();
}
const examples={moons:'Llunes',rings:'Cercles',xor:'XOR',spiral:'Espiral',groups:'Grups',empty:'Lliure'};
function thumb(example){
  const pts=ML.dataset({example,seed:10,count:58,noise:0,split:0});
  return `<svg viewBox="0 0 66 40" aria-hidden="true">${pts.length?pts.map(p=>`<circle cx="${33+p.x*5.7}" cy="${20-p.y*4.1}" r="1.55" fill="${Charts.colors[p.c]}"/>`).join(''):'<path stroke="#8193ad" stroke-width="2" d="M33 11v18M24 20h18"/>'}</svg>`;
}
function dataPanel(){
  return `<div class="card stack">${title('data','Dades d’entrada')}
  <div class="stack tight"><h3>Exemples</h3><div class="examples">${Object.entries(examples).map(([id,t])=>`<button id="${id}" class="${s.example===id?'active':''}">${thumb(id)}${t}</button>`).join('')}</div></div>
  ${s.example!=='empty'?range('count','Nombre de punts',s.count,20,400,10)+range('noise','Etiquetes equivocades',s.noise,0,50,1,' %')+(advanced?range('split','Dades de validació',s.split,10,50,10,' %')+btn('shuffle','reset','Nova mostra'):''):''}
  </div>
  <div class="card stack tight grow"><div class="row">${title('pen','Dibuixa punts')}${btn('clear','trash','','Buida el mapa','plain')}</div>
  <p class="small">Tria un color i toca el mapa per afegir exemples.</p>
  <div class="stack tight" id="classes"></div>
  ${s.classes<5?btn('add','plus','Afegeix una classe','Afegeix una classe','add'):''}
  ${advanced?check('testPoint','Dibuixa punts de validació',!!s.testPoint):''}
  </div>`;
}
function tools(){
  $('classes').innerHTML=Array.from({length:s.classes},(_,i)=>`<button class="classrow ${mode===i?'active':''}" style="--c:${Charts.colors[i]}">${dot(i)}Classe ${letter(i)}<small>${s.points.filter(p=>p.c===i).length} punts</small></button>`).join('');
  [...$('classes').children].forEach((el,i)=>el.onclick=()=>{mode=i;tools()});
  $('tools').innerHTML=btn('draw','pen','Dibuixa','Dibuixa punts',typeof mode==='number'?'active':'')+btn('probeBtn','probe','Prova','Prova un punt desconegut',mode==='probe'?'active':'')+btn('erase','erase','','Esborra un punt',mode==='erase'?'active':'')+btn('undo','undo','','Desfés el darrer canvi')+(lab===0?'<span class="sep"></span>'+btn('full','expand','','Amplia o redueix el mapa'):'');
  on('draw',()=>{mode=0;tools()});on('probeBtn',()=>{mode='probe';tools()});on('erase',()=>{mode='erase';tools()});
  $('undo').disabled=!undo.length;
  on('undo',()=>{pause();Object.assign(s,undo.pop());ML.reset(s);selected=null;mode='probe';render()});
  on('full',()=>{
    const full=$('plot').classList.toggle('full');
    if(!full&&s.example==='empty'&&$('count'))render();
  });
}
function snapshot(){
  if(undo.length>=35)undo.shift();
  undo.push({points:s.points.slice(),classes:s.classes,example:s.example});
}
function mapClick(e){
  const box=$('map').getBoundingClientRect();
  const x=(e.clientX-box.left)/box.width*10-5,y=5-(e.clientY-box.top)/box.height*10;
  if(mode==='probe'){
    s.probe={x,y};refresh();
    if(!s.model.steps&&!s.model.edited)toast('Primer prem «Entrena» per aprendre dels exemples.');
    return;
  }
  if(mode==='erase'){
    let idx=-1,dist=20;
    s.points.forEach((p,i)=>{
      if(p.test&&!s.showTest)return;
      const d=Math.hypot((p.x-x)*box.width/10,(p.y-y)*box.height/10);
      if(d<dist){dist=d;idx=i}
    });
    if(idx<0)return;
    snapshot();s.points.splice(idx,1);
  }else{
    if(s.points.length>=600)return toast('El límit és de 600 punts.');
    snapshot();s.points.push({x,y,c:mode,test:advanced&&!!s.testPoint});
  }
  const edited=s.example!=='empty';
  s.example='empty';s.probe=null;reset();
  if(edited&&!$('plot').classList.contains('full'))render();
  else tools();
}
function plot(){
  return `<div class="card plot" id="plot"><div class="row wrap">${title('map',lab?'Xarxa neuronal':'Mapa de decisió')}${lab?'<div id="status"></div>':'<div class="tools" id="tools"></div>'}</div>
  <div class="canvasbox"><canvas id="${lab?'net':'map'}" aria-label="${lab?'Connexions i activacions':'Distribució dels punts i prediccions'}"></canvas></div>
  ${lab?`<div class="legend">${key('Pes positiu','var(--mint)')}${key('Pes negatiu','var(--orange)')}<span>Més gruix = més influència</span></div><div id="weight"></div>`:
  '<div class="row wrap"><div class="legend"><span class="key"><i class="dot"></i>Entrenament</span><span class="key"><i class="ring"></i>Validació</span><span class="key"><i class="dash"></i>Frontera</span></div><div id="status"></div></div>'}
  <div id="probe" hidden></div></div>`;
}
function params(){
  const knn=s.method==='knn';
  return `<div class="card stack">${title('settings',advanced?'Paràmetres':'Com aprèn?')}
    ${!lab?select('method','Model',{network:'Xarxa neuronal',linear:'Recta',knn:'Veïns més propers'},s.method):''}
    ${lab?s.hidden.map((n,l)=>`<div class="row compact"><span>Capa ${l+1}</span>${btn('sub'+l,'minus','','Treu una neurona')}<b>${n}</b>${btn('plus'+l,'plus','','Afegeix una neurona')}</div>`).join('')+`<div class="row compact">${btn('removeLayer','minus','Capa','Treu l’última capa')}${btn('addLayer','plus','Capa','Afegeix una capa')}</div>`:''}
    ${!advanced&&!lab?`<p class="small">${knn?'Cada punt nou rep el color més freqüent entre els seus veïns.':s.method==='linear'?'El model busca una línia recta que separi els colors.':'La xarxa combina pistes per separar els colors amb línies corbes.'}</p>`:''}
    ${knn?range('k','Nombre de veïns',s.k,1,15,2):advanced?range('rate','Ritme d’aprenentatge',s.rate,.01,.5,.01)+range('speed','Èpoques per pas automàtic',s.speed,1,12):''}
    ${check('showMap','Pinta les prediccions',s.map)}${check('showTest','Mostra la validació',s.showTest)}
  </div>`;
}
function render(){
  toolbar();
  document.body.classList.toggle('learning',learning());
  $('fruitLesson').hidden=!learning();
  $('fruitLesson').classList.toggle('neural',learning()&&lab>=1);
  $('fruitLesson').classList.toggle('vision',learning()&&lab===2);
  $('fruitLesson').classList.toggle('regression',learning()&&lab===3);
  $('fruitLesson').classList.toggle('reinforcement',learning()&&lab===4);
  $('fruitLesson').classList.toggle('generative',learning()&&lab===5);
  $('fruitLesson').classList.toggle('jepa',learning()&&lab===6);
  $('fruitLesson').setAttribute('aria-label',['Poma o pera?','Dins la xarxa neuronal','Com veu una màquina?','Podem predir el futur?','Pot aprendre tot sol?','Com pot escriure una màquina?','Què passarà si faig això?'][lab]||'Aprèn');
  for(const id of ['left','center','right'])$(id).hidden=learning();
  for(const guide of guides)guide.stop();
  if(learning()){
    observer.disconnect();
    if(lab===6)$('center').replaceChildren();
    guides[lab].render();
    return;
  }
  if(lab>=2){Experiments.render();bindGuide();observe();return}
  $('left').innerHTML=dataPanel();
  $('center').innerHTML=guide()+plot()+`<div class="card" id="chartCard"><div class="row wrap">${title('chart','Evolució de l’error')}<div class="legend">${key('Entrenament','var(--mint)')}${key('Validació','var(--purple)')}</div></div><div class="chartbox"><canvas id="chart"></canvas></div><p id="interpret" class="small"></p></div>`;
  $('right').innerHTML=(lab?'<div class="card stack tight"><div id="tools" class="tools"></div><div class="canvasbox" id="mini"><canvas id="map" aria-label="Mapa de decisió"></canvas></div></div>':'')+params()+'<div class="card stack" id="results"></div><div id="tip"></div>';
  for(const id of Object.keys(examples))on(id,()=>{s.example=id;regenerate()});
  for(const id of ['count','noise','split'])on(id,e=>{s[id]=+e.target.value;regenerate()},'change');
  on('shuffle',()=>{s.seed++;regenerate()});
  on('clear',()=>{snapshot();s.example='empty';s.points=[];s.probe=null;mode=0;reset();render()});
  on('add',()=>{snapshot();mode=s.classes++;reset();render()});
  on('map',mapClick);on('net',chooseEdge);
  on('method',e=>{s.method=e.target.value;reset();render()},'change');
  for(const id of ['rate','k','speed'])on(id,e=>{s[id]=+e.target.value;if(id==='k')reset()},'input');
  for(const id of ['showMap','showTest','testPoint'])on(id,e=>{s[id==='showMap'?'map':id]=e.target.checked;paint()},'change');
  if(lab){
    const edit=fn=>{fn();reset();render()};
    s.hidden.forEach((n,l)=>{
      $('sub'+l).disabled=n===1;$('plus'+l).disabled=n===8;
      on('sub'+l,()=>edit(()=>s.hidden[l]--));on('plus'+l,()=>edit(()=>s.hidden[l]++));
    });
    $('addLayer').disabled=s.hidden.length>=4;$('removeLayer').disabled=s.hidden.length<2;
    on('addLayer',()=>edit(()=>s.hidden.push(3)));on('removeLayer',()=>edit(()=>s.hidden.pop()));
    weightPanel();
  }
  tools();bindGuide();refresh();observe();
}
function chooseEdge(e){
  const b=$('net').getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;
  let best=14,edge=null;
  for(const item of edges){
    const {x,y,u,v}=item,dx=u-x,dy=v-y,t=((px-x)*dx+(py-y)*dy)/(dx*dx+dy*dy);
    if(t<0||t>1)continue;
    const dist=Math.hypot(x+t*dx-px,y+t*dy-py);
    if(dist<best){best=dist;edge=item}
  }
  pause();selected=edge;weightPanel();refresh();
}
function weightPanel(){
  if(!selected){$('weight').innerHTML='<p class="small">Toca una connexió per veure i canviar el pes que té.</p>';return}
  const {l,j,i}=selected,row=s.model.net[l][j],max=Math.max(6,Math.ceil(Math.abs(row[i])));
  $('weight').innerHTML=range('w','Pes de la connexió '+(i+1)+' → '+(j+1),row[i],-max,max,.01);
  on('w',e=>{
    pause();row[i]=+e.target.value;s.model.velocity=ML.zeros(s.model.net);
    s.model.history=[ML.measure(s)];s.model.edited=true;refresh();
  },'input');
}
function refresh(){
  if(learning())return;
  if(lab>=2){Experiments.refresh();return}
  const m=s.model,ready=m.steps>0||m.edited,knn=s.method==='knn';
  const [train,test]=ready?m.history.at(-1):[{},{}];
  $('status').innerHTML=`<span class="status ${ready?'ready':''}">${timer?'Aprenent…':m.edited&&m.history.length===1?'Pes modificat':ready?'Entrenat':'Per entrenar'}</span>`;
  const count=m.train.length;
  $('results').innerHTML=title('result','Resultats')+bar('Entrenament',train.acc,'var(--mint)')+bar('Validació',test.acc,'var(--purple)')+
    (knn?`<p class="small">${count} exemples memoritzats. Els encerts d’entrenament inclouen el mateix punt entre els veïns.</p>`:
    `<hr><div class="numbers"><div><h3>Èpoques</h3><strong>${m.steps}</strong></div><div><h3>Error</h3><strong>${fmt(train.loss,3)}</strong></div></div>`)+
    (advanced?'':`<p class="small">La màquina aprèn amb ${count} punts. ${s.points.length>count?'En reservem '+(s.points.length-count)+' per comprovar si sap classificar punts nous.':'Afegeix punts de validació en mode avançat per poder-la avaluar.'}</p>`);
  $('chartCard').hidden=knn;
  const prev=m.history[Math.max(0,m.history.length-31)]?.[1].loss;
  const warning=ready&&test.loss!=null&&prev!=null&&test.loss>prev+.005&&train.loss<m.history[Math.max(0,m.history.length-31)][0].loss;
  $('interpret').textContent=warning?'L’error de validació puja mentre el d’entrenament baixa. Pot ser un senyal de sobreajustament.':advanced?'Eix horitzontal · Èpoques. Eix vertical · Entropia creuada.':'Cada volta per les dades és una època. Com més baixa és la línia, menys s’equivoca el model.';
  $('tip').innerHTML=knn?tip('Fes una prova','Compara 1 veí amb 15. Què passa amb els punts que tenen una etiqueta equivocada?'):tip('Sabies que…',lab?'Una capa és un grup de neurones que treballen alhora. Si en canvies el nombre, cal tornar a entrenar.':'Encertar tots els exemples no garanteix encertar els punts nous. Compara sempre els dos percentatges.');
  const probe=s.probe||(lab?{x:-2,y:2}:null);
  $('probe').hidden=!probe||!ready;
  if(probe&&ready){
    const pred=ML.predict(s,probe.x,probe.y),c=ML.winner(pred);
    $('probe').innerHTML=`<div class="key">${dot(c)}<b>Classe ${letter(c)} · ${pct(pred[c])}</b> · X = ${fmt(probe.x)} · Y = ${fmt(probe.y)}</div><span class="small">${knn?'Proporció de veïns d’aquest color.':'És la confiança del model. També es pot equivocar.'}</span>`;
  }
  if(!advanced&&lab===0&&lesson===2&&ready&&test.acc!=null){
    const total=s.points.length-count,hits=Math.round(test.acc*total);
    $('tip').innerHTML=tip('Com ha anat l’examen?',`Ha encertat ${hits} de ${total} punts nous. ${hits===total?'Els ha encertat tots. Prova una altra mostra.':'Hem marcat amb una creu els errors de validació.'}`);
  }
  paint();
}
function paint(){
  if(learning())return;
  if(lab>=2){Experiments.paint();return}
  Charts.map($('map'),s,!advanced&&lab===0&&lesson===2);
  if(lab)edges=Charts.network($('net'),s,selected);
  const h=s.model.history;
  if(s.method!=='knn')Charts.chart($('chart'),[0,1].map(i=>h.map(a=>a[i].loss)),h.map((_,i)=>s.model.steps-h.length+1+i));
}
const observer=new ResizeObserver(()=>paint());
function observe(){
  observer.disconnect();
  document.querySelectorAll('main canvas').forEach(el=>observer.observe(el));
}
function activate(index,project){
  pause();
  if(project&&index<guides.length)learnMode[index]=false;
  if(lab>=2)Experiments.stop();
  if(s)sessions[lab]={s,lesson,undo,mode};
  lab=index;$('lab').selectedIndex=lab;
  const previous=project||sessions[lab];
  s=previous?.s??(lab<2?ML.initial(!!lab):Experiments.initial(lab));
  lesson=previous?.lesson??0;mode=previous?.mode??'probe';undo=previous?.undo??[];
  selected=null;
  render();
}
function save(){
  pause();refresh();
  const data=learning()?{format:'THOSAI',version:1,lab,apren:guides[lab].save()}:{format:'THOSAI',version:1,lab,advanced,lesson,s};
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  link.download=learning()?['THOSAI-Poma-o-pera.json','THOSAI-Neurones.json','THOSAI-Imatges.json','THOSAI-Regressio.json','THOSAI-Reforc.json','THOSAI-Generativa.json','THOSAI-JEPA.json'][lab]:'THOSAI-'+(lab+1)+'.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
  toast('S’ha preparat una còpia del laboratori actual.');
}
function checkProject(data){
  const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const num=n=>Number.isFinite(n)&&Math.abs(n)<1e6;
  const {s:a,lab:i}=data;
  if(data.format!=='THOSAI'||data.version!==1||!valid(i,0,6)||!valid(data.lesson,0,(i<2?lessons[i]:Experiments.lessons[i-2]).length-1))return false;
  if(i>=2)return Experiments.validate(i,a);
  if(!Object.hasOwn(examples,a.example)||!['network','linear','knn'].includes(a.method)||i&&a.method!=='network'||
    !valid(a.count,20,400)||!valid(a.seed,0,1e8)||!valid(a.split,10,50)||!valid(a.noise,0,50)||!valid(a.speed,1,12)||
    !num(a.rate)||a.rate<.01||a.rate>.5||!valid(a.k,1,15)||!valid(a.classes,2,5)||
    !Array.isArray(a.hidden)||!valid(a.hidden.length,1,4)||!a.hidden.every(n=>valid(n,1,8)))return false;
  const point=p=>num(p.x)&&num(p.y)&&Math.abs(p.x)<=5&&Math.abs(p.y)<=5;
  if(a.probe&&!point(a.probe)||!Array.isArray(a.points)||a.points.length>600||!a.points.every(p=>point(p)&&valid(p.c,0,a.classes-1)&&typeof p.test==='boolean'))return false;
  const m=a.model, shape=[2,...(a.method==='linear'?[]:a.hidden),a.classes];
  const matches=(arr,n,test)=>Array.isArray(arr)&&arr.length===n&&arr.every(test);
  if(![m.net,m.velocity].every(net=>matches(net,shape.length-1,(layer,l)=>matches(layer,shape[l+1],row=>matches(row,shape[l]+1,num)))))return false;
  m.train=a.points.filter(p=>!p.test);
  return valid(m.steps,0,5000)&&Array.isArray(m.history)&&m.history.length<=5001&&(!m.edited||m.history.length>0)&&(!m.steps||m.history.length>0&&m.train.length>0)&&m.history.every(pair=>matches(pair,2,g=>[g.loss,g.acc].every(x=>x===null||num(x))));
}
async function loadProject(e){
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>15000000)throw Error();
    const data=JSON.parse(await f.text());
    if(data.format==='THOSAI'&&data.version===1&&Number.isInteger(data.lab)&&guides[data.lab]&&data.apren){
      guides[data.lab].restore(data.apren);
      learnMode[data.lab]=true;activate(data.lab);toast('Has recuperat el pas on eres.');return;
    }
    if(!checkProject(data))throw Error();
    advanced=data.advanced===true;activate(data.lab,data);toast('Projecte recuperat.');
  }catch{toast('El fitxer no és un projecte THOSAI vàlid.')}
}
function showHelp(){
  if(learning())return guides[lab].showHelp();
  const topic=lab<2?`<h3>1. Què volem descobrir?</h3><p>Imagina que X és la mida d’una fruita i Y n’és el pes. En podríem endevinar el tipus només amb aquestes dues mesures? Al mapa, cada color representa una classe, com ara pomes o peres.</p>
  <h3>2. Com funciona?</h3><p>Un exemple és un punt amb dues coordenades i una etiqueta de color. La màquina veu els punts plens. La frontera separa les zones on prediu cada color. Els cercles buits serveixen per avaluar-la.</p>
  <p>Comences amb un exemple ja entrenat. Amb el botó de la fletxa circular pots reiniciar els pesos. «Pas a pas» fa una volta completa per les dades, una època. «Entrena» en fa 200 i es pot aturar amb «Pausa».</p>
  <h3>3. Què he d’observar?</h3><p>Els encerts compten quants colors endevina. L’error també té en compte la confiança. Si el model s’equivoca quan està molt segur, l’error és més gran.</p>
  <p>Si millora amb les dades conegudes i empitjora amb les noves, pot estar memoritzant. En diem <b>sobreajustament</b>.</p>
  <h3>Per experimentar</h3><p>Canviar l’exemple, les dades o l’estructura reinicia el model. El ritme d’aprenentatge controla la mida de cada correcció. Si és massa gran, el model pot passar de llarg.</p>
  <p>${lab?'Les entrades es divideixen per 5. Cada neurona suma les entrades multiplicades pels pesos i hi afegeix un biaix. Una funció anomenada tanh limita el resultat entre −1 i 1. Les sortides es converteixen en percentatges amb softmax.':'La recta és una regressió logística. Amb més de dos colors, pot haver-hi diverses rectes. El model de veïns memoritza els exemples i vota, sense èpoques. XOR vol dir que els quadrants oposats tenen el mateix color.'}</p>`:Experiments.help();
  help(title('book',$('lab').selectedOptions[0].text)+topic+'<h3>Desa el teu experiment</h3><p>El disquet descarrega el laboratori actual en un fitxer JSON. Obre’l amb la carpeta per reprendre la feina. Cada laboratori conserva els canvis fins que tanques o recarregues la pàgina. Tot es calcula al teu dispositiu.</p>');
}
on('run',run);on('step',()=>step());on('reset',reset);
on('save',save);on('open',()=>$('file').click());on('file',loadProject,'change');
on('lab',e=>activate(e.target.selectedIndex),'change');
on('help',showHelp);
for(const id of ['learn','advanced','basic'])on(id,()=>{
  if(lab<guides.length){pause();if(lab===2)Experiments.stop();learnMode[lab]=id==='learn'}
  advanced=id==='advanced';render();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('plot')?.classList.contains('full'))$('full').click()});
const startLab=document.body.dataset.start||location.hash.slice(1);
activate(Math.max(0,['','neurones','imatges','regressio','reforc','generativa','jepa'].indexOf(startLab)));
Notebook.init();
on('history',()=>Chronicle.open());
if(startLab==='historia')Chronicle.open();
if(document.body.dataset.start==='quadern'||location.hash==='#quadern')$('notebook').click();
