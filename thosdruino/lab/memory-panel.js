import {bindButton} from './panel-button.js?v=avr-63';

const bit=v=>v==null?'–':v?'1':'0';
function show(el,value){
  if(el.textContent!==value)el.textContent=value;
}

// Keep signal changes, not video frames. One horizontal division is 500 ms.
function trace(svg){
  const paths=[...svg.querySelectorAll('path')],history=[];
  let last=-Infinity;
  return (ms,bits)=>{
    if(history.at(-1)?.bits!==bits)history.push({ms,bits});
    if(ms-last<35)return;
    last=ms;
    const left=ms-4500;
    while(history.length>1&&history[1].ms<=left)history.shift();
    const x=t=>Math.max(0,Math.round((t-left)/15));
    paths.forEach((path,i)=>{
      const y=v=>i*18+(v==='1'?3:v==='0'?15:9);
      let line='M'+x(history[0].ms)+' '+y(history[0].bits[i]);
      for(let j=1;j<history.length;j++)line+=' H'+x(history[j].ms)+' V'+y(history[j].bits[i]);
      path.setAttribute('d',line+' H300');
    });
  };
}

function checkDivider(){
  let last,halves=0;
  return (h,q)=>{
    const prior=last;
    last={edges:h.edges,clk:h.clk,q};
    if(!h.clear){
      halves=0;
      return 'Allibera /CLR després del reinici.';
    }
    if(!prior||prior.edges===h.edges)return;
    if(h.edges!==prior.edges+1||q!==(h.clk?!prior.q:prior.q)){
      halves=0;
      return 'Q ha de canviar només a les pujades de CLK.';
    }
    if(!halves&&h.clk&&q){halves=1;return 'Mesurant el primer període de CLK…'}
    if(!halves)return;
    if(Math.abs(h.halfMs-500)>25){
      halves=0;
      return 'Cada nivell de CLK ha de durar 500 ms.';
    }
    halves++;
    return halves===9||Math.floor((halves-1)/2)+'/4 períodes de CLK · Q canvia a cada pujada.';
  };
}

function checkSequence(task){
  // Each state must be visible and stable. Manual steps also require the
  // physical input levels to agree with the program driving the flip-flop.
  const steps=task.direct?[
    ['011','Activa /PRE sense activar /CLR.'],['111','Allibera /PRE. Q ha de conservar l’1.'],
    ['100','Activa /CLR per esborrar Q.'],['110','Allibera /CLR i conserva el 0.']
  ]:task.capture?[
    ['100','Prepara un 1 a D amb CLK baix.'],['111','Fes pujar CLK per desar l’1.'],
    ['011','Posa D a 0 mentre CLK és alt.'],['001','Baixa CLK. Q ha de conservar l’1.'],
    ['010','Fes pujar CLK per desar el 0.']
  ]:task.chain?[
    ['1110','Envia un 1 amb la primera pujada.'],['0101','Envia un 0 per passar l’1 al vermell.'],
    ['0100','Envia un altre 0 per buidar la cadena.']
  ]:task.manual?[
    ['000','Deixa anar els dos botons.'],['100','Prem D7 per preparar un 1.'],
    ['111','Prem D8 per desar l’1.'],['011','Deixa anar D7. Q encara val 1.'],
    ['001','Deixa anar D8 i observa Q.'],['010','Prem D8 per desar el 0.'],
    ['000','Deixa anar D8 per acabar.']
  ]:task.alarm?[
    ['010','Deixa anar els dos botons. Comença amb Q a 0.'],['111','Prem D7 per registrar l’avís.'],
    ['011','Deixa anar D7. El verd ha de continuar encès.'],['000','Prem D8 per esborrar l’avís.'],
    ['010','Deixa anar D8 per rearmar.'],['111','Prem D7 per registrar un altre avís.'],
    ['011','Deixa anar D7 i comprova que es manté.']
  ]:[
    ['00','Deixa anar D7. Comença a zero.'],['11','Prem D7 per activar Q.'],
    ['01','Deixa anar D7 sense canviar Q.'],['10','Prem D7 per tornar a zero.'],
    ['00','Deixa anar D7 per acabar.']
  ];
  let step=0,since,unexpected;
  return (ms,h,q,second,pressed)=>{
    const state=task.direct?[h.preset,h.clear,q]:task.chain?[h.d,h.clk,q,second]:
      task.alarm?[h.clk,h.clear,q]:task.feedback?[h.clk,q]:[h.d,h.clk,q];
    const controls=task.manual?h.d===pressed[0]&&h.clk===pressed[1]:
      task.alarm?h.clk===pressed[0]&&h.clear!==pressed[1]:task.buttons?h.clk===pressed[0]:true;
    const enabled=task.direct||task.alarm||h.clear;
    const levels=state.map(bit).join('');
    const matches=enabled&&controls&&levels===steps[step][0];
    // Allow time for the sketch to read a button. If a click changes a
    // different input, explain how to recover instead of silently waiting.
    if(task.buttons&&!matches&&(!controls||levels!==steps[step-1]?.[0])){
      unexpected??=ms;
      if(ms-unexpected>300){
        since=undefined;
        if(!controls)return task.alarm?'Revisa D7 → CLK i D8 → /CLR.':'Revisa com llegeixes els polsadors i governes CLK.';
        if(!step&&q)return 'Reinicia la simulació i espera que Q sigui 0 abans de prémer.';
        if(step)return 'Pas fora d’ordre. Desfés l’última pulsació o reinicia la simulació.';
      }
    }else unexpected=undefined;
    if(!matches)since=undefined;
    else{
      since??=ms;
      if(ms-since>=150){
        since=undefined;
        if(++step===steps.length)return true;
      }
    }
    if(!enabled)return 'Allibera /CLR després del reinici.';
    return (step+1)+'/'+steps.length+' · '+steps[step][1];
  };
}

