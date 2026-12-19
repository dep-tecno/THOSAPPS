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

 await click('mic-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();





 const clap=async count=>{
   for(let j=0;j<count;j++){
     await status(j?'Picada · '+(j+1):'Picada per començar');
     await p.locator('#mic-panel button').nth(3).click();
   }
 };
 await start((await p.textContent('#sample')).replace('digitalRead(micro) == HIGH','false'));
 await status('Tria «So fluix»');
 await p.locator('#mic-panel button').nth(1).click();
 await status('Tria «So fort»');
 await p.locator('#mic-panel button').nth(2).click();
 await status('Comprova el monitor');
 assert.equal(await p.locator('#catalog .passed').count(),0);
 await click('stop');
 for(let i=77;i<83;i++){
   if(i!==77)await p.selectOption('#stage',{index:i});
   await start(await p.textContent('#sample'));
   if(i<81){
     for(const j of [1,2,0]){
       const btn=p.locator('#mic-panel button').nth(j);
       await status('Tria «'+await btn.textContent()+'»');
       await btn.click();
     }
   }else await clap(i===81?3:2);
   await status('superada');
   if(i===82 && process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/mic.png'});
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
