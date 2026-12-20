const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// CLOCK_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=318;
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
    old.passed=[0,285,286,287,288,291,292,293,294,295,297,298,299,300,301,302,304,305,306,307,308,309,311,312,313,314,315,316];
    old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(24));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('clock-card');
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
    const button=p.locator('.clock-info button');
    const choices=p.locator('.clock-experiment button');
    const active=()=>p.locator('.clock-steps .on').textContent();
    const readings=[];
    for(let n=0;n<7;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 06/);
      const issues=await p.evaluate(async()=>{
        const {freeCircuit,uno}=await import('./lab/circuit.js');
        const free=freeCircuit(uno());
        const occupied=state.components.flatMap(c=>c.mount.holes.map(pin=>c.mount.boardId+pin))
          .concat(state.wires.flatMap(w=>[w.from.id+w.from.pin,w.to.id+w.to.pin]));
        const expected=free.devices.some(d=>d.type==='cd4017')?[...'0123456789']:[];
        return [...circuitReport(),...free.issues,...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i),
          ...expected.filter(key=>!free.paths.some(p=>p.chip?.key==='Q'+key))];
      });
      assert.deepEqual(issues,[]);
      let code=await p.textContent('#sample');
      const reject=async (bad,msg,pressButton=false)=>{
        await start(bad);
        if(pressButton){await status('Ara prem');await button.click()}
        await status(msg);
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      };
      if(n<5){
        assert(code.trim().split('\n').every(line=>line.includes('//')));
        assert(!((await p.inputValue('#sketch')).includes('digitalWrite')));
        if(n===0)await reject(code.replace('3, nivell','3, !nivell'),'Copia el nivell');
        if(n===1)await reject(code.replace('2, HIGH,','2, LOW,'),'Mesura HIGH');
        if(n===2)await reject(code.replace('(alt + baix)','alt'),'Suma HIGH');
        if(n===3)await reject(code.replace('INPUT_PULLUP','INPUT'),'INPUT_PULLUP');
        if(n===4)await reject(code.replace('5, LOW','5, HIGH'),'Revisa INH');
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.CLOCK_SOLUTIONS)continue;
        const name=n===5?'SequenciaPausa':'ComptadorReinici';
        code=fs.readFileSync(path.join(process.env.CLOCK_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5)await reject(code.replace('5, premut','4, premut'),'Revisa INH',true);
        else await reject(code.replace('4, premut','4, LOW'),'Revisa RESET',true);
      }
      if(n===2){
        for(const [i,expected] of [208,374,823].entries()){
          if(i)await choices.nth(i).click();
          await start(code);
          assert(await choices.first().isDisabled());
          await status(i===2?'Comprovació completada':(i+1)+' de 3');
          const ms=Number(await choices.nth(i).getAttribute('data-ms'));
          assert(Math.abs(ms-expected)<=2);
          readings.push(ms);
          if(i<2){
            assert(!(await saved()).passed.includes(index));
            await press('stop');
            assert(await choices.first().isEnabled());
          }
        }
        console.log('Periods (ms)',readings);
      }else await start(code);
      if([3,5,6].includes(n)){
        await status('Ara prem');
        if(n===3){
          const pt=await p.evaluate(()=>{
            const r=document.getElementById('comp-'+state.components.find(c=>c.type==='button').id).getBoundingClientRect();
            return [r.left+r.width/2,r.top+r.height/2];
          });
          await p.mouse.click(...pt);
        }else await button.click();
        await status('Mantén D7');
        const held=n===3?null:await active();
        await status('Deixa anar D7 per continuar');
        assert(!(await saved()).passed.includes(index));
        if(n===3)assert.equal(await p.locator('#components .lit').count(),0);
        else{
          assert.equal(await active(),held);
          assert.equal(held==='Q0',n===6);
          assert.equal(await p.locator('#components .lit').count(),1);
          await p.waitForFunction(()=>document.querySelector('.clock-panel .truth-value').textContent==='LOW');
          await p.waitForFunction(()=>document.querySelector('.clock-panel .truth-value').textContent==='HIGH');
        }
        if(process.env.CLOCK_SCREEN)await p.screenshot({path:'../.proves-uno/held'+index+'.png'});
        await button.click();
      }
      await status('Comprovació completada');
      if(n===1)assert.match(await p.textContent('.clock-info span'),/13[89] ms/);
      assert((await saved()).passed.includes(index));
      assert((await p.getAttribute('.clock-panel path','d')).includes(' H'));
      if(process.env.CLOCK_SCREEN)await p.screenshot({path:'../.proves-uno/clock'+index+'.png'});
      await press('stop');
      assert.equal(await p.getAttribute('.clock-panel path','d'),null);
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
    await p.selectOption('#stage',{index:first+2});
    assert.deepEqual(await choices.evaluateAll(bs=>bs.map(b=>Number(b.dataset.ms))),readings);
    assert.equal(await choices.last().getAttribute('aria-pressed'),'true');
    assert.equal(await p.evaluate(()=>state.components.find(c=>c.clockPart==='c').value),'22µF');
    await p.fill('#sketch','void setup() {} void loop() {}');
    assert.deepEqual((await saved()).parts[first+2].clockExperiment.readings,[null,null,null]);
    await p.selectOption('#stage',{index:0});
    assert(await p.isHidden('#truth'));
    assert.equal(await p.inputValue('#sketch'),old.parts[0].code);
    assert.deepEqual(errors,[]);
  }catch(e){
    console.log(await p.textContent('#errors'),await p.innerText('#truth'));
    throw e;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
