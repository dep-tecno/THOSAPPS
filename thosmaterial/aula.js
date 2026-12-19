'use strict';

// La vista d’aula utilitza els mateixos controls i lectures que la vista de treball.
(() => {
  const $=id=>document.getElementById(id);
  const one=selector=>document.querySelector(selector);
  const header=one('.app-header'),book=$('open-book'),page=document.body;
  const tensile=!!$('plot');
  const lab=tensile?'traccio':one('[data-test][aria-current]')?.dataset.test;
  const questions={
    traccio:'Si la proveta continua allargant-se, la força també continuarà augmentant?',
    compressio:'Què cedirà primer? Fixa’t en la forma de la peça i en la direcció de la càrrega.',
    flexio:'On esperes trobar la fletxa més gran? Quina cara s’estira?',
    torsio:'Quina part de la secció pateix més cisallament quan girem l’eix?',
    duresa:'Què pots deduir de la força aplicada i de la profunditat de penetració?',
    impacte:'Després de passar pel centre, fins on creus que arribarà el martell?'
  };
  const scene=$('specimen3d')||$('scene3d'),points=$('points')||$('cpPoints');
  const grid=one('.workspace > :is(.pair,.twocol)'),metrics=one('main .metrics');
  const speed=$('speed')||$('cpSpeed'),play=$('play'),release=$('unload')||$('cpUnload');
  if(!grid || !points || !scene || !speed || !play || !questions[lab]) return;
  const stage=grid.children[0],chart=grid.children[1];
  const phase=$(tensile?'zoneName':'metric4'),explanation=$(tensile?'zoneText':'description');
  const nav=[...header.querySelectorAll('.test-nav a')].map(a=>[a,a.getAttribute('href')]);
  const classes=page.classList;
  const active=()=>classes.contains('projecting');
  const pressing=(button,on)=>button.setAttribute('aria-pressed',String(!!on));
  function put(element,content) {if(element.textContent!==content) element.textContent=content;}
  const pause=()=>{if(play.textContent.includes('Pausa')) play.click();};
  grid.classList.add('lab-stage');
  stage.classList.add('lab-machine');
  chart.classList.add('lab-chart');
  header.insertAdjacentHTML('beforeend',`
    <div class="lab-modes">
      <button id="aulaToggle" aria-pressed="false" aria-controls="aulaTools" title="Mode projecció">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 4h20M4 4v12h16V4M12 16v5m-4 0 4-3 4 3M8 12l3-3 2 2 3-4"/>
        </svg><span>Projecció</span>
      </button>
    </div>`);
  if(book) one('.lab-modes').append(book);
  const toggle=$('aulaToggle');
  const aside=one('main > aside');
  aside.id ||= 'labSettings';
  header.insertAdjacentHTML('afterend',`
    <div id="aulaTools" hidden role="group" aria-label="Controls de projecció">
      <button id="aulaSettings" aria-controls="${aside.id}" aria-expanded="false">Configuració</button>
      <div class="aula-run">
        <button id="aulaPlay"></button>
        <select id="aulaSpeed" aria-label="Velocitat de l’animació"></select>
        <button id="aulaUnload" hidden></button>
        <button id="aulaReset" title="Torna a l’inici de l’assaig">↺ Reinicia</button>
      </div>
      <button id="aulaPredict" aria-pressed="false">Amaga els resultats</button>
      <div class="aula-pen">
        <button id="aulaDraw" aria-pressed="false" title="Dibuixa sobre la gràfica amb el ratolí o el dit">✎ Anota</button>
        <button id="aulaErase" disabled aria-label="Esborra les anotacions" title="Esborra les anotacions">Esborra</button>
      </div>
      <button id="aulaFull" aria-pressed="false">Pantalla completa</button>
      <span id="aulaNotice" role="status"></span>
    </div>`);
  const tools=$('aulaTools'),fast=$('aulaSpeed'),predict=$('aulaPredict');
  fast.replaceChildren(...[...speed.options].map(opt=>opt.cloneNode(true)));
  fast.onchange=()=>{speed.value=fast.value;speed.dispatchEvent(new Event('change',{bubbles:true}));};
  speed.addEventListener('change',()=>fast.value=speed.value);
  $('aulaPlay').onclick=()=>play.click();
  $('aulaReset').onclick=()=>$('reset').click();
  if(release) {
    $('aulaUnload').hidden=false;
    $('aulaUnload').onclick=()=>release.click();
  }
  metrics.insertAdjacentHTML('afterend',`
    <section id="aulaReading" hidden aria-label="Com interpreta el model aquest punt">
      <h2></h2><p></p>
    </section>`);
  const reading=$('aulaReading');
  const noteTitle=reading.querySelector('h2'),note=reading.querySelector('p');
  const mask=document.createElement('section');
  mask.id='aulaQuestion';
  mask.hidden=true;
  mask.innerHTML=`<span>Abans de veure la gràfica</span><h2>${questions[lab]}</h2>
    <p>Observa la màquina. Fes una predicció i explica en què et bases.</p>
    <button>Revela els resultats</button>`;
  mask.querySelector('button').onclick=()=>{predict.click();predict.focus({preventScroll:true});};
  // El contenidor de punts original es manté intacte per al simulador i el quadern.
  if(!tensile) {
    const row=document.createElement('div');
    row.className='lab-steps';
    points.before(row);
    row.innerHTML='<button id="aulaPrev" title="Punt anterior" aria-label="Punt anterior">‹</button><button id="aulaNext" title="Punt següent" aria-label="Punt següent">›</button>';
    $('aulaPrev').after(points);
  }
  const steps=points.parentElement;
  steps.classList.add('lab-steps');
  steps.before(mask);
  const prev=$(tensile?'prev':'aulaPrev'),next=$(tensile?'next':'aulaNext');
  function adjacent(dir) {
    const buttons=[...points.children],p=Number(points.dataset.position);
    return (dir===1?buttons:buttons.reverse()).find(b=>(Number(b.dataset.position)-p)*dir>1e-10);
  }
  if(!tensile) {
    prev.onclick=()=>adjacent(-1)?.click();
    next.onclick=()=>adjacent(1)?.click();
  }
  function sync() {
    if(!tensile) {
      prev.disabled=!adjacent(-1);
      next.disabled=!adjacent(1);
    }
    if(!active()) return;
    put($('aulaPlay'),play.textContent);
    $('aulaPlay').disabled=play.disabled;
    if(release) {
      put($('aulaUnload'),release.textContent);
      $('aulaUnload').disabled=release.disabled;
      $('aulaUnload').title=release.disabled?($('cpLimit')||$('cycleLimit'))?.textContent||'Descàrrega no disponible en aquest punt':'';
    }
    const label=points.querySelector('[aria-pressed="true"]')?.textContent;
    put(noteTitle,(label?label+' · ':'')+phase.textContent);
    put(note,explanation.textContent);
  }
  const observer=new MutationObserver(sync);
  for(const node of [points,play,release,phase,explanation].filter(Boolean)) {
    observer.observe(node,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-position','disabled','aria-pressed']});
  }

  // El nom d'un punt també pot revelar una fractura o un límit abans de la predicció.
  function maskPointNames(on) {
    for(const b of points.children) {
      if(on && !b.dataset.originalTitle) {
        b.dataset.originalTitle=b.title;
        b.title='Punt '+b.textContent;
        b.setAttribute('aria-label',b.title);
      } else if(!on && b.dataset.originalTitle) {
        b.title=b.dataset.originalTitle;
        b.setAttribute('aria-label',b.title);
        delete b.dataset.originalTitle;
      }
    }
  }
  new MutationObserver(()=>maskPointNames(classes.contains('aula-hidden'))).observe(points,{childList:true});

  // Les anotacions es dibuixen en coordenades de la gràfica sense modificar-ne les dades.
  const surfaces=tensile?[$('plot'),$('comparePlot')]:[$('chart')];
  let stroke=null;
  const inks=surfaces.map(svg=>{
    const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');
    overlay.setAttribute('viewBox',svg.getAttribute('viewBox'));
    overlay.setAttribute('aria-hidden','true');
    overlay.classList.add('aula-ink');
    svg.after(overlay);
    const resize=()=>{
      const frame=svg.parentElement.getBoundingClientRect(),box=svg.getBoundingClientRect();
      Object.assign(overlay.style,{top:(box.top-frame.top)+'px',left:(box.left-frame.left)+'px',
        width:box.width+'px',height:box.height+'px'});
    };
    const observer=new ResizeObserver(resize);
    observer.observe(svg);observer.observe(svg.parentElement);
    const point=e=>{
      const v=new DOMPoint(e.clientX,e.clientY).matrixTransform(overlay.getScreenCTM().inverse());
      return v.x.toFixed(1)+' '+v.y.toFixed(1);
    };
    overlay.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0) return;
      e.preventDefault();overlay.setPointerCapture(e.pointerId);
      const path=document.createElementNS(overlay.namespaceURI,'path');
      path.setAttribute('d','M'+point(e)+'l.1 .1');overlay.append(path);
      stroke=path;$('aulaErase').disabled=false;
    };
    overlay.onpointermove=e=>{
      if(stroke && overlay.hasPointerCapture(e.pointerId)) stroke.setAttribute('d',stroke.getAttribute('d')+'L'+point(e));
    };
    overlay.onlostpointercapture=()=>stroke=null;
    return {overlay,resize};
  });
  function ink(on) {
    if(on) {pause();inks.forEach(i=>i.resize());}
    classes.toggle('aula-drawing',on);
    pressing($('aulaDraw'),on);
    put($('aulaDraw'),on?'✓ Acaba d’anotar':'✎ Anota');
    stroke=null;
  }
  function erase() {
    inks.forEach(i=>i.overlay.replaceChildren());
    stroke=null;$('aulaErase').disabled=true;
  }
  $('aulaDraw').onclick=()=>ink(!classes.contains('aula-drawing'));
  $('aulaErase').onclick=erase;
  // No conservar un traç si es recalculen els eixos o es canvia de corba.
  const redraw=new MutationObserver(()=>{if(!$('aulaErase').disabled) erase();});
  for(const node of tensile?[$('axes'),$('compareAxes')]:[$('chart')]) redraw.observe(node,{childList:true});
  function settings(on) {
    classes.toggle('aula-settings',on);
    $('aulaSettings').setAttribute('aria-expanded',String(on));
    if(on && active()) pause();
  }
  $('aulaSettings').onclick=()=>settings(!classes.contains('aula-settings'));
  function conceal(on) {
    if(on){pause();ink(false);settings(false);}
    classes.toggle('aula-hidden',on);pressing(predict,on);
    maskPointNames(on);
    put(predict,on?'Revela els resultats':'Amaga els resultats');
    mask.hidden=!on;
    $('aulaSettings').disabled=on;
    $('aulaDraw').disabled=on;
    $('aulaErase').disabled=on || !inks.some(i=>i.overlay.childElementCount);
    if(release) $('aulaUnload').hidden=on;
    if(!on) requestAnimationFrame(()=>inks.forEach(i=>i.resize()));
  }
  predict.onclick=()=>conceal(!classes.contains('aula-hidden'));

  const full=$('aulaFull');
  let ownFull=false;
  full.hidden=!document.fullscreenEnabled || !document.documentElement.requestFullscreen;
  const fullState=()=>{
    const on=!!document.fullscreenElement;
    if(!on) ownFull=false;
    pressing(full,on);put(full,on?'Surt de pantalla completa':'Pantalla completa');
  };
  document.addEventListener('fullscreenchange',fullState);
  full.onclick=async()=>{
    $('aulaNotice').textContent='';
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else {await document.documentElement.requestFullscreen();ownFull=true;}
    } catch { $('aulaNotice').textContent='El navegador no ha permès canviar la pantalla completa.'; }
    fullState();
  };
  function project(on) {
    if(on===active()) return;
    if(on) pause();
    classes.toggle('projecting',on);
    fast.value=speed.value;
    tools.hidden=reading.hidden=!on;
    pressing(toggle,on);
    toggle.setAttribute('aria-label',on?'Surt del mode projecció':'Mode projecció');
    toggle.title=on?'Torna a la vista de treball · '+title:'Mode projecció · '+title;
    put(toggle.querySelector('span'),on?'Surt':'Projecció');
    settings(false);conceal(false);ink(false);erase();
    for(const [a,href] of nav) a.setAttribute('href',on?href.split('#')[0]+'#projeccio':href);
    if(!on) {
      if(ownFull && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
      if(location.hash==='#projeccio') history.replaceState(null,'',location.pathname+location.search);
    }
    $('aulaNotice').textContent='';
    fullState();sync();window.scrollTo(0,0);
  }
  toggle.onclick=()=>project(!active());
  // El quadern queda disponible i en tornar-hi es recuperen tots els controls.
  book?.addEventListener('click',()=>project(false),true);
  document.addEventListener('keydown',e=>{
    if(!active() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || one('dialog[open]')) return;
    if(e.key==='Escape') {
      if(classes.contains('aula-drawing')) ink(false);
      else if(classes.contains('aula-hidden')) conceal(false);
      else if(classes.contains('aula-settings')) settings(false);
      else if(!document.fullscreenElement) {project(false);toggle.focus();}
      return;
    }
    if(e.target.closest('input,select,textarea,[contenteditable]')) return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();(e.key==='ArrowRight'?next:prev).click();
    }
    if(e.code==='Space' && !e.repeat && !e.target.closest('button,a,summary')) {
      e.preventDefault();play.click();
    }
  });
  const title='Fletxes esquerra i dreta per canviar de punt. Esc per sortir.';
  toggle.title+=' · '+title;
  $('aulaPlay').title='Inicia o atura l’assaig';
  $('aulaDraw').title='Atura el moviment i dibuixa sobre la gràfica. Els traços són temporals.';
  sync();
  if(location.hash==='#projeccio') project(true);
})();
