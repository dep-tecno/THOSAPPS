'use strict';

// Valors físics abans de projectar-los sobre el paper. La referència no
// depèn dels controls de la segona proveta ni del progrés d'un cicle.
function trialReading(material,length,diameter,strain,stress,cycle=null) {
  const index=material.anchors.findIndex(a=>near(a,strain));
  const stage=material.zones.findIndex(a=>strain<a);
  const phases={unloading:'Descàrrega',unloaded:'Sense càrrega',reloading:'Recàrrega',reloaded:'Recarregada'};
  const label=cycle ? phases[cycle.phase] : index===5 ? 'E · Trencada' :
    index>=0 ? letters[index] : 'Tram '+letters[stage]+'–'+letters[stage+1];
  return {material,length,diameter,strain,stress,cycle,label,
    extension:strain*length,force:stress*Math.PI*diameter**2/4000};
}

function comparisonScale(a,b,force,real) {
  const unit=t=>force?t.length:100;
  const ordinate=(t,s)=>force?s*Math.PI*t.diameter**2/4000:s;
  const anchors=t=>t.material.anchors.map(e=>e*unit(t));
  const aa=anchors(a),bb=anchors(b);
  const knots=[...new Set([...aa,...bb])].sort((x,y)=>x-y);
  const xmax=knots.at(-1);
  const ymax=Math.max(ordinate(a,a.material.ultimate),ordinate(b,b.material.ultimate));
  // Mitjana de les dues escales per trams, en % o mm. Així totes dues
  // corbes usen una única transformació invertible, independent de l'ordre.
  const positions=knots.map(v=>real?v/xmax:(project(v,aa,visual)+project(v,bb,visual))/2);
  const valueAt=p=>project(p,positions,knots);
  const x=(t,e)=>left+(right-left)*project(e*unit(t),knots,positions);
  const y=(t,s)=>base-(base-topY)*ordinate(t,s)/(1.15*ymax);
  function path(t,cycle=null) {
    const begin=cycle?cycle.residual:0, end=cycle?cycle.start:t.material.end;
    const breaks=[begin,...knots.map(k=>k/unit(t)).filter(k=>k>begin && k<end),end];
    let d='';
    function add(e) {
      const s=cycle?cycle.at((e-begin)/(end-begin)).stress:curveAt(t.material.points,e);
      d+=(d?'L':'M')+x(t,e).toFixed(2)+' '+y(t,s).toFixed(2)+' ';
    }
    for(let i=1;i<breaks.length;i++) {
      for(let j=0;j<48;j++) add(breaks[i-1]+(breaks[i]-breaks[i-1])*j/48);
    }
    add(end);
    return d;
  }
  return {valueAt,x,y,ymax,path,unit};
}

