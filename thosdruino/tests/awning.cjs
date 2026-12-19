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
 old.parts.length=133;
 old.passed=[0,125,126,127,128,129,130,131];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('awning-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 async function sequence(actions){
   for(const action of actions){
     if(typeof action==='boolean'){
       await status(action?'Mantén premut D8':'Deixa anar D8');
       if(action){
         await p.locator('#press-controls button').first().hover();
         await p.mouse.down();
       }else await p.mouse.up();
     }else{
       const rain=action<0||action==='dry',value=action==='dry'?0:Math.abs(action);
       await status((rain?'pluja':'llum')+' al '+value+' %');
       await p.locator(rain?'#rain':'#analog-control').fill(String(value));
     }
   }
 }
 assert.equal(await p.textContent('#lab-title'),'El tendal automàtic');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 const steps=[[49,50,100,0],[50,49,100,0],[25,50,75,100,50],[100,-50,-51,-100,'dry',0],
   [50,75,50,25,100,-100,50,'dry'],[100,true,false,-100,true,false,'dry']];
 for(let i=133;i<139;i++){
   if(i!==133)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===138){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'A0','A1','~D9','D8','GND'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const analog=[],probes=[],servos=[],inputs=[];
           lamps(uno(),[],inputs,analog,[],[],probes,[],[],servos);
           return [analog.length,probes.length,servos.length,inputs.length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[[1,1,1,1],[0,1,1,1],[1,0,1,1],[1,1,0,1],[1,1,1,0],[0,0,0,0]]);
   }
   if(i===134){
     await start(sample.replace('attach(9)','attach(10)'));
     await status('Comprova l’angle');
     assert.equal(await p.locator('#catalog .passed').count(),9);
     await click('stop');
   }
   if(i===136){
     await start(sample.replace(' && !plou',''));
     await sequence([100,-50,-51]);
     await status('Revisa la decisió');
     assert.equal(await p.locator('#catalog .passed').count(),11);
     await click('stop');
   }
   await start(sample);
   await sequence(steps[i-133]);
   await status('superada');
   if(i===138){
     assert.equal(await p.getAttribute('#awning-cloth','height'),'39');
     if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/awning.png'});
     await p.locator('#rain').fill('100');
     await p.waitForFunction(()=>document.querySelector('#awning-cloth').getAttribute('height')==='5');
     assert.ok((await p.textContent('#rain-value')).includes('A1 150'));
   }
   await click('stop');
   assert.equal(await p.isVisible('#awning-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#awning-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[138].code.includes('!premut'));
 assert.ok(saved.passed.includes(131)&&saved.passed.includes(138));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'awning.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:138});
 assert.equal(await p.inputValue('#sketch'),saved.parts[138].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','awning-scene','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
