const totals=require('./notebook-counts.cjs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
 const p=await browser.newPage({viewport:{width:1366,height:768}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>d.accept());
 await p.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.hostname==='registry.npmjs.org')return route.fulfill({path:process.env.AVR_TGZ,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'}});
   if(url.hostname!=='127.0.0.1')return route.abort();
   return route.fulfill({path:'.'+url.pathname}).catch(()=>route.abort());
 });
 await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
 const click=id=>p.click('#'+id);
 await click('notebook');await p.fill('#owner','Prova');await click('create button');


 const status=value=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),value,{timeout:20000});
 const start=async code=>{
   await p.fill('#sketch',code);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent || document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 try{
 await click('labs-four');

 const old=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 old.parts.length=229;
 old.passed=[0,221,222,223,224,225,226,227];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-four');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/station-catalog.png'});
 await click('station-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'L’estació meteorològica');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS IV · PROJECTE 04'));
 const choose=async name=>{
   await status(name);
   await p.locator('#station-scenes button').getByText(name,{exact:true}).click();
 };
 const routes=[['Calor','Boira'],['Boira','Pluja','Xàfec'],['Boira','Pluja','Calor'],
   ['Calor','Xàfec','Clar'],['Calor','Boira','Pluja'],
   ['Calor','Avaria DHT11','Reconnecta DHT11','Boira','Pluja','Xàfec']];
 for(let i=229;i<=234;i++){
   if(i!==229)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   assert.equal(await p.isVisible('#house-new'),i>229);
   if(i>229)assert.ok(await p.locator('#sample mark').count());
   if(i===229){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'D8','A1','~D3','GND','5V'].map(pin=>{
           state.wires=wires.filter(w=>w.from.kind!=='board'||w.from.pin!==pin);
           const probes=[],climate=[];
           const paths=lamps(uno(),[],[],[],climate,[],probes);
           return [climate.length,probes.length,paths.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[[1,1,3,0],[0,1,3,0],[1,0,3,0],[1,1,2,0],[0,0,0,0],[0,0,3,0]]);
     await start(sample.replace('Serial.print(t);','Serial.print(7);'));
     await status('Revisa el monitor');
     assert.equal(await p.textContent('#station-now'),'7 °C');
     assert.equal(await p.inputValue('#temp'),'22');
     await click('stop');
   }
   if(i===231){
     await start(sample.replace('p >= 50','p > 50'));
     await choose('Boira');await choose('Pluja');await status('Revisa el color');await click('stop');
   }
   if(i===233){
     await start(sample.replace('/ mostres;', '/ 3;'));
     await status('Revisa el monitor');await click('stop');
   }
   await start(sample);
   for(const name of routes[i-229]){
     if(name==='Reconnecta DHT11'){
       await status(name);
       assert.equal(await p.textContent('#station-info'),'Error de lectura del DHT11');
       assert.ok(await p.locator('#station-plot path').count());
     }
     await choose(name);
   }
   await status('superada');
   if(i===234){
     assert.equal(await p.textContent('#station-now'),'13 °C');
     // A pupil can leave an input unchanged for more than one sample.
     const temperatures=(await p.textContent('#serial-log')).trim().split(/\r?\n/).filter(s=>s.includes(',')).map(s=>Number(s.split(',')[0]));
     const mean=Math.floor(temperatures.slice(-3).reduce((a,b)=>a+b,0)/3);
     assert.equal(await p.textContent('#station-info'),'Mín 13 · Màx 32 · Mitj '+mean+' · Δ -5');
     assert.ok(await p.locator('#station-plot circle').count()>=6);
     if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/station.png'});
   }
   await click('stop');
   assert.equal(await p.isVisible('#station-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#station-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[234].code.includes('t - anterior'));
 assert.ok(saved.passed.includes(227)&&saved.passed.includes(234));
 await click('from-code');
 await click('labs-three');await click('lift-card');
 await p.locator('#catalog button:visible').first().click();
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III · PRÀCTICA 12'));
 assert.equal(await p.isVisible('#house-new'),false);
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'station.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:234});
 assert.equal(await p.inputValue('#sketch'),saved.parts[234].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','station-info','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
