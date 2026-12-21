// A lower-case a represents a held A (one NEC command and two repeat frames).
const sequences={hex:'ABC',letters:'CAB',switch:'ACBC',color:'BCAB',toggle:'ABCACB',
  cycle:'aCAAAAB',reverse:'BaAABC',key:'BABaCBACB'};
const colors=['vermell','groc','verd'];
const initial=mode=>['cycle','reverse','key'].includes(mode)?1:0;
function advance(mode,mask,key,progress){
  switch(mode){
    case 'switch':return key===0?1:key===1?0:mask;
    case 'color':return 1<<key;
    case 'toggle':return mask^(1<<key);
    case 'cycle':return key===0?mask===4?1:mask*2:key===1?1:mask;
    case 'reverse':return key===0?mask===4?1:mask*2:key===1?mask===1?4:mask/2:1;
    case 'key':{
      const next=progress.step===3?0:progress.step;
      progress.step=key===[0,2,1][next]?next+1:0;
      return progress.step===3?4:progress.step?2:1;
    }
    default:return 0;
  }
}
function lamps(mask){
  return mask?colors.filter((_,i)=>mask&(1<<i)).join(' i '):'tots apagats';
}

export function remotePanel({mode}){
  const box=document.getElementById('truth');
  box.hidden=false;
  box.innerHTML='<div class="ir-remote">'+
    '<div class="ir-caption"><b>Comandament NEC</b><span>KY-022 · D2</span></div>'+
    '<div class="ir-keys">'+['A','B','C','a'].map((k,i)=>
      '<button type="button" data-nec="'+k+'">'+(i===3?'Mantén A':k)+'<small>'+(i===3?'Pulsació llarga':'0x4'+(5+i))+'</small></button>').join('')+
    '</div><p role="status"></p></div>';
  const buttons=[...box.querySelectorAll('[data-nec]')],status=box.querySelector('p');
  const sequence=sequences[mode];
  const text=message=>{if(status.textContent!==message)status.textContent=message};
  function reset(){
    for(const b of buttons){b.disabled=true;b.onclick=null;b.classList.remove('sending')}
    text('Escriu el programa i prem Simula.');
  }
  reset();
  function connect(free,worker){
    const index=free.devices.findIndex(d=>d.type==='ky022'&&d.pins.digital===2);
    if(index<0||free.issues.length||![...'RYG'].every((channel,i)=>free.paths.some(p=>p.channel===channel&&p.number===4+i)))
      throw Error('Revisa el KY-022 a D2 i els tres llums del semàfor a D4, D5 i D6.');
    const part=document.getElementById('comp-'+free.devices[index].id);
    const progress={step:0};
    let position=0,mask=initial(mode),now=0,pending,buffer='',verdict,error;
    function send(b){
      const k=b.dataset.nec,held=k==='a',key='ABC'.indexOf(k.toUpperCase());
      const command=0x45+key;
      pending={k,held,start:now,seen:false,line:false,expected:mode==='letters'?'ABC'[key]:command.toString(16)};
      mask=advance(mode,mask,key,progress);
      for(const btn of buttons)btn.disabled=true;
      b.classList.add('sending');
      worker.postMessage({control:{index,value:held?{command,held:true}:command}});
    }
    for(const b of buttons)b.onclick=()=>send(b);
    function check(frame,rx,tx,baud,active,actual){
      if(error)return error+' Prem Reinicia.';
      if(frame.blocked[index]!=null)return 'D2 ha de ser una entrada per al receptor.';
      if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor a 9600 bauds.';
      for(const byte of tx){
        if(byte===13)continue;
        if(!pending||pending.line)return error='Escriu una sola línia per pulsació. Revisa les repeticions.';
        if(byte!==10){
          buffer+=String.fromCharCode(byte);
          if(buffer.length>16)return error='Acaba cada línia amb Serial.println().';
        }else{
          if(buffer.trim()!==pending.expected)return error='Al monitor esperàvem '+pending.expected+'. Revisa la conversió.';
          pending.line=true;
          buffer='';
        }
      }
      if(pending){
        pending.seen||=rx.busy;
        if(!pending.seen&&now-pending.start>500)return error='El receptor no ha rebut la trama.';
        if(!pending.seen||rx.busy||now-pending.start<(pending.held?400:230))return 'Rebent la pulsació…';
        if(!pending.line){
          if(now-pending.start<750)return 'Esperant el codi…';
          return error='Falta la lectura. Revisa D2, decode() i resume().';
        }
        if(actual!==mask)return error='Revisa els llums. Esperàvem '+lamps(mask)+'.';
        if(pending.k===sequence[position])position++;
        pending=null;
        if(position===sequence.length)return true;
      }
      if(now<100)return 'Preparant el receptor…';
      if(actual!==mask)return error='Revisa l’estat del semàfor. Esperàvem '+lamps(mask)+'.';
      return (position+1)+'/'+sequence.length+' · '+(sequence[position]==='a'?'Prem «Mantén A».':'Prem '+sequence[position]+'.');
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,unused,cycles,tx,baud,rx,active,runMode){
        now=cycles/16000;
        const state=frame.values[index];
        part?.classList.toggle('ir-active',state.active);
        let actual=0;
        for(const p of paths){
          p.active=frame.levels[p.number];
          p.observed||=p.active;
          if(p.active)actual|=1<<(p.number-4);
        }
        if(verdict!==true)verdict=check(frame,state,tx,baud,active,actual);
        else if(pending&&!state.busy&&now-pending.start>400)pending=null;
        for(const b of buttons){
          b.disabled=runMode!=='run'||!!pending||state.busy||!!error||now<100||!active||Math.abs(baud-9600)>384||frame.blocked[index]!=null;
          if(!pending||error)b.classList.remove('sending');
        }
        text(verdict===true?'✓ Prova superada':verdict);
        return {mask:actual<<4,pitch:0};
      },
      close(){part?.classList.remove('ir-active');reset()}
    };
  }
  return {ready:()=>true,connect};
}
