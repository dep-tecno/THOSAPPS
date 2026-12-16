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

 const source=require('node:fs').readFileSync(__dirname+'/../README.md','utf8').split('### Prova sense components externs')[1].split('```cpp')[1].split('```')[0].trim();
 await p.evaluate(()=>{
   addBoard('uno');
   const Real=Worker;
   window.Worker=class extends Real{
     constructor(url,options){
       super(url,options);
       if(String(url).includes('simulator')){
         window.edges=[];
         this.addEventListener('message',({data})=>{
           const high=!!(data.mask&8192);
           if(high!==(edges.at(-1)?.high??false))edges.push({high,ms:data.cycles/16000});
         });
       }
     }
   };
 });
 await click('programa');
 const led=p.locator('#boards [data-uno-led] circle');
 const color=()=>led.evaluate(el=>getComputedStyle(el).fill);
 const dark=await color();
 const run=async sketch=>{
   await p.fill('#sketch',sketch);
   await click('simulate');
   await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
   assert.equal(await p.textContent('#errors'),'');
 };
 await run(source);
 await p.waitForFunction(()=>edges.length>=5);
 const timings=await p.evaluate(()=>edges.slice(1,5).map((e,i)=>Math.round(e.ms-edges[i].ms)));
 console.log('D13 intervals (ms)',timings);
 [200,200,200,1500].forEach((ms,i)=>assert(Math.abs(timings[i]-ms)<30));
 assert.notEqual(await color(),dark);
 assert.match(await p.textContent('#virtual'),/LED integrat L/);
 assert.equal(await p.textContent('#virtual-note'),'');
 await click('stop');
 assert.equal(await color(),dark);
 await run(`void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  digitalWrite(LED_BUILTIN, HIGH);
}

void loop() {
}`);
 await p.waitForSelector('#boards.d13-high');
 await p.evaluate(()=>renderBoards());
 assert.notEqual(await color(),dark);
 if(process.env.GUIDE_SCREEN){
   for(let i=0;i<2;i++)await click('btn-zoom-in');
   await p.screenshot({path:'../led-integrat.png'});
 }
 await p.fill('#sketch','');
 assert.equal(await color(),dark);
 for(const sketch of [
   'void setup(){pinMode(12,OUTPUT);digitalWrite(12,HIGH);}\nvoid loop(){}',
   'void setup(){pinMode(13,INPUT_PULLUP);}\nvoid loop(){}'
 ]){
   await run(sketch);
   await p.waitForTimeout(200);
   assert.equal(await color(),dark);
   assert.equal(await p.evaluate(()=>edges.length),0);
 }
 assert.deepEqual(errors,[]);
 console.log('LED_BUILTIN, repaint, stop, edit, D12 and input mode OK');
 }finally{await browser.close()}
})();
