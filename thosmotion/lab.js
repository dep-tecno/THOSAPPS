(function(root){
 'use strict';
 const T=root.ThosMotion,M=T.model,D=T.drives;
 const metrics={
  position:['Posició','mm'],velocity:['Velocitat lineal','mm/s'],
  angle:['Angle','°'],omega:['Velocitat angular','rad/s'],rpm:['Velocitat de gir','rpm']
 };
 const linear=type=>['rack','crankSlider','camFollower',...T.families.linearTypes].includes(type);
 const rotary=type=>!['support','rack'].includes(type);
 function channels(project,metric){
  const list=[],isLinear=metric==='position'||metric==='velocity';
  project.components.forEach((c,i)=>{
   const p=c.properties,name=(i+1)+' · '+M.library[c.type].label+(p.teeth?' Z'+p.teeth:p.diameter?' Ø'+p.diameter:'');
   const add=(port,suffix='')=>list.push({id:c.id,port,name:name+suffix});
   if(isLinear){if(linear(c.type))add('linear');return;}
   if(!rotary(c.type))return;
   const out=D.has(c.type)&&c.type!=='leadScrew';
   add('input',out||c.type==='differential'||c.type==='fourBar'?' · entrada':'');
   if(out)add('output',' · sortida');
   if(c.type==='fourBar')add('rocker',' · balancí');
   if(c.type==='differential'){add('a',' · A');add('b',' · B');}
  });
  return list;
 }
 function value(metric,port,c,s,a){
  if(!c||!s||s.conflict)return null;
  let rpm=s.rpm||0,angle=a;
  const w=M.rpmToRad(rpm);
  if(port==='linear'){
   if(!M.familyMeasurementValid(c,'displacement',a))return null;
   const pos=metric==='position';
   if(c.type==='rack')return pos?a:s.linearSpeed;
   if(c.type==='crankSlider')return pos?M.sliderDisplacement(c,a):M.sliderVelocity(c,a,w);
   if(c.type==='camFollower')return pos?M.camLift(c,-a):M.camLiftVelocity(c,a,w);
   return pos?M.familyLinearPosition(c,a):M.familyLinearVelocity(c,a,w);
  }
  if(port==='rocker'){
   const q=M.fourBarState(c,a);
   if(!q)return null;
   angle=q.outputAngle;rpm=M.fourBarOutputVelocity(c,a,w)*30/Math.PI;
  }else if(port==='output'){
   const q=D.output(c,a,rpm);
   angle=q.angle;rpm=q.rpm;
  }else if(port==='a'||port==='b'){
   const factor=port==='a'?c.properties.split:2-c.properties.split;
   angle*=factor;rpm*=factor;
  }
  return metric==='angle'?angle*180/Math.PI:metric==='omega'?M.rpmToRad(rpm):rpm;
 }
 const limit=6000;
 function append(rows,t,values){
  if(rows.length&&rows.at(-1)[0]===t)rows.pop();
  rows.push([t,...values.map(v=>Number.isFinite(v)?v:null)]);
  if(rows.length>limit)rows.shift();
 }
 function csv(metric,series,rows){
  const unit=metrics[metric][1];
  const header=['Temps (s)',...series.map(ch=>ch.name+' · '+metrics[metric][0]+' ('+unit+')')];
  const line=r=>r.map(x=>x===null?'':String(Number(x.toFixed(7))).replace('.',',')).join(';');
  return '\uFEFF'+[header.join(';'),...rows.map(line)].join('\r\n')+'\r\n';
 }
 const colors=['#50e1d3','#ffbd63'];
 const fmt=n=>n===null?'—':Number(n.toFixed(3)).toLocaleString('ca',{maximumFractionDigits:3});
 function init(get,fit){
  const $=id=>document.getElementById(id);
  const dock=$('lab'),plot=$('labPlot'),ctx=plot.getContext('2d'),metric=$('labMetric');
  const sels=[$('labA'),$('labB')];
  let rows=[],series=[],options=[],cursor=null,origin=0,painted=0;
  for(const [id,[name,unit]]of Object.entries(metrics))metric.add(new Option(name+' ('+unit+')',id));
  const resolve=()=>series.map(ch=>get().project.components.find(c=>c.id===ch.id));
  function setup(prefer=false,explicit=false){
   const {project,selected,solution}=get(),c=project.components.find(x=>x.id===selected);
   if(prefer||(!explicit&&!channels(project,metric.value).length))metric.value=linear(c?.type)||(!c&&project.components.some(x=>linear(x.type)))?'position':'rpm';
   const old=series;
   options=channels(project,metric.value);
   const comp=options.findIndex(x=>x.id===selected);
   const source=solution.states.get(selected)?.source;
   const driver=options.findIndex(x=>x.id===source);
   const internal=options.findIndex(x=>x.id===selected&&['output','rocker','a'].includes(x.port));
   const first=internal>=0?comp:driver>=0?driver:comp>=0?comp:0;
   const second=internal>=0?internal:comp>=0&&comp!==first?comp:options.findLastIndex((x,i)=>i!==first);
   const defaults=[first,second];
   sels.forEach((sel,i)=>{
    sel.replaceChildren();
    if(i===1||!options.length)sel.add(new Option(i?'Sense comparació':'Cap peça compatible',''));
    options.forEach((ch,j)=>sel.add(new Option(ch.name,String(j))));
    const idx=prefer?-1:options.findIndex(x=>x.id===old[i]?.id&&x.port===old[i]?.port);
    const j=idx<0?(!prefer&&i===1&&old.length===1&&old[0].id===options[first]?.id?-1:defaults[i]):idx;
    sel.value=options[j]?String(j):'';
    sel.disabled=!options.length;
   });
   choose();
  }
  function choose(){
   series=sels.filter(s=>s.value!=='').map(s=>options[Number(s.value)]);
   if(series.length===2&&series[0]===series[1]){series.pop();sels[1].value='';}
   reset();
  }
  function reset(){
   rows=[];cursor=null;origin=get().simTime;sample(true);
  }
  function sample(force=false){
   if(dock.hidden)return;
   if(series.length){
    const {solution,angles,simTime}=get();
    const values=resolve().map((c,i)=>c?value(metric.value,series[i].port,c,solution.states.get(c.id),angles.get(c.id)||0):null);
    append(rows,simTime-origin,values);
   }
   if(force||performance.now()-painted>45)draw();
  }
  function draw(){
   if(dock.hidden)return;
   painted=performance.now();
   const w=plot.clientWidth,h=plot.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
   if(!w||!h)return;
   if(plot.width!==Math.round(w*dpr)||plot.height!==Math.round(h*dpr)){
    plot.width=Math.round(w*dpr);plot.height=Math.round(h*dpr);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const unit=metrics[metric.value][1],last=rows.at(-1)?.[0]??0;
   const span=Number($('labSpan').value),start=Math.max(rows[0]?.[0]||0,last-span),end=Math.max(start+span,last);
   const shown=rows.filter(r=>r[0]>=start);
   const values=shown.flatMap(r=>r.slice(1)).filter(Number.isFinite);
   const lo=Math.min(0,...values),hi=Math.max(0,...values),pad=(hi-lo||1)*.12;
   const left=64,right=w-20,top=12,bottom=h-23;
   const x=t=>left+(right-left)*(t-start)/(end-start);
   const y=v=>bottom-(bottom-top)*(v-lo+pad)/(hi-lo+2*pad);
   function line(x1,y1,x2,y2,color){
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
   }
   ctx.font='11px Segoe UI, sans-serif';ctx.fillStyle='#a5bbce';ctx.textAlign='right';
   for(let i=0;i<=4;i++){
    const v=lo-pad+(hi-lo+2*pad)*i/4;
    line(left,y(v),right,y(v),'#283a49');ctx.fillText(fmt(v),left-7,y(v)+4,left-9);
   }
   line(left,y(0),right,y(0),'#577087');
   const ticks=w<450?3:6;
   ctx.textAlign='center';
   for(let i=0;i<=ticks;i++){
    const t=start+(end-start)*i/ticks;
    line(x(t),top,x(t),bottom,'#283a49');
    ctx.fillText(fmt(Number(t.toFixed(1)))+' s',x(t),h-6,43);
   }
   const point=cursor===null?shown.at(-1):shown.reduce((a,b)=>!a||Math.abs(x(b[0])-cursor)<Math.abs(x(a[0])-cursor)?b:a,null);
   if(point&&cursor!==null)line(x(point[0]),top,x(point[0]),bottom,'#adbdcb');
   series.forEach((ch,i)=>{
    ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.beginPath();
    let connected=false;
    for(const row of shown){
     const n=row[i+1];if(n===null){connected=false;continue;}
     if(connected)ctx.lineTo(x(row[0]),y(n));else ctx.moveTo(x(row[0]),y(n));
     connected=true;
    }
    ctx.stroke();
    if(point&&point[i+1]!==null){
     ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(x(point[0]),y(point[i+1]),3.2,0,2*Math.PI);ctx.fill();
    }
   });
   $('labCSV').disabled=rows.length<2;
   $('labRead').textContent=point?'t = '+fmt(point[0])+' s   '+series.map((ch,i)=>(i?'B':'A')+' = '+fmt(point[i+1])+' '+unit).join('   '):'Tria una altra magnitud o afegeix una peça compatible.';
   $('labCount').textContent=rows.length+' / '+limit+' mostres';
  }
  plot.onpointermove=e=>{cursor=e.offsetX;draw();};
  plot.onpointerleave=()=>{cursor=null;draw();};
  metric.onchange=()=>{series=[];setup(false,true);};
  for(const sel of sels)sel.onchange=choose;
  $('labSpan').onchange=draw;
  $('labClear').onclick=reset;
  $('labCSV').onclick=()=>{
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([csv(metric.value,series,rows)],{type:'text/csv;charset=utf-8'}));
   a.download='thosmotion-'+metric.value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  function toggle(open){
   dock.hidden=!open;$('labButton').setAttribute('aria-pressed',String(open));
   if(open)setup(true);
   fit();
  }
  $('labButton').onclick=()=>toggle(dock.hidden);
  $('labClose').onclick=()=>toggle(false);
  new ResizeObserver(draw).observe(plot);
  return {sample,draw,refresh:()=>{if(!dock.hidden)setup();},reset,
   session:()=>({rows,series,origin,metric:metric.value,visible:!dock.hidden,span:$('labSpan').value}),
   restore(state){
    dock.hidden=!state?.visible;$('labButton').setAttribute('aria-pressed',String(!dock.hidden));
    if(!state?.visible){rows=[];series=[];return;}
    metric.value=state.metric;series=state.series;$('labSpan').value=state.span;setup();
    rows=state.rows;origin=state.origin;draw();
   }};
 }
 T.lab={metrics,channels,value,append,csv,init,limit};
 if(typeof module!=='undefined')module.exports=T.lab;
})(globalThis);
