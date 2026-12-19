const totals=require('./notebook-counts.cjs');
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
  let downloads=0, legacy=false;
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.href==='https://registry.npmjs.org/@silinx/avr-gcc/-/avr-gcc-0.1.0.tgz') {
      downloads++;
      assert.equal(route.request().method(),'GET');
      assert.equal(route.request().postData(),null);
      return route.fulfill({path:process.env.AVR_TGZ || 'silinx-avr-gcc-0.1.0.tgz',
        headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'}});
    }
    if(legacy && url.pathname.endsWith('/gcc/src/index.js')) {
      // Model the pre-tracing driver contract without depending on Git history.
      const source=require('node:fs').readFileSync('.'+url.pathname,'utf8');
      return route.fulfill({contentType:'text/javascript',body:source.replace('elf: trace ?', 'elf: false ?')});
    }
    if(url.hostname!=='127.0.0.1')return route.abort();
    return route.fulfill({path:'.'+decodeURIComponent(url.pathname)}).catch(()=>route.abort());
  });
  await page.goto('http://127.0.0.1:8742/thosdruino.html');
  const f=page.frames()[1], click=id=>f.click('#'+id);
  const simulate=async()=>{
    await click('simulate');
    await f.waitForFunction(()=>document.querySelector('#components').classList.contains('simulating') || document.querySelector('#errors').textContent);
    assert.equal(await f.textContent('#errors'),'');
  };
  await click('notebook');
  await f.fill('#owner','Prova');
  await click('create button');
  await f.waitForSelector('#traffic-card');
  if(process.env.GUIDE_SCREEN)await page.screenshot({path:'../labs1.png'});
  await click('labs-two');
  assert.equal(await f.locator('#cards button:disabled').count(),1);
  if(process.env.GUIDE_SCREEN)await page.screenshot({path:'../labs2.png'});
  await click('labs-one');
  await click('traffic-card');
  await click('catalog button');
  assert.match(await f.inputValue('#sketch'),/^\s*void setup\(\) \{\s*\}\s*void loop\(\) \{\s*\}\s*$/);
  assert.equal(await f.evaluate(()=>state.wires.length),4);
  assert(await f.isHidden('#palette'));
  assert(await f.isHidden('#code-divider'));
  const circuit=await f.evaluate(()=>stateSnap());
  const view=()=>f.evaluate(()=>({...state.view}));
  const base=await view();
  await click('guide-plus');
  assert((await view()).s>base.s);
  const surface=await f.locator('#pan-surface').boundingBox();
  const x=surface.x+100,y=surface.y+120;
  const before=await view();
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+55,y+20,{steps:5});
  await page.mouse.up();
  assert(Math.abs((await view()).x-before.x-55)<1);
  await page.mouse.wheel(0,-100);
  await f.waitForFunction(s=>state.view.s>s,before.s);
  await click('guide-fit');
  assert.deepEqual(await view(),base);
  await page.setViewportSize({width:800,height:640});
  await click('guide-expand');
  await f.waitForFunction(()=>document.querySelector('#canvas').clientWidth===innerWidth);
  await click('guide-plus');
  await click('guide-expand');
  await page.setViewportSize({width:1366,height:768});
  await click('guide-fit');
  assert.equal(await f.evaluate(()=>stateSnap()),circuit);
  console.log('Zoom, pan, fit and expanded view OK');
  assert.equal(await f.locator('#slow').count(),0);
  await page.setViewportSize({width:1024,height:600});
  const height=async()=> (await f.locator('#sketch').boundingBox()).height;
  assert(await height()>440);
  assert((await f.locator('#actions').boundingBox()).height<=34);
  await click('code-info');
  assert(await f.isVisible('#code-details'));
  await page.keyboard.press('Escape');
  await click('expand-code');
  assert(await f.isHidden('#sample'));
  assert((await f.locator('#sketch').boundingBox()).width>900);
  await page.keyboard.press('Escape');
  await f.waitForSelector('#sample');
  await page.setViewportSize({width:1366,height:768});
  assert(await f.isHidden('#reset-code'));
  assert(await f.evaluate(()=>!document.querySelector('#sketch').dispatchEvent(new Event('paste',{cancelable:true}))));
  assert((await f.textContent('#sample')).split('\n').every(row=>!row.trim()||row.includes('//')));
  if(process.env.GUIDE_SCREEN)await page.screenshot({path:'../inici.png'});
  const template=await f.inputValue('#sketch');
  await f.fill('#sketch','#define vermell 2;'+template);
  await f.waitForSelector('#advice');
  assert.match(await f.textContent('#advice'),/punt i coma/);
  await click('advice');
  assert.equal(await f.evaluate(()=>getSelection().toString()),'#define vermell 2;');
  await f.fill('#sketch','#define vermell 2 // LED'+template);
  assert(await f.locator('#numbers .matches').count()>=5);
  assert(await f.isHidden('#advice'));
  await f.fill('#sketch','');
  await f.locator('#sketch').pressSequentially((await f.textContent('#sample')).trim());
  assert((await f.inputValue('#sketch')).includes('delay(500)'));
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
        if(data.flash) window.simulated=data.flash;
        super.postMessage(data);
      }
    };
  });
  await click('step');
  const paused=()=>f.waitForFunction(()=>document.querySelector('#trace-status').textContent.includes('En pausa'));
  await paused();
  const next=async()=>{
    const n=await f.evaluate(()=>events.length);
    await click('step');
    await f.waitForFunction(n=>events.length>n && events.at(-1).mode==='paused',n);
  };
  await next();
  await next();
  console.log('Step',await f.evaluate(()=>events.at(-1)));
  assert.equal(await f.locator('#components .lit').count(),1);
  assert.match(await f.textContent('#trace-status'),/Línia 9/);
  if(process.env.GUIDE_SCREEN)await page.screenshot({path:process.env.GUIDE_SCREEN});
  await next();
  await next();
  assert.equal(await f.locator('#components .lit').count(),0);
  assert.equal(await f.locator('#pause').count(),0);
  assert.equal(await f.textContent('#simulate'),'Simula');
  await click('simulate');
  await f.waitForFunction(()=>events.at(-1).mode==='run');
  assert.equal(await f.textContent('#simulate'),'Pausa');
  await click('simulate');
  await paused();
  await click('restart');
  await f.waitForFunction(()=>document.querySelector('#trace-status').textContent.includes('Temps real'));
  await click('stop');
  for (const delay of [500,1000]) {
    const source=(await f.inputValue('#sketch')).replaceAll('delay(500)','delay('+delay+')');
    await f.fill('#sketch',source);
    await simulate();
    await f.waitForFunction(()=>document.querySelector('#virtual').textContent.includes('superada'));
    const times=await f.evaluate(()=>events.filter((e,i)=>!i||events[i-1].mask!==e.mask));
    const i=times.findIndex(e=>e.mask===4);
    const interval=(times[i+1].cycles-times[i].cycles)/16000;
    console.log('D2',delay,interval);
    assert(Math.abs(interval-delay)<25);
    await click('stop');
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
  const previous=JSON.parse(require('node:fs').readFileSync(file,'utf8'));
  assert.equal(previous.parts.length,totals.activities);
  previous.parts.length=4;
  await f.setInputFiles('#book-file',{name:'old.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(previous))});
  await f.waitForSelector('#traffic-card');
  await click('traffic-card');
  await f.waitForSelector('#catalog .passed');
  await click('resume');
  assert((await f.inputValue('#sketch')).includes('delay(1000)'));
  assert.equal(await f.evaluate(()=>state.wires.length),4);
  assert(await f.isDisabled('#upload'));
  console.log('Notebook restored');
  await simulate();

  await f.fill('#sketch','void setup() {\n  wrong();\n}\nvoid loop(){}');
  assert(await f.isDisabled('#upload'));
  await click('simulate');
  await f.waitForFunction(()=>document.querySelector('#errors').textContent);
  console.log((await f.textContent('#errors')).slice(0,160));
  assert.match(await f.textContent('#errors'),/ino:2/);
  assert.match(await f.textContent('#advice'),/2 ·/);
  assert(await f.isDisabled('#upload'));
  for(const index of [1,2,3,4]) {
    await f.selectOption('#stage',{index});
    assert.match(await f.inputValue('#sketch'),/^\s*void setup\(\) \{\s*\}\s*void loop\(\) \{\s*\}\s*$/);
    if(index===2)assert.equal((await f.textContent('#sample')).match(/#define/g).length,3);
    await f.fill('#sketch',await f.textContent('#sample'));
    await simulate();
    await f.waitForFunction(()=>document.querySelector('#virtual').textContent.includes('superada'));
    if(index===4) {
      const masks=await f.evaluate(()=>events.map(e=>e.mask));
      for(const value of [132,80,72])assert(masks.includes(value));
      assert(!masks.some(v=>(v&144)===144));
      assert.deepEqual(await f.evaluate(()=>[state.components.length,state.wires.length]),[2,7]);
      assert(await f.evaluate(()=>!state.wires.some(w=>[w.from,w.to].some(e=>e.pin.startsWith('U9_')))));
      if(process.env.GUIDE_SCREEN)await page.screenshot({path:'../doble.png'});
    }
    await click('stop');
    if(index===2)assert(await f.evaluate(()=>events.some(e=>e.mask===28)));
    console.log('Passed part',index+1);
  }
  assert.equal(await f.locator('#catalog .passed').count(),5);
  await click('from-code');
  if(process.env.GUIDE_SCREEN)await page.screenshot({path:'../parts.png'});
  const exportFive=page.waitForEvent('download');
  await click('save-book');
  const fifthFile=await (await exportFive).path();
  await click('exit-book');
  await f.setInputFiles('#book-file',fifthFile);
  await f.waitForSelector('#traffic-card');
  await click('resume');
  assert.equal(await f.evaluate(()=>state.wires.length),7);
  assert((await f.inputValue('#sketch')).includes('verdV 7'));
  await f.selectOption('#stage',{index:0});
  assert.equal(await f.evaluate(()=>state.wires.length),4);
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
  await f.fill('#sketch','void setup() {');
  await page.reload();
  const recovered=page.frames()[1];
  await recovered.waitForSelector('#sketch');
  assert.equal(await recovered.inputValue('#sketch'),'void setup() {');
  assert.equal(await recovered.evaluate(()=>state.wires.length),4);
  await recovered.click('#from-code');
  await recovered.click('#exit-book');
  await recovered.click('#book-back');
  await recovered.waitForSelector('#programa');
  assert(await recovered.evaluate(()=>document.querySelector('#sketch').dispatchEvent(new Event('paste',{cancelable:true}))));
  console.log('Partial code recovered, free mode restored');
  await page.addInitScript(()=>Object.defineProperty(navigator,'serial',{value:undefined}));
  await page.goto('http://127.0.0.1:8742/thosdruino/index.html');
  await page.evaluate(async()=>{const {prepare}=await import('./lab/circuit.js');prepare('R',false)});
  await page.click('#btn-components');
  const pin='#board-0 .pin-circle[data-pin="D2"]';
  const hole='#board-1 .pin-circle[data-pin="U13_4"]';
  await page.click(pin);
  assert(await page.evaluate(()=>!state.wireMode && state.selectedBoard===0));
  await page.click(hole);
  assert(await page.evaluate(()=>!state.wireMode && state.selectedBoard===1 && !state.wires.length));
  await page.click('#btn-mode');
  await page.click(pin);
  assert(await page.evaluate(()=>state.wireMode));
  await page.click('#btn-components');
  await page.click(hole);
  assert(await page.evaluate(()=>!state.wireMode && !state.wires.length));
  await page.keyboard.press('w');
  assert.equal(await page.getAttribute('#btn-mode','aria-pressed'),'true');
  await page.click('#programa');
  assert(await page.isVisible('#sketch'));
  assert(await page.isVisible('#palette'));
  assert(await page.isHidden('#lab header'));
  assert(await page.isHidden('#actions label'));
  assert(await page.isVisible('#actions #reset-code'));
  const divider=page.locator('#code-divider');
  const width=async()=>Math.round((await page.locator('#lab').boundingBox()).width);
  const initial=await width();
  const dragBy=async dx=>{
    const rect=await divider.boundingBox();
    const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y,{steps:10});
    await page.mouse.up();
  };
  const folds=()=>page.locator('#app aside.is-folded').count();
  const sourceBefore=await page.inputValue('#sketch');
  const modelBefore=await page.evaluate(()=>stateSnap());
  await dragBy(-300);
  assert.equal(await width(),initial+300);
  assert.equal(await folds(),1);
  await dragBy(-170);
  assert.equal(await folds(),2);
  await page.click('#expand-code');
  assert(await divider.isHidden());
  await page.keyboard.press('Escape');
  assert.equal(await width(),initial+470);
  await page.click('#programa');
  await page.waitForFunction(()=>!document.querySelector('aside.is-folded'));
  await page.click('#programa');
  assert.equal(await width(),initial+470);
  await dragBy(470);
  assert.equal(await folds(),0);
  await page.click('#palette .panel-toggle');
  await dragBy(-470);
  assert.equal(await folds(),2);
  await divider.dblclick();
  assert.equal(await width(),initial);
  assert.equal(await folds(),1);
  await page.click('#palette .panel-toggle');
  await divider.press('ArrowLeft');
  assert.equal(await width(),initial+24);
  await page.setViewportSize({width:900,height:650});
  assert(await divider.isHidden());
  await page.setViewportSize({width:1366,height:768});
  await divider.dblclick();
  assert.equal(await width(),initial);
  assert.equal(await page.inputValue('#sketch'),sourceBefore);
  assert.equal(await page.evaluate(()=>stateSnap()),modelBefore);
  console.log('Free divider, automatic and manual folds, reset, keyboard and narrow screen OK');
  assert(await page.isHidden('#stage'));
  assert(await page.evaluate(()=>!document.querySelector('#lab').matches(':modal')));
  await page.fill('#sketch','const int led = 2;\n\nvoid setup() {\n  pinMode(led, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(led, HIGH);\n  delay(500);\n  digitalWrite(led, LOW);\n  delay(500);\n}');
  for(const [id,pin] of [[0,'GND'],[1,'U12_4'],[0,'D2'],[1,'U13_4']]) {
    await page.click('#board-'+id+' .pin-circle[data-pin="'+pin+'"]');
  }
  const wirePoint=async()=>page.locator('#wires .wire').first().evaluate(path=>{
    const pt=path.getPointAtLength(path.getTotalLength()/2).matrixTransform(path.getScreenCTM());
    return [pt.x,pt.y];
  });
  const point=await wirePoint();
  await page.mouse.click(...point);
  assert.equal(await page.locator('#wires .chosen').count(),1);
  await page.keyboard.press('Delete');
  assert.equal(await page.evaluate(()=>state.wires.length),1);
  await page.keyboard.press('Control+z');
  assert.equal(await page.evaluate(()=>state.wires.length),2);
  await page.mouse.click(...point,{button:'right'});
  await page.getByText('✕ Esborrar cable',{exact:true}).click();
  assert.equal(await page.evaluate(()=>state.wires.length),1);
  await page.click('#btn-undo');
  await page.click('#btn-components');
  await page.mouse.click(...point);
  assert(await page.evaluate(()=>state.selectedWire===null && state.wires.length===2));
  await page.click('#btn-mode');
  console.log('Components, Cable, delete, undo OK');
  await page.click('#btn-verify');
  await page.click('#btn-verify-close');
  const savedCircuit=await page.evaluate(()=>JSON.parse(stateSnap()));
  const original=await page.inputValue('#sketch');
  await page.click('#programa');
  assert(await page.isHidden('#sketch'));
  const projectDownload=page.waitForEvent('download');
  await page.click('#btn-save');
  const project=await (await projectDownload).path();
  assert.deepEqual(JSON.parse(require('node:fs').readFileSync(project,'utf8')),{v:1,...savedCircuit,code:original});
  await page.click('#programa');
  await page.click('#reset-code');
  assert.notEqual(await page.inputValue('#sketch'),original);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(stateSnap())),savedCircuit);
  await page.click('#btn-clear');
  assert.equal(await page.evaluate(()=>state.boards.length),0);
  const picker=page.waitForEvent('filechooser');
  await page.click('#btn-open');
  await (await picker).setFiles(project);
  await page.waitForFunction(source=>document.querySelector('#sketch').value===source,original);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(stateSnap())),savedCircuit);
  console.log('Free circuit and code restored from the same JSON');
  await page.click('#simulate');
  await page.waitForSelector('.lit');
  assert(await page.isVisible('#sketch'));
  assert.match(await page.textContent('#trace-status'),/Línia/);
  if(process.env.GUIDE_SCREEN)await page.screenshot({path:'../codi.png'});
  await page.click('#programa');
  await page.waitForSelector('#running');
  await page.click('#reopen');
  assert.equal(await page.inputValue('#sketch'),original);
  assert.equal(await page.evaluate(()=>state.wires.length),2);
  assert(await page.isDisabled('#upload'));
  assert(await page.isVisible('#hex'));
  assert(await page.evaluate(async()=> (await (await fetch(document.querySelector('#hex').href)).text()).trim().endsWith(':00000001FF')));
  console.log('Direct access without serial and HEX OK');
  await page.click('#stop');
  legacy=true;
  await page.click('#simulate');
  await page.waitForSelector('.lit');
  assert.match(await page.textContent('#trace-status'),/sense seguiment/);
  assert(await page.isDisabled('#step'));
  assert.equal(await page.textContent('#errors'),'');
  assert(await page.isVisible('#hex'));
  console.log('Valid HEX without ELF still runs');
  assert.equal(downloads,1);
  assert.deepEqual(errors,[]);
 } finally {await browser.close()}
})();
