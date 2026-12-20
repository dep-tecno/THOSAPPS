const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// BLE_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=383;
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const p=await browser.newPage({viewport:{width:1024,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(18000);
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
    await click('ble-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+4).isDisabled());
    await catalog.nth(first).click();
    await p.click('.ble-meta button');
    assert(await p.isVisible('#ble-help'));
    await p.click('#ble-help button');
    assert(await p.isHidden('#ble-help'));
    const status=msg=>p.waitForFunction(msg=>document.querySelector('#truth [role=status]').textContent.includes(msg),msg);
    const button=value=>p.locator('[data-ble="'+value+'"]');
    const start=async code=>{
      await p.fill('#sketch',code);
      await click('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
      assert(await p.isHidden('#upload')&&await p.isDisabled('#upload'));
      assert(await p.isHidden('#hex')&&!await p.getAttribute('#hex','href'));
    };
    const lit=()=>p.locator('#components .lit').count();
    const read=()=>p.textContent('.ble-read output');
    const send=async order=>{
      const key=order==='+'||order==='-'?'connect':order==='?'?'read':order;
      await p.waitForFunction(key=>document.querySelector('[data-ble="'+key+'"]')?.hasAttribute('data-next'),key);
      await button(key).click();
    };
    for(let n=0;n<6;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS VI · PRÀCTICA 06/);
      assert(await p.isHidden('#pair-tabs'));
      let code=await p.textContent('#sample');
      if(n<4)assert(code.trim().split('\n').every(line=>line.includes('//')));
      else{
        assert.equal(await p.inputValue('#sketch'),'');
        assert.equal(code,'');
        if(!process.env.BLE_SOLUTIONS)continue;
        const name=['FiltraLesOrdres','ApagadaPerDesconnexio'][n-4];
        code=fs.readFileSync(path.join(process.env.BLE_SOLUTIONS,name,name+'.ino'),'utf8');
      }
      if(n===0){
        await start(code.replace('b1000001','b1000009'));
        await status('UUID del servei');
        assert(await button('connect').isDisabled());
        await click('stop');
        await start(code.replace('PROPERTY_READ','PROPERTY_WRITE'));
        await status('permís PROPERTY_READ');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===1){
        await start(code.replace('digitalWrite(18, dada','digitalWrite(4, dada'));
        await send('+');await send('1');
        await status('LED ha de quedar encès');
        assert(!(await lit())&&!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===2){
        await start(code.replace('estat->setValue(dada);','estat->setValue("0");'));
        await send('+');await send('1');await send('?');
        await status('ESTAT ha de retornar 1');
        assert.equal(await read(),'Estat · 0');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===3){
        await start(code.replace('    BLEDevice::startAdvertising();','    delay(10);'));
        await send('+');await send('1');await send('-');
        await status('Torna a anunciar');
        assert(await button('connect').isDisabled());
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      for(const model of ['esp32','esp32v1']){
        await p.selectOption('.gpio-panel select',model);
        const info=await p.evaluate(()=>[state.boards.map(b=>b.type),circuitReport(),state.components.map(c=>c.type)]);
        assert.deepEqual(info,[[model,'proto400'],[],['led','resistor']]);
        await start(code);
        await status('Prem Connecta');
        assert.equal(await p.textContent('.ble-device span'),'THOS-LED');
        assert.equal(await button('1').count(),n===0?0:1);
        assert.equal(await button('read').count(),n===1?0:1);
        if(n)assert(await button('1').isDisabled());
        if(n===1){
          await click('simulate');
          await p.waitForFunction(()=>document.querySelector('#simulate').title==='Simula');
          assert(await button('connect').isDisabled());
          await click('simulate');
        }
        let on=false,k=0;
        const sequence=['+?','+10','+1?0?','+1-+?0?','+1?X?0?X?','+1-+?1?0?'][n];
        for(const [j,key] of [...sequence].entries()){
          if(model==='esp32')assert(!(await saved()).passed.includes(index));
          await send(key);
          if(j===sequence.length-1)await status('Prova superada');
          else await status('· '+(j+2)+'/'+sequence.length);
          if(key==='1'||key==='0'||key==='-'&&n===5)on=key==='1';
          assert.equal(!!(await lit()),on);
          if(n===5&&j===1){
            await button('read').click();
            await p.waitForFunction(()=>document.querySelector('.ble-read output').textContent==='Estat · 1');
          }
          if(key==='?')assert.equal(await read(),'Estat · '+['0','','10','10','1E0E','010'][n][k++]);
          if(key==='-'||key==='+'&&n!==1)assert.equal(await read(),'Estat · —');
          if(key==='-')assert(await button('read').isDisabled()&&await button('1').isDisabled());
        }
        assert((await saved()).passed.includes(index));
        if(n===3&&model==='esp32v1'){
          const [download]=await Promise.all([p.waitForEvent('download'),click('gpio-ino')]);
          assert.equal(download.suggestedFilename(),'ESP32_BLE_4.ino');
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
