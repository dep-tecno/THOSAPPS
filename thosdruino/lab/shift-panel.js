const letters='HGFEDCBA';
const bits=value=>value.toString(2).padStart(8,'0');
const byId=id=>document.getElementById(id);
function text(el,value){
  if(el.textContent!==value)el.textContent=value;
}

// Read the two registers separately. A pulse on RCLK can change the LEDs
// without changing the shift register, and SRCLK can do the opposite.
function checkOutput(mode){
  const [values,interval]={
    fixed:[[5],500],alternate:[[170,85],500],hold:[[15,240],1000],
    travel:[[1,2,4,8,16,32,64,128],250]
  }[mode];
  let step=0,start,candidate,since,verdict;
  return (lit,shift,ms)=>{
    if(verdict)return verdict;
    const state=mode==='hold'?lit+256*shift:lit;
    if(state!==candidate){candidate=state;since=ms}
    const waiting=mode==='fixed'?'Comprovant QA i QC…':'Pas '+(step+1)+' de '+values.length+' · '+interval+' ms';
    if(ms-since<30)return waiting;
    const fail=reason=>verdict=reason+' Corregeix i reinicia.';
    if(mode==='hold'&&shift!==240)return fail('Prepara 11110000 abans de la primera espera.');
    if(start===undefined){
      if(lit!==values[0])return fail('Revisa el primer patró i l’ordre dels bits.');
      start=since;
    }
    if(mode==='fixed'){
      if(lit!==5)return fail('Mantén només QA i QC encesos.');
      if(ms-start>=500)verdict=true;
    }else if(lit!==values[step]){
      const next=(step+1)%values.length;
      if(lit!==values[next])return fail('Revisa l’ordre dels LED.');
      if(Math.abs(since-start-interval)>45)return fail('Cada pas ha de durar '+interval+' ms.');
      if(next===0)verdict=true;
      step=next;
      start=since;
    }else if(ms-start>interval+70)return fail('Cal canviar de patró cada '+interval+' ms.');
    return verdict||waiting;
  };
}

function inputControls(task,ui,free,worker){
  const cases=task.copyBits?[0,1,2,4,8,16,32,64,128,165,255]:
    task.mode==='first'?[0,128,64,192]:[0,133,5,129,132,197,161];
  const checked=new Set();
  const indices=[...letters].map(key=>free.devices.findIndex(d=>d.logicButton?.key===key));
  if(indices.includes(-1))throw Error('Revisa els polsadors A–H.');
  const parts=indices.map(i=>byId('comp-'+free.devices[i].id));
  const events=new AbortController();
  const options={signal:events.signal};
  let selected=0,since,last;
  function choose(mask){
    selected=mask;
    since=undefined;
    indices.forEach((index,i)=>worker.postMessage({control:{index,value:!!(mask&(128>>i))}}));
  }
  function toggle(i){choose(selected^(128>>i))}
  ui.inputs.forEach((b,i)=>{
    b.disabled=false;
    b.addEventListener('click',()=>toggle(i),options);
  });
  const upcoming=()=>cases.find(value=>!checked.has(value));
  function update(){
    text(ui.value,checked.size+' / '+cases.length);
    const next=upcoming();
    ui.next.disabled=next===undefined;
    text(ui.next,next===undefined?'Totes les proves fetes':'Prova '+bits(next));
  }
  update();
  ui.next.addEventListener('click',()=>choose(upcoming()),options);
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
  function sample(frame,parallel,lit,ms){
    let actual=0;
    indices.forEach((index,i)=>{
      const active=frame.values[index].active;
      if(active)actual|=128>>i;
      parts[i].classList.toggle('pushed',active);
      ui.inputs[i].setAttribute('aria-pressed',String(active));
    });
    text(ui.reading,'Captura · '+(parallel.captured==null?'–':bits(parallel.captured)));
    if(actual!==selected)return 'Esperant els polsadors…';
    const first=task.mode==='first';
    const expected=task.copyBits?actual:Number(first?!!(actual&128):actual===133);
    const issue=parallel.captured!==actual?'Fes un pols baix a /PL i torna a HIGH.':
      !first&&parallel.readable!==actual?'Llegeix els vuit bits. Avança CLK després de llegir QH.':
      lit!==expected?task.copyBits?'Comprova l’ordre de H a A i el pols de RCLK.':
      first?'El LED verd ha de seguir H.':'Revisa els vuit bits de la clau.':'';
    if(last!==issue||since===undefined){since=ms;last=issue}
    if(ms-since<130)return 'Comprovant la lectura…';
    if(issue){
      if(checked.delete(actual))update();
      return issue;
    }
    if(cases.includes(actual)&&!checked.has(actual)){checked.add(actual);update()}
    return checked.size===cases.length||'✓ Lectura correcta. Prova la combinació següent.';
  }
  return {sample,close(){events.abort();parts.forEach(p=>p.classList.remove('pushed'))}};
}

