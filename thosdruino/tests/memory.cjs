const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// MEMORY_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=332;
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
    old.passed=[0,285,286,287,288,291,292,293,294,295,297,298,299,300,301,302,304,305,306,307,308,309,311,312,313,314,315,316,318,319,320,321,322,323,325,326,327,328,329,330];
    old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(34));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('memory-card');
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
    const button=i=>p.locator('.mem-buttons button').nth(i);
    for(let n=0;n<7;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 08/);
      const issues=await p.evaluate(async()=>{
        const {freeCircuit,uno}=await import('./lab/circuit.js');
        const free=freeCircuit(uno());
        const occupied=state.components.flatMap(c=>c.mount.holes.map(pin=>c.mount.boardId+pin))
          .concat(state.wires.flatMap(w=>[w.from.id+w.from.pin,w.to.id+w.to.pin]));
        return [...circuitReport(),...free.issues,...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i),
          ...state.components.filter(c=>!componentMount(c,componentDef(c)))];
      });
      assert.deepEqual(issues,[]);
      let code=await p.textContent('#sample');
      const reject=async (bad,msg,ms=0)=>{
        assert.notEqual(code,bad);
        await start(bad);
        await status(msg);
        if(ms)await p.waitForTimeout(ms);
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      };
      if(n<5){
        assert(code.trim().split('\n').every(line=>line.includes('//')));
        assert(!(await p.inputValue('#sketch')).includes('digitalWrite'));
        if(n===0)await reject(code.replace('4, HIGH','4, LOW'),'Evita /PRE');
        if(n===1)await reject(code.replace('3, OUTPUT','3, INPUT'),'D3 com a OUTPUT');
        if(n===2)await reject(code.replace('8, INPUT_PULLUP','8, INPUT'),'D8 com a INPUT_PULLUP');
        if(n===3)await reject(code.replace('pols(HIGH)','pols(LOW)'),'Envia un 1',3300);
        if(n===4)await reject(code.replace('7, INPUT_PULLUP','7, INPUT'),'D7 com a INPUT_PULLUP');
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.MEMORY_SOLUTIONS)continue;
        const name=n===5?'AvisMemoritzat':'DivisorPerDos';
        code=fs.readFileSync(path.join(process.env.MEMORY_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5){
          await start(code.replace('4, lliure','4, HIGH'));
          await status('2/7');
          await button(0).click();await status('3/7');
          await button(0).click();await status('4/7');
          await button(1).click();await p.waitForTimeout(500);
          assert.equal(await p.locator('.mem-scope b').nth(2).textContent(),'1');
          assert(!(await saved()).passed.includes(index));
          await press('stop');
        }else await reject(code.replaceAll('delay(500)','delay(250)'),'500 ms',2500);
      }
      await start(code);
      const actions=({2:[0,1,0,1,1,1],4:[0,0,0,0],5:[0,0,1,1,0,0]})[n];
      if(actions){
        if(n===2){
          await status('2/7');
          await button(1).click();
          await status('Pas fora d’ordre');
          assert(!(await saved()).passed.includes(index));
          await button(1).click();
          await status('2/7');
        }
        for(const [i,key] of actions.entries()){
          await status((i+2)+'/'+(actions.length+1));
          assert(!(await saved()).passed.includes(index));
          if(i===0){
            const pt=await p.evaluate(()=>{
              const r=document.getElementById('comp-'+state.components.find(c=>c.type==='button').id).getBoundingClientRect();
              return [r.left+r.width/2,r.top+r.height/2];
            });
            await p.mouse.click(...pt);
          }else await button(key).click();
        }
      }
      await status('Comprovació completada');
      assert((await saved()).passed.includes(index));
      assert((await p.getAttribute('.mem-scope path','d')).includes(' H'));
      if(n!==3)assert.equal(await p.locator('#components .lit').count(),1);
      if(process.env.MEMORY_SCREEN)await p.screenshot({path:'../.proves-uno/memory'+index+'.png'});
      await press('stop');
      assert.equal(await p.getAttribute('.mem-scope path','d'),null);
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
