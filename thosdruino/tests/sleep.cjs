const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// SLEEP_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=395;
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const p=await browser.newPage({viewport:{width:1024,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(40000);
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
    await click('sleep-card');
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
      assert.match(await p.textContent('#lesson-index'),/LABS VI · PRÀCTICA 08/);
      let code=await p.textContent('#sample');
      if(n<4)assert(code.trim().split('\n').every(line=>line.includes('//')));
      else{
        assert.equal(await p.inputValue('#sketch'),'');
        assert.equal(code,'');
        if(!process.env.SLEEP_SOLUTIONS)continue;
        const name=['RecordHumitat','ReposAMida'][n-4];
        code=fs.readFileSync(path.join(process.env.SLEEP_SOLUTIONS,name,name+'.ino'),'utf8');
      }
      if(n===0){
        await start(code.replace('esp_light_sleep_start();','delay(2000);'));
        await status('Falta entrar en repòs');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await start(code.replace('2000000ULL','3000000ULL'));
        await status('Revisa el temporitzador');
        await click('stop');
        await start(code);
        await p.waitForFunction(()=>document.querySelector('.sleep-clock').textContent.includes('En repòs'));
        await click('simulate');
        await p.waitForFunction(()=>document.querySelector('.sleep-clock').textContent.includes('Pausa'));
        const clock=await p.textContent('.sleep-clock');
        const line=code.split('\n').findIndex(s=>s.includes('esp_light_sleep_start();'))+1;
        assert.equal(await p.textContent('#trace-brief'),'Línia '+line);
        await p.waitForTimeout(750);
        assert.equal(await p.textContent('.sleep-clock'),clock);
        await click('step');
        await p.waitForFunction(()=>document.querySelector('.sleep-clock').textContent.includes('1 despertar'));
        await click('restart');
        await p.waitForFunction(()=>document.querySelector('.sleep-clock').textContent.includes('0 despertars'));
        await click('stop');
      }
      if(n===1){
        await start(code.replace('int(t)','22'));
        await status('Revisa la línia');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===5){
        await start(code.replace('timer_wakeup(temps)','timer_wakeup(2000000ULL)'));
        await status('Revisa el temporitzador');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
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
        await status('Prova superada');
        const rows=(await p.textContent('#serial-log')).trim().split(/\r?\n/);
        if(n===0)assert.deepEqual(rows.slice(0,2),['DESPERT','DESPERT']);
        if(n===1){
          assert.deepEqual(rows.slice(0,2),['22','28']);
          await p.uncheck('.logger-controls input[type=checkbox]');
          await p.locator('.logger-controls input[type=range]').press('End');
          await p.waitForFunction(()=>document.querySelector('#serial-log').textContent.includes('50\r\n'));
        }
        if(n===2||n===3)assert.deepEqual(rows.slice(0,2),['1 22','2 28']);
        if(n===3)assert.deepEqual(await p.locator('.sleep-blocks span').allTextContents(),
          ['2 s × 4 = 8 s · 4 mostres','4 s × 2 = 8 s · 2 mostres']);
        if(n===4)assert.equal(rows[2].split(' ')[2],rows[1].split(' ')[1]);
        if(n===5)assert.deepEqual(rows.slice(0,5).map(r=>r.split(' ')[1]),['4','2','2','4','4']);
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
