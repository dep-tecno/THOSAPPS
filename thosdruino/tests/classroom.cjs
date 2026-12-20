const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// CLASSROOM_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=401;
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const p=await browser.newPage({viewport:{width:1024,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(45000);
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
    await click('labs-seven');
    await click('classroom-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+4).isDisabled());
    await catalog.nth(first).click();
    const side=s=>p.click('[data-side='+s+']');
    const status=msg=>p.waitForFunction(msg=>document.querySelector('#truth [role=status]').textContent.includes(msg),msg);
    const start=async()=>{
      await click('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
      assert(await p.isHidden('#upload')&&await p.isDisabled('#upload'));
      assert(await p.isHidden('#hex')&&!await p.getAttribute('#hex','href'));
      assert(await p.isHidden('#serial-send'));
    };
    const next=p.locator('.classroom .desktop-check button');
    for(let n=0;n<6;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS VII · PROJECTE 01/);
      const code={};
      for(const s of ['A','B','C']){
        await side(s);
        let source=await p.textContent('#sample');
        if(n<4)assert(source.trim().split('\n').every(line=>line.includes('//')));
        else{
          assert.equal(await p.inputValue('#sketch'),'');
          assert.equal(source,'');
          if(!process.env.CLASSROOM_SOLUTIONS)continue;
          const name=['Absent','Contrast'][n-4]+s;
          source=fs.readFileSync(path.join(process.env.CLASSROOM_SOLUTIONS,name,name+'.ino'),'utf8');
        }
        code[s]=source;
        await p.fill('#sketch',source);
      }
      if(!code.A)continue;
      if(n===0){
        await p.fill('#sketch','');
        await side('A');
        await click('simulate');
        assert.match(await p.textContent('#errors'),/A, B i C/);
        await p.fill('#sketch','void setup() {oops} void loop() {}');
        await side('A');
        await click('simulate');
        await p.waitForFunction(()=>document.querySelector('#errors').textContent.includes('Placa C'));
        assert.equal(await p.inputValue('#sketch'),'void setup() {oops} void loop() {}');
      }
      if(n<3){
        const errors=[
          [code.C.replace('aula2026','diferent'),'no coincideixen'],
          [code.C.replace('byte(2)','byte(1)'),'paquet de C'],
          [code.C.replace('byte(t)','byte(45)'),'lectura nova']
        ];
        await p.fill('#sketch',errors[n][0]);
        await start();
        await status(errors[n][1]);
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code.C);
      }
      if(n===4){
        await side('A');
        await p.fill('#sketch',code.A.replaceAll('>= 5000','>= 3000'));
        await start();
        await status('Correcte.');
        await next.click();
        await status('massa aviat');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code.A);
      }
      for(const model of ['esp32','esp32v1']){
        await p.selectOption('.gpio-panel select',model);
        const info=await p.evaluate(()=>[state.boards.filter(b=>b.type.startsWith('esp32')).map(b=>b.type),circuitReport(),state.components.map(c=>c.type)]);
        assert.deepEqual(info,[[model,model,model],[],['oled','dht11','dht11']]);
        await side('A');
        await start();
        if(n===0){
          const zoom=await p.evaluate(()=>state.view.s);
          await p.click('.classroom-view button:last-child');
          assert(await p.evaluate(()=>state.view.s)>zoom);
          await p.click('.classroom-view button:first-child');
        }
        for(let j=0;j<[0,0,2,2,4,3][n];j++){
          await status('Correcte.');
          if(n===4)assert.equal(await next.textContent(),['Talla B','Recupera B','Talla C','Recupera C'][j]);
          await next.click();
          await p.waitForFunction(()=>!document.querySelector('.classroom p').textContent.includes('Correcte.'));
        }
        await status('Prova superada');
        assert(await p.locator('.classroom [data-oled-image]').getAttribute('d'));
        assert((await saved()).passed.includes(index));
        if(n===3&&model==='esp32v1'){
          for(const s of ['A','B','C']){
            await side(s);
            const [download]=await Promise.all([p.waitForEvent('download'),click('gpio-ino')]);
            assert.equal(download.suggestedFilename(),'Aula_'+s+'.ino');
            assert.equal(fs.readFileSync(await download.path(),'utf8'),code[s]);
          }
          await p.reload();
          await p.waitForSelector('.gpio-panel select');
          assert.equal(await p.inputValue('.gpio-panel select'),model);
          assert.equal(await p.inputValue('#sketch'),code.C);
          await side('B');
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
