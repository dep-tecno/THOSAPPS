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


 const status=value=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),value,{timeout:15000});
 const start=async code=>{
   await p.fill('#sketch',code);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent || document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 try{
 await click('labs-two');

 await click('weather-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();


 const checks=[[[30]],[[null,75]],[[30,75]],[[28],[27]],[[null,39],[null,40]],[[30,50],[30,75],[22,75],[22,50]]];
 const adjust=async([t,h])=>{
   const target=[t!=null?t+' °C':'',h!=null?h+' %':''].filter(Boolean).join(' i ');
   await status('Prova '+target+'.');
   if(t!=null)await p.fill('#temp',String(t));
   if(h!=null)await p.fill('#rh',String(h));
 };
 await start((await p.textContent('#sample')).replace('sensor(8)','sensor(7)'));
 await p.waitForFunction(()=>document.querySelector('#serial-log').textContent.includes('Error'));
 assert.equal(await p.locator('#catalog .passed').count(),0);
 await click('stop');
 for(let i=53;i<59;i++){
   if(i!==53)await p.selectOption('#stage',{index:i});
   await start(await p.textContent('#sample'));
   for(const pair of checks[i-53])await adjust(pair);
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
