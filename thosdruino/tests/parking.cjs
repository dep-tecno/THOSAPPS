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
 old.parts.length=125;
 old.passed=[0,117,118,119,120,121,122,123];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('parking-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 async function adjust(cm){
   await status(cm===null?'Retira el cotxe':'a '+cm+' cm.');
   if(cm===null||await p.isDisabled('#cm'))await click('remove-object');
   if(cm!==null){
     await p.fill('#cm',String(cm));
     await p.press('#cm','Enter');
   }
 }
 assert.equal(await p.textContent('#lab-title'),'L’aparcament automàtic');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 const steps=[[30,31,null,15],[30,null,31,null,20],[40,30,40,49,50,40],[30,null,40,50,null,40],
   [30,15,null,30,50,20,80],[30,40,50,20,null,50,20]];
 for(let i=125;i<131;i++){
   if(i!==125)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===126){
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
     await status('Comprova l’angle');
     assert.equal(await p.locator('#catalog .passed').count(),9);
     await click('stop');
   }
   if(i===129){
     await start(sample.replace(' && angle == 45) {',') {'));
     await adjust(30);
     await status('Revisa el recompte');
     assert.equal(await p.locator('#catalog .passed').count(),12);
     await click('stop');
   }
   await start(sample);
   for(const cm of steps[i-125]){
     await adjust(cm);
     if(i===130&&cm===null){
       await status('a 50 cm.');
       assert.equal(await p.getAttribute('#parking-car','visibility'),'hidden');
       assert.equal(await p.locator('#parking-lights circle').nth(1).getAttribute('opacity'),'1');
     }
   }
   await status('superada');
   if(i===128&&process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/parking.png'});
   if(i===130){
     assert.equal(await p.locator('#parking-lights circle').first().getAttribute('opacity'),'1');
     assert.match(await p.textContent('#servo-state'),/4[456]°/);
   }
   await click('stop');
   assert.equal(await p.isVisible('#parking-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#parking-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[130].code.includes('lliures--'));
 assert.ok(saved.passed.includes(123)&&saved.passed.includes(130));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'parking.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:130});
 assert.equal(await p.inputValue('#sketch'),saved.parts[130].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','parking-scene','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
