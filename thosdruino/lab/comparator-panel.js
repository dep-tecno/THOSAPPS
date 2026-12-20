import {voltage} from './analog.js?v=uno-20261216-35';

const tests={
  dark:[[15,50],[75,50],[35,50],[90,50]],
  adjust:[[35,50],[35,85],[35,25],[10,50],[80,50]],
  pair:[[10,50],[35,50],[75,50],[35,85]],
  classify:[[10,50],[35,50],[75,50],[35,85],[35,25]],
  hold:[[10,50,true],[35,50,true],[75,50,false],[35,50,false],[10,50,true]],
  alarm:[[10,50],[35,50],[35,85],[80,85],[10,85]],
  window:[[10,50],[35,50],[75,50],[35,85],[35,25],[95,25]]
};
const fmt=v=>v.toFixed(2).replace('.',',')+' V';
function text(el,value){
  if(el.textContent!==value)el.textContent=value;
}

// Observe both rising and falling transitions. Ignore the first partial
// interval, because a new light level may arrive halfway through delay().
function flashTest(){
  let last,start,first,count=0,wrong=false;
  return (red,green,ms)=>{
    if(green){count=0;last=undefined;start=undefined;return 'Apaga el verd durant l’alarma.'}
    first??=ms;
    if(red!==last){
      const elapsed=ms-start;
      last=red;
      if(start!=null){
        start=ms;
        if(Math.abs(elapsed-250)>40){
          count=0;
          wrong=true;
        }else{
          wrong=false;
          count++;
        }
      }else if(red)start=ms;
    }
    if(wrong)return 'Mantén cada nivell del vermell durant 250 ms.';
    if(ms-(start??first)>300){count=0;return 'Fes parpellejar el vermell cada 250 ms.'}
    return count>=4||'Mesurant dos parpelleigs del vermell…';
  };
}

function check(mode,step){
  const flash=flashTest();
  let stable,correct=0;
  return (ms,above,below,green,red,values,baud)=>{
    if(mode==='alarm'&&above)return flash(red,green,ms);
    const inside=above&&below;
    const expectGreen=mode==='hold'?step[2]:mode==='adjust'||mode==='pair'?above:
      mode==='alarm'?!above:mode==='window'?inside:false;
    const expectRed=mode==='window'?!inside:mode==='dark'||mode==='pair'?below:false;
    if(green!==expectGreen||red!==expectRed){
      stable=undefined;
      if(mode==='hold'&&inside)return 'Conserva l’estat anterior del fanal entre els dos límits.';
      return (green!==expectGreen?'El verd de D4':'El vermell de D5')+
        ((green!==expectGreen?expectGreen:expectRed)?' ha d’estar encès.':' ha d’estar apagat.');
    }
    stable??=ms;
    if(mode==='window'||mode==='classify'){
      if(!baud||Math.abs(baud-9600)>384)return 'Configura Serial.begin(9600).';
      const expected=(!above?0:below?1:2)-(mode==='window'?1:0);
      for(const value of values)correct=value===expected?correct+1:0;
      if(correct<2)return 'Envia el número de la zona amb Serial.println.';
    }
    return ms-stable>=(mode==='alarm'?600:320)||'Comprovant els nivells…';
  };
}

