const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// COMPARATOR_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=346;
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
    old.passed=[0,285,286,287,288,291,292,293,294,295,297,298,299,300,301,302,304,305,306,307,308,309,311,312,313,314,315,316,318,319,320,321,322,323,325,326,327,328,329,330,332,333,334,335,336,337,339,340,341,342,343,344];
    old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(44));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('comparator-card');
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
    for(let n=0;n<7;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 10/);
      const issues=await p.evaluate(async()=>{
        const {freeCircuit,uno}=await import('./lab/circuit.js');
        const free=freeCircuit(uno());
        const occupied=state.components.filter(c=>c.mount).flatMap(c=>c.mount.holes.map(pin=>c.mount.boardId+pin))
          .concat(state.wires.flatMap(w=>[w.from.id+w.from.pin,w.to.id+w.to.pin]));
        return [...circuitReport(),...free.issues,...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i),
          ...state.components.filter(c=>c.mount&&!componentMount(c,componentDef(c)))];
      });
      assert.deepEqual(issues,[]);
      let code=await p.textContent('#sample');
      const next=p.locator('.cmp-state button');
      const progress=i=>p.waitForFunction(i=>document.querySelector('.cmp-state button').textContent.startsWith('Prova '+i+'/'),i);
      const reject=async (bad,msg,trial=1)=>{
        assert.notEqual(code,bad);
        await start(bad);
        for(let i=1;i<=trial;i++){
          await progress(i);
          await next.click();
        }
        await status(msg);
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      };
      if(n<5){
        assert(code.trim().split('\n').every(line=>line.includes('//')));
        assert(!(await p.inputValue('#sketch')).includes('digitalWrite'));
        if(n===0)await reject(code.replace('3, INPUT','3, OUTPUT'),'han de ser entrades');
        if(n===1)await reject(code.replace('4, supera','4, !supera'),'verd de D4');
        if(n===2)await reject(code.replace('5, sota','5, supera'),'vermell de D5');
        if(n===3)await reject(code.replace('println(0)','println(1)'),'número de la zona');
        if(n===4)await reject(code.replace('4, ences','4, !supera'),'Conserva',2);
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.COMPARATOR_SOLUTIONS)continue;
        const name=n===5?'AlarmaLlum':'DetectorFinestra';
        code=fs.readFileSync(path.join(process.env.COMPARATOR_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5)await reject(code.replaceAll('delay(250)','delay(100)'),'250 ms',2);
        else await reject(code.replace('zona = -1','zona = 1'),'número de la zona');
      }
      await start(code);
      const states=['01101110','1101110110','01111001','0111100111','0111101101','0111011001','011110011110'];
      const expected=states[n].match(/../g);
      for(const [i,pair] of expected.entries()){
        await progress(i+1);
        assert(!(await saved()).passed.includes(index));
        if(n===1&&i===0){
          await p.getByRole('slider',{name:'Llindar'}).fill('50');
          await p.getByRole('slider',{name:'Llum',exact:true}).fill('35');
        }else await next.click();
        if(i+1<expected.length)await progress(i+2);
        else await status('Comprovació completada');
        assert.equal(await p.textContent('.cmp-state b'),'D2 '+pair[0]+' · D3 '+pair[1]);
        if(n===3||n===6){
          const zone=pair==='01'?0:pair==='11'?1:2;
          assert.equal(await p.textContent('.cmp-state span'),'Sèrie '+(zone-(n===6?1:0)));
        }
        if(n===4)assert.equal(await p.locator('#components .lit').count(),[1,1,0,0,1][i]);
        if(n===2&&i===1)assert.equal(await p.locator('#components .lit').count(),2);
      }
      assert((await saved()).passed.includes(index));
      if(process.env.COMPARATOR_SCREEN)await p.screenshot({path:'../.proves-uno/comparator'+index+'.png'});
      await press('stop');
      assert(await next.isDisabled());
      assert.equal(await p.textContent('.cmp-state b'),'D2 – · D3 –');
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
