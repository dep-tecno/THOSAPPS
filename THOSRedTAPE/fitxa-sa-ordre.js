'use strict';

// Reordena els mateixos objectes que exporten el JSON i el Word.
function reorderSituations(order, focusIndex) {
  if(order.length!==s.sa.length || new Set(order).size!==s.sa.length ||
    order.some(i=>!Number.isInteger(i)||i<0||i>=s.sa.length))return;
  const previous=[...s.sa];
  const selected=new Set([...selectedMergeSA].map(i=>previous[i]));
  const expanded=new Map();
  root.querySelectorAll('[data-sa-order]').forEach(row=>{
    expanded.set(previous[Number(row.dataset.saOrder)], [...row.querySelectorAll('details')].map(d=>d.open));
  });
  s.sa=order.map(i=>previous[i]);
  if(s.esoPlan)s.esoPlan.edited=true;
  calculateSequence();
  selectedMergeSA.clear();
  s.sa.forEach((sa,i)=>{if(selected.has(sa))selectedMergeSA.add(i);});
  draw();
  // Conserva els desplegables oberts i evita repetir l’entrada de totes les targetes.
  q('screen').classList.remove('enter');
  root.querySelectorAll('.card-enter').forEach(card=>card.classList.remove('card-enter'));
  root.querySelectorAll('[data-sa-order]').forEach((row,i)=>{
    const states=expanded.get(s.sa[i]);
    if(states)row.querySelectorAll('details').forEach((d,j)=>{d.open=states[j];});
  });
  root.querySelector('[data-sa-drag="'+focusIndex+'"]')?.focus({preventScroll:true});
  q('notice').textContent=(typeof saLabel==='function'?saLabel():'SA')+' moguda a la posició '+(focusIndex+1)+' de '+s.sa.length+'.';
}

function moveSituation(from,to) {
  if(from<0||to<0||from>=s.sa.length||to>=s.sa.length||from===to)return;
  const order=s.sa.map((_,i)=>i);
  order.splice(to,0,...order.splice(from,1));
  reorderSituations(order,to);
}

(()=>{
  const label=()=>typeof saLabel==='function'?saLabel():'SA';
  let drag=null, ignoreClick=false;
  const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function placeCard() {
    if(!drag?.active)return;
    const {row,list,y}=drag;
    drag.ghost.style.top=(y-drag.offset)+'px';
    const others=[...list.children].filter(card=>card!==row);
    const target=others.find(card=>y<card.getBoundingClientRect().top+card.getBoundingClientRect().height/2);
    if(row.nextElementSibling===(target||null))return;
    const before=new Map(others.map(card=>[card,card.getBoundingClientRect().top]));
    list.insertBefore(row,target||null);
    if(!reducedMotion())others.forEach(card=>{
      const dy=before.get(card)-card.getBoundingClientRect().top;
      if(dy&&card.animate)card.animate([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],{duration:160,easing:'ease-out'});
    });
  }

  function scrollWhileDragging() {
    if(!drag?.active)return;
    const edge=80, height=window.innerHeight;
    const amount=drag.y<edge?-Math.ceil((edge-drag.y)/5):drag.y>height-edge?Math.ceil((drag.y-height+edge)/5):0;
    if(amount){window.scrollBy(0,Math.max(-20,Math.min(20,amount)));placeCard();}
    drag.frame=requestAnimationFrame(scrollWhileDragging);
  }

  function startDrag() {
    const {row,handle,y}=drag;
    const rect=row.getBoundingClientRect();
    drag.active=true;
    drag.offset=drag.startY-rect.top;
    const ghost=row.cloneNode(true);
    ghost.removeAttribute('role');
    ghost.removeAttribute('data-sa-order');
    ghost.setAttribute('aria-hidden','true');
    ghost.inert=true;
    ghost.classList.add('sa-drag-ghost');
    ghost.style.width=rect.width+'px';
    ghost.style.left=rect.left+'px';
    ghost.style.top=(y-drag.offset)+'px';
    ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    root.appendChild(ghost);
    drag.ghost=ghost;
    row.classList.add('sa-drag-placeholder');
    root.classList.add('sa-is-dragging');
    handle.setAttribute('aria-label','Movent '+label()+'. Prem Esc per cancel·lar.');
    scrollWhileDragging();
  }

  function finishDrag(cancelled=false) {
    if(!drag)return;
    const current=drag;
    drag=null;
    cancelAnimationFrame(current.frame);
    current.ghost?.remove();
    current.row.classList.remove('sa-drag-placeholder');
    root.classList.remove('sa-is-dragging');
    if(current.list.hasPointerCapture(current.pointerId))current.list.releasePointerCapture(current.pointerId);
    if(!current.active)return;
    ignoreClick=true;
    setTimeout(()=>{ignoreClick=false;},0);
    const order=[...current.list.children].map(card=>Number(card.dataset.saOrder));
    const from=Number(current.row.dataset.saOrder), to=order.indexOf(from);
    if(cancelled||from===to){
      [...current.list.children].sort((a,b)=>Number(a.dataset.saOrder)-Number(b.dataset.saOrder)).forEach(card=>current.list.appendChild(card));
      current.handle.setAttribute('aria-label',current.label);
      current.handle.focus({preventScroll:true});
      q('notice').textContent=cancelled?'Moviment cancel·lat.':'La '+label()+' conserva la mateixa posició.';
    }else reorderSituations(order,to);
  }

  root.addEventListener('pointerdown',event=>{
    const handle=event.target.closest('[data-sa-drag]');
    if(!handle||event.button!==0||!event.isPrimary||drag)return;
    handle.focus({preventScroll:true});
    drag={handle,row:handle.closest('[data-sa-order]'),list:q('sa-card-list'),pointerId:event.pointerId,
      startY:event.clientY,startX:event.clientX,y:event.clientY,active:false,label:handle.getAttribute('aria-label')};
    // insertBefore desconnecta la targeta i pot fer perdre la captura al botó.
    // La llista es manté connectada durant tot l’arrossegament.
    drag.list.setPointerCapture(event.pointerId);
  });
  root.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.pointerId)return;
    drag.y=event.clientY;
    if(!drag.active&&Math.hypot(event.clientY-drag.startY,event.clientX-drag.startX)>5)startDrag();
    if(drag.active){event.preventDefault();placeCard();}
  });
  root.addEventListener('pointerup',event=>{if(drag?.pointerId===event.pointerId)finishDrag();});
  root.addEventListener('pointercancel',event=>{if(drag?.pointerId===event.pointerId)finishDrag(true);});
  root.addEventListener('lostpointercapture',event=>{if(drag?.pointerId===event.pointerId&&event.target===drag.list)finishDrag(true);});
  window.addEventListener('blur',()=>finishDrag(true));
  root.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&drag){event.preventDefault();finishDrag(true);return;}
    const handle=event.target.closest('[data-sa-drag]');
    if(!handle||drag||!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    event.preventDefault();
    const from=Number(handle.dataset.saDrag);
    moveSituation(from,event.key==='Home'?0:event.key==='End'?s.sa.length-1:from+(event.key==='ArrowUp'?-1:1));
  });
  root.addEventListener('click',event=>{
    if(!event.target.closest('[data-sa-drag]'))return;
    event.preventDefault();
    if(!ignoreClick)q('notice').textContent='Arrossega aquest botó o fes servir les fletxes amunt i avall per moure la '+label()+'.';
  });
})();
