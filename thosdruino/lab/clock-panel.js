import {presets} from './clock.js?v=avr-61';

const byId=id=>document.getElementById(id);
function text(el,value){
  if(el.textContent!==value)el.textContent=value;
}

// Keep one second of transitions from the simulated NE555, including pauses.
function plot(line){
  const events=[];
  let last=-Infinity;
  return (ms,high)=>{
    const y=high?6:34;
    if(events.at(-1)?.y!==y)events.push({ms,y});
    if(ms-last<30)return;
    last=ms;
    const left=ms-1000;
    while(events.length>1&&events[1].ms<=left)events.shift();
    const x=t=>Math.max(0,Math.round((t-left)*.3));
    let path='M'+x(events[0].ms)+' '+events[0].y;
    for(const edge of events.slice(1))path+=' H'+x(edge.ms)+' V'+edge.y;
    line.setAttribute('d',path+' H300');
  };
}

function readSerial(task,timing,reading,record){
  const expected=1000*(timing.high+(task.period?timing.low:0));
  let measured,buffer='',message='Esperant la mesura en mil·lisegons…',correct=0;
  return (tx,baud)=>{
    if(!baud||Math.abs(baud-9600)>384)return 'Configura Serial.begin(9600).';
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){
        if(buffer.length<48)buffer+=String.fromCharCode(byte);
        continue;
      }
      const value=Number(buffer.trim());
      buffer='';
      const valid=Number.isFinite(value)&&Math.abs(value-expected)<3;
      text(reading,'Sèrie · '+(Number.isFinite(value)?value+' ms':'?'));
      if(valid)measured=value;
      correct=valid?correct+1:0;
      message=valid?'Primera mesura correcta. Repetim…':task.period?
        'Suma HIGH i LOW i envia el resultat en ms.':'Mesura HIGH i envia només el nombre de ms.';
    }
    if(correct<2)return message;
    return task.period?record(measured):true;
  };
}

function bindButton(button,device,index,worker,signal){
  const part=byId('comp-'+device.id);
  let pressed=false,tap;
  function toggle(){
    pressed=!pressed;
    worker.postMessage({control:{index,value:pressed}});
  }
  button.disabled=false;
  button.addEventListener('click',toggle,{signal});
  const surface=byId('pan-surface');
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
    text(button,active?'Deixa anar D7':'Prem D7');
  };
}