export function memoryPanel(task){
  const box=document.getElementById('truth');
  const labels=task.direct?['/PRE','/CLR','Q','/Q']:['D','CLK',task.chain?'Q1':'Q',task.chain?'Q2':'/Q'];
  const pins=task.buttons||[];
  box.hidden=false;
  box.innerHTML='<div class="memory-panel"><div class="mem-head"><strong>74HC74</strong><span>0,5 s/div</span></div>'+
    '<div class="mem-scope"><div>'+labels.map(label=>'<div>'+label+' <b>–</b></div>').join('')+'</div>'+
    '<svg viewBox="0 0 300 72" preserveAspectRatio="none" aria-hidden="true">'+
    ['#54b8ff','#c098ff','#68ebbd','#ff8894'].map(color=>'<path stroke="'+color+'"/>').join('')+'</svg></div>'+
    (pins.length?'<div class="mem-buttons">'+pins.map(pin=>'<button disabled>Prem D'+pin+'</button>').join('')+'</div>':'')+
    '<p role="status"></p></div>';
  const svg=box.querySelector('svg'),status=box.querySelector('p'),head=box.querySelector('.mem-head span');
  const readings=[...box.querySelectorAll('b')],buttons=[...box.querySelectorAll('button')];
  function reset(){
    readings.forEach(el=>show(el,'–'));
    buttons.forEach((b,i)=>{b.disabled=true;b.setAttribute('aria-pressed','false');show(b,'Prem D'+pins[i])});
    for(const path of svg.querySelectorAll('path'))path.removeAttribute('d');
    show(head,'0,5 s/div');
    show(status,'Prem Simula per observar els senyals.');
  }
  reset();
  function connect(free,worker){
    const chip=free.devices.findIndex(d=>d.type==='74hc74');
    const inputs=pins.map(pin=>free.devices.findIndex(d=>d.type==='button'&&d.pins.digital===pin));
    if(free.issues.length||chip<0||inputs.includes(-1)||free.paths.length!==2)
      throw Error(free.issues[0]||'Revisa les connexions del 74HC74.');
    const events=new AbortController(),plot=trace(svg);
    const buttonsOn=inputs.map((k,i)=>bindButton(buttons[i],free.devices[k],k,worker,events.signal,pins[i]));
    const sequence=checkSequence(task),divider=checkDivider();
    let verdict='Preparant el biestable…';
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles){
        const ms=cycles/16000;
        const {out,memory,unstable}=frame.values[chip],h=memory[0];
        const q=out['1Q'],second=out[task.chain?'2Q':'/1Q'];
        const bits=(task.direct?[h.preset,h.clear,q,second]:[h.d,h.clk,q,second]).map(bit);
        const pressed=inputs.map((k,i)=>{
          const active=frame.values[k].active;
          buttonsOn[i](active);
          return active;
        });
        bits.forEach((value,i)=>show(readings[i],value));
        show(head,(task.direct?'CLK = 0':'/CLR = '+bit(h.clear))+' · 0,5 s/div');
        plot(ms,bits.join(''));
        for(const path of paths){
          path.active=!!out[path.chip.key];
          path.observed ||= path.active;
        }
        if(verdict!==true){
          const pull=inputs.findIndex(k=>frame.values[k].needsPull||frame.blocked[k]!=null);
          const next=frame.floating!=null?'Configura D'+frame.floating+' com a OUTPUT.':
            pull>=0?'Configura D'+pins[pull]+' com a INPUT_PULLUP.':
            unstable||h.invalid?'Evita /PRE i /CLR a LOW alhora.':
            task.divider?divider(h,q):sequence(ms,h,q,second,pressed);
          verdict=next??verdict;
          show(status,verdict===true?'✓ Comprovació completada.':verdict);
        }
        return {mask,pitch:0};
      },
      close(){events.abort();reset()}
    };
  }
  return {ready:()=>true,connect};
}
