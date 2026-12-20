'use strict';
const $ = id => document.getElementById(id);
const numbers = new Map();
function fmt(n, digits=2) {
  if (!numbers.has(digits)) numbers.set(digits,new Intl.NumberFormat('ca-ES',{
    minimumFractionDigits:digits,maximumFractionDigits:digits
  }));
  return numbers.get(digits).format(n);
}

const letters = 'OABCDE';
const colors = ['#14816f','#b57b0b','#d66d22','#2079b9','#9951ae'];
let m = materials.steel, eps = 0, length0 = 100, diameter = 10;
let linear = false, forceMode = false, playing = false, raf = 0, last = null;
let release = null;
const area = () => Math.PI*diameter**2/4;
const stressAt = strain => curveAt(m.points,strain);
const xValue = strain => strain*(forceMode ? length0 : 100);
const yValue = stress => stress*(forceMode ? area()/1000 : 1);
const fraction = strain => linear ? strain/m.end : project(strain,m.anchors,visual);
const inverse = p => linear ? p*m.end : project(p,visual,m.anchors);
const near = (a,b) => Math.abs(a-b)<1e-10;

for (const mat of Object.values(materials)) {
  $('material').add(new Option(mat.name,mat.id));
}
const fields = [
  ['length','Longitud inicial','mm',50,250,.01],
  ['diameter','Diàmetre inicial','mm',4,20,.01],
  ['strain','Deformació','%',0,37,.0001]
];
for (const [id,label,unit,min,max,step] of fields) {
  const row = document.createElement('div');
  row.className = 'setting';
  row.innerHTML = `<label for="${id}Value">${label}
    <span class="field"><input id="${id}Value" inputmode="decimal" autocomplete="off"
      aria-label="${label} (${unit})" title="De ${min} a ${max} ${unit}">${unit}</span>
    </label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" aria-label="${label}">`;
  $(id==='strain'?'testProgress':'settings').append(row);
  const input = $(id+'Value'), slider = $(id);
  function change(v) {
    if (id === 'strain') seek(v/100);
    else {
      if (id === 'length') length0 = v;
      else diameter = v;
      if (release) return reset();
      drawChart();
      update();
    }
  }
  slider.oninput = () => change(+slider.value);
  slider.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const sign = e.key==='ArrowRight'||e.key==='ArrowUp' ? 1 : -1;
    const increment = id==='length' ? 1 : id==='diameter' ? .1 : .001;
    const v = +slider.value + sign*increment*(e.shiftKey?10:1);
    change(Math.max(+slider.min,Math.min(+slider.max,Number(v.toFixed(4)))));
  };
  input.onfocus = () => { if (playing) pause(); input.select(); };
  input.onkeydown = e => {
    if (e.key === 'Escape') { input.value = input.defaultValue; input.blur(); }
    if (e.key === 'Enter') input.blur();
  };
  input.onchange = () => {
    const raw = input.value.trim().replace(',','.');
    const n = Number(raw);
    if (!/^(?:\d+\.?\d*|\.\d+)$/.test(raw) || n < +slider.min || n > +slider.max) {
      $('message').textContent = label+' fora de rang. Introdueix un valor de '+slider.min+' a '+slider.max+' '+unit+'.';
      input.value = input.defaultValue;
      return;
    }
    change(Number(n.toFixed(id==='strain'?4:2)));
  };
  input.onblur = () => {input.value = input.defaultValue;};
}

