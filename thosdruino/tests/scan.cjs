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
 old.parts.length=149;
 old.passed=[0,141,142,143,144,145,146,147];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('scan-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 async function adjust(angle,cm){
   await status('A '+angle+'° posa '+cm+' cm');
   await p.fill('#scan-'+angle,String(cm));
   await p.press('#scan-'+angle,'Enter');
   assert.equal(await p.getAttribute('#scan-targets circle:nth-child('+(angle/45)+')','visibility'),cm?'visible':'hidden');
 }
 assert.equal(await p.textContent('#lab-title'),'L’escàner d’ultrasons');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 const steps=[[[90,25],[90,0]],[[45,20],[135,0]],[[90,0],[135,25]],
   [[135,15],[135,0],[90,0],[45,0]],[[45,40],[45,0],[135,15]],[[135,20],[135,0],[90,0],[45,0]]];
 for(let i=149;i<155;i++){
   if(i!==149)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===150){
     const nets=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'D8','~D9','~D10','GND'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const servos=[],sonars=[];
           lamps(uno(),[],[],[],[],sonars,[],[],[],servos);
           return [sonars.length,servos[0]?.signal??null];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(nets,[[1,'D10'],[0,'D10'],[0,'D10'],[1,null],[0,null]]);
     await start(sample.replace('attach(10)','attach(11)'));
     await status('senyal del servo');
     assert.equal(await p.locator('#catalog .passed').count(),9);
     await click('stop');
     await start(sample.replace('delay(350)','delay(50)'));
     await status('Espera que el servo arribi');
     assert.equal(await p.locator('#catalog .passed').count(),9);
     await click('stop');
   }
   if(i===152){
     await start(sample.replace('cm > 0 && ',''));
     await adjust(135,15);
     await adjust(135,0);
     await status('Revisa el resultat');
     assert.equal(await p.locator('#catalog .passed').count(),11);
     await click('stop');
   }
   await start(sample);
   assert.equal(await p.isVisible('#distance-panel'),false);
   for(const [angle,cm] of steps[i-149])await adjust(angle,cm);
   await status('superada');
   if(i===151&&process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/scan.png'});
   if(i===154)assert.match(await p.textContent('#servo-state'),/90°/);
   await click('stop');
   assert.equal(await p.isVisible('#scan-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#scan-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[154].code.includes('cap.write(direccio)'));
 assert.ok(saved.passed.includes(147)&&saved.passed.includes(154));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'scan.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:154});
 assert.equal(await p.inputValue('#sketch'),saved.parts[154].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','scan-scene','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
