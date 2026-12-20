import {buttonBank} from './button-bank.js?v=avr-64';

const channels=[7,6,5,4,3,2,1,0];
const bit=v=>v==null?'–':v?'1':'0';
function show(el,value){
  if(el.textContent!==value)el.textContent=value;
}
function scenarios(task){
  if(task.inverse)return [8];
  if(task.scan)return [165];
  if(task.zones)return [18,237];
  if(task.total)return [0,1,128,165,255,42];
  if(task.firstActive)return [0,128,64,32,16,8,4,2,1,129,164,50];
  return task.channel===5?[0,32,4,36]:[0,1,2,3];
}

// Ignore brief intermediate addresses while the Uno sets A, B and C in
// separate instructions. Measure elapsed time only between stable selections.
function cycle(task){
  const order=task.inverse?[0,1]:task.zones?[1,4,7]:[0,1,2,3,4,5,6,7];
  const duration=task.scan?500:1000;
  let candidate,since,previous,last,steps=0;
  const timing='Mantén cada nivell durant '+duration+' ms.';
  return (ms,chip,lit)=>{
    const address=task.inverse?Number(!chip.enabled):chip.stored;
    if(candidate!==address){candidate=address;since=ms}
    if(ms-since<45)return;
    const fail=reason=>{steps=0;last=undefined;return reason};
    if(task.inverse&&chip.stored!==3)return fail('Mantén CBA a 011 per triar E3.');
    if(!task.inverse&&!chip.enabled)return fail('Habilita el xip amb /G a LOW.');
    const i=order.indexOf(address);
    if(i<0)return fail('Visita només E1, E4 i E7.');
    if(last===undefined){
      previous=i;last=since;
      return 'Esperant el primer canvi…';
    }
    if(ms-last>duration+90)return fail(timing);
    if(i!==previous){
      if(i!==(previous+1)%order.length)return fail('Revisa l’ordre dels canals.');
      if(steps&&Math.abs(since-last-duration)>50)return fail(timing);
      previous=i;
      last=since;
      steps++;
    }
    // A proposed button pattern can arrive in the middle of a delay().
    // Start checking the LED on the next change, after the next digitalRead.
    if(steps&&lit!==(task.inverse?chip.out.W:chip.out.Y))
      return fail(task.inverse?'Copia W de D7 al verd.':'Copia Y de D6 al verd a cada pas.');
    if(steps>order.length)return true;
    return steps?'Comprovant el pas '+steps+' de '+order.length+'…':'Esperant el primer canvi…';
  };
}

function check(task,mask){
  if(task.scan||task.zones||task.inverse)return cycle(task);
  const first=[0,1,2,3,4,5,6,7].find(i=>mask&(1<<i))??-1;
  const expected=task.total?channels.filter(i=>mask&(1<<i)).length:first;
  let since,correct=0;
  return (ms,chip,lit,lines,baud)=>{
    if(!chip.enabled)return 'Posa /G a LOW per habilitar les entrades.';
    if(task.channel!=null){
      if(chip.stored!==task.channel)return 'Revisa CBA. Cal triar E'+task.channel+'.';
      if(lit!==chip.out.Y){since=undefined;return 'El verd ha de copiar Y de D6.'}
      since??=ms;
      return ms-since>140||'Comprovant E'+task.channel+'…';
    }
    if(!baud||Math.abs(baud-9600)>384)return 'Configura Serial.begin(9600).';
    const required=task.total||first<0?255:(1<<(first+1))-1;
    if((chip.visited&required)!==required)return 'Revisa el recorregut dels canals des d’E0.';
    if(lit!==!!mask){correct=0;return 'Encén el verd si hi ha alguna entrada activa.'}
    for(const n of lines){
      if(n!==expected){
        correct=0;
        return task.total?'Envia només el recompte de cada volta.':'Envia el primer canal actiu o −1 si no n’hi ha cap.';
      }
      correct++;
    }
    return correct>=2||'Esperant dues lectures consecutives…';
  };
}

