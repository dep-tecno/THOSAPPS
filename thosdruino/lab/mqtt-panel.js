const rooms=['Aula','Taller','Laboratori'],topics=['edifici/aula','edifici/taller','edifici/lab'];
// Bits 0–2 are the buttons. Bit 3 drops only deliveries on the aula topic.
const steps={hello:[0],room:[0,1,0],filter:[0,2,3],all:[0,1,3,2],third:[0,4,5,7,3],stale:[0,8,9,1,9,1]};
function evaluate(mode,count){
  const plan=steps[mode],all=['all','third','stale'].includes(mode);
  const filter=all?'edifici/+':'edifici/aula';
  let received=0,index=0,mask=0,published=0,shown=0,previous=[],buffer='',error,warning=false,lastAula;
  const pending=[],needed=(1<<count)-1;
  function observe({kind,value:v,at,ok}){
    if(kind==='rooms'){
      mask=v.pressed+(v.muted?8:0);
      published=shown=0;
    }else if(kind==='publish'){
      const i=topics.indexOf(v.topic);
      if(v.side!=='B'||i<0||i>=count)return 'Revisa els temes que publica B.';
      const want=mode==='hello'||(v.pressed&(1<<i))?'1':'0';
      if(v.value!==want)return 'A '+v.topic+' esperàvem '+want+'. Revisa la lectura i el valor publicat.';
      if(previous[i]!=null&&Math.abs(at-previous[i]-1000)>160)return 'Publica cada tema una vegada per segon.';
      previous[i]=at;
      published|=1<<i;
      if(ok&&(all||i===0))pending.push({topic:v.topic,value:v.value,i,at,mask});
    }else if(kind==='delivery'){
      const p=pending.find(p=>p.topic===v.topic&&!p.delivered);
      if(v.side!=='A'||!p||p.value!==v.value)return 'Revisa la subscripció d’A a '+filter+'.';
      p.delivered=true;
      if(p.i===0){lastAula=at;warning=false}
    }else if(kind==='print'){
      if(v==='\r')return;
      if(v!=='\n'){
        buffer+=v;
        if(buffer.length>60)return 'Acaba la línia amb Serial.println().';
        return;
      }
      const line=buffer.trim();
      buffer='';
      if(mode==='stale'&&line==='AULA ANTIGA'){
        if(warning||lastAula==null||Math.abs(at-lastAula-3000)>180)
          return 'Avisa una sola vegada, tres segons després de la darrera lectura de l’aula.';
        warning=true;
        return;
      }
      const p=pending.find(p=>p.delivered&&line===p.topic+' '+p.value);
      if(!p)return 'Mostra només els missatges rebuts, amb el tema, un espai i el valor.';
      if(p.mask===mask)shown|=1<<p.i;
      received++;
      pending.splice(pending.indexOf(p),1);
    }
  }
  return (frame,now,baud,active)=>{
    if(error)return error+' Prem Reinicia.';
    const net=frame.mqtt;
    for(const ev of frame.events){
      error=observe(ev);
      if(error)return error;
    }
    if(net.problem)return net.problem;
    if(!net.ready)return 'Connecta A i B al servidor de Guia MQTT.';
    if(!active||Math.abs(baud-9600)>384)return 'Obre el monitor d’A a 9600 bauds.';
    if(!net.filters.includes(filter)||net.filters.length!==1)return 'Subscriu A només a '+filter+'.';
    if(mode!=='hello'&&net.pullups.slice(0,count).includes(false))return 'Configura cada polsador amb INPUT_PULLUP.';
    if(pending.length&&now-pending[0].at>600)
      return error=pending[0].delivered?'Falta mostrar '+pending[0].topic+' al monitor.':'Revisa mqtt.loop() i la funció de recepció d’A.';
    for(let i=0;i<count;i++)if(now-(previous[i]??0)>1400)return error='Falta publicar '+topics[i]+' cada segon.';
    if(mode==='stale'&&lastAula!=null&&!warning&&now-lastAula>3200)return error='Falta AULA ANTIGA. Compta el temps només des de l’última lectura de l’aula.';
    const muted=!!(mask&8);
    const complete=published===needed&&shown===(muted?2:all?needed:1)&&!pending.length&&!buffer;
    if(mask===plan[index]&&complete){
      if(mode==='hello'&&received<2)return 'Espera un segon missatge.';
      if(muted&&mask!==8&&(!warning||now-lastAula<4000))return 'Espera l’avís mentre el taller continua actiu.';
      if(++index===plan.length)return true;
    }
    const change=mask^plan[index];
    if(!change)return 'Esperant la lectura de les sales…';
    if(change&8)return muted?'Recupera Aula.':'Silencia Aula.';
    const bit=change&-change;
    return (mask&bit?'Deixa anar ':'Prem ')+rooms[Math.log2(bit)]+'.';
  };
}

