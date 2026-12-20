'use strict';

function initFlexion(models) {
  const $=id=>document.getElementById(id);
  const formats=new Map();
  function fmt(v,n=2) {
    if(!formats.has(n)) formats.set(n,new Intl.NumberFormat('ca-ES',{minimumFractionDigits:n,maximumFractionDigits:n}));
    return formats.get(n).format(v);
  }
  const build=(id,L,b,h)=>flexionModel(id,models[id],L,b,h);
  let model,p=0,cycle=null,playing=false,frame=0,last=null,machine=null;
  const get=()=>({model,r:model.reading(p,cycle),cycle,playing});
  const material=$('material');
  document.body.classList.add('compression-lab','flexion-lab');
  document.title='THOSMATERIAL · Flexió';
  function field(key,name,min,max,value,unit='mm') {
    return `<div class="cp-field"><label for="${key}Value">${name}</label>
      <span><input id="${key}Value" inputmode="decimal" autocomplete="off" aria-label="${name} (${unit})">${unit}</span></div>
      <input id="${key}" type="range" min="${min}" max="${key==='load'?1000:max}" step="1" value="${value}" aria-label="${name}">`;
  }
  document.querySelector('main > aside').innerHTML=`
    <h2 class="cp-title">01 · Material</h2><div id="cpMaterial"></div><dl id="materialReference"></dl>
    <h2 class="cp-title">02 · Biga rectangular</h2>
    <div id="cpDimensions">${field('length','Llum L',40,800,240)}${field('width','Amplada b',10,50,10)}${field('size','Alçada h',10,50,10)}</div>
    <div id="fxGeometry"><svg aria-label="Secció transversal" viewBox="0 0 90 84" width="82" height="76">
      <rect id="fxRect" fill="#32697a" stroke="#77e4ed" stroke-width="2"/>
      <path d="M5 42H85" stroke="#ffe2a5" stroke-dasharray="4 3"/>
      <text x="45" y="12">b</text><text x="83" y="36">h</text></svg>
      <div><button id="fxTurn">↻ Gira 90°</button><p class="cp-foot" id="fxRatio"></p></div></div>
    <p id="cpGeometry"></p><p id="fxWarning" hidden></p>
    <h2 class="cp-title">03 · Assaig</h2>
    ${field('load','Progrés',0,100,0,'%')}
    <div class="cp-field"><label for="fxForce">Força central F</label><span><input id="fxForce" inputmode="decimal" autocomplete="off">N</span></div>
    <div class="cp-field"><label for="fxDeflection">Fletxa δ</label><span><input id="fxDeflection" inputmode="decimal" autocomplete="off">mm</span></div>
    <div class="cp-speed"><label for="cpSpeed">Velocitat</label><select id="cpSpeed">
      <option value=".25">×0,25</option><option value=".5">×0,5</option><option value="1" selected>×1</option>
      <option value="2">×2</option><option value="4">×4</option></select></div>
    <div class="actions"><button id="play">▶ Inicia</button><button id="cpUnload">Descarrega</button><button id="reset">↺ Reinicia</button></div>
    <p id="cpStatus" role="status"></p><p id="cpLimit" class="note" hidden></p>`;
  material.setAttribute('aria-label','Material seleccionat');
  $('cpMaterial').append(material);
  $('sceneTitle').innerHTML='Flexió en tres punts <span class="cp-3d-tag">3D</span>';
  $('selectedMaterial').insertAdjacentHTML('afterend',`
    <div class="cp-views" role="group" aria-label="Vista de la màquina">
      <button data-view="general">General</button><button data-view="front">Frontal</button>
      <button data-view="side">Lateral</button><button data-view="detail">Detall</button>
    </div>`);
  $('scene3d').innerHTML='<span id="cpWaiting">Carregant la vista 3D…</span>';
  $('scene3d').insertAdjacentHTML('afterend',`
    <div class="cp-layers" role="group" aria-label="Elements de la biga">
      <button data-layer="fibres">Fibres</button><button data-layer="axis">Eix neutre</button>
      <button data-layer="outline">Inicial</button><button data-layer="forces">Forces</button>
    </div>
    <p class="cp-foot" id="fxFibres"><span>Superior · compressió</span> · <span>Inferior · tracció</span></p>
    <p class="cp-foot">Arrossega per girar · Roda per apropar<br>Fletxa i gruix ampliats. Forces relatives al màxim de cada assaig.</p>`);
  document.querySelector('.metrics').innerHTML=[
    ['metric1','Força central F'],['metric2','Fletxa central δ'],['fxReaction','Cada suport · F/2'],['fxMoment','Moment màxim']
  ].map(([id,name])=>`<div class="metric"><small>${name}</small><strong id="${id}"></strong></div>`).join('');
  $('description').parentElement.outerHTML=`
    <section class="panel" id="cpRecovery" hidden>
      <h2>Quina fletxa queda en retirar la força?</h2>
      <div class="cp-balance"><div>Abans de descarregar<strong id="cpTotal"></strong></div>
      <span>=</span><div>Permanent<strong id="cpPermanent"></strong></div>
      <span>+</span><div>Recuperable<strong id="cpElastic"></strong></div></div>
      <div id="cpBar" aria-hidden="true"><div id="cpRest"></div><i id="cpNow"></i></div>
      <p id="cpCalculation"></p>
    </section>
    <section class="panel" id="fxInspector">
      <div class="cp-heading"><h2>On es doblega més la biga?</h2>
        <div role="group" aria-label="Posició de la secció"><button data-x="0">Suport</button><button data-x="25">L/4</button><button data-x="50">Centre</button><button data-x="75">3L/4</button></div>
      </div>
      <div class="fx-section-grid">
        <div><label for="fxPosition">Distància al suport esquerre <strong id="fxX"></strong></label>
          <svg viewBox="0 0 420 110" role="img" aria-label="Diagrama del moment flector al llarg de la biga">
            <path d="M10 12H410 M210 12V94" stroke="#6b93a5" stroke-dasharray="4 4"/>
            <path id="fxTriangle" fill="#1e8193" stroke="#67dce9" stroke-width="2"/>
            <path id="fxCursor" stroke="#ffd484" stroke-width="2"/><circle id="fxSectionDot" r="5" fill="#ffd484"/>
            <g fill="#cfe6ed" font-size="12"><text x="8" y="107">0</text><text x="210" y="107" text-anchor="middle">L/2</text><text x="410" y="107" text-anchor="end">L</text></g>
          </svg>
          <input type="range" id="fxPosition" min="0" max="100" step="1" value="50">
        </div>
        <div><div class="fx-read"><span>Moment M(x)</span><strong id="fxLocalM"></strong></div>
          <div class="fx-read"><span>Fletxa δ(x)</span><strong id="fxLocalD"></strong></div>
          <div class="fx-read"><span>σ exterior nominal · |σ|</span><strong id="fxLocalS"></strong></div>
          <p class="cp-foot">La línia groga situa la secció. El triangle representa el moment flector, amb el màxim sota la càrrega. La biga corbada es veu a la màquina.</p>
        </div>
      </div>
    </section>
    <section class="panel"><h2 id="metric4"></h2><p id="description"></p>
      <p>Fibres exteriors al centre · σ nominal = <strong id="fxStress"></strong> · ε aparent = <strong id="fxStrain"></strong></p><div id="cpThreshold"></div>
      <details id="fxMath"><summary>Com es calculen les lectures?</summary>
        <p id="fxWork"></p>
        <p id="formula">L és la distància entre suports. I = bh³/12 i k = 48EI/L³. Al tram elàstic δ = F/k.
          A una distància a del suport més proper, M = Fa/2. Al centre M = FL/4. Amb F en N i L en mm, divideix per 1.000 per obtenir N·m.</p>
        <p>Al centre, σ = 3FL/(2bh²) i ε = 6hδ/L². Es mostren els valors absoluts de les fibres exteriors.
          Al tram elàstic lineal, σ = Eε amb ε en tant per u. El diagrama σ – ε utilitza valors nominals i aparents.</p>
        <p>Model ideal de biga esvelta, simplement recolzada, amb càrrega centrada i petites deformacions. No inclou el pes propi ni la deformació per tall.
          Després del límit elàstic, la corba, la forma i la recuperació són orientatives. El final del recorregut no indica ruptura.</p>
      </details></section>`;
  const comparison=initBendingChart({get,pause,seek,render,build,fmt});
  const layers={fibres:true,axis:true,outline:true,forces:true};
  let view='general';
  function prepareView(name) {
    view=name==='fibres'?'detail':name;
    if(name==='fibres') layers.fibres=layers.axis=true;
    if(name==='front') layers.outline=layers.forces=true;
    machine?.view(view);
    syncLayers();
  }
  function syncLayers() {
    for(const btn of document.querySelectorAll('[data-view]')) btn.setAttribute('aria-pressed',btn.dataset.view===view);
    for(const btn of document.querySelectorAll('[data-layer]')) btn.setAttribute('aria-pressed',layers[btn.dataset.layer]);
    $('fxFibres').hidden=!layers.fibres;
    updateMachine();
  }
  const position=()=>+$('fxPosition').value/100;
  function updateMachine() {machine?.update(get(),layers,position());}
  for(const btn of document.querySelectorAll('[data-view]')) btn.onclick=()=>prepareView(btn.dataset.view);
  for(const btn of document.querySelectorAll('[data-layer]')) btn.onclick=()=>{
    layers[btn.dataset.layer]=!layers[btn.dataset.layer];syncLayers();
  };
  for(const btn of document.querySelectorAll('[data-x]')) btn.onclick=()=>{
    $('fxPosition').value=btn.dataset.x;render();
  };
  $('fxPosition').oninput=render;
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
      const raw=input.value.trim().replace(',','.'),v=Number(raw),upper=max();
      if(!/^\d+(\.\d+)?$/.test(raw) || v<min || v>upper || (integer&&!Number.isInteger(v))) {
        $('cpStatus').textContent='Introdueix '+(integer?'un enter':'un valor')+' entre '+min+' i '+String(Math.floor(upper*1e6)/1e6).replace('.',',')+'.';
        input.value=input.defaultValue;
        return;
      }
      apply(v);
    };
    input.onblur=()=>{input.value=input.defaultValue;};
  }
  for(const key of ['length','width','size']) {
    const slider=$(key);
    slider.oninput=configure;
    bind(key+'Value',+slider.min,()=>+slider.max,v=>{slider.value=v;configure();},true);
  }
  bind('loadValue',0,()=>100,v=>seek(v/100));
  bind('fxForce',0,()=>model.maxF,v=>seek(model.atForce(v)));
  bind('fxDeflection',0,()=>model.maxD,v=>seek(v/model.maxD));
  $('load').oninput=()=>seek(+$('load').value/1000);
  material.onchange=configure;
  $('fxTurn').onclick=()=>{
    const b=$('width').value;
    $('width').value=$('size').value;$('size').value=b;configure();
  };
  function configure() {
    stop();cycle=null;p=0;
    for(const key of ['length','width','size']) sync(key+'Value',+$(key).value);
    model=build(material.value,+$('length').value,+$('width').value,+$('size').value);
    const {m,L,b,h,I,k,limit,Fy,dy}=model;
    $('selectedMaterial').textContent=m.name+' · L = '+L+' mm · '+b+' × '+h+' mm';
    $('materialReference').innerHTML=`<dt>Mòdul E</dt><dd>${fmt(m.E/1000,m.E%1000?1:0)} GPa</dd><dt>Límit orientatiu</dt><dd>${m.yield} MPa</dd>`;
    $('fxTurn').disabled=b===h;
    const z=54/Math.max(b,h);
    for(const [attr,v] of Object.entries({x:45-b*z/2,y:42-h*z/2,width:b*z,height:h*z})) $('fxRect').setAttribute(attr,v);
    $('fxRatio').textContent='L/h = '+fmt(L/h,1);
    $('cpGeometry').textContent='I = '+fmt(I,1)+' mm⁴ · k = '+fmt(k,2)+' N/mm';
    $('fxWarning').hidden=L/h>=10;
    $('fxWarning').textContent='Biga poc esvelta. La deformació per tall pot ser important. Interpreta les lectures amb precaució.';
    $('cpLimit').hidden=!model.cycleLimit;
    $('cpLimit').textContent=model.cycleLimit;
    $('cpThreshold').textContent=limit<=1?(limit===1?'Fi':'A')+' · Inici de plastificació de les fibres exteriors · F = '+fmt(Fy,2)+' N · δ = '+fmt(dy,5)+' mm':
      'El límit elàstic queda fora del recorregut. La fletxa màxima del simulador és '+fmt(model.maxD,4)+' mm i el límit calculat és '+fmt(dy,4)+' mm.';
    comparison.draw();
    render();
  }
  function cycleMoving() {return cycle?.phase==='unloading'||cycle?.phase==='reloading';}
  function render() {
    const data=get(),{r}=data;
    const t=position(),s=model.section(r,t);
    $('load').value=Math.round(p*1000);
    $('load').setAttribute('aria-valuetext',fmt(p*100,3)+' %');
    sync('loadValue',p*100,5);sync('fxForce',r.F,5);sync('fxDeflection',r.delta,6);
    $('metric1').textContent=fmt(r.F,2)+' N';
    $('metric2').textContent=fmt(r.delta,5)+' mm';
    $('fxReaction').textContent=fmt(r.R,2)+' N';
    $('fxMoment').textContent=fmt(r.M,3)+' N·m';
    $('metric4').textContent=r.phase;
    $('fxStress').textContent=fmt(r.stress,2)+' MPa';
    $('fxStrain').textContent=fmt(r.strain*100,5)+' %';
    $('fxPosition').setAttribute('aria-valuetext',fmt(s.x,2)+' mm');
    $('fxX').textContent=fmt(s.x,2)+' mm';
    $('fxLocalM').textContent=fmt(s.M,3)+' N·m';
    $('fxLocalD').textContent=fmt(s.delta,5)+' mm';
    $('fxLocalS').textContent=fmt(s.stress,2)+' MPa';
    for(const btn of document.querySelectorAll('[data-x]')) btn.setAttribute('aria-pressed',+btn.dataset.x===t*100);
    const depth=74*r.F/model.maxF,cx=10+400*t;
    $('fxTriangle').setAttribute('d',`M10 12 L210 ${12+depth} L410 12 Z`);
    $('fxCursor').setAttribute('d',`M${cx} 5V92`);
    $('fxSectionDot').setAttribute('cx',cx);
    $('fxSectionDot').setAttribute('cy',12+2*depth*Math.min(t,1-t));
    $('fxWork').textContent='Cada suport rep '+fmt(r.F,2)+' / 2 ≈ '+fmt(r.R,2)+' N. Al centre M = '+
      fmt(r.F,2)+' × '+model.L+' / 4.000 ≈ '+fmt(r.M,3)+' N·m. La rigidesa inicial és '+fmt(model.k,2)+' N/mm.';
    const after=(cycle?.start??p)>model.limit;
    $('description').textContent=cycle?
      (cycle.phase==='unloaded'?(cycle.residual?'Sense força, el centre queda per sota de la línia inicial. Hi ha fletxa permanent.':'En retirar la força, la biga recupera la forma inicial.'):
        'El traç violeta mostra el retorn idealitzat. El pendent al diagrama lineal F – δ és la rigidesa inicial k.'):
      !p?'El punxó pressiona el centre. Prediu quina cara s’escurçarà i quina s’allargarà.':
      after?'Les primeres fibres han superat el límit elàstic. El pendent disminueix. Les tensions nominals ja no descriuen la distribució real.':
      p===model.limit?'Les fibres exteriors de la secció central arriben al límit elàstic. El punt següent pot deixar una fletxa permanent.':
      'La cara superior s’escurça i la inferior s’allarga. A l’eix neutre la deformació longitudinal és nul·la. En aquest tram, si dobles la força també dobles la fletxa.';
    $('cpRecovery').hidden=!cycle;
    if(!cycle) $('cpPermanent').textContent=$('cpElastic').textContent='—';
    if(cycle) {
      const {start,residual,peak}=cycle;
      $('cpTotal').textContent=fmt(start*model.maxD,5)+' mm';
      $('cpPermanent').textContent=fmt(residual*model.maxD,5)+' mm';
      $('cpElastic').textContent=fmt(peak/model.k,5)+' mm';
      $('cpRest').style.width=100*residual/start+'%';
      $('cpNow').style.left=100*p/start+'%';
      $('cpCalculation').textContent='Part recuperable = F inicial / k ≈ '+fmt(peak,2)+' / '+fmt(model.k,2)+' ≈ '+
        fmt(peak/model.k,5)+' mm. El punt taronja indica la fletxa actual. La línia violeta marca el descens inicial del punxó.';
    }
    $('cpUnload').disabled=!!model.cycleLimit || !p || cycleMoving() || cycle?.phase==='unloaded';
    $('play').textContent=playing?'Ⅱ Pausa':cycleMoving()?'▶ Reprèn':cycle?.phase==='unloaded'?'▶ Recarrega':p===1?'▶ Repeteix':p?'▶ Continua':'▶ Inicia';
    const status=cycle?.phase==='unloaded'?'Força zero. Prem «Recarrega» per tornar al punt de partida.':
      playing?'Assaig en curs.':cycleMoving()?'Cicle en pausa.':!p?'Escriu F o δ i prem Retorn. El progrés és la fracció de fletxa imposada.':
      'Canviar la força, la fletxa o el punt retorna a la corba de càrrega.';
    if($('cpStatus').textContent!==status) $('cpStatus').textContent=status;
    comparison.update(data);updateMachine();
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
  import('./flexio3d.js?v=lateral-1').then(({createBendingMachine})=>{
    machine=createBendingMachine($('scene3d'));
    machine.view(view);updateMachine();$('cpWaiting').hidden=true;
  }).catch(()=>{
    machine=null;
    $('scene3d').querySelector('canvas')?.remove();
    document.querySelectorAll('[data-view],[data-layer]').forEach(btn=>btn.disabled=true);
    $('cpWaiting').textContent='La vista 3D no està disponible. La gràfica i el diagrama de moments continuen actius.';
  }).finally(()=>clearTimeout(waiting));
  function matches(target,phase='loading') {
    const q=model.target(target);
    if(phase==null || phase==='loading') return !cycle && Math.abs(p-q)<1e-8;
    return cycle?.phase===phase && Math.abs(cycle.start-q)<1e-8;
  }
  return {comparison,matches,cycleMoving,prepareView,selectPoint:t=>seek(model.target(t)),snapshot:get,
    prepareBeam(id,L,b,h) {
      material.value=id;
      $('length').value=L;$('width').value=b;$('size').value=h;
      $('fxPosition').value=50;
      configure();
    },
    prepareCycle(target,reload) {
      if(matches(target,reload?'unloaded':'loading')) {pause();return;}
      seek(model.target(target));if(reload) unload();
    }
  };
}