export function muxPanel(task){
  const box=document.getElementById('truth'),cases=scenarios(task);
  const serial=task.total||task.firstActive;
  box.hidden=false;
  box.innerHTML='<div class="mux-panel"><div class="mux-head"><strong>74HC151</strong><span></span></div>'+
    '<div class="mux-inputs">'+channels.map(i=>'<button disabled type="button">E'+i+'</button>').join('')+'</div>'+
    '<div class="mux-values"><b></b><span></span></div>'+
    '<div class="mux-tools"><span></span><button type="button" disabled></button></div><p role="status"></p></div>';
  const get=sel=>box.querySelector(sel);
  const inputs=[...box.querySelectorAll('.mux-inputs button')],count=get('.mux-head span');
  const route=get('.mux-values b'),output=get('.mux-values span'),reading=get('.mux-tools span');
  const next=get('.mux-tools button'),status=get('p');
  function reset(){
    for(const b of inputs){
      b.disabled=true;
      b.removeAttribute('aria-pressed');
      b.classList.remove('routed');
    }
    next.disabled=true;
    show(next,'Prova');
    show(count,'0 / '+cases.length);
    show(route,'CBA → entrada');
    show(output,'/G –  Y –  W –');
    show(reading,serial?'Sèrie · 9600':'LED · D8');
    show(status,'Simula i toca els polsadors o aplica la prova proposada.');
  }
  reset();
  function connect(free,worker){
    const index=free.devices.findIndex(d=>d.type==='74hc151');
    if(free.issues.length||index<0||free.paths.length!==1||free.paths[0].number!==8)
      throw Error(free.issues[0]||'Revisa les connexions del multiplexor.');
    const done=new Set();
    let test,verdict='Llegint el multiplexor…',line='';
    const bank=buttonBank(channels.map(i=>'D'+i),inputs,free,worker,()=>{test=null;line=''});
    const upcoming=()=>cases.find(v=>!done.has(v));
    next.addEventListener('click',()=>bank.choose(upcoming()),bank.options);
    function progress(){
      const target=upcoming();
      show(count,done.size+' / '+cases.length+' proves');
      const labels=channels.filter(i=>target&(1<<i)).reverse().map(i=>'E'+i);
      const name=labels.length>4?target.toString(2).padStart(8,'0'):labels.join('+')||'cap';
      show(next,target==null?'Fet':'Prova '+name);
      next.disabled=target==null||target===bank.selected;
    }
    progress();
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud){
        const chip=frame.values[index],actual=bank.read(frame);
        const {stored,enabled,out}=chip,lit=frame.levels[8];
        paths[0].active=lit;
        paths[0].observed ||= lit;
        inputs.forEach((b,i)=>b.classList.toggle('routed',enabled&&stored===channels[i]));
        show(route,'CBA '+stored.toString(2).padStart(3,'0')+' → '+(enabled?'E'+stored:'–'));
        show(output,'/G '+bit(!enabled)+'  Y '+bit(out.Y)+'  W '+bit(out.W));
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
            show(reading,'Sèrie · '+(Number.isFinite(n)?n:'?'));
            line='';
          }
        }else show(reading,'LED · '+bit(lit));
        if(verdict!==true){
          if(!test)progress();
          const issue=frame.floating!=null?'Configura D'+frame.floating+' com a OUTPUT.':
            frame.blocked[index]!=null?'Deixa Y i W com a entrades de l’Uno.':
            actual!==bank.selected?'Esperant els polsadors…':
            !cases.includes(actual)?'Aplica la combinació proposada per fer la prova.':'';
          if(issue){test=null;verdict=issue}
          else{
            test??=check(task,actual);
            const result=test(cycles/16000,chip,lit,values,baud);
            if(result===true){
              done.add(actual);
              progress();
              verdict=done.size===cases.length||'✓ Correcte. Aplica la prova següent.';
            }else if(!done.has(actual)&&result)verdict=result;
            else if(done.has(actual))verdict='✓ Correcte. Aplica la prova següent.';
          }
          show(status,verdict===true?'✓ Comprovació completada.':verdict);
        }
        return {mask,pitch:0};
      },
      close(){bank.close();reset()}
    };
  }
  return {ready:()=>true,connect};
}
