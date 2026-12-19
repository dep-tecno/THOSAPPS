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
 old.parts.length=221;
 old.passed=[0,213,214,215,216,217,218,219];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-four');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/museum-catalog.png'});
 await click('museum-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'L’alarma del museu');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS IV · PROJECTE 03'));
 const choose=async cm=>{
   await status('Situa el visitant a '+cm+' cm.');
   if(cm===51){
     await p.fill('#cm','51');await p.press('#cm','Enter');
   }else await p.locator('#museum-scenes button').getByText(cm+' cm',{exact:true}).click();
 };
 const press=async()=>{
   await status('Mantén premut D12');
   await p.locator('#press-controls button').filter({hasText:'Prem D12'}).hover();
   await p.mouse.down();
   await status('Deixa anar D12');
   await p.mouse.up();
 };
 const walk=async route=>{
   for(const action of route){
     if(action==='press')await press();
     else if(action==='off'||action==='on'){
       await status(action==='off'?'Treu l’eco':'Recupera l’eco');
       await click('remove-object');
     }else await choose(action);
   }
 };
 const routes=[
   [50,10,'off','on'],[51,50,21,20,'off','on'],[21,20,10,'off','on',80],
   [20,'press',80,'press'],[20,'press',50,80,'press',20],
   ['off','on',20,'press','off','press','on',80,'press',20,'off','on']
 ];
 for(let i=221;i<=226;i++){
   if(i!==221)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   assert.equal(await p.isVisible('#house-new'),i>221);
   if(i>221)assert.ok(await p.locator('#sample mark').count());
   if(i===221){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'D8','~D9','D12','~D3','~D5','GND','5V'].map(pin=>{
           state.wires=wires.filter(w=>w.from.kind!=='board'||w.from.pin!==pin);
           const sound=[],inputs=[],sonars=[];
           const paths=lamps(uno(),sound,inputs,[],[],sonars);
           return [sonars.length,inputs.length,sound.length,paths.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[[1,1,1,3,0],[0,1,1,3,0],[0,1,1,3,0],[1,0,1,3,0],
       [1,1,0,3,0],[1,1,1,2,0],[0,0,0,0,0],[0,1,1,3,0]]);
   }
   if(i===222){
     await start(sample.replace('cm > 50','cm >= 50'));
     await walk([51,50]);await status('Revisa el semàfor');await click('stop');
   }
   if(i===224){
     await start(sample.replace('if (prop) alarma = true;', 'alarma = prop;'));
     await walk([20,'press',80]);await status('Revisa el semàfor');await click('stop');
   }
   if(i===226){
     await start(sample.replace('tone(so, 440)','tone(so, 880)'));
     await walk(['off']);await status('Revisa el so');await click('stop');
   }
   await start(sample);
   await walk(routes[i-221]);
   await status('superada');
   if(i===226){
     assert.equal(await p.textContent('#museum-range'),'20 cm');
     assert.equal(await p.textContent('#museum-state'),'Vermell');
     assert.ok(Math.abs(parseInt(await p.textContent('#museum-sound'))-880)<25);
     if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/museum.png'});
   }
   await click('stop');
   assert.equal(await p.isVisible('#museum-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#museum-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[226].code.includes('!anterior'));
 assert.ok(saved.passed.includes(219)&&saved.passed.includes(226));
 await click('from-code');
 await click('labs-three');await click('lift-card');
 await p.locator('#catalog button:visible').first().click();
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III · PRÀCTICA 12'));
 assert.equal(await p.isVisible('#house-new'),false);
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'museum.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:226});
 assert.equal(await p.inputValue('#sketch'),saved.parts[226].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','museum-state','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
