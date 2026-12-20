import {displayView} from './display-view.js?v=uno-20261216-50';
import {sensors} from './sensors.js?v=uno-20261216-47';
import {describe} from './audio.js?v=uno-20261216-4';

const names={
  transistor:'BC547',diode:'1N4007','cap-elec':'RC · Electrolític','cap-cer':'RC · Ceràmic',
  ky008:'Làser KY-008',ky009:'RGB KY-009',ky011:'Bicolor KY-011',ky012:'Brunzidor actiu',
  ky016:'RGB KY-016',ky019:'Relé KY-019',ky027:'LED màgic KY-027',ky034:'Set colors KY-034',
  servo:'Servo SG90',motor:'Motor DC',buzzer:'Brunzidor',button:'Polsador',
  pot:'Potenciòmetre',ldr:'Llum · LDR','yl-69':'Humitat del sòl',rain:'Pluja',
  mq2:'Gas · MQ-2','flame-ir':'Flama · KY-026',mic4:'So · KY-037',pir:'Moviment · PIR',
  'hc-sr04':'Distància · HC-SR04',dht11:'DHT11',ky020:'Inclinació',ky002:'Vibració',
  ky032:'Obstacles','line-ir':'Lector de línia'
};
import {pinName as pinLabel} from './targets.js?v=avr-53';
const roles={x:'VRx ',y:'VRy ',sw:'SW ',clk:'CLK ',dt:'DT ',R:'R ',G:'G ',B:'B ',trig:'TRIG ',echo:'ECHO ',analog:'AO ',digital:'DO '};
function element(parent,tag,text){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  parent.append(node);
  return node;
}
function setText(node,text){
  if(node.textContent!==text)node.textContent=text;
}

