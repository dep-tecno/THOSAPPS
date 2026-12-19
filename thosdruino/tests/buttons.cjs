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

 await click('button-card');
 assert.equal(await p.locator('#catalog button:visible').count(),14);
 await p.locator('#catalog button:visible').first().click();
 const status=async text=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),text,{timeout:6500});
 async function press(bit,canvas=false){
   const el=p.locator('#press-controls button').nth(bit);
   const rect=canvas?await p.evaluate(()=>{
     const r=document.querySelector('#comp-'+state.components.find(c=>c.type==='button').id).getBoundingClientRect();
     return {x:r.x,y:r.y,width:r.width,height:r.height};
   }):await el.boundingBox();
   await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);
   await p.mouse.down();
   await status('Deixa anar');
   assert.equal(await el.locator('span').textContent(),await p.locator('#stage').evaluate(s=>s.selectedIndex%2?'HIGH':'LOW'));
   if(await p.isVisible('#pitch'))assert.match(await p.textContent('#pitch'),/La4 · 44[0-9] Hz/);
   await p.mouse.up();
 }
 try{
 for(let i=11;i<23;i++){
   await p.selectOption('#stage',{index:i});
   if(i===17 || i===18){
     assert(await p.isHidden('#volume'));
     assert(await p.isHidden('label[for=volume]'));
     assert(await p.isVisible('#pitch'));
   }
   const sample=await p.textContent('#sample');
   assert(sample.includes(i%2?'INPUT)':'INPUT_PULLUP)'));
   if(i===11 || i===12){
     assert(await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const supply=state.wires.pop();
       try{
         const inputs=[];
         lamps(uno(),[],inputs);
         return !inputs.length;
       }finally{state.wires.push(supply)}
     }));
   }
   if(i===12){
     await p.fill('#sketch',sample.replace('INPUT_PULLUP','INPUT'));
     await click('simulate');
     await status('Revisa el pinMode');
     assert.equal(await p.locator('#catalog .passed').count(),1);
     await click('stop');
   }
   await p.fill('#sketch',sample);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
   if(process.env.GUIDE_SCREEN && [15,16].includes(i))await p.screenshot({path:'../boto'+i+'.png'});
   await status('Prem D8');
   assert.equal(await p.locator('#press-controls span').first().textContent(),i%2?'LOW':'HIGH');
   if(i===12){
     await p.locator('#press-controls button').first().focus();
     await p.keyboard.down('Space');
     await status('Deixa anar');
     assert.equal(await p.locator('#press-controls span').first().textContent(),'LOW');
     await p.keyboard.up('Space');
   }else await press(0,i===11);
   if([15,16].includes(i)){await status('Prem D9');await press(1)}
   if([19,20].includes(i)){await status('Prem D8');await press(0)}
   await status('superada');
   await click('stop');
   console.log(i,'OK');
 }
 assert.equal(await p.locator('#catalog .passed').count(),23-11);
 await click('from-code');
 const download=p.waitForEvent('download');
 await click('save-book');
 const file=await (await download).path();
 const saved=JSON.parse(require('node:fs').readFileSync(file,'utf8'));
 assert.match(saved.parts[21].code,/pinMode[(]boto, INPUT[)]/);
 assert.match(saved.parts[22].code,/INPUT_PULLUP/);
 await click('exit-book');
 await p.setInputFiles('#book-file',file);
 await p.waitForSelector('#button-card');
 await click('resume');
 assert.equal(await p.inputValue('#sketch'),saved.parts[22].code);
 await click('from-code');await click('exit-book');
 saved.parts.length=11;saved.current=10;saved.passed=[0,5,10];
 await p.setInputFiles('#book-file',{name:'old.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await p.waitForSelector('#button-card');
 assert.equal(await p.textContent('#total'),totals.partsLabel(3));
 assert.deepEqual(errors,[]);
 console.log('Independent A/B sketches and 11-part migration OK');
 }catch(e){
 console.log(errors,await p.evaluate(()=>[document.querySelector('#virtual').textContent,document.querySelector('#press-controls').innerText,state.components.map(c=>[c.type,c.mount?.holes])]));
 throw e;
 }
 }finally{await browser.close()}
})();
