const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('./model.js'),F=require('./families.js'),C=require('./connections.js'),S=require('./solver.js');
const D=require('./drives.js'),X=require('./editing.js'),L=require('./lab.js');
const {phases}=require('./renderer.js');
const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,x+' != '+y);
function create(){
 const p=M.empty(),a=M.create('gear',0,0),b=M.create('gear',60,0);
 b.properties.teeth=40;p.components=[M.create('motor',0,0),a,b];
 for(const c of p.components)C.snap(p,c);
 return p;
}
const clone=p=>JSON.parse(JSON.stringify(p));
const ids=p=>p.components.map(c=>c.id);
test('gràfiques · les dues rodes conserven el signe i les unitats',()=>{
 const p=create(),sol=S.solve(p),[motor,,b]=p.components;
 assert.equal(L.channels(p,'rpm').length,3);assert.equal(L.channels(p,'position').length,0);
 near(L.value('rpm','input',motor,sol.states.get(motor.id),0),120);
 near(L.value('omega','input',b,sol.states.get(b.id),0),-2*Math.PI);
 near(L.value('angle','input',b,sol.states.get(b.id),-3*Math.PI),-540);
});
test('la velocitat lineal correspon a la derivada de la posició',()=>{
 for(const type of ['crankSlider','camFollower',...F.linearTypes]){
  const c=M.create(type,0,0),s={rpm:-40},a=1.1,h=1e-6,d=M.rpmToRad(s.rpm)*h;
  const pos=x=>L.value('position','linear',c,s,x);
  near(L.value('velocity','linear',c,s,a),(pos(a+d)-pos(a-d))/(2*h),1e-4);
 }
 const c=M.create('rack',0,0),s={linearSpeed:-17};
 near(L.value('position','linear',c,s,42),42);
 near(L.value('velocity','linear',c,s,42),-17);
});
test('gràfiques de sortida i diferencial',()=>{
 for(const [type,expected]of [['planetary',15],['geneva',0],['ratchet',0]]){
  const c=M.create(type,0,0);
  assert.deepEqual(L.channels({components:[c]},'angle').map(x=>x.port),['input','output']);
  near(L.value('rpm','output',c,{rpm:60},0),expected);
 }
 const c=M.create('differential',0,0);c.properties.split=.5;
 near(L.value('rpm','a',c,{rpm:30},1),15);near(L.value('rpm','b',c,{rpm:30},1),45);
 near(L.value('angle','b',c,{rpm:30},Math.PI),270);
});
test('balancí · gràfica coherent amb la targeta i absència de lectures si hi ha conflicte',()=>{
 const c=M.create('fourBar',0,0),s={rpm:30};
 near(L.value('angle','rocker',c,s,1),M.fourBarState(c,1).outputAngle*180/Math.PI);
 near(L.value('omega','rocker',c,s,1),M.fourBarOutputVelocity(c,1,Math.PI));
 c.properties.crank=80;
 assert.equal(L.value('angle','rocker',c,s,0),null);
 assert.equal(L.value('rpm','input',c,{conflict:true},0),null);
});
test('el CSV conserva el signe, les dues columnes i els buits',()=>{
 const rows=[];L.append(rows,0,[1,2]);L.append(rows,0,[2,-1]);L.append(rows,.5,[1.25,NaN]);
 const csv=L.csv('omega',[{name:'Entrada'},{name:'Sortida'}],rows);
 assert.equal(rows.length,2);assert.match(csv,/Temps \(s\);Entrada .*rad\/s.*;Sortida .*rad\/s/);
 assert.ok(csv.endsWith('0;2;-1\r\n0,5;1,25;\r\n'));
 for(let i=1;i<=6100;i++)L.append(rows,i,[i]);
 assert.equal(rows.length,L.limit);assert.equal(rows.at(-1)[0],6100);
});
test('grup rígid · translació conjunta, cotes i bloqueig',()=>{
 const p=create(),all=ids(p);X.group(p,all);X.dimension(p,all.slice(1));
 assert.deepEqual(X.expand(p,[all[1]]),all);
 assert.ok(X.move(p,all,40,-23));C.revalidate(p);
 assert.equal(p.connections.length,2);near(C.distance(...p.components.slice(1)),60);
 const q=M.validate(clone(p));assert.deepEqual(q,p);
 q.components[2].locked=true;
 assert.equal(X.move(q,all,1,1),false);assert.equal(X.remove(q,all),false);
 assert.equal(q.components[1].position.x,40);
 assert.equal(S.solve(q).states.get(all[2]).rpm,-60);
 X.ungroup(q,[all[1]]);assert.deepEqual(X.expand(q,[all[0]]),[all[0]]);
 X.dimension(q,all.slice(1).reverse());assert.deepEqual(q.settings.dimensions,[]);
});
test('còpia de mecanisme · ids nous, enllaços interns, dimensions i grups independents',()=>{
 const p=create(),all=ids(p);
 X.group(p,all);X.dimension(p,all.slice(1));
 const q=X.copy(p,all),fresh=X.paste(p,q);
 assert.equal(fresh.length,3);assert.ok(fresh.every(id=>!all.includes(id)));
 assert.equal(p.connections.length,4);assert.deepEqual(X.expand(p,[fresh[2]]),fresh);
 assert.deepEqual(p.settings.dimensions[1],fresh.slice(1));
 assert.equal(S.solve(M.validate(p)).states.get(fresh[2]).rpm,-60);
 X.remove(p,fresh);assert.deepEqual(p,q);
 const sub=X.copy(p,all.slice(1));assert.equal(sub.connections.length,1);
 assert.equal(sub.connections[0].type,'mesh');
});
test('corretja creuada · la còpia també inverteix la velocitat',()=>{
 const p=create();p.components.splice(1,2,M.create('pulley',0,0),M.create('pulley',160,0));
 p.connections=[];C.snap(p,p.components[1]);
 const [,a,b]=ids(p);
 p.connections.push({a,b,id:crypto.randomUUID(),type:'belt',crossed:true});
 const copy=X.paste(p,X.copy(p,ids(p)));
 near(S.solve(M.validate(p)).states.get(copy[2]).rpm,-120);
});
test('la còpia no pot superar les 200 peces i una translació fora del llenç és atòmica',()=>{
 const p=create(),q=X.copy(p,ids(p));
 while(p.components.length<198)X.paste(p,q);
 assert.deepEqual(X.paste(p,q),[]);
 assert.equal(X.move(p,ids(p),100000,0),false);assert.equal(p.components[0].position.x,0);
});
test('projecte amb targetes, zeros, temps, fases i traça desada',()=>{
 const p=F.example('ratchet').project,c=p.components[1],a=phases(p);
 a.set(c.id,Math.PI);D.ratchetStep(c,0,Math.PI);
 const probes=[{kind:'outputAngle',componentId:c.id,x:20,y:12,zero:.125},{kind:'time',x:123,y:50,zero:1.75}];
 const traces=[{kind:'toothPoint',componentId:c.id,points:[{x:2,y:5},{x:7,y:8}],color:'#ffb34d'}];
 const q=M.validate(clone(X.snapshot(p,probes,traces,false,a,3.8))),state=X.unpack(q);
 assert.equal(state.probes[0].zero,.125);assert.equal(state.probes[1].zero,1.75);
 assert.equal(state.probes[0].x,20);assert.equal(state.clock,3.8);
 assert.deepEqual(state.traces[0].points,traces[0].points);assert.equal(state.recording,false);
 near(state.angles.get(c.id),Math.PI);near(D.output(q.components[1],0).angle,Math.PI/6);
 assert.deepEqual(q.settings,{});
});
test('un projecte antic és vàlid i no incorpora camps obligatoris nous',()=>{
 const p=create();assert.deepEqual(M.validate(clone(p)),p);
 delete p.settings;assert.deepEqual(M.validate(p).settings,{});
});
test('importació · rebutja referències, colors, coordenades o sèries incompatibles',()=>{
 const p=create(),[a,b,c]=ids(p);
 for(const settings of [{groups:[[a,b],[a,c]]},{dimensions:[[a,a]]},{groups:[[a,'inexistent']]},
  {phases:[{id:a,a:NaN}]},{probes:[{kind:'outputSpeed',componentId:a,x:0,y:0,zero:0}]},
  {probes:[{kind:'time',zero:0,x:Infinity,y:0}]},{traces:[{kind:'slider',componentId:c,points:[],color:'#ffffff'}]}]){
  assert.throws(()=>M.validate({...p,settings}));
 }
 const q=F.example('geneva').project;
 for(const t of [{color:'red'},{points:[{x:0,y:Infinity}]},{points:Array(801).fill({x:0,y:0})}]){
  q.settings.traces=[{componentId:q.components[1].id,kind:'crossPoint',points:[],color:'#aaaaaa',...t}];
  assert.throws(()=>M.validate(q));
 }
});
