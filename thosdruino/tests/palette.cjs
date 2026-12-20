// From THOSAPPS, run node thosdruino/tests/palette.cjs with Chrome and playwright-core.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1024,height:600}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.hostname!=='127.0.0.1')return route.abort();
      return route.fulfill({path:'.'+url.pathname}).catch(()=>route.abort());
    });
    await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
    const groups=p.locator('#pal-list .pal-section:not(#project-components)');
    const project=p.locator('#project-components');
    const generic=groups.last();
    const parts=p.locator('#pal-list [data-type]');
    const types=items=>items.evaluateAll(nodes=>nodes.map(el=>el.dataset.type));
    const expected=await p.evaluate(()=>Object.keys(COMPS).filter(t=>!['led-red','led-blue','led-green','ky026','ky033','ky037'].includes(t)));
    assert.equal(expected.length,88);
    assert.deepEqual((await types(parts)).sort(),expected.sort());
    assert.match(await generic.locator('summary').innerText(),/Només dibuix/);
    assert.equal(await generic.locator('[data-type^="dip-"]').count(),12);
    assert.equal(await p.locator('#pal-list [data-type^="dip-"]').count(),12);
    assert.equal(await groups.filter({hasText:'Circuits integrats'}).locator('[data-type]').count(),17);
    assert.equal(await p.locator('#pal-list [data-type]:visible').count(),0);
    await groups.first().locator('summary').click();
    await p.keyboard.press('Control+f');
    assert(await p.evaluate(()=>document.activeElement.id==='pal-search'));
    const search=async term=>{
      await p.fill('#pal-search',term);
      return types(p.locator('#pal-list [data-type]:visible'));
    };
    for(const [term,type] of Object.entries({
      'KY037':'mic4','ky-037':'mic4','ky 037':'mic4',semafor:'traffic-light',
      'humitat sol':'yl-69','DIP 8':'dip-8',OR:'74hc32','A/D':'mcp3008','D/A':'mcp4921',
      'lm393':'lm393','llindar':'lm393','mux':'74hc151','multiplexor':'74hc151','biestables':'74hc74','flip flop':'74hc74','servo SG90':'servo','100uf':'cap-elec'
    }))assert.deepEqual(await search(term),[type],term);
    assert.equal((await search('porta logica')).length,6);
    assert.equal((await search('so')).length,4);
    assert.equal((await search('dip')).length,12);
    assert.equal(await generic.locator('.pal-count').innerText(),'12');
    assert.deepEqual(await search('inexistent'),[]);
    assert(await p.isVisible('#pal-empty'));
    await p.keyboard.press('Escape');
    assert(await groups.first().evaluate(g=>g.open));
    assert(!await generic.evaluate(g=>g.open));
    await search('dip-28');
    await p.locator('[data-type="dip-28-wide"]').press('Enter');
    assert.match(await project.innerText(),/Només dibuix/);
    assert.equal(await p.evaluate(()=>state.components[0].type),'dip-28-wide');
    await p.click('#pal-search-clear');
    assert(!await generic.evaluate(g=>g.open));
    await search('polsador');
    await p.locator('[data-type="button"]').click();
    assert.equal(await p.evaluate(()=>state.components[1].type),'button');
    assert.equal(await project.locator('.pal-item:visible').count(),1);
    await p.click('#pal-search-clear');
    const old={v:1,boards:[],components:[
      {type:'dip-8',id:1,x:50,y:80,rot:90,label:'Xip auxiliar'},
      {type:'ky037',id:2,x:160,y:80,rot:0}
    ],texts:[],wires:[{id:10,from:{kind:'comp',id:1,pin:'1'},to:{kind:'comp',id:1,pin:'4'},points:[],color:'#123456'}],
    code:'void setup() {}\nvoid loop() {}'};
    const picker=p.waitForEvent('filechooser');
    await p.click('#btn-open');
    await (await picker).setFiles({name:'antic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
    await p.waitForFunction(()=>state.components[0]?.type==='dip-8');
    assert.match(await project.innerText(),/Xip auxiliar · Només dibuix/);
    const download=p.waitForEvent('download');
    await p.click('#btn-save');
    const saved=JSON.parse(require('node:fs').readFileSync(await (await download).path(),'utf8'));
    assert.deepEqual(saved,old);
    assert.deepEqual(errors,[]);
    console.log('Palette, search, folding, keyboard, insertion and legacy JSON round trip OK');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
