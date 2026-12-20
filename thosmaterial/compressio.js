'use strict';

// Compressió positiva. p és la fracció del recorregut d'escurçament,
// independent del temps de reproducció i de l'ampliació de la gràfica.
function compressionModel(material,m,L,d) {
  const area=Math.PI*d**2/4, I=Math.PI*d**4/64, maxStrain=.012;
  const criticalForce=Math.PI**2*m.E*I/L**2/1000;
  const criticalStress=1000*criticalForce/area;
  const wood=material==='wood', brittle=!!m.brittle;
  const buckles=!brittle && L/d>=10 && criticalStress<(wood ? .75 : 1)*m.yield;
  const mode=buckles?'buckling':brittle?'fracture':wood?'wood':'axial';
  const elasticLimit=m.yield/(m.E*maxStrain);
  const threshold=buckles ? criticalStress/(m.E*maxStrain) :
    brittle ? Math.max(.15,Math.min(.75,elasticLimit*2.5)) : wood ? .2 : elasticLimit;
  const failure=buckles ? threshold+(wood ? .19 : .73)*(1-threshold) :
    brittle ? threshold+.23*(1-threshold) : wood ? .93 : 1;
  // Les branques posteriors al llindar són esquemes docents. La caiguda
  // abrupta de resistència es dibuixa verticalment, sense avançar en ε.
  function stressAt(p,before=false) {
    if(buckles) {
      if(p<=threshold) return m.E*maxStrain*p;
      const r=Math.min(1,(p-threshold)/(failure-threshold));
      return criticalStress*(1-(wood ? .975 : .92)*r**1.3);
    }
    if(brittle) {
      if(p>failure || (p===failure && !before)) return m.yield*.035;
      const r=p/threshold;
      return m.yield*(r<=1?2*r-r*r:Math.exp(-9*(p-threshold)/(1-threshold)));
    }
    if(wood) {
      if(p>failure || (p===failure && !before)) return m.yield*.18;
      return m.yield*(p<.2 ? .75*p/.2 : p<.68 ? .75+.09*(p-.2)/.48 : .84+.36*(p-.68)/.32);
    }
    const strain=p*maxStrain;
    return p<=threshold?m.E*strain:m.yield+.035*m.E*(strain-m.yield/m.E);
  }
  const marks=[{p:0,key:'O',name:'Origen'}];
  const phases=[];
  function section(p,name,phase,detail) {
    phases.push({phase,detail});
    marks.push({p,key:p===1?'Fi':'ABCD'[marks.length-1],name});
  }
  if(buckles) {
    section(threshold,'Llindar de vinclament','Compressió estable','La barra es manté recta fins a la força crítica. A partir d’aquest llindar pot perdre estabilitat lateral.');
    section(failure,wood?'Fractura de fibres':'Col·lapse','Vinclament i flexió','El centre es desvia de l’eix inicial. En aquest esquema, la força disminueix tot i que les plaques es continuen acostant.');
    section(1,'Final',wood?'Fractura de fibres':'Col·lapse per vinclament',wood?'El model mostra la ruptura de les fibres després del vinclament.':'La barra s’ha corbat i ha perdut capacitat de càrrega. Pot quedar deformada sense trencar-se.');
  } else if(brittle) {
    section(threshold,'Resistència màxima','Càrrega estable','La tensió creix fins a la resistència màxima a compressió. Mira la força que transmet la secció.');
    section(failure,'Fractura final','Fissuració i fractura','Les fissures progressen i la proveta suporta cada cop menys força.');
    section(1,'Final','Fractura final','El model manté una petita força residual després de la fractura. És una aproximació didàctica.');
  } else if(wood) {
    section(.2,'Inici de l’aixafament','Resposta inicial','Les fibres treballen en la direcció de la càrrega. Al principi, la força creix ràpidament.');
    section(.68,'Inici de la densificació','Aixafament de fibres','Les fibres s’aixafen i la proveta s’escurça amb poc increment de tensió.');
    section(failure,'Col·lapse de fibres','Densificació','Quan les fibres es compacten, cal tornar a augmentar més la força per continuar escurçant la proveta.');
    section(1,'Final','Col·lapse de fibres','En aquest esquema, el dany acumulat provoca una caiguda brusca de la força transmesa.');
  } else {
    const explanation='Si retiressis la força en aquesta zona, la proveta recuperaria la longitud inicial.';
    if(threshold<1) {
      section(threshold,'Límit elàstic','Zona elàstica',explanation);
      section(1,'Final','Zona plàstica','La proveta s’escurça i s’eixampla. Si retiressis la força, quedaria un escurçament permanent.');
    } else section(1,'Final','Zona elàstica',explanation+' Amb aquest recorregut no se supera el límit elàstic.');
  }
  const firstPoint={
    buckling:'La barra arriba al llindar crític. Encara és recta. Avança una mica més per observar com es desvia lateralment.',
    fracture:'En aquest punt la proveta suporta la tensió màxima. A partir d’aquí, l’aparició de fissures redueix la força transmesa.',
    wood:'Aquí comença l’aixafament. Fixa’t en com canvia el pendent de la corba entre A i B.',
    axial:'La proveta és al límit elàstic. Si superes aquest punt, una part de l’escurçament serà permanent.'
  };
  const maxStress=Math.max(...marks.map(({p})=>Math.max(stressAt(p),stressAt(p,true))));
  // El model metàl·lic recupera la part elàstica amb pendent E.
  // x és el progrés físic del plat, mai la posició ampliada a la pantalla.
  function cycleLimit(x) {
    if(brittle) return 'El model de fractura no inclou la recuperació en retirar la força.';
    if(wood) return 'El model de la fusta no descriu la recuperació de les fibres.';
    if(material==='pvc') return 'Falten dades de recuperació del PVC en funció del temps.';
    if(buckles && x>threshold) return 'Després del vinclament no es modela la recuperació lateral. Torna a A per descarregar la barra recta.';
    return '';
  }
  function startCycle(start) {
    if(!(start>0 && start<=1) || cycleLimit(start)) return null;
    const peak=stressAt(start);
    const residual=start<=threshold ? 0 : Math.max(0,start-peak/(m.E*maxStrain));
    const total=L*maxStrain*start, permanent=L*maxStrain*residual;
    return {start,residual,peak,total,permanent,recoverable:total-permanent,
      phase:'unloading',fraction:1};
  }
  const reading=(p,cycle=null)=>{
    const strain=maxStrain*p;
    if(cycle) {
      const {fraction,peak,phase,start,residual}=cycle;
      const stress=fraction*peak;
      const labels={
        unloading:['Descàrrega','El plat superior puja i les marques s’allunyen. La proveta recupera la part elàstica de l’escurçament.'],
        unloaded:residual===0?
          ['Recuperació completa','La força ha arribat a zero i la proveta torna a tenir la longitud inicial.']:
          ['Escurçament permanent','La força ha arribat a zero, però la proveta és més curta que al principi. Compara el plat superior amb el contorn inicial.'],
        reloading:['Recàrrega','El plat torna a baixar. La força creix pel mateix camí que ha seguit durant la descàrrega.'],
        reloaded:['Recàrrega completada','La proveta ha tornat al punt on havies iniciat la descàrrega. L’escurçament permanent es manté.']
      };
      const [name,detail]=labels[phase];
      const index=phase==='reloaded'?marks.findIndex(mark=>mark.p===start):-1;
      return {stress,force:stress*area/1000,strain,shortening:L*strain,index,phase:name,detail,cycleStart:start};
    }
    const stress=stressAt(p);
    const index=marks.findIndex(mark=>mark.p===p);
    const zone=phases[Math.min(phases.length-1,marks.filter(mark=>mark.p<=p).length-1)];
    const phase=p===0?'Inici':index>0 && p<1?marks[index].name:zone.phase;
    const detail=p===threshold?firstPoint[mode]:zone.detail;
    return {stress,force:stress*area/1000,strain,shortening:L*strain,index,phase,detail};
  };
  return {material,m,L,d,mode,area,I,threshold,failure,buckles,wood,brittle,criticalStress,criticalForce,
    maxStrain,stressAt,marks,phases,reading,maxStress,ymax:1.15*maxStress,cycleLimit,startCycle};
}

