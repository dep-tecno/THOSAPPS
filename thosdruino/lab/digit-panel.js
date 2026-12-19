import {patterns,segments} from './digits.js?v=avr-58';

// Ignore transient patterns while consecutive digitalWrite calls update the pins.
// Both the hold times and the edges are measured in simulated Uno time.
const fail=error=>({error});
function checkSequence(task){
  const [values,interval]=task.countdown?[[109,102,79,91,6,191],1000]:[
    [[6],500],[[6,7],500],[[127,255],500],[[91,109],1000],[patterns,500]
  ][task.n];
  let step=0,start;
  return (value,ms,since)=>{
    if(start===undefined){
      if(value!==values[0])return fail('Revisa la primera xifra i el punt decimal.');
      start=since;
    }
    const age=ms-start;
    if(task.n===0)return value!==6?fail('Mantén només B i C encesos.'):age>=500||'Comprovant que l’1 es manté encès…';
    if(value!==values[step]){
      const next=(step+1)%values.length;
      if(value!==values[next])return fail('Revisa l’ordre de les xifres i el punt decimal.');
      if(Math.abs(since-start-interval)>45)return fail('Has canviat al cap de '+Math.round(since-start)+' ms. Calen '+interval+' ms.');
      if(!next)return true;
      start=since;
      step=next;
    }else if(age>interval+70)return fail('Cal canviar de patró cada '+interval+' ms.');
    return 'Patró '+(step+1)+' de '+values.length+' · comprovant el ritme…';
  };
}

function checkDice(){
  let last,edge,pressed,changes=0,released,rolling=false;
  return (value,ms,since,input)=>{
    if(input.needsPull)return fail('Configura D10 amb INPUT_PULLUP.');
    const face=patterns.indexOf(value);
    if(face<1||face>6)return fail('Mostra una cara de l’1 al 6 sense punt.');
    if(!last&&face!==1)return fail('Comença amb la cara 1.');
    if(!input.active){
      if(last&&face!==last)return fail('Quan deixis anar el polsador, conserva la cara.');
      last=face;
      rolling=false;
      if(changes<6)return 'Mantén premut el polsador durant una volta completa.';
      released??=ms;
      return ms-released>=500||'Comprovant que el resultat queda fix…';
    }
    if(!rolling){
      rolling=true;
      pressed=ms;
      changes=0;
      released=edge=undefined;
      last??=face;
    }
    if(face!==last){
      if(face!==last%6+1)return fail('Avança d’una cara en una. Després del 6 torna a l’1.');
      if(edge!==undefined&&Math.abs(since-edge-100)>35)return fail('Canvia de cara cada 100 ms.');
      edge=since;
      last=face;
      changes++;
    }else if(ms-(edge??pressed)>165)return fail('Cal avançar cada 100 ms mentre prems.');
    return changes>=6?'Volta completa. Deixa anar el polsador.':'Mantén premut · '+changes+' de 6 canvis.';
  };
}

function bindDice(button,part,send,signal){
  const surface=document.getElementById('pan-surface');
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal});
  let held;
  function change(key,active){
    if(active?held!==undefined:held!==key)return;
    held=active?key:undefined;
    part.classList.toggle('pushed',active);
    button.setAttribute('aria-pressed',String(active));
    send(active);
  }
  for(const el of [surface,button]){
    on(el,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      const r=part.getBoundingClientRect();
      if(el===surface&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))return;
      el.setPointerCapture(e.pointerId);
      change(e.pointerId,true);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(el,type,e=>change(e.pointerId,false));
  }
  for(const type of ['keydown','keyup'])on(button,type,e=>{
    if(e.code==='Space'||e.code==='Enter'){
      e.preventDefault();
      change(e.code,type==='keydown');
    }
  });
  const release=()=>{if(held!==undefined)change(held,false)};
  on(window,'blur',release);
  on(button,'blur',()=>{if(typeof held==='string')release()});
  signal.addEventListener('abort',()=>part.classList.remove('pushed'));
}

export function digitPanel(task){
  const box=document.getElementById('truth');
  box.hidden=false;
  box.innerHTML=`<div class="digit-panel">
    <strong></strong><output></output>
    <div class="digit-row"><svg viewBox="0 7 40 42" aria-hidden="true"></svg><div class="digit-bits"></div></div>
    ${task.dice?'<button class="digit-press" type="button">Mantén premut · D10</button>':''}
    <p role="status"></p></div>`;
  const panel=box.firstElementChild;
  const title=panel.querySelector('strong'),status=panel.querySelector('p');
  const svg=panel.querySelector('svg'),output=panel.querySelector('output');
  COMPS['5161as'].render(svg);
  let preview=0,displayed;
  const lamps=segments.map(key=>svg.querySelector('[data-lamp="'+key+'"]'));
  const buttons=segments.map((key,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.innerHTML=key+'<small>D'+(i+2)+'</small>';
    b.onclick=()=>{preview^=1<<i;show(preview)};
    panel.querySelector('.digit-bits').prepend(b);
    return b;
  });
  const press=panel.querySelector('.digit-press');
  function show(value){
    if(value===displayed)return;
    displayed=value;
    output.textContent='0b'+value.toString(2).padStart(8,'0')+' = '+value;
    buttons.forEach((b,i)=>{
      const lit=!!(value&(1<<i));
      lamps[i].classList.toggle('lit',lit);
      b.setAttribute('aria-pressed',String(lit));
    });
  }
  function mode(live){
    title.textContent=live?'Uno en directe':'Explora';
    for(const b of buttons)b.disabled=live;
    if(press){
      press.disabled=!live;
      press.setAttribute('aria-pressed','false');
    }
    status.textContent=live?'Llegint els pins…':'Toca les lletres per provar un patró. Prem Simula per veure el teu codi.';
    show(live?0:preview);
  }
  mode(false);
  function connect(free,worker){
    const index=free.devices.findIndex(d=>d.type==='button'&&d.pins.digital===10&&d.up);
    if(free.issues.length||free.paths.length!==8||task.dice&&index<0)
      throw Error(free.issues[0]||'Revisa les connexions del visualitzador i del polsador.');
    const events=new AbortController();
    const check=task.dice?checkDice():checkSequence(task);
    let verdict='Llegint els pins…',candidate,since,wasPressed,failed=false;
    mode(true);
    if(press)bindDice(press,document.getElementById('comp-'+free.devices[index].id),
      value=>worker.postMessage({control:{index,value}}),events.signal);
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles){
        let value=0;
        for(const path of paths){
          path.active=frame.levels[path.number];
          path.observed ||= path.active;
          if(path.active)value|=1<<segments.indexOf(path.channel);
        }
        show(value);
        const ms=cycles/16000;
        const input=frame.values[index];
        if(value!==candidate){
          candidate=value;
          since=ms;
          wasPressed=input?.active;
        }
        if(!failed&&verdict!==true&&ms-since>=25){
          // A digit written while pressed can settle just after release.
          const result=check(value,ms,since,wasPressed?{...input,active:true}:input);
          wasPressed=false;
          failed=!!result.error;
          const next=failed?result.error+' Corregeix i reinicia.':result;
          if(next!==verdict){
            verdict=next;
            status.textContent=next===true?'✓ Seqüència comprovada.':next;
          }
        }
        return {mask,pitch:0};
      },
      close(){events.abort();mode(false)}
    };
  }
  return {ready:()=>true,connect};
}
