'use strict';

function initTorsion(models) {
  const $=id=>document.getElementById(id);
  const formats=new Map();
  function fmt(v,n=2) {
    if(!formats.has(n)) formats.set(n,new Intl.NumberFormat('ca-ES',{minimumFractionDigits:n,maximumFractionDigits:n}));
    return formats.get(n).format(v);
  }
  const build=(id,L,D,d)=>torsionModel(id,models[id],L,D,d);
  let model,p=0,cycle=null,playing=false,frame=0,last=null,machine=null;
  const get=()=>({model,r:model.reading(p,cycle),cycle,playing});
  const material=$('material');
  document.body.classList.add('compression-lab','torsion-lab');
  document.title='THOSMATERIAL · Torsió';
  function field(key,name,min,max,value,unit='mm') {
    return `<div class="cp-field"><label for="${key}Value">${name}</label>
      <span><input id="${key}Value" inputmode="decimal" autocomplete="off" aria-label="${name} (${unit})">${unit}</span></div>
      <input id="${key}" type="range" min="${min}" max="${key==='load'?1000:max}" step="1" value="${value}" aria-label="${name}">`;
  }
  document.querySelector('main > aside').innerHTML=`
    <h2 class="cp-title">01 · Material</h2><div id="cpMaterial"></div><dl id="materialReference"></dl>
    <h2 class="cp-title">02 · Eix circular</h2>
    <div id="cpDimensions">${field('length','Longitud L',40,800,400)}${field('size','Ø exterior D',10,50,20)}${field('bore','Ø interior d',0,18,0)}</div>
    <div class="cp-heading" id="tsShape"><div role="group" aria-label="Tipus de secció">
      <button id="tsSolid">Massís</button><button id="tsTube">Tubular</button></div><small id="tsWall"></small></div>
    <p id="cpGeometry">Àrea = <span id="tsArea"></span> · J = <span id="tsJ"></span><br>k = <span id="tsK"></span></p><p id="tsWarn" hidden></p>
    <h2 class="cp-title">03 · Assaig</h2>
    ${field('load','Progrés',0,100,0,'%')}
    <div class="cp-field"><label for="tsTorque">Parell T</label><span><input id="tsTorque" inputmode="decimal" autocomplete="off">N·m</span></div>
    <div class="cp-field"><label for="tsAngle">Angle θ</label><span><input id="tsAngle" inputmode="decimal" autocomplete="off">°</span></div>
    <div class="cp-speed"><label for="cpSpeed">Velocitat</label><select id="cpSpeed">
      <option value=".25">×0,25</option><option value=".5">×0,5</option><option value="1" selected>×1</option>
      <option value="2">×2</option><option value="4">×4</option></select></div>
    <div class="actions"><button id="play">▶ Inicia</button><button id="cpUnload">Descarrega</button><button id="reset">↺ Reinicia</button></div>
    <p id="cpStatus" role="status"></p><p id="cpLimit" class="note" hidden></p>`;
  material.setAttribute('aria-label','Material seleccionat');
  $('cpMaterial').append(material);
  $('sceneTitle').innerHTML='Banc de torsió <span class="cp-3d-tag">3D</span>';
  $('selectedMaterial').insertAdjacentHTML('afterend',`
    <div class="cp-views" role="group" aria-label="Vista del banc">
      <button data-view="general">General</button><button data-view="front">Frontal</button>
      <button data-view="side">Lateral</button><button data-view="end">Axial</button>
    </div>`);
  $('scene3d').innerHTML='<span id="cpWaiting">Carregant la vista 3D…</span>';
  $('scene3d').insertAdjacentHTML('afterend',`
    <div class="cp-layers" role="group" aria-label="Referències de l’eix">
      <button data-layer="marks">Marques</button><button data-layer="initial">Inicial</button>
      <button data-layer="arrows">Parells</button><button data-layer="zoom">Amplia el gir</button>
    </div>
    <p class="cp-foot" id="tsZoom"></p>
    <p class="cp-foot">Esquerra fixa · Dreta mòbil<br>Arrossega per girar la vista · Roda per apropar</p>`);
  document.querySelector('.metrics').innerHTML=[
    ['metric1','Parell T'],['metric2','Angle de gir θ'],['tsStress','Tensió exterior τ'],['tsStrain','Deformació exterior γ']
  ].map(([id,name])=>`<div class="metric"><small>${name}</small><strong id="${id}"></strong></div>`).join('');
  $('description').parentElement.outerHTML=`
    <section class="panel" id="cpRecovery" hidden>
      <h2>Quin gir queda quan retirem el parell?</h2>
      <div class="cp-balance"><div>Abans de descarregar<strong id="cpTotal"></strong></div>
      <span>=</span><div>Permanent<strong id="cpPermanent"></strong></div>
      <span>+</span><div>Recuperable<strong id="cpElastic"></strong></div></div>
      <div id="cpBar" aria-hidden="true"><div id="cpRest"></div><i id="cpNow"></i></div>
      <p id="cpCalculation"></p>
    </section>
    <section class="panel" id="tsSection">
      <div class="cp-heading"><h2>Del centre a la superfície</h2>
        <div role="group" aria-label="Punt de la secció"><button data-radius="0">Centre</button><button data-radius="50">R/2</button><button data-radius="100">Exterior</button></div>
      </div>
      <div class="ts-inspector">
        <svg id="tsDisk" viewBox="-98 -98 196 196" role="img" aria-label="Tall transversal de l’eix">
          <circle r="82" fill="#32697a"/><circle id="tsPlastic" fill="none" stroke="#cf8342"/>
          <circle id="tsHole" fill="#0f293c" stroke="#99baca"/>
          <circle r="82" fill="none" stroke="#7ee0eb" stroke-width="2"/>
          <path d="M-89 0H89 M0 -89V89" stroke="#d3eaf3" stroke-dasharray="4 4" opacity=".6"/>
          <path id="tsRay" stroke="#ffd484" stroke-width="2"/>
          <circle id="tsProbe" cy="0" r="5" fill="#ffd484"/>
        </svg>
        <div>
          <svg id="tsPlot" viewBox="0 0 300 154" role="img" aria-label="Tensió de cisallament segons el radi">
            <path d="M32 12V136 M32 104H282" stroke="#82abb9"/>
            <path d="M32 18H282" stroke="#e9b46b" stroke-dasharray="4 4"/>
            <g fill="#cfe6ed" font-size="12"><text x="5" y="21">+τ</text><text x="5" y="137">−τ</text>
              <text x="18" y="108">0</text><text x="32" y="150">0</text><text x="157" y="150" text-anchor="middle">R/2</text><text x="282" y="150" text-anchor="end">R</text></g>
            <path id="tsProfile" fill="none" stroke="#75e8ec" stroke-width="3" stroke-linejoin="round"/>
            <path id="tsCursor" stroke="#ffd484" stroke-dasharray="4 3"/>
            <circle id="tsDot" r="5" fill="#ffd484"/>
          </svg>
          <label for="tsRadius">Posició radial <strong id="tsX"></strong></label>
          <input type="range" id="tsRadius" min="0" max="100" step="1" value="100">
        </div>
        <div><p>Radi r <strong id="tsR"></strong></p><p>Tensió τ(r) <strong id="tsTau"></strong></p>
          <p>Deformació γ(r) <strong id="tsGamma"></strong></p>
          <p id="tsRegion"></p>
        </div>
      </div>
      <p class="cp-foot" id="tsGuide"></p>
    </section>
    <section class="panel"><h2 id="metric4"></h2><p id="description"></p><div id="cpThreshold"></div>
      <details id="tsMath"><summary>D’on surten les lectures?</summary>
        <p id="tsWork"></p>
        <p>La secció té diàmetre exterior D i interior d. En un eix massís d = 0. J = π(D⁴ − d⁴)/32.
          Estimem el mòdul de cisallament amb G = E/[2(1 + ν)] i ν = 0,30 per a tots els materials.</p>
        <p>Amb θ en radians, G en MPa i longituds en mm, γ(r) = rθ/L. Al tram elàstic τ(r) = Gγ(r)
          i T = GJθ/L en N·mm. Divideix per 1.000 per obtenir N·m. La rigidesa k indica el parell per radiant.</p>
        <p>En els metalls estimem el llindar de cisallament amb el criteri de von Mises, τ límit = σ límit / √3.
          A partir d’A, cada anell que plastifica manté aquesta tensió. El parell suma les contribucions de tots els anells.
          La descàrrega és elàstica i pot deixar tensions residuals de signe oposat dins la secció.</p>
        <p>Model ideal de torsió uniforme sense enduriment, dany ni ruptura. El recorregut es limita a quatre vegades el gir a A o a 75°, el que arribi abans.
          En PVC només s’il·lustra la resposta lineal fins a γ = 1 % o 75°. És un topall didàctic.</p>
      </details></section>`;
  const comparison=initMechanicalChart({get,pause,seek,render,build,fmt,torsion:true});
  const layers={marks:true,initial:true,arrows:true,zoom:true};
  let view='general';
  function prepareView(name) {
    view=name;
    if(name!=='side') layers.marks=layers.initial=true;
    machine?.view(view);syncLayers();
  }
  function syncLayers() {
    for(const btn of document.querySelectorAll('[data-view]')) btn.setAttribute('aria-pressed',btn.dataset.view===view);
    for(const btn of document.querySelectorAll('[data-layer]')) btn.setAttribute('aria-pressed',layers[btn.dataset.layer]);
    updateMachine();
  }
  function updateMachine() {
    machine?.update(get(),layers);
    $('tsZoom').textContent=layers.zoom?'Gir ampliat ×'+fmt(135/model.maxAngle,1)+' · Mesura amb les lectures.':'Gir a escala real · Dimensions de la màquina orientatives.';
  }
  for(const btn of document.querySelectorAll('[data-view]')) btn.onclick=()=>prepareView(btn.dataset.view);
  for(const btn of document.querySelectorAll('[data-layer]')) btn.onclick=()=>{
    layers[btn.dataset.layer]=!layers[btn.dataset.layer];syncLayers();
  };
  for(const btn of document.querySelectorAll('[data-radius]')) btn.onclick=()=>{
    $('tsRadius').value=btn.dataset.radius;section();
  };
  $('tsRadius').oninput=section;
  function sync(key,v,n=0) {
    const input=$(key);
    input.defaultValue=String(+v.toFixed(n)).replace('.',',');
    if(document.activeElement!==input) input.value=input.defaultValue;
  }
  function bind(key,min,max,apply,integer=false) {
    const input=$(key);
    input.onfocus=()=>{pause();input.select();};
    input.onkeydown=e=>{
      if(e.key==='Escape') input.value=input.defaultValue;
      if(e.key==='Enter'||e.key==='Escape') input.blur();
    };
    input.onchange=()=>{
      const raw=input.value.trim().replace(',','.'),upper=max();
      // Admet també el màxim arrodonit que mostra el camp.
      const v=Number(raw)===+upper.toFixed(6)?upper:Number(raw);
      if(!/^\d+(\.\d+)?$/.test(raw) || v<min || v>upper || (integer&&!Number.isInteger(v))) {
        $('cpStatus').textContent='Introdueix '+(integer?'un enter':'un valor')+' entre '+min+' i '+String(Math.floor(upper*1e6)/1e6).replace('.',',')+'.';
        input.value=input.defaultValue;
        return;
      }
      apply(v);
    };
    input.onblur=()=>{input.value=input.defaultValue;};
  }
  for(const key of ['length','size','bore']) {
    const slider=$(key);
    slider.oninput=configure;
    bind(key+'Value',+slider.min,()=>+slider.max,v=>{slider.value=v;configure();},true);
  }
  bind('loadValue',0,()=>100,v=>seek(v/100));
  bind('tsTorque',0,()=>model.maxT,T=>{
    seek(model.atTorque(T));
    if(model.fullAt<1 && T===model.maxT) $('cpStatus').textContent='Al replà es mostra el primer angle possible. Varia θ per continuar girant.';
  });
  bind('tsAngle',0,()=>model.maxAngle,v=>seek(v/model.maxAngle));
  $('load').oninput=()=>seek(+$('load').value/1000);
  material.onchange=configure;
  const sliderD=$('size');
  $('tsSolid').onclick=()=>{if(+$('bore').value){$('bore').value=0;configure();}};
  $('tsTube').onclick=()=>{if(!+$('bore').value){$('bore').value=Math.round(+sliderD.value*.6);configure();}};
  function configure() {
    stop();cycle=null;p=0;
    $('bore').max=+sliderD.value-2;
    for(const key of ['length','size','bore']) sync(key+'Value',+$(key).value);
    model=build(material.value,+$('length').value,+sliderD.value,+$('bore').value);
    const {m,L,D,d,J,area,k,G,metal,yieldTau,limit,Ty,maxAngle}=model;
    $('tsSolid').setAttribute('aria-pressed',!d);
    $('tsTube').setAttribute('aria-pressed',!!d);
    $('tsWall').textContent=d?'Paret de '+fmt((D-d)/2,1)+' mm':'';
    $('selectedMaterial').textContent=m.name+' · L = '+L+' mm · Ø '+D+(d?' / '+d:'')+' mm';
    $('materialReference').innerHTML=`<dt>Mòdul G estimat</dt><dd>${fmt(G/1000,2)} GPa</dd>
      <dt>${metal?'τ límit estimada':'Model'}</dt><dd>${metal?fmt(yieldTau,2)+' MPa':'Lineal'}</dd>`;
    $('tsArea').textContent=fmt(area,2)+' mm²';
    $('tsJ').textContent=fmt(J,2)+' mm⁴';
    $('tsK').textContent=fmt(k,3)+' N·m/rad';
    $('tsWarn').hidden=L/D>=5;
    $('tsWarn').textContent='Eix curt. Els efectes de les mordasses poden ser importants i el model uniforme els omet.';
    $('cpLimit').hidden=!model.cycleLimit;$('cpLimit').textContent=model.cycleLimit;
    $('cpThreshold').textContent=limit<=1?(limit===1?'Fi':'A')+' · La superfície arriba al límit amb T = '+fmt(Ty,4)+' N·m i θ = '+fmt(limit*maxAngle,4)+'°.':
      metal?'El límit queda fora del recorregut.':'El topall del PVC limita el recorregut. Fi no indica ruptura ni límit elàstic.';
    $('tsHole').setAttribute('r',82*d/D);
    comparison.draw();render();
  }
  function section() {
    const {R,ri,shear,maxStrain,limit,G,metal,yieldTau}=model;
    const t=+$('tsRadius').value/100,r=t*R;
    const peak=cycle?.start??p;
    const core=peak>limit?Math.max(ri/R,limit/peak):1;
    const scale=metal?yieldTau:G*maxStrain;
    const y=u=>104-86*shear(p,u*R,cycle)/scale;
    const hole=r+1e-10<ri;
    $('tsPlastic').setAttribute('r',41*(1+core));
    $('tsPlastic').setAttribute('stroke-width',82*(1-core));
    $('tsRay').setAttribute('d','M0 0H'+82*t);
    $('tsProbe').setAttribute('cx',82*t);
    const profile=[ri/R,core,1];
    $('tsProfile').setAttribute('d',profile.map((u,i)=>(i?'L':'M')+(32+250*u)+' '+y(u)).join(' '));
    $('tsCursor').setAttribute('d','M'+(32+250*t)+' 12V136');
    $('tsDot').setAttribute('visibility',hole?'hidden':'visible');
    $('tsDot').setAttribute('cx',32+250*t);$('tsDot').setAttribute('cy',y(t));
    for(const btn of document.querySelectorAll('[data-radius]')) btn.setAttribute('aria-pressed',btn.dataset.radius===$('tsRadius').value);
    $('tsX').textContent=$('tsRadius').value+' % de R';
    $('tsR').textContent=fmt(r,2)+' mm';
    $('tsTau').textContent=hole?'—':fmt(shear(p,r,cycle),3)+' MPa';
    $('tsGamma').textContent=hole?'—':fmt(maxStrain*p*t*100,5)+' %';
    $('tsRegion').textContent=hole?'Dins del forat no hi ha material.':peak>limit && t>=core?'Aquesta zona ha plastificat.':
      peak===limit && t===1?'Límit elàstic a la superfície.':t===0?'Al centre la tensió és nul·la.':'Zona elàstica.';
    $('tsGuide').textContent='El punt groc indica on mesures. La corba mostra τ al llarg del radi. '+
      (core<1?'L’anell taronja identifica el material que ha plastificat. ':'')+
      (cycle?.residual?'Sota el zero, la tensió actua en sentit contrari.':'La línia discontínua marca '+(metal?'el límit de cisallament.':'el topall del model.'));
  }
  function cycleMoving() {return cycle?.phase==='unloading'||cycle?.phase==='reloading';}
  function render() {
    const data=get(),{r}=data;
    $('load').value=Math.round(p*1000);
    $('load').setAttribute('aria-valuetext',fmt(p*100,3)+' %');
    sync('loadValue',p*100,5);sync('tsTorque',r.T,6);sync('tsAngle',r.angle,6);
    $('metric1').textContent=fmt(r.T,4)+' N·m';
    $('metric2').textContent=fmt(r.angle,5)+'°';
    $('tsStress').textContent=fmt(r.stress,3)+' MPa';
    $('tsStrain').textContent=fmt(100*r.strain,5)+' %';
    $('metric4').textContent=r.phase;
    $('tsWork').textContent='θ = '+fmt(r.angle,5)+'° × π/180 ≈ '+fmt(r.angle*Math.PI/180,6)+' rad. '+
      'A la superfície, γ = '+fmt(model.R,1)+' × '+fmt(r.angle*Math.PI/180,6)+' / '+model.L+' ≈ '+fmt(r.strain*100,5)+' %.';
    $('description').textContent=cycle?
      (cycle.phase==='unloaded'?(cycle.residual?'Sense parell aplicat, l’eix conserva un gir. A la secció, observa com es compensen tensions de signe contrari.':'L’eix recupera la posició inicial en retirar el parell.'):
        'En el diagrama lineal T – θ la recta violeta té la rigidesa inicial si expresses el gir en radians.'):
      !p?'El motor gira la mordassa dreta i l’esquerra queda fixa. Prediu quina part de la secció notarà més el gir.':
      p>=model.fullAt?'Tota la paret del tub ha plastificat. El parell es manté mentre l’angle augmenta. Per explorar el replà, varia θ o el progrés.':
      p>model.limit?'La plastificació comença a fora i avança cap a dins. La superfície ja no augmenta de tensió mentre el nucli encara pot resistir més parell.':
      p===model.limit?'La primera capa que arriba al límit elàstic és la més allunyada de l’eix.':'El gir s’acumula al llarg de la barra. A cada secció, la deformació augmenta proporcionalment amb el radi.';
    $('cpRecovery').hidden=!cycle;
    if(cycle) {
      const {start,residual,peak}=cycle;
      $('cpTotal').textContent=fmt(start*model.maxAngle,5)+'°';
      $('cpPermanent').textContent=fmt(residual*model.maxAngle,5)+'°';
      $('cpElastic').textContent=fmt((start-residual)*model.maxAngle,5)+'°';
      $('cpRest').style.width=100*residual/start+'%';
      $('cpNow').style.left=100*p/start+'%';
      $('cpCalculation').textContent='Gir recuperable = T inicial / k ≈ '+fmt(peak,4)+' / '+fmt(model.k,3)+' ≈ '+
        fmt(peak/model.k,6)+' rad. El punt taronja indica el gir actual.';
    } else $('cpPermanent').textContent=$('cpElastic').textContent='—';
    $('cpUnload').disabled=!!model.cycleLimit || !p || cycleMoving() || cycle?.phase==='unloaded';
    $('play').textContent=playing?'Ⅱ Pausa':cycleMoving()?'▶ Reprèn':cycle?.phase==='unloaded'?'▶ Recarrega':p===1?'▶ Repeteix':p?'▶ Continua':'▶ Inicia';
    const status=cycle?.phase==='unloaded'?'Parell zero. Prem «Recarrega» per tornar al punt de partida.':
      playing?'Assaig en curs.':cycleMoving()?'Cicle en pausa.':!p?'Escriu T o θ i prem Retorn. El 100 % del gir és '+fmt(model.maxAngle,4)+'°.':
      'Canviar el parell, l’angle o el punt retorna a la corba de càrrega.';
    if($('cpStatus').textContent!==status) $('cpStatus').textContent=status;
    section();comparison.update(data);updateMachine();
  }
  function stop() {cancelAnimationFrame(frame);playing=false;last=null;}
  function pause() {if(playing){stop();render();}}
  function seek(q) {
    if(!Number.isFinite(q)) return;
    stop();cycle=null;p=Math.max(0,Math.min(1,q));render();
  }
  function tick(now) {
    if(!playing) return;
    const dt=(last===null?0:Math.min(100,now-last))*Number($('cpSpeed').value);
    last=now;
    if(cycleMoving()) {
      const down=cycle.phase==='unloading';
      cycle.fraction=Math.max(0,Math.min(1,cycle.fraction+(down?-1:1)*dt/2400));
      const {start,residual,fraction}=cycle;
      p=fraction===1?start:residual+(start-residual)*fraction;
      if(fraction===(down?0:1)) {
        cycle.phase=down?'unloaded':'reloaded';stop();
      }
    } else {
      p=Math.min(1,p+dt/18000);
      if(p===1) stop();
    }
    render();
    if(playing) frame=requestAnimationFrame(tick);
  }
  function run() {playing=true;last=null;render();frame=requestAnimationFrame(tick);}
  function unload() {
    const c=model.startCycle(p);
    if(!c || cycleMoving() || cycle?.phase==='unloaded') return;
    stop();cycle=c;run();
  }
  $('cpUnload').onclick=unload;
  $('play').onclick=()=>{
    if(playing) return pause();
    if(cycle?.phase==='unloaded') cycle.phase='reloading';
    else if(!cycleMoving()) {cycle=null;if(p===1) p=0;}
    run();
  };
  $('reset').onclick=()=>seek(0);
  configure();syncLayers();
  const waiting=setTimeout(()=>$('cpWaiting').textContent='La vista 3D triga a carregar. Pots continuar amb les lectures.',8000);
  import('./torsio3d.js?v=lateral-1').then(({createTorsionMachine})=>{
    machine=createTorsionMachine($('scene3d'));
    machine.view(view);updateMachine();$('cpWaiting').hidden=true;
  }).catch(()=>{
    machine=null;
    $('scene3d').querySelector('canvas')?.remove();
    document.querySelectorAll('[data-view],[data-layer]').forEach(btn=>btn.disabled=true);
    $('cpWaiting').textContent='La vista 3D no està disponible. La gràfica i el tall transversal continuen actius.';
  }).finally(()=>clearTimeout(waiting));
  function matches(target,phase='loading') {
    const q=model.target(target);
    if(phase==null || phase==='loading') return !cycle && Math.abs(p-q)<1e-8;
    return cycle?.phase===phase && Math.abs(cycle.start-q)<1e-8;
  }
  return {comparison,matches,cycleMoving,prepareView,selectPoint:t=>seek(model.target(t)),snapshot:get,
    prepareShaft(id,L,D,d) {
      material.value=id;
      $('length').value=L;$('size').value=D;$('bore').max=D-2;$('bore').value=d;
      $('tsRadius').value=100;configure();
    },
    prepareCycle(target,reload) {
      if(matches(target,reload?'unloaded':'loading')) {pause();return;}
      seek(model.target(target));if(reload) unload();
    }
  };
}
