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


 const book=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
 book.current=49;
 book.passed=[45,46,47,48,49,50,133,134,135,136,137,138,213,214,215,216,217,218];
 await p.setInputFiles('#book-file',{name:'llum.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(book))});
 await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(18));
 await click('book-back');
 const activities=await p.evaluate(async()=>{
   const {sensorAt}=await import('./lab/challenges.js');
   return Array.from(document.querySelector('#stage').options,(_,i)=>i).filter(i=>sensorAt(i)?.ldr);
 });
 assert.deepEqual(activities,[49,50,52,133,134,135,136,137,138,139,140,213,214,215,216,217,218,219,220]);
 for(const index of activities){
   await p.selectOption('#stage',{index});
   assert.match(await p.textContent('#button-pins'),/LDR \(fotoresistència\)/);
   const report=await p.evaluate(async()=>{
     const {lamps,uno}=await import('./lab/circuit.js');
     const part=state.components.find(c=>c.type==='ldr');
     const drawing=document.getElementById('comp-'+part.id);
     const pins=COMPS.ldr.pins;
     const leads=[...drawing.querySelectorAll('path')].some(path=>{
       const style=getComputedStyle(path);
       return !style.stroke.startsWith('url')&&style.stroke!=='none'&&pins.every(pin=>path.isPointInStroke(new DOMPoint(pin.x,pin.y)));
     });
     const wires=state.wires;
     const check=()=>{
       const analog=[];
       lamps(uno(),[],[],analog);
       return analog.some(c=>c.id===part.id);
     };
     const ok=check();
     const broken=[];
     try{
       for(const pin of pins){
         state.wires=wires.filter(w=>!(w.from.kind==='comp'&&w.from.id===part.id&&w.from.pin===pin.id));
         broken.push(check());
       }
       for(const pin of ['5V','A0','GND']){
         state.wires=wires.filter(w=>w.from.pin!==pin);
         broken.push(check());
       }
     }finally{state.wires=wires}
     return {leads,ok,broken,resistor:state.components.some(c=>c.type==='resistor'&&c.value==='10kΩ')};
   });
   assert.deepEqual(report,{leads:true,ok:true,broken:[false,false,false,false,false],resistor:true});
   console.log(index,'LDR OK');
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})();
