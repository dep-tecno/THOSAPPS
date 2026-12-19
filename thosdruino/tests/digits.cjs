const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// DIGIT_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=297;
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
    old.passed=[0,285,286,287,288,291,292,293,294,295];
    old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(9));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('digit-card');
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
    const bits=p.locator('.digit-bits button');
    for(let n=0;n<7;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 03/);
      const issues=await p.evaluate(async()=>{
        const {freeCircuit,uno}=await import('./lab/circuit.js');
        const free=freeCircuit(uno());
        const occupied=state.components.flatMap(c=>c.mount.holes).concat(state.wires.flatMap(w=>[w.from.pin,w.to.pin]));
        const expected=['A','B','C','D','E','F','G','DP'];
        return [...circuitReport(),...free.issues,...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i),
          ...expected.filter((key,i)=>!free.paths.some(p=>p.channel===key&&p.number===i+2))];
      });
      assert.deepEqual(issues,[]);
      let code=await p.textContent('#sample');
      const reject=async bad=>{
        await start(bad);
        await status('reinicia');
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      };
      if(n<5){
        assert(code.trim().split('\n').every(line=>line.includes('//')));
        assert(!((await p.inputValue('#sketch')).includes('digitalWrite')));
        if(n===0){
          await bits.nth(6).click();
          await bits.nth(5).click();
          assert.equal(await p.textContent('#truth output'),'0b00000110 = 6');
          assert.equal(await p.locator('#components .lit').count(),0);
          await bits.nth(7).click();
          await reject(code.replace('3, HIGH','3, LOW'));
        }
        if(n===1)await reject(code.replaceAll('delay(500)','delay(250)'));
        if(n===2)await reject(code.replace('9, HIGH','9, LOW'));
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.DIGIT_SOLUTIONS)continue;
        const name=n===5?'DauElectronic':'CompteEnrere';
        code=fs.readFileSync(path.join(process.env.DIGIT_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5){
          await reject(code.replace('INPUT_PULLUP','INPUT'));
          await start(code.replace('delay(100)','delay(250)'));
          await status('Mantén premut');
          await p.focus('.digit-press');
          await p.keyboard.down('Space');
          await status('reinicia');
          await p.keyboard.up('Space');
          assert(!(await saved()).passed.includes(index));
          await press('stop');
        }
        else await reject(code.replace('bitSet(patro, 7)','bitSet(patro, 6)'));
      }
      await start(code);
      assert(await bits.first().isDisabled());
      if(n===5){
        await status('Mantén premut');
        await p.focus('.digit-press');
        await p.keyboard.down('Space');
        await status('de 6 canvis');
        await p.keyboard.up('Space');
        await status('Mantén premut el polsador');
        assert(!(await saved()).passed.includes(index));
        const button=await p.evaluate(()=>{
          const r=document.getElementById('comp-'+state.components.find(c=>c.type==='button').id).getBoundingClientRect();
          return [r.x+r.width/2,r.y+r.height/2];
        });
        await p.mouse.move(...button);
        await p.mouse.down();
        await status('Volta completa');
        assert(!(await saved()).passed.includes(index));
        await p.mouse.up();
      }
      await status('✓');
      assert((await saved()).passed.includes(index));
      if(n===0){
        assert.equal(await p.locator('#components .lit').count(),2);
        assert.equal(await p.textContent('#truth output'),'0b00000110 = 6');
      }
      if(process.env.DIGIT_SCREEN)await p.screenshot({path:'../.proves-uno/digit'+index+'.png'});
      await press('stop');
      assert(await bits.first().isEnabled());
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
