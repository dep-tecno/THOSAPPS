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
 old.parts.length=181;
 old.passed=[0,173,174,175,176,177,178,179];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-three');
 await click('sorter-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'El classificador de peces');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III'));
 const piece=async color=>p.click('[data-ir="1-'+color+'"]');
 const press=async(color,wait='Deixa anar D8')=>{
   await piece(color);
   await status('Prem D8 amb la peça '+(color?'negra':'blanca'));
   await p.locator('#press-controls > button').hover();
   await p.mouse.down();
   await status(wait);
   await p.mouse.up();
 };
 for(let i=181;i<=186;i++){
   if(i!==181)await p.selectOption('#stage',{index:i});
   const sample=await p.textContent('#sample');
   assert.ok(sample.trim().split('\n').every(line=>line.includes('//')));
   if(i===186){
     const circuits=await p.evaluate(async()=>{
       const {lamps,uno}=await import('./lab/circuit.js');
       const wires=state.wires;
       try{
         return [null,'~D10','D8','~D9','GND'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const servos=[],inputs=[];
           lamps(uno(),[],inputs,[],[],[],[],[],[],servos);
           return [servos[0]?.signal||'',inputs.some(p=>p.up&&p.bit===0),inputs.some(p=>p.ir&&p.bit===1),
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[['D10',true,true,0],['',true,true,0],['D10',false,true,0],['D10',true,false,0],['',false,false,0]]);
     await start(sample.replace('>= limit','> limit'));
     for(const c of [0,1,0,1])await press(c);
     await press(0,'Esperem PLE');
     assert.equal(await p.locator('#catalog .passed').count(),13);
     await click('stop');
   }
   if(i===184){
     await start(sample.replace('anterior = premut;', 'anterior = premut;\n  if (!premut) desviador.write(90);'));
     await press(0);
     await status('Mantén la posició fins');
     await click('stop');
   }
   if(i===185){
     await start(sample.replace('premut && !anterior','premut'));
     await press(0,'una sola línia');
     assert.equal(await p.locator('#catalog .passed').count(),12);
     await click('stop');
   }
   await start(sample);
   if(i<=182){
     await status('Tria la peça negra');
     await piece(1);
     await status('Tria la peça blanca');
     if(i===182)assert.equal(await p.textContent('#sorter-state'),'Dreta');
     await piece(0);
   }else if(i===183){
     for(const c of [0,1]){
       await piece(c);
       await status('Mantén premut D8 amb la peça '+(c?'negra':'blanca'));
       await p.locator('#press-controls > button').hover();
       await p.mouse.down();await status('Deixa anar D8');await p.mouse.up();
       if(!c)await status('Tria la peça negra');
     }
   }else{
     for(const c of [[0,1],[0,1,0],[0,1,0,1,0]][i-184]){
       await press(c);
       if(i===186&&c===1&&process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/sorter.png'});
     }
   }
   await status('superada');
   if(i===183||i===186)assert.equal(await p.textContent('#sorter-state'),'Centre');
   await click('stop');
   assert.equal(await p.isVisible('#sorter-scene'),false);
   console.log(i,'OK');
 }
 await click('next-part');
 assert.equal(await p.inputValue('#sketch'),'');
 assert.equal(await p.textContent('#sample'),'');
 assert.equal(await p.textContent('#total'),totals.partsLabel(13));
 assert.equal(await p.isVisible('#sorter-scene'),false);
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 assert.equal(saved.parts.length,totals.activities);
 assert.ok(saved.parts[186].code.includes('blanques + negres'));
 assert.ok(saved.passed.includes(179)&&saved.passed.includes(186));
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'sorter.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await click('book-back');
 await p.selectOption('#stage',{index:186});
 assert.equal(await p.inputValue('#sketch'),saved.parts[186].code);
 assert.deepEqual(errors,[]);
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','sorter-scene','serial-status','serial-log','virtual'].map(id=>document.getElementById(id)?.textContent.slice(0,160))));
 throw e;
 }
 }finally{await browser.close()}
})();