// A sketch can trail the OUT edge by a few instructions. Ignore only the
// transition window, then require the clock, the control pins and the actual
// LED paths to agree before accepting a complete cycle or a button sequence.
function checkClock(task,period){
  let previous,edge=0,held=false,change=0,step,changes=0,phase='run',pausedAt;
  let previousRise,initial;
  function restart(reason){
    phase='run';
    changes=0;
    step=undefined;
    previousRise=undefined;
    return reason;
  }
  return (ms,high,enabled,pins,button,count,lit)=>{
    const pressed=!!button?.active;
    if(button?.needsPull)return restart('Configura D7 amb INPUT_PULLUP.');
    if(high!==previous){
      previous=high;
      edge=ms;
    }
    if(held!==pressed){
      held=pressed;
      change=ms;
      if(pressed){
        pausedAt=step;
        phase=phase==='ready'&&(!task.decade||step!==0)?'hold':'early';
      }else{
        phase=phase==='checked'?'resume':'run';
        step=undefined;
        previousRise=undefined;
        changes=0;
      }
    }
    if(ms-change<35)return 'Comprovant els senyals…';
    if(pressed&&phase==='early')return 'Deixa anar D7 i espera el senyal del panell.';
    const stop=pressed&&!task.decade;
    if(enabled===stop)return restart(stop?'Posa RST a LOW quan premis.':'Mantén el NE555 actiu amb D6 a HIGH.');
    if(ms-edge<22)return null;
    if(!stop&&ms-edge>period)return restart('No arriben polsos del NE555.');
    if(pins[3]!==high)return restart('Copia el nivell de D2 a D3 en cada volta.');
    if(task.decade){
      if(pins[5]!==!!(pressed&&task.pauseClock))return restart('Revisa INH a D5. Ha de controlar la pausa.');
      if(pins[4]!==!!(pressed&&task.resetClock))return restart('Revisa RESET a D4. HIGH manté el comptador a Q0.');
      if(lit!==1<<count)return restart('Revisa els LED del comptador.');
    }else if(lit!==Number(high))return restart('Comprova el LED de D3.');
    if(pressed){
      if(phase!=='hold'&&phase!=='checked')return 'Deixa anar D7 per tornar-ho a provar.';
      if(task.decade&&count!==(task.resetClock?0:pausedAt))
        return restart(task.resetClock?'El reinici ha de mantenir Q0.':'La pausa ha de conservar el LED anterior.');
      if(ms-change>=period*3)phase='checked';
      return phase==='checked'?'Deixa anar D7 per continuar.':'Mantén D7 premut…';
    }
    if(task.decade){
      if(step===undefined){
        if(initial===undefined){
          initial=count;
          if(count!==0)return 'Inicialitza el CD4017 a Q0 amb RESET. Reinicia la simulació.';
        }
        if(initial!==0)return 'Inicialitza el CD4017 a Q0 amb RESET. Reinicia la simulació.';
        if(phase==='resume'&&task.resetClock&&count>1)return restart('Després de Q0 cal avançar a Q1.');
        if(phase==='resume'&&task.pauseClock&&count!==pausedAt&&count!==(pausedAt+1)%10)
          return restart('Continua des del pas on has fet la pausa.');
        step=count;
      }else if(count!==step){
        if(count!==(step+1)%10||!high)return restart('El CD4017 ha d’avançar un pas a cada pujada.');
        if(previousRise!=null&&Math.abs(ms-previousRise-period)>48)return restart('Revisa el ritme del comptador.');
        step=count;
        previousRise=ms;
        changes++;
      }
    }else if(high&&previousRise!==edge){
      previousRise=edge;
      changes++;
    }
    if(!task.press)return task.decade?changes>=10||'Volta del comptador · '+changes+' de 10 passos':
      changes>=4||'Comprovant que el verd segueix els polsos…';
    if(phase==='resume')return changes>=2||'Comprovant la represa…';
    if(changes>=2&&(!task.decade||step!==0)){
      phase='ready';
      return 'Ara prem D7 i espera la comprovació.';
    }
    return 'Espera que avanci la seqüència…';
  };
}

