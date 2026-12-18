export function bindInputs(inputs,worker,sorter=false){
  const panel=document.getElementById('press-controls');
  if(!inputs.length)return;
  panel.hidden=false;
  const controller=new AbortController();
  const on=(el,event,handler)=>el.addEventListener(event,handler,{signal:controller.signal,capture:true});
  const active=new Map();
  let ir=0;
  for(const {bit} of inputs.filter(input=>input.ir)){
    const row=document.createElement('div');
    row.className=sorter?'ir-controls pieces':'ir-controls';
    row.setAttribute('role','group');
    row.setAttribute('aria-label',bit?'Superfície':'Detector frontal');
    const signal=document.createElement('span');
    signal.dataset.bit=bit;
    const label=document.createElement('span');
    label.append('D'+(8+bit)+' · ',signal);
    row.append(label);
    const options=sorter?['Peça blanca','Peça negra']:bit?['Fons blanc','Línia negra']:['Pas lliure','Obstacle'];
    options.forEach((text,i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=text;
      button.dataset.ir=bit+'-'+i;
      button.setAttribute('aria-pressed',String(!i));
      on(button,'click',()=>{
        ir=(ir&~(1<<bit))|(i<<bit);
        for(const other of row.querySelectorAll('button'))other.setAttribute('aria-pressed',String(other===button));
        worker.postMessage({ir});
      });
      row.append(button);
    });
    panel.append(row);
  }
  const controls=inputs.filter(input=>!input.ir).map(({bit,id,pir,balance})=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=(balance?(bit?'Simula un cop':'Inclina'):pir?'Simula moviment':'Prem D'+(8+bit))+' · ';
    const level=document.createElement('span');
    level.dataset.bit=bit;
    button.append(level);
    panel.append(button);
    return {bit,button,pir,balance,part:()=>document.getElementById('comp-'+id)};
  });
  function update(){
    let held=0;
    for(const {bit,button,part,pir,balance} of controls){
      if(pir||balance)continue;
      const down=[...active.values()].includes(bit);
      button.setAttribute('aria-pressed',String(down));
      part()?.classList.toggle('pushed',down);
      if(down)held|=1<<bit;
    }
    worker.postMessage({held});
  }
  function press(e,bit){
    if(e.button!==0)return;
    e.preventDefault();
    e.stopImmediatePropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    active.set(e.pointerId,bit);
    update();
  }
  function release(key){
    if(active.delete(key))update();
  }
  for(const {button,bit,pir,balance} of controls){
    if(balance){on(button,'click',()=>worker.postMessage({balance:bit}));continue}
    if(pir){on(button,"click",()=>worker.postMessage({motion:true}));continue}
    on(button,'pointerdown',e=>press(e,bit));
    on(button,'keydown',e=>{
      if(![' ','Enter'].includes(e.key))return;
      e.preventDefault();
      if(!e.repeat){active.set(button,bit);update()}
    });
    on(button,'keyup',()=>release(button));
    on(button,'blur',()=>release(button));
  }
  on(document.getElementById('pan-surface'),'pointerdown',e=>{
    for(const {part,bit,pir,balance} of controls){
      if(pir||balance)continue;
      const rect=part()?.getBoundingClientRect();
      if(rect && Math.abs(e.clientX-rect.x-rect.width/2)<Math.max(16,rect.width/2) &&
         Math.abs(e.clientY-rect.y-rect.height/2)<Math.max(16,rect.height/2))return press(e,bit);
    }
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(window,event,e=>release(e.pointerId));
  function reset(){active.clear();update()}
  on(window,'blur',e=>{if(e.target===window)reset()});
  on(document,'visibilitychange',()=>{if(document.hidden)reset()});
  for(const {button} of controls)button.setAttribute("aria-pressed","false");
  return ()=>{
    controller.abort();
    for(const input of inputs.filter(p=>p.ir))document.getElementById('comp-'+input.id)?.querySelector('[data-ir-led]')?.setAttribute('fill','#4e2431');
    for(const {part} of controls)part()?.classList.remove('pushed');
    panel.replaceChildren();
    panel.hidden=true;
  };
}
