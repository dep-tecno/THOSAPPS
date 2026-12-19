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


 const status=value=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),value,{timeout:15500});
 const start=async code=>{
   await p.fill('#sketch',code);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent || document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 try{
 await click('labs-three');

 const old=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 old.parts.length=157;
 old.passed=[0,149,150,151,152,153,154,155];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('arm-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'El braç amb memòria');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 async function press(hold=140){
   await p.locator('#press-controls button').filter({hasText:'Prem D8'}).hover();
   await p.mouse.down();
   await status('Deixa anar D8');
   await p.waitForTimeout(hold);
   await p.mouse.up();
 }
 const wheel=async(value)=>p.fill('#analog-control',String(value));
 const dial=v=>30+Math.floor(Math.min(1023,Math.floor(v*1024/100))*120/1023);
 async function record(values){
   for(const value of values){
     await wheel(value);
     await status('Prem D8 per gravar '+(dial(value))+'°');
     await press();
   }
   await status('Reproduint 1/3');
   assert.deepEqual(await p.locator('#arm-history li').allTextContents(),values.map(x=>(dial(x))+'°'));
 }
 for(let i=157;i<=162;i++){
   if(i!==157)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===158){
     await start(sample.replace('delay(800)','delay(250)'));
     await status('Revisa els angles');
     assert.equal(await p.locator('#catalog .passed').count(),9);
     await click('stop');
   }
   if(i===162){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'~D9','D8','A0','GND'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const servos=[],inputs=[],analog=[];
           lamps(uno(),[],inputs,analog,[],[],[],[],[],servos);
           return [servos[0]?.signal||'',inputs.some(p=>p.up&&p.bit===0),analog[0]?.type||'',
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[['D9',true,'pot',0],['',true,'pot',0],['D9',false,'pot',0],['D9',true,'',0],['',false,'',0]]);
     await start(sample.replace('motor.write(angles[i]);','motor.write(angles[2-i]);'));
     await record([25,100,50]);
     await status('Revisa l’ordre');
     assert.equal(await p.locator('#catalog .passed').count(),13);
     await click('stop');
   }
   await start(sample);
   if(i===160){
     for(const a of [45,75,135,45]){
       await status('Prem D8 per anar a '+a+'°');
       await press(400);
     }
   }
   if(i===161){
     for(const v of [25,100]){
       await status('Posa la roda al '+v+' %');
       await wheel(v);
       await status('Prem D8 per gravar');
       await press(400);
     }
     await status('Posa la roda al 50 %');
     await wheel(50);
   }
   if(i===162){
     await record([20,85,40]);
     await status('Reproduint 2/3');
     if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/arm.png'});
     await status('Torna al control manual. Posa la roda al 0 %');
     await wheel(0);
   }
   await status('superada');
   assert.ok(await p.getAttribute('#arm-link','transform'));
   await click('stop');
   assert.equal(await p.isVisible('#arm-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#arm-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[162].code.includes('angles[total]'));
 assert.ok(saved.passed.includes(155)&&saved.passed.includes(162));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'arm.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:162});
 assert.equal(await p.inputValue('#sketch'),saved.parts[162].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','arm-scene','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