function syncField(id,value,digits,unit) {
  const input = $(id+'Value'), slider = $(id);
  const display = fmt(value,digits);
  input.defaultValue = display;
  if (document.activeElement !== input) input.value = display;
  slider.value = value.toFixed(digits);
  slider.setAttribute('aria-valuetext',display+' '+unit);
}
function setMaterial() {
  m = materials[$('material').value];
  $('selectedMaterial').textContent = m.name;
  $('properties').innerHTML = [
    ['Mòdul de Young',m.Eg==null?'No lineal':fmt(m.Eg,Number.isInteger(m.Eg)?0:2)+' GPa'],
    ['Límit elàstic',m.yieldMPa ? m.yieldMPa+' MPa' : 'Sense dada'],
    ['Resistència',m.ultimate+' MPa'],
    ['Allargament',m.elong+' %']
  ].map(([label,v])=>`<dt>${label}</dt><dd>${v}</dd>`).join('');
  $('strain').max = m.elong;
  $('cycleLimit').hidden=m.kind==='metal';
  $('cycleLimit').textContent=m.kind==='metal' ? '' :
    'Descàrrega no disponible. Falta una corba de recuperació per a aquest material. El temps i la velocitat de càrrega poden afectar el resultat.';
  $('strainValue').title = 'De 0 a '+m.elong+' %';
  $('points').replaceChildren();
  m.labels.forEach(([label],i)=>{
    const button = document.createElement('button');
    button.textContent = letters[i];
    button.title = letters[i]+' · '+label;
    button.setAttribute('aria-label',button.title);
    button.onclick = () => seek(m.anchors[i]);
    $('points').append(button);
  });
  reset();
}

// El traçat, les marques i la lectura inversa comparteixen la mateixa transformació.
const left = 73, right = 603, topY = 28, base = 251;
const px = x => left+(right-left)*fraction(x);
const py = y => base-(base-topY)*y/(1.15*m.ultimate);
const line = (x1,y1,x2,y2,stroke,dash='') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="${dash}"/>`;
const text = (x,y,label,extra='') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#28495a" font-size="14" ${extra}>${label}</text>`;
// Els dos diagrames comparteixen les unitats i la posició de les marques.
function chartAxes(valueAt,maximum) {
  let axes='';
  for (let i=0;i<=5;i++) {
    const fraction=linear ? i/5 : visual[i];
    const x=left+(right-left)*fraction, y=base-(base-topY)*i/5;
    const val=valueAt(fraction);
    const xd=val===0 ? 0 : val<1 ? 3 : val<100 ? 2 : 1;
    const yd=maximum<1 ? 3 : maximum<10 ? 2 : 1;
    axes+=line(x,topY,x,base,'#d3e2e8')+text(x,base+23,fmt(val,xd));
    axes+=line(left,y,right,y,'#d3e2e8')+
      `<text x="${left-7}" y="${y+5}" font-size="14" text-anchor="end" fill="#28495a">${i ? fmt(maximum*1.15*i/5,yd) : '0'}</text>`;
  }
  axes+=line(left,topY,left,base,'#567483')+line(left,base,right,base,'#567483');
  axes+=text((left+right)/2,302,forceMode?'Allargament ΔL (mm)':'Deformació nominal ε (%)','font-weight="600"');
  axes+=text(0,0,forceMode?'Força axial F (kN)':'Tensió nominal σ (MPa)','transform="translate(16 140) rotate(-90)" font-weight="600"');
  return axes;
}
function drawChart() {
  $('chartTitle').textContent = forceMode ? 'Força – allargament' : 'Tensió – deformació';
  $('didactic').setAttribute('aria-pressed',!linear);
  $('linear').setAttribute('aria-pressed',linear);
  $('cpLegend').innerHTML = m.stages.map(([label],i)=>
    `<span style="--phase:${colors[i]}">${label}</span>`).join('');
  let bands = '', marks = '';
  for (let i=0;i<5;i++) {
    const a=m.anchors[i], b=m.anchors[i+1];
    let path='';
    for (let j=0;j<=80;j++) {
      const t=a+(b-a)*j/80;
      path+=(j?'L':'M')+px(t).toFixed(2)+' '+py(stressAt(t)).toFixed(2)+' ';
    }
    bands+=`<g><rect x="${px(a)}" y="${topY}" width="${px(b)-px(a)}" height="${base-topY}" fill="${colors[i]}" fill-opacity=".09"/>
      <path d="${path}" stroke="${colors[i]}" stroke-width="4" stroke-linecap="round" fill="none"/></g>`;
  }
  m.anchors.forEach((v,i)=>{
    const x=px(v), y=py(stressAt(v));
    // A l'escala lineal O, A i B poden ocupar pràcticament la mateixa abscissa.
    let dx=0, dy=-23;
    if (i===0) {dx=20;dy=-19;}
    if (linear && (i===1 || i===2) && m.kind==='metal') {dx=25;dy=i===1?10:-12;}
    if (linear && i===1 && m.kind==='polymer') {dx=28;dy=-10;}
    if (i===5) dx=10;
    marks+=`<g data-point="${i}"><title>${letters[i]} · ${m.labels[i][0]} · ${fmt(xValue(v),3)} ${forceMode?'mm':'%'} · ${fmt(yValue(stressAt(v)),2)} ${forceMode?'kN':'MPa'}</title>
      ${line(x,y,x+dx,y+dy,'#6a8795')}
      <circle cx="${x}" cy="${y}" r="5" fill="#214557" stroke="white" stroke-width="2"/>
      <circle cx="${x+dx}" cy="${y+dy}" r="12" fill="white" stroke="#b4ccd6"/>
      ${text(x+dx,y+dy+5,letters[i],'font-weight="750"')}
      <circle cx="${x}" cy="${y}" r="10" fill="transparent"/></g>`;
  });
  $('axes').innerHTML=chartAxes(p=>xValue(inverse(p)),yValue(m.ultimate));
  $('bands').innerHTML=bands;
  $('marks').innerHTML=marks;
  comparison.redraw();
}

