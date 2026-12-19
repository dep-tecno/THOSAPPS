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
 old.parts.length=117;
 old.passed=[0,109,110,111,112,113,114,115];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('motor-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 async function sequence(targets){
   for(const target of targets){
     await status('al '+target+' %');
     await p.locator('#analog-control').fill(String(target));
   }
 }
 assert.equal(await p.textContent('#lab-title'),'El motor de corrent continu');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 const wiring=await p.evaluate(async()=>{
   const {lamps,uno}=await import('./lab/circuit.js');
   const wires=state.wires;
   const polarity=()=>{
     const motors=[];
     lamps(uno(),[],[],[],[],[],[],[],[],[],motors);
     return motors[0]?.polarity??0;
   };
   try{
     const checks=[polarity(),findPowerConflicts(wires,state.boards,mountedConnections(),state.components).length];
     for(const pin of ['GND','~D3','~D6','D7','VS','5V','OUT1','OUT2']){
       state.wires=wires.filter(w=>w.from.pin!==pin);
       checks.push(polarity());
     }
     state.wires=wires.map(w=>w.from.pin.startsWith('OUT')?{...w,to:{...w.to,pin:w.to.pin==='+'?'-':'+'}}:w);
     checks.push(polarity());
     return checks;
   }finally{state.wires=wires}
 });
 assert.deepEqual(wiring,[1,0,0,0,0,0,0,0,0,0,-1]);
 const first=await p.textContent('#sample');
 await start(first.replace('entrada1, HIGH','entrada1, LOW').replace('entrada2, LOW','entrada2, HIGH'));
 await status('Comprova el sentit');
 assert.equal(await p.locator('#catalog .passed').count(),8);
 await click('stop');
 for(let i=117;i<123;i++){
   if(i!==117)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===118){
     await start(sample.replaceAll('1000','250'));
     await status('Revisa el sentit');
     await click('stop');
   }
   await start(sample);
   if(i===121){
     const key=p.locator('#press-controls button').first();
     for(let j=0;j<2;j++){
       await status('Mantén premut');
       await key.focus();
       await p.keyboard.down('Space');
       await status('Deixa anar');
       await p.keyboard.up('Space');
     }
   }
   if(i===122){
     await sequence([25,50]);
     await status('al 75 %');
     assert.match(await p.textContent('#motor-state'),/PWM 50 %/);
     await sequence([75,100,0]);
   }
   await status('superada');
   if(i===122 && process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/motor.png'});
   assert.ok(await p.locator('#components [data-dc-rotor]').getAttribute('transform'));
   await click('stop');
   assert.equal(await p.isVisible('#motor-state'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#motor-state'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[122].code.includes('analogWrite(activa, pwm)'));
 assert.ok(saved.passed.includes(115)&&saved.passed.includes(122));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'motor.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:122});
 assert.equal(await p.inputValue('#sketch'),saved.parts[122].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','motor-state','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
