const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// PAIR_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=377;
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
    await click('pair-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+4).isDisabled());
    await catalog.nth(first).click();
    await p.click('.pair-meta button');
    assert(await p.isVisible('#pair-help'));
    await p.click('#pair-help button');
    assert(await p.isHidden('#pair-help'));
    const side=s=>p.click('[data-side='+s+']');
    const status=msg=>p.waitForFunction(msg=>document.querySelector('#truth [role=status]').textContent.includes(msg),msg);
    const send=async order=>{
      await p.fill('#serial-text',order);
      await click('serial-send');
    };
    const start=async()=>{
      await click('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
      assert(await p.isHidden('#upload')&&await p.isDisabled('#upload'));
      assert(await p.isHidden('#hex')&&!await p.getAttribute('#hex','href'));
    };
    const lit=()=>p.locator('#components .lit').count();
    for(let n=0;n<6;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS VI · PRÀCTICA 05/);
      const code={};
      for(const s of ['A','B']){
        await side(s);
        let source=await p.textContent('#sample');
        if(n<4)assert(source.trim().split('\n').every(line=>line.includes('//')));
        else{
          assert.equal(await p.inputValue('#sketch'),'');
          assert.equal(source,'');
          if(!process.env.PAIR_SOLUTIONS)continue;
          const name=['UnSolBoto','LlumDePas'][n-4]+s;
          source=fs.readFileSync(path.join(process.env.PAIR_SOLUTIONS,name,name+'.ino'),'utf8');
        }
        code[s]=source;
        await p.fill('#sketch',source);
      }
      if(!code.A)continue;
      if(n===0){
        await p.fill('#sketch',code.B.replace('radio.read()','falta()'));
        await side('A');
        await click('simulate');
        await p.waitForFunction(()=>document.querySelector('#errors').textContent.includes('Placa B'));
        assert.equal(await p.getAttribute('[data-side=B]','aria-pressed'),'true');
        assert(await p.isVisible('#advice'));
        assert.equal(await p.locator('#components.simulating').count(),0);
        await p.fill('#sketch',code.B.replace('{2,0,0,0,0,1}','{2,0,0,0,0,9}'));
        await start();
        await status('canal 1 de B');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code.B);
      }
      if(n===2){
        await p.fill('#sketch',code.B.replace('radio.write(ordre);',''));
        await start();
        await status('Envia 1');
        await send('1');
        await status('Falta una acció');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code.B);
      }
      for(const model of ['esp32','esp32v1']){
        await p.selectOption('.gpio-panel select',model);
        const info=await p.evaluate(()=>[state.boards.map(b=>b.type),circuitReport()]);
        assert.deepEqual(info,[[model,'proto400',model],[]]);
        await side('A');
        assert.equal(await p.inputValue('#sketch'),code.A);
        await start();
        if(n===0){
          await status('Esperant un segon');
          await click('simulate');
          await p.waitForFunction(()=>document.querySelector('#simulate').title==='Simula');
          await side('B');
          await click('step');
          await p.waitForTimeout(140);
          await click('simulate');
        }else{
          const orders=['','10','10','100','CCC','PP'][n];
          for(let k=0;k<orders.length;k++){
            if(n===3&&k>0){
              await status(k===1?'Talla l’enllaç':'Restableix l’enllaç');
              await p.click('.pair-link button');
            }
            await status('Envia '+orders[k]+' al monitor');
            if(model==='esp32')assert(!(await saved()).passed.includes(index));
            await send(orders[k]);
            if(n===5){
              await status('Espera que el LED');
              assert(await lit());
            }
          }
        }
        await status('Prova superada');
        assert.equal(!!(await lit()),n===0||n===4);
        const log=(await p.textContent('#serial-log')).trim().replaceAll('\r','');
        assert.equal(log,['','','1\n0','1\nSENSE RESPOSTA\n0','1\n0\n1','1\n0\n1\n0'][n]);
        assert((await saved()).passed.includes(index));
        if(n===3&&model==='esp32v1'){
          for(const s of ['A','B']){
            await side(s);
            const [download]=await Promise.all([p.waitForEvent('download'),click('gpio-ino')]);
            assert.equal(download.suggestedFilename(),'ESP_NOW_'+s+'.ino');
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
    console.error(errors,await p.locator('#truth').textContent(),await p.textContent('#errors'));
    throw e;
  }finally{await browser.close()}
})();
