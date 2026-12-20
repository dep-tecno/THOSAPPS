const points=[0,25,50,75,100];
const volts=v=>v.toFixed(3).replace('.',',')+' V';
function text(el,value){
  if(el.textContent!==value)el.textContent=value;
}

// Read whole lines, even when the UART bytes span several video frames.
function serialLines(display){
  let line='';
  return tx=>{
    const values=[];
    for(const byte of tx){
      if(byte===13)continue;
      if(byte!==10){
        if(line.length<48)line+=String.fromCharCode(byte);
        continue;
      }
      const value=/^\d+$/.test(line.trim())?Number(line):NaN;
      values.push(value);
      text(display,Number.isFinite(value)?String(value):'?');
      line='';
    }
    return values;
  };
}

function staircase(steps){
  let start,step=0,measured=false,overdue=false;
  function reset(message){
    start=undefined;
    step=0;
    measured=false;
    return message;
  }
  return (ms,code,reading)=>{
    if(overdue&&code===steps[0])return 'Mantén cada tensió un segon.';
    overdue=false;
    if(code!==steps[step]){
      if(start==null||code!==steps[(step+1)%steps.length])
        return reset('Comença amb '+steps[0]+' i segueix l’ordre de les tensions.');
      if(Math.abs(ms-start-1000)>45)return reset('Mantén cada tensió un segon.');
      if(!measured)return reset('Llegeix A0 i imprimeix el valor a cada esglaó.');
      if(++step===steps.length)return true;
      measured=false;
      start=ms;
    }
    start??=ms;
    if(ms-start>1045){
      overdue=step===0;
      return reset('Mantén cada tensió un segon.');
    }
    if(reading!=null)measured=reading;
    return measured?'Esglaó '+(step+1)+' de '+steps.length+' · esperant el canvi…':
      'Llegeix A0 i imprimeix el valor a cada esglaó.';
  };
}

