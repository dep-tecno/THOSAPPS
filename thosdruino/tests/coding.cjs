const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// CODING_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=304;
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
    old.passed=[0,285,286,287,288,291,292,293,294,295,297,298,299,300,301,302];
    old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(14));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('coding-card');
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
    const combos=p.locator('.coding-controls button');
    const checked=i=>p.waitForFunction(i=>document.querySelectorAll('.coding-controls button')[i]?.dataset.checked==='true',i);
    for(let n=0;n<7;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 04/);
      const issues=await p.evaluate(async()=>{
        const {freeCircuit,uno}=await import('./lab/circuit.js');
        const free=freeCircuit(uno());
        const occupied=state.components.flatMap(c=>c.mount.holes).concat(state.wires.flatMap(w=>[w.from.pin,w.to.pin]));
        const expected=free.devices.some(d=>d.type==='cd4511')?[...'ABCDEFG']:[];
        return [...circuitReport(),...free.issues,...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i),
          ...expected.filter(key=>!free.paths.some(p=>p.channel===key&&p.chip?.key===key.toLowerCase()))];
      });
      assert.deepEqual(issues,[]);
      let code=await p.textContent('#sample');
      const reject=async (bad,msg,i)=>{
        await start(bad);
        if(i!==undefined)await combos.nth(i).click();
        await status(msg);
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      };
      if(n<5){
        assert(code.trim().split('\n').every(line=>line.includes('//')));
        assert(!((await p.inputValue('#sketch')).includes('digitalWrite')));
        if(n===0)await reject(code.replace('== LOW','== HIGH'),'actiu a LOW');
        if(n===1)await reject(code.replace('digitalWrite(8, b2)','digitalWrite(8, b1)'),'pesos',2);
        if(n===2)await reject(code.replace('p <= 6','p <= 5'),'Configura D6');
        if(n===3)await reject(code.replace('delay(500)','delay(250)'),'500 ms');
        if(n===4)await reject(code.replace('6, HIGH','6, LOW'),'LE ha de valer');
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.CODING_SOLUTIONS)continue;
        const name=n===5?'IndicadorPrioritat':'DigitCongelat';
        code=fs.readFileSync(path.join(process.env.CODING_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5)await reject(code.replace('guanya == 3','guanya == 1'),'quin LED',1);
        else{
          await reject(code.replace('envia(5)','envia(4)'),'BCD');
          await reject(code.replace('digitalWrite(6, HIGH);','envia(5); digitalWrite(6, HIGH);'),'quan actives');
        }
      }
      await start(code);
      if(n<2||n===5){
        await checked(0);
        const firstPad=await p.evaluate(()=>{
          const r=document.getElementById('comp-'+state.components.find(c=>c.type==='button').id).querySelector('[data-switch]').getBoundingClientRect();
          return [r.left+r.width/2,r.top+r.height/2];
        });
        await p.mouse.click(...firstPad);
        await checked(1);
        for(let i=2;i<8;i++){
          assert(!(await saved()).passed.includes(index));
          await combos.nth(i).click();
          await checked(i);
          const winner=i>=4?6:3;
          assert((await p.textContent('.coding-reading')).includes('I'+winner));
          assert.equal(await p.locator('#components .lit').count(),n===1?2:1);
        }
      }else if(n===4||n===6){
        await p.waitForFunction(text=>document.querySelector('.coding-reading').textContent===text,n===4?'Enviat · 7     Visible · 3':'Enviat · 5     Visible · 4');
        assert.equal(await p.textContent('#truth .truth-value'),'LE = 1 · Reté');
        assert.equal(await p.locator('#components .lit').count(),n===4?5:4);
        assert(!(await saved()).passed.includes(index));
      }
      await status('Comprovació completada');
      assert((await saved()).passed.includes(index));
      await press('stop');
      if(n<2||n===5)assert(await combos.first().isDisabled());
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
