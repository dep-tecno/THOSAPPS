const totals=require('./notebook-counts.cjs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const checkCompiler=process.argv.includes('--compile');
if(checkCompiler)assert.ok(process.env.AVR_TGZ,'Set AVR_TGZ to the local AVR-GCC package');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
 const p=await browser.newPage({viewport:{width:1366,height:768}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>d.accept());
 await p.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(checkCompiler&&url.hostname==='registry.npmjs.org')return route.fulfill({path:process.env.AVR_TGZ,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'}});
   if(url.hostname!=='127.0.0.1')return route.abort();
   return route.fulfill({path:'.'+url.pathname}).catch(()=>route.abort());
 });
 await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
 // Use the live catalogue. Render each definition in isolation to identify
 // broken symbols even when the affected part is absent from the notebook.
 const shapes=await p.evaluate(()=>{
   const errors=[];
   const svg=s('svg',{width:800,height:500,style:'position:fixed;left:-1000px;top:0'});
   document.body.append(svg);
   for(const [kind,catalog] of [['component',COMPS],['board',BOARDS]]){
     for(const [type,def] of Object.entries(catalog)){
       const g=s('g',{});
       svg.replaceChildren(g);
       try{
         def.render(g,{type},def.pins);
         const b=g.getBBox();
         if(!b.width||!b.height)errors.push([type,'empty']);
         if(kind==='component'&&(b.x< -3||b.y<(def.artTop||0)-3||b.x+b.width>def.w+3||b.y+b.height>def.h+3))
           errors.push([type,'clipped']);
         const pins=def.pins??[];
         if(new Set(pins.map(p=>p.id)).size!==pins.length)errors.push([type,'duplicate pin']);
         for(const pin of pins){
           if(!Number.isFinite(pin.x+pin.y))errors.push([type,pin.id,'position']);
         }
         for(const label of g.querySelectorAll('[data-legend]')){
           const pin=pins.find(p=>p.id===label.dataset.legend);
           if(!pin||label.textContent!==(pin.label||pin.id))errors.push([type,'label']);
           else{
             const x=new DOMPoint(Number(label.getAttribute('x')),0).matrixTransform(label.getCTM()).x;
             if(Math.abs(x-pin.x)>.01)errors.push([type,pin.id,'alignment']);
           }
         }
       }catch(e){errors.push([type,e.message])}
     }
   }
   svg.remove();
   return {components:Object.keys(COMPS).length,boards:Object.keys(BOARDS).length,errors};
 });
 console.log(shapes);
 assert.deepEqual(shapes.errors,[]);
 const click=id=>p.click('#'+id);
 await click('notebook');await p.fill('#owner','Revisió');await click('create button');
 // Open all stages in an isolated test session. This unlocks challenges
 // for inspecting the circuits, without solving or awarding them.
 const book=await p.evaluate(async()=>{
   const q=JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN'));
   const {challengeAt}=await import('./lab/challenges.js');
   q.passed=q.parts.map((_,i)=>i).filter(i=>!challengeAt(i));
   return q;
 });
 await p.setInputFiles('#book-file',{name:'test.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(book))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(book.passed.length));
 await click('book-back');
 p.on('console',m=>{if(/^\d+$/.test(m.text()))console.log(m.text())});
 const report=await p.evaluate(async checkCompiler=>{
   const {challengeAt,partsOf,unlocked,familyOf,guidedCount}=await import('./lab/challenges.js');
   const {uno,lamps,freeCircuit}=await import('./lab/circuit.js');
   const sketches=[];
   const stage=document.querySelector('#stage'),issues=[],types=new Set(),families=new Set();
   let tasks=0;
   for(let i=0;i<stage.length;i++){
     stage.selectedIndex=i;
     stage.dispatchEvent(new Event('change'));
     const fail=msg=>issues.push([i,msg]);
     const task=challengeAt(i);
     const group=familyOf(i);
     families.add(group);
     if(!(group>=45&&group<=57?state.boards[0].type==='esp32':uno())||stage.selectedIndex!==i||stage.options[i].disabled)fail('stage');
     if(task){
       tasks++;
       const parts=partsOf(group);
       if(!unlocked(i,parts)||parts.some(j=>unlocked(i,parts.filter(k=>j!==k))))fail('lock');
       if(document.querySelector('#sketch').value||document.querySelector('#sample').textContent)fail('blank');
     }else if(!document.querySelector('#sample').textContent.trim())fail('sample');
     if(checkCompiler&&!task){
       const source=document.querySelector('#sample').textContent;
       if([49,51,53,54,55,56,57].includes(group))document.querySelector('[data-side=B]').click();
       const codeB=[49,51,53,54,55,56,57].includes(group)?document.querySelector('#sample').textContent:null;
       if(group===53)document.querySelector('[data-side=C]').click();
       sketches.push([i,source,group,codeB,group===53?document.querySelector('#sample').textContent:null]);
     }
     for(const c of state.components){
       types.add(c.type);
       if(!document.querySelector('#comp-'+c.id))fail(c.type);
       if(c.mount&&!componentMount(c,componentDef(c)))fail(c.type+' mount');
     }
     for(const w of state.wires)for(const e of [w.from,w.to]){
       const xy=getPinPos(e);
       if(!xy||!Number.isFinite(xy.x+xy.y))fail('pin '+e.pin);
     }
     const diagnostics=circuitReport();
     if(diagnostics.length)fail(diagnostics.map(d=>d.m).join(' '));
     const groups=Array.from({length:10},()=>[]);
     const electronics=state.components.some(c=>COMPS[c.type].logic||c.type==='5161as');
     const free=group>=45&&group<=57?freeCircuit(state.boards[0]):electronics||group===58?freeCircuit(uno()):null;
     if(free?.issues.length)fail(free.issues.join(' '));
     if(free)groups.push(free.devices,free.devices.flatMap(d=>d.logic?.timing?.capacitors??[]));
     const paths=free?free.paths:lamps(uno(),...groups);
     const detected=new Set([...paths,...groups.flat()].map(p=>p.component?.id??p.id??p));
     for(const c of state.components)if(!['supply5','resistor','l298n','l298n2'].includes(c.type)&&!detected.has(c.id))fail('detection '+c.type);
     if(i%20===19)await new Promise(r=>setTimeout(r,0));
   }
   const {decodeHex}=await import('./lab/uno.js');
   let passed=0;
   async function compile(){
     while(sketches.length){
       const [i,source,group,codeB,codeC]=sketches.shift();
       const w=new Worker('./lab/compiler.js',{type:'module'});
       const result=await new Promise(resolve=>{
         const t=setTimeout(()=>resolve({error:'timeout'}),30000);
         w.onmessage=e=>{clearTimeout(t);resolve(e.data)};
         w.onerror=e=>{clearTimeout(t);resolve({error:e.message})};
         w.postMessage({source,mqtt:group===56,grow:group===54,sleep:group===52,ble:group===50,wifi:group===51||group===53||group===54,iot:group===53,codeC,pair:[49,51,53,54,55,56,57].includes(group),codeB,dimmer:group===46,type:group>=45&&group<=57?'mega':'uno',trace:true,guided:true,serial:group>=3,sound:group===1,button:group===2});
       });
       w.terminate();
       if(result.error||!decodeHex(result.hex,group>=45&&group<=57?'mega':'uno').size||codeB&&!decodeHex(result.peer.hex,'mega').size||codeC&&!decodeHex(result.third.hex,'mega').size)issues.push([i,result.error]);
       else passed++;
       if(passed%20===0)console.log(passed);
     }
   }
   await Promise.all([compile(),compile()]);
   return {compiled:checkCompiler?passed:null,total:stage.length,guidedCount,tasks,families:families.size,types:[...types],issues};
 },checkCompiler);
 assert.equal(report.families,totals.cards);
 assert.equal(report.guidedCount,totals.guided);
 assert.equal(report.tasks,report.families*2);
 assert.equal(report.total,report.guidedCount+report.tasks);
 console.log(JSON.stringify(report).slice(0,1200),errors.slice(0,5));
 assert.deepEqual(errors,[]);
 assert.deepEqual(report.issues,[]);
 if(checkCompiler)assert.equal(report.compiled,report.guidedCount);
}finally{await browser.close()}
})();