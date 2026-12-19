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


 const status=value=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),value,{timeout:40000});
 const start=async code=>{
   await p.fill('#sketch',code);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent || document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 try{
 await click('labs-four');

 const old=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 old.parts.length=253;
 old.passed=[0,245,246,247,248,249,250,251];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-four');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/delivery-catalog.png'});
 await click('delivery-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'El robot repartidor');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS IV · PROJECTE 07'));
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
 const first=253;
 const send=async value=>{
   await p.fill('#serial-text',value);await click('serial-send');
 };
 const clear=async()=>{
   await status('Retira la caixa');
   const r=await p.evaluate(()=>frame.rover);
   assert.ok(r.box&&!r.left&&!r.right&&r.cm>=12&&r.cm<=15);
   await click('rover-box');
 };
 const capture=async name=>{if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/'+name+'.png'})};
 for(let i=first;i<first+6;i++){
   if(i!==first)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   assert.equal(await p.isVisible('#house-new'),i>first);
   if(i===first){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'~D3','~D11','~D9','D8','D12','GND','5V','OUT3','VS'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const inputs=[],sonars=[],motors=[];
           lamps(uno(),[],inputs,[],[],sonars,[],[],[],[],motors);
           return [motors.map(m=>m.side).join(','),inputs.filter(p=>p.bit===4).length+sonars.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[['left,right',2,0],['right',2,0],['left',2,0],['left,right',1,0],
       ['left,right',1,0],['left,right',1,0],['',0,0],['',0,0],['left',2,0],['',1,0]]);
   }
   const n=i-first;
   if(n===1){
     await start(sample.replace('negre && !anterior','negre'));
     await status('Revisa el monitor');await click('stop');
   }
   if(n===2){
     await start(sample.replace('cm <= 15','cm == 0'));
     await status('Xoc');await click('stop');
   }
   if(n===4){
     await start(sample.replace('desti == 0 && ',''));
     await status('Envia 9');await send('9');await status('Envia 3');await send('3');
     await status('Envia 2');await send('2');await clear();
     await status('Comprova la lectura');await click('stop');
   }
   await start(sample);
   if(n===2||n>=4)assert.ok(await p.isDisabled('#rover-box'));
   if(n===3){await status('Envia 1, 2 o 3');await send('2')}
   if(n===4){
     await status('Envia 9');await send('9');await status('Envia 3');await send('3');
     await status('Envia 2');await send('2');
   }
   if(n===5){
     await status('Envia 1');await send('1');await status('Envia 3');
     assert.equal(await p.evaluate(()=>frame.rover.crossings),1);
     await send('3');await status('Retira la caixa');
     await capture('delivery');
     await click('rover-expand');await capture('delivery-map');await click('rover-expand');
   }
   if(n===2||n>=4)await clear();
   await status('superada');
   const r=await p.evaluate(()=>frame.rover);
   assert.ok(!r.collision&&r.black&&!r.left&&!r.right);
   assert.equal(r.crossings,[1,3,3,2,3,3][n]);
   console.log(i,'OK',r.crossings);
   await click('stop');
   assert.equal(await p.isVisible('#rover-scene'),false);
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#rover-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[first+5].code.includes('rodes('));
 assert.ok(saved.passed.includes(251)&&saved.passed.includes(first+5));
 await click('from-code');
 await click('labs-three');await click('lift-card');
 await p.locator('#catalog button:visible').first().click();
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III · PRÀCTICA 12'));
 assert.equal(await p.isVisible('#house-new'),false);
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'delivery.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:first+5});
 assert.equal(await p.inputValue('#sketch'),saved.parts[first+5].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>window.frame?.rover),await p.evaluate(()=>['errors','rover-wheels','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
