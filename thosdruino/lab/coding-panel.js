import {inputs} from './coding.js?v=avr-59';
import {patterns,segments} from './digits.js?v=avr-58';

const byId=id=>document.getElementById(id);
function text(el,value){
  if(el.textContent!==value)el.textContent=value;
}

export function codingPanel(task){
  const box=byId('truth');
  box.hidden=false;
  box.innerHTML=`<div class="coding-panel">
    <strong></strong><span class="truth-value"></span>
    <div class="coding-controls"></div>
    <p class="coding-reading"></p><p role="status"></p></div>`;
  const panel=box.firstElementChild;
  const ui={
    title:panel.querySelector('strong'),value:panel.querySelector('.truth-value'),
    controls:panel.querySelector('.coding-controls'),reading:panel.querySelector('.coding-reading'),
    status:panel.querySelector('[role=status]')
  };
  const display=task.chip==='74hc148'?priority(task,ui):bcd(task,ui);
  display.reset();
  function connect(free,worker){
    const chip=free.devices.findIndex(d=>d.type===task.chip);
    const total=task.chip==='cd4511'?7:task.signal?1:3;
    if(free.issues.length||chip<0||free.paths.length!==total)
      throw Error(free.issues[0]||'Revisa les connexions del circuit integrat.');
    const run=display.start(free,worker);
    let verdict='Llegint el xip…';
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles){
        const state=frame.values[chip];
        const blocked=frame.blocked[chip];
        let lit=0;
        for(const path of paths){
          path.active=path.chip?!state.unstable&&!!state.out[path.chip.key]:frame.levels[path.number];
          path.observed ||= path.active;
          if(path.active)lit|=1<<(path.chip?segments.indexOf(path.channel):path.number-6);
        }
        verdict=blocked!=null?'Configura D'+blocked+' com a entrada.':
          state.unstable?'El senyal no és estable.':run.sample(frame,state,lit,cycles/16000);
        text(ui.status,verdict===true?'✓ Comprovació completada.':verdict);
        return {mask,pitch:0};
      },
      close(){run.close?.();display.reset()}
    };
  }
  return {ready:()=>true,connect};
}

function priority(task,ui){
  ui.title.textContent='74HC148 · Prioritat';
  const labels=Array.from({length:8},(_,mask)=>inputs.filter((_,i)=>mask&(1<<i)).join('+')||'Cap');
  const buttons=labels.map(label=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    ui.controls.append(button);
    return button;
  });
  const reset=()=>{
    text(ui.value,'0 / 8');
    text(ui.reading,'Polsadors d’esquerra a dreta · I1, I3 i I6');
    text(ui.status,'Prem Simula. Tria una combinació o toca els polsadors del circuit.');
    buttons.forEach(b=>{
      b.disabled=true;
      b.removeAttribute('aria-pressed');
      delete b.dataset.checked;
    });
  };
  function start(free,worker){
    const indices=inputs.map(key=>free.devices.findIndex(d=>d.logicButton?.key===key));
    if(indices.includes(-1))throw Error('Falta un polsador del 74HC148.');
    const parts=indices.map(i=>byId('comp-'+free.devices[i].id));
    const checked=new Set();
    let selected=0,since,last;
    const events=new AbortController();
    const options={signal:events.signal};
    function select(mask){
      selected=mask;
      since=undefined;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mask)));
    }
    function choose(mask){
      select(mask);
      indices.forEach((index,i)=>worker.postMessage({control:{index,value:!!(mask&(1<<i))}}));
    }
    select(0);
    buttons.forEach((b,i)=>{
      b.disabled=false;
      b.addEventListener('click',()=>choose(i),options);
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
      if(i>=0)choose(selected^(1<<i));
    },options);
    function sample(frame,{out,stored},lit,ms){
      let actual=0;
      indices.forEach((index,i)=>{
        const active=frame.values[index].active;
        parts[i].classList.toggle('pushed',active);
        if(active)actual|=1<<i;
      });
      if(actual!==selected)return 'Esperant els polsadors…';
      const bits=[2,1,0].map(i=>Number(out['/A'+i])).join('');
      const winner=stored<0?'Cap petició':'Guanya I'+stored;
      text(ui.reading,'/GS = '+Number(out['/GS'])+(task.signal?'':' · /A2 /A1 /A0 = '+bits)+' · '+winner);
      if(last!==lit||since===undefined){since=ms;last=lit}
      if(ms-since<150)return 'Comprovant els LED…';
      const expected=task.signal?Number(!out['/GS']):stored<0?0:
        task.indicator?1<<inputs.indexOf('I'+stored):stored;
      const ok=lit===expected;
      if(ok)checked.add(actual);
      else checked.delete(actual);
      buttons[actual].dataset.checked=String(ok);
      text(ui.value,checked.size+' / 8');
      if(!ok)return task.signal?'Recorda que /GS és actiu a LOW.':task.indicator?
        'Revisa quin LED correspon a la petició guanyadora.':'Inverteix els bits del xip i comprova els pesos 4, 2 i 1.';
      if(checked.size===8)return true;
      return '✓ '+labels[actual]+' · Prova ara '+labels.find((_,i)=>!checked.has(i))+'.';
    }
    return {sample,close(){events.abort();parts.forEach(p=>p.classList.remove('pushed'))}};
  }
  return {reset,start};
}

