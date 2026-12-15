import {CPU, avrInstruction, AVRIOPort, PinState, portBConfig, portDConfig,
  AVRTimer, timer0Config, timer1Config, timer2Config} from './avr8js.js';

onmessage=({data})=>{
  // Accept both the original byte array and the guided editor's message.
  const flash=data instanceof Uint8Array?data:data?.flash;
  if(!(flash instanceof Uint8Array) || flash.byteLength!==32768) {
    postMessage({error:'No s’ha rebut un programa vàlid per a l’Uno. Torna a simular.'});
    return;
  }
  const lines=data.lines;
  let mode=data.mode || 'run';
  const cpu=new CPU(new Uint16Array(flash.buffer,flash.byteOffset,16384),2048);
  const low=new AVRIOPort(cpu,portDConfig), high=new AVRIOPort(cpu,portBConfig);
  for(const config of [timer0Config,timer1Config,timer2Config])new AVRTimer(cpu,config);
  const trace=lines?.some(Boolean);
  if(!trace)mode='run';
  let last=-1, line=0, shown=-1, skip=false, timer, start=performance.now();
  function sample(force=false) {
    let mask=0;
    for(let i=0;i<14;i++) {
      if((i<8?low:high).pinState(i%8)===PinState.High)mask|=1<<i;
    }
    if(force || mask!==last || line!==shown) {
      last=mask;
      shown=line;
      postMessage({mask,line,cycles:cpu.cycles,mode,trace});
    }
  }
  function resume() {
    start=performance.now()-cpu.cycles/16000;
    tick();
  }
  function tick() {
    const until=mode==='step' ? cpu.cycles+160000 :
      Math.min(cpu.cycles+320000,(performance.now()-start+4)*16000);
    while(cpu.cycles<until) {
      const row=trace && lines[cpu.pc];
      if(row && !skip) {
        line=row;
        // Pause immediately before the first instruction of the source row.
        if(mode==='step'||mode==='slow') {
          skip=true;
          if(mode==='step')mode='paused';
          else timer=setTimeout(resume,650);
          sample(true);
          return;
        }
      }
      skip=false;
      avrInstruction(cpu);
      cpu.tick();
    }
    sample();
    timer=setTimeout(tick,mode==='step'?0:Math.max(0,cpu.cycles/16000-(performance.now()-start)));
  }
  onmessage=({data})=>{
    clearTimeout(timer);
    mode=data;
    sample(true);
    if(mode!=='paused')resume();
  };
  tick();
};
