export function bindButton(button,device,index,worker,signal,pin=7){
  const part=document.getElementById('comp-'+device.id);
  let pressed=false,tap;
  function toggle(){
    pressed=!pressed;
    worker.postMessage({control:{index,value:pressed}});
  }
  button.disabled=false;
  button.addEventListener('click',toggle,{signal});
  const surface=document.getElementById('pan-surface');
  surface.addEventListener('pointerdown',e=>{tap=e.isPrimary&&e.button===0?e:null},{signal});
  surface.addEventListener('pointerup',e=>{
    if(!tap||tap.pointerId!==e.pointerId||Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>5)return;
    tap=null;
    const r=part.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)toggle();
  },{signal});
  signal.addEventListener('abort',()=>part.classList.remove('pushed'));
  return active=>{
    part.classList.toggle('pushed',active);
    button.setAttribute('aria-pressed',String(active));
    const label=(active?'Deixa anar D':'Prem D')+pin;
    if(button.textContent!==label)button.textContent=label;
  };
}