export function mqttPanel(box,{mode}){
  const count=mode==='third'?3:['room','hello'].includes(mode)?1:2;
  const panel=box.querySelector('.gpio-panel');
  panel.insertAdjacentHTML('beforeend',
    '<div class="pair-meta">MQTT simulat · AVR · Sense USB<button type="button" popovertarget="pair-help">Guia MQTT</button></div>'+
    '<div id="pair-help" popover><strong>Qui rep cada missatge?</strong>'+
    '<p>B publica un tema i un valor. L’intermediari MQTT, anomenat broker, els envia als clients subscrits. A pot escoltar només edifici/aula o totes les sales amb edifici/+. El signe + substitueix un nivell.</p>'+
    '<p>La xarxa simulada es diu <b>THOS-LAB</b> i la clau és <b>practica</b>. Fes servir WiFi.h i PubSubClient.h. El servidor és <b>192.168.4.2</b>, port <b>1883</b>. Cada client necessita un nom diferent, com central i sales.</p>'+
    '<p>Els polsadors d’esquerra a dreta són Aula (GPIO19), Taller (GPIO18) i Laboratori (GPIO4). Cada clic manté el polsador premut o el deixa anar. Un 1 indica una sala ocupada.</p>'+
    '<p>Tot funciona dins del navegador. Amb plaques reals cal una xarxa aïllada de pràctiques, un servidor MQTT local del docent i PubSubClient 2.8. Adapta les còpies .ino a cada grup abans de compilar-les per a ESP32. No desis claus reals al quadern.</p>'+
    '<button type="button" popovertarget="pair-help" popovertargetaction="hide">Tanca</button></div>'+
    '<div class="wifi-network"><span>Publica B</span><output></output></div>'+
    '<div class="pair-link">'+rooms.slice(0,mode==='hello'?0:count).map((name,i)=>'<button type="button" data-room="'+i+'">'+name+'</button>').join('')+
    (mode==='stale'?'<button type="button" data-room="3">Silencia Aula</button>':'')+'</div><p role="status"></p>');
  const controls=[...panel.querySelectorAll('[data-room]')],out=panel.querySelector('output'),status=panel.querySelector('[role=status]');
  const text=(node,v)=>{if(node.textContent!==v)node.textContent=v};
  function reset(){
    for(const btn of controls){
      btn.disabled=true;
      btn.onclick=null;
      btn.setAttribute('aria-pressed','false');
      if(btn.dataset.room==='3')text(btn,'Silencia Aula');
    }
    text(out,'—');
    text(status,'Escriu els dos programes i prem Simula.');
  }
  reset();
  function connect(free,worker){
    const devices=[19,18,4].map(n=>free.devices.find(d=>d.type==='button'&&d.up&&d.pins.digital===n));
    if(devices.includes(undefined)||free.issues.length)throw Error('Revisa els polsadors dels GPIO19, 18 i 4 i els retorns a GND.');
    const parts=devices.map(d=>document.getElementById('comp-'+d.id));
    const check=evaluate(mode,count),values=Array(count).fill('–');
    let verdict,running=false,pressed=0,muted=false;
    for(const btn of controls)btn.onclick=()=>{
      if(!running)return;
      const i=Number(btn.dataset.room);
      worker.postMessage({mqtt:i===3?{silence:!muted}:{mask:pressed^(1<<i)}});
    };
    const surface=document.getElementById('pan-surface');
    function click(e){
      if(!running||e.button!==0||!e.isPrimary)return;
      const i=parts.findIndex(p=>{
        const r=p.querySelector('[data-switch]').getBoundingClientRect();
        return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<=Math.max(9,r.height/2);
      });
      const button=controls.find(b=>Number(b.dataset.room)===i);
      if(button){e.preventDefault();e.stopImmediatePropagation();button.click()}
    }
    surface.addEventListener('pointerdown',click,true);
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active,runMode){
        const net=frame.mqtt;
        ({pressed,muted}=net);
        running=runMode==='run'&&net.ready;
        for(const e of frame.events)if(e.kind==='publish'){
          const i=topics.indexOf(e.value.topic);
          if(i>=0&&i<count)values[i]=e.value.value;
        }
        parts.forEach((p,i)=>p.classList.toggle('pushed',!!(pressed&(1<<i))));
        for(const btn of controls){
          const i=Number(btn.dataset.room);
          btn.disabled=!running;
          const down=i===3?muted:!!(pressed&(1<<i));
          if(btn.getAttribute('aria-pressed')!==String(down))btn.setAttribute('aria-pressed',String(down));
          if(i===3)text(btn,muted?'Recupera Aula':'Silencia Aula');
        }
        text(out,values.map((v,i)=>topics[i].slice(8)+' '+v+(muted&&!i?' ✕':'')).join(' · '));
        if(verdict!==true)verdict=check(frame,cycles/16000,baud,active);
        text(status,verdict===true?'✓ Prova superada':verdict);
        return {mask,pitch:0};
      },
      close(){surface.removeEventListener('pointerdown',click,true);parts.forEach(p=>p.classList.remove('pushed'));reset()}
    };
  }
  return {ready:()=>true,connect};
}