function bcd(task,ui){
  ui.title.textContent='CD4511 · BCD';
  ui.controls.classList.add('coding-bcd');
  ui.controls.innerHTML='<svg viewBox="0 7 40 42" aria-hidden="true"></svg><div></div>';
  const svg=ui.controls.firstChild;
  COMPS['5161as'].render(svg);
  const lamps=segments.map(key=>svg.querySelector('[data-lamp="'+key+'"]'));
  const bits=['D · 8','C · 4','B · 2','A · 1'].map(label=>{
    const bit=document.createElement('span');
    bit.textContent=label;
    bit.append(document.createElement('b'));
    ui.controls.lastChild.append(bit);
    return bit.lastChild;
  });
  function reset(){
    text(ui.value,'LE = –');
    text(ui.reading,'D, C, B i A indiquen els pesos de cada bit.');
    text(ui.status,'Prem Simula i compara el valor enviat amb la xifra visible.');
    bits.forEach(bit=>text(bit,'–'));
    lamps.forEach(lamp=>lamp.classList.remove('lit'));
  }
  function start(free){
    const {pins}=free.devices.find(d=>d.type==='cd4511');
    // Input byte, LE and expected visible digit are deliberately independent.
    const follow=x=>[x,0,x];
    const sequence=task.freeze?[follow(4),[5,1,4],[6,1,4],follow(7)]:
      task.mode==='hold'?[follow(3),[7,1,3],follow(7)]:task.mode==='count'?
      Array.from({length:10},(_,i)=>follow(i)):[follow(3),follow(6)];
    const interval=task.mode==='count'?500:1000;
    let candidate,since,startTime,step=0,verdict;
    function observe(frame,lit){
      const le=Number(frame.levels[pins.LE]);
      let value=0;
      bits.forEach((bit,i)=>{
        const high=Number(frame.levels[pins['DCBA'[i]]]);
        text(bit,String(high));
        value=value*2+high;
      });
      lamps.forEach((lamp,i)=>lamp.classList.toggle('lit',!!(lit&(1<<i))));
      const digit=patterns.indexOf(lit);
      text(ui.value,le?'LE = 1 · Reté':'LE = 0 · Passa');
      text(ui.reading,'Enviat · '+value+'     Visible · '+(digit<0?'–':digit));
      return [value,le,digit];
    }
    function sample(frame,state,lit,ms){
      const actual=observe(frame,lit);
      if(verdict)return verdict;
      const key=actual.join(',');
      if(candidate!==key){candidate=key;since=ms}
      const waiting='Comprovant el pas '+(step+1)+' de '+sequence.length+'…';
      // Ignore the short intermediate patterns between digitalWrite calls.
      if(ms-since<30)return waiting;
      const fail=reason=>verdict=reason+' Corregeix i reinicia.';
      if(frame.floating!=null)return fail('Configura D'+frame.floating+' com a OUTPUT.');
      let wrapped=false;
      if(startTime!==undefined&&key!==sequence[step].join(',')){
        if(Math.abs(since-startTime-interval)>45)return fail('Cada pas ha de durar '+interval+' ms.');
        step=(step+1)%sequence.length;
        wrapped=step===0;
        startTime=since;
      }
      const [x,le,digit]=sequence[step];
      if(actual[0]!==x)return fail('Revisa el BCD. Cal enviar el '+x+'.');
      if(actual[1]!==le)return fail('Amb el '+x+' a les entrades, LE ha de valer '+le+'.');
      if(actual[2]!==digit)return fail('Revisa quan actives LE. Cal veure el '+digit+'.');
      if(wrapped)return verdict=true;
      startTime??=since;
      if(ms-startTime>interval+70)return fail('Cal avançar cada '+interval+' ms.');
      return waiting;
    }
    return {sample};
  }
  return {reset,start};
}
