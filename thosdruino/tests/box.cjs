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


 const status=value=>p.waitForFunction(t=>document.querySelector('#virtual').textContent.includes(t),value,{timeout:9500});
 const start=async code=>{
   await p.fill('#sketch',code);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent || document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 try{
 await click('labs-three');

 const old=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 old.parts.length=165;
 old.passed=[0,157,158,159,160,161,162,163];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('box-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'La caixa amb combinació');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 const wheel=value=>p.fill('#analog-control',String(value));
 const press=async(digit,hold=140)=>{
   await wheel(12+digit*25);
   await status('Prem D8 per confirmar la xifra '+digit);
   await p.locator('#press-controls button').hover();
   await p.mouse.down();
   await p.waitForFunction(()=>/Deixa anar D8|Prem Reinicia/.test(document.querySelector('#virtual').textContent));
   await p.waitForTimeout(hold);
   await p.mouse.up();
 };
 const sequence=async values=>{
   for(const digit of values)await press(digit);
 };
 for(let i=165;i<=170;i++){
   if(i!==165)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===170){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'~D9','D8','A0','GND','~D3'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const servos=[],inputs=[],analog=[];
           const paths=lamps(uno(),[],inputs,analog,[],[],[],[],[],servos);
           return [servos[0]?.signal||'',inputs.some(p=>p.up&&p.bit===0),analog[0]?.type||'',paths.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[['D9',true,'pot',3,0],['',true,'pot',3,0],['D9',false,'pot',3,0],['D9',true,'',3,0],['',false,'',0,0],['D9',true,'pot',2,0]]);
     await start(sample.replace('pas == 1 || pas == 2','pas == 2'));
     await press(1);
     await status('Revisa el color');
     assert.equal(await p.locator('#catalog .passed').count(),13);
     await click('stop');
   }
   if(i===165){
     // A sketch variable named start must not become the ELF entry address.
     const identical=await p.evaluate(async()=>{
       function compile(name){
         const source='unsigned long '+name+';\nvoid setup(){'+name+'=millis();}\nvoid loop(){digitalWrite(13,millis()-'+name+'>1000);}';
         return new Promise((resolve,reject)=>{
           const worker=new Worker('./lab/compiler.js',{type:'module'});
           worker.onmessage=({data})=>{
             worker.terminate();
             if(data.error)reject(Error(data.error));else resolve(data.hex);
           };
           worker.onerror=e=>{worker.terminate();reject(Error(e.message))};
           worker.postMessage({source,trace:true});
         });
       }
       const hex=await compile('start');
       const {decodeHex}=await import('./lab/uno.js');
       return decodeHex(hex).size>0&&hex===await compile('inici');
     });
     assert.ok(identical);
   }
   if(i===168){
     await start(sample.replace('else pas = 0;', 'else pas = 2;'));
     await sequence([1,0]);
     await status('Revisa el canvi');
     assert.equal(await p.locator('#catalog .passed').count(),11);
     await click('stop');
   }
   await start(sample);
   if(i===165){
     await status('Tria la xifra 1');
     for(const v of [24,25,49,50,74,75,100]){
       await wheel(v);
       const digit=String(Math.min(3,Math.floor(v/25)));
       await p.waitForFunction(d=>document.querySelector('#box-output').textContent===d,digit);
       assert.equal(await p.textContent('#box-digit'),digit);
       if(v===25||v===50)await status('Tria la xifra '+(Number(digit)+1));
     }
   }else if(i===166||i===167){
     await press(1,450);
     await press(i===166?3:2);
     if(i===167)await status('Tria la xifra 0');
     await press(0);
   }else{
     await press(1);
     if(i!==168)await press(3);
     await status('Prova d’error');
     await press(0);
     await sequence(i===168?[1,3]:[1,3,2]);
     await status('Tanca ·');
     assert.equal(await p.textContent('#box-state'),'Oberta');
     assert.equal(await p.getAttribute('#box-bolt','transform'),'translate(-34 0)');
     if(i===170){
       assert.equal(await p.getAttribute('#box-lights circle:last-child','opacity'),'1');
       if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/box.png'});
     }
     await press(0);
   }
   await status('superada');
   if(i>=167)assert.equal(await p.textContent('#box-state'),'Tancada');
   await click('stop');
   assert.equal(await p.isVisible('#box-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#box-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[170].code.includes('clau[pas]'));
 assert.ok(saved.passed.includes(163)&&saved.passed.includes(170));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'box.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:170});
 assert.equal(await p.inputValue('#sketch'),saved.parts[170].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','box-scene','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
