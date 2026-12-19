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


 const status=value=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),value,{timeout:20000});
 const start=async code=>{
   await p.fill('#sketch',code);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent || document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 try{
 await click('labs-three');

 const old=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 old.parts.length=173;
 old.passed=[0,165,166,167,168,169,170,171];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('irrigation-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'El reg automàtic');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 const soil=async v=>{
   await status('sòl al '+v+' %');
   await p.fill('#soil',String(v));
 };
 const rain=v=>p.fill('#rain',String(v));
 const moisture=()=>p.textContent('#irrigation-percent');
 const flowing=()=>p.getAttribute('#irrigation-stream','opacity');
 const rising=()=>p.waitForFunction(()=>parseInt(document.querySelector('#irrigation-percent').textContent)>32);
 for(let i=173;i<=178;i++){
   if(i!==173)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===178){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'~D9','A0','A1','GND'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const servos=[],probes=[];
           lamps(uno(),[],[],[],[],[],probes,[],[],servos);
           return [servos[0]?.signal||'',probes.map(p=>p.type).sort().join(','),
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[['D9','rain,yl-69',0],['','rain,yl-69',0],['D9','rain',0],['D9','yl-69',0],['','',0]]);
   }
   if(i===174){
     await start(sample.replace('humitat < objectiu','humitat <= objectiu'));
     await soil(59);await soil(60);
     await status('Revisa l’angle');
     assert.equal(await p.locator('#catalog .passed').count(),9);
     await click('stop');
   }
   if(i===177){
     await start(sample.replace('valvula.write(angle);','valvula.write(45);'));
     await status('Amb terra seca, obre');
     assert.equal(await moisture(),'20 %');
     assert.equal(await flowing(),'0');
     assert.equal(await p.locator('#catalog .passed').count(),12);
     await click('stop');
   }
   await start(sample);
   if(i<177){
     for(const v of [[40,60,80],[59,60,100,30],[30,50,60,100],[45,60,45,31,30]][i-173])await soil(v);
   }else{
     if(i===178){
       await status('pluja al 0 %');
       assert.equal(await moisture(),'20 %');
       await rain(0);
     }
     await rising();
     assert.equal(await p.isVisible('#soil'),false);
     assert.equal(await flowing(),'1');
     if(i===177){
       await click('simulate');
       await p.waitForFunction(()=>document.querySelector('#trace-status').textContent.includes('En pausa'));
       const fixed=await moisture();
       await p.waitForTimeout(360);
       assert.equal(await moisture(),fixed);
       await click('simulate');
     }else{
       await rain(100);
       await p.waitForFunction(()=>document.querySelector('#irrigation-stream').getAttribute('opacity')==='0');
       assert.ok(parseInt(await moisture())>32);
       await rain(0);
       await p.waitForFunction(()=>document.querySelector('#irrigation-stream').getAttribute('opacity')==='1');
       if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/irrigation.png'});
       await status('pluja al 100 %');
       await rain(100);
     }
     await status('Prem «Asseca');
     assert.equal(await flowing(),'0');
     assert.ok(parseInt(await moisture())>=60);
     await click('dry-soil');
   }
   await status('superada');
   if(i===178)assert.equal(await moisture(),'20 %');
   await click('stop');
   assert.equal(await p.isVisible('#irrigation-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#irrigation-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[178].code.includes('calRegar && !plou'));
 assert.ok(saved.passed.includes(171)&&saved.passed.includes(178));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'irrigation.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:178});
 assert.equal(await p.inputValue('#sketch'),saved.parts[178].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','irrigation-scene','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