export function conversionPanel(task){
  const box=document.getElementById('truth');
  box.hidden=false;
  box.innerHTML='<div class="conversion">'+
    (task.useADC?'<label>CH0 <input aria-label="Posició del potenciòmetre" type="range" min="0" max="100" value="0" disabled><b></b></label>'+
      '<div class="positions">'+points.map(v=>'<button disabled>'+v+' %</button>').join('')+'</div>'+
      '<div>MCP3008 · 10 bits <b class="adc"></b></div>':'')+
    (task.useDAC?'<div>MCP4921 · 12 bits <b class="dac"></b></div><div>VOUT → A0 <b class="out"></b></div>':'')+
    '<div>Sèrie · 9600 bauds <b class="serial"></b></div><p role="status"></p></div>';
  const get=selector=>box.querySelector(selector);
  const slider=get('input'),buttons=[...box.querySelectorAll('button')];
  const voltage=get('label b'),adc=get('.adc'),dac=get('.dac'),out=get('.out');
  const serial=get('.serial'),status=get('p');
  function reset(){
    for(const field of [adc,dac,out,serial])if(field)text(field,'—');
    if(slider){
      slider.value=0;
      slider.disabled=true;
      text(voltage,volts(0));
      buttons.forEach(b=>{b.disabled=true;b.removeAttribute('aria-pressed');b.classList.remove('checked')});
    }
    text(status,slider?'Simula i prova les cinc posicions.':'Simula i observa el retorn a A0.');
  }
  reset();
  function connect(free,worker){
    const find=type=>free.devices.findIndex(d=>d.type===type);
    const input=find('mcp3008'),output=find('mcp4921'),pot=find('pot');
    if(free.issues.length||(task.useADC&&(input<0||pot<0))||(task.useDAC&&output<0))
      throw Error(free.issues[0]||'Revisa les connexions dels convertidors.');
    const events=new AbortController(),options={signal:events.signal};
    const lines=serialLines(serial),passed=new Set();
    const sequence=task.steps&&staircase(task.steps);
    let verdict='Esperant el programa…',percent=0,started,fixedRead=false,latest=0,after=0;
    const dial=slider&&document.getElementById('comp-'+free.devices[pot].id)?.querySelector('[data-dial]');
    function position(v){
      percent=v;
      after=latest;
      slider.value=v;
      text(voltage,volts(v/20));
      dial?.setAttribute('transform','rotate('+(v*2.7-135)+' 34 26)');
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(points[i]===v)));
    }
    function change(v){
      position(v);
      worker.postMessage({control:{index:pot,value:v}});
    }
    if(slider){
      position(0);
      slider.disabled=false;
      slider.addEventListener('input',()=>change(Number(slider.value)),options);
      buttons.forEach((b,i)=>{
        b.disabled=false;
        b.addEventListener('click',()=>change(points[i]),options);
      });
    }
    function check(frame,a,d,ms,values,baud){
      if(frame.floating!=null)return 'Configura D'+frame.floating+' com a OUTPUT.';
      if(frame.blocked[input]!=null||frame.blocked[output]!=null)return 'Mantén D12 i A0 com a entrades.';
      if(!baud||Math.abs(baud-9600)>384)return 'Configura Serial.begin(9600).';
      const raw=Math.min(1023,Math.floor(percent*1024/100));
      if(a){
        if(a.error||a.channel!==0)return 'Selecciona CH0 en mode individual.';
        if(a.frames<=after||a.code!==raw)return 'Esperant una nova lectura de CH0…';
      }
      if(d){
        if(!d.frames||d.shutdown)return 'Activa la sortida de l’MCP4921 amb D9 i SPI.';
        if(d.volts!==5*d.code/4096)return 'Configura el guany ×1 del D/A.';
        const sampled=d.readback?.frame>0&&d.readback.code===d.code&&d.readback.volts===d.volts;
        const valid=values.length?sampled&&values.every(v=>v===Math.floor(d.code/4)):null;
        if(sequence)return sequence(ms,d.code,valid);
        if(task.fixed){
          if(d.code!==2048){
            started=undefined;
            fixedRead=false;
            return 'Envia 2048 per obtenir 2,50 V.';
          }
          started??=ms;
          if(valid!=null)fixedRead=valid;
          if(ms-started<500)return 'Comprovant que la tensió es manté…';
          return fixedRead||'Llegeix A0 i imprimeix la lectura de 10 bits.';
        }else{
          const scaled=Math.floor(raw*4095/1023);
          if(Math.abs(d.code-(task.invert?4095-scaled:scaled))>1)
            return task.invert?'Inverteix el recorregut de 4095 a 0.':'Converteix tot el rang de 10 a 12 bits.';
        }
        if(!sampled||valid===false)return 'Llegeix A0 i imprimeix la lectura de 10 bits.';
      }else{
        const expected=task.millivolts?Math.floor(raw*5000/1023):raw;
        if(values.some(v=>v!==expected))return task.millivolts?'Envia la tensió en mV sense decimals.':'Envia la lectura de 10 bits de CH0.';
      }
      if(!values.length)return;
      const i=points.indexOf(percent);
      if(i>=0){passed.add(i);buttons[i].classList.add('checked')}
      return passed.size===points.length||passed.size+'/5 · Prova les posicions que falten.';
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud){
        const a=frame.values[input]?.conversion,d=frame.values[output]?.conversion;
        if(a){
          latest=a.frames;
          text(adc,a.frames&&!a.error?String(a.code):'—');
        }
        if(d){
          text(dac,d.frames&&!d.shutdown?String(d.code):'—');
          text(out,d.frames&&!d.shutdown?volts(d.volts):'—');
        }
        const values=lines(tx);
        if(verdict!==true){
          verdict=check(frame,a,d,cycles/16000,values,baud)??verdict;
          text(status,verdict===true?'✓ Comprovació completada.':verdict);
        }
        return {mask,pitch:0};
      },
      close(){events.abort();if(slider)position(0);reset()}
    };
  }
  return {ready:()=>true,connect};
}
