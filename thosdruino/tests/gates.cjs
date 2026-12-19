// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// GATE_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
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
    old.parts.length=285;
    old.passed=[0,277,278,279,280,281,282,283];
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(()=>document.querySelector('#total').textContent==='7 de 219 parts superades');
    assert.equal((await saved()).parts.length,291);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('gates-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(289).isDisabled());
    await catalog.nth(285).click();
    const selects=p.locator('#truth select');
    const buttons=p.locator('#truth button');
    const predict=async values=>{
      assert.equal(await selects.count(),values.length);
      for(const [i,v] of [...values].entries())await selects.nth(i).selectOption(v);
    };
    const tryRow=async i=>buttons.nth(i).click();
    const checked=i=>p.waitForFunction(i=>document.querySelector('#truth table').rows[3].cells[i+1].dataset.ok==='true',i);
    const start=async code=>{
      await p.fill('#sketch',code);
      await press('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
    };
    const tables=['0001','0111','10','1110','0001','0111'];
    for(const [n,bits] of tables.entries()){
      const index=n+285;
      if(n)await p.selectOption('#stage',{index});
      const code=await p.textContent('#sample');
      const issues=await p.evaluate(()=>{
        const occupied=state.components.flatMap(c=>c.mount.holes).concat(state.wires.flatMap(w=>[w.from.pin,w.to.pin]));
        return [...circuitReport(),...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i)];
      });
      assert.deepEqual(issues,[]);
      if(n===0){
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
        const name=n===4?'DobleAutoritzacio':'AvisPortaOberta';
        const source=fs.readFileSync(path.join(process.env.GATE_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5){
          await start(source.replaceAll('delay(250)','delay(100)'));
          await tryRow(1);
          await p.waitForFunction(()=>document.querySelector('#truth [role=status]').textContent.includes('Calen 250 ms'));
          assert.equal(await p.locator('#truth tr:last-child [data-ok=true]').count(),0);
          await press('stop');
        }
        await start(source);
      }
      for(let i=0;i<bits.length;i++){
        await tryRow(i);
        await checked(i);
        if(i<bits.length-1)assert(!(await saved()).passed.includes(index));
      }
      if(process.env.GATE_SCREEN)await p.screenshot({path:'../.proves-uno/logic'+n+'.png'});
      assert((await saved()).passed.includes(index));
      assert.equal(await p.locator('#truth tr:nth-child(3) [data-ok=true]').count(),bits.length);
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
    assert.equal(exported.parts[287].prediction,'10');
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
