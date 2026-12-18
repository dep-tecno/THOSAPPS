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
const scene = fs.readFileSync(path.join(__dirname,'../thosmaterial/specimen3d.js'),'utf8');
const shape = vm.runInNewContext(scene+'\n;specimenShape');
function specimen(m,strain,params={}) {
  return shape({kind:m.kind,length0:100,diameter:10,strain,peakStrain:strain,
    neckStart:m.zones[3],maxStrain:m.end,broken:strain===m.end,...params});
}

test('Proveta 3D · diàmetre, longitud, marques i separació per a 18 materials',()=>{
  for(const m of Object.values(materials)) {
    const start=specimen(m,0);
    assert.ok(specimen(m,0,{length0:250}).half>start.half);
    assert.ok(specimen(m,0,{diameter:20}).radius>start.radius);
    for(const strain of [...m.anchors,(m.zones[3]+m.end)/2]) {
      const s=specimen(m,strain);
      assert.equal(s.gap>0,strain===m.end);
      assert.ok(s.gripRadius>s.radius);
      close(s.yAt(1)-s.gap,s.half);
      for(let i=1;i<=50;i++) {
        assert.ok(s.yAt(i/50)>s.yAt((i-1)/50));
        assert.ok(s.rAt(i/50)>0);
      }
    }
  }
});

test('Estricció progressiva de l’acer, conservada durant la descàrrega',()=>{
  const m=materials.steel;
  const a=specimen(m,m.zones[3]),b=specimen(m,.34),c=specimen(m,m.end);
  close(a.neck,0);
  assert.ok(a.rAt(0)>b.rAt(0) && b.rAt(0)>c.rAt(0));
  assert.ok(b.rAt(0)<b.rAt(.5));
  close(specimen(m,.338,{peakStrain:.34}).neck,b.neck);
  close(specimen(materials.rubber,6.5).neck,0);
});

test('Quadern · el coll és visible al 34 % i encara es transmet força',()=>{
  const stress=curveAt(materials.steel.points,.34);
  assert.equal((stress*Math.PI*25/1000).toFixed(2),'27.66');
  assert.equal(stress.toFixed(1),'352.1');
});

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
