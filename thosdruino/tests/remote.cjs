const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// REMOTE_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=431;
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
    await click('labs-two');
    await click('remote-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+6).isDisabled());
    await catalog.nth(first).click();
    const status=msg=>p.waitForFunction(msg=>document.querySelector('#truth [role=status]').textContent.includes(msg),msg);
    const start=async code=>{
      await p.fill('#sketch',code);
      await click('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
      assert(await p.isVisible('#upload')&&await p.isVisible('#hex[href]'));
      assert.match(await p.textContent('#build'),/Uno R3/);
    };
    const press=async key=>{
      await p.click('[data-nec="'+key+'"]');
      await p.waitForFunction(()=>!document.querySelector('[data-nec]').disabled||
        document.querySelector('#truth [role=status]').textContent.includes('Reinicia'));
    };
    for(let n=0;n<8;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS II · PRÀCTICA 11/);
      assert.deepEqual(await p.evaluate(()=>[state.boards[0].type,circuitReport(),state.components.map(c=>c.type)]),['uno',[],['ky022','traffic-light']]);
      let code=await p.textContent('#sample');
      if(n<6)assert(code.trim().split('\n').every(line=>line.includes('//')));
      else{
        assert.equal(await p.inputValue('#sketch'),'');
        assert.equal(code,'');
        if(!process.env.REMOTE_SOLUTIONS)continue;
        const name=n===6?'Reversible':'Clau';
        code=fs.readFileSync(path.join(process.env.REMOTE_SOLUTIONS,name,name+'.ino'),'utf8');
      }
      if(n===0||n===3||n===5){
        const [before,after,key,message]={
          0:['codi, HEX','codi, DEC','A','esperàvem 45'],
          3:['codi == 0x46','codi == 0x47','B','llums'],
          5:['flags & IRDATA_FLAGS_IS_REPEAT','false','a','una sola línia']
        }[n];
        assert(code.includes(before));
        await start(code.replace(before,after));
        await press(key);
        await status(message);
        assert(!(await saved()).passed.includes(index));
        await click('stop');
      }
      await start(code);
      if(n===0){
        await status('Prem A');
        await click('simulate');
        await p.waitForSelector('[data-nec]:disabled');
        await click('simulate');
      }
      const keys=['ABC','CAB','ACBC','BCAB','ABCACB','aCAAAAB','BaAABC','BABaCBACB'][n];
      for(const key of keys){
        await press(key);
        const msg=await p.textContent('#truth [role=status]');
        assert(!msg.includes('Reinicia'),msg);
      }
      await status('Prova superada');
      const lines=(await p.textContent('#serial-log')).trim().split(/\r?\n/);
      assert.deepEqual(lines,[...keys.toUpperCase()].map(k=>n===1?k:String(45+'ABC'.indexOf(k))));
      assert((await saved()).passed.includes(index));
      if(n===5){
        await p.reload();
        await p.waitForSelector('[data-nec]');
        assert.equal(await p.inputValue('#sketch'),code);
      }else await click('stop');
      console.log(index,'OK');
    }
    assert.equal((await saved()).parts[0].code,old.parts[0].code);
    assert.deepEqual(errors,[]);
  }catch(e){
    console.error(errors,await p.locator('#truth').innerText(),await p.textContent('#serial-log'),await p.textContent('#errors'));
    throw e;
  }finally{await browser.close()}
})();
