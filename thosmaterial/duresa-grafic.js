'use strict';

function initHardnessChart({get,render,pause,seek,buildTask,fmt,showResult}) {
  const $=id=>document.getElementById(id);
  let saved=null,guided=false,first=null,show=false,previous=null,linear=false;
  let x,y,paths=[];
  const reference=()=>guided?first:saved;
  const ref=()=>show?reference():null;
  const depth=()=>$('mode').value==='depth';
  $('chartTitle').outerHTML=`<div class="cp-heading"><h2 id="chartTitle"></h2>
    <div role="group" aria-label="Escala dels eixos"><button id="cpTeaching">Didàctica</button><button id="cpReal">Lineal</button></div></div>
    <div class="cp-compare-tools"><select id="mode" aria-label="Magnituds de la gràfica">
      <option value="depth">F – h</option><option value="cycle">F – progrés</option></select>
      <button id="cpSave">Fixa la referència</button>
      <div id="cpSwitch" role="group" aria-label="Lectures visibles" hidden>
        <button id="singleTrial">Actual</button><button id="bothTrials">Compara</button>
      </div><span id="cpGuided" hidden>Registra la primera lectura per fixar-la.</span></div>
    <div id="cpKeys" hidden><span class="cp-ref"></span><span class="cp-live"></span></div>`;
  $('chartExplanation').removeAttribute('aria-live');
  $('chartExplanation').innerHTML='<span id="cpPhase"></span><span id="cpCoords"></span>';
  document.querySelector('.chart-legend').outerHTML=`<div id="cpLegend"></div>
    <div id="cpPoints" role="group" aria-label="Punts del cicle"></div><p class="cp-foot" id="cpGuide"></p>`;
  const columns=['Mostra','Mètode','Punt','F (N)','h (mm)','F màx. (N)','Mesura (mm)','Resultat'];
  document.querySelector('.metrics').insertAdjacentHTML('afterend',`
    <section class="panel" id="cpComparison" hidden aria-labelledby="hdCompareTitle">
      <div class="cp-heading"><h2 id="hdCompareTitle">Comparació de lectures</h2>
        <div><button id="cpCSV">Exporta CSV</button><button id="cpRemove">Treu la referència</button></div></div>
      <table><thead><tr>${columns.map(v=>'<th scope="col">'+v+'</th>').join('')}</tr></thead><tbody></tbody></table>
      <p id="cpDifference"></p><p id="cpCritical"></p>
      <p class="cp-foot">Mesura en mm · Diàmetre mitjà a Brinell, diagonal mitjana a Vickers o diferència de profunditats a Rockwell. Les corbes són il·lustratives. Exporta les dues lectures abans de sortir del laboratori.</p>
    </section>`);
  const rows=['cp-ref','cp-live'].map(name=>{
    const row=$('cpComparison').querySelector('tbody').insertRow(),th=document.createElement('th');
    th.scope='row';th.className=name;row.append(th);
    columns.slice(1).forEach(name=>row.insertCell().dataset.label=name);
    return row.cells;
  });
  const title=(m,i)=>(i?'Actual':'Referència')+' · '+m.sample.name;
  const label=r=>(r.key?r.key+' · ':'')+r.phase;
  const measured=r=>r.result?.d??r.result?.depth;
  function fill(i,{model:m,r}) {
    [title(m,i),m.scale,r.key||fmt(100*r.p,1)+' %',fmt(r.F,2),fmt(r.h,5),fmt(m.Fmax,2),
      measured(r)!=null?fmt(measured(r),4):'—',showResult(m,r)+(r.result?.provisional?' (provisional)':'')]
      .forEach((v,j)=>{if(rows[i][j].textContent!==v) rows[i][j].textContent=v;});
  }
  const left=87,right=640,top=39,bottom=307;
  const line=(x1,y1,x2,y2,c='#d4e2eb',dash='')=>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-dasharray="${dash}" stroke-width="1.5"/>`;
  const text=(x,y,t,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}" fill="#28495a" font-size="15">${t}</text>`;
  const palette=['#12816e','#12816e','#b97310','#7146a1'];
  function trace(m,other) {
    let output='';
    for(let i=1;i<m.points.length;i++) {
      const a=m.points[i-1].p,b=m.points[i].p;
      let d='';
      for(let j=0;j<=60;j++) {
        const p=j===60?b:a+(b-a)*j/60,r=m.reading(p),cx=x(r),cy=y(r.F);
        d+=(j?'L':'M')+cx.toFixed(2)+' '+cy.toFixed(2)+' ';
        if(!other) paths.push({p,cx,cy});
      }
      const color=other?'#ad3268':ref()?'#00768d':m.probe?palette[0]:palette[i-1];
      output+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="${other?3:4}" stroke-dasharray="${other?'8 5':'none'}" stroke-linecap="round"/>`;
    }
    return output;
  }
  function draw() {
    const {model:m}=get(),a=ref(),chart=$('chart'),byDepth=depth();
    $('cpSave').hidden=guided || !!saved;
    $('cpGuided').hidden=!guided || !!first;
    $('cpSwitch').hidden=!reference();
    $('singleTrial').setAttribute('aria-pressed',!a);
    $('bothTrials').setAttribute('aria-pressed',!!a);
    $('cpTeaching').setAttribute('aria-pressed',!linear);
    $('cpReal').setAttribute('aria-pressed',linear);
    $('cpComparison').hidden=$('cpKeys').hidden=!a;
    $('cpRemove').hidden=guided;
    $('chartTitle').textContent=byDepth?'Força – penetració':'Cicle de càrrega';
    chart.setAttribute('aria-label',$('chartTitle').textContent+(a?' · Dues mostres':''));
    const maxH=Math.max(m.peak,a?.model.peak||0),maxF=Math.max(m.Fmax,a?.model.Fmax||0);
    // Expandim forces petites i el tram de retorn pròxim a la fondària
    // màxima amb una mateixa projecció per a les dues mostres.
    const project=t=>linear?t:1-Math.sqrt(Math.max(0,1-t));
    x=r=>left+(right-left)*(byDepth?project(r.h/maxH):r.p);
    y=F=>bottom-(bottom-top)*(linear?F/maxF:Math.sqrt(F/maxF));
    let grid='',marks='';
    for(let i=0;i<=5;i++) {
      const t=i/5,v=byDepth?maxH*(linear?t:1-(1-t)**2):100*t,F=maxF*(linear?t:t*t);
      const px=left+(right-left)*t,py=bottom-(bottom-top)*t;
      grid+=line(px,top,px,bottom)+text(px,bottom+23,i?fmt(v,byDepth?(maxH<.1?5:4):0):'0');
      grid+=line(left,py,right,py)+text(left-7,py+5,i?fmt(F,maxF>1000?0:1):'0','end');
    }
    grid+=line(left,top,left,bottom,'#658294')+line(left,bottom,right,bottom,'#658294')+
      text((left+right)/2,364,byDepth?'Penetració h (mm)':'Progrés del cicle (%)')+
      '<text transform="translate(16 173) rotate(-90)" text-anchor="middle" fill="#28495a" font-size="15">Força F (N)</text>';
    paths=[];
    let curves=trace(m,false);
    if(a) {
      curves+=trace(a.model,true);
      curves+=`<path transform="translate(${x(a.r)} ${y(a.r.F)})" d="M0 -13 L13 0 0 13 -13 0 Z" fill="#ad3268" stroke="white" stroke-width="2"/>`;
      [a.model,m].forEach((model,i)=>$('cpKeys').children[i].textContent=title(model,i)+' · '+model.scale);
      fill(0,a);
    }
    $('cpLegend').hidden=!!a;
    $('cpLegend').innerHTML='<span style="--phase:#12816e">Càrrega</span>'+(m.probe?'':'<span style="--phase:#b97310">Manteniment</span><span style="--phase:#7146a1">Descàrrega</span>');
    $('cpPoints').replaceChildren();
    m.points.forEach(({p,key,label},i)=>{
      const r=m.reading(p),cx=x(r),cy=y(r.F),bx=left+(right-left)*i/4;
      const button=document.createElement('button');
      button.textContent=key;button.title=key+' · '+label;button.setAttribute('aria-label',button.title);
      button.onclick=()=>seek(p);button.dataset.position=p;$('cpPoints').append(button);
      marks+=`<g data-index="${i}"><title>${label} · ${fmt(r.F,2)} N · ${fmt(r.h,5)} mm</title>
        ${line(bx,32,cx,cy,'#6c8492','4 4')}<circle cx="${cx}" cy="${cy}" r="5" fill="#26465a" stroke="white" stroke-width="2"/>
        <circle cx="${bx}" cy="17" r="14" fill="white" stroke="#9ebbc9"/>${text(bx,22,key)}</g>`;
    });
    chart.innerHTML=grid+curves+marks+`<path id="cpLines" stroke="#a95012" stroke-dasharray="5 4" stroke-width="1.6" fill="none" pointer-events="none"/>
      <circle id="cpDot" r="7" stroke="white" stroke-width="2.5" fill="#ed791e" pointer-events="none"/>`;
    $('cpGuide').textContent=(a?'Rombe rosa · referència. Punt taronja · actual. ':byDepth&&!m.probe?'B i C coincideixen. Tria F – progrés per veure el manteniment. ':'Tria una lletra o clica el traç. ')+
      (linear?'Escala lineal.':'Escala didàctica no lineal. Llegeix els valors numèrics.');
  }
  function update({model:m,r,playing}) {
    const a=ref(),cx=x(r),cy=y(r.F);
    $('cpDot').setAttribute('cx',cx);$('cpDot').setAttribute('cy',cy);
    $('cpLines').setAttribute('d',`M${left} ${cy} H${cx} V${bottom}`);
    $('cpPhase').textContent=label(r);
    $('cpCoords').textContent='h = '+fmt(r.h,5)+' mm · F = '+fmt(r.F,2)+' N';
    $('cpPoints').dataset.position=r.p;
    for(const b of $('cpPoints').children) b.setAttribute('aria-pressed',b.textContent===r.key);
    if(!a) return;
    fill(1,{model:m,r});
    const diff=(v,n)=>(v>0?'+':'')+fmt(v,n);
    $('cpDifference').textContent='Actual − referència · '+diff(r.F-a.r.F,2)+' N · '+diff(r.h-a.r.h,5)+' mm';
    $('cpCritical').textContent=a.r.result?.provisional || r.result?.provisional?'Mesura provisional. Alinea les guies de les dues empremtes abans de comparar els índexs.':
      a.model.method!==m.method?'Mètodes o escales diferents. No restis ni converteixis els índexs de duresa.':
      m.probe?'Compara les forces amb la mateixa penetració o les penetracions amb la mateixa força.':
      a.model.scale!==m.scale?'Han canviat les condicions de l’assaig. Compara les mesures i revisa la càrrega i la geometria.':
      a.r.result?.valid && r.result?.valid?'Diferència de duresa · '+diff(r.result.value-a.r.result.value,1)+' '+m.scale:
      'Per comparar dureses calen dues lectures finals vàlides. Si has fixat un punt intermedi, compara la força i la penetració.';
    $('cpCSV').disabled=playing;
  }
  function refresh(){draw();render();}
  $('mode').onchange=refresh;
  $('cpTeaching').onclick=()=>{linear=false;refresh();};
  $('cpReal').onclick=()=>{linear=true;refresh();};
  $('cpSave').onclick=()=>{
    pause();saved=get();show=true;refresh();$('singleTrial').focus({preventScroll:true});
  };
  $('singleTrial').onclick=()=>{show=false;refresh();};
  $('bothTrials').onclick=()=>{show=true;refresh();};
  $('cpRemove').onclick=()=>{saved=null;show=false;refresh();$('cpSave').focus({preventScroll:true});};
  $('chart').onclick=e=>{
    const tag=e.target.closest('[data-index]');
    if(tag) return seek(get().model.points[+tag.dataset.index].p);
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform($('chart').getScreenCTM().inverse());
    const dist=q=>(q.cx-pt.x)**2+(q.cy-pt.y)**2;
    const best=paths.reduce((a,b)=>dist(a)<dist(b)?a:b);
    if(dist(best)<36**2) seek(best.p);
  };
  $('cpCSV').onclick=()=>{
    const num=v=>v==null?'':v.toFixed(6).replace('.',',');
    const data=[['Mostra','Material','Mètode','Fase','Progrés (%)','F (N)','h (mm)','F màx. (N)','d1 (mm)','d2 (mm)','Mesura (mm)','Resultat','Estat'],
      ...[ref(),get()].map(({model:m,r,pair},i)=>[i?'Actual':'Referència',m.sample.name,m.scale,label(r),
        ...[r.p*100,r.F,r.h,m.Fmax,pair?.[0],pair?.[1],measured(r),r.result?.valid?r.result.value:null].map(num),
        r.result?(r.result.provisional?'Provisional · guies desalineades':r.result.valid?'Lectura simulada':'Fora de rang'):'Sense índex'])];
    const link=document.createElement('a');
    link.download='THOSMATERIAL-duresa.csv';
    link.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(row=>row.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  function guide(enabled,task) {
    if(!enabled && !guided) return;
    if(enabled && !guided) previous={show,mode:$('mode').value};
    guided=enabled;first=null;
    if(enabled && task) {
      const model=buildTask(task),p=model.target(task[3]),pair=model.optical && p===1?model.dimensions:null;
      first={model,r:model.reading(p,pair),pair};
    }
    if(!enabled) $('mode').value=previous.mode;
    show=enabled?!!first:previous.show;
    refresh();
  }
  return {draw,update,guide,visible:()=>!!ref()};
}