function seekFromGraph(event) {
  const tag=event.target.closest('[data-point]');
  if (tag) return seek(m.anchors[+tag.dataset.point]);
  const svg=$('plot');
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  if (p.y<topY-8 || p.y>base+6 || p.x<left-4 || p.x>right+4) return;
  seek(inverse(Math.max(0,Math.min(1,(p.x-left)/(right-left)))));
}
$('plot').addEventListener('click',seekFromGraph);

function renderCursor(s,point,stage) {
  const x=px(eps), y=py(s);
  for (let i=0;i<5;i++) {
    const active=stage===i, group=$('bands').children[i];
    group.firstElementChild.setAttribute('fill-opacity',active ? .19 : .058);
    group.lastElementChild.setAttribute('stroke-width',active?5:3.5);
    group.lastElementChild.setAttribute('opacity',active||stage<0?1:.7);
    $('cpLegend').children[i].classList.toggle('cp-now',active);
  }
  for (let i=0;i<6;i++) {
    $('points').children[i].setAttribute('aria-pressed',i===point);
    $('marks').children[i].querySelectorAll('circle')[1].setAttribute('fill',i===point?'#ffcd93':'white');
  }
  let guides=line(left,y,x,y,'#a95012','5 4')+line(x,y,x,base,'#a95012','5 4');
  if (eps===m.end) guides+=line(x,py(stressAt(eps)),x,base,'#a95012','5 4');
  if (release) {
    const {start,residual,stress,at}=release;
    // Inclou cada canvi d'escala, també quan la descàrrega travessa B.
    const steps=[...Array.from({length:61},(_,i)=>i/60),
      ...m.anchors.filter(a=>a>residual && a<start).map(a=>(a-residual)/(start-residual))];
    const pts=steps.sort((a,b)=>a-b).map(f=>{
      const sample=at(f);
      return px(sample.strain)+','+py(sample.stress);
    }).join(' ');
    guides+=`<polyline points="${pts}" fill="none" stroke="#684599" stroke-width="3" stroke-dasharray="6 4"/>
      <circle cx="${px(residual)}" cy="${base}" r="5" fill="#684599"/>
      <circle cx="${px(start)}" cy="${py(stress)}" r="6" fill="none" stroke="#684599" stroke-width="3"/>`;
  }
  $('guides').innerHTML=guides;
  $('cursor').setAttribute('cx',x);
  $('cursor').setAttribute('cy',y);
}

function cycleInProgress() {
  return release?.phase==='unloading' || release?.phase==='reloading';
}

