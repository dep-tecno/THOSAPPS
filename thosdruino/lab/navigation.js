// Separate gesture surface keeps practice wiring and component positions locked.
export function navigation(fit) {
  const $=id=>document.getElementById(id);
  const surface=$('pan-surface'), pointers=new Map();
  const zoom=factor=>zoomAtCenter(factor);
  $('guide-plus').onclick=()=>zoom(1.25);
  $('guide-minus').onclick=()=>zoom(.8);
  $('guide-fit').onclick=fit;
  surface.ondblclick=fit;
  function expand(on) {
    document.body.classList.toggle('circuit-large',on);
    $('guide-expand').textContent=on?'Torna al codi':'Amplia';
    $('guide-expand').setAttribute('aria-pressed',String(on));
    fit();
  }
  $('guide-expand').onclick=()=>expand(!document.body.classList.contains('circuit-large'));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && document.body.classList.contains('circuit-large'))expand(false);
  });
  surface.onkeydown=e=>{
    const moves={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]};
    if(moves[e.key]) {
      const [x,y]=moves[e.key];
      state.view.x+=x;
      state.view.y+=y;
      updateView();
    } else if(e.key==='+'||e.key==='=')zoom(1.25);
    else if(e.key==='-')zoom(.8);
    else if(e.key==='0')fit();
    else return;
    e.preventDefault();
  };
  function local(e) {
    const rect=surface.getBoundingClientRect();
    return {x:e.clientX-rect.left,y:e.clientY-rect.top};
  }
  surface.addEventListener('wheel',e=>{
    e.preventDefault();
    const {x,y}=local(e);
    const unit=e.deltaMode===1?16:e.deltaMode===2?surface.clientHeight:1;
    zoomAt(Math.exp(-Math.max(-160,Math.min(160,e.deltaY*unit))*.002),x,y);
  },{passive:false});
  function gesture() {
    const [a,b]=pointers.values();
    return b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)} : a;
  }
  surface.onpointerdown=e=>{
    if(e.button!==0 || pointers.size===2)return;
    surface.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,local(e));
  };
  surface.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const before=gesture();
    pointers.set(e.pointerId,local(e));
    const after=gesture();
    if(before.d && after.d)zoomAt(after.d/before.d,before.x,before.y);
    state.view.x+=after.x-before.x;
    state.view.y+=after.y-before.y;
    updateView();
  };
  surface.onlostpointercapture=surface.onpointercancel=surface.onpointerup=e=>pointers.delete(e.pointerId);
}
