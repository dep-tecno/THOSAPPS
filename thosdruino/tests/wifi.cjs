const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// WIFI_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=389;
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const p=await browser.newPage({viewport:{width:1024,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(24000);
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
    await click('wifi-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+4).isDisabled());
    await catalog.nth(first).click();
    await p.click('.wifi-meta button');
    assert(await p.isVisible('#wifi-help'));
    await p.click('#wifi-help button');
    const side=s=>p.click('[data-side='+s+']');
    const status=msg=>p.waitForFunction(msg=>document.querySelector('#truth [role=status]').textContent.includes(msg),msg);
    const log=()=>p.textContent('#serial-log');
    const start=async()=>{
      await click('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
      assert(await p.isHidden('#upload')&&await p.isDisabled('#upload'));
      assert(await p.isHidden('#hex')&&!await p.getAttribute('#hex','href'));
      assert(await p.isHidden('#serial-send'));
    };
    const slider=p.locator('.wifi-sensor input');
    for(let n=0;n<6;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS VI · PRÀCTICA 07/);
      const code={};
      for(const s of ['A','B']){
        await side(s);
        let source=await p.textContent('#sample');
        if(n<4)assert(source.trim().split('\n').every(line=>line.includes('//')));
        else{
          assert.equal(await p.inputValue('#sketch'),'');
          assert.equal(source,'');
          if(!process.env.WIFI_SOLUTIONS)continue;
          const name=['MaximHumitat','AvisDePerdua'][n-4]+s;
          source=fs.readFileSync(path.join(process.env.WIFI_SOLUTIONS,name,name+'.ino'),'utf8');
        }
        code[s]=source;
        await p.fill('#sketch',source);
      }
      if(!code.A)continue;
      if(n<3){
        const errors=[
          [code.B.replace('thos2026','diferent'),'no coincideixen'],
          [code.B.replace('4210','4209'),'port UDP 4210 a les dues'],
          [code.B.replace('byte(t)','byte(45)'),'Revisa els bytes']
        ];
        await p.fill('#sketch',errors[n][0]);
        await start();
        await status(errors[n][1]);
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code.B);
      }
      if(n===2){
        await side('A');
        await p.fill('#sketch',code.A.replace('numero == ultim','false'));
        await start();
        await status('Prem Duplica');
        await click('wifi-action');
        await status('Esperàvem REPETIT');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code.A);
      }
      if(n===3){
        await p.fill('#sketch',code.B.replace('WiFi.reconnect();','delay(10);'));
        await start();
        await status('Prem Talla Wi-Fi');
        await click('wifi-action');
        await status('Prem Restableix');
        await click('wifi-action');
        await status('tornar a demanar la connexió');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code.B);
      }
      for(const model of ['esp32','esp32v1']){
        await p.selectOption('.gpio-panel select',model);
        const info=await p.evaluate(()=>[state.boards.map(b=>b.type),circuitReport(),state.components.map(c=>c.type)]);
        assert.deepEqual(info,[[model,'proto400',model],[],['dht11']]);
        await side('A');
        assert.equal(await p.inputValue('#sketch'),code.A);
        await start();
        if(n===1){
          await status('Canvia la temperatura');
          await click('simulate');
          await p.waitForFunction(()=>document.querySelector('#simulate').title==='Simula');
          assert(await slider.isDisabled());
          await side('B');
          await click('simulate');
          await p.waitForSelector('.wifi-sensor input:enabled');
          await slider.press('End');
          assert.equal(await slider.inputValue(),'50');
        }
        if(n===2||n===4){
          await status('Prem Duplica');
          await click('wifi-action');
          await status(n===2?'Còpia detectada':'Baixa la humitat');
          if(n===4){
            await slider.press('Home');
            await status('Puja la humitat');
            await slider.press('End');
          }
        }
        if(n===3||n===5){
          await status('Prem Talla Wi-Fi');
          await click('wifi-action');
          await status(n===3?'Sense cobertura':'Esperant quatre');
          assert(await p.isDisabled('#wifi-action'));
          await slider.press('End');
          await status('Prem Restableix');
          if(n===5)assert.equal((await log()).split('SENSE DADES').length,2);
          assert.equal((await log()).trim().split('\n').filter(line=>/^\d/.test(line)).length,1);
          await click('wifi-action');
          await status('Connexió recuperada');
        }
        if(n&&model==='esp32')assert(!(await saved()).passed.includes(index));
        await status('Prova superada');
        const rows=(await log()).trim().replaceAll('\r','').split('\n');
        assert.deepEqual(rows,[['CONNECTAT'],['22','50'],['1 22','REPETIT','2 22'],['1 22','2 50'],
          ['1 50 50','REPETIT','2 20 50','3 90 90'],['1 22','SENSE DADES','2 50']][n]);
        assert((await saved()).passed.includes(index));
        if(n===3&&model==='esp32v1'){
          for(const s of ['A','B']){
            await side(s);
            const [download]=await Promise.all([p.waitForEvent('download'),click('gpio-ino')]);
            assert.equal(download.suggestedFilename(),'WiFi_'+s+'.ino');
            assert.equal(fs.readFileSync(await download.path(),'utf8'),code[s]);
          }
          await p.reload();
          await p.waitForSelector('.gpio-panel select');
          assert.equal(await p.inputValue('.gpio-panel select'),model);
          assert.equal(await p.inputValue('#sketch'),code.B);
          await side('A');
          assert.equal(await p.inputValue('#sketch'),code.A);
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
    console.error(errors,await p.locator('#truth').innerText(),await p.textContent('#serial-log'),await p.textContent('#errors'));
    throw e;
  }finally{await browser.close()}
})();
