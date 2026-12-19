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


 await click('traffic-card');
 assert.equal(await p.locator('#catalog .final-task:visible:disabled').count(),2);
 await p.locator('#catalog button:visible').first().click();
 const saved=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 const old=await saved();
 old.parts.length=29;
 old.current=4;
 old.passed=Array.from({length:29},(_,i)=>i);
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'old.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await click('book-back');
 await click('next-part');
 assert.equal((await saved()).current,29);
 assert.equal(await p.inputValue('#sketch'),'');
 await p.fill('#sketch','// esborrany');
 await p.reload();
 assert.equal(await p.inputValue('#sketch'),'// esborrany');
 await p.fill('#sketch','');

 try {
 for(let i=29;i<37;i++){
   if(i>29){
     if(i%2===0)await p.selectOption('#stage',{index:i});
     else{
       await click('from-code');
       if(i===35)await click('labs-two');
       await click(({31:'music',33:'button',35:'serial'})[i]+'-card');
       await p.locator('#catalog button').nth(i).click();
     }
   }
   assert.equal((await saved()).current,i);
   assert.equal(await p.inputValue('#sketch'),'');
   assert.equal(await p.textContent('#sample'),'');
   assert(await p.isVisible('#briefing'));
   assert(await p.isHidden('#reference'));
   if(i===29){
     await p.fill('#sketch','void setup(){} void loop(){}');
     await click('simulate');
     await p.waitForSelector('#components.simulating');
     await p.waitForTimeout(2100);
     assert.equal((await saved()).passed.length,29);
     await click('stop');
   }
   await p.fill('#sketch','// intent '+i);
   await click('from-code');
   if(i===30)await click('traffic-card');
   if(i%2===0){
     await p.locator('#catalog button').nth(i-1).click();
     assert.equal(await p.inputValue('#sketch'),'// intent '+(i-1));
     await click('from-code');
   }
   await click('book-back');
 }
 assert.equal(await p.textContent('#total'),totals.partsLabel(29));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(0));
 assert.deepEqual(errors,[]);
 console.log('Challenge locks, migration, blank editors, independent drafts and negative simulation OK');
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