function compressionScale(marks,linear) {
  const values=marks.map(mark=>mark.p);
  const widths=linear?values:({2:[0,1],3:[0,.36,1],4:[0,.32,.78,1],5:[0,.23,.55,.81,1]})[values.length];
  function map(v,from,to) {
    if(v<=0) return 0;
    if(v>=1) return 1;
    const i=from.findIndex(a=>a>=v);
    if(from[i]===v) return to[i];
    return to[i-1]+(v-from[i-1])*(to[i]-to[i-1])/(from[i]-from[i-1]);
  }
  return {position:p=>map(p,values,widths),inverse:x=>map(x,widths,values)};
}

function initCompression(models) {
  const $=key=>document.getElementById(key);
  const fmt=(v,n=2)=>v.toLocaleString('ca-ES',{minimumFractionDigits:n,maximumFractionDigits:n});
  const force=v=>fmt(v,v<10?3:2)+' kN';
  const stress=v=>fmt(v,v<1?3:2)+' MPa';
  let model,scale,clock,p=0,linear=false,playing=false,frame=0,last=null;
  let machine=null,pendingView=null,cycle=null;
  document.body.classList.add('compression-lab');
  document.title='THOSMATERIAL · Compressió';
  const aside=document.querySelector('main > aside');
  const material=$('material');
  aside.innerHTML=`
    <h2 class="cp-title">01 · Material</h2><div id="cpMaterial"></div>
    <dl id="materialReference"></dl>
    <h2 class="cp-title">02 · Proveta circular</h2>
    <div id="cpDimensions"></div>
    <p id="cpGeometry"></p>
    <details id="cpHint"><summary>Pista · Què pot passar?</summary><p id="compressionOutcome"></p></details>
    <h2 class="cp-title">03 · Assaig</h2>
    <div id="cpProgress"></div>
    <div class="cp-speed"><label for="cpSpeed">Velocitat</label>
      <select id="cpSpeed"><option value=".25">×0,25</option><option value=".5">×0,5</option><option value="1" selected>×1</option><option value="2">×2</option><option value="4">×4</option></select>
    </div>
    <div class="actions">
      <button id="play">▶ Inicia</button>
      <button id="cpUnload" aria-describedby="cpLimit" disabled>Descarrega</button>
      <button id="reset">↺ Reinicia</button>
    </div>
    <p class="note" id="cpStatus" role="status"></p>
    <p class="note" id="cpLimit" hidden></p>`;
  material.setAttribute('aria-label','Material seleccionat');
  $('cpMaterial').append(material);
  $('sceneTitle').textContent='Premsa de compressió';
  $('sceneTitle').insertAdjacentHTML('beforeend','<span class="cp-3d-tag">3D</span>');
  $('selectedMaterial').insertAdjacentHTML('afterend',`
    <div class="cp-views" role="group" aria-label="Vista de la premsa">
      <button id="cpWhole" aria-pressed="true" disabled>General</button>
      <button id="cpFront" aria-pressed="false" disabled>Frontal</button>
      <button id="cpSide" aria-pressed="false" disabled>Lateral</button>
      <button id="cpDetail" aria-pressed="false" disabled>Detall</button>
    </div>`);
  $('scene3d').innerHTML='<span id="cpWaiting">Carregant la vista 3D…</span>';
  $('scene3d').insertAdjacentHTML('afterend',`
    <div class="cp-layers" role="group" aria-label="Referències de la proveta">
      <button id="cpBands" aria-pressed="true" title="Marques transversals" disabled>Marques</button>
      <button id="cpOutline" aria-pressed="false" title="Contorn de la proveta inicial" disabled>Contorn</button>
      <button id="cpAxis" aria-pressed="false" title="Eix longitudinal inicial" disabled>Eix</button>
      <button id="cpForces" aria-pressed="true" title="Força relativa al màxim de la corba" disabled>Forces</button>
    </div>
    <p class="cp-foot">Arrossega per girar · Roda per apropar<br>Deformació exagerada · Fletxes relatives al màxim de cada assaig.</p>`);
  $('chartTitle').outerHTML=`<div class="cp-heading"><h2 id="chartTitle">Tensió – deformació</h2>
    <div role="group" aria-label="Escala horitzontal"><button id="cpTeaching">Didàctica</button><button id="cpReal">Lineal</button></div></div>`;
  $('chartExplanation').removeAttribute('aria-live');
  $('chartExplanation').innerHTML='<span id="cpPhase"></span><span id="cpCoords"></span>';
  document.querySelector('.chart-legend').outerHTML=`
    <div id="cpLegend"></div>
    <div id="cpPoints" role="group" aria-label="Punts de la corba"></div>
    <p class="cp-foot" id="cpGuide"></p>`;
  document.querySelector('.metrics').innerHTML=[
    ['metric1','Força compressiva F'],['cpStress','Tensió nominal σ'],
    ['metric2','Escurçament ΔL'],['metric3','Deformació ε']
  ].map(([key,title])=>`<div class="metric"><small>${title}</small><strong id="${key}"></strong></div>`).join('');
  document.querySelector('.metrics').insertAdjacentHTML('afterend',`
    <section class="panel" id="cpRecovery" aria-labelledby="cpRecoveryTitle" hidden>
      <div class="cp-heading">
        <h2 id="cpRecoveryTitle">Quina part de l’escurçament es recupera?</h2>
        <span id="cpLength"></span>
      </div>
      <div class="cp-balance">
        <div>Total abans de descarregar<strong id="cpTotal"></strong></div>
        <span>=</span><div>Part permanent<strong id="cpPermanent"></strong></div>
        <span>+</span><div>Part elàstica<strong id="cpElastic"></strong></div>
      </div>
      <div id="cpBar" aria-hidden="true"><div id="cpRest"></div><i id="cpNow"></i></div>
      <p class="cp-foot">El punt taronja indica l’escurçament actual. En retirar la força es recupera el tram blau. A la vista frontal, la ratlla violeta marca la posició del plat just abans de descarregar.</p>
      <p id="cpCalculation"></p>
    </section>`);
  $('description').previousElementSibling.outerHTML='<h2 id="metric4"></h2>';
  $('formula').insertAdjacentHTML('beforebegin','<div id="cpThreshold" hidden></div>');
  $('formula').insertAdjacentHTML('afterend','<p class="cp-foot">Model didàctic amb valors orientatius. Les lectures de compressió es mostren en valor absolut. Les dimensions del dibuix no serveixen per mesurar.</p>');

  function field(key,label,unit,min,max,value) {
    const progress=key==='load';
    $(progress?'cpProgress':'cpDimensions').insertAdjacentHTML('beforeend',`
      <div class="cp-field">
        <label for="${key}Value">${label}</label>
        <span><input id="${key}Value" inputmode="decimal" autocomplete="off" aria-label="${label} (${unit})">${unit}</span>
      </div>
      <input id="${key}" aria-label="${label}" type="range" min="${min}" max="${progress?1000:max}" step="1" value="${value}">`);
    const input=$(key+'Value'),slider=$(key);
    input.onfocus=()=>{pause();input.select();};
    input.onkeydown=e=>{
      if(e.key==='Escape') input.value=input.defaultValue;
      if(e.key==='Escape'||e.key==='Enter') input.blur();
    };
    input.onchange=()=>{
      const raw=input.value.trim().replace(',','.'),v=Number(raw);
      if(!/^\d+(\.\d+)?$/.test(raw) || v<min || v>max || (!progress&&!Number.isInteger(v))) {
        input.value=input.defaultValue;
        $('cpStatus').textContent=label+' · Introdueix '+(progress?'un valor':'un nombre enter')+' de '+min+' a '+max+' '+unit+'.';
        return;
      }
      if(progress) seek(v/100);
      else {slider.value=v;configure();}
    };
    input.onblur=()=>{input.value=input.defaultValue;};
    slider.oninput=()=>progress?seek(+slider.value/1000):configure();
  }
  field('length','Longitud inicial','mm',40,800,120);
  field('size','Diàmetre','mm',10,50,10);
  field('load','Progrés','%',0,100,0);
  function sync(key,v,unit) {
    const input=$(key+'Value');
    input.defaultValue=v.toLocaleString('ca-ES',{maximumFractionDigits:4});
    if(document.activeElement!==input) input.value=input.defaultValue;
    $(key).setAttribute('aria-valuetext',input.defaultValue+' '+unit);
  }
  const left=79,right=641,top=39,bottom=307;
  const comparison=initCompressionComparison({
    models,fmt,
    snapshot() {
      pause();
      return {model,p,reading:model.reading(p,cycle),cycle:cycle?{...cycle}:null};
    },
    refresh() {draw();render();}
  });
  const plotX=v=>left+(right-left)*scale.position(v);
  const plotY=v=>bottom-(bottom-top)*v/scale.ymax;
  const x=(q,m=model)=>plotX(q*scale.extent(m));
  const y=(s,m=model)=>plotY(scale.ordinate(m,s));
  const colors=['#12816e','#bc7111','#2375ad','#8c509d'];
  const chart=$('chart');
  const line=(x1,y1,x2,y2,c='#d4e2eb',dash='')=>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-dasharray="${dash}" stroke-width="1.5"/>`;
  const label=(x,y,t,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}" fill="#28495a" font-size="15">${t}</text>`;
  function sectionPath(m,i) {
    const a=m.marks[i].p,b=m.marks[i+1].p;
    const steps=scale.breaks(m,a,b);
    let path='M'+x(a,m)+' '+y(m.stressAt(a),m);
    for(let k=1;k<steps.length;k++) {
      const start=steps[k-1],end=steps[k];
      const count=Math.ceil(72*(end-start)/(b-a));
      for(let j=1;j<=count;j++) {
        const q=j===count?end:start+(end-start)*j/count;
        path+=' L'+x(q,m)+' '+y(m.stressAt(q,true),m);
      }
    }
    if(m.stressAt(b,true)!==m.stressAt(b)) path+=' L'+x(b,m)+' '+y(m.stressAt(b),m);
    return path;
  }
  function cyclePoints(m,{residual,start,peak}) {
    return scale.breaks(m,residual,start).map(v=>
      x(v,m)+','+y(peak*(v-residual)/(start-residual),m)).join(' ');
  }
  function draw() {
    const ref=comparison.reference(),forceMode=comparison.forceMode();
    scale=compressionAxes(model,ref?.model,forceMode,linear);
    comparison.draw(model);
    $('chartTitle').textContent=forceMode?'Força – escurçament':'Tensió – deformació';
    chart.setAttribute('aria-label',$('chartTitle').textContent+(ref?' · Referència i proveta actual':''));
    $('cpTeaching').setAttribute('aria-pressed',!linear);
    $('cpReal').setAttribute('aria-pressed',linear);
    let grid='',bands='',points='';
    const {marks,stressAt,phases}=model;
    const {ymax}=scale;
    $('cpLegend').hidden=!!ref;
    $('cpLegend').innerHTML=phases.map(({phase},i)=>
      `<span style="--phase:${colors[i]}">${phase}</span>`).join('');
    for(let i=0;i<=5;i++) {
      const s=ymax*i/5;
      grid+=line(left,plotY(s),right,plotY(s))+label(left-8,plotY(s)+5,i?fmt(s,ymax<1?3:ymax<10?2:ymax<100?1:0):'0','end');
    }
    for(const v of scale.ticks) {
      grid+=line(plotX(v),top,plotX(v),bottom)+label(plotX(v),bottom+24,v?fmt(v,v<.1?4:v<1?3:2):'0');
    }
    grid+=line(left,top,left,bottom,'#658294')+line(left,bottom,right,bottom,'#658294')+
      label((left+right)/2,364,forceMode?'Escurçament ΔL (mm)':'Deformació de compressió ε (%)')+
      '<text transform="translate(16 173) rotate(-90)" text-anchor="middle" fill="#28495a" font-size="15">'+
      (forceMode?'Força compressiva F (kN)':'Tensió nominal σ (MPa)')+'</text>';
    phases.forEach(({phase},i)=>{
      const a=marks[i].p,b=marks[i+1].p;
      if(!ref) bands+=`<rect x="${x(a)}" y="${top}" width="${x(b)-x(a)}" height="${bottom-top}" fill="${colors[i]}" opacity=".09"/>`;
      bands+=`<path d="${sectionPath(model,i)}" fill="none" stroke="${ref?'#00768d':colors[i]}" stroke-width="4" stroke-linejoin="round"><title>${phase}</title></path>`;
    });
    if(ref) {
      const m=ref.model;
      const path=m.phases.map((_,i)=>sectionPath(m,i)).join(' ');
      bands+=`<path d="${path}" stroke="#ad3268" stroke-width="3" stroke-dasharray="8 5" fill="none"/>`;
      if(ref.cycle) bands+=`<polyline points="${cyclePoints(m,ref.cycle)}" stroke="#ad3268" stroke-width="3" stroke-dasharray="4 3" fill="none"/>`;
      points+=`<path transform="translate(${x(ref.p,m)} ${y(ref.reading.stress,m)})" d="M0 -12 L12 0 0 12 -12 0 Z" fill="#ad3268" stroke="white" stroke-width="2" pointer-events="none"/>`;
    }
    $('cpPoints').replaceChildren();
    let previous=left-36;
    marks.forEach(({key,p:q,name},i)=>{
      const cx=x(q),cy=y(stressAt(q));
      const bx=Math.max(previous+36,Math.min(right-36*(marks.length-1-i),cx));
      previous=bx;
      const button=document.createElement('button');
      button.textContent=key;
      button.setAttribute('aria-label',key+' · '+name);
      button.title=key+' · '+name;
      button.onclick=()=>seek(q);
      button.dataset.position=q;$('cpPoints').append(button);
      points+=`<g data-index="${i}"><title>${name} · ${stress(stressAt(q))} · ${force(stressAt(q)*model.area/1000)}</title>
        ${line(bx,33,cx,cy,'#6c8492','4 4')}<circle cx="${cx}" cy="${cy}" r="5" fill="#26465a" stroke="white" stroke-width="2"/>
        <circle cx="${bx}" cy="20" r="14" fill="white" stroke="#9ebbc9"/>${label(bx,25,key)}</g>`;
    });
    chart.innerHTML=grid+bands+points+'<g id="cpPath" pointer-events="none"></g><path id="cpLines" stroke="#a95012" stroke-dasharray="5 4" stroke-width="1.6" fill="none" pointer-events="none"/><circle id="cpDot" r="7" stroke="white" stroke-width="2.5" fill="#ed791e" pointer-events="none"/>';
    drawCycle();
  }
  function drawCycle() {
    const guide=$('cpPath');
    $('cpRecovery').hidden=!cycle;
    if(!cycle) {
      guide.replaceChildren();
      $('cpGuide').textContent=(comparison.visible()?'Rombe rosa · referència. Punt taronja · proveta actual. ':'Tria una lletra o clica la corba. ')+
        (linear?'L’eix horitzontal és lineal.':'L’eix horitzontal amplia els trams curts.');
      return;
    }
    const {start,residual,peak,total,permanent,recoverable}=cycle;
    // Partim el traç als canvis d'escala per mantenir la projecció del cursor.
    const path=cyclePoints(model,cycle);
    guide.innerHTML=`<polyline points="${path}" fill="none" stroke="#74429f" stroke-width="4" stroke-dasharray="7 4"/>
      <circle cx="${x(residual)}" cy="${bottom}" r="6" fill="#74429f" stroke="white" stroke-width="2"/>
      <circle cx="${x(start)}" cy="${y(peak)}" r="9" fill="none" stroke="#74429f" stroke-width="2"/>`;
    $('cpGuide').textContent='Traç violeta · Descàrrega i recàrrega. Canviar de punt o de progrés tanca el cicle.';
    $('cpTotal').textContent=fmt(total,4)+' mm';
    $('cpPermanent').textContent=fmt(permanent,4)+' mm';
    $('cpElastic').textContent=fmt(recoverable,4)+' mm';
    $('cpRest').style.width=100*permanent/total+'%';
    $('cpCalculation').textContent='En el diagrama lineal σ–ε, amb ε en tant per u, el pendent de retorn és E. Amb la tensió abans de descarregar, ΔL elàstic = L₀ · σ / E ≈ '+
      fmt(model.L,0)+' mm × '+fmt(peak,3)+' MPa / '+fmt(model.m.E,0)+' MPa ≈ '+fmt(recoverable,4)+' mm.';
  }
  function configure() {
    stop();
    cycle=null;
    p=0;
    const key=material.value,m=models[key],L=+$('length').value,d=+$('size').value;
    model=compressionModel(key,m,L,d);
    clock=compressionScale(model.marks,false);
    const {area,buckles,brittle,wood,threshold,criticalStress,criticalForce}=model;
    sync('length',L,'mm');
    sync('size',d,'mm');
    $('selectedMaterial').textContent=material.selectedOptions[0].textContent;
    const property=brittle?'Resistència orientativa':wood?'Referència de les fibres':'Límit elàstic orientatiu';
    $('materialReference').innerHTML=`<dt>Mòdul E</dt><dd>${fmt(m.E/1000,m.E%1000?1:0)} GPa</dd>
      <dt>${property}</dt><dd>${m.yield} MPa</dd>`;
    $('cpGeometry').textContent='Secció A₀ = '+fmt(area)+' mm² · L₀/d = '+fmt(L/d,1);
    $('cpHint').open=false;
    $('compressionOutcome').textContent=buckles?'La tensió crítica és inferior al llindar del material. Observa si l’eix es desvia lateralment.':
      brittle?'Observa les fissures després del màxim. En aquests materials el model només representa fractura per compressió.':
      wood?'Les fibres estan orientades com la força. Fixa’t en la compactació.':
      threshold>=1?'El recorregut acaba abans de superar el límit elàstic.':'El model preveu que la proveta s’escurci i s’eixampli sense perdre l’estabilitat lateral.';
    $('cpThreshold').hidden=threshold>1;
    const first=model.reading(Math.min(1,threshold));
    $('cpThreshold').textContent=buckles?
      'A · Tensió crítica σcr = '+stress(criticalStress)+' · Força crítica Fcr = '+force(criticalForce):
      'A · '+model.marks[1].name+' · σ = '+stress(first.stress)+' · F = '+force(first.force);
    $('formula').textContent='A₀ = πd² / 4 · σ = F / A₀ · ε = ΔL / L₀. '+(buckles?
      'Barra ideal amb extrems articulats. I = πd⁴ / 64 · Fcr = π²EI / L₀² · σcr = Fcr / A₀. Amb E en MPa i les dimensions en mm, Fcr s’obté en N. La corba després del llindar és qualitativa.':
      brittle?'La branca descendent i la força residual són esquemàtiques. El model de materials fràgils no avalua el vinclament.':
      wood?'Corba orientativa per a càrrega paral·lela a les fibres. La humitat, els nusos i l’orientació poden modificar la resposta.':
      'Al tram elàstic, σ = E · ε amb ε en tant per u. El model assigna al tram plàstic un pendent de 0,035 · E.');
    draw();
    render();
  }
  function cycleMoving() {
    return cycle?.phase==='unloading' || cycle?.phase==='reloading';
  }
  function render() {
    const r=model.reading(p,cycle),cx=x(p),cy=y(r.stress);
    $('load').value=Math.round(p*1000);
    sync('load',p*100,'%');
    $('metric1').textContent=force(r.force);
    $('cpStress').textContent=stress(r.stress);
    $('metric2').textContent=fmt(r.shortening,(cycle || r.shortening<1)?4:2)+' mm';
    $('metric3').textContent=fmt(r.strain*100,4)+' %';
    $('metric4').textContent=r.phase;
    $('description').textContent=p===0 && !cycle?'Què creus que passarà quan les plaques s’acostin? Compara la longitud inicial amb el diàmetre.':r.detail;
    const reached=cycle?.start??p;
    $('cpThreshold').hidden=model.threshold>1 || reached<model.threshold;
    if(cycle) {
      $('cpLength').textContent='Longitud actual · '+fmt(model.L-r.shortening,4)+' mm';
      $('cpNow').style.left=100*p/cycle.start+'%';
    }
    $('cpPhase').textContent=r.phase;
    $('cpCoords').textContent=comparison.forceMode()?'ΔL = '+$('metric2').textContent+' · F = '+$('metric1').textContent:
      'ε = '+$('metric3').textContent+' · σ = '+$('cpStress').textContent;
    comparison.update(model,r,cycle,playing);
    $('cpDot').setAttribute('cx',cx);
    $('cpDot').setAttribute('cy',cy);
    $('cpLines').setAttribute('d',`M${left} ${cy} H${cx} V${bottom}`);
    [...$('cpLegend').children].forEach((item,i)=>{
      item.classList.toggle('cp-future',reached===0 || reached<model.marks[i].p);
      item.classList.toggle('cp-now',!cycle && p>=model.marks[i].p && (p<model.marks[i+1].p || model.marks[i+1].p===1));
    });
    $('cpPoints').dataset.position=p;
    [...$('cpPoints').children].forEach((b,i)=>b.setAttribute('aria-pressed',r.index===i));
    const limit=model.cycleLimit(p);
    $('cpLimit').hidden=!limit;
    if($('cpLimit').textContent!==limit) $('cpLimit').textContent=limit;
    $('cpUnload').disabled=!!limit || !p || cycleMoving() || cycle?.phase==='unloaded';
    $('play').textContent=playing?'Ⅱ Pausa':cycleMoving()?(cycle.phase==='unloading'?'▶ Reprèn la descàrrega':'▶ Reprèn la recàrrega'):
      cycle?.phase==='unloaded'?'▶ Recarrega':p===1?'▶ Repeteix':p?'▶ Continua':'▶ Inicia';
    const status=cycle ? r.phase+(cycleMoving()&&!playing?' · Pausa':cycle.phase==='unloaded'?'. Prem «Recarrega» per tornar al punt de partida.':'') :
      playing?'Assaig en curs.':p===0?'El progrés indica el recorregut de les plaques. El 100 % correspon a ε = 1,20 %.':
      r.index>=0?model.marks[r.index].key+' · '+model.marks[r.index].name:r.phase;
    if($('cpStatus').textContent!==status) $('cpStatus').textContent=status;
    machine?.update(model,p,r);
  }
  function stop() {cancelAnimationFrame(frame);playing=false;last=null;}
  function pause() {if(playing){stop();render();}}
  function seek(q) {
    stop();
    if(cycle) {cycle=null;drawCycle();}
    p=Math.min(1,Math.max(0,q));
    render();
  }
  function tick(now) {
    if(!playing) return;
    const dt=last===null?0:Math.min(100,now-last);
    last=now;
    const elapsed=dt*Number($('cpSpeed').value);
    if(cycleMoving()) {
      const down=cycle.phase==='unloading';
      cycle.fraction=Math.max(0,Math.min(1,cycle.fraction+(down?-1:1)*elapsed/2000));
      const {fraction,start,residual}=cycle;
      p=fraction===1?start:residual+(start-residual)*fraction;
      if(fraction===(down?0:1)) {
        cycle.phase=down?'unloaded':'reloaded';
        stop();
      }
    } else {
      // L'animació amplia el temps dels trams curts també amb l'eix lineal.
      p=clock.inverse(clock.position(p)+elapsed/18000);
      if(p===1) stop();
    }
    render();
    if(playing) frame=requestAnimationFrame(tick);
  }
  function run() {
    playing=true;last=null;render();
    frame=requestAnimationFrame(tick);
  }
  function unload() {
    if(cycleMoving() || cycle?.phase==='unloaded') return;
    const next=model.startCycle(p);
    if(!next) return;
    stop();
    cycle=next;
    drawCycle();
    run();
  }
  $('cpUnload').onclick=unload;
  $('play').onclick=()=>{
    if(playing) return pause();
    if(cycle?.phase==='unloaded') cycle.phase='reloading';
    else if(!cycleMoving()) {
      if(cycle) {cycle=null;drawCycle();}
      if(p===1) p=0;
    }
    run();
  };
  $('reset').onclick=()=>seek(0);
  material.onchange=configure;
  $('cpTeaching').onclick=()=>{linear=false;draw();render();};
  $('cpReal').onclick=()=>{linear=true;draw();render();};
  chart.onclick=e=>{
    const tag=e.target.closest('[data-index]');
    if(tag) return seek(model.marks[+tag.dataset.index].p);
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(chart.getScreenCTM().inverse());
    if(point.x>=left&&point.x<=right&&point.y>=top&&point.y<=bottom) {
      const q=scale.valueAt((point.x-left)/(right-left))/scale.extent(model);
      if(q<=1+1e-9) seek(q);
      else $('cpStatus').textContent='La proveta actual acaba abans d’aquest escurçament. Tria un punt de la corba blava.';
    }
  };
  configure();
  const delayed=setTimeout(()=>{
    $('cpWaiting').textContent='La vista 3D triga a carregar. Pots continuar amb la gràfica i les lectures.';
  },8000);
  import('./compressio3d.js?v=lateral-1').then(({createCompressionMachine})=>{
    const press=createCompressionMachine($('scene3d'));
    press.update(model,p,model.reading(p,cycle));
    if(pendingView) press.prepareView(pendingView);
    machine=press;
    $('cpWaiting').hidden=true;
  }).catch(()=>{
    $('scene3d').querySelector('canvas')?.remove();
    document.querySelectorAll('.cp-views button,.cp-layers button').forEach(button=>button.disabled=true);
    $('cpWaiting').textContent='La vista 3D no està disponible. Pots continuar amb la gràfica i les lectures.';
  }).finally(()=>clearTimeout(delayed));
  const targetPosition=target=>typeof target==='number'?target/100:model.marks.find(mark=>mark.key===target)?.p;
  function matches(target,phase='loading') {
    const goal=targetPosition(target);
    if(phase==='loading') return !cycle && Math.abs(p-goal)<1e-9;
    return cycle?.phase===phase && Math.abs(cycle.start-goal)<1e-9;
  }
  return {
    prepareView(name) {
      if(machine) machine.prepareView(name);
      else pendingView=name;
    },
    matches,cycleMoving,comparison,
    snapshot:()=>({model,r:model.reading(p,cycle),p,cycle}),
    selectPoint(target) {seek(targetPosition(target));},
    prepareCycle(target,reload) {
      if(matches(target,reload?'unloaded':'loading')) {pause();return;}
      const start=targetPosition(target);
      if(start===undefined) return;
      seek(start);
      if(reload) unload();
    }
  };
}
