(function(root){
 'use strict';
 const T=root.ThosMotion,M=T.model,C=T.connections;
 const uuid=()=>crypto.randomUUID();
 const member=(ids,c)=>ids.includes(c.id);
 function expand(p,ids){
  const wanted=new Set(ids);
  for(const g of p.settings.groups||[])if(g.some(id=>wanted.has(id)))for(const id of g)wanted.add(id);
  return p.components.filter(c=>wanted.has(c.id)).map(c=>c.id);
 }
 function ungroup(p,ids){
  const keep=(p.settings.groups||[]).filter(g=>!g.some(id=>ids.includes(id)));
  if(keep.length)p.settings.groups=keep;else delete p.settings.groups;
 }
 function group(p,ids){
  const all=expand(p,ids);
  if(all.length<2)return;
  ungroup(p,all);(p.settings.groups??=[]).push(all);
 }
 function dimension(p,ids){
  if(ids.length!==2||ids[0]===ids[1])return;
  const list=p.settings.dimensions??=[];
  const match=list.findIndex(pair=>pair.every(id=>ids.includes(id)));
  if(match<0)list.push([...ids]);else list.splice(match,1);
 }
 function remove(p,ids){
  if(p.components.some(c=>member(ids,c)&&c.locked))return false;
  p.components=p.components.filter(c=>!member(ids,c));
  p.connections=p.connections.filter(e=>!ids.includes(e.a)&&!ids.includes(e.b));
  ungroup(p,ids);
  if(p.settings.dimensions)p.settings.dimensions=p.settings.dimensions.filter(pair=>!pair.some(id=>ids.includes(id)));
  return true;
 }
 function copy(p,ids){
  const q=M.empty();
  q.components=p.components.filter(c=>member(ids,c));
  q.connections=p.connections.filter(e=>ids.includes(e.a)&&ids.includes(e.b));
  for(const key of ['groups','dimensions'])if(p.settings[key])q.settings[key]=p.settings[key].filter(g=>g.every(id=>ids.includes(id)));
  return structuredClone(q);
 }
 function move(p,ids,dx,dy){
  const pieces=p.components.filter(c=>member(ids,c));
  if(!pieces.length||pieces.some(c=>c.locked))return false;
  for(const {position:{x,y}} of pieces)if(Math.abs(x+dx)>1e5||Math.abs(y+dy)>1e5)return false;
  for(const c of pieces){c.position.x+=dx;c.position.y+=dy;}
  return true;
 }
 function paste(p,source){
  if(!source?.components.length||p.components.length+source.components.length>M.MAX_COMPONENTS||p.connections.length+source.connections.length>2000)return [];
  const q=structuredClone(source),mapping=new Map(),bottom=ps=>Math.max(...ps.map(c=>c.position.y+M.bounds(c).offsetY+M.bounds(c).halfHeight));
  const top=Math.min(...q.components.map(c=>c.position.y+M.bounds(c).offsetY-M.bounds(c).halfHeight));
  const dy=p.components.length?bottom(p.components)-top+45:0;
  if(q.components.some(c=>Math.abs(c.position.y+dy)>1e5))return [];
  for(const c of q.components){
   const id=uuid();mapping.set(c.id,id);c.id=id;c.position.y+=dy;c.locked=false;
  }
  for(const e of q.connections){e.a=mapping.get(e.a);e.b=mapping.get(e.b);e.id=uuid();}
  p.components.push(...q.components);p.connections.push(...q.connections);
  for(const key of ['groups','dimensions'])for(const list of q.settings[key]||[])(p.settings[key]??=[]).push(list.map(id=>mapping.get(id)));
  return [...mapping.values()];
 }
 const traceKinds={fourBar:['couplerPoint','rockerPoint'],lever:['leverTip'],fixedPulley:['loadPoint'],movablePulley:['loadPoint'],hoist:['loadPoint'],crankSlider:['crankPin','slider'],rack:['rackPoint'],camFollower:['follower']};
 const linear=['rack','crankSlider','camFollower',...T.families.linearTypes];
 function compatible(kind,c){
  if(kind==='time')return true;
  if(!c)return false;
  if(['outputAngle','outputSpeed'].includes(kind))return T.drives.has(c.type)&&c.type!=='leadScrew';
  if(['fourBarOutputAngle','fourBarOutputSpeed'].includes(kind))return c.type==='fourBar';
  if(['tachometerA','tachometerB'].includes(kind))return c.type==='differential';
  if(['tachometer','turns','angle'].includes(kind))return !['support','rack'].includes(c.type);
  return ['linearSpeed','displacement'].includes(kind)&&linear.includes(c.type);
 }
 function validateSettings(s,components,fail){
  const byId=new Map(components.map(c=>[c.id,c])),settings={};
  if(!s||typeof s!=='object')return settings;
  const list=(a,n)=>{if(!Array.isArray(a)||a.length>n)fail();return a;};
  const real=(n,max=1e12)=>{if(!Number.isFinite(n)||Math.abs(n)>max)fail();return n;};
  for(const key of ['groups','dimensions'])if(s[key]!==undefined){
   const seen=new Set(),groups=key==='groups';
   settings[key]=list(s[key],groups?100:19900).map(ids=>{
    if(list(ids,groups?200:2).length<2||new Set(ids).size!==ids.length)fail();
    for(const id of ids){if(!byId.has(id)||(groups&&seen.has(id)))fail();seen.add(id);}
    return [...ids];
   });
  }
  if(s.probes!==undefined)settings.probes=list(s.probes,2001).map(p=>{
   if(!p||!compatible(p.kind,byId.get(p.componentId)))fail();
   return {kind:p.kind,...(p.kind==='time'?{}:{componentId:p.componentId}),x:real(p.x,1e6),y:real(p.y,1e6),zero:real(p.zero)};
  });
  if(s.traces!==undefined)settings.traces=list(s.traces,400).map(t=>{
   const c=byId.get(t?.componentId);
   if(!c||typeof t.kind!=='string'||!(traceKinds[c.type]||[T.drives.definitions[c.type]?.trace[1]]).includes(t.kind))fail();
   if(typeof t.color!=='string'||!/^#[0-9a-f]{6}$/i.test(t.color))fail();
   const points=list(t.points,800).map(p=>({x:real(p?.x),y:real(p?.y)}));
   return {componentId:c.id,kind:t.kind,color:t.color,points};
  });
  if(s.recording===false)settings.recording=false;
  if(s.clock!==undefined)settings.clock=real(s.clock);
  if(s.phases!==undefined){
   const used=new Set();
   settings.phases=list(s.phases,200).map(x=>{
    if(!x||!byId.has(x.id)||used.has(x.id))fail();
    used.add(x.id);return {id:x.id,a:real(x.a),...(byId.get(x.id).type==='ratchet'?{turn:real(x.turn)}:{})};
   });
  }
  return settings;
 }
 M.validateSettings=validateSettings;
 function snapshot(project,probes,traces,recording,angles,clock,includePhase=false){
  const settings={...project.settings};
  if(probes.length)settings.probes=probes.map(({kind,componentId,x,y,zero})=>({kind,componentId,x,y,zero}));
  if(traces.length)settings.traces=traces.map(({componentId,kind,color,points})=>({componentId,kind,color,points}));
  if(includePhase||probes.length||traces.length){
   settings.clock=clock;
   if(!recording)settings.recording=false;
   settings.phases=project.components.map(c=>({id:c.id,a:angles.get(c.id)||0,...(c.type==='ratchet'?{turn:T.drives.output(c,0).angle}:{})}));
  }
  return {...project,settings};
 }
 function unpack(p){
  const s=p.settings;
  const state={probes:(s.probes||[]).map(q=>({...q,id:uuid()})),traces:(s.traces||[]).map(t=>({...t,id:uuid()})),recording:s.recording!==false,clock:s.clock||0};
  if(s.phases?.length===p.components.length){
   state.angles=new Map(s.phases.map(x=>[x.id,x.a]));
   const byId=new Map(p.components.map(c=>[c.id,c]));
   for(const x of s.phases)if(x.turn!==undefined)T.drives.restoreRatchet(byId.get(x.id),x.turn);
  }
  for(const key of ['phases','traces','recording','probes','clock'])delete s[key];
  return state;
 }
 function draw(p,selected,renderer,world,scale){
  const ids=new Set(selected),byId=new Map(p.components.map(c=>[c.id,c]));
  const svg=(tag,attrs,parent=world)=>{
   const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);
   parent.append(n);return n;
  };
  for(const c of p.components){
   const g=renderer.nodes.get(c.id).g;
   if(ids.has(c.id))g.classList.add('edit-selected');
   if(!c.locked)continue;
   const b=M.bounds(c),x=b.offsetX+b.halfWidth,y=b.offsetY-b.halfHeight;
   const lock=svg('g',{transform:'translate('+x+' '+y+') scale('+1/scale+')','pointer-events':'none'},g);
   svg('rect',{x:-8,y:-3,width:16,height:12,rx:2,fill:'#f7bf6a'},lock);
   svg('path',{d:'M-5 -3 V-6 A5 5 0 0 1 5 -6 V-3',fill:'none',stroke:'#f7bf6a','stroke-width':2},lock);
  }
  for(const [i,pair]of (p.settings.dimensions||[]).entries()){
   const [a,b]=pair.map(id=>byId.get(id));if(!a||!b)continue;
   const d=C.distance(a,b),angle=Math.atan2(b.position.y-a.position.y,b.position.x-a.position.x);
   const reach=c=>{
    const b=M.bounds(c);
    return (b.halfWidth*Math.abs(Math.sin(angle))+b.halfHeight*Math.abs(Math.cos(angle)))*scale;
   };
   const length=d*scale,lane=-Math.max(32,reach(a)+18,reach(b)+18)-16*(i%3);
   const layer=svg('g',{'pointer-events':'none',transform:'translate('+a.position.x+' '+a.position.y+') rotate('+angle*180/Math.PI+') scale('+1/scale+')'});
   svg('path',{d:'M0 0 V'+lane+' H'+length+' V0',fill:'none',stroke:'#f9c978','stroke-width':1.2},layer);
   for(const x of [0,length])svg('path',{d:'M'+(x-4)+' '+(lane+4)+' l8 -8',stroke:'#f9c978','stroke-width':1.5},layer);
   const label=d.toLocaleString('ca',{maximumFractionDigits:2})+' mm',w=label.length*7+12;
   const box=svg('g',{transform:'translate('+length/2+' '+lane+') rotate('+(Math.abs(angle)>Math.PI/2?180:0)+')'},layer);
   svg('rect',{x:-w/2,y:-10,width:w,height:20,rx:4,fill:'#372c1e',stroke:'#896638'},box);
   svg('text',{y:4,'text-anchor':'middle','font-size':12,fill:'#ffda96'},box).textContent=label;
  }
 }
 T.editing={expand,group,ungroup,dimension,move,copy,paste,remove,validateSettings,compatible,snapshot,unpack,draw};
 if(typeof module!=='undefined')module.exports=T.editing;
})(globalThis);
