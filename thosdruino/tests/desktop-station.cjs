const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// DESKTOP_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=365;
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const p=await browser.newPage({viewport:{width:1024,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(20000);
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
    await click('desktop-card');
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
      assert.match(await p.textContent('#lesson-index'),/LABS VI · PRÀCTICA 03/);
      let code=await p.textContent('#sample');
      if(n<4)assert(code.trim().split('\n').every(line=>line.includes('//')));
      else{
        assert.equal(await p.inputValue('#sketch'),'');
        assert.equal(code,'');
        if(!process.env.DESKTOP_SOLUTIONS)continue;
        const name=['AvisCalor','ZonesHumitat'][n-4];
        code=fs.readFileSync(path.join(process.env.DESKTOP_SOLUTIONS,name,name+'.ino'),'utf8');
      }
      if(n===0){
        await start(code.replace('0x3C','0x3D'));
        await status('0x3C');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await start(code.replace('HOLA','HALA'));
        await status('Revisa la pantalla');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===3){
        await start(code.replace('isnan(t) || isnan(h)','false'));
        await status('Desconnecta el sensor');
        await p.click('.disconnect');
        await status('Cal veure ERROR');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      const scenes=[
        [[22,50]],[[22,50],[30,50],[17,50]],[[22,50],[28,50],[28,73]],
        [[22,50],null,[19,64]],[[22,50],[28,50],[27,50],null,[32,50]],
        [[22,50],[22,39],[22,40],[22,60],[22,61],null,[22,45]]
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
        let last;
        for(let i=0;i<scenes.length;i++){
          const scene=scenes[i];
          if(i){
            await p.waitForSelector('.desktop-check button:visible');
            if(model==='esp32v1')await p.click('.desktop-check button');
            else if(!scene)await p.click('.disconnect');
            else{
              if(!scenes[i-1])await p.click('.disconnect');
              await p.locator('.desktop-sensor input').evaluateAll((nodes,values)=>nodes.forEach((node,j)=>{
                node.value=values[j];node.dispatchEvent(new Event('input'));
              }),scene);
            }
          }
          if(i===scenes.length-1)await status('✓ Prova superada');
          else await status((i+2)+'/'+scenes.length+' · ');
          const path=await p.getAttribute('#components [data-oled-image]','d');
          assert(path&&path!==last);
          assert.equal(await p.getAttribute('#truth [data-oled-image]','d'),path);
          last=path;
          if(i<scenes.length-1&&model==='esp32')assert(!(await saved()).passed.includes(index));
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
