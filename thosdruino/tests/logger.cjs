const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// LOGGER_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=371;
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
    await click('logger-card');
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
      assert.match(await p.textContent('#lesson-index'),/LABS VI · PRÀCTICA 04/);
      let code=await p.textContent('#sample');
      if(n<4)assert(code.trim().split('\n').every(line=>line.includes('//')));
      else{
        assert.equal(await p.inputValue('#sketch'),'');
        assert.equal(code,'');
        if(!process.env.LOGGER_SOLUTIONS)continue;
        const name=['AmplitudTermica','HistorialHumitat'][n-4];
        code=fs.readFileSync(path.join(process.env.LOGGER_SOLUTIONS,name,name+'.ino'),'utf8');
      }
      if(n===0){
        await start(code.replace('>= 2000','>= 3000'));
        await status('Falta una lectura');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
        await start(code.replace('int(t)','22'));
        await status('Revisa la línia');
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      if(n===3){
        await start(code.replace('Serial.println();','Serial.println(); delay(4000);'));
        await status('Escriu R al monitor');
        await p.fill('#serial-text','R');
        await click('serial-send');
        await status('Consulta correcta');
        await status('Falta una lectura');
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
        const send=async value=>{
          await p.fill('#serial-text',value);
          await click('serial-send');
        };
        if(n===3||n===5){
          const command=n===3?'R':'H';
          await status('Escriu '+command+' al monitor');
          await send('X');
          await p.waitForTimeout(200);
          if(model==='esp32')assert(!(await saved()).passed.includes(index));
          await send(command);
          await status('Consulta correcta');
          if(model==='esp32')assert(!(await saved()).passed.includes(index));
        }else assert(await p.isHidden('#serial-send'));
        await status('Prova superada');
        const rows=(await p.textContent('#serial-log')).trim().split(/\r?\n/);
        const readings=rows.filter(s=>/^\d/.test(s)).map(s=>s.split(' ').map(Number));
        assert.deepEqual(readings.slice(0,4).map(r=>r[0]),[2,4,6,8]);
        const [a,b,c,d]=readings;
        if(n===1||n===4){
          assert.deepEqual(d.slice(2,4),[b[1],c[1]]);
          if(n===4)assert.equal(d[4],c[1]-b[1]);
        }
        if(n===2){
          assert.deepEqual(a,[2,-1,-1,22]);
          assert.deepEqual(d.slice(1),[b[3],c[3],21]);
        }
        if(n===3||n===5){
          const k=rows.findIndex(s=>/^[RH]/.test(s));
          assert(k>=4&&k<rows.length-1);
          const trio=rows.slice(k-3,k).map(s=>Number(s.split(' ')[1]));
          const expected=n===3?['R',...trio]:['H',...trio,Math.floor(trio.reduce((x,y)=>x+y)/3)];
          assert.equal(rows[k],expected.join(' '));
        }
        if(n===0){
          await p.uncheck('.logger-controls input[type=checkbox]');
          await p.locator('.logger-controls input[type=range]').press('End');
          await p.waitForFunction(()=>document.querySelector('#serial-log').textContent.includes(' 50\r\n'));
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