function showRecovery() {
  $('recovery').hidden=!release;
  $('graphHelp').hidden=comparison.visible();
  const help=release?'Si tries un altre punt de la corba, sortiràs del cicle.':
    'Clica la corba o tria un punt. '+(linear?'Escala lineal. Llegeix els valors simulats als eixos.':'Escala ampliada per trams.');
  if($('graphHelp').textContent!==help) $('graphHelp').textContent=help;
  if (!release) return;
  const {start,residual,position,phase}=release;
  const label={unloading:'Descàrrega',unloaded:'Sense càrrega',reloading:'Recàrrega',reloaded:'Càrrega recuperada'};
  $('cycleTitle').textContent=label[phase]+(cycleInProgress()&&!playing?' · Pausa':'');
  $('permanent').textContent=fmt(residual*length0,4);
  $('recoverable').textContent=fmt((start-residual)*length0,4);
  $('loaded').textContent=fmt(start*length0,4);
  $('cycleDot').style.left=position*100+'%';
}

function currentStress() {
  if(eps===m.end) return 0;
  return release ? release.at(release.position).stress : stressAt(eps);
}
function update() {
  const broken=eps===m.end;
  const point=release && release.phase!=='reloaded' ? -1 : m.anchors.findIndex(a=>near(eps,a));
  const stage=eps===0 || release ? -1 : m.zones.findIndex(a=>eps<=a);
  const s=currentStress();
  const force=s*area()/1000;
  syncField('length',length0,Number.isInteger(length0)?0:2,'mm');
  syncField('diameter',diameter,Number.isInteger(diameter)?0:2,'mm');
  syncField('strain',eps*100,4,'%');
  $('forceMetric').textContent=fmt(force,force<1?3:2)+' kN';
  $('stressMetric').textContent=fmt(s,1)+' MPa';
  $('strainMetric').textContent=fmt(eps*100,eps<.01?4:2)+' %';
  $('extensionMetric').textContent=fmt(eps*length0,eps*length0<1?4:2)+' mm';
  $('coordX').textContent=forceMode?'ΔL = '+$('extensionMetric').textContent:'ε = '+$('strainMetric').textContent;
  $('coordY').textContent=forceMode?'F = '+$('forceMetric').textContent:'σ = '+$('stressMetric').textContent;
  let title, description;
  showRecovery();
  if (release) {
    const {phase,elastic,start,residual,stress}=release;
    if (phase==='unloaded') {
      title=elastic?'Recuperació elàstica completa':'Deformació permanent';
      description=elastic?'La proveta torna a mesurar '+fmt(length0)+' mm. No ha superat el límit elàstic B.':
        'Amb força nul·la queden '+fmt(residual*length0,4)+' mm d’allargament. La proveta ara mesura '+fmt((1+residual)*length0,4)+' mm.';
    } else if (phase==='reloaded') {
      title='Recàrrega completada';
      description='Has tornat al punt de partida del cicle. Prem «Continua» per seguir estirant la proveta.';
    } else {
      title=phase==='unloading'?'Descàrrega elàstica':'Recàrrega elàstica';
      description=phase==='unloading'?'En retirar la força, la proveta s’escurça.':'En tornar a aplicar la força, la proveta ressegueix el camí de descàrrega.';
    }
    description+=elastic?' El model ressegueix la corba elàstica.':
      ' En aquest cicle ideal, fem servir la tensió abans de descarregar. ΔLₑ ≈ L₀ · σ / E = '+
      fmt(length0)+' mm × '+fmt(stress,2)+' MPa / '+fmt(m.E,0)+' MPa ≈ '+fmt((start-residual)*length0,4)+' mm.';
    if (start>m.zones[3]) description+=' Amb estricció, és una estimació global. El coll es manté.';
  } else if (point>=0) {
    title=letters[point]+' · '+m.labels[point][0];
    description=m.labels[point][1];
    if (broken) {
      const before=stressAt(m.end);
      description+=' Just abans de la ruptura, σ = '+fmt(before,1)+' MPa i F = '+fmt(before*area()/1000,3)+' kN.';
    }
  } else {
    title=letters[stage]+'–'+letters[stage+1]+' · '+m.stages[stage][0];
    description=m.stages[stage][1];
  }
  $('zoneName').textContent=title;
  $('cpPhase').textContent=title;
  $('zoneText').textContent=description;
  $('prev').disabled=eps<=1e-10;
  $('next').disabled=broken;
  $('play').textContent=playing?'Ⅱ Pausa':broken?'▶ Nou assaig':release?.phase==='unloaded'?'▶ Recarrega':
    cycleInProgress()?(release.phase==='unloading'?'▶ Reprèn la descàrrega':'▶ Reprèn la recàrrega'):eps>0?'▶ Continua':'▶ Inicia';
  $('unload').disabled=m.kind!=='metal' || broken || cycleInProgress() || release?.phase==='unloaded' || eps<=1e-10;
  const message=release ? (cycleInProgress() ? $('cycleTitle').textContent :
    release.phase==='unloaded' ? title+'. Prem «Recarrega» per tornar al mateix punt.' : title+'. Pots continuar l’assaig.') :
    broken ? 'Proveta fracturada. Pots revisar qualsevol punt de la corba.' :
    playing ? 'Assaig en curs.' : eps===0 ? 'Proveta preparada per a l’assaig.' : title;
  if ($('message').textContent!==message) $('message').textContent=message;
  renderCursor(s,point,stage);
  comparison.update(s);
  window.updateThosSpecimen3D?.({
    material:m.id,kind:m.kind,length0,diameter,strain:eps,broken,
    neckStart:m.zones[3],maxStrain:m.end,peakStrain:release?.start??eps,
    forceRatio:s/m.ultimate
  });
}

