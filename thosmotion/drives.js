(function(root){
 'use strict';
 const M=root.ThosMotion.model;
 const {PI,cos,sin}=Math,turn=2*PI,deg=180/PI;
 const field=(label,key,min,max,step=1)=>({label,key,min,max,step});
 const rotary=['ROTATIONAL_SHAFT'];
 const definitions={
  leadScrew:{label:'Cargol-femella',ports:[...rotary,'LINEAR_SLIDER'],defaults:{pitch:4,starts:1},
   fields:[field('Pas (mm)','pitch',1,12,.5),field('Entrades','starts',1,4)],rpm:60,
   radius:17,box:[96,32,76,0],trace:['Punt de la femella','nutPoint']},
  ratchet:{label:'Trinquet',ports:rotary,defaults:{teeth:12},
   fields:[field('Dents','teeth',6,36)],rpm:30,
   radius:18,box:[66,48,44,0],trace:['Dent de la roda','toothPoint']},
  geneva:{label:'Creu de Malta',ports:rotary,defaults:{slots:4},
   fields:[field('Ranures','slots',3,10)],rpm:20,
   radius:58,box:[92,62,32,0],trace:['Punt de la creu','crossPoint']},
  planetary:{label:'Tren planetari',ports:rotary,defaults:{sun:18,planet:18},
   fields:[field('Dents del solar','sun',12,48),field('Dents del satèl·lit','planet',10,32)],rpm:60,
   radius:60,box:[63,63,0,0],trace:['Centre del satèl·lit','planetPoint']}
 };
 const has=type=>Object.hasOwn(definitions,type);
 const bounds=c=>{
  const [halfWidth,halfHeight,offsetX,offsetY]=definitions[c.type].box;
  return {halfWidth,halfHeight,offsetX,offsetY};
 };
 const lead=c=>c.properties.pitch*c.properties.starts;
 const displacement=(c,a)=>a*lead(c)/turn;
 // A slotted yoke converts a full crank turn into one forward and one return stroke.
 // Integrate only the forward stroke, including reversals and skipped dead centres.
 const travel=new WeakMap();
 function stroke(a,step){
  const k=Math.floor(a/turn),phase=a-k*turn;
  return k+(phase<PI ? .5-Math.asin(sin(step/2)*cos(phase))/step : 1);
 }
 function ratchetStep(c,from,to,manual=false){
  const step=turn/c.properties.teeth;
  const delta=to>=from?stroke(to,step)-stroke(from,step):stroke(-to,step)-stroke(-from,step);
  const next=(travel.get(c)??c.rotation)+Math.max(0,delta)*step;
  travel.set(c,next);
  if(manual)c.rotation=next;
 }
 function resetRatchets(project){
  for(const c of project.components)if(c.type==='ratchet')travel.delete(c);
 }
 function planetData(c){
  const {sun,planet}=c.properties,ring=sun+2*planet;
  const scale=52/ring;
  return {sun,planet,ring,scale,orbit:(sun+planet)*scale,ratio:sun/(sun+ring),
   count:(sun+ring)%3===0?3:2};
 }
 // External Geneva. A slot faces the pin exactly at mid-stroke.
 function geneva(c,a){
  const n=c.properties.slots,beta=PI/n,k=Math.floor(a/turn),t=a-k*turn-PI;
  const l=sin(beta),engaged=Math.abs(t)<PI/2-beta;
  const phi=engaged?Math.atan2(l*sin(t),1-l*cos(t)):Math.sign(t)*beta;
  const ratio=engaged?l*(l-cos(t))/(1+l*l-2*l*cos(t)):0;
  return {angle:-(2*k+1)*beta-phi,ratio,engaged,pinRadius:60*l,outer:60*cos(beta)};
 }
 function output(c,a,rpm=0){
  if(c.type==='planetary'){
   const data=planetData(c),angle=a*data.ratio;
   return {...data,angle,rpm:rpm*data.ratio,spin:angle-(a-angle)*data.sun/data.planet};
  }
  if(c.type==='geneva'){
   const state=geneva(c,a);
   return {...state,rpm:rpm*state.ratio||0};
  }
  if(c.type==='ratchet'){
   const step=turn/c.properties.teeth;
   const k=sin(step/2),swing=-Math.asin(k*cos(a));
   return {angle:travel.get(c)??c.rotation,rpm:Math.max(0,k*sin(a)*rpm/cos(swing)),swing};
  }
  return null;
 }
 function tracePoint(c,kind,a){
  if(kind!==definitions[c.type].trace[1])throw Error('Punt de traça incompatible.');
  if(c.type==='leadScrew')return {x:92+displacement(c,a),y:-17};
  const q=output(c,a);
  const x=c.type==='planetary'?0:c.type==='ratchet'?66:60;
  const r=c.type==='planetary'?q.orbit:c.type==='ratchet'?31:q.outer*.81;
  return {x:x+r*cos(q.angle),y:-r*sin(q.angle)};
 }
 function annotation(c){
  const p=c.properties;
  if(c.type==='leadScrew')return lead(c).toLocaleString('ca')+' mm/volta';
  if(c.type==='ratchet')return 'Z'+p.teeth+' · trinquet';
  if(c.type==='geneva')return p.slots+' ranures';
  return 'S'+p.sun+' · C'+planetData(c).ring;
 }
 function info(c,s,a){
  const p=c.properties,n=s.rpm||0,q=output(c,a,n),fmt=x=>x.toLocaleString('ca',{maximumFractionDigits:2});
  const lines=[definitions[c.type].label,'Entrada = '+fmt(n)+' rpm'];
  if(c.type==='leadScrew')lines.push('Avanç = pas × entrades',fmt(lead(c))+' mm per volta',
    's = '+fmt(displacement(c,a))+' mm','v = '+fmt(lead(c)*n/60)+' mm/s',
    'Femella guiada, sense topalls.','Reinicia per tornar al centre.');
  if(c.type==='ratchet')lines.push('Una dent per volta',fmt(360/p.teeth)+'° per dent',
    'Mitjana = '+fmt(Math.abs(n)/p.teeth)+' rpm',n===0?'En repòs':sin(a)*n>0?'Avanç del trinquet':'Retorn sense retrocés');
  if(c.type==='geneva')lines.push('Pas = '+fmt(360/p.slots)+'°','Mitjana = '+fmt(-n/p.slots)+' rpm',
    q.engaged?'Passador dins la ranura':'Creu en repòs');
  if(c.type==='planetary')lines.push('Corona fixa = '+q.ring+' dents',q.count+' satèl·lits',
    'Reducció = '+fmt(1/q.ratio)+' : 1','Sortida pel portasatèl·lits');
  if(q)lines.push('Sortida = '+fmt(q.rpm)+' rpm','Angle = '+fmt(q.angle*deg)+'°');
  if(s.conflict)lines.push('Bloquejat');
  return lines.join('\n');
 }
 const aqua='#20c4c8',gold='#f0b85a',steel='#a5bdcc',dark='#111922',slate='#273643';
 const rot=a=>'rotate('+(-a*deg)+')';
 const translate=(x,y)=>'translate('+x+' '+y+')';
 function draw(c,parent,rotor,selected,el){
  const p=c.properties,base=selected?'#17434a':slate;
  const group=(target,transform='')=>el('g',{transform},target);
  const circle=(target,cx,cy,r,fill,stroke=steel,width=1)=>el('circle',{cx,cy,r,fill,stroke,'stroke-width':width},target);
  const bar=(target,x1,y1,x2,y2,stroke,width=2)=>el('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-linecap':'round'},target);
  const path=(target,d,fill,stroke=steel,width=1)=>el('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round'},target);
  const move=(node,t)=>node.setAttribute('transform',t);
  const pin=(target,x,y,r=3)=>circle(target,x,y,r,dark,steel,1.3);
  const hub=(radius)=>{
   circle(rotor,0,0,radius,base,aqua,1.5);
   bar(rotor,0,0,radius-2,0,aqua,2.4);
   pin(rotor,0,0);
  };
  if(c.type==='leadScrew'){
   const guide=bar(parent,14,20,168,20,steel,3);
   const shaft=bar(parent,12,0,168,0,'#526b7c',16);
   const threads=path(parent,'','none',steel,Math.min(p.pitch*.45,1.6));
   hub(15);parent.append(rotor);
   const nut=group(parent);
   path(nut,'M-12 -12 L-8 -17 H8 L12 -12 V17 H-12 Z','#584327',gold,1.7);
   for(const x of [-7,7])bar(nut,x,-10,x,11,gold,1);
   circle(nut,0,-17,2.3,gold,dark);
   // Extend the guide as the nut moves, while bounding the number of thread lines.
   return {update(a){
    const s=displacement(c,a),x=92+s,left=Math.min(14,x-16),right=Math.max(168,x+16);
    for(const node of [guide,shaft]){
     node.setAttribute('x1',left);node.setAttribute('x2',right);
    }
    const start=Math.max(left,x-180),end=Math.min(right,x+180);
    let d='';
    for(let i=Math.ceil((start-s)/p.pitch);i*p.pitch+s<end;i++){
     const u=i*p.pitch+s;
     d+='M'+u+' -7 l-4 14 ';
    }
    threads.setAttribute('d',d);
    move(nut,translate(x,0));move(rotor,rot(a));
   }};
  }
  if(c.type==='ratchet'){
   const step=turn/p.teeth,centre=group(parent,translate(66,0)),wheel=group(centre);
   let d='';
   for(let i=0;i<p.teeth;i++){
    const t=i*step;
    d+=(i?'L':'M')+31*cos(t)+' '+(-31*sin(t))+' L'+25*cos(t)+' '+(-25*sin(t))+' ';
   }
   path(wheel,d+'Z',base,steel,1.2);
   circle(wheel,0,0,20,'none','#526b7c');
   bar(wheel,0,0,29,0,gold,2.4);circle(wheel,31,0,2,gold,dark);
   const lever=group(centre);
   bar(lever,0,0,0,-34,aqua,3);
   const finger=bar(lever,0,-34,0,-26,gold,3);
   pin(lever,0,-34,2);pin(centre,0,0,4);
   const lock=bar(centre,40,13,26,0,gold,3);pin(centre,40,13);
   const r=34*sin(step/2);
   hub(19);
   const yoke=group(parent);
   bar(yoke,0,-34,66,-34,steel,3);
   bar(yoke,0,-34,0,r+3,steel,7);
   bar(yoke,0,-r,0,r,dark,4.5);
   bar(yoke,66,-35,66,-28,steel,6);
   bar(yoke,66,-35,66,-28,dark,3.8);
   const crank=circle(parent,0,0,2.4,aqua,dark),follower=circle(parent,0,0,2.4,gold,dark);
   // Follower tips rise over the ramps and drop into each tooth root.
   function tip(node,angle,phase){
    const f=((angle-phase)/step%1+1)%1;
    const r=25+6*f;
    node.setAttribute('x2',r*cos(angle));node.setAttribute('y2',-r*sin(angle));
   }
   return {update(a){
    const q=output(c,a),swing=q.swing;
    move(rotor,rot(a));move(wheel,rot(q.angle));move(lever,rot(swing));
    tip(lock,0,q.angle);tip(finger,PI/2,q.angle-swing);
    const x=r*cos(a);
    move(yoke,translate(x,0));move(crank,translate(x,-r*sin(a)));
    move(follower,translate(66+x,-34*cos(swing)));
   }};
  }
  if(c.type==='geneva'){
   const {pinRadius:r,outer:R}=geneva(c,0),beta=PI/p.slots;
   circle(rotor,0,0,r+4,base,'#526b7c');
   const wheel=group(group(parent,translate(60,0)));
   // Open slots with rounded bottoms, separated by concave lobes.
   const point=(a,r)=>r*cos(a)+' '+(-r*sin(a));
   const b=Math.asin(3.6/R),bottom=60-r-3.8;
   let d='M'+point(PI+beta-b,R);
   for(let i=0;i<p.slots;i++){
    const t=PI+beta+i*2*beta;
    d+=' L'+point(t-Math.asin(3.6/bottom),bottom)+' Q'+point(t,bottom-5)+' '+point(t+Math.asin(3.6/bottom),bottom)
      +' L'+point(t+b,R)+' Q'+point(t+beta,R*.68)+' '+point(t+2*beta-b,R);
   }
   path(wheel,d+'Z',base,steel,1.25);
   bar(wheel,0,0,R*.81,0,gold,2.4);circle(wheel,R*.81,0,2,gold,dark);
   pin(wheel,0,0,4);
   const arm=group(parent);bar(arm,0,0,-r,0,aqua,4);
   circle(arm,-r,0,2.8,gold,dark);pin(arm,0,0,4);
   return {update(a){move(arm,rot(a));move(wheel,rot(geneva(c,a).angle));}};
  }
  const {sun,planet,ring,scale,orbit,count}=planetData(c);
  function teeth(target,n,internal,color,stroke){
   let d='';
   for(let i=0;i<4*n;i++){
    const t=turn*(i-1.5)/(4*n),tip=i%4===1||i%4===2;
    const r=(n+(tip!==internal ? .76 : -.76))*scale;
    d+=(i?'L':'M')+r*cos(t)+' '+r*sin(t)+' ';
   }
   path(target,d+'Z',color,stroke,.55);
  }
  circle(parent,0,0,59,slate,steel,1.5);
  // With an odd number of planet teeth a tip, rather than a gap, faces the ring.
  const fixed=group(parent,rot(planet%2?PI/ring:0));
  teeth(fixed,ring,true,dark,steel);
  for(let i=0;i<6;i++)pin(group(parent,rot(i*PI/3)),56,0,1.4);
  teeth(rotor,sun,false,base,aqua);bar(rotor,0,0,sun*scale-1,0,aqua,2.2);parent.append(rotor);
  const carrier=group(parent),gears=[];
  for(let i=0;i<count;i++){
   const t=i*turn/count,arm=group(carrier,rot(t)),gear=group(group(arm,translate(orbit,0)));
   teeth(gear,planet,false,slate,steel);
   bar(gear,0,0,planet*scale-1,0,steel,1.5);
   bar(arm,0,0,orbit,0,i===0?gold:'#a18050',3);
   pin(arm,orbit,0,2.6);
   gears.push({gear,phase:PI-PI/planet+t*sun/planet});
  }
  pin(carrier,0,0,3.8);
  return {update(a){
   const q=output(c,a);
   move(rotor,rot(a));move(carrier,rot(q.angle));
   for(const item of gears)move(item.gear,rot(q.spin-q.angle+item.phase));
  }};
 }
 root.ThosMotion.drives={definitions,has,bounds,lead,displacement,ratchetStep,resetRatchets,output,tracePoint,info,annotation,draw};
 root.ThosMotion.drives.restoreRatchet=(c,angle)=>travel.set(c,angle);
 if(typeof module!=='undefined')module.exports=root.ThosMotion.drives;
})(globalThis);
