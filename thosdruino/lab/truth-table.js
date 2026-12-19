const $=id=>document.getElementById(id);
function text(el,value){
  if(el.textContent!==value)el.textContent=value;
}

// Keep the prediction in the notebook. Measurements belong to a single run.
export function truthTable(task,prediction){
  const box=$('truth');
  box.replaceChildren();
  box.hidden=!task?.gates;
  if(box.hidden)return;
  const count=task.one?2:4;
  const signals=task.dual?['Y','Z']:['Y'];
  const saved=typeof prediction==='string'&&/^[?01]+$/.test(prediction)&&prediction.length===count*signals.length?prediction:'';
  const heading=document.createElement('strong');
  heading.textContent=(task.dual?'Taula · ':'Taula de veritat · ')+task.gateName;
  const calculation=document.createElement('output');
  calculation.className='truth-value';
  calculation.setAttribute('aria-label','Resultat dels xips');
  const tip=document.createElement('p');
  const table=document.createElement('table');
  table.setAttribute('aria-label','Taula de veritat · '+task.gateName);
  const rows=[task.one?'Prova A':'Prova A B',...signals.map(s=>'Predicció '+s),
    ...signals.map(s=>s+' del xip'),'Programa'].map(label=>{
    const row=table.insertRow();
    const cell=document.createElement('th');
    cell.scope='row';
    cell.textContent=label;
    row.append(cell);
    return row;
  });
  const result=document.createElement('p');
  result.setAttribute('role','status');
  if(task.dual)box.append(calculation);
  box.append(heading,tip,table,result);
  const buttons=[],selects=[],measured=[],checked=[];
  const combos=Array.from({length:count},(_,i)=>i.toString(2).padStart(task.one?1:2,'0'));
  function message(value){text(result,value)}
  function prompt(){
    message(selects.some(s=>s.value==='?')?'Completa la predicció i prem Simula.':'Prem Simula per comprovar la taula.');
  }
  function reset(){
    text(calculation,task.dual==='sum'?'Z Y':task.dual?'A ? B':'');
    text(tip,'0 = lliure · 1 = premut. Prediu '+signals.join(' i ')+'.');
    selects.forEach(s=>s.onchange=prompt);
    measured.forEach(cell=>{
      text(cell,'–');
      delete cell.dataset.ok;
    });
    buttons.forEach((b,i)=>{
      b.disabled=true;
      b.setAttribute('aria-pressed','false');
      b.onclick=null;
      text(checked[i],'–');
      delete checked[i].dataset.ok;
    });
    prompt();
  }
  combos.forEach((bits,i)=>{
    const press=document.createElement('button');
    press.type='button';
    press.textContent=bits.split('').join(' ');
    const label='A = '+bits[0]+(task.one?'':' i B = '+bits[1]);
    press.setAttribute('aria-label','Prova '+label);
    press.title='Prova '+label;
    rows[0].insertCell().append(press);
    signals.forEach((key,j)=>{
      const select=document.createElement('select');
      select.setAttribute('aria-label','Predicció de '+key+' per a '+label);
      for(const choice of ['?','0','1'])select.add(new Option(choice,choice));
      const pos=j*count+i;
      select.value=saved[pos]||'?';
      rows[1+j].insertCell().append(select);
      measured[pos]=rows[1+signals.length+j].insertCell();
      selects[pos]=select;
    });
    checked.push(rows.at(-1).insertCell());
    buttons.push(press);
  });
  reset();
  function ready(){
    const missing=selects.find(s=>s.value==='?');
    if(!missing)return true;
    message('Falta una predicció. Tria 0 o 1 a cada columna.');
    missing.focus();
    return false;
  }
  function connect(free,worker){
    const inputs=free.devices.map((d,i)=>d.logicButton?i:-1).filter(i=>i>=0);
    const outputs=signals.map((_,j)=>free.devices.findIndex(d=>d.logic&&d.pins['1Y']===(j?7:4)));
    if(free.issues.length||inputs.length!==(task.one?1:2)||outputs.includes(-1)||free.paths.length!==(task.pair?2:1))
      throw Error(free.issues[0]||'Revisa les connexions dels xips i els LED.');
    const parts=inputs.map(i=>$('comp-'+free.devices[i].id));
    const verified=new Set();
    let selected=0,started=null,lastEdge,previous,edges=0,period,correctSince;
    let verdict='Prova totes les combinacions.';
    text(tip,'Tria una columna o toca els polsadors. 1 = premut.');
    function choose(i){
      selected=i;
      if(task.dual)text(calculation,'…');
      started=null;
      verified.delete(i);
      text(checked[i],'…');
      delete checked[i].dataset.ok;
      verdict='Comprovant els LED…';
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      inputs.forEach((index,j)=>worker.postMessage({control:{index,value:combos[i][j]==='1'}}));
      message(verdict);
    }
    buttons.forEach((b,i)=>{
      b.disabled=false;
      b.onclick=()=>choose(i);
    });
    selects.forEach((select,pos)=>select.onchange=()=>choose(pos%count));
    // The transparent navigation surface covers the drawing. A tap toggles
    // a button, but a drag still pans the circuit, including in expanded view.
    const surface=$('pan-surface');
    const events=new AbortController();
    const options={signal:events.signal};
    let tap;
    surface.addEventListener('pointerdown',e=>{
      tap=e.isPrimary&&e.button===0?e:null;
    },options);
    surface.addEventListener('pointerup',e=>{
      if(!tap||e.pointerId!==tap.pointerId||Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>5)return;
      const j=parts.findIndex(part=>{
        const {x,y,width,height}=part.querySelector('[data-switch]').getBoundingClientRect();
        return Math.hypot(e.clientX-x-width/2,e.clientY-y-height/2)<Math.max(11,height);
      });
      if(j>=0)choose(selected^(1<<(inputs.length-1-j)));
      tap=null;
    },options);
    // The circuit starts with both buttons released. The worker must receive
    // the firmware before it can process any button events.
    buttons[0].setAttribute('aria-pressed','true');
    // Compare the measured IC output with the prediction, then independently
    // check the sketch's GPIO response using the AVR clock, including blink.
    function sample(frame,cycles){
      const i=selected;
      const actual=inputs.map((k,j)=>{
        const high=frame.values[k].level;
        parts[j]?.classList.toggle('pushed',high);
        return high?'1':'0';
      }).join('');
      if(actual!==combos[i])return;
      const [y,z]=outputs.map(index=>Number(frame.values[index].out['1Y']));
      const first=Number(frame.levels[5]),second=Number(frame.levels[6]);
      const ms=cycles/16000;
      if(started===null){
        started=ms;
        lastEdge=period=null;
        previous=first;
        edges=0;
        correctSince=null;
      }
      if(ms-started<10)return;
      // Read both bits from the simulated chip outputs. Z is the carry.
      if(task.dual==='sum')text(calculation,actual[0]+' + '+actual[1]+' = '+z+y+'₂');
      if(task.dual==='compare')text(calculation,actual[0]+(z?' > ':y?' < ':' = ')+actual[1]);
      const mistakes=[];
      signals.forEach((key,j)=>{
        const pos=j*count+i;
        const value=String(j?z:y);
        const match=selects[pos].value===value;
        text(measured[pos],value+(match?' ✓':' ×'));
        measured[pos].dataset.ok=String(match);
        if(!match)mistakes.push(key);
      });
      const predicted=!mistakes.length;
      let issue='';
      const blocked=outputs.find(index=>frame.values[index].unstable||frame.blocked[index]!=null);
      if(blocked!==undefined)issue='Configura D'+free.devices[blocked].pins['1Y']+' com a entrada.';
      else if(task.blink&&y){
        if(previous!==first){
          if(lastEdge!==null){
            period=ms-lastEdge;
            edges=Math.abs(period-task.blink)<=35?edges+1:0;
          }
          lastEdge=ms;
          previous=first;
        }
        if(ms-(lastEdge??started)>task.blink+60){edges=0;issue='D5 ha de canviar cada '+task.blink+' ms.'}
        else if(period!==null&&!edges)issue='D5 canvia al cap de '+Math.round(period)+' ms. Calen '+task.blink+' ms.';
        else if(edges<2)issue='Mesurant el parpelleig de D5…';
      }else{
        let d5=task.invert?1-y:y,d6=1-d5;
        if(task.dual==='sum')d6=z;
        if(task.dual==='compare'){
          d5=z;
          d6=y&&!z?1:0;
        }
        if(first!==d5||task.pair&&second!==d6){
          correctSince=null;
          issue='Revisa '+(task.pair?'els LED de D5 i D6.':'el LED de D5.');
        }else{
          correctSince??=ms;
          if(ms-correctSince<(task.blink?2*task.blink+70:120))issue='Comprovant els LED…';
        }
      }
      if(issue){
        verified.delete(i);
        const waiting=issue.endsWith('…')||ms-started<100;
        text(checked[i],waiting?'…':'Revisa');
        if(waiting)delete checked[i].dataset.ok;
        else checked[i].dataset.ok='false';
        verdict=issue;
      }else{
        if(predicted)verified.add(i);
        else verified.delete(i);
        text(checked[i],'✓');
        checked[i].dataset.ok='true';
        verdict=!predicted?'El programa funciona. Revisa la predicció de '+mistakes.join(' i ')+'.':verified.size===count?true:'Prova una altra columna. '+verified.size+' de '+count+' comprovades.';
      }
      message(verdict===true?'✓ Totes les combinacions són correctes.':verdict);
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles){
        for(const path of paths){
          path.active=frame.levels[path.number];
          path.observed ||= path.active;
        }
        sample(frame,cycles);
        return {mask,pitch:0};
      },
      close(){
        events.abort();
        for(const el of parts)el?.classList.remove('pushed');
        reset();
      }
    };
  }
  return {ready,connect};
}
