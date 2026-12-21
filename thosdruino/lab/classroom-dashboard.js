// Observe the central's UDP inbox and OLED, never the slider values or the
// exercise's expected answers. All timestamps use the simulation clock.
export function classroomDashboard(panel,screen){
  const button=document.createElement('button');
  button.type='button';
  button.id='show-climate';
  button.textContent='Panell';
  button.title='Mostra les dades rebudes per la central';
  button.setAttribute('aria-controls','climate-board');
  const board=document.createElement('section');
  board.id='climate-board';
  board.setAttribute('popover','manual');
  board.setAttribute('aria-label','Estacions d’aula en directe');
  const names=['B · Finestra','C · Porta'];
  board.innerHTML='<div class="climate-heading"><strong>Estacions d’aula</strong><span></span>'+
    '<button type="button" aria-label="Tanca el panell">Tanca ×</button></div>'+
    '<div class="climate-cards">'+names.map(name=>'<div><b>'+name+'</b><strong>—</strong><span></span></div>').join('')+'</div>'+
    '<div class="climate-caption"><b>Temperatura rebuda</b><span>Últims 30 s</span></div>'+
    '<svg class="climate-plot" viewBox="0 0 480 160" role="img" aria-label="Temperatura dels paquets rebuts durant els últims trenta segons">'+
    [0,10,20,30,40,50].map(n=>'<path d="M37 '+(135-n*2.4)+'h429"/><text x="29" y="'+(139-n*2.4)+'" text-anchor="end">'+n+'°</text>').join('')+
    [0,10,20,30].map((n,i)=>'<text class="climate-time" x="'+(37+143*i)+'" y="154" text-anchor="'+(i===0?'start':i===3?'end':'middle')+'">'+(n===30?'Ara':'−'+(30-n)+' s')+'</text>').join('')+
    '<g/><g/></svg>'+
    '<div class="climate-base"><div></div><div><b>OLED de la central A</b><div>Compara què arriba per Wi-Fi amb el que mostra el teu programa.</div></div></div>';
  panel.querySelector('.classroom-view').append(button);
  panel.append(board);
  const title=board.querySelector('.climate-heading span'),mirror=board.querySelector('.climate-base > div');
  const cards=[...board.querySelectorAll('.climate-cards > div')];
  const plots=board.querySelectorAll('.climate-plot g'),times=board.querySelectorAll('.climate-time');
  const caption=board.querySelector('.climate-caption span');
  const samples=[[],[]],invalid=[false,false];
  let now=0,tick=-1,revision,paused=false;
  function text(el,value){if(el.textContent!==value)el.textContent=value}
  function plot(i,span){
    const series=samples[i],points=[];
    let prior;
    for(const {at,temp} of series){
      if(at<now-span)continue;
      const x=466-(now-at)*429/span,y=135-temp*2.4;
      if(prior&&at-prior.at<5)points.push('<path d="M'+prior.x+' '+prior.y+' L'+x+' '+y+'"/>');
      points.push('<circle cx="'+x+'" cy="'+y+'" r="'+(i?2.3:3.5)+'"/>');
      prior={x,y,at};
    }
    plots[i].innerHTML=points.join('');
  }
  function draw(){
    const span=now<=12?12:now<=21?21:30;
    text(caption,'Últims '+span+' s');
    times.forEach((t,i)=>text(t,i===3?'Ara':'−'+(3-i)*span/3+' s'));
    text(title,(paused?'Pausa':'En directe')+' · '+Math.floor(now)+' s');
    cards.forEach((card,i)=>{
      const last=samples[i].at(-1);
      const age=last?Math.floor(now-last.at):0;
      const stale=!!last&&age>=5;
      const message=invalid[i]?'Paquet incorrecte':!last?'Esperant el primer paquet':
        stale?'Sense dades · fa '+age+' s':age?'Rebut fa '+age+' s':'Acaba d’arribar';
      card.classList.toggle('climate-alert',stale||invalid[i]);
      text(card.querySelector('strong'),!last||stale||invalid[i]?'—':last.temp+' °C');
      text(card.querySelector('span'),message);
      plot(i,span);
    });
  }
  function close(){
    if(board.matches(':popover-open'))board.hidePopover();
    button.setAttribute('aria-expanded','false');
  }
  button.onclick=()=>{
    if(board.matches(':popover-open'))return close();
    board.showPopover();
    button.setAttribute('aria-expanded','true');
    draw();
  };
  board.querySelector('button').onclick=()=>{close();button.focus()};
  function escape(e){
    if(e.key==='Escape'&&board.matches(':popover-open')){
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
      button.focus();
    }
  }
  let keys;
  function clear(){
    close();
    keys?.abort();
    button.disabled=true;
    for(const series of samples)series.length=0;
    invalid.fill(false);
    now=0;tick=-1;revision=undefined;
    mirror.replaceChildren();
    for(const g of plots)g.replaceChildren();
  }
  clear();
  return {
    clear,
    update(frame,cycles,runMode){
      if(button.disabled){
        keys=new AbortController();
        document.addEventListener('keydown',escape,{capture:true,signal:keys.signal});
        button.disabled=false;
      }
      now=cycles/16000000;
      let dirty=paused!==(runMode!=='run');
      paused=runMode!=='run';
      for(const {kind,value,at} of frame.events){
        if(kind!=='node')continue;
        const {index,bytes}=value;
        const valid=bytes.length===2&&bytes[0]===index+1&&bytes[1]<=50;
        invalid[index]=!valid;
        const series=samples[index];
        if(valid){
          series.push({at:at/1000,temp:bytes[1]});
          // Bound memory even for a sketch sending much faster than requested.
          if(series.length>64)series.shift();
        }
        dirty=true;
      }
      if(frame.oled.revision!==revision){
        revision=frame.oled.revision;
        const svg=screen.querySelector('svg');
        if(svg)mirror.replaceChildren(svg.cloneNode(true));
      }
      if(!board.matches(':popover-open'))return;
      if(dirty||tick!==Math.floor(now*4)){
        tick=Math.floor(now*4);
        draw();
      }
    }
  };
}
