export function codeDivider(dialog,fit,storage){
  const bar=document.getElementById('code-divider');
  const app=bar.parentElement;
  const key='thosdruino.free.width';
  const automatic=new Map();
  const panels=['props','palette'].map(id=>document.querySelector('#'+id+' .panel-toggle'));
  const space=()=>app.clientWidth-bar.offsetWidth-dialog.offsetWidth-
    panels.reduce((sum,t)=>sum+t.closest('aside').offsetWidth,0);
  const minimum=300, circuit=270;
  let preferred=Number(storage(()=>localStorage.getItem(key)))||0;
  let drag=null;
  function restore(){
    for(const toggle of automatic.keys())setPanelExpanded(toggle,true);
    automatic.clear();
  }
  function layout(){
    if(!bar.offsetWidth)return;
    const available=app.clientWidth-bar.offsetWidth;
    const maximum=available-circuit-2*38;
    const width=Math.min(maximum,Math.max(minimum,preferred));
    if(preferred)dialog.style.setProperty('--code-width',width+'px');
    else dialog.style.removeProperty('--code-width');
    const actual=dialog.offsetWidth;
    // Restore in reverse order. Only undo folds made by the divider.
    for(const [toggle,delta] of [...automatic].reverse()){
      if(space()-delta<circuit)break;
      automatic.delete(toggle);
      setPanelExpanded(toggle,true);
    }
    for(const toggle of panels){
      if(space()>=circuit)break;
      if(toggle.getAttribute('aria-expanded')==='false')continue;
      const before=space();
      setPanelExpanded(toggle,false);
      automatic.set(toggle,space()-before);
    }
    bar.setAttribute('aria-valuemin',minimum);
    bar.setAttribute('aria-valuemax',maximum);
    bar.setAttribute('aria-valuenow',actual);
    bar.setAttribute('aria-valuetext',actual+' píxels');
  }
  function save(){
    preferred=dialog.offsetWidth;
    storage(()=>localStorage.setItem(key,String(preferred)));
    fit();
  }
  function reset(){
    preferred=0;
    storage(()=>localStorage.removeItem(key));
    layout();
    fit();
  }
  bar.onpointerdown=e=>{
    if(drag || e.button!==0)return;
    bar.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,width:dialog.offsetWidth};
    bar.classList.add('dragging');
  };
  bar.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    preferred=Math.max(minimum,drag.width+drag.x-e.clientX);
    layout();
  };
  bar.onlostpointercapture=e=>{
    if(e.pointerId!==drag?.id)return;
    bar.classList.remove('dragging');
    if(bar.offsetWidth && dialog.offsetWidth!==drag.width)save();
    drag=null;
  };
  bar.ondblclick=reset;
  bar.onkeydown=e=>{
    if(e.key==='Home')return reset();
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
    e.preventDefault();
    preferred=dialog.offsetWidth+(e.key==='ArrowLeft'?24:-24);
    layout();
    save();
  };
  // A manually reopened panel takes precedence over the stored editor width.
  for(const toggle of panels){
    new MutationObserver(()=>{
      if(toggle.getAttribute('aria-expanded')!=='true' || !automatic.delete(toggle) || !bar.offsetWidth)return;
      const room=space();
      if(room<circuit){
        preferred=Math.max(minimum,dialog.offsetWidth+room-circuit);
        layout();
        fit();
      }
    }).observe(toggle,{attributes:true,attributeFilter:['aria-expanded']});
  }
  window.addEventListener('resize',()=>{
    if(!dialog.open || dialog.classList.contains('code-large') || dialog.parentElement!==app)return;
    restore();
    layout();
  });
  return {layout,restore};
}
