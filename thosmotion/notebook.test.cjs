const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('./model.js');
require('./families.js');
const C=require('./connections.js'),S=require('./solver.js');
const P=require('./practices.js'),B=require('./notebook.js');
const {items}=P;
const answer=x=>x.answer.toFixed(2).replace('.',',');
const copy=o=>JSON.parse(JSON.stringify(o));

test('10 blocs progressius amb 10 pràctiques, models i dues pistes',()=>{
 assert.equal(items.length,100);
 assert.equal(new Set(items.map(x=>x.title)).size,100);
 assert.equal(P.blocks.length,10);
 P.blocks.forEach((b,i)=>assert.equal(items.filter(x=>x.block===i).length,10));
 for(const [i,x]of items.entries()){
  assert.equal(x.id,i+1);
  assert.ok(x.question&&x.task&&x.unit&&Number.isFinite(x.answer));
  assert.equal(new Set(x.hints).size,2);
  assert.ok(x.hints.every(h=>h?.length>12));
  assert.notEqual(x.starter,x.reference);
  assert.ok(x.starter.components[x.focus]);
 }
});
for(const item of items)test('Pràctica '+item.id+' · '+item.title,()=>{
 const p=M.validate(copy(item.starter)),ref=item.reference;
 assert.ok(P.check(item,p),'El muntatge inicial ha de requerir una intervenció');
 assert.equal(P.grade(item,p,answer(item)).points,1);
 assert.equal(P.grade(item,ref,'').points,2);
 assert.equal(P.grade(item,ref,answer(item)).points,3);
 assert.equal(P.grade(item,ref,String(item.answer+1)).points,2);
 // Apply only operations the learner has: edit properties, drag, snap and link.
 for(let i=0;i<p.components.length;i++){
  const c=p.components[i],goal=ref.components[i];
  c.properties=copy(goal.properties);c.rotation=goal.rotation;
  C.revalidate(p);
 }
 for(let i=0;i<p.components.length;i++){
  const c=p.components[i],goal=ref.components[i];
  if(c.position.x!==goal.position.x||c.position.y!==goal.position.y){
   c.position=copy(goal.position);C.snap(p,c);
  }
 }
 const id=old=>p.components[ref.components.findIndex(c=>c.id===old)].id;
 for(const e of ref.connections)if(['worm','belt','chain'].includes(e.type)){
  p.connections.push({...e,a:id(e.a),b:id(e.b)});
 }
 C.revalidate(p);
 assert.deepEqual(S.solve(p).diagnostics,[]);
 assert.equal(P.check(item,p),'');
 p.components.reverse();
 for(const c of p.components){c.position.x-=47;c.position.y+=63;}
 for(const e of p.connections)[e.a,e.b]=[e.b,e.a];
 assert.equal(P.check(item,p),'');
 if(p.connections.length){
  p.connections.pop();assert.ok(P.check(item,p),'No ha de passar amb un enllaç menys');
 }
});
test('parelles de dents alternatives i signe de velocitat',()=>{
 const x=items[18],p=copy(x.reference);
 const [,a,b]=p.components;
 a.properties.teeth=20;b.properties.teeth=40;b.position.x=60;
 assert.equal(P.check(x,p),'');
 b.properties.teeth=50;b.position.x=70;
 assert.ok(P.check(x,p));
 b.position.x=60;b.properties.teeth=40;p.components[0].properties.rpm=-100;
 assert.ok(P.check(x,p));
});
test('el passador manual requereix mig gir antihorari',()=>{
 const x=items[5],p=copy(x.reference);
 for(const angle of [0,-180,160,200]){
  p.components[0].rotation=angle*Math.PI/180;assert.ok(P.check(x,p));
 }
 p.components[0].rotation=178*Math.PI/180;assert.equal(P.check(x,p),'');
});
test('no confon corretges ni accepta una cremallera al costat equivocat',()=>{
 const b=copy(items[30].reference);b.connections.find(e=>e.type==='belt').crossed=true;
 assert.ok(P.check(items[30],b));
 const p=copy(items[60].reference);p.components[2].position.y*=-1;
 assert.ok(P.check(items[60],p));
});
test('zero, decimals amb coma, arrodoniment i rebuig de text',()=>{
 const x=items[4];
 for(const invalid of ['',' ','NaN','0 mm','Infinity','--0','0,0,0'])assert.equal(P.grade(x,x.reference,invalid).correct,false);
 for(const valid of ['0','0,00','0.0'])assert.equal(P.grade(x,x.reference,valid).correct,true);
 assert.equal(P.grade(items[60],items[60].reference,'125,66').points,3);
 assert.equal(P.grade(items[60],items[60].reference,'125,67').points,2);
});
test('quadern complet · importació, puntuació, evidències i darrer intent',()=>{
 const book=B.empty();book.name='Prova';book.group='A';
 for(const item of items){
  const r=B.record(book,item);book.current=item.id;r.hints=2;
  r.project=copy(item.reference);r.answer=answer(item);B.assess(item,r);
  r.project=copy(item.starter);r.answer='';B.assess(item,r);
  assert.equal(r.best,3);
 }
 const restored=B.restore(copy(book));
 assert.deepEqual(B.stats(restored),{done:100,points:300});
 assert.equal(B.next(restored,items[0]),undefined);
 assert.equal(restored.current,100);
 assert.equal(restored.records[100].attempts,2);
 assert.equal(restored.records[100].hints,2);
 assert.ok(P.check(items[99],restored.records[100].project));
 assert.equal(P.check(items[99],restored.records[100].evidence.project),'');
 assert.ok(JSON.stringify(restored).length<1500000);
});
test('reprèn pendents i recalcula puntuacions importades',()=>{
 const book=B.empty(),r=B.record(book,items[0]);book.current=1;
 r.best=3;r.attempts=1;
 assert.equal(B.stats(B.restore(copy(book))).points,0);
 r.evidence={project:copy(items[0].starter),answer:answer(items[0])};
 assert.equal(B.stats(B.restore(copy(book))).points,1);
 assert.equal(B.next(book,items[99]).id,2);
});
test('rebutja fitxers invàlids sense tocar el progrés',()=>{
 const book=B.empty();B.record(book,items[0]);
 for(const fn of [b=>b.version=2,b=>b.records[101]={},b=>b.current=40,b=>b.records[1].attempts=-2,
  b=>b.records[1].project.components[0].properties.rpm=2000,b=>b.records[1].hints=4,b=>b.name='x'.repeat(90)]){
  const bad=copy(book);fn(bad);assert.throws(()=>B.restore(bad));
 }
 assert.deepEqual(B.restore(copy(book)),book);
});
