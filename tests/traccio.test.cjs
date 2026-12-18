// Executa amb node --test tests/traccio.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const model = fs.readFileSync(path.join(__dirname,'../thosmaterial/traccio-model.js'),'utf8');
const {materials,curveAt,project,visual} = vm.runInNewContext(
  model+'\n;({materials,curveAt,project,visual})'
);
const close = (x,y) => assert.ok(Math.abs(x-y)<1e-8, x+' ≠ '+y);

test('Catàleg i proporcions didàctiques originals',()=>{
  assert.equal(Object.keys(materials).length,18);
  assert.deepEqual([...visual],[0,.18,.30,.47,.77,1]);
});

for (const m of Object.values(materials)) {
  test(m.name+' · punts, interpolació i lectura inversa',()=>{
    assert.equal(m.labels.length,6);
    assert.equal(m.stages.length,5);
    m.anchors.forEach((v,i)=>{
      if(i) assert.ok(v>m.anchors[i-1]);
      close(project(v,m.anchors,visual),visual[i]);
      close(project(visual[i],visual,m.anchors),v);
    });
    for (const [x,y] of m.points) close(curveAt(m.points,x),y);
    close(curveAt(m.points,m.kind==='elastomer'?m.end:m.anchors[4]),m.ultimate);
    if (m.kind==='metal') {
      close(curveAt(m.points,m.anchors[2]),m.yieldMPa);
      close(curveAt(m.points,m.anchors[1]/2),m.E*m.anchors[1]/2);
    }
    for(let i=0;i<=1000;i++) {
      const progress=i/1000;
      const strain=project(progress,visual,m.anchors);
      close(project(strain,m.anchors,visual),progress);
      const stress=curveAt(m.points,strain);
      assert.ok(stress>=0 && stress<=m.ultimate+1e-8);
    }
  });
}

test('Acer baix en carboni · lectures de referència al punt D',()=>{
  const m=materials.steel, strain=m.anchors[4];
  const stress=curveAt(m.points,strain);
  close(strain*100,25.9);
  close(stress,395);
  const force=d=>stress*Math.PI*d*d/4000;
  assert.equal(force(10).toFixed(2),'31.02');
  assert.equal(force(20).toFixed(2),'124.09');
  close(force(20),4*force(10));
});
