const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// INBOX_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=413;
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
    await click('inbox-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+4).isDisabled());
    await catalog.nth(first).click();
    await p.click('[popovertarget=pair-help]');
    assert(await p.isVisible('#pair-help'));
    await p.click('#pair-help button');
    assert(await p.isHidden('[data-side=C]'));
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
    const motion=()=>click('mail-motion'),action=()=>click('mail-action');
    for(let n=0;n<6;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS VII · PROJECTE 03/);
      const code={};
      for(const s of ['A','B']){
        await side(s);
        let source=await p.textContent('#sample');
        if(n<4)assert(source.trim().split('\n').every(line=>line.includes('//')));
        else{
          assert.equal(await p.inputValue('#sketch'),'');
          assert.equal(source,'');
          if(!process.env.INBOX_SOLUTIONS)continue;
          const name=['Unic','Cua'][n-4]+s;
          source=fs.readFileSync(path.join(process.env.INBOX_SOLUTIONS,name,name+'.ino'),'utf8');
        }
        code[s]=source;
        await p.fill('#sketch',source);
      }
      if(!code.A)continue;
      if([0,2,4].includes(n)){
        const key=n?'A':'B';
        await side(key);
        const [before,after,message]={
          0:["radio.write('M');","radio.write('X');",'Revisa el byte'],
          2:['byte(id)','byte(9)','mateix byte'],
          4:['if (id != ultim)','if (true)','línia de més']
        }[n];
        assert(code[key].includes(before));
        await p.fill('#sketch',code[key].replace(before,after));
        await start();
        if(n===4)await action();
        await motion();
        await status(message);
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code[key]);
      }
      for(const model of ['esp32','esp32v1']){
        await p.selectOption('.gpio-panel select',model);
        const info=await p.evaluate(()=>[state.boards.map(b=>b.type),circuitReport(),state.components.map(c=>c.type)]);
        assert.deepEqual(info,[[model,'proto400',model],[],['supply5','pir','led','resistor']]);
        await side('A');
        await start();
        if(n>=3)await action();
        await motion();
        await p.waitForFunction(()=>document.querySelector('.wifi-network span').textContent.includes('Moviment'));
        if(n===0){
          await click('simulate');
          await p.waitForFunction(()=>document.querySelector('#simulate').title==='Simula');
          assert(await p.isDisabled('#mail-motion'));
          await click('simulate');
        }
        if(n===1||n>=4)await motion();
        if(n===5)await p.getByRole('button',{name:'Restableix l’enllaç',exact:true}).click();
        await status('Prova superada');
        const rows=(await p.textContent('#serial-log')).trim().split(/\r?\n/);
        assert.deepEqual(rows,[['MOVIMENT'],['AVIS 1','AVIS 2'],['AVIS 1'],['AVIS 1','AVIS 1'],['AVIS 1','AVIS 2'],['AVIS 1','AVIS 2']][n]);
        assert((await saved()).passed.includes(index));
        if(n===3&&model==='esp32v1'){
          for(const s of ['A','B']){
            await side(s);
            const [download]=await Promise.all([p.waitForEvent('download'),click('gpio-ino')]);
            assert.equal(download.suggestedFilename(),'Bustia_'+s+'.ino');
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