export function shiftPanel(task){
  const box=byId('truth');
  box.hidden=false;
  box.innerHTML=`<div class="shift-panel">
    <strong></strong><span class="truth-value"></span>
    <div class="shift-grid"></div>
    <div class="shift-tools"><span></span><button type="button"></button></div>
    <p role="status"></p></div>`;
  const panel=box.firstElementChild,grid=panel.querySelector('.shift-grid');
  const ui={value:panel.querySelector('.truth-value'),status:panel.querySelector('p'),
    reading:panel.querySelector('.shift-tools span'),next:panel.querySelector('button')};
  const title=task.copyBits?'165 → 595':task.readBits?'74HC165 · Entrades':'74HC595 · Sortides';
  text(panel.querySelector('strong'),title);
  function row(name,buttons=false){
    const label=document.createElement('span');
    text(label,name);
    grid.append(label);
    return [...letters].map(key=>{
      const cell=document.createElement(buttons?'button':'b');
      if(buttons){cell.type='button';text(cell,key)}
      grid.append(cell);
      return cell;
    });
  }
  if(task.readBits)ui.inputs=row('Prem',true);
  else{
    row('Bit').forEach((cell,i)=>text(cell,letters[i]));
    ui.shift=row('Dins');
  }
  if(!task.readBits||task.copyBits)ui.leds=row('LED');
  ui.next.parentElement.hidden=!task.readBits;
  function show(cells,value){
    cells?.forEach((el,i)=>{
      const high=!!(value&(128>>i));
      text(el,value==null?'–':high?'1':'0');
      el.classList.toggle('on',high);
    });
  }
  function reset(){
    text(ui.value,'–');
    text(ui.status,task.readBits?'Prem Simula. Toca les lletres o tria la prova proposada.':'Dins mostra els bits preparats. LED mostra les sortides de QH a QA.');
    ui.inputs?.forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed','false')});
    text(ui.reading,'Captura · –');
    ui.next.disabled=true;
    text(ui.next,'Prova');
    show(ui.shift,null);
    show(ui.leds,null);
  }
  reset();
  function connect(free,worker){
    const src=free.devices.findIndex(d=>d.type==='74hc165');
    const dest=free.devices.findIndex(d=>d.type==='74hc595');
    if(free.issues.length||task.readBits&&src<0||ui.leds&&dest<0||free.paths.length!==(ui.leds?8:1))
      throw Error(free.issues[0]||'Revisa les connexions dels registres.');
    const buttons=task.readBits?inputControls(task,ui,free,worker):null;
    const check=buttons?null:checkOutput(task.mode);
    let verdict='Llegint els registres…';
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles){
        const output=frame.values[dest];
        let lit=0;
        for(const path of paths){
          path.active=path.chip?!!output.out[path.chip.key]:frame.levels[path.number];
          path.observed ||= path.active;
          if(path.active)lit|=path.chip?128>>letters.indexOf(path.chip.key[1]):1;
        }
        show(ui.leds,lit);
        show(ui.shift,output?.shift);
        if(!buttons)text(ui.value,'LED · '+lit);
        const ms=cycles/16000;
        verdict=frame.blocked[src]!=null?'D7 ha de ser una entrada.':
          frame.floating!=null?'Configura D'+frame.floating+' com a OUTPUT.':
          buttons?buttons.sample(frame,frame.values[src].parallel,lit,ms):check(lit,output.shift,ms);
        text(ui.status,verdict===true?'✓ Comprovació completada.':verdict);
        return {mask,pitch:0};
      },
      close(){buttons?.close();reset()}
    };
  }
  return {ready:()=>true,connect};
}
