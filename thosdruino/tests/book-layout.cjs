// From THOSAPPS, run node thosdruino/tests/book-layout.cjs with Chrome installed.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const totals=require('./notebook-counts.cjs');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const p=await browser.newPage();
    p.on('dialog',d=>d.accept());
    await p.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.hostname!=='127.0.0.1')return route.abort();
      return route.fulfill({path:'.'+url.pathname}).catch(()=>route.abort());
    });
    await p.goto('http://127.0.0.1:8742/thosdruino.html');
    const app=p.frameLocator('iframe');
    const el=sel=>app.locator(sel);
    await el('#notebook').click();
    assert.equal(await el('#book-title').innerText(),'Quadern de pràctiques');
    await el('#owner').fill('Prova');
    await el('#create button').click();
    assert.ok(await el('#resume').isDisabled());
    const tabs=el('#families > .row button');
    assert.equal(await tabs.count(),7);
    for(let i=0;i<5;i++){
      await tabs.nth(i).click();
      assert.equal(await tabs.nth(i).getAttribute('aria-pressed'),'true');
      assert.ok(await el('#cards button:enabled').count());
    }
    for(const i of [5,6])assert.ok(await tabs.nth(i).isDisabled());

    // Stress the header with the longest name and the largest possible counts.
    const book=await el('#book').evaluate(()=>JSON.parse(sessionStorage.getItem('THOSDRUINO-QUADERN')));
    book.owner='W'.repeat(50);
    book.group='A'.repeat(30);
    book.passed=book.parts.map((_,i)=>i);
    await el('#book-file').setInputFiles({name:'test.thosdruino',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(book))});
    await el('#resume:enabled').waitFor();
    assert.equal(await el('#total').textContent(),totals.partsLabel(totals.guided));
    assert.equal(await el('#total-challenges').textContent(),totals.challengesLabel(totals.challenges));
    assert.equal(await el('#meter').evaluate(m=>m.position),1);
    assert.equal(await el('#identity').getAttribute('title'),book.owner+' ('+book.group+')');
    for(const width of [1366,1024,901,768,681,640,541,480,401,390,320]){
      await p.setViewportSize({width,height:640});
      const layout=await el('#book').evaluate(book=>{
        const row=book.querySelector('#families > .row');
        const head=book.querySelector('header');
        const controls=[...row.children,head,book];
        return {
          rows:new Set([...row.children].map(b=>b.offsetTop)).size,
          overflow:controls.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.innerText),
          header:head.offsetHeight, name:book.querySelector('#identity').offsetWidth,
          available:book.querySelector('#resume').getBoundingClientRect().left-book.querySelector('.book-counts').getBoundingClientRect().right
        };
      });
      console.log(width,layout);
      assert.equal(layout.rows,1);
      assert.deepEqual(layout.overflow,[]);
      assert.ok(layout.name>48 && layout.available>=0);
      assert.ok(layout.header<=(width>680?55:96));
    }
    await el('#resume').click();
    assert.equal(await el('#stage').evaluate(s=>s.selectedIndex),book.passed.at(-1));
  } finally {await browser.close()}
})();
