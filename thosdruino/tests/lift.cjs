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
 old.parts.length=197;
 old.passed=[0,189,190,191,192,193,194,195];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('lift-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'El pont llevadís');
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
 const adjust=async cm=>{
   if(cm===null){
     await status('Treu l’eco');await click('remove-object');
   }else if(await p.isDisabled('#cm')){
     await status('Recupera l’eco');await click('remove-object');
     assert.equal(await p.inputValue('#cm'),String(cm));
   }else{
     await status('a '+cm+' cm.');
     await p.fill('#cm',String(cm));await p.press('#cm','Enter');
   }
 };
 const hold=async (prompt='Mantén premut D12.')=>{
   await status(prompt);await p.locator('#press-controls > button').hover();
   await p.mouse.down();
 };
 const confirm=async()=>{
   await hold('Confirma amb D12');await status('Deixa anar D12');
   await waitMs(120);await p.mouse.up();
 };
 const passage=async(first=true)=>{
   await adjust(first?30:20);await confirm();
   if(first){
     await adjust(40);await adjust(null);await adjust(40);
     if(process.env.GUIDE_SCREEN&&await p.isVisible('#sound')){
       await status('a 50 cm.');
       await p.screenshot({path:'../.proves-uno/lift.png'});
     }
   }
   await adjust(50);
 };
 for(let i=197;i<=202;i++){
   if(i!==197)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===202){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'D8','~D9','~D10','D12','~D3','~D5','GND'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const servos=[],inputs=[],buzzers=[],sonars=[];
           const paths=lamps(uno(),buzzers,inputs,[],[],sonars,[],[],[],servos);
           return [sonars.length,servos[0]?.signal||'',inputs.some(p=>p.up&&p.bit===4),buzzers.length,paths.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[[1,'D10',true,1,3,0],[0,'D10',true,1,3,0],[0,'D10',true,1,3,0],[1,'',true,1,3,0],[1,'D10',false,1,3,0],[1,'D10',true,0,3,0],[1,'D10',true,1,2,0],[0,'',false,0,0,0]]);
   }
   if(i===197){
     await start(sample.replace('cm <= 30','cm < 30'));
     await adjust(30);await status('Revisa el semàfor');await click('stop');
   }
   if(i===200){
     await start(sample);
     await adjust(30);await confirm();
     await click('remove-object');
     await p.waitForFunction(()=>frame.reading?.cm===null&&frame.hz===0);
     await waitMs(1100);
     assert.ok(await p.evaluate(()=>frame.servo.angle<48&&(frame.mask&52)===4));
     await click('remove-object');
     await status('Confirma amb D12');
     assert.ok(await p.evaluate(()=>frame.servo.angle<48));
     await click('stop');
     await start(sample.replace('iniciAvis >= 1000','iniciAvis >= 300'));
     await adjust(30);await confirm();
     // The first sample after 300 ms can catch either the silence or the new servo command.
     await p.waitForFunction(()=>/Espera que acabi l’avís abans de pujar|Mantén els 440 Hz durant un segon/.test(document.querySelector('#virtual').textContent));
     await click('stop');
   }
   if(i===201){
     await start(sample.replace('iniciMarge >= 2000','iniciMarge >= 500'));
     await passage();await status('Espera dos segons seguits');
     assert.equal(await p.locator('#catalog .passed').count(),12);
     await click('stop');
   }
   await start(sample);
   if(i===197){
     for(const v of [30,31,null])await adjust(v);
     await status('Recupera l’eco');await click('remove-object');await adjust(20);
   }else if(i===198){
     await hold();await status('Deixa anar D12');await p.mouse.up();
     await adjust(30);await hold();await status('Deixa anar D12');await p.mouse.up();await adjust(null);
   }else{
     if(i===199){
       await status('a 30 cm.');
       await p.locator('#press-controls > button').focus();
       await p.keyboard.down('Space');
       await waitMs(240);
       await p.evaluate(()=>{const el=document.querySelector('#distance');el.value='30';el.dispatchEvent(new Event('input'))});
       await waitMs(260);
       await p.keyboard.up('Space');
       await status('Confirma amb D12');
       assert.ok(await p.evaluate(()=>frame.servo.angle<48));
       await confirm();await adjust(40);await adjust(null);await adjust(40);await adjust(50);
     }else await passage();
     if(i===201){
       await status('Compta dos segons');
       await waitMs(750);await p.fill('#cm','40');await p.press('#cm','Enter');
       await status('a 50 cm.');await waitMs(1450);
       assert.ok(await p.evaluate(()=>frame.servo.angle>130));
       await adjust(50);
     }
     if(i===202)await passage(false);
   }
   await status('superada');
   await click('stop');
   assert.equal(await p.isVisible('#lift-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#lift-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[202].code.includes('passos++'));
 assert.ok(saved.passed.includes(195)&&saved.passed.includes(202));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'lift.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:202});
 assert.equal(await p.inputValue('#sketch'),saved.parts[202].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','lift-state','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
