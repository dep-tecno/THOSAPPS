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
   let controller;
   window.sent=[];
   if(sessionStorage.getItem('noSerial')){
     Object.defineProperty(navigator,'serial',{value:undefined});
     return;
   }
   Object.defineProperty(navigator,'serial',{value:{
     async requestPort(){
       if(window.cancelPort)throw new DOMException('Cancel','NotFoundError');
       return {
         async open({baudRate}){
           if(window.occupied)throw new DOMException('Busy','InvalidStateError');
           window.speed=baudRate;
           window.portOpen=true;
           this.readable=new ReadableStream({start(c){controller=c}});
           this.writable=new WritableStream({write(bytes){sent.push(new TextDecoder().decode(bytes))}});
         },
         async close(){window.portOpen=false}
       };
     }
   }});
   window.disconnect=()=>controller.error(new Error('Disconnected'));
   window.usbData=text=>controller.enqueue(new TextEncoder().encode(text));
 });
 await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
 const click=id=>p.click('#'+id);
 const visible=id=>p.isVisible('#'+id);
 const select=(name,value)=>p.selectOption('#serial-'+name,value);
 const log=text=>p.waitForFunction(t=>document.getElementById('serial-log').textContent.includes(t),text);
 const height=async id=>(await p.locator('#'+id).boundingBox()).height;
 const code=`void setup(){
   pinMode(2,OUTPUT);
   Serial.begin(9600);
   Serial.print("Hola ");
   Serial.println("classe!");
 }
 void loop(){
   if(Serial.available()){
     int c = Serial.read();
     Serial.write(c);
     if(c=='1') digitalWrite(2,HIGH);
   }
 }`;
 try{
 await p.evaluate(async()=>{const {prepare}=await import('./lab/circuit.js');prepare('R',true)});
 await click('programa');
 assert(!await visible('monitor'));
 await p.fill('#sketch',code);
 await click('simulate');
 await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
 assert.equal(await p.textContent('#errors'),'');
 await p.waitForFunction(()=>document.querySelector('#serial-status').textContent.includes('actiu'));
 // Compare the same running sketch with its LED pin label already visible.
 await p.waitForSelector('#free-controls small');
 const editor=await height('sketch');
 await click('monitor-free');
 await log('Hola classe!');
 assert.equal(await height('sketch'),editor);
 const start=await height('monitor');
 const grip=p.locator('#monitor-grip');
 const r=await grip.boundingBox();
 await p.mouse.move(r.x+30,r.y+4);await p.mouse.down();
 await p.mouse.move(r.x+30,r.y-46,{steps:5});await p.mouse.up();
 assert.equal(await height('monitor'),start+50);
 await click('serial-close');await click('monitor-free');
 assert.equal(await height('monitor'),start+50);
 await grip.dblclick();
 assert.equal(await height('monitor'),start);
 await select('baud','115200');
 assert(await p.isDisabled('#serial-send'));
 await select('baud','9600');
 await p.fill('#serial-text','1 àèíòú');
 await click('serial-send');
 await log('1 àèíòú');
 await p.waitForSelector('.lit');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../monitor-lliure.png'});
 await click('simulate');
 await p.waitForFunction(()=>document.querySelector('#serial-send').disabled);
 await click('simulate');
 await click('serial-clear');
 assert.equal(await p.textContent('#serial-log'),'');
 console.log('USART echo, UTF-8, LED, pause, baud and sizing OK');
 await select('source','usb');
 await select('baud','115200');
 await click('serial-connect');
 await p.waitForFunction(()=>window.portOpen);
 assert(await p.isDisabled('#upload'));
 assert.equal(await p.evaluate(()=>speed),115200);
 await p.evaluate(()=>usbData('Des de la placa'));
 await log('Des de la placa');
 await select('end','both');
 await p.fill('#serial-text','ordre');
 await p.press('#serial-text','Enter');
 assert.deepEqual(await p.evaluate(()=>sent),['ordre\r\n']);
 await click('serial-close');
 await p.waitForFunction(()=>!window.portOpen);
 assert(!await p.isDisabled('#upload'));
 await click('monitor-free');await click('serial-connect');
 await p.evaluate(()=>disconnect());
 await p.waitForFunction(()=>document.querySelector('#serial-status').textContent.includes('perdut'));
 await p.evaluate(()=>window.cancelPort=true);await click('serial-connect');
 await p.waitForFunction(()=>document.querySelector('#serial-status').textContent.includes('cancel'));
 await p.evaluate(()=>{window.cancelPort=false;window.occupied=true});await click('serial-connect');
 await p.waitForFunction(()=>document.querySelector('#serial-status').textContent.includes('ocupat'));
 assert(!await p.isDisabled('#upload'));
 console.log('USB mock reads, writes, port locking and errors OK');
 await click('notebook');await p.fill('#owner','Prova');await click('create button');
 await click('traffic-card');await click('catalog button');
 assert(!await visible('monitor'));
 const guided=await height('sketch');
 await click('monitor-guide');
 assert.equal(await p.inputValue('#serial-baud'),'9600');
 assert.equal(await height('sketch'),guided);
 await p.fill('#sketch',code);await click('simulate');
 await log('Hola classe!');
 if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../monitor-quadern.png'});
 await click('guide-plus');await click('guide-fit');
 await click('monitor-guide');
 assert(!await visible('monitor'));
 await p.setViewportSize({width:1024,height:600});
 const compact=await height('sketch');
 await click('monitor-guide');
 assert.equal(await height('sketch'),compact);
 assert(await height('serial-log')>=54);
 await p.evaluate(()=>sessionStorage.setItem('noSerial','yes'));
 await p.reload();
 await click('monitor-guide');
 await select('source','usb');
 assert(await p.isDisabled('#serial-connect'));
 await select('source','sim');
 await click('simulate');
 await log('Hola classe!');
 console.log('Compact screen and simulation without Web Serial OK');
 assert.deepEqual(errors,[]);
 console.log('Guided monitor OK');
 }catch(e){
 console.log(errors,await p.evaluate(()=>['errors','serial-status','serial-log','trace-status'].map(id=>document.getElementById(id)?.textContent.slice(0,200))));
 throw e;
 }
 }finally{await browser.close()}
})();
