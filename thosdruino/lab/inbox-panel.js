import {pairGuide} from './pair-panel.js?v=avr-77';

// Grade edges, actual transmitted bytes, replies and complete serial lines
// in virtual time. A lost reply counts as an attempt, never as delivery to B.
function mailbox(mode){
  const pulse=mode==='pulse',ack=!pulse&&mode!=='number';
  const lose=mode==='retry'||mode==='unique',queue=mode==='queue';
  const target=queue||mode==='number'||mode==='unique'?2:1;
  let movements=0,confirmed=0,received=0,printed=0,attempt=0,lastSent,changed=0;
  let pendingReply=false,dropped=false,recovered=false,ledSeen=false,buffer='',error,stable;
  const lines=[];
  function observe({kind,value,ok,at}){
    if(kind==='motion'){
      changed=at;
      if(value)movements++;
    }else if(kind==='link'&&value)recovered=true;
    else if(kind==='led'&&value)ledSeen=true;
    else if(kind==='B'){
      const id=pulse?value:value.charCodeAt(0);
      if(!movements||confirmed>=movements)return 'Envia només un avís nou quan el PIR passi de baix a alt.';
      if(id!==(pulse?'M':confirmed+1))return 'Revisa el byte de B. Esperàvem '+(pulse?'M':confirmed+1)+'.';
      if(attempt&&(!queue&&!lose||Math.abs(at-lastSent-1000)>160))
        return 'Espera un segon i reenvia només si falta la confirmació.';
      if(pendingReply)return 'A ha de respondre amb el número rebut.';
      lastSent=at;
      attempt++;
      if(!ok)return queue&&!recovered?null:'Revisa l’enllaç, les MAC i el canal 1.';
      if(received!==id||mode==='retry')lines.push({text:pulse?'MOVIMENT':'AVIS '+id,at});
      received=id;
      if(ack)pendingReply=true;
      else{confirmed++;attempt=0}
    }else if(kind==='A'){
      if(!ack||!pendingReply||value.charCodeAt(0)!==received)return 'A ha de retornar el mateix byte de cada avís rebut.';
      if((mode==='confirm'||mode==='retry')&&Math.abs(at-lastSent-500)>130)
        return 'Espera mig segon a A abans de confirmar.';
      pendingReply=false;
      if(ok){confirmed++;attempt=0;changed=at}
      else if(lose&&!dropped)dropped=true;
      else return 'No ha arribat la confirmació.';
    }else if(kind==='print'){
      if(value==='\r')return;
      if(value!=='\n'){
        if(buffer.length>=64)return 'Acaba la línia amb Serial.println().';
        buffer+=value;
        return;
      }
      const line=lines.shift();
      if(!line)return 'A ha escrit una línia de més. Comprova si ha arribat una còpia.';
      if(buffer.trim()!==line.text)return 'Al monitor d’A esperàvem '+line.text+'.';
      buffer='';
      printed++;
    }
    return null;
  }
  function check(frame,now,baud,active){
    if(error)return error+' Prem Reinicia.';
    for(const e of frame.events){
      error=observe(e);
      if(error)return error;
    }
    if(!frame.a||!frame.b)return 'Revisa el canal 1 i la MAC de destinació de cada placa.';
    if(!active||Math.abs(baud-9600)>384)return 'Configura el monitor d’A a 9600 bauds.';
    if(!frame.inbox.input||!frame.output)return 'A B, configura el GPIO19 com a entrada i el GPIO18 com a sortida.';
    if(lines.length&&now-lines[0].at>850)return error='Falta la línia '+lines[0].text+' al monitor.';
    if(pendingReply&&now-lastSent>850)return error='A ha de confirmar cada còpia amb el número rebut.';
    if(ack&&attempt&&now-lastSent>1200)return error='Falta el reintent de B al cap d’un segon.';
    if(confirmed<movements&&!attempt&&now-Math.max(changed,lastSent??0)>1200)
      return error='Falta enviar l’avís '+(confirmed+1)+' de B.';
    const lit=ack?confirmed<movements:frame.inbox.motion;
    if(frame.led!==lit){
      stable=null;
      if(now-Math.max(changed,lastSent??0)>150&&now>150)
        return error=lit?'El LED de B s’ha de mantenir encès.':'El LED de B s’ha d’apagar.';
      return 'Comprovant el LED…';
    }
    if(queue&&frame.online&&!recovered)return 'Talla l’enllaç abans de simular moviment.';
    if(lose&&!dropped&&!frame.inbox.loseReply)return 'Prem Perd la confirmació.';
    if(frame.inbox.motion)return 'PIR actiu · Espera que torni al repòs.';
    if(movements<target)return 'Simula el moviment '+(movements+1)+' de '+target+'.';
    if(queue&&!frame.online)return 'Restableix l’enllaç per lliurar els dos avisos.';
    if(confirmed!==target||lines.length||buffer||printed!==(mode==='retry'?2:target))return 'Esperant el lliurament…';
    if(!ledSeen)return 'Falta encendre el LED de B.';
    if(lose&&!dropped)return 'Cal perdre la primera confirmació.';
    stable??=now;
    return now-stable>(ack?1100:200)?true:'Comprovant que no es repeteixi l’avís…';
  }
  return {
    check,
    canMove:frame=>!error&&!frame.inbox.motion&&movements<target&&
      (queue?!frame.online:movements===confirmed&&(!lose||dropped||frame.inbox.loseReply)),
    canAct:frame=>!error&&(queue?!recovered&&(frame.online||movements===2&&!frame.inbox.motion):
      lose&&!dropped&&!frame.inbox.loseReply)
  };
}

