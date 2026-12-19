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

 await click('distance-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();



 const checks=[[40],[25,100],[null,80],[30,null,30,31],[20,null,20,21],[50,15,null,15,16,51]];
 async function adjust(cm){
   await status(cm===null?'Retira l’obstacle':'a '+cm+' cm.');
   if(cm===null||await p.isDisabled('#cm'))await click('remove-object');
   if(cm!==null)await p.fill('#cm',String(cm));
 }
 const first=await p.textContent('#sample');
 await start(first.replace('digitalWrite(trig, HIGH);','digitalWrite(trig, LOW);'));
 await status('Esperant l’impuls');
 await p.waitForFunction(()=>document.querySelector('#serial-log').textContent.includes('0'));
 assert.equal(await p.locator('#catalog .passed').count(),0);
 await click('stop');
 for(let i=61;i<67;i++){
   if(i!==61)await p.selectOption('#stage',{index:i});
   await start(await p.textContent('#sample'));
   for(const cm of checks[i-61])await adjust(cm);
   await status('superada');
   if(i===66 && process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/distance.png'});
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
