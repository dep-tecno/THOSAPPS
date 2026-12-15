// Run from the repository root with playwright-core and desktop Chrome.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  page.setDefaultTimeout(15000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  let downloads=0;
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.href==='https://registry.npmjs.org/@silinx/avr-gcc/-/avr-gcc-0.1.0.tgz') {
      downloads++;
      assert.equal(route.request().method(),'GET');
      assert.equal(route.request().postData(),null);
      return route.fulfill({path:process.env.AVR_TGZ || 'silinx-avr-gcc-0.1.0.tgz',
        headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'}});
    }
    if(url.hostname!=='127.0.0.1')return route.abort();
    return route.fulfill({path:'.'+decodeURIComponent(url.pathname)}).catch(()=>route.abort());
  });
  await page.goto('http://127.0.0.1:8742/thosdruino.html');
  const f=page.frames()[1], click=id=>f.click('#'+id);
  const simulate=async()=>{
    await click('simulate');
    await f.waitForFunction(()=>!document.querySelector('#running').hidden || document.querySelector('#errors').textContent);
    assert.equal(await f.textContent('#errors'),'');
  };
  await click('notebook');
  await f.fill('#owner','Prova');
  await click('create button');
  await click('catalog button');
  await click('pieces');
  for(const [id,pin] of [[0,'GND'],[1,'U12_4'],[0,'D2'],[1,'U13_4']]) {
    await f.click('#board-'+id+' .pin-circle[data-pin="'+pin+'"]');
  }
  assert.equal(await f.evaluate(()=>state.wires.length),2);
  await click('btn-verify');
  await click('btn-verify-close');
  await click('programa');
  assert(await f.evaluate(()=>!!navigator.serial&&document.featurePolicy.allowsFeature('serial')));
  await f.evaluate(()=>{
    const RealWorker=Worker;
    window.Worker=class extends RealWorker {
      constructor(url,options) {
        super(url,options);
        if(String(url).includes('simulator')) {
          window.events=[];
          this.addEventListener('message',e=>events.push(e.data));
        }
      }
      postMessage(data) {
        if(data instanceof Uint8Array) window.simulated=data;
        super.postMessage(data);
      }
    };
  });
  for (const delay of [500,1000]) {
    const source=(await f.inputValue('#sketch')).replaceAll('delay(500)','delay('+delay+')');
    await f.fill('#sketch',source);
    await simulate();
    await f.waitForFunction(()=>document.querySelector('#virtual').textContent.includes('superada'));
    const times=await f.evaluate(()=>events.filter(e=>e.mask===4||e.mask===0));
    const i=times.findIndex(e=>e.mask===4);
    const interval=(times[i+1].cycles-times[i].cycles)/16000;
    console.log('D2',delay,interval);
    assert(Math.abs(interval-delay)<25);
    await click('reopen');
  }
  await f.evaluate(()=>{
    Object.defineProperty(navigator.serial,'requestPort',{value:async()=>{
      if(window.mode==='cancel') throw new DOMException('cancel','NotFoundError');
      let offset=0, controller;
      window.bytes=new Uint8Array(32768).fill(255);
      return {
        async open(){if(window.mode==='busy')throw new DOMException('busy','NetworkError')},
        async close(){}, async setSignals(){},
        readable:new ReadableStream({start(c){controller=c}}),
        writable:new WritableStream({write(cmd){
          const op=cmd[0];
          if(window.mode==='disconnect')throw new DOMException('lost','NetworkError');
          if(cmd.at(-1)!==32)throw Error('EOP');
          if(op===0x55)offset=2*(cmd[1]+256*cmd[2]);
          if(op===0x64)bytes.set(cmd.slice(4,-1),offset);
          const data=op===0x75?[30,149,15]:op===0x74?bytes.slice(offset,offset+128):[];
          if(op===0x74&&window.mode==='bad')data[0]^=1;
          controller.enqueue(Uint8Array.of(20));
          controller.enqueue(Uint8Array.of(...data,16));
        }})
      };
    }});
  });
  for(const mode of ['ok','cancel','busy','disconnect','bad']) {
    await f.evaluate(m=>window.mode=m,mode);
    await click('upload');
    await f.waitForFunction(()=>!document.querySelector('#upload').disabled);
    const status=await f.textContent('#usb');
    console.log(mode,status);
    assert.equal(status.includes('Carregat'),mode==='ok');
    if(mode==='ok')assert(await f.evaluate(()=>bytes.every((v,i)=>v===simulated[i])));
  }
  const download=page.waitForEvent('download');
  await click('from-code');
  await click('save-book');
  const file=await (await download).path();
  await click('exit-book');
  await f.setInputFiles('#book-file',file);
  await f.waitForSelector('#catalog .passed');
  await click('resume');
  assert((await f.inputValue('#sketch')).includes('delay(1000)'));
  assert.equal(await f.evaluate(()=>state.wires.length),2);
  assert(await f.isDisabled('#upload'));
  console.log('Notebook restored');
  await simulate();
  await click('reopen');
  await f.fill('#sketch','void setup() {\n  wrong();\n}\nvoid loop(){}');
  assert(await f.isDisabled('#upload'));
  await click('simulate');
  await f.waitForFunction(()=>document.querySelector('#errors').textContent);
  console.log((await f.textContent('#errors')).slice(0,160));
  assert.match(await f.textContent('#errors'),/ino:2/);
  assert(await f.isDisabled('#upload'));
  for(const index of [1,2,3]) {
    await f.selectOption('#stage',{index});
    await click('example');
    await click('programa');
    await simulate();
    await f.waitForFunction(()=>document.querySelector('#virtual').textContent.includes('superada'));
    await click('reopen');
    console.log('Passed part',index+1);
  }
  assert.equal(await f.locator('#catalog .passed').count(),4);
  await click('stop');
  console.log(await f.evaluate(async()=>{
    const {lamps,uno}=await import('./lab/circuit.js');
    const check=(v,msg)=>{if(!v)throw Error(msg)};
    const board=uno(),proto=state.boards[1];
    const lights=()=>lamps(board).map(p=>p.bit);
    state.wires=state.wires.slice(0,2);
    check(lights()[0]===4,'D2');
    state.wires[1].from.pin='~D9';
    check(!(lights()[0]&4)&&lights()[0]===512,'D9');
    state.wires[1].to.pin='L13_4';
    check(!lights().length,'channel isolation');
    state.wires[1].to.pin='U13_4';
    state.wires.shift();
    check(!lights().length,'no ground');
    state.components=[{id:12,type:'led'},{id:13,type:'resistor'}];
    const pin=(id,pin)=>({kind:'comp',id,pin});
    state.wires=[{from:{kind:'board',id:board.id,pin:'D2'},to:pin(13,'1')},
      {from:pin(13,'2'),to:pin(12,'A')},{from:pin(12,'K'),to:{kind:'board',id:board.id,pin:'GND2'}}];
    renderComponents();
    check(lights()[0]===4,'series');
    state.wires[1].to.pin='K';state.wires[2].from.pin='A';
    check(!lights().length,'polarity');
    state.wires[0].to=pin(12,'A');state.wires[2].from.pin='K';state.wires.splice(1,1);
    check(!lights().length,'missing resistor');
    state.boards[0].type='nano';
    check(!uno(),'unsupported board');
    return 'Circuit checks passed';
  }));
  await page.addInitScript(()=>Object.defineProperty(navigator,'serial',{value:undefined}));
  await page.goto('http://127.0.0.1:8742/thosdruino/index.html');
  await page.click('#programa');
  await page.click('#example');
  await page.click('#programa');
  await page.click('#simulate');
  await page.waitForSelector('.lit');
  await page.click('#reopen');
  assert(await page.isDisabled('#upload'));
  assert(await page.isVisible('#hex'));
  assert(await page.evaluate(async()=> (await (await fetch(document.querySelector('#hex').href)).text()).trim().endsWith(':00000001FF')));
  console.log('Direct access without serial and HEX OK');
  assert.equal(downloads,1);
  assert.deepEqual(errors,[]);
 } finally {await browser.close()}
})();
