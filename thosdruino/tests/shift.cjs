const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// SHIFT_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=311;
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
    old.passed=[0,285,286,287,288,291,292,293,294,295,297,298,299,300,301,302,304,305,306,307,308,309];
    old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(19));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('shift-card');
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
    const next=p.locator('.shift-tools button');
    const inputs=p.locator('.shift-grid button');
    const checked=(n,total)=>p.waitForFunction(label=>document.querySelector('#truth .truth-value').textContent===label,n+' / '+total);
    for(let n=0;n<7;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 05/);
      const issues=await p.evaluate(async()=>{
        const {freeCircuit,uno}=await import('./lab/circuit.js');
        const free=freeCircuit(uno());
        const occupied=state.components.flatMap(c=>c.mount.holes.map(pin=>c.mount.boardId+pin))
          .concat(state.wires.flatMap(w=>[w.from.id+w.from.pin,w.to.id+w.to.pin]));
        const expected=free.devices.some(d=>d.type==='74hc595')?[...'ABCDEFGH']:[];
        return [...circuitReport(),...free.issues,...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i),
          ...expected.filter(key=>!free.paths.some(p=>p.chip?.key==='Q'+key))];
      });
      assert.deepEqual(issues,[]);
      let code=await p.textContent('#sample');
      const reject=async (bad,msg,select=false)=>{
        await start(bad);
        if(select){
          await status('Lectura correcta');
          await next.click();
        }
        await status(msg);
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      };
      if(n<5){
        assert(code.trim().split('\n').every(line=>line.includes('//')));
        assert(!((await p.inputValue('#sketch')).includes('digitalWrite')));
        if(n===0)await reject(code.replace('MSBFIRST','LSBFIRST'),'primer patró');
        if(n===1)await reject(code.replaceAll('delay(500)','delay(250)'),'500 ms');
        if(n===2)await reject(code.replace('0b11110000','0b00001111'),'Prepara 11110000');
        if(n===3)await reject(code.replace('pinMode(7, INPUT)','pinMode(7, OUTPUT)'),'D7 ha');
        if(n===4)await reject(code.replace('0b10000101','0b10100001'),'Revisa els vuit',true);
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.SHIFT_SOLUTIONS)continue;
        const name=n===5?'LlumViatgera':'CopiarEntrades';
        code=fs.readFileSync(path.join(process.env.SHIFT_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5)await reject(code.replace('delay(250)','delay(100)'),'250 ms');
        else await reject(code.replace('MSBFIRST','LSBFIRST'),'Comprova l’ordre',true);
      }
      await start(code);
      if([3,4,6].includes(n)){
        const masks=n===3?[0,128,64,192]:n===4?[0,133,5,129,132,197,161]:[0,1,2,4,8,16,32,64,128,165,255];
        for(const [i,mask] of masks.entries()){
          if(i){
            assert(!(await saved()).passed.includes(index));
            if(n===3&&i===1){
              const pt=await p.locator('[data-switch="H"]').evaluate(el=>{
                const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];
              });
              await p.mouse.click(...pt);
            }else if(n===6&&i===1)await inputs.last().click();
            else await next.click();
          }
          await checked(i+1,masks.length);
          const expected=n===6?mask.toString(2).split('1').length-1:n===4?Number(mask===133):Number(!!(mask&128));
          assert.equal(await p.locator('#components .lit').count(),expected);
          if(n===6){
            const active=await p.evaluate(()=>state.components.filter(c=>c.type==='led')
              .sort((a,b)=>a.x-b.x).map(c=>Number(!!document.querySelector('#comp-'+c.id+' .lit'))).join(''));
            assert.equal(active,mask.toString(2).padStart(8,'0'));
          }
        }
      }else if(n===2){
        await status('Pas 1');
        assert.equal(await p.locator('.shift-grid b').allTextContents().then(c=>c.slice(-16).join('')),'1111000000001111');
      }
      await status('Comprovació completada');
      assert((await saved()).passed.includes(index));
      if(process.env.SHIFT_SCREEN)await p.screenshot({path:'../.proves-uno/shift'+index+'.png'});
      await press('stop');
      if([3,4,6].includes(n))assert(await inputs.first().isDisabled());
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
