'use strict';

// Totes dues corbes comparteixen abscisses físiques. En mode didàctic
// fem la mitjana de les projeccions a cada canvi de pendent de l'eix.
function compressionAxes(current,reference,forceMode,linear) {
  const specimens=reference?[current,reference]:[current];
  const extent=m=>m.maxStrain*(forceMode?m.L:100);
  const ordinate=(m,s)=>forceMode?s*m.area/1000:s;
  const ymax=Math.max(...specimens.map(m=>ordinate(m,m.ymax)));
  const xmax=Math.max(...specimens.map(extent));
  const scales=specimens.map(m=>compressionScale(m.marks,linear));
  const knots=[...new Set(specimens.flatMap(m=>m.marks.map(mark=>mark.p*extent(m))))].sort((a,b)=>a-b);
  function position(v) {
    if(linear) return v/xmax;
    return specimens.reduce((sum,m,i)=>sum+scales[i].position(v/extent(m)),0)/specimens.length;
  }
  const positions=knots.map(position);
  function valueAt(t) {
    if(t<=0) return 0;
    if(t>=1) return xmax;
    const i=positions.findIndex(k=>k>=t);
    return knots[i-1]+(knots[i]-knots[i-1])*(t-positions[i-1])/(positions[i]-positions[i-1]);
  }
  // Inclou també els canvis d'escala introduïts per l'altra proveta.
  function breaks(m,a,b) {
    return [a,...knots.map(v=>v/extent(m)).filter(q=>q>a+1e-12 && q<b-1e-12),b];
  }
  const ticks=linear || knots.length===2 || reference?
    [0,.2,.4,.6,.8,1].map(valueAt):knots;
  return {extent,ordinate,ymax,position,valueAt,breaks,ticks};
}

