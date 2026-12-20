const tests={
  read:[0,2048,4095],
  threshold:[0,2047,2048,4095,1024],
  fixed:[0,2048,4095],
  scale:[0,2048,4095,1024,3072],
  reverse:[0,2048,4095,3072,1024],
  zones:[0,1023,1024,3071,3072,4095,2048,512]
};
function target(mode,raw){
  switch(mode){
    case 'threshold':return raw>=2048?255:0;
    case 'fixed':return 64;
    case 'reverse':return 255-Math.floor(raw/16);
    case 'zones':return raw<1024?0:raw<3072?96:255;
    default:return Math.floor(raw/16);
  }
}
function text(node,value){
  if(node.textContent!==value)node.textContent=value;
}
const percent=v=>Math.round(v*100/4095)+' %';

export function dimmerPanel(box,mode){
  const steps=tests[mode],serial=mode==='read';
  const panel=document.createElement('div');
  panel.className='dimmer';
  panel.innerHTML='<div><label for="dimmer-slider">Potenciòmetre</label><output></output></div>'+
    '<input type="range" id="dimmer-slider" min="0" max="4095" step="1" value="0" disabled>'+
    '<div class="dimmer-stops">'+[0,1024,2048,3072,4095].map(v=>'<button type="button" disabled value="'+v+'">'+percent(v)+'</button>').join('')+'</div>'+
    '<div class="dimmer-state"><b></b><span></span></div>'+
    '<div class="dimmer-test"><p role="status"></p><button type="button" hidden></button></div>';
  box.querySelector('.gpio-panel').append(panel);
  const get=sel=>panel.querySelector(sel);
  const slider=get('input'),stops=[...panel.querySelectorAll('.dimmer-stops button')];
  const status=get('p'),jump=get('.dimmer-test button'),adc=get('b'),pwm=get('span');
  function reset(){
    for(const node of [slider,...stops])node.disabled=true;
    slider.value=0;
    slider.oninput=jump.onclick=null;
    for(const b of stops){b.onclick=null;b.removeAttribute('aria-pressed')}
    jump.hidden=true;
    text(get('output'),'0 %');
    text(adc,'GPIO34 · —');
    text(pwm,serial?'Sèrie · —':'PWM · —');
    text(status,'Escriu el programa i prem Simula.');
  }
  reset();
  function connect(free,worker){
    const index=free.devices.findIndex(d=>d.gpio34);
    if(index<0||!free.paths.some(p=>p.number===4)||free.issues.length)
      throw Error('Revisa el GPIO34, el GPIO4, l’alimentació de 3,3 V i GND.');
    const dial=document.querySelector('#components [data-dial]');
    let step=0,raw,verdict,stable,seen=0,previous=0,line='',matches=0,received;
    function move(v){
      if(v===raw)return;
      const initial=raw===undefined;
      raw=v;
      slider.value=v;
      stable=received=undefined;
      seen=previous;
      matches=0;
      line='';
      text(get('output'),percent(v));
      slider.setAttribute('aria-valuetext',percent(v)+' · ADC '+v);
      dial?.setAttribute('transform','rotate('+(v*270/4095-135)+' 34 26)');
      for(const b of stops)b.setAttribute('aria-pressed',String(+b.value===v));
      if(!initial)worker.postMessage({control:{index,value:v}});
    }
    for(const node of [slider,...stops])node.disabled=false;
    slider.oninput=()=>move(+slider.value);
    for(const b of stops)b.onclick=()=>move(+b.value);
    jump.onclick=()=>move(steps[step]);
    move(0);
    function check(frame,sample,level,ms,baud){
      if(frame.blocked[index]!=null)return 'El GPIO34 només admet entrada.';
      if(mode!=='fixed'&&sample.reads===seen)return 'Llegeix el GPIO34 amb analogRead.';
      if(serial){
        if(!baud||Math.abs(baud-9600)>384)return 'Configura el port a 9600 bauds.';
        if(matches<2)return 'Envia la lectura amb Serial.println.';
      }else{
        if(frame.floating!=null)return 'Configura el GPIO4 com a sortida.';
        const expected=target(mode,raw);
        const tolerance=(mode==='scale'||mode==='reverse')&&expected>0&&expected<255?1:0;
        const measured=frame.brightness[4]??Number(frame.levels[4]);
        if(Math.abs(level-expected)>tolerance||Math.abs(measured*255-expected)>6)return 'Revisa la sortida del GPIO4 a '+raw+'.';
      }
      stable??=ms;
      if(ms-stable<300)return null;
      step++;
      stable=undefined;
      return step===steps.length?true:'Prova següent';
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud){
        const sample=frame.values[index];
        previous=sample.reads;
        const duty=frame.brightness[4]??Number(frame.levels[4]);
        const level=frame.pwm4??Math.round(duty*255);
        for(const path of paths){
          path.active=duty>0;
          path.observed ||=path.active;
          path.element.style.filter='brightness('+(.44+1.21*duty)+') saturate('+(1+.6*duty)+') drop-shadow(0 0 '+(5*duty)+'px red)';
        }
        if(serial)for(const byte of tx){
          if(byte===13)continue;
          if(byte!==10){
            if(line.length<40)line+=String.fromCharCode(byte);
            continue;
          }
          received=/^\d+$/.test(line)?Number(line):null;
          matches=received===raw?matches+1:0;
          line='';
        }
        text(adc,'GPIO34 · '+sample.raw);
        text(pwm,serial?'Sèrie · '+(received??'—'):'PWM · '+(frame.floating==null?level:'—')+' / 255');
        if(verdict!==true){
          if(sample.raw===raw&&raw===steps[step]){
            const result=check(frame,sample,level,cycles/16000,baud);
            if(result!==null)stable=undefined;
            verdict=result??'Comprovant…';
          }
          jump.hidden=step===steps.length||raw===steps[step];
          if(!jump.hidden){
            text(jump,'Ves a '+steps[step]);
            verdict='Prova el valor '+steps[step]+'.';
          }
          text(status,verdict===true?'✓ Prova superada':(step+1)+'/'+steps.length+' · '+verdict);
        }
        return {mask,pitch:0};
      },
      close(){dial?.removeAttribute('transform');reset()}
    };
  }
  return {ready:()=>true,connect};
}
