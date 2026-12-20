'use strict';

function initHardness(models) {
  const $=id=>document.getElementById(id);
  const formats=new Map();
  function fmt(v,n=2) {
    if(!formats.has(n)) formats.set(n,new Intl.NumberFormat('ca-ES',{minimumFractionDigits:n,maximumFractionDigits:n}));
    return formats.get(n).format(v);
  }
  let model,p=0,pair=null,playing=false,frame=0,last=null,machine=null,view='general';
  const layers={cut:false,datum:true,force:true};
  const get=()=>({model,r:model.reading(p,pair),pair,playing});
  const buildTask=([id,,,,method='probe',D=5,load=10])=>hardnessModel(models,id,method,D,load);
  const showResult=(m,r)=>!r.result?'—':!r.result.valid?'Fora de rang':
    fmt(r.result.value,m.rock?0:1)+' '+m.scale;
  document.title='THOSMATERIAL · Duresa';
  document.body.classList.add('compression-lab','hardness-lab');
  document.querySelector('main > aside').innerHTML=`
    <h2 class="cp-title">01 · Mètode i mostra</h2>
    <label for="hdMethod">Assaig</label><select id="hdMethod">${Object.entries(hardnessMethods).map(([id,m])=>`<option value="${id}">${m.name}</option>`).join('')}</select>
    <label for="material">Material</label><select id="material"></select>
    <p id="hdTip"></p>
    <h2 class="cp-title">02 · Condicions</h2>
    <div id="hdBrinell"><label for="hdBall">Diàmetre D de la bola</label>
      <select id="hdBall"><option value="2.5">2,5 mm</option><option value="5" selected>5 mm</option><option value="10">10 mm</option></select>
      <label for="hdRatio">Relació K = F (kgf) / D²</label>
      <select id="hdRatio"><option>5</option><option selected>10</option><option>30</option></select>
    </div>
    <div id="hdVickers"><label for="hdLoad">Força nominal</label><select id="hdLoad">
      ${[5,10,20,30].map(v=>`<option value="${v}" ${v===10?'selected':''}>HV ${v} · ${fmt(v*9.80665,2)} N</option>`).join('')}
    </select></div>
    <dl id="materialReference"></dl>
    <h2 class="cp-title">03 · Assaig</h2>
    <div class="cp-field"><label for="loadValue">Progrés</label><span><input id="loadValue" inputmode="decimal" autocomplete="off">%</span></div>
    <input id="load" type="range" min="0" max="1000" step="1" value="0" aria-label="Progrés del cicle">
    <div class="cp-speed"><label for="cpSpeed">Velocitat</label><select id="cpSpeed">
      <option value=".25">×0,25</option><option value=".5">×0,5</option><option value="1" selected>×1</option>
      <option value="2">×2</option><option value="4">×4</option></select></div>
    <div class="actions"><button id="play">▶ Inicia</button><button id="hdNext">Pas següent</button><button id="reset">↺ Reinicia</button></div>
    <p id="cpStatus" role="status"></p><p class="cp-foot">El progrés representa les etapes del cicle. Els temps i les corbes són il·lustratius.</p>`;
  $('sceneTitle').innerHTML='Duròmetre <span class="cp-3d-tag">3D</span>';
  $('selectedMaterial').insertAdjacentHTML('afterend',`
    <div class="cp-views" role="group" aria-label="Vista del duròmetre">
      <button data-view="general">General</button><button data-view="front">Frontal</button>
      <button data-view="side">Lateral</button><button data-view="detail">Detall</button>
    </div>`);
  $('scene3d').innerHTML='<span id="cpWaiting">Carregant la vista 3D…</span>';
  $('scene3d').insertAdjacentHTML('afterend',`
    <div class="cp-layers" role="group" aria-label="Elements de l’assaig">
      <button data-layer="cut">Tall</button><button data-layer="datum">Superfície inicial</button><button data-layer="force">Força</button>
    </div><p class="cp-foot">Arrossega per girar · Roda per apropar<br>Penetració i empremta ampliades. Fletxa relativa a la força màxima.</p>`);
  document.querySelector('.metrics').innerHTML=[
    ['metric1','Força actual F'],['metric2','Penetració h'],['hdReading','Mesura final'],['hdIndex','Duresa simulada']
  ].map(([id,name])=>`<div class="metric"><small id="${id}Label">${name}</small><strong id="${id}"></strong></div>`).join('');
  $('description').parentElement.outerHTML=`
    <section class="panel" id="hdMeasure">
      <div class="cp-heading"><h2 id="hdTitle"></h2><span id="hdScale"></span></div>
      <p id="hdWait"></p>
      <div id="hdLens" hidden>
        <svg id="hdScope" viewBox="0 0 300 266" role="img" aria-label="Empremta ampliada amb guies de mesura">
          <defs><radialGradient id="hdLight"><stop stop-color="#335671"/><stop offset="1" stop-color="#102839"/></radialGradient>
            <pattern id="hdGrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#92bbcd" opacity=".16"/></pattern></defs>
          <rect width="300" height="266" rx="12" fill="url(#hdLight)"/><rect width="300" height="266" fill="url(#hdGrid)"/>
          <path d="M15 124H285 M150 8V240" stroke="#96b9c9" stroke-dasharray="4 4"/>
          <g id="hdPrint"></g>
          <path id="hdHorizontal" stroke="#ffbf61" stroke-width="1.7" fill="none"/>
          <path id="hdVertical" stroke="#68ecf6" stroke-width="1.7" fill="none"/>
          <path id="hdBar" stroke="white" stroke-width="2"/><text id="hdBarLabel" x="20" y="242" fill="white" font-size="12"></text>
        </svg>
        <div>
          <p id="hdHow"></p>
          ${[1,2].map(n=>`<label class="hd-axis" for="hdD${n}"><span>${n===1?'d₁ · Horitzontal':'d₂ · Vertical'}</span><strong id="hdD${n}Value"></strong></label>
          <input type="range" min="1" step="1" id="hdD${n}">`).join('')}
          <div class="hd-tools"><button id="hdAuto">Ajusta les guies</button><button id="hdClear">Torna a mesurar</button></div>
          <p id="hdFeedback" role="status"></p>
        </div>
      </div>
      <div id="hdRock" hidden>
        <div id="hdLevels"></div>
        <p id="hdRockNote"></p>
      </div>
      <p id="hdWork" hidden></p>
    </section>
    <section class="panel">
      <h2 id="metric4"></h2><p id="description"></p><div id="cpThreshold"></div>
      <details id="hdExplanation"><summary>Com s’interpreta l’assaig?</summary>
        <p id="formula"></p>
        <p>Les mostres parteixen de valors ficticis independents per a cada mètode. Les geometries de les empremtes i els recorreguts es generen a partir d’aquests valors. La corba de penetració, el retorn i els temps són esquemes docents.</p>
        <p>1 kgf equival a 9,80665 N. Els índexs de duresa de mètodes diferents no es poden restar ni convertir directament. El simulador no certifica materials ni reprodueix un procediment normalitzat complet.</p>
      </details>
    </section>`;
  const comparison=initHardnessChart({get,render,pause,seek,buildTask,fmt,showResult});
  function prepareView(name) {
    view=name==='cut'?'front':name;
    if(name==='cut') layers.cut=true;
    machine?.view(view);syncLayers();
  }
  function syncLayers() {
    for(const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed',b.dataset.view===view);
    for(const b of document.querySelectorAll('[data-layer]')) b.setAttribute('aria-pressed',layers[b.dataset.layer]);
    machine?.update(get(),layers);
  }
  for(const b of document.querySelectorAll('[data-view]')) b.onclick=()=>prepareView(b.dataset.view);
  for(const b of document.querySelectorAll('[data-layer]')) b.onclick=()=>{
    layers[b.dataset.layer]=!layers[b.dataset.layer];syncLayers();
  };
  function chooseMethod(id=$('material').value) {
    const ids=hardnessMethods[$('hdMethod').value].materials;
    $('material').replaceChildren(...ids.map(k=>new Option(hardnessSamples[k].name,k)));
    if(ids.includes(id)) $('material').value=id;
  }
  function configure() {
    stop();p=0;pair=null;
    const method=$('hdMethod').value;
    model=hardnessModel(models,$('material').value,method,+$('hdBall').value,+(method==='hv'?$('hdLoad'):$('hdRatio')).value);
    const m=model;
    $('selectedMaterial').textContent=m.sample.name+' · '+m.scale;
    $('hdTip').textContent=m.spec.tip+(m.probe?' · Acer, alumini, coure o PVC.':' · Per al PVC, tria «Penetració qualitativa».');
    $('hdBrinell').hidden=!m.hb;$('hdVickers').hidden=!m.hv;
    $('materialReference').innerHTML=`<dt>Força màxima</dt><dd>${fmt(m.Fmax,2)} N</dd>`+
      (m.rock?`<dt>Precàrrega</dt><dd>${fmt(m.F0,2)} N</dd>`:m.probe?'<dt>Recorregut</dt><dd>3 mm</dd>':`<dt>Força nominal</dt><dd>${fmt(m.kg,m.kg%1?2:0)} kgf</dd>`);
    $('hdReadingLabel').textContent=m.hb?'Diàmetre mitjà d':m.hv?'Diagonal mitjana d':m.rock?'Increment Δh':'Progrés';
    $('hdTitle').textContent=m.rock?'Dues lectures sota la mateixa precàrrega':m.probe?'Comparació qualitativa':'Microscopi · '+(m.hb?'diàmetres':'diagonals');
    $('hdScale').textContent=m.scale;
    $('hdRock').hidden=!m.rock;
    $('hdHow').textContent=(m.hb?'Ajusta les guies a les vores de l’empremta circular.':'Ajusta les guies als quatre vèrtexs del rombe.')+
      ' Pots moure els lliscadors amb les fletxes del teclat en passos de 0,001 mm.';
    $('formula').textContent=m.hb?'HBW = 2P / [πD(D − √(D² − d²))]. P és la força en kgf, D el diàmetre de la bola i d la mitjana de dos diàmetres perpendiculars en mm. Revisa si 0,24 ≤ d/D ≤ 0,60.':
      m.hv?'HV ≈ 0,1891 F / d². Utilitza la força màxima en newtons i la mitjana de les dues diagonals en mm. El número després d’HV indica la càrrega nominal en kgf.':
      m.rock?m.scale+' = '+m.base+' − Δh / 0,002. Mesura en mm la diferència entre la profunditat final i la inicial amb la precàrrega aplicada. Cada 2 µm addicionals redueixen un punt l’índex.':
      'Amb la mateixa punta i a igual penetració, compara la força necessària. Aquesta corba qualitativa no dona cap índex HBW, HV o Rockwell.';
    $('cpThreshold').textContent=m.probe?'Mateixa profunditat · Compara la força. Mateixa força · Compara la profunditat.':
      m.rock?'A · Fixa el zero. B · Aplica la força total. C · Mantén-la. Fi · Retira només la càrrega addicional.':
      'A · Càrrega parcial. B · Força màxima. C · Manteniment. Fi · Retira el penetrador i mesura l’empremta.';
    if(m.optical) setupScope();
    comparison.draw();render();
  }
  $('hdMethod').onchange=()=>{chooseMethod();configure();};
  for(const id of ['material','hdBall','hdRatio','hdLoad']) $(id).onchange=configure;
  let pixel=0;
  function setupScope() {
    const m=model,[a,b]=m.dimensions;
    pixel=166/Math.max(a,b);
    const w=a*pixel/2,h=b*pixel/2;
    $('hdPrint').innerHTML=m.hb?`<ellipse cx="150" cy="124" rx="${w}" ry="${h}" fill="#071d2b" stroke="#bfd3da" stroke-width="2"/>`:
      `<path d="M${150-w} 124 L150 ${124-h} ${150+w} 124 150 ${124+h}Z" fill="#0b2232" stroke="#c3dce8" stroke-width="2"/>
      <path d="M${150-w} 124 L150 ${124-h}V124Z M${150+w} 124 L150 ${124+h}V124Z" fill="#386073"/>`;
    const bar=[2,1,.5,.2,.1,.05,.02,.01].find(v=>v*pixel<=80)||.005;
    $('hdBar').setAttribute('d','M20 249h'+bar*pixel);
    $('hdBarLabel').textContent=String(bar).replace('.',',')+' mm';
    for(const n of [1,2]) {
      const field=$('hdD'+n);
      field.min=Math.round(110000/pixel);field.max=Math.round(220000/pixel);
      field.value=Math.round((n===1?135000:195000)/pixel);
    }
  }
  function aligned() {
    return !!pair && pair.every((v,i)=>Math.abs(v-model.dimensions[i])<1e-7);
  }
  function readScope() {
    pair=[+$('hdD1').value/1000,+$('hdD2').value/1000];
    render();
  }
  function measure() {
    if(!model.optical || p!==1) return;
    model.dimensions.forEach((v,i)=>$('hdD'+(i+1)).value=Math.round(v*1000));
    readScope();
  }
  $('hdAuto').onclick=measure;
  $('hdClear').onclick=()=>{pair=null;setupScope();render();};
  $('hdD1').oninput=$('hdD2').oninput=readScope;
  function scope(r) {
    const [a,b]=[+$('hdD1').value/1000,+$('hdD2').value/1000];
    $('hdD1Value').textContent=fmt(a,3)+' mm';$('hdD2Value').textContent=fmt(b,3)+' mm';
    for(const n of [1,2]) $('hdD'+n).setAttribute('aria-valuetext',$('hdD'+n+'Value').textContent);
    const w=a*pixel/2,h=b*pixel/2;
    $('hdHorizontal').setAttribute('d',`M${150-w} 25V224 M${150+w} 25V224 M${150-w} 124H${150+w}`);
    $('hdVertical').setAttribute('d',`M35 ${124-h}H265 M35 ${124+h}H265 M150 ${124-h}V${124+h}`);
    if(!pair) {
      $('hdFeedback').textContent='Ajusta les dues guies a mà o fes servir l’ajust automàtic.';
      return;
    }
    const hints=pair.map((v,i)=>Math.abs(v-model.dimensions[i])<1e-7?'':(v>model.dimensions[i]?'Redueix ':'Augmenta ')+(i?'d₂':'d₁')).filter(Boolean);
    $('hdFeedback').textContent=hints.length?hints.join(' · ')+'. Lectura provisional.':'Guies alineades amb l’empremta simulada.';
    const m=model,{d,value,valid}=r.result;
    $('hdWork').textContent='d = ('+fmt(a,3)+' + '+fmt(b,3)+') / 2 = '+fmt(d,4)+' mm. '+
      (m.hb?'d/D = '+fmt(d/m.D,3)+'. '+(valid?'HBW = 2 × '+fmt(m.kg,2)+' / [π × '+fmt(m.D,1)+' × ('+fmt(m.D,1)+' − √('+fmt(m.D,1)+'² − '+fmt(d,4)+'²))] ≈ '+fmt(value,1)+'.':
        'Fora del rang 0,24–0,60. Revisa les guies o '+(d/m.D>.6?'redueix':'augmenta')+' la relació K i repeteix l’assaig.'):
        'HV ≈ 0,1891 × '+fmt(m.Fmax,3)+' / '+fmt(d,4)+'² ≈ '+fmt(value,1)+'.');
  }
  function rockPanel(r) {
    const m=model;
    $('hdLevels').innerHTML=[['A · Zero',m.h0,.2],['B · Màxim',m.peak,.6],['Fi · Lectura',m.residual,1]].map(([label,v,at])=>
      `<div><span>${label}</span><div><i style="width:${r.p>=at?100*v/m.peak:0}%"></i></div><strong>${r.p>=at?fmt(v,3)+' mm':'—'}</strong></div>`).join('');
    $('hdRockNote').textContent='Compara A amb Fi. En tots dos punts la força és de '+fmt(m.F0,2)+' N. El màxim B inclou la penetració que es recupera.';
    if(r.result) $('hdWork').textContent='Δh = '+fmt(m.residual,3)+' − '+fmt(m.h0,3)+' = '+fmt(r.result.depth,3)+' mm. '+
      m.scale+' = '+m.base+' − '+fmt(r.result.depth,3)+' / 0,002 = '+r.result.value+'.';
  }
  function render() {
    const data=get(),{model:m,r}=data;
    $('load').value=Math.round(p*1000);
    $('load').setAttribute('aria-valuetext',fmt(p*100,1)+' %');
    $('loadValue').defaultValue=String(+(p*100).toFixed(2)).replace('.',',');
    if(document.activeElement!==$('loadValue')) $('loadValue').value=$('loadValue').defaultValue;
    $('metric1').textContent=fmt(r.F,2)+' N';
    $('metric2').textContent=fmt(r.h,5)+' mm';
    $('metric4').textContent=r.phase;
    $('hdReading').textContent=m.probe?fmt(100*p,1)+' %':r.result?fmt(r.result.d??r.result.depth,4)+' mm':'—';
    $('hdIndex').textContent=showResult(m,r);
    $('hdIndexLabel').textContent=r.result?.provisional?'Duresa provisional':'Duresa simulada';
    $('hdWait').hidden=!m.probe && !(m.optical && p<1);
    $('hdWait').textContent=m.probe?'Ajusta el progrés o selecciona B per arribar a 1,50 mm. Canvia de material amb una referència fixada per comparar les forces.':'Porta el cicle fins a Fi per observar l’empremta després de retirar la força.';
    $('hdLens').hidden=!m.optical || p!==1;
    $('hdWork').hidden=!r.result;
    if(m.optical && p===1) scope(r);
    if(m.rock) rockPanel(r);
    $('description').textContent=m.probe?'Compara la resposta de les mostres amb la mateixa punta. La mida del dibuix és orientativa.':
      p===0?'El penetrador tot just toca la mostra. Preveu què passarà quan augmenti la força.':
      m.rock && p<=.2?'La precàrrega assenta la punta. A marca el zero a partir del qual mesurarem el canvi de profunditat.':
      p<.6?'La força augmenta i el penetrador s’endinsa a la mostra. Observa com canvia la penetració.':
      p<=.72?'La força es manté al màxim. Part de la penetració es recuperarà quan es redueixi la càrrega.':
      p<1?'En descarregar, la mostra recupera part de la profunditat. Segueix la branca violeta.':
      m.rock?'El banc ha retirat la càrrega addicional. El penetrador continua en contacte sota la precàrrega.':'Ara es mesura l’empremta que queda a la superfície. La fórmula fa servir la força màxima del cicle.';
    $('play').textContent=playing?'Ⅱ Pausa':p===1?'▶ Repeteix':p?'▶ Continua':'▶ Inicia';
    const next=m.points.find(v=>v.p>p);
    $('hdNext').disabled=!next;
    $('hdNext').textContent=next?'Pas '+next.key+' →':'Finalitzat';
    const message=playing?'Assaig en curs.':p===1 && m.optical?'Mesura l’empremta al microscopi de sota la gràfica.':next?'Pas següent · '+next.label+'.':'Lectura final. Pots fixar-la com a referència.';
    if($('cpStatus').textContent!==message) $('cpStatus').textContent=message;
    comparison.update(data);machine?.update(data,layers);
  }
  function stop(){cancelAnimationFrame(frame);last=null;playing=false;}
  function pause(){if(playing){stop();render();}}
  function move(q) {
    if(p===1 && q<1 && model.optical){pair=null;setupScope();}
    p=Math.min(1,Math.max(0,q));
  }
  function seek(q){if(Number.isFinite(q)){stop();move(q);render();}}
  function tick(now) {
    const dt=last===null?0:Math.min(100,now-last);
    last=now;move(p+dt*Number($('cpSpeed').value)/13000);
    if(p===1) stop();
    render();if(playing) frame=requestAnimationFrame(tick);
  }
  $('play').onclick=()=>{
    if(playing) return pause();
    if(p===1) move(0);
    playing=true;render();frame=requestAnimationFrame(tick);
  };
  $('reset').onclick=()=>seek(0);
  $('hdNext').onclick=()=>seek(model.points.find(v=>v.p>p)?.p);
  $('load').oninput=()=>seek(+$('load').value/1000);
  const input=$('loadValue');
  input.onfocus=()=>{pause();input.select();};
  input.onkeydown=e=>{
    if(e.key==='Escape') input.value=input.defaultValue;
    if(e.key==='Escape'||e.key==='Enter') input.blur();
  };
  input.onchange=()=>{
    const raw=input.value.trim().replace(',','.');
    if(/^\d+(\.\d+)?$/.test(raw) && Number(raw)<=100) seek(Number(raw)/100);
    else $('cpStatus').textContent='Introdueix un progrés entre 0 i 100 %.';
  };
  input.onblur=()=>input.value=input.defaultValue;
  chooseMethod();configure();syncLayers();
  const waiting=setTimeout(()=>$('cpWaiting').textContent='La vista 3D triga a carregar. Pots continuar amb les lectures.',8000);
  import('./duresa3d.js?v=lateral-1').then(({createHardnessMachine})=>{
    machine=createHardnessMachine($('scene3d'));machine.view(view);syncLayers();$('cpWaiting').hidden=true;
  }).catch(()=>{
    machine=null;$('scene3d').querySelector('canvas')?.remove();
    document.querySelectorAll('[data-view],[data-layer]').forEach(btn=>btn.disabled=true);
    $('cpWaiting').textContent='La vista 3D no està disponible. La gràfica i les lectures continuen actives.';
  }).finally(()=>clearTimeout(waiting));
  function prepareTask([id,,,,method='probe',D=5,load=10]) {
    $('hdMethod').value=method;chooseMethod(id);
    $('hdBall').value=D;
    if(method==='hb') $('hdRatio').value=load;
    if(method==='hv') $('hdLoad').value=load;
    configure();
  }
  function configured(task) {
    const expected=buildTask(task);
    return model.id===expected.id && model.method===expected.method && model.scale===expected.scale;
  }
  function issue(task) {
    if(!configured(task))
      return 'Revisa la mostra i les condicions. Prem «Prepara la proveta» per recuperar la configuració.';
    const goal=model.target(task[3]);
    if(p!==goal) return typeof task[3]==='number'?'Ajusta el progrés al '+task[3]+' %.':'Prem «'+task[3]+'» sota la gràfica per situar el cicle.';
    if(model.optical && goal===1 && !aligned()) return 'Ajusta els dos eixos al microscopi. Pots prémer «Ajusta les guies» abans de registrar.';
    return '';
  }
  function capture(kind) {
    const {r}=get(),m=model;
    const cols=[$('metric1').textContent,$('metric2').textContent];
    if(kind==='optical') return [fmt(m.Fmax,2)+' N',...pair.map(d=>fmt(d,3)+' mm'),$('hdReading').textContent,showResult(m,r)].join(' · ');
    if(kind==='cycle') cols.push($('hdReading').textContent,showResult(m,r));
    return [...cols,r.phase].join(' · ');
  }
  return {comparison,prepareTask,prepareView,configured,issue,capture,cycleMoving:()=>false,snapshot:get,
    config(task) {
      const m=buildTask(task),point=typeof task[3]==='number'?task[3]+' %':'Punt '+task[3];
      return m.sample.name+' · '+m.scale+' · '+point;
    },
    selectPoint(t) {seek(model.target(t));measure();}
  };
}
