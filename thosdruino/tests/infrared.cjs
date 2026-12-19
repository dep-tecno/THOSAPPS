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
 old.parts.length=93;
 old.passed=[0,85,86,87,88,89,90,91];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-two');
 await click('ir-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 async function sequence(actions,final=false){
   const controls={o:['Posa l’obstacle','0-1'],r:['Retira l’obstacle','0-0'],n:['Tria la línia negra','1-1'],b:['Tria el fons blanc','1-0']};
   for(const a of actions){
     const [message,id]=controls[a];
     await status(message);
     await p.click('[data-ir="'+id+'"]');
   }
   await status(final?'Repte superat':'superada');
 }
 await start((await p.textContent('#sample')).replace('digitalRead(frontal)','HIGH'));
 await status('Posa l’obstacle');
 await p.click('[data-ir="0-1"]');
 await status('Comprova la lectura');
 assert.equal(await p.locator('#catalog .passed').count(),8);
 await click('stop');
 for(let i=93;i<99;i++){
   if(i!==93)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   if(i===95){
     await start(sample.replace('bloquejat && !anterior','bloquejat'));
     await status('Posa l’obstacle');
     await p.click('[data-ir="0-1"]');
     await status('Revisa el recompte');
     assert.equal(await p.locator('#catalog .passed').count(),10);
     await click('stop');
   }
   await start(sample);
   await sequence(['or','or','ororor','nb','nb','nobronr'][i-93]);
   if(i===98 && process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/infrared.png'});
   await click('stop');
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
