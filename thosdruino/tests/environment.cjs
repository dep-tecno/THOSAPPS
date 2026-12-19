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
 await click('labs-two');

 const old=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 old.parts.length=101;
 old.passed=[0,93,94,95,96,97,98,99];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-two');
 await click('env-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 async function sequence(actions){
   for(const action of actions){
     if(typeof action==='number'){
       await status('Posa A0 a '+action+'.');
       await p.fill('#gas-value',String(action));
       await p.press('#gas-value','Enter');
     }else{
       await status(action?'Activa el senyal':'Retira el senyal');
       await click('flame');
     }
   }
 }
 const both=[500,true,499,false,true,500,false,200];
 const steps=[[0,1023,650],[499,500,800,499],[399,400,699,700,400,399],[true,false],[true,false,true,false,true,false],both];
 await start((await p.textContent('#sample')).replace('analogRead(sensorGas)','200'));
 await sequence([0]);
 await status('Comprova el monitor');
 assert.equal(await p.locator('#catalog .passed').count(),8);
 await click('stop');
 for(let i=101;i<107;i++){
   if(i!==101)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   if(i===106){
     // Verify the actual mounted nets, including the shared feed and return.
     const paths=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const read=()=>{
         const parts=[];
         lamps(uno(),[],[],[],[],[],[],[],parts);
         return parts.map(part=>part.type);
       };
       const wires=state.wires;
       try{
         return ['A0','D8','5V','GND'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           return read();
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(paths,[['flame-ir'],['mq2'],[],[]]);
   }
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===105){
     await start(sample.replace('senyal && !anterior','senyal'));
     await sequence([true]);
     await status('Revisa el recompte');
     await click('stop');
   }
   await start(sample);
   await sequence(steps[i-101]);
   await status('superada');
   if(i===106 && process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/env.png'});
   await click('stop');
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#env-panel'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[106].code.includes('analogRead(sensorGas)'));
 assert.ok(saved.passed.includes(99)&&saved.passed.includes(106));
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
