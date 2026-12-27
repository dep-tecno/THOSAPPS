'use strict';

// Sèries amb unitats físiques. Cada fila conserva el seu muntatge, encara que
// l'alumne canviï de laboratori o reobri el fitxer dies després.
const informeQuadern=(()=>{
  const axes={
    traccio:['ΔL (mm)','F (kN)'],compressio:['Escurçament (mm)','F (kN)'],
    flexio:['Fletxa (mm)','F (N)'],torsio:['Gir (°)','T (N·m)'],
    duresa:['Penetració (mm)','F (N)'],impacte:['Recorregut (%)','E cinètica (J)']
  };
  function record(lab,setup,snap) {
    const tensile=lab==='traccio',model=tensile?m:snap.model,cycle=tensile?release:snap.cycle;
    const pos=tensile?eps:snap.p??snap.r.p;
    const end=cycle?.start??pos;
    const keys=tensile?model.anchors:(model.marks||model.points||[]).map(v=>v.p);
    const steps=new Set(Array.from({length:37},(_,i)=>end*(i/36)));
    for(const v of keys) if(v>=0 && v<=end) steps.add(v);
    if(lab==='impacte') for(let i=0;i<=8;i++) if(.48+i*.005<=end) steps.add(.48+i*.005);
    function pair(p,c) {
      if(tensile) return [p*length0,(c?c.stress:stressAt(p))*area()/1000];
      const r=model.reading(p,c);
      switch(lab) {
        case 'compressio': return [r.shortening,r.force];
        case 'flexio': return [r.delta,r.F];
        case 'torsio': return [r.angle,r.T];
        case 'duresa': return [r.h,r.F];
        case 'impacte': return [100*p,r.kinetic];
      }
    }
    const xy=[];
    for(const p of [...steps].sort((a,b)=>a-b)) {
      if(lab==='compressio' && (model.brittle || model.wood) && p===model.failure)
        xy.push([model.L*model.maxStrain*p,model.stressAt(p,true)*model.area/1000]);
      xy.push(pair(p));
    }
    if(cycle) {
      const unloaded=tensile?cycle.at(0):{...cycle,phase:'unloaded',fraction:0};
      xy.push(pair(cycle.residual,unloaded));
      if(cycle.phase==='reloaded') xy.push(pair(pos,tensile?cycle.at(1):cycle));
    }
    if(tensile && pos===model.end) xy.push([pos*length0,0]);
    return {setup,date:new Date().toISOString(),xy:xy.map(pt=>pt.map(n=>Number(n.toPrecision(6))))};
  }
  function valid(records,n) {
    return Array.isArray(records) && records.length===n && records.every(r=>r===null ||
      (typeof r.setup==='string' && r.setup.length<=500 && typeof r.date==='string' && r.date.length<=32 &&
       Number.isFinite(Date.parse(r.date)) && Array.isArray(r.xy) && r.xy.length>0 && r.xy.length<=64 &&
       r.xy.every(pt=>Array.isArray(pt) && pt.length===2 && pt.every(v=>Number.isFinite(v) && Math.abs(v)<1e10))));
  }
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const fmt=n=>n.toLocaleString('ca-ES',{maximumSignificantDigits:5});
  const date=d=>new Date(d).toLocaleDateString('ca-ES',{day:'2-digit',month:'2-digit',year:'numeric'});
  function plots(part,lab) {
    const data=part.records||[],pts=data.flatMap(r=>r?.xy||[]);
    if(!pts.length) return part.rows.length?'<p>El quadern original només conserva les lectures. Repeteix les mesures si vols incloure les corbes.</p>':'';
    const [xLabel,yLabel]=axes[lab],mx=Math.max(...pts.map(v=>v[0]),0)||1,my=Math.max(...pts.map(v=>v[1]),0)||1;
    const point=([x,y])=>[+(56+236*x/mx).toFixed(2),+(113-88*y/my).toFixed(2)];
    return '<div class="graphs">'+data.map((r,i)=>{
      if(!r) return '<figure>Mesura '+(i+1)+' · Sense corba desada</figure>';
      const points=r.xy.map(point),[x,y]=points.at(-1);
      return `<figure><figcaption>Mesura ${i+1} · ${date(r.date)}</figcaption>
        <svg viewBox="0 0 310 144" role="img" aria-label="${yLabel} en funció de ${xLabel}">
        <path d="M56 25H292V113M56 69H292M174 25V113" stroke="#d4e4e6" fill="none"/>
        <path d="M56 25V113H292" fill="none" stroke="#709296"/>
        <g fill="#36525d" font-size="11"><text x="56" y="15">${yLabel}</text><text x="51" y="29" text-anchor="end">${fmt(my)}</text>
        <text x="51" y="124" text-anchor="end">0</text><text x="292" y="129" text-anchor="end">${fmt(mx)}</text>
        <text x="174" y="138" text-anchor="middle">${xLabel}</text></g>
        <polyline points="${points.join(' ')}" fill="none" stroke="#007579" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="${x}" cy="${y}" r="4.3" stroke="#fff" stroke-width="1.5" fill="#dc642a"/></svg></figure>`;
    }).join('')+'</div><small>Escales lineals comunes. La línia representa el model fins al registre i el punt taronja indica la lectura. Els trams curts poden quedar superposats.</small>';
  }
  const style=`
  *{box-sizing:border-box}body{margin:0;background:#e6eff1;font:14px/1.48 "Segoe UI",Arial,sans-serif;color:#193643}
  main{max-width:820px;margin:18px auto;padding:36px 40px;background:white;border-radius:12px;overflow-wrap:anywhere}
  header{border-top:5px solid #087c7b;border-bottom:1px solid #b9d1d6;padding:14px 0}
  .brand,.meta,footer{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
  .brand{letter-spacing:1.2px;font-size:.82em;font-weight:750;color:#006967;text-transform:uppercase}
  .score{border-left:4px solid #e88b41;padding-left:13px;font-weight:700;font-size:1.15em}
  h1{margin:9px 0;font-size:1.85em;line-height:1.2;letter-spacing:-.4px}p{margin:5px 0 9px}
  h2{color:#006967;font-size:1.09em;border-bottom:1px solid #cfe1e4;padding-bottom:5px;margin:20px 0 8px;break-after:avoid}
  .student{white-space:pre-wrap;padding-left:10px;border-left:3px solid #82c5bf}
  .formula{background:#e8f4f3;padding:10px 12px;color:#075254;font-weight:600;border-radius:6px}
  table{width:100%;border-collapse:collapse;font-size:.88em;font-variant-numeric:tabular-nums}
  caption{display:none}th,td{text-align:left;padding:7px 5px;border-bottom:1px solid #cfe1e4}
  th{font-weight:600}thead th{background:#15384b;color:white}tbody th{width:31%}tbody tr:nth-child(even){background:#f1f7f7}
  figure,tr,.unit{break-inside:avoid}figure{padding:7px 10px;margin:0;background:#f4f9fa;border:1px solid #d6e5e8;border-radius:8px}
  figcaption,small,footer{font-size:.84em;color:#496571}svg{display:block;width:100%;max-height:150px}
  .graphs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0 5px}
  ol{padding-left:20px}li{margin:4px 0}footer{margin-top:22px;border-top:2px solid #17817e;padding-top:9px}
  @media screen and (max-width:620px){main{margin:0;padding:16px}.scroll{overflow:auto}table{min-width:540px}.graphs{grid-template-columns:1fr}}
  @page{size:A4;margin:14mm}
  @media print{body{background:white;font-size:10pt;print-color-adjust:exact;-webkit-print-color-adjust:exact}main{max-width:none;padding:0;margin:0}table{font-size:8.5pt}h2{margin-top:14px}svg{max-height:32mm}p{orphans:3;widows:3}}
  `;
  function open({book,exp,part,lesson,card,lab,level,table,done,calculated}) {
    const n=part.rows.length,total=exp.cases.length,answer=part.answer===exp.correct;
    const points=4*n/total+(part.legacy||calculated?3:0)+(answer?3:0);
    const number=String(exp.position).padStart(2,'0'),design=workbookDesign[exp.id];
    const label='Informe · '+lab+' '+number+' · '+book.owner;
    const student=value=>'<p class="student">'+(value?.trim()?esc(value):'Pendent')+'</p>';
    for(const [i,row] of [...table.tBodies[0].rows].entries()) {
      if(part.records?.[i]) row.cells[0].textContent=(i+1)+'. '+part.records[i].setup;
    }
    const html=`<!DOCTYPE html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>${esc(label)}</title><style>${style}</style></head><body><main>
      <header><div class="brand"><span>THOSMATERIAL · Informe de pràctiques</span><span>${done?'Completada':'En curs'}</span></div>
      <h1>${lab} ${number} · ${esc(exp.title)}</h1>
      <div class="meta"><div><b>${esc(book.owner)}</b> · Grup ${esc(book.group||'—')}<br>
      ${level} · ${card.topic} · Informe del ${date(Date.now())}</div>
      <div class="score">${part.legacy?'Superada · anterior':fmt(+points.toFixed(1))+' / 10'}</div></div></header>
      <h2>01 · Enunciat i predicció</h2><p><b>${esc(lesson.ask)}</b></p><p>${esc(lesson.context)}</p>
      <p>${esc(lesson.predict)}</p>${student(part.prediction)}
      <h2>02 · Procediment i muntatge</h2><p><b>Constants</b> · ${esc(lesson.fixed)}<br><b>Variable</b> · ${esc(lesson.change)}</p>
      <ol>${lesson.look.map((look,i)=>'<li><b>'+(i<n?'Registrada':'Pendent')+'</b> · '+esc(look)+'</li>').join('')}</ol>
      <h2>03 · Lectures dels instruments i gràfiques</h2>
      ${n?'<div class="scroll">'+table.outerHTML+'</div>':'<p>Encara no hi ha mesures registrades.</p>'}
      ${plots(part,exp.lab)}
      <h2>04 · Càlculs</h2><p class="formula">${esc(lesson.formula)}</p>
      <p>${esc(card.prompt)}</p><p><b>${part.calc?esc(part.calc)+' '+esc(card.unit):'Sense resultat'}</b> · ${calculated?'Comprovat':part.legacy?'Versió anterior':'Pendent de validació'}</p>
      ${part.working?student(part.working):''}
      ${design && part.design?'<p>'+esc(design.question)+'</p>'+student(part.design+' '+design.unit):''}
      <h2>05 · Resposta i conclusions</h2><p><b>${esc(exp.question)}</b></p>
      ${student(exp.choices[part.answer])}
      <p>${esc(lesson.reflect)}</p>${student(part.notes)}
      <section class="unit"><h2>06 · Puntuació automàtica</h2>
      ${part.legacy?'Pràctica superada amb una versió anterior, sense puntuació numèrica.':
      `<p>Mesures (${n}/${total}) · <b>${fmt(+(4*n/total).toFixed(1))}/4</b> &nbsp; Càlcul · <b>${calculated?3:0}/3</b> &nbsp; Resposta · <b>${answer?3:0}/3</b></p>`}
      <small>El professorat valora la predicció, el procediment i la justificació escrita per separat. La puntuació reflecteix l’estat actual de la pràctica.</small></section>
      <footer><b>THOSMATERIAL</b> <span>Laboratori virtual · Dades simulades</span></footer>
      </main></body></html>`;
    const dialog=document.createElement('dialog');
    dialog.id='qb-preview';dialog.setAttribute('aria-label','Informe de pràctiques');
    dialog.innerHTML='<header><strong>Informe de pràctiques</strong><button id="qb-print" disabled>Imprimeix / Desa en PDF</button><button id="qb-html">Descarrega HTML</button><button id="qb-dismiss">Tanca</button></header><iframe title="Vista prèvia de l’informe" sandbox="allow-same-origin allow-modals"></iframe>';
    const frame=dialog.querySelector('iframe'),print=dialog.querySelector('#qb-print');
    frame.onload=()=>{print.disabled=false;};
    frame.srcdoc=html;
    print.onclick=()=>frame.contentWindow.print();
    dialog.querySelector('#qb-html').onclick=()=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
      link.download=label.replace(/[^\p{L}\p{N}_ -]/gu,'_')+'.html';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
    dialog.querySelector('#qb-dismiss').onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);dialog.showModal();
  }
  return {record,valid,open};
})();