function initCompressionComparison({models,fmt,snapshot,refresh}) {
  const $=id=>document.getElementById(id);
  let saved=null,guided=false,first=null,show=false,previous=null;
  const reference=()=>guided?first:saved;
  const visible=()=>show && !!reference();
  const forceMode=()=>$('mode').value==='force';
  $('chartExplanation').insertAdjacentHTML('beforebegin',`
    <div class="cp-compare-tools">
      <select id="mode" aria-label="Magnituds de la gràfica">
        <option value="stress">σ – ε</option><option value="force">F – ΔL</option>
      </select>
      <button id="cpSave">Fixa la referència</button>
      <div id="cpSwitch" role="group" aria-label="Provetes visibles" hidden>
        <button id="singleTrial">Actual</button><button id="bothTrials">Compara</button>
      </div>
      <span id="cpGuided" hidden>Registra la primera mesura per fixar-la.</span>
    </div>
    <div id="cpKeys" hidden><span class="cp-ref"></span><span class="cp-live"></span></div>`);
  $('cpRecovery').insertAdjacentHTML('beforebegin',`
    <section class="panel" id="cpComparison" aria-labelledby="cpCompareTitle" hidden>
      <div class="cp-heading">
        <h2 id="cpCompareTitle">Comparació de provetes</h2>
        <div><button id="cpCSV">Exporta CSV</button><button id="cpRemove">Treu la referència</button></div>
      </div>
      <table><thead><tr></tr></thead><tbody></tbody></table>
      <p id="cpDifference"></p><p id="cpCritical"></p>
      <p class="cp-foot" id="cpCompareNote"></p>
    </section>`);
  const table=$('cpComparison').querySelector('table');
  const headers=['Proveta','L₀ / Ø (mm)','Estat','F (kN)','σ (MPa)','ΔL (mm)','ε (%)','Fcr (kN)'];
  for(const name of headers) {
    const th=document.createElement('th');
    th.scope='col';
    th.textContent=name;
    table.tHead.rows[0].append(th);
  }
  const rows=['cp-ref','cp-live'].map(name=>{
    const row=table.tBodies[0].insertRow();
    const th=document.createElement('th');
    th.scope='row';
    th.className=name;
    row.append(th);
    for(const text of headers.slice(1)) row.insertCell().dataset.label=text;
    return row.cells;
  });
  const title=(i,m)=>(i?'Actual':'Referència')+' · '+m.m.name;
  const state=({model,reading:r,cycle})=>
    !cycle && r.index>=0?model.marks[r.index].key+' · '+r.phase:r.phase;
  const critical=m=>m.buckles?fmt(m.criticalForce,3):'—';
  function fill(i,t) {
    const {model:m,reading:r}=t;
    const values=[title(i,m),m.L+' / '+m.d,state(t),fmt(r.force,3),fmt(r.stress,3),
      fmt(r.shortening,4),fmt(100*r.strain,4),critical(m)];
    values.forEach((value,j)=>{
      if(rows[i][j].textContent!==value) rows[i][j].textContent=value;
    });
  }
  function draw(model) {
    const a=reference(),on=visible();
    $('cpSave').hidden=guided || !!saved;
    $('cpGuided').hidden=!guided || !!a;
    $('cpSwitch').hidden=!a;
    $('singleTrial').setAttribute('aria-pressed',!on);
    $('bothTrials').setAttribute('aria-pressed',on);
    $('cpComparison').hidden=$('cpKeys').hidden=!on;
    $('cpRemove').hidden=guided;
    if(!on) return;
    [a.model,model].forEach((m,i)=>{
      $('cpKeys').children[i].textContent=title(i,m)+' · '+m.L+' mm · Ø '+m.d+' mm';
    });
    fill(0,a);
    const ref=a.model;
    const ratio=model.criticalForce/ref.criticalForce;
    $('cpCritical').textContent=ref.buckles && model.buckles?
      'Força crítica de vinclament · Fcr actual / Fcr de referència = '+fmt(ratio,ratio<.01?6:3)+
      ' · Llegeix Fcr al punt A de cada barra.':
      'Fcr només es mostra si el model preveu vinclament. El guió indica que aquest llindar no s’aplica a la proveta.';
    const sameShape=ref.material===model.material && ref.mode===model.mode &&
      (!model.buckles || ref.L/ref.d===model.L/model.d);
    const overlap=sameShape && (!forceMode() || (ref.L===model.L && ref.d===model.d));
    $('cpCompareNote').textContent=(overlap?'Les dues corbes de càrrega coincideixen en aquest diagrama. ':'')+
      'La premsa i les lletres corresponen a la proveta actual. '+
      (guided?'El quadern fixa la primera lectura.':'Canvia el material, les dimensions o el punt. Exporta les dues lectures abans de sortir del laboratori.');
  }
  function update(model,reading,cycle,playing) {
    if(!visible()) return;
    const r=reference().reading;
    fill(1,{model,reading,cycle});
    const diff=(v,n)=>(v>0?'+':'')+fmt(v,n);
    $('cpDifference').textContent='Actual − referència · '+(forceMode()?
      diff(reading.force-r.force,3)+' kN · '+diff(reading.shortening-r.shortening,4)+' mm':
      diff(reading.stress-r.stress,3)+' MPa · '+diff(100*(reading.strain-r.strain),4)+' punts percentuals');
    $('cpCSV').disabled=playing;
  }
  function display(on) {
    show=on;
    refresh();
  }
  $('mode').onchange=refresh;
  $('cpSave').onclick=()=>{
    saved=snapshot();
    display(true);
    $('singleTrial').focus({preventScroll:true});
  };
  $('singleTrial').onclick=()=>display(false);
  $('bothTrials').onclick=()=>display(true);
  $('cpRemove').onclick=()=>{
    saved=null;
    display(false);
    $('cpSave').focus({preventScroll:true});
  };
  $('cpCSV').onclick=()=>{
    const num=v=>v.toFixed(7).replace('.',',');
    const data=[['Proveta','Material','L₀ (mm)','Diàmetre (mm)',...headers.slice(2),'σcr (MPa)'],
      ...[reference(),snapshot()].map((t,i)=>{
        const {model:m,reading:r}=t;
        return [i?'Actual':'Referència',m.m.name,m.L,m.d,state(t),num(r.force),num(r.stress),
          num(r.shortening),num(100*r.strain),m.buckles?num(m.criticalForce):'',m.buckles?num(m.criticalStress):''];
      })];
    const link=document.createElement('a');
    link.download='THOSMATERIAL-compressio.csv';
    link.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(row=>row.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  function guide(enabled,task) {
    if(!enabled && !guided) return;
    if(enabled && !guided) previous={show,mode:$('mode').value};
    guided=enabled;
    first=null;
    if(enabled && task) {
      const [id,L,d,target]=task;
      const model=compressionModel(id,models[id],L,d);
      const p=typeof target==='number'?target/100:model.marks.find(mark=>mark.key===target).p;
      first={model,p,reading:model.reading(p),cycle:null};
    }
    if(!enabled) $('mode').value=previous.mode;
    display(enabled?!!first:previous.show);
  }
  return {visible,guide,forceMode,draw,update,reference:()=>visible()?reference():null};
}
