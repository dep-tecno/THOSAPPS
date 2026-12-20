const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// VEHICLE_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=425;
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const p=await browser.newPage({viewport:{width:1024,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(120000);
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
    await click('vehicle-card');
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
      assert(await p.isVisible('#serial-send'));
    };
    const send=async order=>{
      await status('Envia '+order);
      await p.fill('#serial-text',order);
      await click('serial-send');
    };
    const action=async step=>{
      if(step==='F'||step==='P')return send(step);
      const name=typeof step==='number'?'Obstacle a '+step+' cm':step;
      await p.getByRole('button',{name,exact:true}).click();
    };
    for(let n=0;n<6;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS VII · PROJECTE 05/);
      const code={};
      for(const s of ['A','B']){
        await side(s);
        let source=await p.textContent('#sample');
        if(n<4)assert(source.trim().split('\n').every(line=>line.includes('//')));
        else{
          assert.equal(await p.inputValue('#sketch'),'');
          assert.equal(source,'');
          if(!process.env.VEHICLE_SOLUTIONS)continue;
          const name=['Fre','Radio'][n-4]+s;
          source=fs.readFileSync(path.join(process.env.VEHICLE_SOLUTIONS,name,name+'.ino'),'utf8');
        }
        code[s]=source;
        await p.fill('#sketch',source);
      }
      if(!code.A)continue;
      if([0,4,5].includes(n)){
        const key=n?'B':'A';
        await side(key);
        const [before,after,message]={
          0:['>= 200','>= 100','Repeteix'],
          4:['cm > 20','cm >= 20','motors han d’estar aturats'],
          5:['>= 600','>= 1000','després de 600']
        }[n];
        assert(code[key].includes(before));
        await p.fill('#sketch',code[key].replace(before,after));
        await start();
        if(n===4)for(const step of ['F',21,20])await action(step);
        if(n===5)for(const step of ['F',20,'Sense eco',40,'Talla l’enllaç'])await action(step);
        await status(message);
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await p.fill('#sketch',code[key]);
      }
      for(const model of ['esp32','esp32v1']){
        await p.selectOption('.gpio-panel select',model);
        const info=await p.evaluate(()=>[state.boards.map(b=>b.type),circuitReport(),state.components.map(c=>c.type)]);
        assert.deepEqual(info,[[model,'proto400',model],[],['l298n2','motor','motor','hc-sr04','supply5','resistor','resistor','resistor']]);
        await side('A');
        await start();
        const actions=[
          ['F','P'],['F','P'],[35,'Sense eco'],['F',25,'P'],
          ['F',21,20,'Sense eco',40,'P'],['F',20,'Sense eco',40,'Talla l’enllaç','P','Restableix l’enllaç','F','P']
        ][n];
        for(const step of actions){
          if(n===1&&step==='P'){
            await status('Envia P');
            assert.equal(await p.textContent('.wifi-network output'),'Rodes en marxa');
            await click('simulate');
            await p.waitForFunction(()=>document.querySelector('#simulate').title==='Simula');
            assert(await p.isDisabled('#serial-send'));
            await click('simulate');
          }
          if(step==='Restableix l’enllaç')assert.equal(await p.textContent('.wifi-network output'),'Motors aturats');
          await action(step);
        }
        await status('Prova superada');
        const rows=(await p.textContent('#serial-log')).trim().split(/\r?\n/);
        if(n<2)assert(rows.includes('F')&&rows.includes('P'));
        else{
          assert(rows.includes('80'));
          for(const d of actions.filter(s=>typeof s==='number'))assert(rows.includes(String(d)));
          if(n!==3)assert(rows.includes('0'));
        }
        assert.equal(await p.textContent('.wifi-network output'),'Motors aturats');
        assert((await saved()).passed.includes(index));
        if(n===3&&model==='esp32v1'){
          for(const s of ['A','B']){
            await side(s);
            const [download]=await Promise.all([p.waitForEvent('download'),click('gpio-ino')]);
            assert.equal(download.suggestedFilename(),'Vehicle_'+s+'.ino');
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