export function comparatorPanel({mode}){
  const box=document.getElementById('truth'),steps=tests[mode];
  const serial=mode==='classify'||mode==='window';
  box.hidden=false;
  box.innerHTML='<div class="cmp-panel">'+
    ['Llum','Llindar'].map(label=>'<label>'+label+'<input aria-label="'+label+'" type="range" min="0" max="100" value="0" disabled><span></span></label>').join('')+
    '<div class="cmp-track" aria-hidden="true"><div></div><i></i></div>'+
    '<div class="cmp-scale"><span>0 V</span><span>2,50 V</span><span>5 V</span></div>'+
    '<div class="cmp-state"><b></b><span></span><button type="button" disabled></button></div>'+
    '<p role="status"></p></div>';
  const get=sel=>box.querySelector(sel);
  const sliders=[...box.querySelectorAll('input')],labels=[...box.querySelectorAll('label span')];
  const marker=get('i'),band=get('.cmp-track div'),status=get('p'),next=get('button');
  const outputs=get('b'),reading=get('.cmp-state span');
  function levels(light,pot){
    const signal=voltage(true,light),limit=pot/40;
    text(labels[0],light+' % · '+fmt(signal));
    text(labels[1],pot+' % · '+fmt(limit));
    marker.style.left=signal*20+'%';
    band.style.left=limit*20+'%';
    band.style.background=signal>limit&&signal<2.5?'#5fd0b1':'#447d81';
  }
  function reset(){
    for(const s of sliders){s.value=0;s.disabled=true}
    next.disabled=true;
    levels(0,0);
    text(outputs,'D2 – · D3 –');
    text(reading,serial?'Sèrie –':'LM393');
    text(next,'Prova 1/'+steps.length);
    text(status,'Prem Simula i aplica les proves en ordre. També pots moure els controls.');
  }
  reset();
  function connect(free,worker){
    const find=key=>free.devices.findIndex(d=>d.type===key);
    const chip=find('lm393'),controls=[find('ldr'),find('pot')];
    if(free.issues.length||chip<0||controls.includes(-1)||![4,5].every(n=>free.paths.some(p=>p.number===n)))
      throw Error(free.issues[0]||'Revisa les connexions del LM393.');
    const events=new AbortController(),options={signal:events.signal};
    const part=i=>document.getElementById('comp-'+free.devices[controls[i]].id);
    const face=part(0)?.querySelector('[data-light]'),dial=part(1)?.querySelector('[data-dial]');
    let step=0,test,line='',verdict='Aplica la primera prova.',changed;
    function change(light,pot){
      levels(light,pot);
      for(const [i,v] of [light,pot].entries()){
        sliders[i].value=v;
        worker.postMessage({control:{index:controls[i],value:v}});
      }
      face?.setAttribute('opacity',light/100);
      dial?.setAttribute('transform','rotate('+(pot*2.7-135)+' 34 26)');
      test=null;
      changed=undefined;
      line='';
      next.disabled=step===steps.length||steps[step][0]===light&&steps[step][1]===pot;
    }
    next.disabled=false;
    next.addEventListener('click',()=>change(...steps[step]),options);
    for(const s of sliders){
      s.disabled=false;
      s.addEventListener('input',()=>change(...sliders.map(el=>Number(el.value))),options);
    }
    dial?.setAttribute('transform','rotate(-135 34 26)');
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud){
        const {out,comparison}=frame.values[chip];
        const high=out['1OUT'],low=out['2OUT'],ms=cycles/16000;
        text(outputs,'D2 '+Number(high)+' · D3 '+Number(low));
        for(const path of paths){
          path.active=frame.levels[path.number];
          path.observed ||=path.active;
        }
        const values=[];
        if(serial){
          for(const byte of tx){
            if(byte===13)continue;
            if(byte!==10){
              if(line.length<40)line+=String.fromCharCode(byte);
              continue;
            }
            const n=/^-?\d+$/.test(line.trim())?Number(line):NaN;
            values.push(n);
            text(reading,'Sèrie '+(Number.isFinite(n)?n:'?'));
            line='';
          }
        }
        if(verdict!==true){
          const [light,pot]=steps[step];
          const target=Number(sliders[0].value)===light&&Number(sliders[1].value)===pot;
          const ready=Math.abs(comparison[0].plus-voltage(true,light))<1e-6&&
            Math.abs(comparison[0].minus-pot/40)<1e-6;
          if(frame.blocked[chip]!=null)verdict='D2 i D3 han de ser entrades.';
          else if(!target)verdict='Aplica la prova '+(step+1)+' · Llum '+light+' % i llindar '+pot+' %.';
          else if(!ready)verdict='Esperant el canvi de tensió…';
          else{
            changed??=ms;
            test??=check(mode,steps[step]);
            const result=test(ms,high,low,frame.levels[4],frame.levels[5],values,baud);
            if(result===true){
              step++;
              test=null;
              changed=undefined;
              next.disabled=step===steps.length;
              text(next,next.disabled?'Fet':'Prova '+(step+1)+'/'+steps.length);
              verdict=next.disabled||'✓ Correcte. Aplica la prova següent.';
            }else verdict=ms-changed<200?'Comprovant els nivells…':result;
          }
          text(status,verdict===true?'✓ Comprovació completada.':verdict);
        }
        return {mask,pitch:0};
      },
      close(){
        events.abort();
        dial?.setAttribute('transform','rotate(-135 34 26)');
        face?.setAttribute('opacity','0');
        reset();
      }
    };
  }
  return {ready:()=>true,connect};
}
