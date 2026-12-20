const byId=id=>document.getElementById(id);
// The first button corresponds to bit 7 in both the register and the multiplexer.
export function buttonBank(keys,buttons,free,worker,change){
  const indices=keys.map(key=>free.devices.findIndex(d=>d.logicButton?.key===key));
  if(indices.includes(-1))throw Error('Revisa els polsadors del muntatge.');
  const parts=indices.map(i=>byId('comp-'+free.devices[i].id));
  const events=new AbortController();
  const options={signal:events.signal};
  let selected=0;
  function choose(mask){
    selected=mask;
    change();
    indices.forEach((index,i)=>worker.postMessage({control:{index,value:!!(mask&(128>>i))}}));
  }
  function toggle(i){choose(selected^(128>>i))}
  buttons.forEach((b,i)=>{
    b.disabled=false;
    b.addEventListener('click',()=>toggle(i),options);
  });
  const surface=byId('pan-surface');
  let tap;
  surface.addEventListener('pointerdown',e=>{tap=e.isPrimary&&e.button===0?e:null},options);
  surface.addEventListener('pointerup',e=>{
    if(!tap||tap.pointerId!==e.pointerId||Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>5)return;
    tap=null;
    const i=parts.findIndex(part=>{
      const r=part.querySelector('[data-switch]').getBoundingClientRect();
      return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<Math.max(9,r.height);
    });
    if(i>=0)toggle(i);
  },options);
  function read(frame){
    let actual=0;
    indices.forEach((index,i)=>{
      const active=frame.values[index].active;
      if(active)actual|=128>>i;
      parts[i].classList.toggle('pushed',active);
      buttons[i].setAttribute('aria-pressed',String(active));
    });
    return actual;
  }
  return {choose,read,options,get selected(){return selected},
    close(){events.abort();parts.forEach(p=>p.classList.remove('pushed'))}};
}
