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
 old.parts.length=205;
 old.passed=[0,197,198,199,200,201,202,203];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-four');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/house-catalog.png'});
 await click('house-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'L’hivernacle intel·ligent');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS IV · PROJECTE 01'));
 const choose=async name=>{
   await status(name);
   await p.locator('#house-scenes button').getByText(name,{exact:true}).click();
 };
 const routes=[['Boira','Migdia'],['Migdia','Tarda','Nit'],['Migdia','Boira'],['Boira','Tarda','Migdia'],
   ['Tarda','Migdia','Tarda','Matí'],['Boira','Avaria DHT11','Reconnecta DHT11','Tarda','Matí']];
 for(let i=205;i<=210;i++){
   if(i!==205)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   assert.equal(await p.isVisible('#house-new'),i>205);
   if(i>205)assert.ok(await p.locator('#sample mark').count());
   if(i===205){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'D8','~D9','A0','~D3','GND','5V'].map(pin=>{
           state.wires=wires.filter(w=>w.from.kind!=='board'||w.from.pin!==pin);
           const servos=[],probes=[],climate=[];
           const paths=lamps(uno(),[],[],[],climate,[],probes,[],[],servos);
           return [climate.length,servos[0]?.signal||'',probes.length,paths.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[[1,'D9',1,3,0],[0,'D9',1,3,0],[1,'',1,3,0],[1,'D9',0,3,0],[1,'D9',1,2,0],[0,'',0,0,0],[0,'D9',0,3,0]]);
   }
   if(i===208){
     await start(sample.replace('t >= 28 || h >= 75','t >= 28 && h >= 75'));
     await choose('Boira');await status('Revisa la finestra');
     assert.equal(await p.locator('#catalog .passed').count(),11);
     await click('stop');
   }
   if(i===209){
     await start(sample.replace('t <= 25 && h <= 65','t < 28 && h < 75'));
     for(const name of ['Tarda','Migdia','Tarda'])await choose(name);
     await status('Revisa la finestra');await click('stop');
   }
   await start(sample);
   if(i===206){
     await status('Migdia');
     await p.fill('#temp','28');await p.fill('#rh','45');await p.fill('#soil','29');
     assert.equal(await p.getAttribute('#house-scenes button:nth-child(2)','aria-pressed'),'true');
     await status('Tarda');
     assert.equal(await p.textContent('#house-water'),'Cal regar');
   }
   for(const name of routes[i-205].slice(i===206?1:0)){
     if(name==='Avaria DHT11'){
       await status(name);
       assert.equal(await p.textContent('#house-state'),'Finestra oberta');
       assert.equal(await p.textContent('#house-water'),'Cal regar');
       if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/house.png'});
     }
     if(name==='Reconnecta DHT11'){
       await status(name);
       assert.equal(await p.textContent('#house-state'),'Finestra tancada');
       assert.equal(await p.textContent('#house-water'),'Semàfor apagat');
       assert.match(await p.textContent('#serial-log'),/ERROR/);
     }
     await choose(name);
   }
   await status('superada');
   await click('stop');
   assert.equal(await p.isVisible('#house-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#house-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[210].code.includes('llum(0)'));
 assert.ok(saved.passed.includes(203)&&saved.passed.includes(210));
 await click('from-code');
 await click('labs-three');await click('lift-card');
 await p.locator('#catalog button:visible').first().click();
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III · PRÀCTICA 12'));
 assert.equal(await p.isVisible('#house-new'),false);
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'house.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:210});
 assert.equal(await p.inputValue('#sketch'),saved.parts[210].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','house-state','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
