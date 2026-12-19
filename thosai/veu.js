'use strict';
// A single scene owns the audio clock. Captions and artwork follow it, including after a seek or a stall.
const HistoryVoice=(()=>{
  let enabled=false,session=null;
  const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const controls=()=>`<div id="htSound" hidden>
      <audio id="htAudio" preload="none"></audio>
      <div id="htCaption" lang="ca" aria-label="Subtítols de la narració"></div>
      <label id="htScrub"><span id="htClock">0:00</span><input id="htSeek" type="range" min="0" step="0.05" value="0" aria-label="Posició de la narració"><span id="htLength"></span></label>
    </div>`;
  function detach(close=false){
    if(close)enabled=false;
    const s=session;
    if(!s)return;
    session=null;
    cancelAnimationFrame(s.frame);
    s.events.abort();
    s.audio.pause();
    s.audio.removeAttribute('src');s.audio.load();
    s.root.classList.remove('hNarrated');
    for(const node of s.stage.querySelectorAll('.htLit,.htShown'))node.classList.remove('htLit','htShown');
    for(const {animation} of s.effects)if(animation.playState!=='idle')animation.play();
  }
  function prepareScene(s){
    const {stage}=s;
    s.eras=[...stage.querySelectorAll('.htEra')];
    s.cards=[...stage.querySelectorAll('.hFlow>div')];
    s.poem=stage.querySelector('.hPoem b');
    // Keep classroom interactions independent of playback. They can still change after the voice ends.
    if(s.interactive||!stage.getAnimations)return;
    const all=stage.getAnimations({subtree:true});
    const last=Math.max(0,...all.filter(x=>x.animationName==='htIn').map(x=>x.effect.getTiming().delay));
    for(const animation of all){
      const timing=animation.effect.getTiming();
      let start=timing.delay/1000;
      if(animation.animationName==='htIn'&&last){
        const index=Math.round(timing.delay/last*(s.cues.length-1));
        start=s.cues[index][0];
      }
      animation.pause();
      s.effects.push({animation,offset:timing.delay-start*1000});
    }
  }
  function sync(s){
    if(session!==s)return;
    const sec=s.audio.currentTime;
    const index=Math.max(0,s.cues.findLastIndex(([start])=>sec>=start));
    if(index!==s.index){
      s.index=index;
      $('htCaption').textContent=s.cues[index][1];
      // The first two lines share the smartphone. The poem appears with line two.
      s.eras.forEach((node,i)=>node.classList.toggle('htLit',i===Math.max(0,index-1)));
      s.poem?.classList.toggle('htShown',index>=1);
      s.cards.forEach((node,i)=>{
        node.classList.toggle('htShown',i<=index);
        node.classList.toggle('htLit',i===index);
      });
    }
    const seek=$('htSeek');
    seek.value=sec;seek.style.setProperty('--fill',100*sec/seek.max+'%');
    const label=time(sec);
    if($('htClock').textContent!==label)$('htClock').textContent=label;
    for(const {animation,offset} of s.effects)animation.currentTime=sec*1000+offset;
  }
  function tick(s){
    cancelAnimationFrame(s.frame);
    sync(s);
    if(s===session&&!s.audio.paused&&!s.audio.ended)s.frame=requestAnimationFrame(()=>tick(s));
  }
  function pauseButton(paused){
    $('timeMachine').classList.toggle('hPaused',paused);
    $('htPause').textContent=paused?'Reprèn':'Pausa';
  }
  function disable(){
    detach(true);pauseButton(false);
    $('htSound').hidden=true;
    $('htVoice').textContent='Escolta';
    $('htVoice').setAttribute('aria-pressed','false');
    $('timeMachine').style.setProperty('--hrate',$('htRate').value);
  }
  function failure(s){
    if(session!==s)return;
    disable();
    $('htStatus').textContent='No s’ha pogut reproduir la narració. Prem Escolta per tornar-ho a provar. Pots continuar llegint l’escena.';
  }
  function play(s){
    pauseButton(false);
    s.audio.play().catch(error=>{
      if(session===s&&error.name!=='AbortError')failure(s);
    });
  }
  function start(track,interactive){
    const [file,duration,cues]=narrationTracks[track];
    const root=$('timeMachine'),stage=$('htStage'),audio=$('htAudio');
    enabled=true;
    const s=session={root,stage,audio,cues,index:-1,interactive,effects:[],events:new AbortController(),frame:0};
    const listen=(event,handler)=>audio.addEventListener(event,handler,{signal:s.events.signal});
    root.classList.add('hNarrated');root.style.setProperty('--hrate','1');
    $('htSound').hidden=false;
    $('htVoice').textContent='Desactiva la veu';
    $('htVoice').setAttribute('aria-pressed','true');
    $('htSeek').max=duration;
    $('htLength').textContent=time(duration);
    $('htStatus').textContent='';
    prepareScene(s);
    listen('loadedmetadata',()=>{
      if(Number.isFinite(audio.duration)){$('htSeek').max=audio.duration;$('htLength').textContent=time(audio.duration)}
    });
    listen('playing',()=>tick(s));
    listen('timeupdate',()=>sync(s));
    listen('seeked',()=>sync(s));
    listen('pause',()=>{cancelAnimationFrame(s.frame);sync(s);if(!audio.ended)pauseButton(true)});
    listen('ended',()=>{sync(s);$('htPause').textContent='Torna a escoltar'});
    listen('error',()=>failure(s));
    audio.src=typeof embeddedNarration==='undefined'?'veu/'+file:embeddedNarration[file];
    audio.playbackRate=+$('htRate').value;
    $('htSeek').oninput=e=>{audio.currentTime=+e.target.value;sync(s)};
    sync(s);play(s);
  }
  function mount(c,f,done){
    const track=f<0?0:1+5*c+f+(f===3&&done?1:0);
    const begin=()=>start(track,f===2);
    $('htVoice').setAttribute('aria-pressed',String(enabled));
    $('htVoice').title='Activa o desactiva la narració en català per a aquest viatge';
    on('htVoice',()=>{if(session)disable();else begin()});
    if(enabled)begin();
  }
  function pause(){
    if(!session)return false;
    const {audio}=session;
    if(audio.paused){if(audio.ended)audio.currentTime=0;play(session)}
    else{audio.pause();pauseButton(true)}
    return true;
  }
  function replay(){
    if(!session)return false;
    session.audio.currentTime=0;sync(session);play(session);return true;
  }
  function setRate(rate){
    if(session)session.audio.playbackRate=rate;
    else $('timeMachine').style.setProperty('--hrate',rate);
  }
  return {mount,detach,controls,pause,replay,setRate};
})();