export function inboxPanel(box,{mode}){
  pairGuide(box);
  const queue=mode==='queue',lose=mode==='retry'||mode==='unique';
  box.querySelector('.gpio-panel').insertAdjacentHTML('beforeend',
    '<div class="wifi-network"><span></span><output></output></div>'+
    '<div class="pair-link"><button type="button" id="mail-motion">Simula moviment</button>'+
    '<button type="button" id="mail-action"></button></div><p role="status"></p>');
  const move=box.querySelector('#mail-motion'),action=box.querySelector('#mail-action');
  const label=box.querySelector('.wifi-network span'),out=box.querySelector('output'),status=box.querySelector('[role=status]');
  action.hidden=!queue&&!lose;
  const text=(node,v)=>{if(node.textContent!==v)node.textContent=v};
  function reset(){
    action.disabled=move.disabled=true;
    action.onclick=move.onclick=null;
    text(action,queue?'Talla l’enllaç':'Perd la confirmació');
    text(label,'PIR · Repòs');
    text(out,'B → A');
    text(status,'Escriu els dos programes i prem Simula.');
  }
  reset();
  function connect(free,worker){
    const pir=free.devices.find(d=>d.type==='pir'&&d.pins.digital===19);
    if(!pir||!free.paths.some(p=>p.number===18)||free.issues.length)
      throw Error('Revisa el PIR al GPIO19, la font de 5 V, GND i el LED del GPIO18.');
    const part=()=>document.getElementById('comp-'+pir.id);
    const test=mailbox(mode);
    let verdict,online=true;
    move.onclick=()=>{move.disabled=true;worker.postMessage({motion:true})};
    action.onclick=()=>{action.disabled=true;worker.postMessage(queue?{online:!online}:{loseReply:true})};
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles,tx,baud,rx,active,runMode){
        for(const p of paths){p.active=frame.led;p.observed||=p.active}
        online=frame.online;
        part()?.classList.toggle('pushed',frame.inbox.motion);
        text(label,frame.inbox.motion?'PIR · Moviment':'PIR · Repòs');
        for(const {kind,value,ok} of frame.events){
          if(kind==='link')text(out,value?'Enllaç actiu':'Sense enllaç');
          if(kind==='B'||kind==='A'){
            const id=mode==='pulse'?'M':value.charCodeAt(0);
            text(out,kind+(ok?' → ':' ✕ ')+(kind==='B'?'A':'B')+' · '+id);
          }
        }
        if(verdict!==true)verdict=test.check(frame,cycles/16000,baud,active);
        const running=runMode==='run'&&frame.a&&frame.b&&frame.output&&frame.inbox.input;
        move.disabled=!running||(verdict===true?frame.inbox.motion:!test.canMove(frame));
        action.disabled=!running||(verdict===true?frame.inbox.loseReply:!test.canAct(frame));
        text(action,queue?(online?'Talla l’enllaç':'Restableix l’enllaç'):frame.inbox.loseReply?'Pèrdua preparada':'Perd la confirmació');
        text(status,verdict===true?'✓ Prova superada':verdict);
        return {mask,pitch:0};
      },
      close(){part()?.classList.remove('pushed');reset()}
    };
  }
  return {ready:()=>true,connect};
}