// The same spring-centred stick can be dragged on the PCB or in the panel.
function joystick(control,row,on,label){
  const pad=element(row,'div');
  pad.className='stick-pad';
  pad.tabIndex=0;
  pad.setAttribute('role','group');
  pad.setAttribute('aria-label',label+' · Mou amb les fletxes');
  const knob=element(pad,'span');
  const keys=new Set();
  let pointer=null;
  const raw=v=>Math.max(0,Math.min(1023,Math.round((1+v)*511.5)));
  const move=(x,y)=>control.send({x:raw(x),y:raw(y)});
  function at(e){
    const target=pointer.target;
    if(target===pad){
      const r=pad.getBoundingClientRect();
      move((e.clientX-r.left-r.width/2)/(r.width/2-9),(r.top+r.height/2-e.clientY)/(r.height/2-9));
    }else{
      const matrix=target.getScreenCTM();
      if(!matrix)return;
      const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
      move((pos.x-35)/12,(34-pos.y)/12);
    }
  }
  function start(e){
    if(e.button!==0||pointer||keys.size)return;
    const target=e.target.closest('[data-stick-area],.stick-pad');
    if(!target||target!==pad&&!control.part()?.contains(target))return;
    e.preventDefault();
    e.stopPropagation();
    pointer={target,id:e.pointerId};
    target.setPointerCapture(e.pointerId);
    if(target===pad)pad.focus({preventScroll:true});
    at(e);
  }
  function reset(){
    if(!pointer&&!keys.size)return;
    pointer=null;
    keys.clear();
    move(0,0);
  }
  on(pad,'pointerdown',start);
  on(document.getElementById('components'),'pointerdown',start);
  on(window,'pointermove',e=>{if(pointer?.id===e.pointerId)at(e)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    on(window,event,e=>{if(pointer?.id===e.pointerId)reset()});
  for(const event of ['keydown','keyup'])on(pad,event,e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    e.stopPropagation();
    if(pointer||e.repeat)return;
    if(event==='keydown')keys.add(e.key);
    else keys.delete(e.key);
    move(keys.has('ArrowRight')-keys.has('ArrowLeft'),keys.has('ArrowUp')-keys.has('ArrowDown'));
  });
  on(pad,'blur',()=>{if(keys.size)reset()});
  on(window,'blur',e=>{if(e.target===window)reset()});
  on(document,'visibilitychange',()=>{if(document.hidden)reset()});
  return ({x,y})=>{
    const dx=(x-512)/512,dy=(512-y)/512;
    knob.style.transform='translate('+dx*29+'px,'+dy*29+'px)';
    control.part()?.querySelector('[data-stick]')?.setAttribute('transform','translate('+dx*7+' '+dy*7+')');
  };
}

// One control per connected component, even if several have the same type.
export function freeControls({devices,issues,paths,relayPins,switchedPaths,target},worker){
  const pinName=n=>pinLabel(n,target);
  let contacts='',outputs=[];
  const panel=document.getElementById('free-controls');
  const controller=new AbortController();
  const on=(el,event,handler)=>el.addEventListener(event,handler,{signal:controller.signal,capture:true});
  const active=new Map();
  const controls=[];
  const contrastLevels=new Map();
  const numbers=new Set([...devices.flatMap(d=>Object.values(d.pins)),...paths.map(p=>p.number)]);
  if(devices.some(d=>d.type==='hc05'&&d.uart===0))issues.push('L’HC-05 i el monitor sèrie comparteixen D0 i D1. Tots dos reben el text de Serial.');
  else if(numbers.has(0)||numbers.has(1))issues.push('D0 i D1 també s’utilitzen per al port sèrie. Evita combinar-los amb Serial.');
  for(const text of issues)element(panel,'p',text);
  const bulbs=paths.map(p=>p.channel==='A'?p.label:p.channel+' '+p.label);
  if(bulbs.length&&!relayPins.length)element(panel,'small','LED · '+(bulbs.length>4?bulbs.length+' connexions':bulbs.join(' · ')));
  devices.forEach((device,index)=>{
    const {id,type,pins}=device;
    const spec=sensors[type];
    const hand=type==='ky023'||type==='ky040';
    const display=type==='lcd'||type==='oled';
    const communication=['ky005','ky022','mpu6050','hc05'].includes(type);
    const label=(spec||hand||display||communication||device.logic?COMPS[type].label:names[type])+(device.channel?' · '+device.channel:'');
    const part=()=>document.getElementById('comp-'+id);
    const send=value=>worker.postMessage({control:{index,value}});
    const row=element(panel,'div');
    row.dataset.device=type;
    row.dataset.component=id;
    const head=element(row,'div');
    element(head,'strong',label);
    const tags=type==='ky027'?{digital:'S ',lamp:'L '}:type!=='motor'?roles:device.channel==='A'?
      {enable:'ENA ',a:'IN1 ',b:'IN2 '}:{enable:'ENB ',a:'IN3 ',b:'IN4 '};
    const lines=Object.entries(pins).map(([key,n])=>{
      if(device.tau)return (key==='signal'?'Sortida ':'Lectura ')+pinName(n);
      if(type==='mcp4921')return ({CLK:'SCK',DIN:'SDI'}[key]||key)+'→'+pinName(n);
      if(device.logic||display||type==='mpu6050'||type==='hc05')return key+'→'+pinName(n);
      const named=hand||Object.keys(pins).length>1||['R','G','B'].includes(key);
      return (named?tags[key]||'':'')+pinName(n);
    });
    if(device.logicButton)lines.push(device.logicButton.key);
    if(device.uart)lines.push('Serial'+device.uart);
    element(head,'small',lines.join(' · '));
    const status=element(head,'output');
    const control={id,type,part,send,status};
    controls.push(control);
    function button(text,click){
      const btn=element(row,'button',text);
      btn.type='button';
      if(click)btn.onclick=click;
      return btn;
    }
    function range(title,value,min,max,unit,change){
      const group=element(row,'div',title);
      group.className='free-range';
      const input=element(group,'input');
      input.type='range';
      input.min=min;
      input.max=max;
      input.value=value;
      input.setAttribute('aria-label',label+' '+lines.join(' ')+' '+title);
      const precise=type==='mq2'||type==='hc-sr04';
      const output=element(group,precise?'input':'output');
      function update(){
        if(precise)output.value=input.value;
        else output.textContent=input.value+unit;
      }
      if(precise){
        output.type='number';
        output.min=min;
        output.max=max;
        output.setAttribute('aria-label',label+' '+lines.join(' ')+' · Valor exacte');
        element(group,'span',unit);
        output.oninput=()=>{
          if(!output.value||!output.validity.valid)return;
          input.value=output.value;
          change(Number(input.value));
        };
        output.onchange=update;
      }
      update();
      input.oninput=()=>{
        update();
        change(Number(input.value));
      };
      return input;
    }
    function bindSwitch(btn){
      on(btn,'pointerdown',e=>press(e,control));
      on(btn,'keydown',e=>{
        if(![' ','Enter'].includes(e.key))return;
        e.preventDefault();
        if(!e.repeat){active.set(btn,control);send(true)}
      });
      on(btn,'keyup',()=>release(btn));
      on(btn,'blur',()=>release(btn));
    }
    if(device.tau){
      const tau=Number(device.tau.toPrecision(6));
      const scale=tau>=1?1:tau>=.001?1e3:tau>=.000001?1e6:1e9;
      const unit=({1:'s',1000:'ms',1000000:'µs',1000000000:'ns'})[scale];
      element(head,'small','τ = '+Number((tau*scale).toPrecision(3)).toLocaleString('ca')+' '+unit);
      const bar=element(row,'meter');
      bar.max=5;
      bar.setAttribute('aria-label','Tensió del condensador en volts');
      control.draw=({volts,drive})=>{
        bar.value=volts;
        const state=drive===null?'Configura '+pinName(pins.signal)+' com a OUTPUT':
          Math.abs(drive-volts)<.005?(drive?'Carregat':'Descarregat'):drive?'Carregant':'Descarregant';
        setText(status,state+' · '+volts.toFixed(2).replace('.',',')+' V');
      };
    }else if(type==='transistor'||type==='diode'){
      control.draw=(value,mask,brightness)=>{
        const duty=pins.signal==null?1:brightness[pins.signal]??Number(outputs[pins.signal]);
        setText(status,duty<.002?'Tall':duty>.998?'Conducció':'Conducció · '+Math.round(duty*100)+' %');
      };
    }else if(device.logic){
      const {gate,gates,outputs,timing}=device.logic;
      const bits=element(row,'div');
      bits.className='logic-bits';
      const text=v=>v==null?'–':v?'1':'0';
      const cells=(gate?gates:outputs.filter(k=>k!=='VOUT'&&k!=='DOUT')).map(()=>element(bits,'span'));
      control.draw=({out,rows,count,shift,stored,enabled,unstable,conversion,memory,comparison})=>{
        let info='';
        if(unstable)info='Senyal inestable. Revisa la realimentació.';
        else if(comparison)info=comparison.map(h=>h.n+': '+(!h.range?'fora de rang':
          h.plus.toFixed(2)+(h.plus>h.minus?' > ':' ≤ ')+h.minus.toFixed(2)+' V')).join(' · ');
        else if(memory)info=memory.some(h=>h.invalid)?'Evita /PRE i /CLR a LOW alhora.':
          memory.map((h,i)=>(i+1)+'D '+text(h.d)+' · CLK '+text(h.clk)).join('  /  ');
        else if(type==='74hc151')info=enabled?'CBA '+stored.toString(2).padStart(3,'0')+' → D'+stored:'/G a HIGH · bloquejat';
        else if(gate)info='Entrades → sortida';
        else if(timing)info=enabled?(1/(timing.high+timing.low)).toFixed(2)+' Hz':'Aturat · RST baix';
        else if(type==='cd4017')info='Pas '+count;
        else if(type==='cd4511')info='BCD · '+stored;
        else if(type==='74hc148')info=stored<0?'Cap entrada activa':'Prioritat I'+stored;
        else if(conversion){
          const {error,volts,channel,code,shutdown}=conversion;
          info=error||(shutdown?'Desactivat':(type==='mcp3008'?'CH'+channel+' · ':'')+code+' · '+volts.toFixed(3)+' V');
        }else info='Registre · '+shift.toString(2).padStart(8,'0');
        setText(status,info);
        cells.forEach((cell,i)=>{
          const name=gate?gates[i].out:outputs[i];
          const line=gate?name.slice(0,-1)+' · '+rows[i].slice(0,-1).map(text).join(' ')+' → ':name+' ';
          setText(cell,line+text(out[name]));
          cell.classList.toggle('on',!unstable&&!!out[name]);
        });
      };
    }else if(type==='mpu6050'){
      const inputs=[];
      for(const [key,text,min,max,unit,value] of [
        ['roll','Inclinació X',-180,180,'°',0],['pitch','Inclinació Y',-90,90,'°',0],
        ['gx','Gir X',-250,250,' °/s',0],['gy','Gir Y',-250,250,' °/s',0],
        ['gz','Gir Z',-250,250,' °/s',0],['temp','Temperatura',0,60,' °C',25]
      ]){
        const field=range(text,value,min,max,unit,v=>send({[key]:v}));
        inputs.push({field,value});
      }
      button('Posa a nivell',()=>{
        for(const {field,value} of inputs){field.value=value;field.oninput()}
      });
      control.draw=({sleep,reads,roll})=>{
        setText(status,'0x'+device.address.toString(16)+' · '+(sleep?'En repòs · Revisa 0x6B':reads?'Lectura activa':'Esperant lectura'));
        part()?.querySelector('[data-inclination]')?.setAttribute('transform','rotate('+roll+' 40 42)');
      };
    }else if(type==='ky005'||type==='ky022'){
      const receiver=type==='ky022';
      const remote=receiver?[0x45,0x46,0x47].map(code=>button('NEC 0x'+code.toString(16),()=>send(code))):[];
      control.draw=({active,bursts,busy,high})=>{
        for(const btn of remote)btn.disabled=busy;
        part()?.classList.toggle('ir-active',active);
        const state=active?(receiver?'Recepció':'Emissió'):high?'Cal una portadora de 38 kHz':'En espera';
        setText(status,state+' · '+bursts+' ràfegues');
      };
    }else if(type==='hc05'){
      const log=element(row,'pre','');
      log.className='bt-log';
      log.setAttribute('aria-label','Missatges de la placa al terminal Bluetooth virtual');
      const group=element(row,'div');
      group.className='bt-send';
      const input=element(group,'input');
      input.placeholder='Missatge a la placa';
      input.setAttribute('aria-label',input.placeholder);
      input.maxLength=80;
      function transmit(){
        if(!input.value)return;
        send(input.value);
        input.value='';
        input.focus();
      }
      group.append(button('Envia',transmit),button('Neteja',()=>send(null)));
      on(input,'keydown',event=>{
        if(event.key==='Enter'){event.preventDefault();transmit()}
      });
      control.draw=({received,error,sending})=>{
        if(received!==log.textContent){
          setText(log,received);
          log.scrollTop=log.scrollHeight;
        }
        part()?.classList.toggle('ir-active',sending);
        setText(status,error||(sending?'Enviant…':'Terminal virtual · 9600'));
      };
    }else if(display){
      displayView(row,control,device,()=>contrastLevels.get(device.contrastPot)??1);
    }else if(hand){
      const stick=type==='ky023';
      const area=element(row,'div');
      area.className='hand-control';
      const axes=pins.x!=null||pins.y!=null;
      const drawStick=axes&&joystick(control,area,on,label+' '+lines.join(' '));
      if(axes)element(area,'small','Arrossega o fes servir les fletxes');
      if(!stick&&(pins.clk!=null||pins.dt!=null)){
        area.append(button('↶ Esquerra',()=>send(-1)),button('Dreta ↷',()=>send(1)));
      }
      const sw=pins.sw!=null?button('Prem SW'):null;
      if(sw){
        area.append(sw);
        bindSwitch(sw);
      }
      control.draw=value=>{
        const values=[];
        if(axes){
          drawStick(value);
          if(pins.x!=null)values.push('X '+value.x);
          if(pins.y!=null)values.push('Y '+value.y);
        }
        if(!stick&&(pins.clk!=null||pins.dt!=null)){
          part()?.querySelector('[data-encoder]')?.setAttribute('transform','rotate('+(value.steps*18)+' 29 20)');
          values.push('Passos '+value.steps);
        }
        if(sw){
          sw.setAttribute('aria-pressed',String(value.pressed));
          part()?.classList.toggle('pushed',value.pressed);
          values.push(value.needsPull?'SW necessita INPUT_PULLUP':value.pressed?'SW LOW':'SW HIGH');
        }
        setText(status,values.join(' · '));
      };
    }else if(['ky008','ky009','ky011','ky012','ky016','ky019','ky027','ky034'].includes(type)){
      const trigger=type==='ky027'?button('Inclina',()=>send(!tilted)):null;
      let tilted=false,poweredSince=null;
      const colours=['#ff3030','#ff8414','#ffe72a','#33ed52','#16d9ff','#4545ff','#e632fc'];
      control.draw=(value,mask,brightness,cycles)=>{
        const svg=part(),light=svg?.querySelector('[data-emitter]');
        const high=pins.signal!=null&&outputs[pins.signal];
        const level=n=>n==null?0:brightness[n]??Number(outputs[n]);
        let colour=null,description='';
        if(type==='ky012'){
          svg?.classList.toggle('sounding',high);
          setText(status,high?'2.500 Hz':'Silenci');
          return high?2500:0;
        }
        if(type==='ky019'){
          colour=high?'#ff3b34':null;
          svg?.querySelector('[data-contact]')?.setAttribute('d',high?'M27 21 L37 15':'M27 21 L17 15');
          description=high?'Actiu · COM–NO':'Repòs · COM–NC';
        }else if(type==='ky008'){
          svg?.querySelector('[data-beam]')?.setAttribute('opacity',high?1:0);
          colour=high?'#ff3030':null;
          description=high?'Emet':'Apagat';
        }else if(type==='ky034'){
          if(!high)poweredSince=null;
          else poweredSince??=cycles;
          const step=high?Math.floor((cycles-poweredSince)/8000000)%7:0;
          colour=high?colours[step]:null;
          description=high?'Color '+(1+step)+' de 7':'Apagat';
        }else if(type==='ky027'){
          tilted=value.active;
          trigger.setAttribute('aria-pressed',String(tilted));
          setText(trigger,tilted?'Posa dret':'Inclina');
          svg?.classList.toggle('pushed',tilted);
          const power=level(pins.lamp);
          if(power)colour='rgb('+Math.round(255*power)+','+Math.round(201*power)+',0)';
          description='S '+(value.level?'HIGH':'LOW')+' · L '+Math.round(power*100)+' %';
        }else{
          const values=['R','G','B'].map(ch=>Math.round(level(pins[ch])*255));
          if(values.some(Boolean))colour='rgb('+values.join(',')+')';
          description=values.slice(0,type==='ky011'?2:3).map((v,i)=>'RGB'[i]+' '+v).join(' · ');
        }
        if(light){
          light.style.fill=colour||'#344051';
          light.style.filter=colour?'drop-shadow(0 0 5px '+colour+')':'none';
        }
        setText(status,description);
      };
    }else if(['pot','ldr','rain','yl-69','mq2'].includes(type)){
      const gas=type==='mq2';
      const contrast=type==='pot'&&devices.some(d=>d.contrastPot===id);
      function setContrast(v){
        const position=device.reverse?100-v:v;
        contrastLevels.set(id,Math.max(0,1-position/40));
      }
      if(contrast)setContrast(0);
      range(contrast?'Contrast LCD':'',gas?200:0,0,gas?1023:100,gas?'':' %',v=>{
        if(contrast)setContrast(v);
        send(v);
        part()?.querySelector('[data-dial]')?.setAttribute('transform','rotate('+(v*2.7-135)+' 34 26)');
        part()?.querySelector('[data-light]')?.setAttribute('opacity',v/100);
        part()?.querySelectorAll('[data-moisture]').forEach(e=>e.setAttribute('opacity',v/100));
      });
      if(type==='pot')part()?.querySelector('[data-dial]')?.setAttribute('transform','rotate(-135 34 26)');
    }else if(type==='dht11'){
      const climate={temp:22,rh:50,offline:false};
      range('Temperatura',22,0,50,' °C',v=>{climate.temp=v;send(climate)});
      range('Humitat',50,20,90,' %',v=>{climate.rh=v;send(climate)});
      const toggle=button('Simula avaria',()=>{
        climate.offline=!climate.offline;
        toggle.textContent=climate.offline?'Reconnecta el DHT11':'Simula avaria';
        send(climate);
      });
    }else if(type==='hc-sr04'){
      const input=range('',80,2,400,' cm',send);
      const toggle=button('Retira l’obstacle',()=>{
        input.disabled=!input.disabled;
        row.querySelector('input[type=number]').disabled=input.disabled;
        toggle.textContent=input.disabled?'Recupera l’obstacle':'Retira l’obstacle';
        send(input.disabled?null:Number(input.value));
      });
    }else if(spec&&type!=='ky038'){
      if(spec.range){
        range(...spec.range,value=>send({value}));
        if(spec.threshold!=null&&pins.digital!=null){
          const [,,min,max,unit]=spec.range;
          range('Llindar HIGH',spec.threshold,min,max,unit,threshold=>send({threshold}));
        }
      }
      let active=false;
      const toggle=spec.toggle&&button(spec.toggle[0],()=>send({active:!active}));
      const pulse=spec.pulse&&button(spec.pulse,()=>send({active:true}));
      if(type==='ky001')element(row,'small','  #include "THOSDS18B20.h"');
      control.draw=state=>{
        active=state.active;
        const lit=type==='ky039'?state.beat:spec.threshold!=null?state.level:!spec.data&&active;
        part()?.classList.toggle('pushed',!!lit);
        if(toggle){
          setText(toggle,spec.toggle[Number(active)]);
          toggle.setAttribute('aria-pressed',String(active));
        }
        if(pulse)pulse.setAttribute('aria-pressed',String(active));
        const values=[];
        if(pins.analog!=null)values.push((pins.digital!=null?'AO ':'')+state.raw);
        if(pins.digital!=null)values.push((pins.analog!=null?'DO ':'')+(state.level?'HIGH':'LOW'));
        if(type==='ky039')values.push(active?(state.beat?'♥':'♡'):'Sense dit');
        if(type==='ky001')values.push(active?'Sense resposta':state.busy?'Conversió…':'1-Wire');
        setText(status,values.join(' · '));
      };
    }else if(type==='mic4'||type==='ky038'){
      const options=['Silenci','Veu','Soroll fort','Picada'].map((text,i)=>button(text,()=>send(i)));
      control.draw=({level})=>{
        options.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(level===i)));
        part()?.querySelector('[data-mic]')?.setAttribute('fill',level>=2?'#ffeb65':'#512431');
      };
    }else if(type==='servo'){
      control.draw=({target,angle})=>{
        const deg=Math.round(angle);
        setText(status,target===null?'Sense impulsos':'Ordre '+target+'° · Braç '+deg+'°');
        part()?.querySelector('[data-servo-arm]')?.setAttribute('transform','rotate('+(deg-90)+' 45 32)');
      };
    }else if(type==='motor'){
      control.draw=({drive,turn,ready})=>{
        const power=Math.round(Math.abs(drive)*100);
        setText(status,!ready?'Revisa OUTPUT':power?(drive>0?'↻ ':'↺ ')+'PWM '+power+' %':'Aturat');
        part()?.querySelector('[data-dc-rotor]')?.setAttribute('transform','rotate('+turn+' 40 42)');
      };
    }else if(type==='buzzer'){
      control.draw=hz=>{
        setText(status,describe(hz));
        part()?.classList.toggle('sounding',!!hz);
      };
    }else{
      const captions={button:'Prem '+lines[0],ky002:'Simula un cop',pir:'Simula moviment',
        ky020:'Inclina',ky032:'Posa un obstacle','line-ir':'Línia negra','flame-ir':'Simula flama'};
      const reset={ky020:'Posa dret',ky032:'Retira l’obstacle','line-ir':'Fons blanc','flame-ir':'Retira la flama'};
      let selected=false;
      const btn=button(captions[type]);
      if(type==='button')bindSwitch(btn);
      else btn.onclick=()=>{selected=reset[type]?!selected:true;send(selected)};
      control.draw=({active,level,needsPull})=>{
        setText(status,needsPull?'Cal INPUT_PULLUP':level?'HIGH':'LOW');
        btn.setAttribute('aria-pressed',String(active));
        if(reset[type])setText(btn,active?reset[type]:captions[type]);
        const svg=part();
        svg?.classList.toggle('pushed',active);
        svg?.querySelector('[data-ir-led]')?.setAttribute('fill',level?'#4e2431':'#ff4646');
        svg?.querySelector('[data-flame]')?.setAttribute('fill',active?'#ff7848':'#562433');
      };
    }
  });
  function press(event,control){
    if(event.button!==0)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    active.set(event.pointerId,control);
    control.send(true);
  }
  function release(key){
    const c=active.get(key);
    if(active.delete(key)&&![...active.values()].includes(c))c.send(false);
  }
  function reset(){for(const key of active.keys())release(key)}
  on(document.getElementById('components'),'pointerdown',e=>{
    if(state.mode==='wire'&&e.target.closest('.pin-circle'))return;
    const button=controls.find(c=>c.type==='button'&&c.part()?.contains(e.target));
    if(button)press(e,button);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(window,event,e=>release(e.pointerId));
  on(window,'blur',e=>{if(e.target===window)reset()});
  on(document,'visibilitychange',()=>{if(document.hidden)reset()});
  panel.hidden=!panel.childElementCount;
  panel.scrollTop=0;
  return {
    connected:devices.length>0,
    issues,
    draw({values,brightness,blocked,levels},paths,mask,cycles){
      outputs=levels;
      const next=relayPins.map(n=>Number(levels[n])).join('');
      if(contacts!==next){
        contacts=next;
        for(const p of paths){
          p.element.classList.remove('lit');
          p.element.style.removeProperty('filter');
        }
        paths.splice(0,paths.length,...switchedPaths(levels));
      }
      let pitch=0;
      controls.forEach((control,i)=>{
        const tone=control.draw?.(values[i],mask,brightness,cycles);
        if(tone)pitch=tone;
        if(blocked[i]!=null)setText(control.status,pinName(blocked[i])+' està en mode OUTPUT');
        else if(!control.draw||control.type==='mic4'||control.type==='ky038')setText(control.status,'');
        if(control.type==='buzzer'&&values[i])pitch=values[i];
      });
      for(const path of paths){
        if(path.chip){
          const {index,key}=path.chip;
          const state=values[index];
          path.active=!state.unstable&&blocked[index]==null&&!!state.out[key];
          path.observed ||= path.active;
          continue;
        }
        const duty=brightness[path.number];
        path.active=duty==null?(path.number===-1||levels[path.number]):duty>.002;
        path.observed ||= path.active;
        if(duty==null){path.element.style.removeProperty('filter');continue}
        path.element.style.filter='brightness('+(.44+1.21*duty)+') saturate('+(1+.6*duty)+') drop-shadow(0 0 '+(5*duty)+'px '+path.color+')';
      }
      return {mask,pitch};
    },
    close(){
      controller.abort();
      for(const c of controls){
        c.clear?.();
        c.part()?.classList.remove('pushed','sounding','ir-active');
        c.part()?.querySelector('[data-inclination]')?.removeAttribute('transform');
        c.part()?.querySelector('[data-stick],[data-encoder]')?.removeAttribute('transform');
        c.part()?.querySelector('[data-mic]')?.setAttribute('fill','#512431');
        c.part()?.querySelector('[data-emitter]')?.removeAttribute('style');
        c.part()?.querySelector('[data-beam]')?.setAttribute('opacity',0);
        c.part()?.querySelector('[data-contact]')?.setAttribute('d','M27 21 L17 15');
        c.part()?.querySelector('[data-dial]')?.removeAttribute('transform');
        c.part()?.querySelector('[data-light]')?.setAttribute('opacity',0);
        c.part()?.querySelector('[data-ir-led]')?.setAttribute('fill','#4e2431');
      }
      panel.replaceChildren();
      panel.hidden=true;
    }
  };
}
