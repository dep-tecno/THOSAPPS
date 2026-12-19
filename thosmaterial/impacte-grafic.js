'use strict';

function initImpactChart({get,render,pause,seek,buildTask,fmt}) {
  const $=id=>document.getElementById(id);
  let saved=null,guided=false,first=null,show=false,previous=null,linear=false;
  let x,y,inverse,field;
  const reference=()=>guided?first:saved;
  const ref=()=>show?reference():null;

  $('chartTitle').outerHTML=`<div class="cp-heading"><h2 id="chartTitle"></h2>
    <div role="group" aria-label="Escala dels eixos"><button id="cpTeaching">Didàctica</button><button id="cpReal">Lineal</button></div></div>
    <div class="cp-compare-tools"><select id="mode" aria-label="Magnituds de la gràfica">
      <option value="energy">Energia absorbida</option><option value="kinetic">Energia cinètica</option>
      <option value="potential">Energia potencial</option><option value="angle">Angle del pèndol</option></select>
      <button id="cpSave">Fixa la referència</button>
      <div id="cpSwitch" role="group" aria-label="Lectures visibles" hidden>
        <button id="singleTrial">Actual</button><button id="bothTrials">Compara</button>
      </div><span id="cpGuided" hidden>Registra la primera lectura per fixar-la.</span></div>
    <div id="cpKeys" hidden><span class="cp-ref"></span><span class="cp-live"></span></div>`;
  $('chartExplanation').removeAttribute('aria-live');
  $('chartExplanation').innerHTML='<span id="cpPhase"></span><span id="cpCoords"></span>';
  document.querySelector('.chart-legend').outerHTML=`<div id="cpLegend"></div>
    <div id="cpPoints" role="group" aria-label="Punts del cicle"></div><p class="cp-foot" id="cpGuide"></p>`;
  const columns=['Mostra','Punt','Secció (mm²)','E inicial (J)','Angle (°)','E abs. (J)','J/cm²','Estat'];
  document.querySelector('.metrics').insertAdjacentHTML('afterend',`
    <section class="panel" id="cpComparison" hidden aria-labelledby="ipCompareTitle">
      <div class="cp-heading"><h2 id="ipCompareTitle">Comparació de lectures</h2>
        <div><button id="cpCSV">Exporta CSV</button><button id="cpRemove">Treu la referència</button></div></div>
      <table><thead><tr>${columns.map(v=>'<th scope="col">'+v+'</th>').join('')}</tr></thead><tbody></tbody></table>
      <p id="cpDifference"></p><p id="cpCritical"></p>
      <p class="cp-foot">L’angle negatiu indica el costat de sortida. L’índex per secció només s’indica quan hi ha ruptura. Exporta les dues lectures abans de sortir del laboratori.</p>
    </section>`);
  const rows=['cp-ref','cp-live'].map(name=>{
    const row=$('cpComparison').querySelector('tbody').insertRow(),th=document.createElement('th');
    th.scope='row';th.className=name;row.append(th);
    columns.slice(1).forEach(name=>row.insertCell().dataset.label=name);
    return row.cells;
  });
  const title=(m,i)=>(i?'Actual':'Referència')+' · '+m.name;
  const details=m=>m.control?' · Cas fix':
    (m.empty?'':' · '+m.cfg.temp+' °C · '+fmt(m.area,1)+' mm²')+
    ' · '+m.cfg.mass+' kg · '+fmt(m.cfg.length,2)+' m · '+m.cfg.alpha+'° · Pèrdues '+m.cfg.loss+' %';
  const columnsText={energy:'Energia absorbida (J)',kinetic:'Energia cinètica (J)',potential:'Energia potencial (J)',angle:'Angle respecte de la vertical (°)'};
  const plot=(t,a,b)=>a+(b-a)*t;
  function fill(i,{model:m,r}) {
    [title(m,i),r.key||fmt(100*r.p,1)+' %',m.empty||m.control?'—':fmt(m.area,1),fmt(m.initial),fmt(r.angle),
      fmt(r.energy),r.index==null?'—':fmt(r.index),r.phase].forEach((v,j)=>{if(rows[i][j].textContent!==v) rows[i][j].textContent=v;});
  }
  const left=87,right=640,top=39,bottom=307;
  const line=(x1,y1,x2,y2,c='#d4e2eb',dash='')=>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-dasharray="${dash}" stroke-width="1.5"/>`;
  const text=(x,y,t,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}" fill="#28495a" font-size="15">${t}</text>`;
  const palette=['#137b99','#137b99','#bf6a10','#12816e'];
  function trace(m,other) {
    let output='';
    for(let i=1;i<impactPoints.length;i++) {
      const a=impactPoints[i-1].p,b=impactPoints[i].p;
      let d='';
      for(let j=0;j<=60;j++) {
        const p=j===60?b:plot(j/60,a,b);
        d+=(j?'L':'M')+x(p).toFixed(2)+' '+y(m.reading(p)[field]).toFixed(2)+' ';
      }
      const color=other?'#ad3268':ref()?'#00768d':palette[i-1];
      output+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="${other?3:4}" stroke-dasharray="${other?'8 5':'none'}" stroke-linecap="round"/>`;
    }
    return output;
  }
  function draw() {
    const {model:m}=get(),a=ref(),chart=$('chart');
    field=$('mode').value;
    $('cpSave').hidden=guided || !!saved;
    $('cpGuided').hidden=!guided || !!first;
    $('cpSwitch').hidden=!reference();
    $('singleTrial').setAttribute('aria-pressed',!a);
    $('bothTrials').setAttribute('aria-pressed',!!a);
    $('cpTeaching').setAttribute('aria-pressed',!linear);
    $('cpReal').setAttribute('aria-pressed',linear);
    $('cpComparison').hidden=$('cpKeys').hidden=!a;
    $('cpRemove').hidden=guided;
    const angle=field==='angle',ms=a?[m,a.model]:[m];
    $('chartTitle').textContent=$('mode').selectedOptions[0].textContent;
    chart.setAttribute('aria-label',$('chartTitle').textContent+' segons el progrés del cicle');
    const bound=1.09*Math.max(1,...ms.map(v=>angle?v.cfg.alpha:field==='energy'?v.absorbed:v.initial));
    const ymin=angle?-bound:0;
    const edge=linear?.48:.35;
    function project(t,from,to) {
      if(t<from) return t*to/from;
      if(t>1-from) return 1-(1-t)*to/from;
      return to+(t-from)*(1-2*to)/(1-2*from);
    }
    x=p=>plot(project(p,.48,edge),left,right);
    inverse=c=>project((c-left)/(right-left),edge,.48);
    y=v=>plot((v-ymin)/(bound-ymin),bottom,top);
    let grid='',marks='';
    const labels=linear?[0,.2,.4,.6,.8,1]:[0,.24,.48,.52,.76,1];
    grid+=`<rect x="${x(.48)}" y="${top}" width="${x(.52)-x(.48)}" height="${bottom-top}" fill="#f3ac55" opacity=".16"/>`;
    for(const p of labels) grid+=line(x(p),top,x(p),bottom)+text(x(p),bottom+23,Math.round(p*100)+' %');
    const count=angle?6:5;
    for(let i=0;i<=count;i++) {
      const v=plot(i/count,ymin,bound);
      grid+=line(left,y(v),right,y(v))+text(left-7,y(v)+5,fmt(v,bound<10?2:1),'end');
    }
    grid+=line(left,top,left,bottom,'#658294')+line(left,y(0),right,y(0),'#658294')+
      text((left+right)/2,364,'Progrés del cicle (%)')+
      `<text transform="translate(16 173) rotate(-90)" text-anchor="middle" fill="#28495a" font-size="15">${columnsText[field]}</text>`;
    let curves=trace(m,false);
    if(a) {
      curves+=trace(a.model,true);
      curves+=`<path transform="translate(${x(a.r.p)} ${y(a.r[field])})" d="M0 -13 L13 0 0 13 -13 0 Z" fill="#ad3268" stroke="white" stroke-width="2"/>`;
      [a.model,m].forEach((model,i)=>$('cpKeys').children[i].textContent=title(model,i)+details(model));
      fill(0,a);
    }
    $('cpLegend').hidden=!!a;
    $('cpLegend').innerHTML=`<span style="--phase:#137b99">Descens</span><span style="--phase:#bf6a10">${m.empty?'Pas central':'Impacte'}</span><span style="--phase:#12816e">Tram final</span>`;
    $('cpPoints').replaceChildren();
    impactPoints.forEach(({p,key,label},i)=>{
      const r=m.reading(p),cx=x(p),cy=y(r[field]),bx=left+(right-left)*i/4;
      const title=m.empty && (key==='B'||key==='C')?'Pas central':label;
      const button=document.createElement('button');
      button.textContent=key;button.title=key+' · '+title;button.setAttribute('aria-label',button.title);
      button.onclick=()=>seek(p);button.dataset.position=p;$('cpPoints').append(button);
      marks+=`<g data-index="${i}"><title>${title} · ${fmt(r[field])} ${angle?'°':'J'}</title>
        ${line(bx,32,cx,cy,'#6c8492','4 4')}<circle cx="${cx}" cy="${cy}" r="5" fill="#26465a" stroke="white" stroke-width="2"/>
        <circle cx="${bx}" cy="17" r="14" fill="white" stroke="#9ebbc9"/>${text(bx,22,key)}</g>`;
    });
    chart.innerHTML=grid+curves+marks+`<path id="cpLines" stroke="#a95012" stroke-dasharray="5 4" stroke-width="1.6" fill="none" pointer-events="none"/>
      <circle id="cpDot" r="7" stroke="white" stroke-width="2.5" fill="#ed791e" pointer-events="none"/>`;
    $('cpGuide').textContent=(a?'Rombe rosa · referència. Punt taronja · actual. ':'Tria una lletra o clica el gràfic. ')+
      (linear?'Progrés lineal.':'Tram B–C ampliat per veure el contacte.')+' El progrés no mesura el temps.';
  }
  function update({model:m,r,playing}) {
    const a=ref(),cx=x(r.p),cy=y(r[field]);
    $('cpDot').setAttribute('cx',cx);$('cpDot').setAttribute('cy',cy);
    $('cpLines').setAttribute('d',`M${left} ${cy} H${cx} V${y(0)}`);
    $('cpPhase').textContent=(r.key?r.key+' · ':'')+r.phase;
    $('cpCoords').textContent='θ = '+fmt(r.angle)+'° · '+fmt(r.h,3)+' m · '+fmt(r.speed)+' m/s';
    $('cpPoints').dataset.position=r.p;
    for(const b of $('cpPoints').children) b.setAttribute('aria-pressed',b.textContent===r.key);
    if(!a) return;
    fill(1,{model:m,r});
    const diff=v=>(v>0?'+':'')+fmt(v);
    const change=field==='angle'?diff(r.angle-a.r.angle)+'°':diff(r[field]-a.r[field])+' J';
    $('cpDifference').textContent='Actual − referència · '+$('chartTitle').textContent+' · '+change+
      (field==='energy'?' · Angle '+diff(r.angle-a.r.angle)+'°':' · Energia absorbida '+diff(r.energy-a.r.energy)+' J');
    $('cpCritical').textContent=a.r.key==='B' && r.key==='B'?
      'Abans del cop · Velocitat de referència '+fmt(a.r.speed,3)+' m/s · Actual '+fmt(r.speed,3)+' m/s.':
      a.r.p<.52 || r.p<.52?'Completa el pas pel centre abans de comparar els resultats.':
      m.control || a.model.control?'El cas de control té una resposta fixa independent del material.':
      m.empty || a.model.empty?'En buit, la caiguda d’energia mecànica mesura les pèrdues del banc.':
      m.rebound || a.model.rebound?'Sense ruptura no es pot comparar l’energia de trencament de les dues provetes.':
      m.area!==a.model.area?'Les seccions són diferents. Compara també els J/cm².':
      'Comprova la geometria, la temperatura i les condicions del cop abans d’atribuir el canvi al material.';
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
    if(tag) return seek(impactPoints[+tag.dataset.index].p);
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform($('chart').getScreenCTM().inverse());
    if(pt.x>=left && pt.x<=right && pt.y>=top && pt.y<=bottom) seek(inverse(pt.x));
  };
  $('cpCSV').onclick=()=>{
    const num=v=>v==null?'':v.toFixed(6).replace('.',',');
    const data=[['Mostra','Material','Mode','Estat','Punt','Progrés (%)','Massa (kg)','Radi (m)','Angle inicial (°)','Pèrdues (%)','Temperatura (°C)','Gruix (mm)','Entalla (mm)','Secció (mm²)','Angle (°)','Alçada (m)','Velocitat (m/s)','E inicial (J)','E potencial (J)','E cinètica (J)','E temporal (J)','E perduda (J)','E absorbida (J)','Índex (J/cm²)'],
      ...[ref(),get()].map(({model:m,r},i)=>{
        const c=m.cfg,material=!m.control&&!m.empty;
        return [i?'Actual':'Referència',m.name,c.mode,r.phase,r.key||'',
          ...[r.p*100,c.mass,c.length,c.alpha,c.loss,material?c.temp:null,material?c.width:null,material?c.notch:null,material?m.area:null,
            r.angle,r.h,r.speed,m.initial,r.potential,r.kinetic,r.stored,r.losses,r.energy,r.index].map(num)];
      })];
    const link=document.createElement('a');
    link.download='THOSMATERIAL-impacte.csv';
    link.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(row=>row.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  function guide(enabled,task) {
    if(!enabled && !guided) return;
    if(enabled && !guided) previous={show,mode:$('mode').value};
    guided=enabled;first=null;
    if(enabled && task) {
      const model=buildTask(task),p=model.target(task[3]);
      first={model,r:model.reading(p)};
    }
    if(!enabled) $('mode').value=previous.mode;
    show=enabled?!!first:previous.show;
    refresh();
  }
  return {draw,update,guide,visible:()=>!!ref()};
}
