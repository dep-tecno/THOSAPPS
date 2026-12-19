import {soilModel} from './valve.js?v=uno-20261216-35';
import {gardenValues} from './garden.js?v=uno-20261216-35';
import {microphone} from './mic-signal.js?v=uno-20261216-35';
import {attachSonar} from './distance.js?v=uno-20261216-35';
import {attachRover} from './rover-model.js?v=uno-20261216-42';
import {attachDHT} from './dht.js?v=uno-20261216-35';
import {AVRADC,adcConfig} from './adc.js';
import {AVRUSART,usart0Config} from './usart.js';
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
  const adc=new AVRADC(cpu,adcConfig);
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
  const uart=new AVRUSART(cpu,usart0Config,16000000);
  const tx=[],rx=[],received=[];
  let incoming;
  let lastBaud=0;
  uart.onByteTransmit=byte=>tx.push(byte);
  function feed(){
    if(rx.length && uart.writeByte(rx[0]))incoming=rx.shift();
  }
  uart.onRxComplete=()=>{received.push(incoming);feed()};
  const low=new AVRIOPort(cpu,portDConfig), high=new AVRIOPort(cpu,portBConfig);
  // Integrate the signed bridge output on every port change, including PWM edges.
  // Measuring only at UI refresh time aliases the waveform on D3.
  let motor=null,sampleMotor;
  if(data.motor){
    // Twenty complete phase-correct Timer2 periods keep a steady PWM percentage.
    const period=20*510*64;
    let lastEdge=0,end=period,total=0,direction=0,updated=false;
    motor={drive:0,turn:0,ready:false};
    const integrate=()=>{
      while(cpu.cycles>=end){
        total+=direction*(end-lastEdge);
        motor.drive=total/period;
        // One turn per simulated second at full drive for visibility, not calibrated rpm.
        motor.turn=(motor.turn+360*total/16000000)%360;
        total=0;
        lastEdge=end;
        end+=period;
        updated=true;
      }
      total+=direction*(cpu.cycles-lastEdge);
      lastEdge=cpu.cycles;
    };
    low.addListener(()=>{
      integrate();
      const [enable,a,b]=[3,6,7].map(bit=>low.pinState(bit));
      motor.ready=[enable,a,b].every(v=>v===PinState.Low||v===PinState.High);
      direction=motor.ready&&enable===PinState.High?data.motor*(Number(a===PinState.High)-Number(b===PinState.High)):0;
    });
    sampleMotor=()=>{
      integrate();
      if(!updated)return false;
      updated=false;
      return true;
    };
  }
  // D9 is PB1, D10 is PB2 when D9 is needed by ECHO. Decode complete high pulses and validate their repetition period.
  // Servo.write on Uno maps 0..180 degrees to 544..2400 microseconds.
  let servo=null,servoSample;
  if(data.servo){
    const bit=data.servo==='D10'?2:1,signal=1<<bit;
    let rise=null,period=0,lastPulse=-Infinity,lastSample=0;
    servo={target:null,angle:plot?45:90};
    high.addListener((value,old)=>{
      if(!((value^old)&signal))return;
      if(value&signal){
        period=rise===null?0:(cpu.cycles-rise)/16000;
        rise=cpu.cycles;
      }else if(rise!==null && high.pinState(bit)===PinState.Low){
        const width=(cpu.cycles-rise)/16;
        if(period>=17&&period<=23&&width>=520&&width<=2420){
          lastPulse=cpu.cycles;
          servo.target=Math.max(0,Math.min(180,Math.round((width-544)*180/1856)));
        }
      }
    });
    servoSample=()=>{
      if(cpu.cycles-lastPulse>800000)servo.target=null;
      if(servo.target!==null){
        const maxStep=(cpu.cycles-lastSample)/32000;
        servo.angle+=Math.max(-maxStep,Math.min(maxStep,servo.target-servo.angle));
      }
      lastSample=cpu.cycles;
    };
  }
  let env=null;
  function setEnvironment(value){
    env=value;
    if(env.gas!=null)adc.channelValues[0]=env.gas*5/1024;
    if(env.flame!=null)high.setPin(0,env.flame);
  }
  if(data.env)setEnvironment(data.env);
  for(const config of [timer0Config,timer1Config,timer2Config])new AVRTimer(cpu,config);
  if(data.analog)low.addListener(()=>{
    accumulate();
    highD3=low.pinState(3)===PinState.High;
  });
  // A 4 ms UI sample cannot resolve audio. Measure rising edges at CPU speed.
  const audio=data.buzzer;
  let previous=-1, period=0, hz=0, sentHz=0;
  if(audio)low.addListener((value,old)=>{
    if(!(value&8) || (old&8) || low.pinState(3)!==PinState.High)return;
    const interval=cpu.cycles-previous;
    if(previous>=0 && interval>=3200 && interval<=400000 && Math.abs(interval-period)<interval*.025) {
      const measured=Math.round(16000000/interval);
      if(Math.abs(measured-hz)>hz*.015)hz=measured;
    }
    period=Math.min(interval,400000);
    previous=cpu.cycles;
  });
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
    for(let i=0;i<14;i++) {
      if((i<8?low:high).pinState(i%8)===PinState.High)mask|=1<<i;
    }
    if(audio) {
      if(cpu.cycles-previous>Math.max(160000,period*1.6))hz=0;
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
    if(force || tx.length || received.length || baud!==lastBaud || ((inputs.length||mic||env||servo||rover) && cpu.cycles-lastInput>=320000) || mask!==last || line!==shown || hz!==sentHz) {
      sentHz=hz;
      last=mask;
      shown=line;
      lastInput=cpu.cycles;
      lastBaud=baud;
      postMessage({rover,motor,servo,env,hits,mic:mic?.sample(),garden,reading:sonar?.get()??dht?.get(),position,duty,baud,tx:tx.splice(0),rx:received.splice(0),held,valid:valid&&(env?.flame==null||high.pinState(0)===PinState.Input),levels:cpu.data[portBConfig.PIN]&0x13,mask,line,cycles:cpu.cycles,mode,trace,hz});
    }
  }
  function resume() {
    start=performance.now()-cpu.cycles/16000;
    tick();
  }
  function tick() {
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
    }
    sample();
    timer=setTimeout(tick,mode==='step'?0:Math.max(0,cpu.cycles/16000-(performance.now()-start)));
  }
  onmessage=({data})=>{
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
