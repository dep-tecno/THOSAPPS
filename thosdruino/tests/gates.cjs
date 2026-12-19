const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// GATE_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const second=process.argv.includes('--combination');
const first=second?291:285;
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const p=await browser.newPage({viewport:{width:1024,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  try{
    await p.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.hostname==='registry.npmjs.org')return route.fulfill({path:process.env.AVR_TGZ,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'}});
      if(url.hostname!=='127.0.0.1')return route.abort();
      return route.fulfill({path:'.'+url.pathname}).catch(()=>route.abort());
    });
    await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
    const saved=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
    const press=id=>p.click('#'+id);
    await press('notebook');
    await p.fill('#owner','Prova');
    await p.click('#create button');
    const old=await saved();
    old.parts.length=first;
    old.passed=second?[0,277,278,285,286,287,288,289]:[0,277,278,279,280,281,282,283];
    if(second)old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(7));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press(second?'combination-card':'gates-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+4).isDisabled());
    await catalog.nth(first).click();
    const selects=p.locator('#truth select');
    const buttons=p.locator('#truth button');
    const predict=async values=>{
      assert.equal(await selects.count(),values.length);
      for(const [i,v] of [...values].entries())await selects.nth(i).selectOption(v);
    };
    const tryRow=async i=>buttons.nth(i).click();
    const checked=i=>p.waitForFunction(i=>document.querySelector('#truth tr:last-child').cells[i+1].dataset.ok==='true',i);
    const start=async code=>{
      await p.fill('#sketch',code);
      await press('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
    };
    const tables=second?['1110','1000','0110','01100001','10','01100010']:['0001','0111','10','1110','0001','0111'];
    for(const [n,bits] of tables.entries()){
      const index=n+first;
      if(n)await p.selectOption('#stage',{index});
      const code=await p.textContent('#sample');
      const issues=await p.evaluate(()=>{
        const occupied=state.components.flatMap(c=>c.mount.holes).concat(state.wires.flatMap(w=>[w.from.pin,w.to.pin]));
        return [...circuitReport(),...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i)];
      });
      assert.deepEqual(issues,[]);
      if(second){
        assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 02/);
        if(n===1)assert.equal(await p.evaluate(()=>COMPS['74hc02'].pins[0].signal),'1Y');
        if(n===3){
          await predict('01100000');
          await start(code);
          await tryRow(3);
          await checked(3);
          await p.waitForSelector('#truth tr:nth-child(5) [data-ok=false]');
          assert(!(await saved()).passed.includes(index));
          await selects.nth(7).selectOption('1');
          await checked(3);
          assert.equal(await p.locator('#truth [data-ok=false]').count(),0);
          await press('stop');
          await start(code.replace('pinMode(7, INPUT)','pinMode(7, OUTPUT)'));
          await p.waitForFunction(()=>document.querySelector('#truth [role=status]').textContent.includes('D7 com a entrada'));
          await press('stop');
          await start(code.replace('digitalRead(7)','digitalRead(4)'));
          await tryRow(1);
          await p.waitForSelector('#truth tr:last-child [data-ok=false]');
          assert(!(await saved()).passed.includes(index));
          await press('stop');
        }
      }else if(n===0){
        await press('simulate');
        assert.match(await p.textContent('#truth [role=status]'),/Falta/);
        await predict('1001');
        await start(code);
        await p.waitForSelector('#truth [data-ok=false]');
        await checked(0);
        // A wrong prediction must not mark a correct sketch as incorrect.
        assert.equal(await p.locator('#truth tr:nth-child(3) [data-ok=false]').count(),1);
        for(const [key,i] of [['A',2],['B',3]]){
          const box=await p.locator('[data-switch="'+key+'"]').boundingBox();
          await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
          await checked(i);
        }
        assert(!(await saved()).passed.includes(index));
        await press('stop');
        await p.setViewportSize({width:768,height:600});
        assert(await p.isVisible('#lab #truth'));
        await predict(bits);
        await p.setViewportSize({width:1024,height:640});
        await p.reload();
        await p.waitForSelector('#truth select');
        assert.equal(await p.inputValue('#sketch'),code);
        assert.equal(await selects.evaluateAll(list=>list.map(el=>el.value).join('')),bits);
        await start(code.replace('digitalWrite(5, y)','digitalWrite(5, LOW)'));
        for(const i of [0,1,2]){await tryRow(i);await checked(i)}
        await tryRow(3);
        await p.waitForSelector('#truth tr:last-child [data-ok=false]');
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      }
      await predict(bits);
      if(n<4){
        assert(code.trim().split('\n').every(l=>l.includes('//')));
        await start(code);
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.GATE_SOLUTIONS)continue;
        const name=second?(n===4?'InversorNAND':'ComparadorBit'):(n===4?'DobleAutoritzacio':'AvisPortaOberta');
        const source=fs.readFileSync(path.join(process.env.GATE_SOLUTIONS,name,name+'.ino'),'utf8');
        if(second?n===4:n===5){
          const interval=second?200:250;
          await start(source.replaceAll('delay('+interval+')','delay(100)'));
          await tryRow(second?0:1);
          await p.waitForFunction(ms=>document.querySelector('#truth [role=status]').textContent.includes('Calen '+ms+' ms'),interval);
          assert.equal(await p.locator('#truth tr:last-child [data-ok=true]').count(),0);
          await press('stop');
        }
        await start(source);
      }
      const columns=await buttons.count();
      for(let i=0;i<columns;i++){
        await tryRow(i);
        await checked(i);
        if(second&&bits.length===8){
          const lit=await p.locator('#components [data-lamp].lit').evaluateAll(nodes=>nodes.map(el=>
            state.components.find(c=>c.id==el.closest('.comp-group').dataset.id).ledColor));
          const expected=(n===3?['','green','green','red']:['','red','green',''])[i];
          assert.deepEqual(lit,expected?[expected]:[]);
          const display=n===3?['0 + 0 = 00₂','0 + 1 = 01₂','1 + 0 = 01₂','1 + 1 = 10₂']:['0 = 0','0 < 1','1 > 0','1 = 1'];
          assert.equal(await p.textContent('#truth .truth-value'),display[i]);
        }
        if(i<columns-1)assert(!(await saved()).passed.includes(index));
      }
      if(process.env.GATE_SCREEN)await p.screenshot({path:'../.proves-uno/logic'+index+'.png'});
      assert((await saved()).passed.includes(index));
      assert.equal(await p.locator('#truth tr:not(:last-child) [data-ok=true]').count(),bits.length);
      console.log(index,'OK');
      await press('stop');
    }
    const current=(await saved()).current;
    await press('from-code');
    const download=p.waitForEvent('download');
    await press('save-book');
    const file=await (await download).path();
    const exported=JSON.parse(fs.readFileSync(file,'utf8'));
    assert.equal(exported.parts[285].prediction,'0001');
    if(second){
      assert.equal(exported.parts[294].prediction,'01100001');
      assert.equal(exported.parts[296].prediction,'01100010');
    }else assert.equal(exported.parts[287].prediction,'10');
    await press('book-back');
    await p.selectOption('#stage',{index:0});
    await press('from-code');
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'recuperat.thosdruino',mimeType:'application/json',buffer:fs.readFileSync(file)});
    await p.waitForFunction(i=>document.querySelector('#stage').selectedIndex===i||document.querySelector('#book-error').textContent,current);
    assert.equal(await p.textContent('#book-error'),'');
    if(await p.isVisible('#book'))await press('book-back');
    assert.equal((await saved()).current,current);
    if(second)assert.equal(await selects.evaluateAll(list=>list.map(el=>el.value).join('')),'01100010');
    assert.deepEqual((await saved()).passed,exported.passed);
    assert.equal(await p.inputValue('#sketch'),exported.parts[current].code);
    await p.selectOption('#stage',{index:0});
    assert(await p.isHidden('#truth'));
    assert.equal(await p.inputValue('#sketch'),old.parts[0].code);
    assert.deepEqual(errors,[]);
  }catch(e){
    console.log(await p.textContent('#errors'),await p.innerText('#truth'));
    throw e;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
