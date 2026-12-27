const $=id=>document.getElementById(id);
export function serialMonitor({supported,fit,storage,controls,worker}){
  const panel=$('monitor'),grip=$('monitor-grip'),column=$('circuit-column');
  const source=$('serial-source'),rate=$('serial-baud'),connect=$('serial-connect');
  const log=$('serial-log'),input=$('serial-text'),send=$('serial-send'),status=$('serial-status');
  const toggles=[$('monitor-free'),$('monitor-guide')];
  const usb=()=>source.value==='usb';
  let session=null,uploading=false,baud=0,mode='',sending=false;
  let decoder=new TextDecoder(),buffer='',frame;
  const matches=()=>Math.abs(baud-Number(rate.value))<=Number(rate.value)*.04;
  function render(){
    frame=null;
    if(panel.hidden)return;
    log.textContent=buffer;
    log.scrollTop=log.scrollHeight;
  }
  function clear(){
    decoder=new TextDecoder();
    buffer='';
    log.textContent='';
  }
  function receive(bytes){
    buffer=(buffer+decoder.decode(bytes,{stream:true})).slice(-16384);
    if(!panel.hidden && !frame)frame=requestAnimationFrame(render);
  }
  function note(message,warn=false){
    status.textContent=message;
    status.dataset.warn=warn;
  }
  function update(){
    const connected=!!session?.ready;
    connect.hidden=!usb();
    connect.textContent=connected?'Desconnecta':'Connecta';
    connect.disabled=!supported || uploading || !!session && !connected;
    rate.disabled=!!session;
    source.disabled=!!session && !connected;
    send.disabled=sending || (usb()?!connected:!matches() || mode!=='run');
    if(usb()){
      if(!supported)note('USB no disponible. Obre el web amb Chrome i HTTPS.',true);
      else if(uploading)note('Càrrega en curs…');
      else if(connected)note('USB connectat · Desconnecta abans de carregar.');
      else if(session)note(session.closing?'Tancant el port…':'Obrint el port…');
      else note('Tria els bauds i connecta la placa.');
    }else if(!mode)note('Prem Simula per llegir les dades.');
    else if(!baud)note('Esperant Serial.begin()…');
    else if(!matches())note('Revisa els bauds. Han de coincidir amb Serial.begin().',true);
    else note(mode==='run'?'Simulador actiu':'Simulador en pausa');
  }
  async function close(s=session,reason=''){
    if(!s || s!==session || s.closing)return;
    s.ready=false;
    s.closing=true;
    update();
    try{await s.reader?.cancel()}catch{}
    try{await s.writer?.abort()}catch{}
    s.reader?.releaseLock();
    s.writer?.releaseLock();
    try{if(s.opened)await s.port.close()}catch{reason='No s’ha pogut tancar el port. Reconnecta la placa.'}
    session=null;
    controls();
    update();
    if(reason && usb())note(reason,true);
  }
  async function read(s){
    try{
      while(s.ready){
        const {value,done}=await s.reader.read();
        if(done)break;
        if(s.ready)receive(value);
      }
    }catch{}
    if(!s.closing)await close(s,'S’ha perdut la connexió USB.');
  }
  connect.onclick=async()=>{
    if(session)return close();
    if(uploading || !usb() || !supported)return;
    const s=session={};
    controls();
    update();
    try{
      s.port=await navigator.serial.requestPort();
      if(session!==s || s.closing)return;
      await s.port.open({baudRate:Number(rate.value)});
      if(session!==s || s.closing){await s.port.close();return}
      s.opened=true;
      s.reader=s.port.readable.getReader();
      s.writer=s.port.writable.getWriter();
      s.ready=true;
      clear();
      update();
      read(s);
    }catch(e){
      await close(s,e.name==='NotFoundError'?'Selecció cancel·lada.':
        ['SecurityError','NotAllowedError'].includes(e.name)?'Permís denegat.':'Port ocupat o placa desconnectada.');
    }
  };
  $('serial-form').onsubmit=async event=>{
    event.preventDefault();
    if(send.disabled)return;
    const suffix={'':'',lf:'\n',cr:'\r',both:'\r\n'}[$('serial-end').value];
    const text=input.value+suffix;
    if(!text)return;
    const bytes=new TextEncoder().encode(text);
    const s=session;
    sending=true;
    send.disabled=true;
    try{
      if(usb())await s.writer.write(bytes);
      else worker()?.postMessage({rx:bytes});
      input.value='';
      input.focus();
    }catch{await close(s,'No s’ha pogut enviar l’ordre.')}
    finally{sending=false;update()}
  };
  source.onchange=()=>{close();clear();update()};
  rate.onchange=()=>{clear();update()};
  $('serial-clear').onclick=clear;
  const key='thosdruino.monitor.height';
  let height=Number(storage(()=>localStorage.getItem(key)))||0,drag,lessonHeight=0;
  function layout(){
    if(panel.hidden)return;
    const compact=panel.classList.contains('read-only');
    const max=Math.max(100,column.clientHeight-110),min=Math.min(compact?140:190,max);
    const h=Math.round(Math.min(max,Math.max(min,height||lessonHeight||(compact?min:Math.min(240,column.clientHeight*.38)))));
    panel.style.height=h+'px';
    grip.setAttribute('aria-valuemin',min);
    grip.setAttribute('aria-valuemax',max);
    grip.setAttribute('aria-valuenow',h);
  }
  function remember(){
    height=panel.offsetHeight;
    storage(()=>localStorage.setItem(key,String(height)));
    fit();
  }
  function show(open){
    panel.hidden=!open;
    for(const button of toggles)button.setAttribute('aria-expanded',String(open));
    if(open){layout();render();update()}
    else close();
    fit();
  }
  toggles.forEach(button=>button.onclick=()=>show(panel.hidden));
  $('serial-close').onclick=()=>show(false);
  new ResizeObserver(layout).observe(column);
  grip.onpointerdown=e=>{
    if(e.button!==0 || drag)return;
    grip.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,y:e.clientY,h:panel.offsetHeight};
  };
  grip.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    height=Math.max(1,drag.h+drag.y-e.clientY);
    layout();
  };
  grip.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    drag=null;
    remember();
  };
  grip.ondblclick=()=>{
    height=0;
    storage(()=>localStorage.removeItem(key));
    layout();
    fit();
  };
  grip.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    height=panel.offsetHeight+(e.key==='ArrowUp'?20:-20);
    layout();
    remember();
  };
  window.addEventListener('pagehide',()=>close());
  update();
  return {
    locked:()=>!!session,
    uploading(value){if(uploading!==value){uploading=value;update()}},
    openLesson(end,readOnly=false,initialHeight=0){
      lessonHeight=initialHeight;
      panel.classList.toggle('read-only',readOnly);
      $('serial-end').value=end||'';
      show(true);
    },
    practiceReady:()=>!usb() && rate.value==='9600',
    excerpt:()=>usb()?'':buffer.trim().split(/\r?\n/).slice(-20).join('\n').slice(-1200),
    reset(){
      lessonHeight=0;
      panel.classList.remove('read-only');
      if(!panel.hidden)show(false);
      source.value='sim';
      rate.value='9600';
      $('serial-end').value='';
      input.value='';
      clear();
      update();
    },
    stop(){baud=0;mode='';if(!usb())update()},
    sample(speed,state,bytes){
      const changed=baud!==speed || mode!==state;
      if(!mode && !usb())clear();
      baud=speed;
      mode=state;
      if(usb())return;
      if(changed)update();
      if(bytes?.length && matches())receive(new Uint8Array(bytes));
    },
    error(message){if(!usb())note(message,true)}
  };
}
