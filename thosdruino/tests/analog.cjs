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

 await click('analog-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();

 for(let i=45;i<51;i++){
   if(i!==45)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   if(i===48){
     await start(sample.replace('analogWrite(groc, nivell);','digitalWrite(groc, nivell > 127);'));
     await status('al 25 %');
     await p.fill('#analog-control','25');
     await p.waitForTimeout(700);
     assert.equal(await p.textContent('#analog-led'),'LED 0 %');
     assert.equal(await p.locator('#catalog .passed').count(),3);
     assert(!(await p.textContent('#virtual')).includes('al 75 %'));
     await click('stop');
   }
   await start(sample);
   for(const v of [25,75,100]){
     await status('al '+v+' %');
     if(i===48 && v===75)assert.match(await p.textContent('#analog-led'),/LED 2[3-7] %/);
     await p.fill('#analog-control',String(v));
   }
   await status('superada');
   await click('stop');
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(6));
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
