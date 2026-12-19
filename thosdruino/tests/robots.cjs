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
 await click('labs-four');

 const old=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 old.parts.length=237;
 old.passed=[0,229,230,231,232,233,234,235];
 await p.setInputFiles('#book-file',{name:'anterior.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
 assert.equal(await p.textContent('#total-challenges'),totals.challengesLabel(1));
 await click('labs-four');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/robots-catalog.png'});
 await click('linebot-card');
 assert.equal(await p.locator('#catalog button:visible').count(),8);
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.textContent('#lab-title'),'El robot seguidor de línia');
 assert.ok((await p.textContent('#lesson-index')).includes('LABS IV · PROJECTE 05'));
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
 const sonar=process.argv.includes('--sonar');
 const first=sonar?245:237;
 if(sonar){
   await click('from-code');await click('labs-four');await click('sonarbot-card');
   await p.locator('#catalog button:visible').first().click();
   assert.equal(await p.textContent('#lab-title'),'El robot esquivaobstacles');
   assert.ok((await p.textContent('#lesson-index')).includes('LABS IV · PROJECTE 06'));
 }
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
         return [null,'~D3','~D11','~D9','GND','5V','OUT3','VS'].map(pin=>{
           state.wires=wires.filter(w=>w.from.pin!==pin);
           const inputs=[],sonars=[],motors=[];
           lamps(uno(),[],inputs,[],[],sonars,[],[],[],[],motors);
           return [motors.map(m=>m.side).join(','),inputs.length+sonars.length,
             findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components).length];
         });
       }finally{state.wires=wires}
     });
     assert.deepEqual(circuits,[['left,right',1,0],['right',1,0],['left',1,0],['left,right',0,0],
       ['',0,0],['',0,0],['left',1,0],['',1,0]]);
   }
   if(i===first){
     await start(sonar?sample.replace('cm <= 25','cm <= 1'):sample.replace('delay(1000)','delay(300)'));
     await status(sonar?'Xoc':'Revisa on frena');
     assert.equal(await p.textContent('#total'),totals.partsLabel(7));
     await click('stop');
   }
   if(i===first+4&&!sonar){
     await start(sample.replace('canvi = 55','canvi = 0'));
     await status('Has perdut la vora');await click('stop');
   }
   if(i===first+3&&sonar){
     await start(sample.replace('delay(400)','delay(200)'));
     await status('Revisa el sentit');await click('stop');
   }
   await start(sample);
   await p.waitForFunction(()=>window.frame?.rover&&frame.cycles>1600000);
   if(i===first){
     await capture(sonar?'sonar-start':'line-start');
     await click('simulate');
     await p.waitForFunction(()=>frame.mode==='paused');
     const at=await p.evaluate(()=>frame.cycles);
     await click('rover-expand');assert.equal(await p.textContent('#rover-expand'),'Redueix');
     assert.equal(await p.isVisible('#guide-nav'),false);
     if(!sonar)await capture('robot-expanded');
     await p.keyboard.press('Escape');
     assert.equal(await p.isVisible('#guide-nav'),true);
     assert.equal(await p.textContent('#rover-expand'),'Amplia');
     assert.equal(await p.evaluate(()=>frame.cycles),at);
     await click('simulate');
   }
   await p.waitForFunction(()=>document.querySelector('#virtual').textContent.includes('superada')||frame.rover.collision||frame.rover.lost||frame.cycles>16000000*10,{},{timeout:55000});
   const r=await p.evaluate(()=>frame.rover);
   const visible=await p.evaluate(()=>{
     const ctx=document.querySelector('#rover-map').getContext('2d');
     const {x,y}=frame.rover;
     const pixel=ctx.getImageData(Math.round(x*6),Math.round(y*6),1,1).data;
     return ctx.getTransform().a===6&&pixel[0]<170&&pixel[3]===255;
   });
   assert.ok(visible,'Robot visible after each restart');
   console.log(i,Math.round(r.x),Math.round(r.y),r.heading.toFixed(2),r.crossings);
   assert.match(await p.textContent('#virtual'),/superada/);
   if(i===first+5)await capture(sonar?'sonarbot':'linebot');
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
 assert.ok(saved.passed.includes(235)&&saved.passed.includes(first+5));
 await click('from-code');
 await click('labs-three');await click('lift-card');
 await p.locator('#catalog button:visible').first().click();
 assert.ok((await p.textContent('#lesson-index')).includes('LABS III · PRÀCTICA 12'));
 assert.equal(await p.isVisible('#house-new'),false);
 await click('from-code');
 await p.setInputFiles('#book-file',{name:'robot.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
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
