import {attachSleep} from './sleep-model.js?v=avr-74';
import {targetFor} from './targets.js?v=avr-53';
import {megaPorts,megaTimers,megaADC,megaSerial} from './mega.js?v=avr-53';
import {unoPorts,attachFree} from './free-simulation.js?v=avr-76';
import {attachMotor,attachServo,attachBuzzer} from './outputs.js?v=uno-20261216-45';
import {soilModel} from './valve.js?v=uno-20261216-35';
import {gardenValues} from './garden.js?v=uno-20261216-35';
import {microphone} from './mic-signal.js?v=uno-20261216-45';
import {attachSonar} from './distance.js?v=uno-20261216-45';
import {attachRover} from './rover-model.js?v=uno-20261216-42';
import {attachDHT} from './dht.js?v=uno-20261216-45';
import {AVRADC,adcConfig} from './adc.js';
import {AVRUSART,usart0Config} from './usart.js';
import {CPU, avrInstruction, AVRIOPort, PinState, portBConfig, portDConfig,
  AVRTimer, timer0Config, timer1Config, timer2Config} from './avr8js.js';

onmessage=({data})=>{
  // Accept both the original byte array and the guided editor's message.
  const target=targetFor(data?.type??'uno'),mega=data?.type==='mega';
  const flash=data instanceof Uint8Array?data:data?.flash;
  if(!(flash instanceof Uint8Array) || flash.byteLength!==target.flash) {
    postMessage({error:'No s’ha rebut un programa vàlid per a l’Uno. Torna a simular.'});
    return;
  }
  const lines=data.lines;
  let mode=data.mode || 'run';
  // AVR8js includes 0x100 bytes of register space, the 2560 uses 0x200.
  const cpu=new CPU(new Uint16Array(flash.buffer,flash.byteOffset,target.flash/2),target.ram+(mega?256:0));
  const adc=new AVRADC(cpu,mega?megaADC:adcConfig);
  adc.base=target.base;
  let garden=[0,0];
  const setGarden=({positions,channels})=>{
    garden=positions;
    channels.forEach((value,i)=>{if(value!==null)adc.channelValues[i]=value*5/1024});
  };
  if(data.initialGarden)setGarden(data.initialGarden);
  const plot=data.irrigated?soilModel(garden[0]):null;
  let position=0,duty=0,windowStart=0,edge=0,onCycles=0,highD3=false;
  function accumulate(){
    if(highD3)onCycles+=cpu.cycles-edge;
    edge=cpu.cycles;
  }
  const uarts=mega?megaSerial(cpu):[new AVRUSART(cpu,usart0Config,16000000)];
  const uart=uarts[0];
  const tx=[],rx=[],received=[];
  let incoming;
  let lastBaud=0;
  uart.onByteTransmit=byte=>tx.push(byte);
  function feed(){
    if(rx.length && uart.writeByte(rx[0]))incoming=rx.shift();
  }
  uart.onRxComplete=()=>{received.push(incoming);feed()};
  const low=mega?null:new AVRIOPort(cpu,portDConfig), high=mega?null:new AVRIOPort(cpu,portBConfig);
  const ports=mega?megaPorts(cpu):unoPorts(cpu,low,high);
  // Nano A6/A7 have ADC channels only. They are never mapped to port C bits.
  if(data.type==='nano')ports.push({number:20},{number:21});
  const serialPorts=[{uart,rx,feed}];
  for(const extra of uarts.slice(1)){
    const queue=[];
    const send=()=>{if(queue.length&&extra.writeByte(queue[0]))queue.shift()};
    extra.onRxComplete=send;
    serialPorts.push({uart:extra,rx:queue,feed:send});
  }
  const sleep=mega&&data.free?.sleep?attachSleep(cpu):null;
  const free=data.free?attachFree(cpu,adc,ports,data.free,serialPorts,target,sleep?.clock):null;
  const {motor=null,sample:sampleMotor}=data.motor?
    attachMotor(cpu,[3,6,7].map(n=>ports[n]),data.motor):{};
  const {servo=null,sample:servoSample}=data.servo?
    attachServo(cpu,ports[Number(data.servo.slice(1))],plot?45:90):{};
  let env=null;
  function setEnvironment(value){
    env=value;
    if(env.gas!=null)adc.channelValues[0]=env.gas*5/1024;
    if(env.flame!=null)high.setPin(0,env.flame);
  }
  if(data.env)setEnvironment(data.env);
  if(mega)megaTimers(cpu);
  else for(const config of [timer0Config,timer1Config,timer2Config])new AVRTimer(cpu,config);
  if(data.analog)low.addListener(()=>{
    accumulate();
    highD3=low.pinState(3)===PinState.High;
  });
  const audio=data.buzzer?attachBuzzer(cpu,ports[3]):null;
  let hz=0,sentHz=0;
  const mic=data.mic?microphone(cpu,adc,high,data.mic):null;
  let scan=data.scan;
  const probe=()=>{
    servoSample?.();
    const sector=servo?.target==null?-1:[45,90,135].findIndex(a=>Math.abs(a-servo.angle)<=5);
    return {bearing:sector<0?0:45*(sector+1),cm:scan.distances[sector]||null,revision:scan.revision};
  };
  let rover;
  function roverProbe(){
    // The chassis may already be turning by the time the UI receives this echo.
    if(rover.course!=null){
      const {x,y,heading,left,right,cm}=rover;
      return {cm,pose:{x,y,heading,left,right}};
    }
    return {cm:rover.cart?.lost?null:rover.cm};
  }
  const sonar=data.sonar?attachSonar(cpu,high,PinState,data.rover?roverProbe:scan?probe:null):null;
  const dht=data.dht?attachDHT(cpu,high,PinState):null;
  const inputs=data.inputs||[];
  let motionUntil=0,hits=0,tilted=false,impact=false;
  function setBalance(){
    held=(held&~balanceMask)|(tilted?1:0)|(impact?2:0);
    refresh();
  }
  const irMask=inputs.reduce((mask,p)=>p.ir?mask|1<<p.bit:mask,0);
  const balanceMask=inputs.reduce((mask,p)=>p.balance?mask|1<<p.bit:mask,0);
  let held=0,valid=true,lastInput=-1e6;
  function refresh(){
    valid=true;
    for(const {bit,up,ir} of inputs){
      const mode=high.pinState(bit);
      if(ir){
        if(mode!==PinState.Input && mode!==PinState.InputPullUp)valid=false;
        high.setPin(bit,bit===0?!(held&1):!!(held&(1<<bit)));
        continue;
      }
      if(mode!==(up?PinState.InputPullUp:PinState.Input))valid=false;
      high.setPin(bit,held&(1<<bit)?!up:up && mode===PinState.InputPullUp);
    }
  }
  if(inputs.length){high.addListener(refresh);refresh()}
  if(data.rover)rover=attachRover(cpu,low,high,PinState,data.rover,black=>{
    held=black?irMask:0;
    refresh();
  });
  const trace=lines?.some(Boolean);
  if(!trace)mode='run';
  let last=-1, line=0, shown=-1, skip=false, timer, start=performance.now();
  function sample(force=false) {
    let mask=0;
    for(const {number,port,bit} of ports) {
      if(number<20&&port?.pinState(bit)===PinState.High)mask|=1<<number;
    }
    if(audio) {
      hz=audio();
      if(!data.showD3)mask&=~8;
    }
    if(data.analog && cpu.cycles-windowStart>=800000){
      accumulate();
      duty=onCycles/(cpu.cycles-windowStart);
      windowStart=cpu.cycles;
      onCycles=0;
      force=true;
    }
    if(sampleMotor?.())force=true;
    servoSample?.();
    if(plot){
      const percent=plot.sample(servo,cpu.cycles);
      if(percent!==garden[0]){
        garden[0]=percent;
        adc.channelValues[0]=gardenValues(...garden)[0]*5/1024;
      }
    }
    const baud=uart.rxEnable || uart.txEnable ? uart.baudRate : 0;
    if(force || tx.length || received.length || baud!==lastBaud || ((free||inputs.length||mic||env||servo||rover) && cpu.cycles-lastInput>=320000) || mask!==last || line!==shown || hz!==sentHz) {
      sentHz=hz;
      last=mask;
      shown=line;
      lastInput=cpu.cycles;
      lastBaud=baud;
      const freeFrame=free?.sample();
      if(sleep)freeFrame.sleep=sleep.sample();
      postMessage({freeFrame,rover,motor,servo,env,hits,mic:mic?.sample(),garden,reading:sonar?.get()??dht?.get(),position,duty,baud,tx:tx.splice(0),rx:received.splice(0),held,valid:valid&&(env?.flame==null||high.pinState(0)===PinState.Input),levels:cpu.data[portBConfig.PIN]&0x13,mask,line,cycles:sleep?sleep.clock.cycles:cpu.cycles,mode,trace,hz});
    }
  }
  function resume() {
    start=performance.now()-cpu.cycles/16000;
    tick();
  }
  function tick() {
    // Only the timer advances during light sleep. Pause freezes both clocks,
    // a single step finishes the sleep before continuing to the next line.
    if(sleep?.pending){
      sleep.advance(mode==='step');
      sample(true);
      if(!sleep.pending)start=performance.now()-cpu.cycles/16000;
      timer=setTimeout(tick,sleep.pending?25:0);
      return;
    }
    if(motionUntil && cpu.cycles>=motionUntil){motionUntil=0;held&=~2;refresh()}
    const until=mode==='step' ? cpu.cycles+160000 :
      Math.min(cpu.cycles+320000,(performance.now()-start+4)*16000);
    while(cpu.cycles<until) {
      const row=trace && lines[cpu.pc];
      if(row && !skip) {
        line=row;
        // Pause immediately before the first instruction of the source row.
        if(mode==='step') {
          skip=true;
          mode='paused';
          sample(true);
          return;
        }
      }
      skip=false;
      avrInstruction(cpu);
      cpu.tick();
      if(sleep?.pending){
        // Flush the awake frame first. A full UART line can fit in one CPU slice.
        sample(true);
        if(!sleep.start()){
          postMessage({error:'Programa el temporitzador entre 1.000 i 60.000.000 de microsegons abans del repòs.'});
          return;
        }
        sample(true);
        timer=setTimeout(tick,mode==='step'?0:25);
        return;
      }
    }
    sample();
    timer=setTimeout(tick,mode==='step'?0:Math.max(0,cpu.cycles/16000-(performance.now()-start)));
  }
  onmessage=({data})=>{
    if(data.control){free?.change(data.control);sample(true);return}
    if(data.nextCourse&&rover?.course!=null){
      rover.nextCourse=true;
      return;
    }
    if(data.moveCart&&rover?.cart){
      const cart=rover.cart;
      if(!cart.moving&&cart.leg<2&&!rover.collision){
        cart.moving=true;
        cart.leg++;
        cart.elapsed=0;
      }
      return;
    }
    if(data.removeBox&&rover?.box){rover.box=false;return}
    if(data.env){setEnvironment(data.env);sample(true);return}
    if(data.ir!==undefined){
      held=(held&~irMask)|(data.ir&irMask);
      refresh();
      sample(true);
      return;
    }
    if(data.balance!==undefined){
      if(data.balance===0)tilted=!tilted;
      else if(!impact){
        hits++;
        impact=true;
        cpu.addClockEvent(()=>{impact=false;setBalance()},120*16000);
      }
      setBalance();
      sample(true);
      return;
    }
    if(data.noise!==undefined){mic?.select(data.noise);sample(true);return}
    if(data.drySoil&&plot){plot.dry();sample(true);return}
    if(data.garden){
      // A rain slider change must not restore the initial moisture on A0.
      if(plot){
        data.garden.positions[0]=garden[0];
        data.garden.channels[0]=null;
      }
      setGarden(data.garden);
      return;
    }
    if(data.scan){scan=data.scan;return}
    if(data.distance!==undefined){sonar?.set(data.distance);return}
    if(data.climate){dht?.set(data.climate);return}
    if(data.volts!==undefined){
      position=data.position;
      adc.channelValues[0]=data.volts;
      return;
    }
    if(data.rx){
      if(uart.rxEnable && rx.length+data.rx.length<=4096){
        rx.push(...data.rx);
        feed();
      }else postMessage({serialError:'Entrada no disponible o plena. Torna-ho a provar.'});
      return;
    }
    if(typeof data==='object'){
      if(data.motion)motionUntil=cpu.cycles+48000000;
      held=(data.held??held)|(motionUntil?2:0)|(held&(balanceMask|irMask));
      refresh();
      sample(true);
      return;
    }
    clearTimeout(timer);
    mode=data;
    sample(true);
    if(mode!=='paused')resume();
  };
  tick();
};
