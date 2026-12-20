// Check the actual timer requests, DHT data pulses and complete UART lines.
export function sleepPanel(box,{mode}){
  const wake=mode==='wake',compare=mode==='compare',humidity=mode==='maximum',adaptive=mode==='adaptive';
  const required={wake:2,read:2,count:3,compare:6,maximum:4,adaptive:5}[mode];
  const unit=humidity?' %':' °C';
  box.querySelector('.gpio-panel').insertAdjacentHTML('beforeend',
    '<div class="sleep-clock"><span></span><progress max="1" value="0" aria-label="Temps de repòs"></progress></div>'+
    (wake?'':'<div class="logger-controls"><label><input type="checkbox" checked> Automàtic</label>'+
    '<input aria-label="'+(humidity?'Humitat':'Temperatura')+'" type="range" min="'+(humidity?20:0)+'" max="'+(humidity?90:50)+'"><output></output></div>')+
    (compare?'<div class="sleep-blocks"><span></span><span></span></div>':'')+
    '<p role="status"></p><small>Repòs ×4 · Simulació sobre AVR · Sense USB per a ESP32</small>');
  const bar=box.querySelector('progress'),clock=box.querySelector('.sleep-clock span'),status=box.querySelector('p');
  const blocks=box.querySelectorAll('.sleep-blocks span');
  const auto=box.querySelector('input[type=checkbox]'),slider=box.querySelector('input[type=range]'),output=box.querySelector('output');
  function label(value){
    slider.value=value;
    output.textContent=value+unit;
  }
  function block(i,n){
    blocks[i].textContent=(i?4:2)+' s × '+n+' = '+(i?4:2)*n+' s · '+n+(n===1?' mostra':' mostres');
  }
  function reset(){
    if(!wake){
      auto.checked=slider.disabled=auto.disabled=true;
      slider.oninput=auto.onchange=null;
      label(humidity?50:22);
    }
    if(compare){block(0,0);block(1,0)}
    bar.value=0;
    clock.textContent='Temporitzador';
    status.textContent='Prem Simula per observar els despertars.';
  }
  reset();
  function connect(free,worker){
    const index=free.devices.findIndex(d=>d.type==='dht11'&&d.pins.data===4);
    if(index<0||free.issues.length)throw Error('Revisa el GPIO4 del DHT11, els 3,3 V i GND.');
    const offset=Math.floor(Math.random()*4);
    const sequence=humidity?[50,64+offset,45,57,79]:[22,28,30+offset,27,19,25];
    let lastAt=0,wokeAt=0,checked=0,reads=0,previous,high=-1,rise=false,fall=false;
    let interval=humidity?3:mode==='count'?4:2;
    let expected,buffer='',error,verdict;
    const seen=new Set();
    function change(){
      const value=auto.checked?sequence[reads%sequence.length]:+slider.value;
      label(value);
      worker.postMessage({control:{index,value:humidity?{temp:22,rh:value}:{temp:value,rh:50}}});
    }
    if(!wake){
      auto.disabled=false;
      slider.oninput=change;
      auto.onchange=()=>{slider.disabled=auto.checked;change()};
    }
    function measure(sample,sleep){
      lastAt=sample.at;
      if(wake||sleep.sleeping||sleep.count!==checked+1||expected){
        error='Fes una sola lectura en despertar.';return;
      }
      const value=humidity?sample.rh:sample.temp;
      // A choice counts only after observing the next wake and its measurement.
      if(adaptive){
        if(previous!=null)seen.add(Math.min(29,previous));
      }else seen.add(value);
      reads++;
      rise||=value>previous;
      fall||=value<previous;
      previous=value;
      high=Math.max(high,value);
      if(adaptive)interval=value>=28?2:4;
      expected=mode==='read'?[value]:adaptive?[value,interval]:humidity?[reads,value,high]:[reads,value];
      if(auto.checked)change();
    }
    function check(sleep,sample,cycles,tx,baud,active){
      if(!active||cycles>16000000&&Math.abs(baud-9600)>384)return 'Configura el monitor i el programa a 9600 bauds.';
      if(sleep.sleeping){
        if(sleep.count!==checked||buffer)error='Acaba la línia al monitor abans de dormir. Revisa Serial.flush().';
        else if(sleep.interval!==interval*1000000)error='Revisa el temporitzador. Ara toca dormir '+interval+' s.';
      }else if(sleep.count===checked+1&&wake)expected=['DESPERT'];
      if(sample&&sample.at!==lastAt)measure(sample,sleep);
      for(const byte of tx){
        if(error)break;
        if(byte===10){
          if(!expected||sleep.sleeping)error='Escriu una sola línia després de cada despertar.';
          else if(buffer.trim().replace(/\s+/g,' ')!==expected.join(' '))error='Revisa la línia. Esperàvem '+expected.join(' ')+'.';
          else{
            checked++;
            if(compare){
              block(checked>4?1:0,checked>4?checked-4:checked);
              interval=checked%6<4?2:4;
            }
          }
          buffer='';
          expected=null;
        }else if(byte!==13&&buffer.length<128)buffer+=String.fromCharCode(byte);
      }
      if(!sleep.sleeping&&cycles-wokeAt>16000000)
        error=sleep.count===checked?'Falta entrar en repòs lleuger. delay() manté la placa desperta.':'Falta la lectura o la línia del monitor en despertar.';
      if(error)return error;
      if(checked<required)return 'Despertars correctes · '+checked+'/'+required;
      if(mode==='read'&&seen.size<2)return 'Canvia la temperatura del sensor.';
      if(humidity&&!(rise&&fall))return 'Fes pujar i baixar la humitat.';
      if(adaptive&&!(seen.has(27)&&seen.has(28)&&seen.has(29)))return 'Prova 27 °C, 28 °C i més de 28 °C. Espera el despertar següent.';
      return true;
    }
    let wakes=0;
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active,currentMode){
        const {sleep}=frame,sample=frame.values[index];
        if(sleep.count!==wakes){wokeAt=cycles;wakes=sleep.count}
        bar.value=sleep.interval?sleep.elapsed/sleep.interval:0;
        clock.textContent=(currentMode==='paused'?'Pausa · ':'')+(sleep.sleeping?
          'En repòs · '+(sleep.elapsed/1e6).toFixed(1).replace('.',',')+' / '+sleep.interval/1e6+' s':'Desperta')+' · '+wakes+(wakes===1?' despertar':' despertars');
        if(verdict!==true&&!error){
          verdict=check(sleep,sample,cycles,tx,baud,active);
          status.textContent=error?error+' Prem Reinicia per tornar a provar.':verdict===true?
            '✓ Prova superada'+(compare?' · Amb el doble de repòs per lectura obtens la meitat de mostres.':''):verdict;
        }else if(!wake&&sample&&sample.at!==lastAt){
          lastAt=sample.at;
          reads++;
          if(auto.checked)change();
        }
        return {mask,pitch:0};
      },
      close:reset
    };
  }
  return {ready:()=>true,connect};
}