function initTensileComparison() {
  let saved=null, show=false, guided=false, guideTrial=null;
  let scale=null,lastCycle=null,live=null;
  const reference=()=>guided?guideTrial:saved;
  const visible=()=>!!reference() && show;
  const size=n=>fmt(n,Number.isInteger(n)?0:2);
  const short=t=>t.material.name+' · '+size(t.length)+' mm · Ø '+size(t.diameter)+' mm';
  const table=$('trialTable');
  const headers=[...table.tHead.rows[0].cells].map(c=>c.textContent);
  const rows=[0,1].map(i=>{
    const row=table.tBodies[0].insertRow();
    const th=document.createElement('th');
    th.scope='row';
    th.className=i?'current-key':'reference-key';
    row.append(th);
    for(const label of headers.slice(1)) row.insertCell().dataset.label=label;
    return row.cells;
  });
  function fill(i,t) {
    const values=[(i?'Actual · ':'Referència · ')+t.material.name,size(t.length)+' / '+size(t.diameter),t.label,
      fmt(t.force,t.force<1?3:2),fmt(t.stress,1),fmt(t.strain*100,t.strain<.01?4:2),
      fmt(t.extension,t.extension<1?4:2),fmt(t.material.elong,2)];
    values.forEach((v,j)=>{if(rows[i][j].textContent!==v) rows[i][j].textContent=v;});
  }
  function redraw() {
    const a=reference(),on=visible();
    $('saveTrial').hidden=guided || !!saved;
    $('compareSwitch').hidden=!a;
    $('singleTrial').setAttribute('aria-pressed',!on);
    $('bothTrials').setAttribute('aria-pressed',on);
    $('comparePaper').hidden=$('comparison').hidden=$('compareHelp').hidden=!on;
    $('cpKeys').hidden=!on;
    $('cpLegend').hidden=on;
    $('singlePaper').hidden=on;
    $('removeTrial').hidden=guided;
    if(!on) return;
    const b=trialReading(m,length0,diameter,0,0);
    scale=comparisonScale(a,b,forceMode,linear);
    $('refKey').textContent='Referència · '+short(a);
    $('liveKey').textContent='Actual · '+short(b);
    $('compareAxes').innerHTML=chartAxes(scale.valueAt,scale.ymax);
    $('comparePaths').innerHTML=`
      <path d="${scale.path(b)}" stroke="#00768d" stroke-width="4" fill="none"/>
      <path d="${scale.path(a)}" stroke="#ad3268" stroke-width="3" stroke-dasharray="8 5" fill="none"/>
      ${a.cycle?`<path d="${scale.path(a,a.cycle)}" stroke="#ad3268" stroke-width="2.5" stroke-dasharray="4 3" fill="none"/>`:''}`;
    $('savedDot').setAttribute('transform',`translate(${scale.x(a,a.strain)} ${scale.y(a,a.stress)})`);
    $('compareCycle').replaceChildren();
    lastCycle=null;
    fill(0,a);
    const coincide=a.material===m && (!forceMode || (a.diameter===diameter && a.length===length0));
    $('compareHelp').textContent=(coincide?'Les corbes de càrrega coincideixen. ':'')+
      (linear?'Escala lineal comuna. ':'Escala didàctica comuna per trams. ')+
      'El rombe marca la referència. Tria una lletra per moure el punt taronja de la proveta actual.';
    $('compareNote').textContent=guided?'La primera mesura queda fixada. Compara-la amb la proveta actual.':
      'Canvia el material, les dimensions o el punt de la proveta actual. La referència és temporal. Exporta les dues lectures abans de recarregar la pàgina o sortir del laboratori.';
  }
  function sync(stress) {
    if(!visible()) return;
    const a=reference(),b=trialReading(m,length0,diameter,eps,stress,release);
    live=b;
    if(lastCycle!==release) {
      lastCycle=release;
      $('compareCycle').innerHTML=release?
        `<path d="${scale.path(b,release)}" fill="none" stroke="#684599" stroke-width="3" stroke-dasharray="5 4"/>`:'';
    }
    $('liveDot').setAttribute('cx',scale.x(b,eps));
    $('liveDot').setAttribute('cy',scale.y(b,stress));
    fill(1,b);
    const dif=(v,n)=> (v>0?'+':'')+fmt(v,n);
    const delta=forceMode ? dif(b.force-a.force,3)+' kN  ·  '+dif(b.extension-a.extension,4)+' mm' :
      dif(b.stress-a.stress,1)+' MPa  ·  '+dif((b.strain-a.strain)*100,4)+' punts percentuals';
    $('trialInsight').textContent='Actual − referència   ·   '+delta;
    $('trialCSV').disabled=playing;
  }
  function display(on) {
    show=on;
    redraw();
    update();
  }
  $('saveTrial').onclick=()=>{
    if(playing) pause();
    saved=trialReading(m,length0,diameter,eps,currentStress(),release?{...release}:null);
    display(true);
    $('singleTrial').focus({preventScroll:true});
  };
  $('singleTrial').onclick=()=>display(false);
  $('bothTrials').onclick=()=>display(true);
  $('removeTrial').onclick=()=>{
    saved=null;
    display(false);
    $('saveTrial').focus();
  };
  $('comparePlot').addEventListener('click',event=>{
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform($('comparePlot').getScreenCTM().inverse());
    if(p.x<left || p.x>right || p.y<topY || p.y>base) return;
    const value=scale.valueAt((p.x-left)/(right-left))/scale.unit(live);
    if(value<=m.end || near(value,m.end)) seek(near(value,m.end)?m.end:value);
    else $('message').textContent='La proveta actual es trenca abans d’aquest valor. Tria un punt de la seva corba.';
  });
  $('trialCSV').onclick=()=>{
    const number=n=>n.toFixed(6).replace('.',',');
    const data=[['Proveta','Material','L₀ (mm)','Diàmetre (mm)','Punt o estat','F (kN)','σ (MPa)','ε (%)','ΔL (mm)','ε a E (%)'],
      ...[reference(),live].map((t,i)=>[i?'Actual':'Referència',t.material.name,number(t.length),number(t.diameter),t.label,
        number(t.force),number(t.stress),number(t.strain*100),number(t.extension),number(t.material.elong)])];
    const link=document.createElement('a');
    link.download='THOSMATERIAL-traccio.csv';
    link.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  // Les pràctiques tenen una referència pròpia. La del mode lliure es
  // conserva en segon pla. Les instruccions del quadern fixen el primer cas.
  let previousView=false;
  function guide(enabled,first) {
    if(!enabled && !guided) return;
    if(enabled && !guided) previousView=show;
    guided=enabled;
    guideTrial=null;
    if(enabled && first) {
      const [id,length,d,target]=first,material=materials[id];
      const strain=typeof target==='number'?target/100:material.anchors[letters.indexOf(target)];
      guideTrial=trialReading(material,length,d,strain,curveAt(material.points,strain));
    }
    display(enabled?!!guideTrial:previousView);
  }
  return {redraw,update:sync,visible,guide};
}
