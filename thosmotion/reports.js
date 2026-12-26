(function(root){
 'use strict';
 const T=root.ThosMotion,M=T.model,X=T.editing,L=T.lab,P=T.practices;
 const num=n=>String(n).padStart(2,'0');
 const fmt=n=>n==null?'—':n.toLocaleString('ca',{maximumFractionDigits:3});
 const limit=360;
 // Keep extrema and gaps in each time bucket, including both endpoints.
 function reduceRows(rows){
  if(rows.length<=limit)return rows;
  const keep=new Set([0,rows.length-1]),width=Math.ceil(rows.length/50);
  for(let i=0;i<rows.length;i+=width){
   for(let j=1;j<rows[0].length;j++){
    let lo,hi,gap;
    for(let k=i;k<Math.min(rows.length,i+width);k++){
     const v=rows[k][j];
     if(v===null){gap=k;continue;}
     if(lo===undefined||v<rows[lo][j])lo=k;
     if(hi===undefined||v>=rows[hi][j])hi=k;
    }
    for(const k of [lo,hi,gap])if(k!==undefined)keep.add(k);
   }
  }
  return rows.filter((_,i)=>keep.has(i));
 }
 function graphData(g){
  if(!g?.visible||!g.series.length||g.rows.length<2)return null;
  const start=g.rows.at(-1)[0]-Number(g.span);
  const rows=g.rows.filter(r=>r[0]>=start);
  if(rows.length<2||!rows.some(r=>r.slice(1).some(Number.isFinite)))return null;
  return {metric:g.metric,series:g.series.map(({id,port})=>({id,port})),count:rows.length,rows:reduceRows(rows)};
 }
 function capture({project,angles,simTime,probes,traces,graph}){
  const paths=traces.map(t=>({...t,points:t.points.filter((_,i,a)=>i%Math.ceil(a.length/120)===0||i===a.length-1)}));
  const p=X.snapshot(project,probes,paths,true,angles,simTime,true);
  return structuredClone({date:Date.now(),project:p,graph:graphData(graph)});
 }
 function create(data,r){
  return {...data,answer:r.answer,attempts:r.attempts,hints:r.hints,best:r.best,
   method:r.report?.method||'',conclusion:r.report?.conclusion||''};
 }
 function restore(v,record,fail){
  const check=cond=>{if(!cond)fail();};
  const text=(s,n)=>{check(typeof s==='string'&&s.length<=n);return s;};
  const count=(n,max)=>{check(Number.isSafeInteger(n)&&n>=0&&n<=max);return n;};
  check(v&&typeof v==='object');
  const project=M.validate(v.project),settings=project.settings;
  T.connections.revalidate(project);
  check(settings.clock>=0&&settings.phases?.length===project.components.length);
  const result={date:count(v.date,8640000000000000),project,answer:text(v.answer,24),
   method:text(v.method,1600),conclusion:text(v.conclusion,1600),graph:null,
   attempts:count(v.attempts,record.attempts),hints:count(v.hints,record.hints),best:count(v.best,record.best)};
  if(v.graph===null)return result;
  const {metric,series,rows,count:n}=v.graph||{};
  check(typeof metric==='string'&&Object.hasOwn(L.metrics,metric)&&Array.isArray(series)&&[1,2].includes(series.length));
  const channels=L.channels(project,metric);
  const clean=series.map(x=>{
   check(channels.some(s=>s.id===x?.id&&s.port===x?.port));
   return {id:x.id,port:x.port};
  });
  check(Array.isArray(rows)&&rows.length>=2&&rows.length<=limit&&count(n,L.limit)>=rows.length);
  let prev=-1;
  for(const row of rows){
   check(Array.isArray(row)&&row.length===series.length+1&&Number.isFinite(row[0])&&row[0]>=0&&row[0]>prev&&row[0]<=settings.clock+1e-6);
   check(row.slice(1).every(x=>x===null||(Number.isFinite(x)&&Math.abs(x)<=1e16)));
   prev=row[0];
  }
  result.graph={metric,series:clean,count:n,rows:rows.map(r=>r.slice())};
  return result;
 }
 function state(report){
  const project=structuredClone(report.project);
  const {clock,angles,probes,traces}=X.unpack(project),solution=T.solver.solve(project);
  const meter=T.measurements.forState({project,angles,solution,simTime:clock});
  const label=id=>{
   const i=project.components.findIndex(c=>c.id===id);
   return i<0?'':(i+1)+' · '+P.label(project.components[i]);
  };
  const measurements=probes.map(p=>[T.measurements.title(p.kind),label(p.componentId),
   solution.states.get(p.componentId)?.conflict?'Conflicte de moviment':meter.text(p).replaceAll('\n',' · ')]);
  // Use the simulator's instantaneous values when the pupil has placed no instruments.
  if(!probes.length){
   for(const metric of ['rpm','velocity','position']){
    for(const ch of L.channels(project,metric)){
     const c=project.components.find(x=>x.id===ch.id);
     const v=L.value(metric,ch.port,c,solution.states.get(c.id),angles.get(c.id));
     measurements.push([L.metrics[metric][0],ch.name,v===null?'No disponible':fmt(v)+' '+L.metrics[metric][1]]);
    }
   }
  }
  const graph=report.graph;
  let series=[];
  if(graph){
   const options=L.channels(project,graph.metric);
   series=graph.series.map((s,i)=>{
    const values=graph.rows.map(r=>r[i+1]).filter(Number.isFinite);
    return {name:options.find(o=>o.id===s.id&&o.port===s.port).name,
     min:values.length?Math.min(...values):null,max:values.length?Math.max(...values):null,last:graph.rows.at(-1)[i+1]};
   });
  }
  return {project,solution,angles,traces,measurements,series,clock,manual:!!probes.length};
 }
 const api={capture,create,restore,state,graphData};
 T.reports=api;
 if(typeof module!=='undefined')module.exports=api;
 if(!root.document)return;
 function el(tag,txt='',cls=''){
  const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=txt;return n;
 }
 function svg(parent,tag,attrs,txt=''){
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);
  n.textContent=txt;parent.append(n);return n;
 }
 function drawing(parent,s,id){
  const p=s.project;
  if(!p.components.length){parent.append(el('p','Llenç buit'));return;}
  const pic=svg(parent,'svg',{role:'img','aria-label':'Muntatge de l’alumne',class:'mechanism'});
  const g=svg(pic,'g',{}),renderer=new T.renderer.Renderer(g);
  renderer.rebuild(p,null,s.solution,s.angles);
  T.editing.draw(p,[],renderer,g,2);
  for(const t of s.traces)if(t.points.length>1)svg(g,'polyline',{points:t.points.map(q=>q.x+','+q.y).join(' '),fill:'none',stroke:t.color,'stroke-width':1.4});
  g.querySelectorAll('.halo,.annotation').forEach(n=>n.remove());
  let clipNumber=0;
  for(const n of g.querySelectorAll('.component')){
   for(const a of ['data-id','tabindex','role','class'])n.removeAttribute(a);
   const clip=n.querySelector('clipPath');
   if(clip){
    clip.id='report-clip-'+id+'-'+(++clipNumber);
    for(const child of n.querySelectorAll('[clip-path]'))child.setAttribute('clip-path','url(#'+clip.id+')');
   }
  }
  // Fit the drawing to the actual geometry, independently of zoom and pan.
  pic.style.cssText='position:fixed;left:-5000px;visibility:hidden';
  document.body.append(pic);
  try{
   const b=g.getBBox(),padding=10;
   pic.setAttribute('viewBox',[b.x-padding,b.y-padding,b.width+2*padding,b.height+2*padding].join(' '));
   pic.insertBefore(svg(pic,'rect',{x:b.x-padding,y:b.y-padding,width:b.width+20,height:b.height+20,fill:'#142330'}),g);
  }finally{pic.removeAttribute('style');parent.append(pic);}
 }
 function chart(parent,graph,series){
  const {rows,metric}=graph,[title,unit]=L.metrics[metric],colors=['#007672','#aa4b00'];
  const lo=Math.min(0,...series.map(s=>s.min??0)),hi=Math.max(0,...series.map(s=>s.max??0));
  const pad=(hi-lo||1)*.12,start=rows[0][0],end=rows.at(-1)[0];
  const x=t=>80+640*(t-start)/(end-start),y=v=>128-116*(v-lo+pad)/(hi-lo+2*pad);
  const plot=svg(parent,'svg',{viewBox:'0 0 744 158',class:'chart',role:'img','aria-label':title+' en funció del temps'});
  const line=(x1,y1,x2,y2,stroke)=>svg(plot,'line',{x1,y1,x2,y2,stroke});
  const label=(x,y,t,align='middle')=>svg(plot,'text',{x,y,fill:'#425567','text-anchor':align,'font-size':12},t);
  for(let i=0;i<=4;i++){
   const v=lo+(hi-lo)*i/4;
   if(i===0||lo!==hi){line(80,y(v),720,y(v),'#cddbe0');label(73,y(v)+4,fmt(v),'end');}
   const t=start+(end-start)*i/4;
   line(x(t),12,x(t),128,'#e1e9ed');label(x(t),146,fmt(t)+' s');
  }
  line(80,y(0),720,y(0),'#8296a3');
  series.forEach((s,i)=>{
   let d='',prev=false;
   for(const r of rows){
    const value=r[i+1];
    if(value!==null)d+=(prev?'L':'M')+x(r[0]).toFixed(2)+','+y(value).toFixed(2);
    prev=value!==null;
   }
   svg(plot,'path',{d,stroke:colors[i],fill:'none','stroke-width':2.5,'stroke-dasharray':i?'7 3':'none'});
   if(s.last!==null)svg(plot,'circle',{cx:x(end),cy:y(s.last),r:3,fill:colors[i]});
   const key=el('div','','legend');
   key.append(el('b',(i?'B ┄ ':'A ━ ')+s.name),el('span','Mín. '+fmt(s.min)+'   ·   Màx. '+fmt(s.max)+'   ·   Final '+fmt(s.last)+' '+unit));
   parent.append(key);
  });
 }
 function addSheet(doc,book,item){
  const r=book.records[item.id].report,s=state(r),p=s.project;
  const sheet=el('article');
  doc.body.append(sheet);
  const bar=el('div','','bar');
  bar.append(el('b','THOSMOTION  /  '+num(item.id)),el('span',P.blocks[item.block][0]),el('span',new Date(r.date).toLocaleDateString('ca')));
  sheet.append(bar,el('h1',item.title),el('div',[book.name||'Sense nom',book.group,r.attempts+(r.attempts===1?' intent':' intents'),r.hints+'/2 pistes','Millor puntuació fins a la captura · '+r.best+'/3'].filter(Boolean).join('   ·   '),'meta'),
   el('p',item.task));
  const fig=el('section','','keep');
  const head=el('div','','bar');
  head.append(el('h2','Muntatge'),el('span','Temps simulat · '+fmt(s.clock)+' s'));
  fig.append(head);drawing(fig,s,item.id);
  const parts=p.components.map((c,i)=>{
   const a=c.properties,detail=T.families.has(c.type)?T.families.annotation(c):a.teeth?'Z'+a.teeth:a.diameter?'Ø'+fmt(a.diameter)+' mm':a.crankRadius?'R'+a.crankRadius+' · L'+a.rodLength:a.eccentricity?'e = '+a.eccentricity+' mm':a.starts?a.starts+' entrades':'';
   return (i+1)+'. '+P.label(c)+(detail?' ('+detail+')':'');
  });
  for(const e of p.connections){
   if(e.type==='belt')parts.push(e.crossed?'Corretja creuada':'Corretja oberta');
   if(e.type==='chain')parts.push('Cadena');
  }
  sheet.append(fig,el('p',parts.join('   ·   '),'parts'));
  if(r.method.trim())sheet.append(el('h2','Procediment i càlculs'),el('p',r.method,'notes'));
  if(s.measurements.length){
   const table=el('table'),thead=table.createTHead(),tr=thead.insertRow();
   for(const h of [s.manual?'Instrument':'Magnitud simulada','Component','Lectura'])tr.append(el('th',h));
   const tbody=table.createTBody();
   for(const values of s.measurements){
    const row=tbody.insertRow();
    for(const value of values)row.insertCell().textContent=value||'—';
   }
   sheet.append(el('h2',s.manual?'Lectures dels instruments':'Valors instantanis del simulador'),table);
  }
  if(r.graph){
   const plot=el('section','','keep'),[title,unit]=L.metrics[r.graph.metric];
   plot.append(el('h2',title+' ('+unit+') · Temps del registre (s)'));
   chart(plot,r.graph,s.series);sheet.append(plot);
  }
  const answer=el('section','','answer keep');
  answer.append(el('h2','Pregunta i resposta'),el('div',item.question+' ('+item.unit+')'),el('strong',r.answer.trim()?r.answer+' '+item.unit:'Sense resposta'));
  sheet.append(answer,el('h2','Conclusions'),el('p',r.conclusion.trim()?r.conclusion:'Pendents de redactar','notes'));
 }
 const css=`
  *{box-sizing:border-box}body{margin:0;background:#dae3e8;color:#182c3a;font:14px/1.45 "Segoe UI",sans-serif}
  article{max-width:210mm;margin:14px auto;padding:10mm 13mm;background:white;overflow-wrap:anywhere;box-shadow:0 2px 10px #192d411c}
  h1{font-size:24px;line-height:1.15;margin:12px 0 6px}h2{font-size:14px;color:#006964;margin:14px 0 5px;break-after:avoid}
  p{margin:6px 0 10px}.bar,.legend{display:flex;align-items:baseline;justify-content:space-between;gap:6px;flex-wrap:wrap}
  .bar{color:#476171;font-size:12px}.bar b{letter-spacing:1px;color:#006964}
  article>.bar{border-bottom:2px solid #087c87;padding-bottom:7px}.meta,.parts{font-size:12px;color:#42596b}
  svg{display:block;width:100%}.mechanism{height:184px;background:#142330;border-radius:7px;print-color-adjust:exact}
  table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:5px 7px;border-bottom:1px solid #cddbe0}
  th{background:#e8f4f3;color:#12545b}td:last-child{font-variant-numeric:tabular-nums;font-weight:600}
  .legend{font-size:12px;color:#007672}.legend+.legend{color:#aa4b00}
  .answer{border-left:3px solid #08827c;padding:1px 12px 6px;background:#eff8f8;margin:15px 0 8px}
  .answer h2{margin-top:5px}.answer strong{display:block;margin-top:3px}.notes{white-space:pre-wrap;orphans:2;widows:2}
  .keep,tr{break-inside:avoid}article+article{break-before:page}
  @media(max-width:540px){article{padding:16px;margin:0 auto 10px}table{font-size:12px}th,td{padding:4px}h1{font-size:20px}}
  @page{size:A4;margin:13mm}
  @media print{body{background:white;font-size:10pt}article{padding:0;margin:0;box-shadow:none}h1{font-size:17pt}.mechanism{height:42mm}
   h2{margin-top:9px}table{font-size:9pt}th,td{padding:3px 5px}.chart{max-height:37mm}.meta,.parts,.legend{font-size:9pt}}
 `;
 function build(book,items){
  const doc=document.implementation.createHTMLDocument('THOSMOTION · '+(items.length===1?'Pràctica '+num(items[0].id):'Informes de pràctiques'));
  doc.documentElement.lang='ca';
  const charset=el('meta'),viewport=el('meta');
  charset.setAttribute('charset','utf-8');viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';
  doc.head.prepend(charset,viewport);doc.head.append(el('style',css));
  for(const item of items)addSheet(doc,book,item);
  return '<!doctype html>\n'+doc.documentElement.outerHTML;
 }
 api.build=build;
})(globalThis);
