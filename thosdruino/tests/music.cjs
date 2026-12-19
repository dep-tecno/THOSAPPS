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
 await p.addInitScript(()=>{
   const real=Worker;
   window.Worker=class extends real {
     constructor(url,options) {
       super(url,options);
       if(String(url).includes('simulator')) {
         window.tones=[];
         this.addEventListener('message',({data})=>{
           const hz=data.hz;
           if(tones.at(-1)?.[0]!==hz)tones.push([hz,Math.round(data.cycles/16000)]);
         });
       }
     }
   };
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(node,...args){
     if(node instanceof AudioDestinationNode) {
       window.analyser=this.context.createAnalyser();
       connect.call(this,analyser);
     }
     return connect.call(this,node,...args);
   };
 });
 await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
 const click=id=>p.click('#'+id);
 await click('notebook');await p.fill('#owner','Prova');await click('create button');
 await click('music-card');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../musica.png'});
 await p.locator('#catalog button:visible').first().click();
 assert.equal(await p.locator('#stage').evaluate(el=>el.selectedIndex),5);
 const audio=on=>p.waitForFunction(expected=>{
   const a=new Float32Array(analyser.fftSize);
   analyser.getFloatTimeDomainData(a);
   return expected?a.some(x=>Math.abs(x)>.001):a.every(x=>Math.abs(x)<.00001);
 },on);
 const check=async(i)=>{
   await p.selectOption('#stage',{index:i});
   assert(await p.isHidden('#volume'));
   assert(await p.isHidden('label[for=volume]'));
   assert(await p.isVisible('#pitch'));
   const sample=await p.textContent('#sample');
   if(i===10)await p.fill('#sketch',sample.replace('RE 294','RE 330'));
   else await p.fill('#sketch',sample);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
   if(i===5) {
     await p.waitForFunction(()=>window.analyser&&analyser.context.state==='running'&&document.querySelector('.sounding'));
     await audio(true);
     await click('simulate');
     await p.waitForFunction(()=>document.querySelector('#simulate').textContent==='Simula');
     await audio(false);
     await click('simulate');
     await audio(true);
     if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../so.png'});
   }
   await p.waitForFunction(()=>document.querySelector('#virtual').textContent.includes('superada'));
   console.log(i,await p.evaluate(()=>tones.slice(0,12)));
   await click('stop');await audio(false);
 };
 try {
  for(let i=5;i<=10;i++)await check(i);
  assert.equal(await p.locator('#catalog .passed').count(),6);
  assert.equal(await p.evaluate(async()=>{
    const {checkMusic}=await import('./lab/music.js');
    const check=checkMusic(10);
    return [[294,0],[349,250],[440,500],[392,1000],[0,1500],[294,2000]].some(([f,t])=>check(f,t*16000));
  }),false,'The unchanged example must not pass');
  const code=await p.inputValue('#sketch');
  await click('from-code');
  const download=p.waitForEvent('download');
  await click('save-book');
  const file=await (await download).path();
  await click('exit-book');
  await p.setInputFiles('#book-file',file);
  await p.waitForSelector('#music-card');
  assert.equal(await p.textContent('#total'),totals.partsLabel(6));
  await click('resume');
  assert.equal(await p.locator('#stage').evaluate(el=>el.selectedIndex),10);
  assert.equal(await p.inputValue('#sketch'),code);
  assert(await p.evaluate(async()=>{
    const {lamps,uno}=await import('./lab/circuit.js');
    const connected=()=>{const buzzers=[];lamps(uno(),buzzers);return buzzers.length};
    if(connected()!==1)return false;
    state.components[0].mount.holes.reverse();
    if(connected())return false;
    state.components[0].mount.holes.reverse();
    state.wires.pop();
    return !connected();
  }));
  console.log('Polarity, ground, sound controls and song recovery OK');
  await click('from-code');await click('exit-book');
  const old=JSON.parse(require('node:fs').readFileSync(file,'utf8'));
  old.parts.length=5;old.current=4;old.passed=[0,1,2,3,4];
  await p.setInputFiles('#book-file',{name:'old.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
  await p.waitForSelector('#music-card');
  assert.equal(await p.textContent('#total'),totals.partsLabel(5));
  await click('resume');
  assert.equal(await p.evaluate(()=>state.components.length),2);
  assert.deepEqual(errors,[]);
  console.log('Five-part notebook migration OK');
 } catch(e) {console.log(await p.evaluate(()=>[window.tones?.slice(0,16),document.querySelector('#virtual').textContent,document.querySelector('#errors').textContent.slice(0,150)]));throw e}
 } finally {await browser.close()}
})();
