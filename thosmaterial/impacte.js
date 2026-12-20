'use strict';

function initImpact() {
  const $=id=>document.getElementById(id);
  const formats=new Map();
  function fmt(v,n=2) {
    if(!formats.has(n)) formats.set(n,new Intl.NumberFormat('ca-ES',{minimumFractionDigits:n,maximumFractionDigits:n}));
    return formats.get(n).format(v);
  }
  let model,p=0,playing=false,frame=0,last=null,machine=null,view='general';
  const layers={arc:true,levels:true,arrow:true};
  const get=()=>({model,r:model.reading(p),playing});
  const buildTask=task=>impactModel(task[0],task[4]);
  const parts=[['potential','Potencial','#60caf0'],['kinetic','Cinètica','#76dfbe'],['stored','Retorn elàstic','#c2a3ff'],
    ['energy','Absorbida','#ffb963'],['losses','Pèrdues','#a4b8c5']];
  document.title='THOSMATERIAL · Impacte';
  document.body.classList.add('compression-lab','impact-lab');
  function select(id,title,list) {
    return `<label for="${id}">${title}</label><select id="${id}">${list.map(([v,label])=>`<option value="${v}">${label}</option>`).join('')}</select>`;
  }
  function field(key,label,unit,min,max,step) {
    return `<div class="cp-field"><label for="${key}Value">${label}</label>
      <span><input id="${key}Value" inputmode="decimal" autocomplete="off" aria-label="${label} (${unit})">${unit}</span></div>
      <input id="${key}" type="range" min="${min}" max="${max}" step="${step}" aria-label="${label}">`;
  }
  document.querySelector('main > aside').innerHTML=`
    <h2 class="cp-title">01 · Proveta</h2>
    ${select('ipMode','Muntatge',[['sample','Charpy · entalla en V'],['empty','En buit'],['control','Control · resposta fixa']])}
    <div id="ipSample">${select('material','Mostra',Object.entries(impactSamples).map(([id,m])=>[id,m.name]))}</div>
    <div id="ipGeometry">
      <div class="ip-pair">
        ${select('ipTemp','Temperatura',impactTemperatures.map(t=>[t,t+' °C']))}
        ${select('ipWidth','Gruix b',[5,7.5,10].map(v=>[v,fmt(v,v===7.5?1:0)+' mm']))}
      </div>
      ${field('ipNotch','Entalla a','mm',1,4,.5)}
      <p class="cp-foot" id="ipArea"></p>
    </div>
    <p id="ipCase" class="cp-foot"></p>
    <h2 class="cp-title">02 · Pèndol</h2>
    <div id="ipSettings">
      ${field('ipMass','Massa m','kg',5,30,1)}
      ${field('ipLength','Radi L','m',.5,1.5,.05)}
      ${field('ipAlpha','Angle inicial α','°',30,150,1)}
      ${select('ipLoss','Pèrdues del banc',[0,2,5,10].map(v=>[v,v+' % de l’energia inicial']))}
    </div>
    <p id="ipStart" class="cp-foot"></p>
    <h2 class="cp-title">03 · Assaig</h2>
    ${field('load','Progrés','%',0,100,.1)}
    <div class="cp-speed"><label for="cpSpeed">Velocitat</label>
      <select id="cpSpeed"><option value=".1">×0,1</option><option value=".25">×0,25</option><option value=".5">×0,5</option><option value="1" selected>×1</option><option value="2">×2</option><option value="4">×4</option></select></div>
    <div class="actions"><button id="play">▶ Inicia</button><button id="ipNext">Pas següent</button><button id="reset">↺ Reinicia</button></div>
    <p id="cpStatus" role="status"></p>`;
  $('sceneTitle').innerHTML='Pèndol de Charpy <span class="cp-3d-tag">3D</span>';
  $('selectedMaterial').insertAdjacentHTML('afterend',`
    <div class="cp-views" role="group" aria-label="Vista de la màquina">
      <button data-view="general">General</button><button data-view="front">Frontal</button>
      <button data-view="side">Lateral</button><button data-view="detail" aria-label="Detall del cop" title="Detall del cop">Detall<span class="view-extra"> del cop</span></button>
    </div>`);
  $('scene3d').innerHTML='<span id="cpWaiting">Carregant la vista 3D…</span>';
  $('scene3d').insertAdjacentHTML('afterend',`
    <div class="cp-layers" role="group" aria-label="Referències del pèndol">
      <button data-layer="arc">Trajectòria</button><button data-layer="levels">Alçades</button><button data-layer="arrow">Velocitat</button>
    </div><p class="cp-foot">Arrossega per girar · Roda per apropar<br>Proveta ampliada i contacte alentit. Els angles es mesuren des de la vertical.</p>`);
  document.querySelector('.metrics').innerHTML=[
    ['ipInitial','Energia inicial'],['ipAvailable','Disponible al cop'],['metric1','Energia absorbida'],['metric2','Angle actual θ']
  ].map(([id,name])=>`<div class="metric"><small>${name}</small><strong id="${id}"></strong></div>`).join('');
  $('description').parentElement.outerHTML=`
    <section class="panel" id="ipLedger">
      <div class="cp-heading"><h2>On va l’energia?</h2><strong id="ipBalance"></strong></div>
      <div id="ipBar" aria-hidden="true">${parts.map(([,label,color])=>`<i style="background:${color}" title="${label}"></i>`).join('')}</div>
      <div id="ipValues">${parts.map(([key,label,color])=>`<div style="--ink:${color}"><span>${label}</span><strong id="ip-${key}"></strong></div>`).join('')}</div>
      <p class="cp-foot" id="ipBalanceNote"></p>
    </section>
    <section class="panel" id="ipSpecimen">
      <div class="cp-heading"><h2>La secció que ha de cedir</h2><strong id="ipSection"></strong></div>
      <div class="ip-split">
        <svg viewBox="0 0 400 150" role="img" aria-label="Vista superior de la proveta i tall per l’entalla en V">
          <g fill="#bcdbe6" font-size="12" text-anchor="middle">
            <text x="136" y="13">Entalla en V</text><text x="136" y="137" fill="#ffbf68">Cop</text>
            <text x="333" y="18">Secció neta</text><text x="136" y="29">↓</text>
            <text x="136" y="103" fill="#ffbf68" font-size="23">↑</text>
            <text x="136" y="117">55 mm</text><text x="333" y="136" id="ipB"></text>
          </g>
          <path id="ipShape" fill="#447b91" stroke="#9bdce9" stroke-width="1.7"/>
          <path d="M37 33v-13h16v13 M219 33v-13h16v13" stroke="#a9c5d3" fill="#718d9c"/>
          <path d="M11 97v13m0 -6H261m0 -7v13" stroke="#8bb4c9" fill="none"/>
          <rect id="ipFull" y="33" height="80" fill="none" stroke="#accade" stroke-dasharray="4 3"/>
          <rect id="ipNet" fill="#1e817d" stroke="#73dfcc"/>
          <text id="ipLigament" x="333" text-anchor="middle" fill="white" font-size="11"/>
        </svg>
        <div><p id="ipNotchText"></p><p id="ipSpecific"></p>
          <p class="cp-foot">El pèndol colpeja la cara oposada a l’entalla. Les dues encluses sostenen la proveta a 40 mm de distància. Dibuix esquemàtic.</p></div>
      </div>
    </section>
    <section class="panel"><h2 id="metric4"></h2><p id="description"></p><div id="cpThreshold"></div>
      <details id="ipMath"><summary>D’on surten les lectures?</summary>
        <p id="ipCalculation"></p>
        <p>Mesurem l’alçada des del punt més baix. h = L(1 − cos θ). Amb m en kg, L en m i g = 9,81 m/s², l’energia potencial és mgh i la cinètica és mv²/2. El signe de l’angle indica a quin costat de la vertical es troba el martell.</p>
        <p>En buit, la diferència d’energia entre els extrems indica les pèrdues del banc. El model les reparteix durant la baixada. Amb proveta, resta-les de la diferència entre les energies inicial i final per calcular l’energia absorbida.</p>
        <p>Per a cada temperatura, les mostres tenen valors ficticis referits a 80 mm². El simulador els multiplica per la secció neta dividida per 80. És una simplificació per estudiar proporcions. La geometria de l’entalla, la velocitat i la temperatura poden afectar de manera més complexa els materials reals.</p>
        <p>Si falta energia per trencar la proveta, suposem un rebot que retorna el 25 % de l’energia disponible. Aquesta proporció és didàctica. L’índex en J/cm² només es calcula amb ruptura i no equival a la tenacitat a fractura. El muntatge no certifica materials.</p>
      </details></section>`;
  const comparison=initImpactChart({get,render,pause,seek,buildTask,fmt});
  const keys={mode:'ipMode',mass:'ipMass',length:'ipLength',alpha:'ipAlpha',temp:'ipTemp',notch:'ipNotch',width:'ipWidth',loss:'ipLoss'};
  function prepareView(name) {
    view=name;
    machine?.view(view);
    for(const btn of document.querySelectorAll('[data-view]')) btn.setAttribute('aria-pressed',btn.dataset.view===view);
  }
  for(const btn of document.querySelectorAll('[data-view]')) btn.onclick=()=>prepareView(btn.dataset.view);
  for(const btn of document.querySelectorAll('[data-layer]')) btn.onclick=()=>{
    layers[btn.dataset.layer]=!layers[btn.dataset.layer];render();
  };
  function sync(id) {
    const field=$(id+'Value'),slider=$(id);
    field.defaultValue=String(+slider.value).replace('.',',');
    if(document.activeElement!==field) field.value=field.defaultValue;
    slider.setAttribute('aria-valuetext',field.defaultValue+' '+field.parentElement.textContent.trim());
  }
  for(const id of ['ipMass','ipLength','ipAlpha','ipNotch','load']) {
    const input=$(id+'Value'),slider=$(id);
    input.onfocus=()=>{pause();input.select();};
    input.onkeydown=e=>{
      if(e.key==='Escape') input.value=input.defaultValue;
      if(e.key==='Escape'||e.key==='Enter') input.blur();
    };
    input.onchange=()=>{
      const raw=input.value.trim().replace(',','.'),v=+raw,steps=(v-Number(slider.min))/Number(slider.step);
      if(!/^\d+(\.\d+)?$/.test(raw) || v<+slider.min || v>+slider.max || Math.abs(steps-Math.round(steps))>1e-7) {
        $('cpStatus').textContent='Valors de '+slider.min.replace('.',',')+' a '+slider.max.replace('.',',')+' en passos de '+slider.step.replace('.',',')+'.';
        input.value=input.defaultValue;return;
      }
      slider.value=v;slider.oninput();
    };
    input.onblur=()=>input.value=input.defaultValue;
    slider.oninput=()=>id==='load'?seek(+slider.value/100):configure();
  }
  for(const id of ['ipMode','material','ipTemp','ipWidth','ipLoss']) $(id).onchange=configure;
  function prepareTask(task) {
    const cfg={...impactDefaults,...task[4]};
    for(const [key,id] of Object.entries(keys)) $(id).value=cfg[key];
    $('material').value=task[0];configure();
  }
  function configure() {
    stop();p=0;
    const cfg=Object.fromEntries(Object.entries(keys).map(([key,id])=>[key,key==='mode'?$(id).value:+$(id).value]));
    model=impactModel($('material').value,cfg);
    const m=model,c=m.cfg;
    for(const id of ['ipMass','ipLength','ipAlpha','ipNotch']) sync(id);
    $('ipSample').hidden=m.empty;
    $('ipSpecimen').hidden=$('ipGeometry').hidden=m.control || m.empty;
    $('ipSettings').hidden=m.control;
    $('ipCase').textContent=m.empty?'Sense proveta. Mesura les pèrdues de la màquina.':m.control?
      'Cas de control de l’antic simulador. La resposta és idèntica amb tots els materials.':'Mostres simulades. La temperatura i la secció influeixen en el resultat.';
    $('ipArea').textContent='Secció neta · '+fmt(m.area,2)+' mm²';
    $('ipStart').textContent=(m.control?'α = 65° · L = 1 m · m ≈ '+fmt(c.mass)+' kg. ':'')+'Alçada inicial · '+fmt(m.h0,3)+' m';
    $('selectedMaterial').textContent=m.name+(m.empty||m.control?'':' · '+c.temp+' °C')+' · α = '+c.alpha+'°';
    $('ipInitial').textContent=fmt(m.initial)+' J';
    $('ipAvailable').textContent=fmt(m.available)+' J';
    $('ipSection').textContent=fmt(m.area,2)+' mm²';
    const a=4.55*c.notch,b=8*c.width;
    $('ipShape').setAttribute('d',`M11 33H${136-a*.42}L136 ${33+a}L${136+a*.42} 33H261V78H11Z`);
    for(const id of ['ipFull','ipNet']) {
      $(id).setAttribute('x',333-b/2);$(id).setAttribute('width',b);
    }
    $('ipNet').setAttribute('y',33+c.notch*8);$('ipNet').setAttribute('height',80-c.notch*8);
    $('ipB').textContent='b = '+fmt(c.width,1)+' mm';
    $('ipLigament').setAttribute('y',77+c.notch*4);
    $('ipLigament').textContent=fmt(10-c.notch,1);
    $('ipNotchText').textContent='S = b × (10 − a) = '+fmt(c.width,1)+' × (10 − '+fmt(c.notch,1)+') = '+fmt(m.area)+' mm². Queden '+fmt(10-c.notch,1)+' mm des del fons de l’entalla fins a la cara del cop.';
    comparison.draw();render();
  }
  function render() {
    const data=get(),{model:m,r}=data;
    $('load').value=p*100;sync('load');
    $('metric1').textContent=fmt(r.energy)+' J';
    $('metric2').textContent=fmt(r.angle)+'°';
    $('metric4').textContent=r.phase;
    let sum=0;
    parts.forEach(([key],i)=>{
      const v=r[key];sum+=v;
      $('ip-'+key).textContent=fmt(v)+' J';
      $('ipBar').children[i].style.width=100*v/m.initial+'%';
    });
    $('ipBalance').textContent='Total · '+fmt(sum)+' J';
    $('ipBalanceNote').textContent=r.stored>.001?'Durant el rebot, la proveta emmagatzema temporalment energia i en retorna una part al pèndol.':
      'L’energia inicial es reparteix entre les cinc parts. Els petits desajustos de la suma provenen de l’arrodoniment.';
    $('ipSpecific').textContent=r.index!=null?'Energia per secció neta = '+fmt(r.energy)+' J / '+fmt(m.area/100,3)+' cm² = '+fmt(r.index)+' J/cm².':
      p<.52?'Després del cop, comprova si s’ha trencat abans de dividir l’energia per la secció.':'Sense ruptura no podem donar una energia de trencament per unitat de secció.';
    $('description').textContent=m.control?'Aquest cas assigna la mateixa resposta a totes les mostres. Canvia a Charpy per estudiar diferències entre materials simulats.':
      m.empty?'No hi ha proveta. Si les pèrdues són nul·les, el pèndol ha de recuperar l’alçada inicial al costat contrari.':
      p===0?'El martell està aturat. Prediu si tindrà prou energia per trencar la proveta i fins on pujarà.':
      p<.48?'L’energia potencial disminueix i el martell guanya velocitat. La proveta encara no ha rebut el cop.':
      p===.48?'Just abans del contacte, tota l’energia disponible és cinètica. Observa la velocitat i el valor disponible.':
      p<.52?'El tram de contacte està alentit. El canvi d’energia entre B i C és una interpolació didàctica.':
      m.rebound?'La proveta no s’ha trencat. El martell torna cap al costat inicial. L’energia absorbida en aquest cop no indica quanta energia caldria per trencar-la.':
      m.remaining<1e-8?'La proveta s’ha trencat i el pèndol ha quedat sense energia per pujar.':
      'El martell ha superat la proveta. Com menys energia conserva, menys alçada pot recuperar a l’altre costat.';
    $('cpThreshold').textContent=p<.52?'Velocitat abans del cop · v = √(2E disponible / m). Compara els punts B i C.':
      m.empty?'Sense proveta · Pèrdues del banc = '+fmt(m.lost)+' J.':
      m.control?'Control · Energia fixada en 80 J independentment de la mostra.':
      'Energia disponible · '+fmt(m.available)+' J. Llindar simulat · '+fmt(m.demand)+' J. '+m.result+'.';
    $('ipCalculation').textContent='E inicial = '+fmt(m.cfg.mass,3)+' × 9,81 × '+fmt(m.h0,4)+' ≈ '+fmt(m.initial)+' J. '+
      (p===1?'E absorbida = E inicial − E final − pèrdues ≈ '+fmt(m.initial)+' − '+fmt(m.remaining)+' − '+fmt(m.lost)+' ≈ '+fmt(m.absorbed)+' J.':
      'Arriba a Fi per comparar les dues alçades de repòs.');
    for(const btn of document.querySelectorAll('[data-layer]')) btn.setAttribute('aria-pressed',layers[btn.dataset.layer]);
    $('play').textContent=playing?'Ⅱ Pausa':p===1?'▶ Repeteix':p?'▶ Continua':'▶ Inicia';
    const next=impactPoints.find(v=>v.p>p);
    $('ipNext').disabled=!next;
    $('ipNext').textContent=next?'Pas '+next.key+' →':'Finalitzat';
    const message=playing?'Assaig en curs.':!next?'Alçada final · '+fmt(m.h1,3)+' m. '+m.result+'.':
      'Pas següent · '+next.key+' · '+(m.empty && ['B','C'].includes(next.key)?'Pas central':next.label)+'.';
    if($('cpStatus').textContent!==message) $('cpStatus').textContent=message;
    comparison.update(data);machine?.update(data,layers);
  }
  function stop(){cancelAnimationFrame(frame);last=null;playing=false;}
  function pause(){if(playing){stop();render();}}
  function seek(q){if(Number.isFinite(q)){stop();p=impactClamp(q);render();}}
  function tick(now) {
    const dt=last===null?0:Math.min(100,now-last);
    last=now;
    // Ralentim el cop independentment de l'escala escollida a la gràfica.
    const before=p<.48,contact=p>=.48 && p<.52;
    const end=before?.48:contact?.52:1;
    p=Math.min(end,p+dt*Number($('cpSpeed').value)*(contact?.04/1800:.48/5100));
    if(p===1) stop();
    render();if(playing) frame=requestAnimationFrame(tick);
  }
  $('play').onclick=()=>{
    if(playing) return pause();
    if(p===1) p=0;
    playing=true;render();frame=requestAnimationFrame(tick);
  };
  $('reset').onclick=()=>seek(0);
  $('ipNext').onclick=()=>seek(impactPoints.find(v=>v.p>p)?.p);
  prepareView(view);prepareTask(['steel']);
  const waiting=setTimeout(()=>$('cpWaiting').textContent='La vista 3D triga a carregar. Pots continuar amb les lectures.',8000);
  import('./other-tests3d.js?v=lateral-1').then(({createImpactMachine})=>{
    machine=createImpactMachine($('scene3d'));machine.view(view);machine.update(get(),layers);$('cpWaiting').hidden=true;
  }).catch(()=>{
    machine=null;$('scene3d').querySelector('canvas')?.remove();
    document.querySelectorAll('[data-view],[data-layer]').forEach(b=>b.disabled=true);
    $('cpWaiting').textContent='La vista 3D no està disponible. La gràfica i el balanç d’energia continuen actius.';
  }).finally(()=>clearTimeout(waiting));
  function configured(task) {
    const m=buildTask(task);
    return model.id===m.id && Object.keys(keys).every(key=>model.cfg[key]===m.cfg[key]);
  }
  function issue(task) {
    if(!configured(task)) return 'Prem el botó del pas 1 per recuperar el muntatge i les condicions d’aquest pas.';
    if(p!==model.target(task[3])) return 'Prem «'+(task[3]===100?'Fi':task[3])+'» sota la gràfica abans de registrar.';
    return '';
  }
  function capture(kind) {
    const {r}=get(),m=model;
    const joules=v=>fmt(v)+' J';
    const state=[joules(r.energy),fmt(r.angle)+'°',r.phase];
    if(kind==='motion') return [fmt(r.h,4)+' m',fmt(r.speed,3)+' m/s',joules(r.potential),joules(r.kinetic),joules(r.energy)].join(' · ');
    if(kind==='section') return [fmt(m.area)+' mm²',joules(r.energy),r.index==null?'—':fmt(r.index)+' J/cm²',r.phase].join(' · ');
    if(kind==='balance') return [joules(m.initial),joules(r.losses),joules(r.kinetic+r.potential),joules(r.energy),r.phase].join(' · ');
    return (kind==='result'?[joules(m.available),...state]:state).join(' · ');
  }
  function config(task) {
    const m=buildTask(task),c=m.cfg;
    const point='Punt '+(task[3]===100?'Fi':task[3]);
    if(m.control) return m.name+' · '+point;
    return [m.name,m.empty?'':c.temp+' °C',m.empty?'':'b = '+fmt(c.width,1)+' mm, a = '+fmt(c.notch,1)+' mm',
      c.mass+' kg, '+fmt(c.length,2)+' m, '+c.alpha+'°','Pèrdues '+c.loss+' %',point].filter(Boolean).join(' · ');
  }
  return {comparison,prepareTask,prepareView,configured,issue,capture,config,cycleMoving:()=>false,selectPoint:t=>seek(model.target(t)),snapshot:get};
}
