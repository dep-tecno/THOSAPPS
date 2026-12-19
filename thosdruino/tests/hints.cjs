const totals=require('./notebook-counts.cjs');
// Run from THOSAPPS with playwright-core and Chrome available.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const p=await browser.newPage({viewport:{width:1024,height:640}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.hostname!=='127.0.0.1')return route.abort();
      return route.fulfill({path:'.'+url.pathname}).catch(()=>route.abort());
    });
    await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
    await p.click('#notebook');
    await p.fill('#owner','Prova de pistes');
    await p.click('#create button');
    const book=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
    const finals=await p.locator('#catalog button').evaluateAll(buttons=>
      buttons.flatMap((b,i)=>b.classList.contains('final-task')?[i]:[]));
    assert.equal(finals.length,totals.challenges);
    book.passed=book.parts.map((_,i)=>i).filter(i=>!finals.includes(i));
    assert.equal(book.passed.length,totals.guided);
    book.current=finals[0];
    p.once('dialog',dialog=>dialog.accept());
    await p.setInputFiles('#book-file',{name:'q.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(book))});
    await p.waitForFunction(label=>document.querySelector('#total').textContent===label,totals.partsLabel(totals.guided));
    await p.click('#book-back');
    const texts=[];
    for(const i of finals){
      await p.selectOption('#stage',{index:i});
      assert.equal(await p.locator('#hint-list > div').count(),0);
      assert(await p.isVisible('#hint-more'));
      assert.equal(await p.inputValue('#sketch'),'');
      if(i===finals[0])await p.fill('#sketch','// esborrany');
      const before=await p.inputValue('#sketch');
      const hints=await p.evaluate(()=>{
        const button=document.getElementById('hint-more'), list=document.getElementById('hint-list');
        const result=[];
        for(let n=1;n<=3;n++){
          button.click();
          if(list.childElementCount!==n || button.getAttribute('aria-expanded')!=='true')throw Error('Ordre de les pistes');
          result.push(list.lastChild.lastChild.textContent);
        }
        return result;
      });
      assert(hints.every(t=>t.length>30 && !t.includes('void loop(')));
      texts.push(...hints);
      if(i===finals[0]){
        await p.click('#hint-more');
        assert.equal(await p.locator('#hint-list > div').count(),0);
        await p.focus('#hint-more');
        await p.keyboard.press('Enter');
        assert.equal(await p.locator('#hint-list > div').count(),1);
      }
      assert.equal(await p.inputValue('#sketch'),before);
    }
    assert.equal(new Set(texts).size,3*totals.challenges);
    await p.selectOption('#stage',{index:0});
    assert(await p.isHidden('#hint-more'));
    assert.equal(await p.locator('#hint-list > div').count(),0);
    assert.deepEqual(await p.evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')).passed),book.passed);
    assert.deepEqual(errors,[]);
    console.log(finals.length+' reptes · '+texts.length+' pistes · teclat, esborrany i progrés correctes');
  } finally {await browser.close()}
})();
