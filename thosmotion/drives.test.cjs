const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const M=require('./model.js'),F=require('./families.js'),D=require('./drives.js');
const C=require('./connections.js'),{solve}=require('./solver.js');
const {phases}=require('./renderer.js'),E=require('./education.js');
const pi=Math.PI,turn=2*pi;
function close(x,y,tol=1e-8){assert.ok(Math.abs(x-y)<tol,x+' != '+y);}

for(const [type,def] of Object.entries(D.definitions)){
 test(type+' · muntatge, traça, separació i recuperació',()=>{
  const ex=F.example(type),p=M.validate(JSON.parse(JSON.stringify(ex.project)));
  const [motor,c]=p.components;
  assert.equal(c.id,ex.selected);
  assert.equal(c.type,type);
  assert.equal(p.connections[0].type,'shaft');
  const state=solve(p).states.get(c.id);
  close(state.rpm,def.rpm);
  assert.ok(!state.conflict);
  assert.match(F.info(c,state,pi),/Entrada/);
  const point=M.tracePoint(c,def.trace[1],pi);
  assert.ok(Number.isFinite(point.x)&&Number.isFinite(point.y));
  c.position.x+=25;C.revalidate(p);
  assert.equal(p.connections.length,0);
  close(solve(p).states.get(c.id).rpm,0);
  c.position.x=5;C.snap(p,c);
  assert.equal(p.connections.length,1);
  motor.properties.rpm*=-1;
  close(solve(p).states.get(c.id).rpm,-def.rpm);
 });
 test(type+' · eix, suport i manovella',()=>{
  const p=M.empty(),c=M.create(type,0,0),crank=M.create('manualCrank',0,0);
  crank.rotation=-1.87;
  p.components=[crank,M.create('shaft',0,0),M.create('support',0,0),c];
  for(const item of p.components)C.snap(p,item);
  const checked=M.validate(p);
  assert.ok(checked.connections.some(e=>e.type==='support'));
  close(phases(checked).get(c.id),crank.rotation);
  assert.deepEqual(solve(checked).diagnostics,[]);
 });
}
test('cargol de diverses entrades · unitats, signe i guia horitzontal',()=>{
 const c=M.create('leadScrew',0,0);
 c.properties={pitch:2.5,starts:3};
 close(M.familyLinearPosition(c,2*turn),15);
 close(M.familyLinearVelocity(c,pi,M.rpmToRad(-120)),-15);
 const h=E.motion(c,{motion:'rotary',rpm:-120},turn).find(x=>x.kind==='linear');
 assert.equal(h.axis,'x');assert.equal(h.direction,-1);close(h.point.x,99.5);
 c.properties.starts=0;
 const p=M.empty();p.components.push(c);assert.throws(()=>M.validate(p));
});
test('trinquet · una dent per volta en tots dos sentits i cap retrocés',()=>{
 for(const teeth of [6,12,17,36])for(const direction of [1,-1]){
  const c=M.create('ratchet',0,0);c.properties.teeth=teeth;
  let previous=0;
  for(let i=1;i<=180;i++){
   const a=direction*turn*i/180;
   D.ratchetStep(c,direction*turn*(i-1)/180,a);
   const q=D.output(c,a,30*direction);
   assert.ok(q.angle>=previous);
   if(i>=90)close(q.angle,turn/teeth);
   if(i>90)close(q.rpm,0);
   previous=q.angle;
  }
  D.ratchetStep(c,direction*turn,5*direction*turn);
  close(D.output(c,0).angle,5*turn/teeth);
  D.resetRatchets({components:[c]});close(D.output(c,0).angle,0);
 }
});
test('trinquet · inversió parcial, retenció manual i reinici',()=>{
 const p=M.empty(),c=M.create('ratchet',0,0);p.components=[c];
 D.ratchetStep(c,0,pi/2,true);
 D.ratchetStep(c,pi/2,0,true);
 close(D.output(c,0).angle,pi/12);
 D.ratchetStep(c,0,-pi/2,true);close(D.output(c,-pi/2).angle,pi/6);
 const saved=M.validate(JSON.parse(JSON.stringify(p))).components[0];
 close(D.output(saved,0).angle,pi/6);
 D.ratchetStep(c,-pi/2,-turn);D.resetRatchets(p);
 close(D.output(c,0).angle,pi/6);
});
test('creu de Malta · pas exacte, repòs, contacte i continuïtat en tots dos sentits',()=>{
 const c=M.create('geneva',0,0);
 for(let n=3;n<=10;n++){
  c.properties.slots=n;
  for(let k=-4;k<=4;k++){
   const a=k*turn,step=turn/n;
   close(D.output(c,a).angle,-k*step);
   close(D.output(c,a+.1,20).rpm,0);
   close(D.output(c,a+pi).angle,-(k+.5)*step);
   const start=a+pi/2+pi/n;
   close(D.output(c,start-1e-6).angle,D.output(c,start+1e-6).angle);
   for(let i=1;i<20;i++){
    const t=a+turn*i/20,q=D.output(c,t,30);
    if(!q.engaged)continue;
    const x=-q.pinRadius*Math.cos(t)-60,y=-q.pinRadius*Math.sin(t);
    const slot=pi+pi/n+k*step+q.angle;
    close(x*Math.sin(slot)-y*Math.cos(slot),0);
    assert.ok(Math.hypot(x,y)<=q.outer+1e-7);
   }
  }
 }
});
test('planetari · corona fixa, velocitats de contacte i muntatge equidistant',()=>{
 const c=M.create('planetary',0,0);
 close(D.output(c,0,60).rpm,15);
 for(let sun=12;sun<=48;sun++)for(let planet=10;planet<=32;planet++){
  c.properties={sun,planet};
  const q=D.output(c,turn,-60);
  assert.equal(q.ring,sun+2*planet);
  assert.equal((sun+q.ring)%q.count,0);
  close(q.angle*(sun+q.ring),turn*sun);
  close((q.spin-q.angle)*planet,-(turn-q.angle)*sun);
  close((q.spin-q.angle)*planet,-q.angle*q.ring);
  close(q.rpm,-60*q.angle/turn);
 }
});
test('velocitat instantània de sortida i derivada de la posició',()=>{
 for(const type of ['ratchet','geneva','planetary']){
  const c=M.create(type,0,0),h=1e-6;
  for(const rpm of [-30,30])for(const a of [-3.1,-1.2,.6,1.1,2.7,pi,5.1]){
   const b=a+h*M.rpmToRad(rpm),before=D.output(c,a,rpm);
   if(type==='ratchet')D.ratchetStep(c,a,b);
   close((D.output(c,b).angle-before.angle)/h,M.rpmToRad(before.rpm),.0001);
  }
 }
});
test('biblioteca i selector · 24 exemples antics i quatre de nous, sense grup addicional',()=>{
 const html=fs.readFileSync(__dirname+'/index.html','utf8');
 const list=html.match(/<select id="example"[^>]*>(.*?)<\/select>/s)[1];
 assert.doesNotMatch(list,/<optgroup/);
 const names=Array.from(list.matchAll(/<option value="([^"]+)"/g),m=>m[1]);
 assert.equal(new Set(names).size,28);
 for(const key of Object.keys(D.definitions)){
  assert.equal(names.filter(n=>n===key).length,1);
  assert.ok(html.includes('data-add="'+key+'"'));
 }
 assert.ok(html.indexOf('drives.js')<html.indexOf('families.js'));
});
