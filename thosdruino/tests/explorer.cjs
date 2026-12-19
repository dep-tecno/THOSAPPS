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
 old.parts.length=277;
 old.passed=[0,269,270,271,272,273,274,275];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-four');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/explorer-catalog.png'});
 await click('explorer-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'El robot explorador');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS IV · PROJECTE 10'));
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
 const first=277;
 const send=async value=>{await p.fill('#serial-text',value);await click('serial-send')};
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
         return [null,'~D3','~D11','~D9','D8','GND','5V','OUT3','VS'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const inputs=[],sonars=[],motors=[];
           lamps(uno(),[],inputs,[],[],sonars,[],[],[],[],motors);
           return [motors.map(m=>m.side).join(','),sonars.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[['left,right',1,0],['right',1,0],['left',1,0],['left,right',0,0],
       ['left,right',0,0],['',0,0],['',0,0],['left',1,0],['',1,0]]);
   }
   const n=i-first;
   if(n===2){
     await start(sample.replace('Serial.println(dreta)','Serial.println(esquerra)'));
     await status('Mostra esquerra');await click('stop');
   }
   if(n===4){
     await start(sample.replace('esquerra > dreta','true'));
     await status('costat tancat');await click('stop');
   }
   await start(sample);
   if(n===5){
     await status('Envia M');
     assert.equal(await p.evaluate(()=>frame.rover.x),19);
     await send('M');
     await p.waitForFunction(()=>frame?.rover?.y<18&&frame.rover.x>81,null,{timeout:45000});
     await capture('explorer');
     await click('rover-expand');await capture('explorer-map');await click('rover-expand');
     await status('Canvia la pista');
     const before=await p.evaluate(()=>[frame.rover.y,frame.cycles]);
     assert.ok(before[0]<18);
     await click('rover-course');
     await status('Envia M');
     assert.ok(await p.evaluate(t=>frame.cycles>t&&frame.rover.course===1&&frame.rover.x===19,before[1]));
     await send('M');
   }
   await status('superada');
   const r=await p.evaluate(()=>frame.rover);
   assert.ok(!r.collision&&!r.left&&!r.right);
   const [x,y]=n<4?[51,38]:[131,61];
   assert.ok(Math.hypot(r.x-x,r.y-y)<3.5);
   console.log(i,'OK',Math.round(r.x),Math.round(r.y));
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
 assert.ok(saved.passed.includes(275)&&saved.passed.includes(first+5));
 await click('from-code');
 await click('labs-three');await click('lift-card');
 await p.locator('#catalog button:visible').first().click();
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III · PRÀCTICA 12'));
 assert.equal(await p.isVisible('#house-new'),false);
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'explorer.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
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
