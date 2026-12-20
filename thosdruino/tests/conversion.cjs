const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// CONVERSION_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=325;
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
    old.passed=[0,285,286,287,288,291,292,293,294,295,297,298,299,300,301,302,304,305,306,307,308,309,311,312,313,314,315,316,318,319,320,321,322,323];
    old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(29));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('conversion-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+5).isDisabled());
    await catalog.nth(first).click();
    const start=async code=>{
      await p.fill('#sketch',code);
      await press('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
    };
    const status=msg=>p.waitForFunction(msg=>document.querySelector('#truth [role=status]').textContent.includes(msg),msg);
    const positions=p.locator('.positions button');
    for(let n=0;n<7;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 07/);
      const issues=await p.evaluate(async()=>{
        const {freeCircuit,uno}=await import('./lab/circuit.js');
        const free=freeCircuit(uno());
        const occupied=state.components.flatMap(c=>c.mount.holes.map(pin=>c.mount.boardId+pin))
          .concat(state.wires.flatMap(w=>[w.from.id+w.from.pin,w.to.id+w.to.pin]));
        return [...circuitReport(),...free.issues,...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i)];
      });
      assert.deepEqual(issues,[]);
      let code=await p.textContent('#sample');
      const reject=async (bad,msg)=>{
        assert.notEqual(code,bad);
        await start(bad);
        await status(msg);
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      };
      if(n<5){
        assert(code.trim().split('\n').every(line=>line.includes('//')));
        assert(!(await p.inputValue('#sketch')).includes('digitalWrite'));
        if(n===0)await reject(code.replace('0x80','0x90'),'Selecciona CH0');
        if(n===1)await reject(code.replace('println(mv)','println(mv+1)'),'en mV');
        if(n===2)await reject(code.replace('analogRead(A0)','512'),'Llegeix A0');
        if(n===3)await reject(code.replace('delay(1000)','delay(500)'),'un segon');
        if(n===4)await reject(code.replace('0x3000','0x2000'),'Activa la sortida');
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.CONVERSION_SOLUTIONS)continue;
        const name=n===5?'EscalaTensions':'ReguladorInvertit';
        code=fs.readFileSync(path.join(process.env.CONVERSION_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5)await reject(code.replace('i * 1024','i * 512'),'segueix l’ordre');
        else await reject(code.replace('4095, 0','0, 4095'),'Inverteix');
      }
      await start(code);
      if([0,1,4,6].includes(n)){
        for(const i of [0,2,4,1,3]){
          if(i)await positions.nth(i).click();
          await p.waitForFunction(i=>document.querySelectorAll('.positions button')[i].classList.contains('checked'),i);
          const raw=Math.min(1023,i*256);
          assert.equal(+await p.textContent('.conversion .adc'),raw);
          const value=Math.floor(raw*4095/1023);
          if(n>=4)assert.equal(+await p.textContent('.conversion .dac'),n===6?4095-value:value);
          const expected=n===1?Math.floor(raw*5000/1023):n===6?(4095-value)>>2:raw;
          assert.equal(+await p.textContent('.conversion .serial'),expected);
          if(i!==3)assert(!(await saved()).passed.includes(index));
        }
      }
      await status('Comprovació completada');
      assert((await saved()).passed.includes(index));
      if(process.env.CONVERSION_SCREEN)await p.screenshot({path:'../.proves-uno/conversion'+index+'.png'});
      await press('stop');
      assert.equal(await p.textContent('.conversion .serial'),'—');
      console.log(index,'OK');
    }
    const current=(await saved()).current;
    await press('from-code');
    const download=p.waitForEvent('download');
    await press('save-book');
    const file=await (await download).path();
    const exported=JSON.parse(fs.readFileSync(file,'utf8'));
    assert.equal(exported.parts[285].prediction,'0001');
    await press('book-back');
    await p.selectOption('#stage',{index:0});
    await press('from-code');
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'recuperat.thosdruino',mimeType:'application/json',buffer:fs.readFileSync(file)});
    await p.waitForFunction(i=>document.querySelector('#stage').selectedIndex===i||document.querySelector('#book-error').textContent,current);
    assert.equal(await p.textContent('#book-error'),'');
    if(await p.isVisible('#book'))await press('book-back');
    assert.equal((await saved()).current,current);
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
