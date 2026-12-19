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


 const status=value=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),value,{timeout:6000});
 const start=async code=>{
   await p.fill('#sketch',code);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent || document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 try{
 await click('labs-three');

 const old=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 old.parts.length=109;
 old.passed=[0,101,102,103,104,105,106,107];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('servo-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 async function sequence(targets){
   for(const target of targets){
     await status('al '+target+' %');
     await p.locator('#analog-control').fill(String(target));
   }
 }
 assert.equal(await p.textContent('#lab-title'),'El servomotor');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 const wiring=await p.evaluate(async()=>{
   const {lamps,uno}=await import('./lab/circuit.js');
   const wires=state.wires;
   const source=state.components.find(c=>c.type==='supply5');
   const count=()=>{
     const servos=[];
     lamps(uno(),[],[],[],[],[],[],[],[],servos);
     return servos.length;
   };
   const conflicts=()=>findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length;
   try{
     const checks=[count(),conflicts()];
     for(const pin of ['GND','~D9','V','5V']){
       state.wires=wires.filter(w=>w.from.pin!==pin);
       checks.push(count());
     }
     for(const pin of ['5V','GND']){
       state.wires=[...wires,{id:999,from:{kind:'comp',id:source.id,pin:'5V'},to:{kind:'board',id:uno().id,pin}}];
       checks.push(conflicts(),count());
     }
     return checks;
   }finally{state.wires=wires}
 });
 assert.deepEqual(wiring,[1,0,0,0,0,0,1,0,1,0]);
 const first=await p.textContent('#sample');
 await start(first.replace('attach(9)','attach(8)'));
 await status('Esperant impulsos');
 assert.equal(await p.locator('#catalog .passed').count(),8);
 await click('stop');
 for(let i=109;i<115;i++){
   if(i!==109)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===110){
     await start(sample.replaceAll('1000','250'));
     await status('Revisa els angles');
     await click('stop');
   }
   await start(sample);
   if(i===113)await sequence([25,50,75,100,0]);
   if(i===114)await sequence([49,50,100,25]);
   await status('superada');
   if(i===114 && process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/servo.png'});
   assert.ok(await p.locator('#components [data-servo-arm]').getAttribute('transform'));
   await click('stop');
   assert.equal(await p.isVisible('#servo-state'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#servo-state'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[114].code.includes('motor.attach(9)'));
 assert.ok(saved.passed.includes(107)&&saved.passed.includes(114));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'servo.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:114});
 assert.equal(await p.inputValue('#sketch'),saved.parts[114].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','servo-state','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
