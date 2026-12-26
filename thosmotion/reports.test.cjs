const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./model.js');
require('./families.js');require('./connections.js');require('./solver.js');
const D=require('./drives.js'),X=require('./editing.js'),L=require('./lab.js'),{phases}=require('./renderer.js');
const P=require('./practices.js'),B=require('./notebook.js');
require('./measurements.js');
const R=require('./reports.js');
const copy=o=>JSON.parse(JSON.stringify(o));

function simulated(project,extra={}){
 return {project,angles:phases(project),simTime:5,probes:[],traces:[],...extra};
}
test('informe de cada pràctica · desa, recupera i calcula lectures sense tocar la puntuació',()=>{
 const book=B.empty();
 for(const item of P.items){
  const r=B.record(book,item);
  r.project=copy(item.reference);r.answer=String(item.answer);B.assess(item,r);
  const old=copy(r);
  r.report=R.create(R.capture(simulated(r.project)),r);
  r.report.method='Velocitat\n→ gir';r.report.conclusion='Observació '+item.id;
  const {report,...original}=r;
  assert.deepEqual(original,old);
  r.project=copy(item.starter);r.answer='';
 }
 const b=B.restore(copy(book));
 assert.deepEqual(B.stats(b),{done:100,points:300});
 for(const item of P.items){
  const r=b.records[item.id],s=R.state(r.report);
  assert.equal(r.report.answer,String(item.answer));
  assert.equal(r.report.method,'Velocitat\n→ gir');
  assert.equal(r.report.conclusion,'Observació '+item.id);
  assert.equal(P.check(item,s.project),'');
  assert.equal(r.report.best,3);assert.equal(r.attempts,1);
  assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(s.measurements)));
 }
 assert.ok(JSON.stringify(b).length<2500000);
});
test('les lectures són les dels instruments amb els zeros de la captura',()=>{
 const p=M.empty(),c=M.create('motor',0,0);p.components=[c];
 const probes=[{kind:'time',zero:1.75},{kind:'angle',componentId:c.id,zero:Math.PI},{kind:'turns',componentId:c.id,zero:0}].map(o=>({...o,x:1,y:2}));
 const data=R.capture(simulated(p,{angles:new Map([[c.id,Math.PI*2]]),probes}));
 const s=R.state(data);
 assert.equal(s.measurements[0][2],'t = 3,25 s');
 assert.match(s.measurements[1][2],/180°/);
 assert.equal(s.measurements[2][2],'N = 1 voltes');
 assert.equal(s.measurements.length,3);
});
test('registre doble · interval visible, buits, pics i extrems exactes',()=>{
 const p=M.empty();p.components=[M.create('motor',0,0),M.create('gear',0,0)];
 const series=L.channels(p,'rpm'),rows=Array.from({length:6000},(_,i)=>[i/1000,i===1?1e6:i===4258?301:120,i===4900?null:i===5005?-302:-60]);
 const graph={metric:'rpm',span:'2',series,rows,visible:true};
 const data=R.capture(simulated(p,{graph,simTime:6}));
 assert.equal(data.graph.count,2001);assert.ok(data.graph.rows.length<=360);
 assert.deepEqual(data.graph.rows[0],rows[3999]);assert.deepEqual(data.graph.rows.at(-1),rows.at(-1));
 assert.ok(data.graph.rows.some(r=>r[2]===null));
 rows[5999][1]=0;
 const {series:out}=R.state(data);assert.equal(out[0].max,301);assert.equal(out[0].last,120);
 assert.equal(out[1].min,-302);assert.equal(out[1].last,-60);
 assert.equal(R.graphData({...graph,visible:false}),null);
 assert.equal(R.graphData({...graph,rows:[[0,1,2]]}),null);
 assert.equal(R.graphData({...graph,rows:[[0,null,null],[1,null,null]]}),null);
});
test('substituir la captura conserva textos, congela l’estat del trinquet i les traces',()=>{
 const p=M.empty(),c=M.create('ratchet',0,0);p.components=[c];
 D.restoreRatchet(c,1.5);
 const points=Array.from({length:800},(_,i)=>({x:i,y:i*i}));
 const traces=[{componentId:c.id,points,kind:D.definitions.ratchet.trace[1],color:'#00ff00'}];
 const r={answer:'17',attempts:0,best:0,hints:0,report:{method:'prova',conclusion:'text'}};
 const a=R.create(R.capture(simulated(p,{traces})),r);
 D.restoreRatchet(c,0);points[0].x=100;
 const b=R.restore(copy(a),r,()=>assert.fail()),s=R.state(b);
 assert.equal(b.method,'prova');assert.equal(b.conclusion,'text');
 assert.equal(D.output(s.project.components[0],0).angle,1.5);
 assert.equal(s.traces[0].points[0].x,0);assert.equal(s.traces[0].points.at(-1).x,799);
 assert.ok(s.traces[0].points.length<=121);
});
test('quaderns antics i rebuig d’informes alterats',()=>{
 const b=B.empty(),r=B.record(b,P.items[0]);assert.deepEqual(B.restore(copy(b)),b);
 const graph={metric:'rpm',visible:true,series:L.channels(r.project,'rpm'),span:'5',rows:[[0,60],[1,60]]};
 r.report=R.create(R.capture(simulated(r.project,{graph})),r);
 assert.equal(B.restore(copy(b)).records[1].report.graph.rows.length,2);
 for(const fn of [v=>v.best=3,v=>v.attempts=1,v=>v.conclusion='z'.repeat(1601),v=>v.date=-1,v=>v.project.settings.phases=[],
  v=>v.graph.metric='__proto__',v=>v.graph.series[0].port='output',v=>v.graph.rows[1][0]=0,v=>v.graph.rows[0][1]='1',v=>v.graph.rows[0].push(null)]){
  const bad=copy(b);fn(bad.records[1].report);assert.throws(()=>B.restore(bad));
 }
});
