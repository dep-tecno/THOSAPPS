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


 const send=async value=>{
   await p.fill('#serial-text',value);
   await click('serial-send');
 };
 const status=value=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),value,{timeout:6000});
 const start=async code=>{
   await p.fill('#sketch',code);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent || document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 try{
 await click('labs-two');
 await click('serial-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../labs2-serie.png'});
 await p.locator('#catalog button:visible').first().click();
 for(let i=23;i<29;i++){
   assert.equal(await p.locator('#stage').evaluate(el=>el.selectedIndex),i);
   assert.match(await p.textContent('#lesson-index'),/LABS II/);
   assert(await p.isVisible('#monitor'));
   assert.equal(await p.inputValue('#serial-baud'),'9600');
   assert.equal(await p.inputValue('#serial-end'),i===28?'lf':'');
   assert.equal(await p.evaluate(()=>state.wires.length),i<27?0:2);
   assert(!(await p.inputValue('#sketch')).includes('Serial.'));
   const sample=await p.textContent('#sample');
   assert(sample.split('\n').every(row=>!row.trim()||row.includes('//')));
   if(i===23){
     await p.fill('#sketch',sample.replace('Serial.println','serial.PrintLn'));
     await p.waitForSelector('#advice');
     assert.match(await p.textContent('#advice'),/Serial.println/);
     await start(sample.replace('Hola, classe!','Adeu!'));
     await status('Revisa el text');
     assert.equal(await p.locator('#catalog .passed').count(),0);
   }
   await start(sample);
   if(i<26){
     const result=['Hola, classe!','Valor: 25','3'][i-23];
     await p.waitForFunction(value=>document.querySelector('#serial-log').textContent.includes(value),result);
   }
   if(i>=26){
     const [a,b]=[['A','B'],['1','0'],['on','off']][i-26];
     await status('Envia «'+a+'»');
     await send('x');
     await p.waitForTimeout(100);
     assert.equal(await p.locator('#catalog .passed').count(),i-23);
     await send(a);
     await status('Envia «'+b+'»');
     if(i>=27)assert.equal(await p.locator('.lit').count(),1);
     if(i===28 && process.env.GUIDE_SCREEN)await p.screenshot({path:'../ordres.png'});
     await send(b);
   }
   await status('superada');
   if(i>=27)assert.equal(await p.locator('.lit').count(),0);
   assert.equal(await p.locator('#catalog .passed').count(),i-22);
   if(i===23 && process.env.GUIDE_SCREEN)await p.screenshot({path:'../hola-classe.png'});
   console.log(i,'OK',await p.textContent('#serial-log'));
   if(i<28)await click('next-part');
 }
 await click('from-code');
 assert.equal(await p.textContent('#total'),totals.partsLabel(6));
 assert.equal(await p.locator('#meter').evaluate(el=>el.max),totals.guided);
 const file=p.waitForEvent('download');await click('save-book');
 const path=await (await file).path();
 const book=JSON.parse(require('node:fs').readFileSync(path,'utf8'));
 await click('exit-book');await p.setInputFiles('#book-file',path);
 await p.waitForSelector('#serial-card');
 await click('resume');
 assert.equal(await p.inputValue('#sketch'),book.parts[28].code);
 assert(await p.isVisible('#monitor'));
 await click('from-code');await click('exit-book');
 book.current=0;book.parts.length=23;book.passed=[0,5,11,22];
 await p.setInputFiles('#book-file',{name:'old.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(book))});
 await p.waitForSelector('#traffic-card');
 assert.equal(await p.textContent('#total'),totals.partsLabel(4));
 await click('resume');
 assert(await p.isHidden('#monitor'));
 assert.deepEqual(errors,[]);
 console.log('Resume, migration, and guided monitor OK');
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
