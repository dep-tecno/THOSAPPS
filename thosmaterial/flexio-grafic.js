'use strict';

function initBendingChart({get,pause,seek,render,build,fmt}) {
  const $=id=>document.getElementById(id);
  let saved=null,first=null,guided=false,previous=null,show=false,linear=false;
  let scale,lastCycle=null;
  const ref=()=>show?(guided?first:saved):null;
  const forceMode=()=>$('mode').value==='force';
  $('chartTitle').outerHTML=`<div class="cp-heading"><h2 id="chartTitle"></h2>
    <div role="group" aria-label="Escala horitzontal"><button id="cpTeaching">Didàctica</button><button id="cpReal">Real</button></div></div>
    <div class="cp-compare-tools"><select id="mode" aria-label="Magnituds de la gràfica">
      <option value="force">F – δ</option><option value="stress">σ – ε</option></select>
      <button id="cpSave">Fixa la referència</button>
      <div id="cpSwitch" role="group" aria-label="Bigues visibles" hidden>
        <button id="singleTrial">Actual</button><button id="bothTrials">Compara</button>
      </div><span id="cpGuided" hidden>Registra la primera lectura per fixar-la.</span></div>
    <div id="cpKeys" hidden><span class="cp-ref"></span><span class="cp-live"></span></div>`;
  $('chartExplanation').removeAttribute('aria-live');
  $('chartExplanation').innerHTML='<span id="cpPhase"></span><span id="cpCoords"></span>';
  document.querySelector('.chart-legend').outerHTML=`<div id="cpLegend"></div>
    <div id="cpPoints" role="group" aria-label="Punts de la biga actual"></div><p class="cp-foot" id="cpGuide"></p>`;
  const columns=['Biga','L · b × h (mm)','Estat','F (N)','δ (mm)','σ (MPa)','ε (%)','k (N/mm)'];
  document.querySelector('.metrics').insertAdjacentHTML('afterend',`
    <section class="panel" id="cpComparison" hidden aria-labelledby="fxCompareTitle">
      <div class="cp-heading"><h2 id="fxCompareTitle">Comparació de bigues</h2>
      <div><button id="cpCSV">Exporta CSV</button><button id="cpRemove">Treu la referència</button></div></div>
      <table><thead><tr>${columns.map(v=>'<th scope="col">'+v+'</th>').join('')}</tr></thead><tbody></tbody></table>
      <p id="cpDifference"></p><p id="cpCritical"></p><p class="cp-foot" id="fxCompareNote"></p>
    </section>`);
  const rows=['cp-ref','cp-live'].map(name=>{
    const row=$('cpComparison').querySelector('tbody').insertRow();
    const th=document.createElement('th');
    th.scope='row';th.className=name;row.append(th);
    columns.slice(1).forEach(name=>row.insertCell().dataset.label=name);
    return row.cells;
  });
  const title=(m,i)=>(i?'Actual':'Referència')+' · '+m.m.name;
  const size=m=>m.L+' · '+m.b+' × '+m.h;
  const state=r=>(r.key?r.key+' · ':'')+r.phase;
  function fill(i,{model:m,r}) {
    [title(m,i),size(m),state(r),fmt(r.F,2),fmt(r.delta,5),fmt(r.stress,2),fmt(100*r.strain,4),fmt(m.k,2)]
      .forEach((v,j)=>{if(rows[i][j].textContent!==v) rows[i][j].textContent=v;});
  }
  const left=87,right=640,top=40,bottom=307;
  const plot=t=>left+(right-left)*t;
  const x=(m,p)=>plot(scale.project(p*scale.extent(m)));
  const y=(m,F)=>bottom-(bottom-top)*scale.ordinate(m,F)/scale.ymax;
  const line=(x1,y1,x2,y2,c='#d4e2eb',dash='')=>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-dasharray="${dash}" stroke-width="1.5"/>`;
  const text=(x,y,t,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}" fill="#28495a" font-size="15">${t}</text>`;
  function trace(m,a,b,color,dash='',cycle=null) {
    const steps=scale.breaks(m,a,b);
    let path='';
    const add=p=>{
      const F=cycle?cycle.peak*(p-a)/(b-a):m.forceAt(p);
      path+=(path?'L':'M')+x(m,p).toFixed(3)+' '+y(m,F).toFixed(3)+' ';
    };
    add(a);
    for(let i=1;i<steps.length;i++) {
      const n=cycle || steps[i]<=m.limit?1:42;
      for(let j=1;j<=n;j++) add(steps[i-1]+(steps[i]-steps[i-1])*j/n);
    }
    return `<path d="${path}" fill="none" stroke="${color}" stroke-width="${dash?3:4}" stroke-dasharray="${dash}" stroke-linejoin="round"/>`;
  }
  function draw() {
    const {model:m}=get(),a=ref(),force=forceMode();
    const chart=$('chart');
    $('cpSave').hidden=guided || !!saved;
    $('cpGuided').hidden=!guided || !!first;
    $('cpSwitch').hidden=!(guided?first:saved);
    $('singleTrial').setAttribute('aria-pressed',!a);
    $('bothTrials').setAttribute('aria-pressed',!!a);
    $('cpTeaching').setAttribute('aria-pressed',!linear);
    $('cpReal').setAttribute('aria-pressed',linear);
    $('cpComparison').hidden=$('cpKeys').hidden=!a;
    $('cpRemove').hidden=guided;
    $('chartTitle').textContent=force?'Força – fletxa':'Tensió – deformació';
    chart.setAttribute('aria-label',$('chartTitle').textContent+(a?' · Comparació de dues bigues':''));
    scale=flexionScale(a?[m,a.model]:[m],force,linear);
    let grid='',paths='',points='';
    for(let i=0;i<=5;i++) {
      const t=i/5,v=scale.inverse(t),vY=scale.ymax*t,py=bottom-(bottom-top)*t;
      grid+=line(plot(t),top,plot(t),bottom)+text(plot(t),bottom+23,i?fmt(v,v<.1?4:v<1?3:2):'0');
      grid+=line(left,py,right,py)+text(left-7,py+5,i?fmt(vY,scale.ymax<10?2:scale.ymax<100?1:0):'0','end');
    }
    grid+=line(left,top,left,bottom,'#658294')+line(left,bottom,right,bottom,'#658294')+
      text((left+right)/2,364,force?'Fletxa central δ (mm)':'Deformació aparent ε (%)')+
      `<text transform="translate(16 173) rotate(-90)" text-anchor="middle" fill="#28495a" font-size="15">${force?'Força central F (N)':'Tensió nominal σ (MPa)'}</text>`;
    const bands=[[0,Math.min(1,m.limit),'#12816e','Tram elàstic']];
    if(m.limit<1) bands.push([m.limit,1,'#b06913','Tram postelàstic']);
    $('cpLegend').hidden=!!a;
    $('cpLegend').innerHTML=bands.map(([, ,c,name])=>`<span style="--phase:${c}">${name}</span>`).join('');
    for(const [u,v,c] of bands) {
      if(!a) grid+=`<rect x="${x(m,u)}" y="${top}" width="${x(m,v)-x(m,u)}" height="${bottom-top}" fill="${c}" opacity=".085"/>`;
      paths+=trace(m,u,v,a?'#00768d':c);
    }
    if(a) {
      const {model:b,r,cycle}=a;
      paths+=trace(b,0,1,'#ad3268','8 5');
      if(cycle) paths+=trace(b,cycle.residual,cycle.start,'#ad3268','4 3',cycle);
      paths+=`<path transform="translate(${x(b,r.p)} ${y(b,r.F)})" d="M0 -13 L13 0 0 13 -13 0 Z" fill="#ad3268" stroke="white" stroke-width="2"/>`;
      [b,m].forEach((beam,i)=>$('cpKeys').children[i].textContent=title(beam,i)+' · '+size(beam)+' mm');
      fill(0,a);
      const ratio=m.k/b.k;
      $('cpCritical').textContent='Rigidesa inicial · k actual / k de referència = '+fmt(ratio,ratio<.01?6:3)+
        '. A igual força, la biga més rígida té menys fletxa dins el tram elàstic.';
      $('fxCompareNote').textContent=(guided?'La primera lectura queda fixada. ':'Exporta les lectures abans de sortir del laboratori. ')+
        'La màquina, les lletres i la secció corresponen a la biga actual. Les mides indiquen L · b × h.';
    }
    $('cpPoints').replaceChildren();
    let prev=left-38;
    m.marks.forEach(({p,key,name},i)=>{
      const cx=x(m,p),cy=y(m,m.forceAt(p));
      const bx=Math.max(prev+38,Math.min(right-38*(m.marks.length-1-i),cx));
      prev=bx;
      points+=`<g data-index="${i}"><title>${name} · ${fmt(m.forceAt(p),2)} N · ${fmt(p*m.maxD,5)} mm</title>
        ${line(bx,33,cx,cy,'#6c8492','4 4')}<circle cx="${cx}" cy="${cy}" r="5" fill="#26465a" stroke="white" stroke-width="2"/>
        <circle cx="${bx}" cy="20" r="14" fill="white" stroke="#9ebbc9"/>${text(bx,25,key)}</g>`;
      const btn=document.createElement('button');
      btn.textContent=key;btn.title=key+' · '+name;btn.setAttribute('aria-label',btn.title);
      btn.onclick=()=>seek(p);$('cpPoints').append(btn);
    });
    chart.innerHTML=grid+paths+points+`<g id="cpPath" pointer-events="none"></g>
      <path id="cpLines" stroke="#a95012" stroke-dasharray="5 4" stroke-width="1.6" fill="none" pointer-events="none"/>
      <circle id="cpDot" r="7" stroke="white" stroke-width="2.5" fill="#ed791e" pointer-events="none"/>`;
    lastCycle=undefined;
  }
  function update({model:m,r,cycle,playing}) {
    const a=ref(),cx=x(m,r.p),cy=y(m,r.F);
    if(lastCycle!==cycle) {
      lastCycle=cycle;
      $('cpPath').innerHTML=cycle?trace(m,cycle.residual,cycle.start,'#74429f','7 4',cycle)+
        `<circle cx="${x(m,cycle.residual)}" cy="${bottom}" r="6" fill="#74429f" stroke="white" stroke-width="2"/>`:'';
      $('cpGuide').textContent=(a?'Rombe rosa · referència. Punt taronja · biga actual. ':'Tria una lletra o clica la corba. ')+
        (cycle?'Traç violeta · descàrrega i recàrrega. ':'')+
        (linear?'Escala lineal.':'L’escala didàctica redistribueix els trams. Calcula pendents amb les lectures.');
    }
    $('cpDot').setAttribute('cx',cx);$('cpDot').setAttribute('cy',cy);
    $('cpLines').setAttribute('d',`M${left} ${cy} H${cx} V${bottom}`);
    $('cpPhase').textContent=state(r);
    $('cpCoords').textContent=forceMode()?'δ = '+fmt(r.delta,5)+' mm · F = '+fmt(r.F,2)+' N':
      'ε = '+fmt(r.strain*100,4)+' % · σ = '+fmt(r.stress,2)+' MPa';
    for(const btn of $('cpPoints').children) btn.setAttribute('aria-pressed',btn.textContent===r.key);
    if(!a) return;
    fill(1,{model:m,r});
    const diff=(v,n)=>(v>0?'+':'')+fmt(v,n);
    $('cpDifference').textContent='Actual − referència · '+(forceMode()?
      diff(r.F-a.r.F,2)+' N · '+diff(r.delta-a.r.delta,5)+' mm':
      diff(r.stress-a.r.stress,2)+' MPa · '+diff((r.strain-a.r.strain)*100,4)+' punts percentuals');
    $('cpCSV').disabled=playing;
  }
  function refresh() {draw();render();}
  $('mode').onchange=refresh;
  $('cpTeaching').onclick=()=>{linear=false;refresh();};
  $('cpReal').onclick=()=>{linear=true;refresh();};
  $('cpSave').onclick=()=>{
    pause();
    const {model,r,cycle}=get();
    saved={model,r,cycle:cycle?{...cycle}:null};
    show=true;refresh();$('singleTrial').focus({preventScroll:true});
  };
  $('singleTrial').onclick=()=>{show=false;refresh();};
  $('bothTrials').onclick=()=>{show=true;refresh();};
  $('cpRemove').onclick=()=>{saved=null;show=false;refresh();$('cpSave').focus({preventScroll:true});};
  $('chart').onclick=e=>{
    const {model:m}=get(),tag=e.target.closest('[data-index]');
    if(tag) return seek(m.marks[+tag.dataset.index].p);
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform($('chart').getScreenCTM().inverse());
    if(pt.x<left || pt.x>right || pt.y<top || pt.y>bottom) return;
    const p=scale.inverse((pt.x-left)/(right-left))/scale.extent(m);
    if(p<=1+1e-9) seek(p);
    else $('cpStatus').textContent='La biga actual acaba abans d’aquest valor. Tria un punt de la corba blava.';
  };
  $('cpCSV').onclick=()=>{
    const num=v=>v.toFixed(7).replace('.',',');
    const data=[['Biga','Material','L (mm)','b (mm)','h (mm)',...columns.slice(2),'Reacció per suport (N)','Moment màxim (N·m)','I (mm⁴)'],
      ...[ref(),get()].map(({model:m,r},i)=>[i?'Actual':'Referència',m.m.name,m.L,m.b,m.h,state(r),
        ...[r.F,r.delta,r.stress,r.strain*100,m.k,r.R,r.M,m.I].map(num)])];
    const link=document.createElement('a');
    link.download='THOSMATERIAL-flexio.csv';
    link.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(row=>row.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  function guide(enabled,task) {
    if(!enabled && !guided) return;
    if(enabled && !guided) previous={show,mode:$('mode').value};
    guided=enabled;first=null;
    if(enabled && task) {
      const [id,L,h,target,,b=h]=task,model=build(id,L,b,h);
      first={model,r:model.reading(model.target(target)),cycle:null};
    }
    if(!enabled) $('mode').value=previous.mode;
    show=enabled?!!first:previous.show;
    refresh();
  }
  return {draw,update,guide,visible:()=>!!ref()};
}