function stop() {
  cancelAnimationFrame(raf);
  playing=false;
  last=null;
}
function pause() {stop();update();}
function seek(value) {
  stop();
  release=null;
  eps=Math.min(m.end,Math.max(0,value));
  update();
}
function reset() {drawChart();seek(0);}
function step(direction) {
  const a=direction>0?m.anchors:[...m.anchors].reverse();
  seek(a.find(v=>(v-eps)*direction>1e-10)??eps);
}

function tick(t) {
  if (!playing) return;
  const dt=last===null ? 0 : Math.min(t-last,100);
  last=t;
  const elapsed=dt*Number($('speed').value);
  if (cycleInProgress()) {
    const down=release.phase==='unloading';
    release.position=Math.max(0,Math.min(1,release.position+(down?-1:1)*elapsed/1600));
    eps=release.at(release.position).strain;
    if (release.position===(down?0:1)) {
      release.phase=down?'unloaded':'reloaded';
      stop();
    }
  } else {
    const progress=project(eps,m.anchors,visual)+elapsed/24000;
    eps=project(progress,visual,m.anchors);
    if (eps===m.end) stop();
  }
  update();
  if (playing) raf=requestAnimationFrame(tick);
}
function play() {
  if (playing) return pause();
  if (eps===m.end) seek(0);
  if (release?.phase==='unloaded') release.phase='reloading';
  else if (release?.phase==='reloaded') release=null;
  playing=true;
  update();
  raf=requestAnimationFrame(tick);
}
function unload() {
  if ($('unload').disabled) return;
  const cycle=recoveryCycle(m,eps);
  if (!cycle) return;
  stop();
  release={...cycle,position:1,phase:'unloading'};
  play();
}

// El quadern comprova el recorregut fet, fins i tot si la lectura és zero.
function matchesTensileStep(target,phase='loading') {
  const start=typeof target==='number' ? target/100 : m.anchors[letters.indexOf(target)];
  if (phase!=='loading') return release?.phase===phase && near(release.start,start);
  return !release && (typeof target==='number' ? Number((eps*100).toFixed(4))===target : near(eps,start));
}
$('material').onchange=setMaterial;
$('mode').onchange=()=>{forceMode=$('mode').value==='force';drawChart();update();};
$('didactic').onclick=()=>{linear=false;drawChart();update();};
$('linear').onclick=()=>{linear=true;drawChart();update();};
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
$('play').onclick=play;
$('reset').onclick=reset;
$('unload').onclick=unload;
const comparison=initTensileComparison();
setMaterial();

initSpecimen3D().then(()=>{
  $('loading').hidden=true;
  update();
}).catch(()=>{
  for(const button of document.querySelectorAll('#specimenViews button,.cp-layers button')) button.disabled=true;
  $('loading').textContent='La vista 3D no està disponible. Pots continuar treballant amb la gràfica.';
});