export function clockPanel(task,saved){
  const box=byId('truth');
  box.hidden=false;
  box.innerHTML=`<div class="clock-panel">
    <strong>NE555 · OUT</strong><span class="truth-value"></span>
    <svg viewBox="0 0 300 40" preserveAspectRatio="none" role="img" aria-label="Nivell del NE555 durant l’últim segon">
      <path fill="none" stroke="#81ebd2" stroke-width="2"/>
    </svg>
    <div class="clock-values"></div>
    <div class="clock-steps"></div>
    <div class="clock-info"><span></span><button type="button">Prem D7</button></div>
    <p role="status"></p></div>`;
  const panel=box.firstElementChild,level=panel.querySelector('.truth-value');
  const line=panel.querySelector('path'),status=panel.querySelector('p');
  const values=panel.querySelector('.clock-values'),steps=panel.querySelector('.clock-steps');
  const reading=panel.querySelector('.clock-info span'),button=panel.querySelector('button');
  button.hidden=!task.press;
  const cells=task.decade?Array.from({length:10},(_,i)=>{
    const cell=document.createElement('span');
    text(cell,'Q'+i);
    steps.append(cell);
    return cell;
  }):[];
  const choices=[];
  if(task.period){
    values.classList.add('clock-experiment');
    const selected=Number.isInteger(saved?.selected)&&presets[saved.selected]?saved.selected:0;
    function apply(i){
      const preset=presets[i];
      for(const part of state.components)if(part.clockPart)part.value=preset[part.clockPart];
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      renderAll();
    }
    presets.forEach(({rb,c},i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.innerHTML=rb+' · '+c+'<b>–</b>';
      b.setAttribute('aria-label','RB '+rb+' i C '+c);
      const ms=saved?.readings?.[i];
      if(Number.isFinite(ms)&&ms>0&&ms<2000){
        b.dataset.ms=ms;
        text(b.lastChild,ms+' ms');
      }
      b.addEventListener('click',()=>{
        apply(i);
        values.dispatchEvent(new Event('change',{bubbles:true}));
      });
      values.append(b);
      choices.push(b);
    });
    apply(selected);
  }else if(!task.decade)text(values,'RA 10 kΩ · RB 10 kΩ · C 10 µF');
  function record(ms){
    const choice=choices.find(b=>b.getAttribute('aria-pressed')==='true');
    if(choice.dataset.ms!==String(ms)){
      choice.dataset.ms=ms;
      text(choice.lastChild,ms+' ms');
      values.dispatchEvent(new Event('change',{bubbles:true}));
    }
    const done=choices.filter(b=>b.dataset.ms).length;
    return done===choices.length||done+' de 3 · Atura, tria una altra parella i torna a simular.';
  }
  function reset(){
    text(level,'–');
    text(reading,task.measure?'Sèrie · 9600 bauds':'Finestra · 1 s');
    text(status,task.period?'RA = 10 kΩ. Tria RB i C i prem Simula.':'Prem Simula per observar els polsos.');
    button.disabled=true;
    button.setAttribute('aria-pressed','false');
    text(button,'Prem D7');
    choices.forEach(b=>b.disabled=false);
    line.removeAttribute('d');
    for(const cell of cells)cell.classList.remove('on');
  }
  reset();
  function connect(free,worker){
    const find=key=>free.devices.findIndex(d=>d.type===key);
    const timer=find('ne555'),counter=find('cd4017'),input=find('button');
    if(free.issues.length||timer<0||task.decade&&counter<0||task.press&&input<0||free.paths.length!==(task.decade?10:1))
      throw Error(free.issues[0]||'Revisa les connexions del rellotge.');
    choices.forEach(b=>b.disabled=true);
    const events=new AbortController();
    const showButton=task.press?bindButton(button,free.devices[input],input,worker,events.signal):null;
    const timing=free.devices[timer].logic.timing;
    const period=1000*(timing.high+timing.low);
    const graph=plot(line),serial=readSerial(task,timing,reading,record),check=checkClock(task,period);
    let verdict='Llegint el rellotge…';
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud){
        const ms=cycles/16000;
        const {out,enabled}=frame.values[timer],count=frame.values[counter]?.count;
        const high=out.OUT;
        let lit=0;
        for(const path of paths){
          path.active=path.chip?!!frame.values[path.chip.index].out[path.chip.key]:frame.levels[path.number];
          path.observed ||= path.active;
          if(path.active)lit|=task.decade?1<<Number(path.chip.key.slice(1)):1;
        }
        graph(ms,high);
        text(level,high?'HIGH':'LOW');
        if(!task.measure)text(reading,task.decade?'CLK '+Number(frame.levels[3])+' · RESET '+Number(frame.levels[4])+' · INH '+Number(frame.levels[5]):'LED · '+(lit?'encès':'apagat'));
        cells.forEach((cell,i)=>cell.classList.toggle('on',!!(lit&(1<<i))));
        showButton?.(frame.values[input].active);
        if(verdict!==true||task.measure){
          const result=frame.blocked[timer]!=null?'D2 ha de ser una entrada.':
            frame.floating!=null?'Configura D'+frame.floating+' com a OUTPUT.':
            task.measure?(!enabled?'Activa el NE555 amb D6.':serial(tx,baud)):
            check(ms,high,enabled,frame.levels,frame.values[input],count,lit);
          if(result!=null&&verdict!==true)verdict=result;
          text(status,verdict===true?'✓ Comprovació completada.':verdict);
        }
        return {mask,pitch:0};
      },
      close(){events.abort();reset()}
    };
  }
  return {ready:()=>true,connect};
}
