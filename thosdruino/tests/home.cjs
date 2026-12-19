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
 old.parts.length=213;
 old.passed=[0,205,206,207,208,209,210,211];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-four');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/home-catalog.png'});
 await click('home-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'La casa domòtica');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS IV · PROJECTE 02'));
 const choose=async name=>{
   await status('Tria «'+name);
   await p.locator('#home-scenes button').getByText(name,{exact:true}).click();
 };
 const motion=async()=>{
   await status('Prem «Simula moviment»');
   await p.locator('#press-controls button').filter({hasText:'Simula moviment'}).click();
 };
 const press=async()=>{
   await status('Mantén premut D8');
   await p.locator('#press-controls button').filter({hasText:'Prem D8'}).hover();
   await p.mouse.down();
   await status('Deixa anar D8');
   await p.mouse.up();
 };
 for(let i=213;i<=218;i++){
   if(i!==213)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   assert.equal(await p.isVisible('#house-new'),i>213);
   if(i>213)assert.ok(await p.locator('#sample mark').count());
   if(i===213){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'D8','~D9','~D10','A0','~D3','GND','5V'].map(pin=>{
           state.wires=wires.filter(w=>w.from.kind!=='board'||w.from.pin!==pin);
           const servos=[],inputs=[],analog=[];
           const paths=lamps(uno(),[],inputs,analog,[],[],[],[],[],servos);
           return [inputs.length,servos[0]?.signal||'',analog.length,paths.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[[2,'D10',1,3,0],[1,'D10',1,3,0],[1,'D10',1,3,0],[2,'',1,3,0],
       [2,'D10',0,3,0],[2,'D10',1,2,0],[0,'',0,0,0],[1,'D10',0,3,0]]);
   }
   if(i===214){
     await start(sample.replace('fosc && moviment','true'));
     await status('Revisa el groc');
     await click('stop');
   }
   if(i===215){
     for(const duration of [300,2600]){
       await start(sample.replace('>= 2000','>= '+duration));
       await motion();await status('Revisa els dos segons');
       await p.waitForTimeout(900);
       assert.ok((await p.textContent('#virtual')).includes('Revisa els dos segons'));
       await click('stop');
     }
   }
   if(i===217){
     await start(sample.replace('angle = 90','angle = 135'));
     await choose('Matí');await choose('Sol fort');await status('Comprova la persiana');
     await click('stop');
   }
   await start(sample);
   if(i===213){await choose('Matí');await motion()}
   if(i===214||i===215){await motion();await choose('Matí');await motion()}
   if(i===216||i===217){
     await choose('Matí');
     if(i===217)await choose('Sol fort');
     await choose('Vespre');await choose('Nit');await motion();
   }
   if(i===218){
     await choose('Matí');await press();await choose('Nit');await motion();
     await press();await motion();await status('Espera que el PIR');
     assert.equal(await p.textContent('#home-state'),'A casa');
     assert.equal(await p.textContent('#home-lamp'),'Passadís · 100 %');
     if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/home.png'});
   }
   await status('superada');
   await click('stop');
   assert.equal(await p.isVisible('#home-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#home-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[218].code.includes('!anterior'));
 assert.ok(saved.passed.includes(211)&&saved.passed.includes(218));
 await click('from-code');
 await click('labs-three');await click('lift-card');
 await p.locator('#catalog button:visible').first().click();
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III · PRÀCTICA 12'));
 assert.equal(await p.isVisible('#house-new'),false);
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'home.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:218});
 assert.equal(await p.inputValue('#sketch'),saved.parts[218].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','home-state','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
