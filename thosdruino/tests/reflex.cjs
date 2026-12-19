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
 old.parts.length=189;
 old.passed=[0,181,182,183,184,185,186,187];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('reflex-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'El mesurador de reflexos');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 await p.evaluate(()=>{
   window.Worker=class extends Worker{
     constructor(url,options){
       super(url,options);
       if(String(url).includes('simulator.js')){
         window.frame=null;
         this.addEventListener('message',e=>window.frame=e.data);
       }
     }
   };
 });
 const waitMs=async ms=>{
   const target=await p.evaluate(delta=>window.frame.cycles+delta*16000,ms);
   await p.waitForFunction(t=>window.frame.cycles>=t,target);
 };
 const tap=async(ms=60)=>{
   await p.locator('#press-controls > button').hover();
   await p.mouse.down();await waitMs(ms);await p.mouse.up();
 };
 const begin=async()=>{
   await status('Prem i deixa anar D8.');
   await tap();
   await p.waitForFunction(()=>document.querySelector('#reflex-red.lit')!==null);
 };
 const respond=async ms=>{
   await begin();
   await p.waitForFunction(()=>document.querySelector('#reflex-green.lit')!==null);
   await waitMs(ms);
   await tap();
 };
 const early=async()=>{
   await begin();
   await tap();
   await p.waitForFunction(()=>document.querySelector('#reflex-yellow.lit')!==null);
   await status('Prem i deixa anar D8.');
   assert.equal(await p.textContent('#reflex-time'),'FALS');
 };
 for(let i=189;i<=194;i++){
   if(i!==189)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===194){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'~D9','D8','~D3','GND'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const servos=[],inputs=[];
           const paths=lamps(uno(),[],inputs,[],[],[],[],[],[],servos);
           return [servos[0]?.signal||'',inputs.some(p=>p.up&&p.bit===0),paths.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[['D9',true,3,0],['',true,3,0],['D9',false,3,0],['D9',true,2,0],['',false,0,0]]);
   }
   if(i===190){
     await start(sample.replace('delay(1500)','delay(500)'));
     await begin();await status('Revisa la durada');await click('stop');
   }
   if(i===191){
     await start(sample.replace('millis() - sortida','15'));
     await respond(230);await status('Mesura des del verd');await click('stop');
   }
   if(i===193){
     await start(sample.replace('agulla.write(angle)','agulla.write(30)'));
     await respond(380);await status('Revisa el marcador');
     assert.equal(await p.locator('#catalog .passed').count(),12);
     await click('stop');
   }
   await start(sample);
   if(i===189){
     await status('pulsació curta');await tap(150);
     await status('Mantén premut D8');await tap(650);
   }else if(i===190)await begin();
   else if(i===191){
     await begin();await p.waitForFunction(()=>document.querySelector('#reflex-green.lit')!==null);
     await click('simulate');await p.waitForFunction(()=>window.frame.mode==='paused');
     const cycles=await p.evaluate(()=>window.frame.cycles);
     await p.waitForTimeout(420);
     assert.equal(await p.evaluate(()=>window.frame.cycles),cycles);
     await click('simulate');await p.waitForFunction(()=>window.frame.mode==='run');
     await tap();
   }else if(i===192){
     await early();await respond(200);
   }else{
     await respond(180);
     await respond(i===193?1150:650);
   }
   await status('superada');
   if(i===193)assert.ok(await p.evaluate(()=>frame.servo.angle>=148));
   if(i===194){
     assert.match(await p.textContent('#reflex-caption'),/Rècord/);
     assert.ok(await p.evaluate(()=>frame.servo.angle<100));
     if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/reflex.png'});
   }
   await click('stop');
   assert.equal(await p.isVisible('#reflex-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#reflex-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[194].code.includes('temps < millor'));
 assert.ok(saved.passed.includes(187)&&saved.passed.includes(194));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'reflex.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:194});
 assert.equal(await p.inputValue('#sketch'),saved.parts[194].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','reflex-time','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
