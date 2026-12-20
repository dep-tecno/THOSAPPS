const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// DIMMER_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=359;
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
    const click=id=>p.click('#'+id);
    p.on('dialog',d=>d.accept());
    await click('notebook');
    await p.fill('#owner','Prova');
    await p.click('#create button');
    const old=await saved();
    old.parts.length=first;
    old.passed=[0];
    old.parts[0].code='// esborrany antic';
    await p.setInputFiles('#book-file',{name:'old.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(1));
    await click('labs-six');
    await click('dimmer-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+4).isDisabled());
    await catalog.nth(first).click();
    const status=msg=>p.waitForFunction(msg=>document.querySelector('#truth [role=status]').textContent.includes(msg),msg);
    const start=async code=>{
      await p.fill('#sketch',code);
      await click('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
      assert(await p.isHidden('#upload')&&await p.isDisabled('#upload'));
      assert(await p.isHidden('#hex')&&!await p.getAttribute('#hex','href'));
    };
    for(let n=0;n<6;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS VI · PRÀCTICA 02/);
      let code=await p.textContent('#sample');
      if(n<4)assert(code.trim().split('\n').every(line=>line.includes('//')));
      else{
        assert.equal(await p.inputValue('#sketch'),'');
        assert.equal(code,'');
        if(!process.env.DIMMER_SOLUTIONS)continue;
        const name=['ReguladorInvers','TresNivells'][n-4];
        code=fs.readFileSync(path.join(process.env.DIMMER_SOLUTIONS,name,name+'.ino'),'utf8');
      }
      if(n===0){
        await start(code.replace('cursor = 34','cursor = 35'));
        await status('Llegeix el GPIO34');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===3){
        await start(code.replace('valor / 16','valor / 8'));
        await status('Prova el valor 2048');
        await p.click('.dimmer-stops [value="2048"]');
        await status('Revisa la sortida');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      const cases=[
        [[0,0],[2048,2048],[4095,4095]],
        [[0,0],[2047,0],[2048,255],[4095,255],[1024,0]],
        [[0,64],[2048,64],[4095,64]],
        [[0,0],[2048,128],[4095,255],[1024,64],[3072,192]],
        [[0,255],[2048,127],[4095,0],[3072,63],[1024,191]],
        [[0,0],[1023,0],[1024,96],[3071,96],[3072,255],[4095,255],[2048,96],[512,0]]
      ][n];
      for(const model of ['esp32','esp32v1']){
        const before=await p.inputValue('#sketch');
        await p.selectOption('.gpio-panel select',model);
        assert.equal(await p.inputValue('#sketch'),before);
        const info=await p.evaluate(()=>{
          const holes=state.components.flatMap(c=>c.mount.holes)
            .concat(state.wires.flatMap(w=>[w.from,w.to].filter(e=>e.id===state.boards[1].id).map(e=>e.pin)));
          return [state.boards[0].type,circuitReport(),holes.length-new Set(holes).size];
        });
        assert.deepEqual(info,[model,[],0]);
        await start(code);
        for(let i=0;i<cases.length;i++){
          const [raw,expected]=cases[i];
          if(i){
            const stop=p.locator('.dimmer-stops [value="'+raw+'"]');
            if(model==='esp32'&&await stop.count())await stop.click();
            else await p.click('.dimmer-test button');
          }
          if(i===cases.length-1)await status('✓ Prova superada');
          else await status('Prova el valor '+cases[i+1][0]+'.');
          assert.equal(await p.textContent('.dimmer-state b'),'GPIO34 · '+raw);
          assert.equal(await p.textContent('.dimmer-state span'),n?'PWM · '+expected+' / 255':'Sèrie · '+raw);
          if(!n)assert((await p.textContent('#serial-log')).split(/\s+/).includes(String(expected)));
          if(n)assert.equal(await p.locator('#components [data-lamp].lit').count(),expected?1:0);
        }
        assert((await saved()).passed.includes(index));
        if(n===3&&model==='esp32v1'){
          const [download]=await Promise.all([p.waitForEvent('download'),click('gpio-ino')]);
          assert.equal(fs.readFileSync(await download.path(),'utf8'),code);
          await p.reload();
          await p.waitForSelector('.gpio-panel select');
          assert.equal(await p.inputValue('.gpio-panel select'),model);
          assert.equal(await p.inputValue('#sketch'),code);
        }else await click('stop');
        console.log(model,index,'OK');
      }
    }
    assert.equal((await saved()).parts[0].code,old.parts[0].code);
    await click('from-code');
    await click('labs-one');
    await click('traffic-card');
    await catalog.first().click();
    assert(await p.isVisible('#upload')&&await p.isHidden('#gpio-ino'));
    await p.fill('#sketch',await p.textContent('#sample'));
    await click('simulate');
    await p.waitForSelector('#hex[href]');
    assert.match(await p.textContent('#build'),/Uno R3/);
    assert.deepEqual(errors,[]);
  }catch(e){
    console.error(errors,await p.locator('#truth').textContent(),await p.textContent('#errors'));
    throw e;
  }finally{await browser.close()}
})();
