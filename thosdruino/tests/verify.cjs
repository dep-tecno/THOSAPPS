// From THOSAPPS: node thosdruino/tests/verify.cjs
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:950,height:620}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.hostname!=='127.0.0.1')return route.abort();
      return route.fulfill({path:'.'+url.pathname}).catch(()=>route.abort());
    });
    await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
    await p.click('#programa');
    const check=async(types,wires,level,message,boards=['uno'],holes=null)=>{
      const before=await p.evaluate(({types,wires,boards,holes})=>{
        clearVerification();
        state.boards=boards.map((type,i)=>({type,id:i,x:400*i,y:70}));
        state.components=types.map((type,i)=>({type,id:i,x:100+i*120,y:300}));
        if(holes)state.components[0].mount={boardId:1,rotation:0,holes};
        function end(name){
          const [key,pin]=name.split(':');
          const board=key==='u'||key==='b';
          const id=board?Number(key==='b'):Number(key);
          const item=(board?state.boards:state.components)[id];
          if(!(board?BOARDS:COMPS)[item.type].pins.some(a=>a.id===pin))throw Error(name);
          return {kind:board?'board':'comp',id,pin};
        }
        state.wires=wires.map((pair,id)=>{
          const [from,to]=pair.split(' ');
          return {id,color:'#00ff00',from:end(from),to:end(to),points:[]};
        });
        renderAll();
        return stateSnap();
      },{types,wires,boards,holes});
      await p.click('#btn-verify');
      const text=await p.innerText('#verify-body');
      assert.equal(await p.locator('#verify-body .vi').first().getAttribute('class'),'vi '+level,text);
      if(message)assert.match(text,message);
      if(level==='ok')assert.equal(await p.locator('.vi-path').count(),0);
      assert.equal(await p.evaluate(()=>stateSnap()),before);
      return text;
    };
    await check([],[],'warn',/buit/,[]);
    await check([],[],'warn',/placa de control/,['proto400']);
    await check([],[],'ok',/integrat/);
    const led=['led','resistor'];
    await check(led,['0:A 1:1','1:2 u:D2','0:K u:GND'],'ok');
    await check(led,['0:K 1:2','1:1 u:GND','0:A u:D2'],'ok');
    await check(led,['0:A 1:1','1:2 u:D2'],'warn',/retorn a GND/);
    await check(['led'],['0:A u:D2','0:K u:GND'],'warn',/resistència en sèrie/);
    await check(led,['0:K 1:1','1:2 u:D2','0:A u:GND'],'err',/invertit/);
    await p.evaluate(()=>{state.view.x=-2000;updateView()});
    await p.getByText('Mostra l’error').click();
    const part=await p.locator('#comp-0.verify-highlight').boundingBox();
    const canvas=await p.locator('#canvas').boundingBox();
    assert(part.x>=canvas.x&&part.x+part.width<=canvas.x+canvas.width);
    assert(await p.isHidden('#verify-panel'));
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.verify-highlight').count(),0);
    await check(['traffic-light'],['0:R u:D2','0:GND u:GND1'],'ok');
    await check(['ky023'],['0:X u:A1','0:- u:GND'],'warn',/alimentació/);
    await check(['ky040'],['0:G u:GND','0:C u:D2','0:D u:D4'],'warn',/alimentació/);
    await check(['ky040'],['0:G u:GND','0:C u:D2','0:D u:D4','0:+ u:5V'],'ok');
    await check(['ky023'],['0:X u:A1','0:- u:5V','0:+ u:GND'],'err',/Polaritat/);
    await check(['ky023'],['0:X u:A1','0:Y u:A1','0:- u:GND','0:+ u:5V'],'err',/comparteixen pin/);
    await check(['pot','pot'],['0:W u:A1','0:G u:GND','0:V u:5V','1:W u:A1','1:G u:GND','1:V u:5V'],'err',/dues fonts/);
    await p.locator('.vi-path').click();
    assert.equal(await p.locator('.comp-group.verify-highlight').count(),2);
    await check(['button'],['0:1 u:5V','0:3 u:GND'],'err',/En prémer/);
    await check(['button'],['0:1 u:D2','0:3 u:GND'],'ok');
    await check(['button','led'],['0:1 u:5V','0:2 u:GND','1:K u:GND','1:A u:D2'],'err',/potes/);
    assert.equal(await p.locator('.vi.warn').count(),0);
    await p.locator('.vi-path').click();
    assert.equal(await p.locator('.wire.verify-highlight').count(),2);
    assert.equal(await p.locator('#comp-0.verify-highlight').count(),1);
    await check([],['u:3V3 u:5V'],'err',/incompatibles/);
    const proto=['uno','proto400'];
    await check([],['u:5V b:U3_0','u:GND2 b:L3_4'],'ok',null,proto);
    await check([],['u:5V b:U3_0','u:GND2 b:U3_4'],'err',/Curtcircuit/,proto);
    await check(['button'],['u:5V b:U3_0','u:GND2 b:U6_0'],'err',/potes/,proto,
      ['U3_4','U6_4','L3_0','L6_0']);
    await p.locator('.vi-path').click();
    assert.equal(await p.locator('.wire.verify-highlight').count(),2);
    await p.evaluate(()=>{state.wires.pop();snapshot();renderAll()});
    assert.equal(await p.locator('.verify-highlight').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Verifier: LEDs, controls, signal conflicts, power, mounted button, focus and clearing OK');
  }finally{await browser.close()}
})();
