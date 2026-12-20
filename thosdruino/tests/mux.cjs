const totals=require('./notebook-counts.cjs');
// From THOSAPPS, run with AVR_TGZ pointing to the local AVR-GCC archive.
// MUX_SOLUTIONS optionally points to the teacher's private sketch folders.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const first=339;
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
    const press=id=>p.click('#'+id);
    await press('notebook');
    await p.fill('#owner','Prova');
    await p.click('#create button');
    const old=await saved();
    old.parts.length=first;
    old.passed=[0,285,286,287,288,291,292,293,294,295,297,298,299,300,301,302,304,305,306,307,308,309,311,312,313,314,315,316,318,319,320,321,322,323,325,326,327,328,329,330,332,333,334,335,336,337];
    old.parts[285]={...old.parts[0],prediction:'0001',code:'// NAND vindrà després'};
    old.parts[0].code='// esborrany anterior';
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'antic.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(39));
    assert.equal((await saved()).parts.length,totals.activities);
    assert.deepEqual((await saved()).passed,old.passed);
    await press('labs-five');
    await press('mux-card');
    const catalog=p.locator('#catalog button');
    assert(await catalog.nth(first+5).isDisabled());
    await catalog.nth(first).click();
    const start=async code=>{
      await p.fill('#sketch',code);
      await press('simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
    };
    const status=msg=>p.waitForFunction(msg=>document.querySelector('#truth [role=status]').textContent.includes(msg),msg);
    for(let n=0;n<7;n++){
      const index=first+n;
      if(n)await p.selectOption('#stage',{index});
      assert.match(await p.textContent('#lesson-index'),/LABS V · PRÀCTICA 09/);
      const issues=await p.evaluate(async()=>{
        const {freeCircuit,uno}=await import('./lab/circuit.js');
        const free=freeCircuit(uno());
        const occupied=state.components.flatMap(c=>c.mount.holes.map(pin=>c.mount.boardId+pin))
          .concat(state.wires.flatMap(w=>[w.from.id+w.from.pin,w.to.id+w.to.pin]));
        return [...circuitReport(),...free.issues,...occupied.filter((hole,i)=>occupied.indexOf(hole)!==i),
          ...state.components.filter(c=>!componentMount(c,componentDef(c)))];
      });
      assert.deepEqual(issues,[]);
      let code=await p.textContent('#sample');
      const next=p.locator('.mux-tools button');
      const apply=async()=>{
        await next.click();
      };
      const reject=async (bad,msg,choose=false)=>{
        assert.notEqual(code,bad);
        await start(bad);
        if(choose)await apply();
        await status(msg);
        assert(!(await saved()).passed.includes(index));
        await press('stop');
      };
      if(n<5){
        assert(code.trim().split('\n').every(line=>line.includes('//')));
        assert(!(await p.inputValue('#sketch')).includes('digitalWrite'));
        if(n===0)await reject(code.replace('5, LOW','5, HIGH'),'Posa /G');
        if(n===1)await reject(code.replace('2, HIGH','2, LOW'),'triar E5');
        if(n===2)await reject(code.replace('digitalRead(7)','digitalRead(6)'),'Copia W',true);
        if(n===3)await reject(code.replace('delay(500)','delay(200)'),'500 ms',true);
        if(n===4)await reject(code.replace('i < 8','i < 7'),'recorregut');
      }else{
        assert.equal(code,'');
        assert.equal(await p.inputValue('#sketch'),'');
        assert(await p.isVisible('#hint-more'));
        if(!process.env.MUX_SOLUTIONS)continue;
        const name=n===5?'SelectorZones':'ExploradorEntrades';
        code=fs.readFileSync(path.join(process.env.MUX_SOLUTIONS,name,name+'.ino'),'utf8');
        if(n===5)await reject(code.replace('zona(4)','zona(3)'),'Visita només',true);
        else await reject(code.replace('primer = -1','primer = 0'),'Encén el verd');
      }
      await start(code);
      const cases=[[0,1,2,3],[0,32,4,36],[8],[165],[0,1,128,165,255,42],[18,237],[0,128,64,32,16,8,4,2,1,129,164,50]][n];
      for(const [i,value] of cases.entries()){
        if(n===0&&i===1){
          const pt=await p.evaluate(()=>{
            const r=document.querySelector('[data-switch="E0"]').getBoundingClientRect();
            return [r.left+r.width/2,r.top+r.height/2];
          });
          await p.mouse.click(...pt);
        }else if(n===1&&i===1)await p.getByRole('button',{name:'E5',exact:true}).click();
        else if(value)await apply();
        await p.waitForFunction(count=>document.querySelector('.mux-head span').textContent.startsWith(count+' /'),i+1,{timeout:22000});
        const bits=await p.locator('.mux-inputs button').evaluateAll(bs=>bs.map(b=>b.getAttribute('aria-pressed')==='true'?'1':'0').join(''));
        assert.equal(parseInt(bits,2),value);
        if(n<2)assert.equal(await p.locator('#components .lit').count(),Number(!!(value&(n===1?32:1))));
        if(n===4||n===6){
          const expected=n===4?[...bits].filter(x=>x==='1').length:[...bits].reverse().indexOf('1');
          assert.equal(await p.textContent('.mux-tools span'),'Sèrie · '+expected);
        }
        if(i+1<cases.length)assert(!(await saved()).passed.includes(index));
      }
      await status('Comprovació completada');
      assert((await saved()).passed.includes(index));
      if(process.env.MUX_SCREEN)await p.screenshot({path:'../.proves-uno/mux'+index+'.png'});
      await press('stop');
      assert(await next.isDisabled());
      assert.equal(await p.locator('.mux-inputs .routed').count(),0);
      console.log(index,'OK');
    }
    const current=(await saved()).current;
    await press('from-code');
    const download=p.waitForEvent('download');
    await press('save-book');
    const file=await (await download).path();
    const exported=JSON.parse(fs.readFileSync(file,'utf8'));
    assert.equal(exported.parts[285].prediction,'0001');
    await press('book-back');
    await p.selectOption('#stage',{index:0});
    await press('from-code');
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#book-file',{name:'recuperat.thosdruino',mimeType:'application/json',buffer:fs.readFileSync(file)});
    await p.waitForFunction(i=>document.querySelector('#stage').selectedIndex===i||document.querySelector('#book-error').textContent,current);
    assert.equal(await p.textContent('#book-error'),'');
    if(await p.isVisible('#book'))await press('book-back');
    assert.equal((await saved()).current,current);
    assert.deepEqual((await saved()).passed,exported.passed);
    assert.equal(await p.inputValue('#sketch'),exported.parts[current].code);
    await p.selectOption('#stage',{index:0});
    assert(await p.isHidden('#truth'));
    assert.equal(await p.inputValue('#sketch'),old.parts[0].code);
    assert.deepEqual(errors,[]);
  }catch(e){
    console.log(await p.textContent('#errors'),await p.innerText('#truth'));
    throw e;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
