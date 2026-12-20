const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// GPIO_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=353;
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
    await click('gpio-card');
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
      assert.match(await p.textContent('#lesson-index'),/LABS VI · PRÀCTICA 01/);
      let code=await p.textContent('#sample');
      if(n<4)assert(code.trim().split('\n').every(line=>line.includes('//')));
      else{
        assert.equal(await p.inputValue('#sketch'),'');
        assert.equal(code,'');
        if(!process.env.GPIO_SOLUTIONS)continue;
        const name=['LlumRepos','DuesPulsacions'][n-4];
        code=fs.readFileSync(path.join(process.env.GPIO_SOLUTIONS,name,name+'.ino'),'utf8');
      }
      if(n===0){
        await p.fill('#sketch','void setup() { error }');
        await click('simulate');
        await p.waitForFunction(()=>document.querySelector('#errors').textContent.length>0);
        assert(await p.isDisabled('#upload')&&await p.isHidden('#hex')&&await p.isDisabled('#restart'));
        await start(code.replace('led = 18','led = 17'));
        await status('sortida');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===2){
        await start(code.replace('INPUT_PULLUP','INPUT'));
        await status('Configura el GPIO19');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===3){
        await start(code.replace('premut && !abans','premut'));
        await status('Prem i mantén');
        await p.focus('.gpio-panel button');
        await p.keyboard.down('Space');
        await status('canvis de més');
        await p.keyboard.up('Space');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      for(const model of ['esp32','esp32v1']){
        const before=await p.inputValue('#sketch');
        await p.selectOption('.gpio-panel select',model);
        assert.equal(await p.inputValue('#sketch'),before);
        const info=await p.evaluate(()=>[state.boards[0].type,BOARDS[state.boards[0].type].pins.length,circuitReport()]);
        assert.deepEqual(info,[model,model==='esp32'?38:30,[]]);
        await start(code);
        if(n>=2){
          for(let j=0;j<(n===5?4:2);j++){
            await status('Prem i mantén');
            const b=await p.locator(j%2?'.gpio-panel button':'#components [data-switch]').boundingBox();
            await p.mouse.move(b.x+b.width/2,b.y+b.height/2);
            await p.mouse.down();
            await status('Deixa anar');
            await p.mouse.up();
            await status('Espera');
          }
        }
        await status('✓ Prova superada');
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
