// Compare complete serial lines with measurements observed on the DHT data wire.
// Use emulated time throughout, including while paused or stepping.
export function loggerPanel(box,{mode,command}){
  const second=16000000,timeout=.6*second;
  const humidity=mode==='average',unit=humidity?' %':' °C';
  const initial=humidity?50:22;
  box.querySelector('.gpio-panel').insertAdjacentHTML('beforeend',
    '<div class="logger-controls"><label><input type="checkbox" checked> Automàtic</label>'+
    '<input aria-label="'+(humidity?'Humitat':'Temperatura')+'" type="range" min="'+(humidity?20:0)+'" max="'+(humidity?90:50)+'">'+
    '<output></output></div><p role="status"></p>');
  const auto=box.querySelector('input[type=checkbox]'),slider=box.querySelector('input[type=range]');
  const output=box.querySelector('output'),status=box.querySelector('p');
  function label(value){
    slider.value=value;
    output.textContent=value+unit;
  }
  function reset(){
    auto.checked=true;
    auto.disabled=slider.disabled=true;
    slider.oninput=auto.onchange=null;
    label(initial);
    status.textContent='El DHT11 canviarà després de cada mostra. Desmarca Automàtic per ajustar-lo.';
  }
  reset();
  function connect(free,worker){
    const index=free.devices.findIndex(d=>d.type==='dht11'&&d.pins.data===4);
    if(index<0||free.issues.length)throw Error('Revisa el GPIO4 del DHT11, els 3,3 V i GND.');
    const offset=Math.floor(Math.random()*3);
    const sequence=humidity?[50,40+offset,70+offset,54+offset,45,63]:[22,16+offset,30+offset,21,26,19];
    let lastAt=0,count=0,checked=0,low=Infinity,high=-Infinity,previous;
    let rise=false,fall=false,expected,query,answered=false,buffer='',error,verdict;
    const history=[-1,-1,-1];
    function change(){
      const value=auto.checked?sequence[count%sequence.length]:+slider.value;
      label(value);
      worker.postMessage({control:{index,value:humidity?{temp:22,rh:value}:{temp:value,rh:50}}});
    }
    auto.disabled=false;
    slider.oninput=change;
    auto.onchange=()=>{slider.disabled=auto.checked;change()};
    function measure(sample){
      const seconds=sample.at/second;
      if(expected||Math.abs(seconds-lastAt/second-2)>.15){
        error='Pren una mostra i escriu una línia cada dos segons.';
        return;
      }
      lastAt=sample.at;
      const value=humidity?sample.rh:sample.temp;
      count++;
      rise||=value>previous;
      fall||=value<previous;
      previous=value;
      low=Math.min(low,value);
      high=Math.max(high,value);
      history.shift();
      history.push(value);
      const time=Math.round(seconds);
      expected=[time,value];
      if(mode==='history')expected=[time,...history];
      if(mode==='range'||mode==='span')expected.push(low,high);
      if(mode==='span')expected.push(high-low);
      if(auto.checked)change();
    }
    function reply(){
      const fields=[command,...history];
      if(humidity)fields.push(Math.trunc((history[0]+history[1]+history[2])/3));
      return fields.join(' ');
    }
    function line(text){
      if(command&&text.startsWith(command)){
        if(!query){error='Espera a rebre '+command+' abans de respondre.';return}
        // A sample can finish between receiving a command and reading it in loop().
        if(text!==query.reply&&text!==reply())error='Revisa la consulta. Esperàvem '+query.reply+'.';
        else if(query.ready)answered=count;
        query=null;
      }else if(!expected)error='Escriu només una línia per mostra.';
      else if(text!==expected.join(' '))error='Revisa la línia. Esperàvem '+expected.join(' ')+'.';
      else{
        expected=null;
        checked++;
      }
    }
    function check(sample,cycles,tx,baud,rx,active){
      if(error)return error+' Prem Reinicia per tornar a provar.';
      if(!active||cycles>second&&Math.abs(baud-9600)>384)return 'Configura el monitor i el programa a 9600 bauds.';
      if(sample&&sample.at!==lastAt)measure(sample);
      const ready=checked>=4&&rise&&fall;
      if(command&&rx.includes(command.charCodeAt(0))){
        query={cycles,ready,reply:reply()};
      }
      for(const byte of tx){
        if(byte===10){
          line(buffer.trim().replace(/\s+/g,' '));
          buffer='';
        }else if(byte!==13&&buffer.length<128)buffer+=String.fromCharCode(byte);
        if(error)break;
      }
      if(query?.ready&&cycles-query.cycles>timeout)error='Respon de seguida a '+command+', també entre dues lectures.';
      if(cycles-lastAt>2.25*second)error='Falta una lectura del DHT11 al GPIO4 cada dos segons.';
      if(expected&&cycles-lastAt>timeout)error='Falta la línia de la mostra al monitor.';
      if(error)return error;
      if(checked<4)return 'Mostres correctes · '+checked+'/4';
      if(!rise||!fall)return 'Fes pujar i baixar el valor del sensor.';
      if(!command||answered&&checked>answered)return true;
      if(answered)return 'Consulta correcta. Espera la mostra següent.';
      return 'Escriu '+command+' al monitor i prem Envia.';
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active){
        if(verdict!==true){
          const result=check(frame.values[index],cycles,tx,baud,rx,active);
          if(result!==verdict)status.textContent=result===true?'✓ Prova superada':result;
          verdict=result;
        }else if(frame.values[index]&&frame.values[index].at!==lastAt){
          lastAt=frame.values[index].at;
          count++;
          if(auto.checked)change();
        }
        return {mask,pitch:0};
      },
      close:reset
    };
  }
  return {ready:()=>true,connect};
}
