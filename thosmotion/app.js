/* Project data is local. The graph buffer and editor history stay in memory. */
(()=>{
 'use strict';const T=ThosMotion,D=T.drives,M=T.model,C=T.connections,E=T.education,$=id=>document.getElementById(id),canvas=$('canvas'),world=$('world'),renderer=new T.renderer.Renderer(world),KEY='thosmotion:last-project:v1';
 let project=M.empty(),selected=null,solution,angles=new Map(),running=false,panMode=false,drag=null,hover=null,pendingLink=null,panelCollapsed=false,probes=[],traces=[],traceRecording=true,simTime=0,last=0,view={x:0,y:0,scale:2},past=[],future=[];
 let showMovement=false,educationContext={roles:new Map(),issues:[]},guideNodes=new Map(),lastIssueKey='';
 const status=s=>$('status').textContent=s;
 const clone=p=>structuredClone(p);
 const serialize=()=>JSON.stringify(workspace());
 function backup(){if(notebook.active()){C.revalidate(project);notebook.changed(project);return;}try{localStorage.setItem(KEY,serialize());$('recover').hidden=false;}catch{status('No es pot desar la recuperació local. Pots descarregar el fitxer amb Desa.');}}
 function setPlayButton(){const button=$('play');button.textContent=running?'Ⅱ':'▶';button.title=running?'Pausa la simulació':'Inicia la simulació';button.setAttribute('aria-label',button.title);}
 function pause(){running=false;setPlayButton();lab.draw();}
 function refresh(resetAngles=true){C.revalidate(project);probes=probes.filter(p=>p.kind==='time'||project.components.some(c=>c.id===p.componentId));traces=traces.filter(t=>project.components.some(c=>c.id===t.componentId));solution=T.solver.solve(project);educationContext=E.context(project,solution);if(resetAngles){D.resetRatchets(project);angles=T.renderer.phases(project);for(const trace of traces)trace.points=[];}clearPreview();renderer.rebuild(project,selected,solution,angles);if(resetAngles)sampleTraces(true);renderTraces();renderEducation();updateSelection();world.setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.scale})`);$('zoom').textContent=`${Math.round(view.scale*100)}%`;$('welcome').hidden=!!project.components.length;$('undo').disabled=!past.length;$('redo').disabled=!future.length;inspect();renderMeasurementCards();if(resetAngles)lab.refresh();status(educationContext.issues.map(d=>d.message).join(' ')||`${project.connections.length} connexions validades · ${running?'Simulació':'En pausa'}`);}
 const X=T.editing;
 let extras=[],multi=false,clip=null;
 const picked=()=>X.expand(project,selected?[selected,...extras]:[]);
 function selectIds(ids){
  selected=ids.at(-1)||null;extras=ids.slice(0,-1);
 }
 function selectOne(id){
  selected=id;extras=[];
 }
 function togglePick(id){
  const ids=picked(),g=X.expand(project,[id]);
  selectIds(ids.includes(id)?ids.filter(x=>!g.includes(x)):[...ids,...g]);
  refresh(false);
 }
 function updateSelection(){
  if(!project.components.some(c=>c.id===selected))selectOne(null);
  const ids=picked();
  X.draw(project,ids,renderer,world,view.scale);
  const locked=project.components.some(c=>ids.includes(c.id)&&c.locked);
  $('delete').disabled=locked;
  $('editTools').setAttribute('aria-pressed',String(multi));
  $('editTools').title='Eines d’edició · '+ids.length+' peces seleccionades';
  $('editCount').textContent=ids.length>1?ids.length:'';
  $('editCount').hidden=ids.length<2;
  if(current()){
   $('lockPiece').textContent=locked?'Desbloqueja':'Bloqueja';
   $('duplicate').title='Duplica la selecció';
  }
 }
 function pasteParts(source){
  if(!source?.components.length)return;
  let ids=[];
  edit(()=>{ids=X.paste(project,source);if(ids.length)selectIds(ids);});
  if(ids.length){fit();status(ids.length+' peces copiades amb les connexions internes.');}
  else status('No hi ha prou espai o s’ha arribat al límit de peces o connexions.');
 }
 function action(name){
  const ids=picked();
  const locked=project.components.some(c=>ids.includes(c.id)&&c.locked);
  if(name==='multi'){
   multi=!multi;refresh(false);
   status(multi?'Selecció múltiple activa. Clica per afegir o treure peces. Desactiva-la per arrossegar.':'Selecció múltiple desactivada. Arrossega una de les peces seleccionades.');
   return;
  }
  if(name==='all'){selectIds(project.components.map(c=>c.id));refresh(false);return;}
  if(name==='paste'){pasteParts(clip);return;}
  if(name==='clearDims'){edit(()=>delete project.settings.dimensions);return;}
  if(!ids.length)return;
  if(name==='copy'){clip=X.copy(project,ids);status(ids.length+' peces al porta-retalls de THOSMOTION.');return;}
  if(name==='duplicate'){pasteParts(X.copy(project,ids));return;}
  if(name==='delete'&&locked){status('Desbloqueja les peces abans d’esborrar-les.');return;}
  edit(()=>{
   if(name==='group')X.group(project,ids);
   if(name==='ungroup'){X.ungroup(project,ids);selectOne(selected);}
   if(name==='lock')for(const c of project.components)if(ids.includes(c.id))c.locked=!locked;
   if(name==='dimension')X.dimension(project,ids);
   if(name==='delete'){X.remove(project,ids);selectOne(null);}
  });
  if(name==='group')multi=false;
  updateEditButton();
 }
 function updateEditButton(){$('editTools').setAttribute('aria-pressed',String(multi));}
 function openTools(event){
  event.stopPropagation();
  const menu=$('measureMenu'),ids=picked(),n=ids.length;
  const locked=project.components.some(c=>ids.includes(c.id)&&c.locked);
  const grouped=(project.settings.groups||[]).some(g=>g.some(id=>ids.includes(id)));
  const measured=project.settings.dimensions?.some(pair=>pair.every(id=>ids.includes(id)));
  menu.replaceChildren();
  const info=document.createElement('div');info.className='edit-info';
  info.textContent=n+' seleccionades · Maj + clic';menu.append(info);
  const add=(name,label,enabled=true)=>{
   const btn=document.createElement('button');btn.role='menuitem';btn.disabled=!enabled;btn.textContent=label;
   btn.onclick=()=>{menu.hidden=true;action(name);};menu.append(btn);
  };
  add('multi',multi?'✓ Acaba la selecció múltiple':'⊞ Selecció múltiple');
  add('all','Selecciona-ho tot   Ctrl+A',project.components.length);
  add('copy','Copia   Ctrl+C',n);add('paste','Enganxa   Ctrl+V',!!clip);
  add('duplicate','Duplica   Ctrl+D',n);
  add('group','Agrupa   Ctrl+G',n>1);
  add('ungroup','Desagrupa   Ctrl+Maj+G',grouped);
  add('lock',locked?'Desbloqueja la posició':'Bloqueja la posició',n);
  add('dimension',measured?'Treu la cota':'Cota entre dos centres',n===2);
  if(project.settings.dimensions?.length)add('clearDims','Treu totes les cotes');
  const label=document.createElement('div');label.className='edit-info';label.textContent='Peces del muntatge';menu.append(label);
  project.components.forEach((c,i)=>{
   const b=document.createElement('button');b.role='menuitem';
   b.textContent=(ids.includes(c.id)?'✓ ':'')+(i+1)+' · '+M.library[c.type].label+(c.locked?' 🔒':'');
   b.onclick=e=>{
    menu.hidden=true;
    if(pendingLink)return finishLink(c);
    if(multi||e.shiftKey)togglePick(c.id);else{selectOne(c.id);refresh(false);}
   };
   menu.append(b);
  });
  const box=$('editTools').getBoundingClientRect();
  menu.hidden=false;menu.scrollTop=0;menu.style.left=Math.max(6,Math.min(box.left,innerWidth-menu.offsetWidth-6))+'px';menu.style.top=box.bottom+5+'px';
 }
 $('editTools').onclick=openTools;
 $('lockPiece').onclick=()=>action('lock');
 const lab=T.lab.init(()=>({project,selected,angles,solution,simTime}),fit);
 function workspace(){
  return X.snapshot(project,probes,traces,traceRecording,angles,simTime);
 }
 function capture(){
  // Sampled points are immutable. Only copy the arrays so history can share the points.
  const saved=clone(X.snapshot(project,probes,traces.map(t=>({...t,points:[]})),traceRecording,angles,simTime));
  saved.settings.traces?.forEach((t,i)=>{t.points=traces[i].points.slice();});
  return saved;
 }
 function restoreWorkspace(saved){
  project=saved;
  const state=X.unpack(project);
  probes=state.probes;traces=state.traces;traceRecording=state.recording;simTime=state.clock;
  for(const trace of traces){
   const c=project.components.find(x=>x.id===trace.componentId);
   trace.label=traceChoices(c).find(([,kind])=>kind===trace.kind)?.[0]||'Traça';
  }
  selectOne(null);multi=false;pendingLink=null;
  angles=state.angles||T.renderer.phases(project);
  refresh(false);lab.refresh();
 }
 function remember(){
  if(!notebook.active())backup();
 }
 function commit(before){
  const structural=p=>({...p,settings:{groups:p.settings.groups,dimensions:p.settings.dimensions}});
  if(JSON.stringify(structural(before))===JSON.stringify(structural(project))){refresh(false);return;}
  past.push(before);if(past.length>80)past.shift();future=[];
  const motion=p=>[p.components.map(({locked,...c})=>c),p.connections];
  refresh(JSON.stringify(motion(project))!==JSON.stringify(motion(before)));backup();
 }
 function edit(fn){pause();pendingLink=null;const before=capture();fn();commit(before);}
 function history(from,to){
  if(!from.length)return;
  pause();to.push(capture());restoreWorkspace(from.pop());backup();
 }
 function load(data){
  const valid=M.validate(data);
  pause();past.push(capture());if(past.length>80)past.shift();future=[];
  restoreWorkspace(valid);backup();fit();
 }




 function point(e){const box=canvas.getBoundingClientRect();return {x:(e.clientX-box.left-view.x)/view.scale,y:(e.clientY-box.top-view.y)/view.scale};}
 const current=()=>project.components.find(c=>c.id===selected);
 function linearPosition(c){const angle=angles.get(c.id)||0;return T.families.linearTypes.includes(c.type)?M.familyLinearPosition(c,angle):c.type==='rack'?angle:c.type==='crankSlider'?M.sliderDisplacement(c,angle):c.type==='camFollower'?M.camLift(c,-angle):0;}
 function linearVelocity(c){const s=solution.states.get(c.id),angle=angles.get(c.id)||0,omega=M.rpmToRad(s.rpm||0);return T.families.linearTypes.includes(c.type)?M.familyLinearVelocity(c,angle,omega):c.type==='rack'?(s.linearSpeed||0):c.type==='crankSlider'?M.sliderVelocity(c,angle,omega):c.type==='camFollower'?M.camLiftVelocity(c,angle,omega):0;}
 function probePosition(kind,c){if(kind==='outputAngle')return D.output(c,angles.get(c.id)||0).angle;return kind==='fourBarOutputAngle'?(M.fourBarState(c,angles.get(c.id)||0)?.outputAngle||0):kind==='displacement'?linearPosition(c):['turns','angle'].includes(kind)?angles.get(c.id)||0:0;}
 function probeCompatible(kind,c){return X.compatible(kind,c);}
 function probeTitle(kind){return {outputSpeed:'Velocitat de sortida',outputAngle:'Angle de sortida',tachometer:'Tacòmetre',tachometerA:'Tacòmetre sortida A',tachometerB:'Tacòmetre sortida B',turns:'Comptador de voltes',angle:'Mesurador angular',linearSpeed:'Velocitat lineal',displacement:'Desplaçament',time:'Cronòmetre',fourBarOutputAngle:'Angle del balancí',fourBarOutputSpeed:'Velocitat del balancí'}[kind];}
 function probeFamily(kind){return ['tachometer','tachometerA','tachometerB','fourBarOutputSpeed','outputSpeed','turns'].includes(kind)?'rotation':['angle','fourBarOutputAngle','outputAngle'].includes(kind)?'angle':['linearSpeed','displacement'].includes(kind)?'linear':'time';}
 function probeIcon(kind){return {rotation:'⟳',angle:'∠',linear:'↔',time:'⏱'}[probeFamily(kind)];}
 function probeText(probe){if(probe.kind==='time')return `t = ${(simTime-(probe.zero||0)).toLocaleString('ca',{minimumFractionDigits:2,maximumFractionDigits:2})} s`;const c=project.components.find(x=>x.id===probe.componentId);if(!c)return 'Component no disponible';const s=solution.states.get(c.id),angle=(angles.get(c.id)||0)-(probe.zero||0);if(!M.familyMeasurementValid(c,probe.kind,angles.get(c.id)||0))return 'Geometria no vàlida';if(probe.kind==='outputAngle')return 'θ = '+((probePosition(probe.kind,c)-(probe.zero||0))*180/Math.PI).toLocaleString('ca',{maximumFractionDigits:2})+'°';
  if(probe.kind==='outputSpeed'){
   const {rpm}=D.output(c,angles.get(c.id)||0,s.rpm||0);
   return 'n = '+rpm.toLocaleString('ca',{maximumFractionDigits:2})+' rpm\n'+(rpm>0?'Antihorari':rpm<0?'Horari':'Aturat');
  }
  if(probe.kind==='fourBarOutputAngle'){const value=(M.fourBarState(c,angles.get(c.id)||0)?.outputAngle||0)-(probe.zero||0);return `θ balancí = ${(value*180/Math.PI).toLocaleString('ca',{maximumFractionDigits:1})}°`;}if(probe.kind==='fourBarOutputSpeed'){const omega=M.fourBarOutputVelocity(c,angles.get(c.id)||0,M.rpmToRad(s.rpm||0));return `ω balancí = ${omega.toLocaleString('ca',{maximumFractionDigits:3})} rad/s\nn balancí = ${(omega*30/Math.PI).toLocaleString('ca',{maximumFractionDigits:2})} rpm`;}if(['tachometerA','tachometerB'].includes(probe.kind)){const speeds=M.differentialSpeeds(c,s.rpm||0),rpm=speeds[probe.kind==='tachometerA'?'a':'b'];return `n = ${rpm.toLocaleString('ca',{maximumFractionDigits:2})} rpm\n${rpm>0?'Antihorari':rpm<0?'Horari':'Aturat'}`;}if(probe.kind==='tachometer'){const rpm=s.rpm||0,omega=M.rpmToRad(rpm);return `n = ${rpm.toLocaleString('ca',{maximumFractionDigits:2})} rpm\nω = ${omega.toLocaleString('ca',{maximumFractionDigits:3})} rad/s\n${rpm>0?'Antihorari':rpm<0?'Horari':'Aturat'}`;}if(probe.kind==='turns')return `N = ${(angle/(Math.PI*2)).toLocaleString('ca',{maximumFractionDigits:2})} voltes`;if(probe.kind==='angle')return `θ = ${(angle*180/Math.PI).toLocaleString('ca',{maximumFractionDigits:1})}°\nθ = ${angle.toLocaleString('ca',{maximumFractionDigits:3})} rad`;if(probe.kind==='linearSpeed')return `v = ${linearVelocity(c).toLocaleString('ca',{maximumFractionDigits:2})} mm/s`;return `s = ${(linearPosition(c)-(probe.zero||0)).toLocaleString('ca',{maximumFractionDigits:2})} mm`;}
 function addProbe(kind,c){if(!probeCompatible(kind,c))return false;const existing=kind==='time'?probes.some(p=>p.kind==='time'):probes.some(p=>p.kind===kind&&p.componentId===c.id);if(!existing){const offset=probes.length%7*18;probes.push({id:crypto.randomUUID(),kind,componentId:kind==='time'?undefined:c.id,zero:kind==='time'?simTime:probePosition(kind,c),x:16+offset,y:16+offset});renderMeasurementCards();remember();}return !existing;}
 function updateMeasurements(){for(const node of document.querySelectorAll('[data-probe-value]')){const probe=probes.find(p=>p.id===node.dataset.probeValue);if(probe)node.textContent=probeText(probe);}}
 function makeProbeDraggable(card,probe,overlay){card.title='Arrossega per moure l’instrument';card.onpointerdown=e=>{if(e.button!==0||e.target.closest('button'))return;e.preventDefault();e.stopPropagation();const pointerId=e.pointerId,startX=e.clientX,startY=e.clientY,originX=probe.x||0,originY=probe.y||0;card.classList.add('dragging');const move=event=>{if(event.pointerId!==pointerId)return;event.preventDefault();const maxX=Math.max(0,overlay.clientWidth-card.offsetWidth),maxY=Math.max(0,overlay.clientHeight-card.offsetHeight);probe.x=Math.max(0,Math.min(maxX,originX+event.clientX-startX));probe.y=Math.max(0,Math.min(maxY,originY+event.clientY-startY));card.style.left=`${probe.x}px`;card.style.top=`${probe.y}px`;};const end=event=>{if(event.pointerId!==pointerId)return;card.classList.remove('dragging');remember();window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);};window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);};}
 function renderMeasurementCards(){const overlay=$('measurementOverlay');overlay.replaceChildren();for(const probe of probes){const target=probe.kind==='time'?null:project.components.find(x=>x.id===probe.componentId);if(probe.kind!=='time'&&!target)continue;const family=probeFamily(probe.kind),card=document.createElement('article');card.className=`measurement-card measurement-${family}`;card.dataset.probeId=probe.id;card.style.left=`${probe.x||0}px`;card.style.top=`${probe.y||0}px`;makeProbeDraggable(card,probe,overlay);const head=document.createElement('div');head.className='measurement-card-head';const title=document.createElement('b'),actions=document.createElement('span');title.textContent=`${probeIcon(probe.kind)} ${probeTitle(probe.kind)}${target?` · ${M.library[target.type].label}`:''}`;if(['turns','angle','fourBarOutputAngle','outputAngle','displacement','time'].includes(probe.kind)){const zero=document.createElement('button');zero.textContent='0';zero.disabled=!!target&&!M.familyMeasurementValid(target,probe.kind,angles.get(target.id)||0);zero.title=zero.disabled?'Geometria no vàlida':'Posa a zero';zero.setAttribute('aria-label','Posa la mesura a zero');zero.onclick=()=>{probe.zero=probe.kind==='time'?simTime:probePosition(probe.kind,target);updateMeasurements();remember();};actions.append(zero);}const close=document.createElement('button');close.textContent='×';close.title='Tanca la mesura';close.setAttribute('aria-label','Tanca la mesura');close.onclick=()=>{probes=probes.filter(p=>p!==probe);renderMeasurementCards();remember();};actions.append(close);head.append(title,actions);const value=document.createElement('p');value.dataset.probeValue=probe.id;value.style.whiteSpace='pre-line';card.append(head,value);overlay.append(card);requestAnimationFrame(()=>{if(!card.isConnected)return;const maxX=Math.max(0,overlay.clientWidth-card.offsetWidth),maxY=Math.max(0,overlay.clientHeight-card.offsetHeight);probe.x=Math.max(0,Math.min(maxX,probe.x||0));probe.y=Math.max(0,Math.min(maxY,probe.y||0));card.style.left=`${probe.x}px`;card.style.top=`${probe.y}px`;});}updateMeasurements();}
 function roundedRect(ctx,x,y,w,h,r){const radius=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+radius,y);ctx.arcTo(x+w,y,x+w,y+h,radius);ctx.arcTo(x+w,y+h,x,y+h,radius);ctx.arcTo(x,y+h,x,y,radius);ctx.arcTo(x,y,x+w,y,radius);ctx.closePath();}
 function measurementPath(ctx,family,x,y,w,h){if(family==='rotation'){ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2-2,h/2-2,0,0,Math.PI*2);}else if(family==='angle'){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-42,y+h);ctx.lineTo(x+42,y+h);ctx.closePath();}else if(family==='time'){ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2-2,h/2-2,0,0,Math.PI*2);}else roundedRect(ctx,x,y,w,h,2);}
 function drawProbeOnPng(ctx,probe,snapshot){const card=document.querySelector(`[data-probe-id="${probe.id}"]`);if(!card)return;const family=probeFamily(probe.kind),x=card.offsetLeft,y=card.offsetTop,w=card.offsetWidth,h=card.offsetHeight,accent={rotation:'#20c4c8',angle:'#f0b85a',linear:'#78aef5',time:'#c69cff'}[family];ctx.save();measurementPath(ctx,family,x,y,w,h);ctx.fillStyle='#17222dea';ctx.fill();ctx.lineWidth=family==='linear'?5:3;ctx.strokeStyle=accent;ctx.stroke();if(family==='time'){roundedRect(ctx,x+w/2-17,y-8,34,12,6);ctx.fillStyle='#17222d';ctx.fill();ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.stroke();}ctx.fillStyle='#edf7fa';const centered=['rotation','time'].includes(family),left=centered?x+w/2:x+(family==='angle'?42:18);ctx.textAlign=centered?'center':'left';ctx.font='600 12px Segoe UI, sans-serif';ctx.fillText(`${probeIcon(probe.kind)} ${probeTitle(probe.kind)}`,left,y+(centered?42:30));if(snapshot.target){ctx.fillStyle='#9fb0bd';ctx.font='11px Segoe UI, sans-serif';ctx.fillText(snapshot.target,left,y+(centered?61:48));}ctx.fillStyle='#edf7fa';ctx.font='12px Segoe UI, sans-serif';const lines=snapshot.value.split('\n'),firstY=y+(centered?(snapshot.target?88:72):(snapshot.target?75:58));lines.forEach((line,index)=>ctx.fillText(line,left,firstY+index*18));ctx.restore();}
 async function exportPng(){const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight),clone=canvas.cloneNode(true);clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('width',width);clone.setAttribute('height',height);const style=document.createElementNS('http://www.w3.org/2000/svg','style');let css='';for(const sheet of document.styleSheets){try{css+=[...sheet.cssRules].map(rule=>rule.cssText).join('\n');}catch{}}style.textContent=css;clone.prepend(style);const snapshots=probes.map(probe=>{const target=probe.kind==='time'?null:project.components.find(c=>c.id===probe.componentId);return {probe,target:target?M.library[target.type].label:'',value:probeText(probe)};}),url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml'}));try{const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});const output=document.createElement('canvas'),scale=2;output.width=width*scale;output.height=height*scale;const ctx=output.getContext('2d');ctx.scale(scale,scale);ctx.drawImage(image,0,0,width,height);for(const snapshot of snapshots)drawProbeOnPng(ctx,snapshot.probe,snapshot);const link=document.createElement('a');link.download=`thosmotion-${new Date().toISOString().slice(0,10)}.png`;link.href=output.toDataURL('image/png');link.click();status('PNG exportat amb el muntatge i els instruments visibles.');}catch{status('No s’ha pogut generar el PNG.');}finally{URL.revokeObjectURL(url);}}
 const TRACE_COLORS=['#ffb34d','#54d6ff','#ff73b5','#9ce66e','#c69cff'],TRACE_LIMIT=800,SVG_NS='http://www.w3.org/2000/svg';
 function traceChoices(c){if(!c)return [];if(D.has(c.type))return [D.definitions[c.type].trace];if(c.type==='fourBar')return [['Punt mig de la biela','couplerPoint'],['Articulació del balancí','rockerPoint']];if(c.type==='lever')return [['Extrem de sortida','leverTip']];if(['fixedPulley','movablePulley','hoist'].includes(c.type))return [['Punt de la càrrega','loadPoint']];if(c.type==='crankSlider')return [['Passador de manovella','crankPin'],['Corredera','slider']];if(c.type==='rack')return [['Punt de la cremallera','rackPoint']];if(c.type==='camFollower')return [['Extrem del seguidor','follower']];return [];}
 function traceWorldPoint(trace){const c=project.components.find(item=>item.id===trace.componentId);if(!c)return null;const local=M.tracePoint(c,trace.kind,angles.get(c.id)||0);return local?{x:c.position.x+local.x,y:c.position.y+local.y}:null;}
 function sampleTraces(force=false){if(!traceRecording&&!force)return;for(const trace of traces){const point=traceWorldPoint(trace),lastPoint=trace.points.at(-1);if(!point)continue;if(force||!lastPoint||Math.hypot(point.x-lastPoint.x,point.y-lastPoint.y)>=.6){trace.points.push(point);if(trace.points.length>TRACE_LIMIT)trace.points.shift();}}}
 function updateTraceNodes(){for(const trace of traces){const line=world.querySelector(`[data-trace-id="${trace.id}"]`),head=world.querySelector(`[data-trace-head="${trace.id}"]`),points=trace.points.map(p=>`${p.x},${p.y}`).join(' '),lastPoint=trace.points.at(-1);if(line){line.setAttribute('points',points);line.setAttribute('stroke',trace.color);}if(head)head.setAttribute('display',lastPoint?'inline':'none');if(head&&lastPoint){head.setAttribute('cx',lastPoint.x);head.setAttribute('cy',lastPoint.y);head.setAttribute('fill',trace.color);}}}
 function renderTraces(){world.querySelector('#traceLayer')?.remove();world.querySelector('#driveTraces')?.remove();
  if(!traces.length)return;
  const createLayer=id=>{const layer=document.createElementNS(SVG_NS,'g');layer.id=id;layer.setAttribute('pointer-events','none');return layer;};
  const back=createLayer('traceLayer'),front=createLayer('driveTraces');
  for(const trace of traces){
   const layer=D.has(project.components.find(c=>c.id===trace.componentId)?.type)?front:back;
   const line=document.createElementNS(SVG_NS,'polyline');line.dataset.traceId=trace.id;line.setAttribute('fill','none');line.setAttribute('stroke',trace.color);line.setAttribute('stroke-width','2');line.setAttribute('stroke-opacity','.82');line.setAttribute('stroke-linejoin','round');line.setAttribute('stroke-linecap','round');line.setAttribute('vector-effect','non-scaling-stroke');layer.append(line);const head=document.createElementNS(SVG_NS,'circle');head.dataset.traceHead=trace.id;head.setAttribute('r','3');head.setAttribute('stroke','#111922');head.setAttribute('stroke-width','1');head.setAttribute('vector-effect','non-scaling-stroke');layer.append(head);}world.prepend(back);world.append(front);updateTraceNodes();}
 function addTrace(c,kind,label){if(!c)return false;const existing=traces.find(trace=>trace.componentId===c.id&&trace.kind===kind);if(existing){existing.points=[];existing.color=TRACE_COLORS[(TRACE_COLORS.indexOf(existing.color)+1)%TRACE_COLORS.length];}else traces.push({id:crypto.randomUUID(),componentId:c.id,kind,label,color:TRACE_COLORS[traces.length%TRACE_COLORS.length],points:[]});traceRecording=true;sampleTraces(true);renderTraces();remember();return !existing;}
 function openTraceMenu(button){const menu=$('measureMenu'),c=current(),choices=traceChoices(c);menu.replaceChildren();if(!choices.length){const note=document.createElement('button');note.disabled=true;note.textContent='Selecciona un mecanisme amb punts traçables';menu.append(note);}for(const [label,kind]of choices){const item=document.createElement('button');item.textContent=`＋ ${label}`;item.onclick=e=>{e.stopPropagation();const added=addTrace(c,kind,label);menu.hidden=true;status(added?`Traça «${label}» iniciada.`:`Traça «${label}» reiniciada amb un color nou.`);};menu.append(item);}if(traces.length){const divider=document.createElement('hr');menu.append(divider);const toggle=document.createElement('button');toggle.textContent=traceRecording?'Ⅱ Atura les traces':'▶ Reprèn les traces';toggle.onclick=e=>{e.stopPropagation();traceRecording=!traceRecording;remember();menu.hidden=true;status(traceRecording?'Traça de moviment represa.':'Traça de moviment aturada.');};const colors=document.createElement('button');colors.textContent='◐ Canvia els colors';colors.onclick=e=>{e.stopPropagation();for(const trace of traces)trace.color=TRACE_COLORS[(TRACE_COLORS.indexOf(trace.color)+1)%TRACE_COLORS.length];renderTraces();remember();menu.hidden=true;status('Colors de les traces actualitzats.');};const clear=document.createElement('button');clear.textContent='× Esborra les traces';clear.onclick=e=>{e.stopPropagation();traces=[];renderTraces();remember();menu.hidden=true;status('Traces esborrades.');};menu.append(toggle,colors,clear);}menu.hidden=false;const box=button.getBoundingClientRect();menu.style.left=`${Math.max(8,Math.min(box.left,window.innerWidth-menu.offsetWidth-8))}px`;menu.style.top=`${box.bottom+5}px`;}
 const measurementMenus={rotation:[['Tacòmetre','tachometer'],['Velocitat de sortida','outputSpeed'],['Sortida A · diferencial','tachometerA'],['Sortida B · diferencial','tachometerB'],['Velocitat del balancí','fourBarOutputSpeed'],['Comptador de voltes','turns']],angle:[['Mesurador angular','angle'],['Angle de sortida','outputAngle'],['Angle del balancí','fourBarOutputAngle']],linear:[['Velocitat lineal','linearSpeed'],['Desplaçament','displacement']],time:[['Cronòmetre','time']]};
 function openMeasurementMenu(group,button){const menu=$('measureMenu'),c=current();menu.replaceChildren();for(const [label,kind]of measurementMenus[group]){const item=document.createElement('button');item.type='button';item.role='menuitem';item.textContent=D.has(c?.type)&&['tachometer','turns','angle'].includes(kind)?label+' · entrada':label;item.disabled=!probeCompatible(kind,c);item.title=item.disabled?'Selecciona un component compatible':`Afegeix ${label.toLowerCase()}`;item.onclick=e=>{e.stopPropagation();const added=addProbe(kind,current());menu.hidden=true;refresh(false);status(added?`${label} afegit al llenç.`:`${label} ja és actiu per a aquesta selecció.`);};menu.append(item);}menu.hidden=false;const box=button.getBoundingClientRect();menu.style.left=`${Math.max(8,Math.min(box.left,window.innerWidth-menu.offsetWidth-8))}px`;menu.style.top=`${box.bottom+5}px`;}
 function componentInfo(c){const s=solution.states.get(c.id);if(T.families.has(c.type))return T.families.info(c,s,angles.get(c.id)||0);if(c.type==='manualCrank'){const angle=(angles.get(c.id)||0)*180/Math.PI;return `Manovella manual · R = ${c.properties.radius} mm\nangle = ${angle.toLocaleString('ca',{maximumFractionDigits:1})}°\nArrossega la nansa per accionar el mecanisme.`;}if(c.type==='support')return 'Suport / punt fix\nUnió estructural al bastidor\nNo transmet moviment.';if(s.motion==='linear'){const v=s.linearSpeed;return `${M.library[c.type].label} · Z = ${c.properties.teeth} · m = ${c.properties.module}\nv = ${v.toLocaleString('ca',{maximumFractionDigits:3})} mm/s\n${s.conflict?'Bloquejada':v>0?'Cap a la dreta':v<0?'Cap a l’esquerra':'Aturada'}`;}const n=s.rpm,detail=c.type==='gear'?` · Z = ${c.properties.teeth}`:['pulley','frictionWheel'].includes(c.type)?` · D = ${c.properties.diameter} mm`:c.type==='sprocket'?` · Z = ${c.properties.teeth} · pas = ${c.properties.pitch} mm`:c.type==='worm'?` · entrades = ${c.properties.starts} · m = ${c.properties.module}`:c.type==='wormWheel'?` · Z = ${c.properties.teeth} · m = ${c.properties.module}`:c.type==='crankSlider'?` · R = ${c.properties.crankRadius} mm · L = ${c.properties.rodLength} mm`:c.type==='camFollower'?` · R = ${c.properties.baseRadius} mm · e = ${c.properties.eccentricity} mm`:'';return `${M.library[c.type].label}${detail}\nn = ${n.toLocaleString('ca',{maximumFractionDigits:3})} rpm\nω = ${M.rpmToRad(n).toLocaleString('ca',{maximumFractionDigits:3})} rad/s${c.type==='crankSlider'?`\ns corredera = ${M.sliderDisplacement(c,angles.get(c.id)||0).toLocaleString('ca',{maximumFractionDigits:2})} mm`:c.type==='camFollower'?`\nalçament = ${M.camLift(c,-(angles.get(c.id)||0)).toLocaleString('ca',{maximumFractionDigits:2})} mm`:''}\n${s.conflict?'Bloquejat':n>0?'Antihorari':n<0?'Horari':'Aturat'}${s.ratio?`\ni acumulada = ${Math.abs(1/s.ratio).toLocaleString('ca',{maximumFractionDigits:3})}`:''}`;}
 function info(c){return componentInfo(c)+'\n'+(educationContext.roles.get(c.id)||'');}
 function svgNode(tag,attrs,parent){const node=document.createElementNS(SVG_NS,tag);for(const [key,value]of Object.entries(attrs))node.setAttribute(key,value);parent.append(node);return node;}
 function renderEducation(){
  const box=$('diagnostics'),list=$('diagnosticList'),issueKey=educationContext.issues.map(d=>d.kind+':'+d.ids.join(',')).join('|');box.hidden=!educationContext.issues.length;if(issueKey&&issueKey!==lastIssueKey)box.open=true;lastIssueKey=issueKey;$('diagnosticCount').textContent=educationContext.issues.length;list.replaceChildren();
  for(const issue of educationContext.issues){const article=document.createElement('article');article.className='diagnostic-item '+(issue.kind==='CONFLICT'?'conflict':'warning');const button=document.createElement('button');button.textContent=(issue.kind==='CONFLICT'?'× ':'⚠ ')+issue.message;button.title='Selecciona una peça del conjunt';button.onclick=()=>{const index=issue.ids.indexOf(selected);extras=[];selected=issue.ids[(index+1)%issue.ids.length];panelCollapsed=false;refresh(false);};const advice=document.createElement('p');advice.textContent=issue.advice;article.append(button,advice);list.append(article);}
  guideNodes=new Map();
  for(const c of project.components){const node=renderer.nodes.get(c.id);if(!node)continue;const issue=educationContext.issues.find(d=>d.ids.includes(c.id));if(issue){const b=M.bounds(c),badge=svgNode('g',{class:'mechanism-badge '+(issue.kind==='CONFLICT'?'conflict':'warning'),transform:`translate(${b.offsetX+b.halfWidth+5} ${b.offsetY-b.halfHeight-5})`,'pointer-events':'none'},node.g);svgNode('circle',{r:5},badge);const mark=svgNode('text',{'text-anchor':'middle',y:2.8},badge);mark.textContent=issue.kind==='CONFLICT'?'×':'!';svgNode('title',{},badge).textContent=issue.message;node.g.setAttribute('aria-label',M.library[c.type].label+' · '+issue.message);}
   if(showMovement&&c.type!=='support'){const layer=svgNode('g',{class:'movement-guide','pointer-events':'none'},node.g),rotation=svgNode('path',{fill:'none'},layer),linear=svgNode('path',{fill:'none'},layer);guideNodes.set(c.id,{rotation,linear});}
  }
  updateMotionGuides();
 }
 function updateMotionGuides(){for(const [id,nodes]of guideNodes){const c=project.components.find(c=>c.id===id),hints=E.motion(c,solution.states.get(id),angles.get(id)||0);nodes.rotation.setAttribute('display','none');nodes.linear.setAttribute('display','none');for(const hint of hints){if(hint.kind==='rotation'){const r=(c.type==='crankSlider'?c.properties.crankRadius:c.type==='camFollower'?c.properties.baseRadius+c.properties.eccentricity:M.radius(c))+10,x=hint.direction>0?-r:r;nodes.rotation.setAttribute('d',`M0,${-r} A${r},${r} 0 0 ${hint.direction>0?0:1} ${x},0 M${x-3},-5 L${x},0 L${x+3},-5`);nodes.rotation.setAttribute('display','inline');}else{const x=hint.point.x+(hint.axis==='y'?14:0),y=hint.point.y+(hint.axis==='x'?-12:0),d=hint.direction,head=12*d;nodes.linear.setAttribute('d',hint.axis==='x'?`M${x-12*d},${y} L${x+head},${y} M${x+head-5*d},${y-3} L${x+head},${y} L${x+head-5*d},${y+3}`:`M${x},${y-12*d} L${x},${y+head} M${x-3},${y+head-5*d} L${x},${y+head} L${x+3},${y+head-5*d}`);nodes.linear.setAttribute('display','inline');}}}}
 function clearPreview(){for(const node of renderer.nodes.values())node.g.removeAttribute('data-connection-state');$('connectionHint').hidden=true;}
 function showPreview(preview,moving){clearPreview();if(!preview)return;for(const id of [moving?.id,preview.targetId])renderer.nodes.get(id)?.g.setAttribute('data-connection-state',preview.state);$('connectionHint').dataset.state=preview.state;$('connectionHint').textContent=preview.message;$('connectionHint').hidden=false;status(preview.message);}
 function syncPanel(){const button=$('togglePanel');$('sidePanel').hidden=panelCollapsed;button.setAttribute('aria-expanded',String(!panelCollapsed));button.title=panelCollapsed?'Mostra el panell de components':'Amaga el panell de components';button.setAttribute('aria-label',button.title);}
 function inspect(){const c=current();if(c)panelCollapsed=false;syncPanel();$('componentLibrary').hidden=!!c;$('inspector').hidden=!c;if(!c)return;$('name').textContent=M.library[c.type].label;$('fields').replaceChildren();
  function field(label,key,min,max,step){const row=document.createElement('label');row.append(document.createTextNode(label));const input=document.createElement('input');input.type='number';Object.assign(input,{min,max,step,value:c.properties[key]});input.onchange=()=>{const v=Number(input.value);if(!input.checkValidity()||!Number.isFinite(v)){input.value=c.properties[key];return;}const count=project.connections.length;edit(()=>c.properties[key]=v);if(project.connections.length<count)status('El canvi ha trencat una connexió: torna a apropar els components per connectar-los.');};row.append(input);$('fields').append(row);}
  if(T.families.has(c.type)){for(const f of T.families.definitions[c.type].fields)field(f.label,f.key,f.min,f.max,f.step);}else if(['gear','rack','wormWheel'].includes(c.type)){field('Dents','teeth',c.type==='wormWheel'?12:8,c.type==='rack'?60:120,1);field('Mòdul (mm)','module',.5,5,.5);}else if(['pulley','frictionWheel'].includes(c.type))field('Diàmetre (mm)','diameter',10,240,1);else if(c.type==='sprocket'){field('Dents','teeth',8,80,1);field('Pas (mm)','pitch',5,25.4,.1);}else if(c.type==='worm'){field('Entrades','starts',1,4,1);field('Mòdul (mm)','module',.5,5,.5);}else if(c.type==='crankSlider'){field('Radi manovella (mm)','crankRadius',5,c.properties.rodLength-1,1);field('Longitud biela (mm)','rodLength',c.properties.crankRadius+1,240,1);}else if(c.type==='camFollower'){field('Radi lleva (mm)','baseRadius',10,80,1);field('Excentricitat (mm)','eccentricity',1,c.properties.baseRadius,1);}else if(c.type==='manualCrank')field('Radi (mm)','radius',12,60,1);else if(c.type==='motor'){field('Velocitat (rpm)','rpm',-600,600,1);const row=document.createElement('label');row.textContent='Motor actiu';const check=document.createElement('input');check.type='checkbox';check.checked=c.properties.active;check.onchange=()=>edit(()=>c.properties.active=check.checked);row.append(check);$('fields').append(row);}
  $('values').textContent=info(c);$('values').style.whiteSpace='pre-line';const hasPulley=project.components.some(x=>x!==c&&x.type==='pulley'),hasSprocket=project.components.some(x=>x!==c&&x.type==='sprocket'),wormType=c.type==='worm'?'wormWheel':c.type==='wormWheel'?'worm':null,hasWorm=wormType&&project.components.some(x=>x.type===wormType);for(const id of ['connectBeltOpen','connectBeltCrossed']){$(id).hidden=c.type!=='pulley';$(id).disabled=!hasPulley;$(id).title=hasPulley?'Connecta amb una altra politja':'Afegeix una segona politja';}$('connectChain').hidden=c.type!=='sprocket';$('connectChain').disabled=!hasSprocket;$('connectChain').title=hasSprocket?'Connecta amb un altre pinyó':'Afegeix un segon pinyó';$('connectWorm').hidden=!wormType;$('connectWorm').disabled=!hasWorm;$('connectWorm').title=hasWorm?'Connecta el cargol i la corona':`Afegeix ${c.type==='worm'?'una corona':'un cargol sense fi'}`;$('disconnect').disabled=!project.connections.some(e=>e.a===c.id||e.b===c.id);
 }
 function fit(){if(!project.components.length){view={x:canvas.clientWidth/2,y:canvas.clientHeight/2,scale:2};refresh(false);return;}const xs=project.components.map(c=>{
   const mount=c.type==='motor'&&project.connections.find(e=>e.type==='shaft'&&(e.a===c.id||e.b===c.id));
   const partner=mount&&project.components.find(x=>x.id===(mount.a===c.id?mount.b:mount.a));
   const offset=partner?M.radius(partner)+45:0;
   return c.position.x+M.bounds(c).offsetX-M.bounds(c).halfWidth-25-offset;
  }),ys=project.components.map(c=>c.position.y+M.bounds(c).offsetY-M.bounds(c).halfHeight-25);const minX=Math.min(...xs),minY=Math.min(...ys),maxX=Math.max(...project.components.map(c=>c.position.x+M.bounds(c).offsetX+M.bounds(c).halfWidth+25)),maxY=Math.max(...project.components.map(c=>c.position.y+M.bounds(c).offsetY+M.bounds(c).halfHeight+45));view.scale=Math.max(.3,Math.min(3,(canvas.clientWidth-100)/(maxX-minX),(canvas.clientHeight-100)/(maxY-minY)));view.x=canvas.clientWidth/2-(minX+maxX)/2*view.scale;view.y=canvas.clientHeight/2-(minY+maxY)/2*view.scale;refresh(false);}
 document.querySelectorAll('[data-add]').forEach(btn=>btn.onclick=()=>{if(project.components.length>=M.MAX_COMPONENTS){status('Límit de 200 components.');return;}edit(()=>{const c=M.create(btn.dataset.add,(canvas.clientWidth/2-view.x)/view.scale,(canvas.clientHeight/2-view.y)/view.scale);project.components.push(c);C.snap(project,c);selectOne(c.id);});});
 $('example').onchange=()=>{const kind=$('example').value;if(!kind)return;edit(()=>{project=M.empty();extras=[];multi=false;pendingLink=null;traces=[];probes=[];simTime=0;if(T.families.isExample(kind)){const example=T.families.example(kind);project=example.project;selected=example.selected;}else if(kind==='compound'){const motor=M.create('motor',0,0),shaftA=M.create('shaft',0,0),g1=M.create('gear',0,0),shaftB=M.create('shaft',60,0),g2=M.create('gear',60,0),g3=M.create('gear',60,0),shaftC=M.create('shaft',120,0),g4=M.create('gear',120,0);motor.properties.rpm=100;g1.properties.teeth=20;g2.properties.teeth=40;g3.properties.teeth=10;g4.properties.teeth=50;project.components=[motor,shaftA,g1,shaftB,g2,g3,shaftC,g4];for(const c of project.components)C.snap(project,c);selected=g4.id;}else if(kind.startsWith('belt-')){const motor=M.create('motor',0,0),a=M.create('pulley',0,0),b=M.create('pulley',130,0);a.properties.diameter=80;b.properties.diameter=40;project.components=[motor,a,b];C.snap(project,motor);project.connections.push({id:crypto.randomUUID(),type:'belt',a:a.id,b:b.id,crossed:kind==='belt-crossed'});selected=b.id;}else if(kind==='support'){const shaft=M.create('shaft',0,0),crank=M.create('manualCrank',0,0),support=M.create('support',0,0);project.components=[shaft,crank,support];C.snap(project,crank);C.snap(project,support);selected=support.id;}else if(kind==='manual-crank'){const a=M.create('gear',0,0),crank=M.create('manualCrank',0,0),b=M.create('gear',60,0);b.properties.teeth=40;project.components=[a,crank,b];C.snap(project,crank);C.snap(project,b);selected=crank.id;}else if(kind==='friction'){const motor=M.create('motor',0,0),a=M.create('frictionWheel',0,0),b=M.create('frictionWheel',60,0);motor.properties.rpm=120;a.properties.diameter=40;b.properties.diameter=80;project.components=[motor,a,b];C.snap(project,a);C.snap(project,b);selected=b.id;}else if(kind==='chain'){const motor=M.create('motor',0,0),a=M.create('sprocket',0,0),b=M.create('sprocket',160,0);motor.properties.rpm=60;a.properties.teeth=16;b.properties.teeth=32;project.components=[motor,a,b];C.snap(project,a);project.connections.push({id:crypto.randomUUID(),type:'chain',a:a.id,b:b.id});selected=b.id;}else if(kind==='worm'){const motor=M.create('motor',0,0),worm=M.create('worm',0,0),wheel=M.create('wormWheel',100,0);motor.properties.rpm=120;project.components=[motor,worm,wheel];C.snap(project,worm);project.connections.push({id:crypto.randomUUID(),type:'worm',a:worm.id,b:wheel.id});selected=wheel.id;}else if(kind==='trace-crank'){const motor=M.create('motor',0,0),mechanism=M.create('crankSlider',0,0);motor.properties.rpm=30;project.components=[motor,mechanism];C.snap(project,mechanism);selected=mechanism.id;}else if(kind==='trace-linear'){const motorA=M.create('motor',-110,-45),gear=M.create('gear',-110,-45),rack=M.create('rack',-110,-25),motorB=M.create('motor',105,45),cam=M.create('camFollower',105,45);motorA.properties.rpm=30;motorB.properties.rpm=30;project.components=[motorA,gear,rack,motorB,cam];C.snap(project,gear);C.snap(project,rack);C.snap(project,cam);selected=cam.id;}else if(kind==='rack'){const motor=M.create('motor',0,0),gear=M.create('gear',0,0),rack=M.create('rack',0,20);motor.properties.rpm=60;project.components=[motor,gear,rack];C.snap(project,gear);C.snap(project,rack);selected=rack.id;}else if(['crank-slider','cam-follower'].includes(kind)){const motor=M.create('motor',0,0),mechanism=M.create(kind==='crank-slider'?'crankSlider':'camFollower',0,0);motor.properties.rpm=30;project.components=[motor,mechanism];C.snap(project,mechanism);selected=mechanism.id;}else{const ratio=kind==='reducer'?2:kind==='equal'?1:.5,motor=M.create('motor',0,0),a=M.create('gear',0,0),b=M.create('gear',20+20*ratio,0);b.properties.teeth=20*ratio;project.components=[motor,a,b];C.snap(project,a);C.snap(project,b);selected=b.id;}});$('example').value='';fit();if(D.has(kind)){addProbe(kind==='leadScrew'?'displacement':'outputAngle',current());status('Prem ▶ i compara el gir de l’entrada amb la mesura de sortida.');}else if(T.families.isExample(kind))status(kind==='advancedLever'?'Palanca preparada: arrossega la nansa taronja de la manovella.':'Exemple preparat: prem ▶ i consulta les propietats del mecanisme.');if(kind==='trace-crank'){const mechanism=project.components.find(c=>c.type==='crankSlider');addTrace(mechanism,'crankPin','Passador de manovella');addTrace(mechanism,'slider','Corredera');status('Exemple preparat: prem ▶. El cercle és el recorregut del passador i la línia, el de la corredera.');}else if(kind==='trace-linear'){const rack=project.components.find(c=>c.type==='rack'),cam=project.components.find(c=>c.type==='camFollower');addTrace(rack,'rackPoint','Punt de la cremallera');addTrace(cam,'follower','Extrem del seguidor');status('Exemple preparat: prem ▶ per comparar les traces lineals de la cremallera i del seguidor.');}};
 $('new').onclick=()=>{edit(()=>{project=M.empty();selectOne(null);multi=false;pendingLink=null;probes=[];traces=[];simTime=0;});fit();};$('undo').onclick=()=>history(past,future);$('redo').onclick=()=>history(future,past);
 $('delete').onclick=()=>action('delete');
 $('duplicate').onclick=()=>action('duplicate');
 $('disconnect').onclick=()=>edit(()=>project.connections=project.connections.filter(e=>e.a!==selected&&e.b!==selected));$('close').onclick=()=>{pendingLink=null;selectOne(null);refresh(false);};$('collapsePanel').onclick=()=>{pendingLink=null;clearPreview();panelCollapsed=true;syncPanel();};$('togglePanel').onclick=()=>{pendingLink=null;clearPreview();panelCollapsed=!panelCollapsed;syncPanel();};
 document.querySelectorAll('[data-measure-menu]').forEach(button=>button.onclick=e=>{e.stopPropagation();openMeasurementMenu(button.dataset.measureMenu,button);});$('traceTool').onclick=e=>{e.stopPropagation();openTraceMenu($('traceTool'));};$('measureMenu').onclick=e=>e.stopPropagation();document.addEventListener('click',()=>$('measureMenu').hidden=true);
 $('movementGuides').onclick=()=>{showMovement=!showMovement;syncMovement();refresh(false);};
 $('play').onclick=()=>{
  running=!running;setPlayButton();lab.draw();
  status(educationContext.issues.map(d=>d.message).join(' ')||(running?'Simulació en marxa':'En pausa'));
  if(!running&&(probes.length||traces.length))remember();
 };
 $('reset').onclick=()=>{
  pause();simTime=0;refresh();
  for(const probe of probes){
   const c=project.components.find(x=>x.id===probe.componentId);
   probe.zero=probe.kind==='time'?0:c?probePosition(probe.kind,c):0;
  }
  for(const trace of traces)trace.points=[];
  sampleTraces(true);updateTraceNodes();updateMeasurements();
  if(probes.length||traces.length)remember();
 };
 function integrate(dt){
  simTime+=dt;
  for(const c of project.components){
   const s=solution.states.get(c.id),before=angles.get(c.id)||0;
   const after=before+(s.motion==='linear'?s.linearSpeed:M.rpmToRad(s.rpm))*dt;
   if(c.type==='ratchet')D.ratchetStep(c,before,after);
   angles.set(c.id,after);
  }
 }
 function advance(dt){
  if($('lab').hidden)integrate(dt);
  else{
   const steps=Math.max(1,Math.ceil(dt*120));
   for(let i=0;i<steps;i++){
    integrate(dt/steps);
    lab.sample(!running&&i===steps-1);
   }
  }
  renderer.animate(angles);
  const c=current();
  if(c&&(D.has(c.type)||T.families.linearTypes.includes(c.type)||['crankSlider','camFollower','manualCrank'].includes(c.type)))$('values').textContent=info(c);
  updateMotionGuides();sampleTraces();updateTraceNodes();updateMeasurements();}
 $('step').onclick=()=>{pause();advance(1/60);};$('fit').onclick=fit;$('pan').onclick=()=>{panMode=!panMode;$('pan').setAttribute('aria-pressed',panMode);};$('help').onclick=()=>$('helpBox').hidden=!$('helpBox').hidden;
 function linkTypes(type,c){if(type==='chain')return {first:'sprocket',second:'sprocket',name:'pinyó de cadena'};if(type==='worm')return c?.type==='worm'?{first:'worm',second:'wormWheel',name:'corona'}:c?.type==='wormWheel'?{first:'wormWheel',second:'worm',name:'cargol sense fi'}:null;return {first:'pulley',second:'pulley',name:'politja'};}
 function startLink(type,crossed=false){const c=current(),spec=linkTypes(type,c),other=spec&&project.components.some(x=>x!==c&&x.type===spec.second);pendingLink=null;clearPreview();if(!c||!spec||c.type!==spec.first){status('Selecciona primer una peça compatible.');return;}if(!other){status(`Afegeix un segon component compatible abans de crear la connexió.`);return;}pendingLink={first:c.id,type,crossed};status(`Clica ${spec.name==='politja'?'la segona':'el component'} ${spec.name} per crear ${type==='chain'?'la cadena':type==='worm'?"l'engranatge":`una corretja ${crossed?'creuada':'oberta'}`}. Prem Esc per cancel·lar.`);}
 $('connectBeltOpen').onclick=()=>startLink('belt',false);$('connectBeltCrossed').onclick=()=>startLink('belt',true);$('connectChain').onclick=()=>startLink('chain');$('connectWorm').onclick=()=>startLink('worm');
 function finishLink(c){const link=pendingLink,first=project.components.find(x=>x.id===link.first),spec=linkTypes(link.type,first),expected=spec?.second,label=link.type==='chain'?'pinyons':link.type==='worm'?'cargol i corona':'politges';pendingLink=null;clearPreview();if(!first){status('Connexió cancel·lada: la primera peça ja no existeix.');return;}if(!c||c.type!==expected){status(`Connexió cancel·lada: selecciona ${spec?.name||'una peça compatible'}.`);return;}if(c===first){status('Connexió cancel·lada: selecciona una segona peça diferent.');return;}if(link.type==='chain'&&Math.abs(first.properties.pitch-c.properties.pitch)>M.EPS){status('Connexió cancel·lada: els dos pinyons han de tenir el mateix pas de cadena.');return;}if(link.type==='worm'&&Math.abs(first.properties.module-c.properties.module)>M.EPS){status('Connexió cancel·lada: el cargol i la corona han de tenir el mateix mòdul.');return;}const minDistance=M.radius(first)+M.radius(c);if(C.distance(first,c)<=minDistance){status(`Connexió cancel·lada: les peces se superposen.`);return;}const existing=project.connections.some(x=>x.type===link.type&&((x.a===first.id&&x.b===c.id)||(x.a===c.id&&x.b===first.id)));if(existing){status(`Connexió cancel·lada: ${label} ja estan connectats.`);return;}const before=capture(),connection={id:crypto.randomUUID(),type:link.type,a:first.id,b:c.id};if(link.type==='belt')connection.crossed=link.crossed;project.connections.push(connection);selectOne(c.id);commit(before);status(link.type==='chain'?'Cadena creada.':link.type==='worm'?'Cargol i corona engranats.':`Corretja ${link.crossed?'creuada':'oberta'} creada.`);return;}
 canvas.onpointerdown=e=>{
  if(e.button!==0&&e.button!==1)return;
  const id=e.target.closest('[data-id]')?.dataset.id,c=project.components.find(x=>x.id===id);
  $('tooltip').hidden=true;
  if(pendingLink&&e.button===0)return finishLink(c);
  if(c&&!panMode&&e.button===0&&(e.shiftKey||e.ctrlKey||e.metaKey||multi)){pause();togglePick(id);return;}
  const handleId=e.target.closest('[data-manual-handle]')?.dataset.manualHandle;
  if(handleId&&e.button===0&&!panMode){
   const handle=project.components.find(x=>x.id===handleId);
   if(handle){
    pause();selectOne(handle.id);const p=point(e);canvas.setPointerCapture(e.pointerId);
    drag={kind:'manual',phases:T.renderer.phases(project),before:capture(),c:handle,lastAngle:Math.atan2(p.y-handle.position.y,p.x-handle.position.x)};
    refresh(false);status('Gira la manovella arrossegant la nansa.');return;
   }
  }
  if(c&&!panMode&&e.button===0){
   pause();
   if(!picked().includes(id))selectOne(id);
   else selectIds([...picked().filter(x=>x!==id),id]);
   const ids=picked();
   if(project.components.some(x=>ids.includes(x.id)&&x.locked)){
    refresh(false);status('Posició bloquejada. Desbloqueja la selecció per moure-la.');return;
   }
   canvas.setPointerCapture(e.pointerId);
   drag={kind:'component',before:capture(),ids,c,start:point(e),moved:false};refresh(false);
  }else{
   canvas.setPointerCapture(e.pointerId);
   selectOne(null);drag={kind:'pan',x:e.clientX,y:e.clientY,origin:{...view}};refresh(false);
  }
 };

 canvas.onpointermove=e=>{if(drag){if(drag.kind==='pan'){view.x=drag.origin.x+e.clientX-drag.x;view.y=drag.origin.y+e.clientY-drag.y;world.setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.scale})`);}else if(drag.kind==='manual'){const p=point(e),next=Math.atan2(p.y-drag.c.position.y,p.x-drag.c.position.x),screenDelta=Math.atan2(Math.sin(next-drag.lastAngle),Math.cos(next-drag.lastAngle));drag.lastAngle=next;drag.c.rotation-=screenDelta;
   const nextAngles=T.renderer.phases(project);
   for(const c of project.components)if(c.type==='ratchet'){
    const from=drag.phases.get(c.id),to=nextAngles.get(c.id);
    if(from!==to)D.ratchetStep(c,from,to,true);
   }
   drag.phases=angles=nextAngles;renderer.animate(angles);updateMotionGuides();sampleTraces();updateTraceNodes();updateMeasurements();$('values').textContent=info(drag.c);status('Manovella manual · deixa anar per fixar la posició.');}else{const p=point(e),dx=p.x-drag.start.x,dy=p.y-drag.start.y;
   if(!drag.moved&&Math.hypot(dx,dy)*view.scale<2)return;
   drag.moved=true;
   const byId=new Map(drag.before.components.map(c=>[c.id,c]));
   for(const c of project.components)if(drag.ids.includes(c.id))c.position={...byId.get(c.id).position};
   project.connections=clone(drag.before.connections);
   X.move(project,drag.ids,dx,dy);refresh(false);
   if(drag.ids.length===1)showPreview(E.preview(project,drag.c),drag.c);
  }return;}
  const id=e.target.closest('[data-id]')?.dataset.id,c=project.components.find(c=>c.id===id);hover=c;if(pendingLink){const first=project.components.find(c=>c.id===pendingLink.first);showPreview(E.preview(project,first,c,pendingLink),first);$('tooltip').hidden=true;return;}$('tooltip').hidden=!c;if(c){$('tooltip').textContent=info(c);const box=canvas.getBoundingClientRect();$('tooltip').style.left=Math.max(8,Math.min(e.clientX-box.left+15,canvas.clientWidth-$('tooltip').offsetWidth-8))+'px';$('tooltip').style.top=Math.max(8,Math.min(e.clientY-box.top+15,canvas.clientHeight-$('tooltip').offsetHeight-8))+'px';}};
 function finish(cancel=false){
  if(!drag)return;
  const action=drag;drag=null;clearPreview();
  if(action.kind==='pan')return;
  if(cancel){restoreWorkspace(action.before);return;}
  if(action.kind==='component'){
   if(!action.moved)return;
   if(action.ids.length===1)C.snap(project,action.c);
  }
  commit(action.before);
 }
 canvas.onpointerup=()=>finish();canvas.onpointercancel=()=>finish(true);canvas.onpointerleave=()=>{$('tooltip').hidden=true;hover=null;if(!drag)clearPreview();};
 canvas.addEventListener('wheel',e=>{e.preventDefault();const p=point(e),box=canvas.getBoundingClientRect();view.scale=Math.max(.3,Math.min(6,view.scale*Math.exp(-e.deltaY*.001)));view.x=e.clientX-box.left-p.x*view.scale;view.y=e.clientY-box.top-p.y*view.scale;refresh(false);},{passive:false});
 document.addEventListener('keydown',e=>{
  if(notebook.open()||e.target.closest('#nbDock')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  const mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(e.key==='Escape'){
   $('measureMenu').hidden=true;clearPreview();finish(true);pendingLink=null;selectOne(null);multi=false;refresh(false);return;
  }
  if(drag)return;
  if(mod&&k==='z'){e.preventDefault();history(e.shiftKey?future:past,e.shiftKey?past:future);}
  else if(mod&&k==='y'){e.preventDefault();history(future,past);}
  else if(mod&&['a','c','v','d','g'].includes(k)){
   if(k==='c'&&!window.getSelection().isCollapsed)return;
   e.preventDefault();action(({a:'all',c:'copy',v:'paste',d:'duplicate',g:e.shiftKey?'ungroup':'group'})[k]);
  }else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();action('delete');}
  else if(e.key.startsWith('Arrow')&&current()){
   e.preventDefault();const ids=picked(),step=e.shiftKey?10:2;
   edit(()=>X.move(project,ids,e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0,e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0));
  }
 });
 $('save').onclick=()=>{if(notebook.active())return notebook.save();const url=URL.createObjectURL(new Blob([serialize()],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='thosmotion.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};$('exportPng').onclick=exportPng;

 $('open').onclick=()=>$('file').click();$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;try{if(f.size>32000000)throw Error('El fitxer supera el límit de 32 MB.');load(JSON.parse(await f.text()));}catch(e){status(e.message);}finally{$('file').value='';}};
 $('recover').onclick=()=>{try{const text=localStorage.getItem(KEY);if(text)load(JSON.parse(text));}catch(e){status(e.message);}};
 try{$('recover').hidden=!localStorage.getItem(KEY);}catch{}
 // The notebook swaps editor sessions without writing to the free project's backup.
 let freeState=null;
 function syncMovement(){
  const button=$('movementGuides');
  button.setAttribute('aria-pressed',String(showMovement));
  button.title=showMovement?'Amaga les fletxes de moviment':'Mostra les fletxes de moviment';
  button.setAttribute('aria-label',button.title);
 }
 function toolbarMode(active){
  const button=$('save');
  button.title=active?'Desa el quadern':'Desa el projecte';
  button.setAttribute('aria-label',button.title);
  $('helpBox').hidden=true;$('measureMenu').hidden=true;$('tooltip').hidden=true;
  $('notebook').setAttribute('aria-pressed',String(active));pendingLink=null;
 }
 const notebook=T.notebook.init({
  pause,fit,
  enter(first,p,focus){
   pause();finish(true);
   if(first)freeState={project,selected,extras,multi,clip,angles,view,past,future,probes,traces,traceRecording,simTime,panMode,panelCollapsed,showMovement,speed:$('speed').value,graph:lab.session()};
   lab.restore(null);clip=null;extras=[];multi=false;
   toolbarMode(true);
   project=p;selected=p.components[focus]?.id||null;
   past=[];future=[];traces=[];probes=[];traceRecording=true;simTime=0;
   panMode=false;panelCollapsed=false;showMovement=false;view={...view};
   $('speed').value='1';syncMovement();
   $('pan').setAttribute('aria-pressed','false');
   syncPanel();refresh();fit();
  },
  leave(){
   pause();toolbarMode(false);
   ({project,selected,extras,multi,clip,angles,view,past,future,probes,traces,traceRecording,simTime,panMode,panelCollapsed,showMovement}=freeState);
   $('speed').value=freeState.speed;
   syncMovement();
   $('pan').setAttribute('aria-pressed',String(panMode));
   refresh(false);lab.restore(freeState.graph);panelCollapsed=freeState.panelCollapsed;freeState=null;syncPanel();
  },
  reset(p,focus){
   edit(()=>{project=p;selectOne(p.components[focus]?.id||null);probes=[];traces=[];simTime=0;});
   fit();
  },
  select(id){
   pause();
   if(pendingLink)return finishLink(project.components.find(c=>c.id===id));
   if(multi)togglePick(id);else{selectOne(id);refresh(false);}
  }
 });
 function frame(now){if(running)advance(Math.min((now-last)/1000,.05)*Number($('speed').value));last=now;requestAnimationFrame(frame);}fit();requestAnimationFrame(frame);new ResizeObserver(()=>{if(!drag)refresh(false);}).observe(canvas);
})();
