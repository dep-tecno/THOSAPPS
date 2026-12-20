import {AVRSPI,spiConfig} from './spi.js';
import {converter} from './converters.js?v=avr-62';
import {PinState} from './avr8js.js';

const gates={
  AND:(a,b)=>a&&b,OR:(a,b)=>a||b,NOT:a=>!a,
  NAND:(a,b)=>!(a&&b),NOR:(a,b)=>!(a||b),XOR:(a,b)=>a!==b
};
const digits=[63,6,91,79,102,109,125,7,127,111];

// SN74HC74, TI SCLS094F table 8-1. Both halves sample the old nets
// before attachLogic publishes either output, including /Q fed back to D.
function bistable(n,get,out,cpu){
  const q=n+'Q',inv='/'+q;
  let previous,bit,lastEdge,halfMs,edges=0,rises=0,invalid=false;
  function sample(){
    const clk=get(n+'CLK'),clear=get('/'+n+'CLR'),preset=get('/'+n+'PRE');
    const rising=clk===true&&previous===false;
    if(clk!==previous){
      if(lastEdge!=null)halfMs=(cpu.cycles-lastEdge)/16000;
      lastEdge=cpu.cycles;
      previous=clk;
      edges++;
    }
    invalid=clear===false&&preset===false;
    if(invalid)bit=undefined;
    else if(clear===false)bit=false;
    else if(preset===false)bit=true;
    else if(rising&&clear&&preset){bit=get(n+'D');rises++}
    out[q]=invalid||bit;
    out[inv]=invalid?true:bit==null?undefined:!bit;
  }
  return {sample,read:()=>({d:get(n+'D'),clk:previous,clear:get('/'+n+'CLR'),
    preset:get('/'+n+'PRE'),invalid,rises,edges,halfMs})};
}

// One synchronous update per electrical event, including edges between UI frames.
// Each pass samples the previous outputs before publishing the new ones, so
// registers sharing a clock shift the old serial bit into the next stage.
export function attachLogic(cpu,adc,ports,devices,target){
  const chips=devices.filter(d=>d.logic);
  const levels=new Map(),outputs=new Set(),gpio=new Map(),watch=new Set();
  const parts=new Map(),stages=[];
  const spi=new AVRSPI(cpu,target.base===54?{...spiConfig,spiInterrupt:48}:spiConfig,16000000);
  if(!chips.length&&!devices.some(d=>d.logicPot||d.logicAnalog||d.logicButton))return parts;
  const analog=new Map();
  let bus=null;
  for(const d of devices)if(d.logicPot||d.logicAnalog){
    const change=v=>{
      // A 10 kΩ load matches the existing LDR model at every position.
      const light=d.resistance?d.resistance/(d.resistance+10000*10**(1-v/50)):0;
      const volts=d.resistance?5*(d.reverse?1-light:light):(d.high??5)*(d.reverse?100-v:v)/100;
      analog.set(d.logicAnalog??d.logicPot,volts);
      if(d.pins.analog!=null)adc.channelValues[d.pins.analog-adc.base]=volts;
    };
    change(0);
    parts.set(d,{change:v=>{change(v);update()}});
  }
  for(const d of chips){
    const {nets,outputs:keys,levels:fixed}=d.logic;
    for(const key of keys)if(key!=='VOUT')outputs.add(nets[key]);
    for(const [net,value] of Object.entries(d.logic.analog))analog.set(net,value);
    for(const [net,level] of Object.entries(fixed))levels.set(net,level);
    for(const [key,n] of Object.entries(d.pins))if(key!=='VOUT')gpio.set(nets[key],ports[n]);
  }
  for(const [net,p] of gpio)if(!outputs.has(net))watch.add(p.port);
  let running=false,unstable=false;
  function update(){
    if(running)return;
    running=true;
    for(const [net,{port,bit,number}] of gpio)if(!outputs.has(net)){
      if(bus&&number in bus){levels.set(net,bus[number]);continue}
      const mode=port.pinState(bit);
      levels.set(net,mode===PinState.High||mode===PinState.InputPullUp);
    }
    let changed=true;
    for(let i=0;changed&&i<outputs.size*2+4;i++){
      for(const stage of stages)stage.sample();
      changed=false;
      for(const {out,nets} of stages)for(const key in out){
        const net=nets[key];
        if(levels.get(net)===out[key])continue;
        levels.set(net,out[key]);changed=true;
      }
    }
    unstable=changed;
    for(const [net,{port,bit}] of gpio)if(outputs.has(net)){
      const level=levels.get(net);
      port.setPin(bit,!unstable&&(level??(port.pinState(bit)===PinState.InputPullUp)));
    }
    running=false;
  }
  for(const d of chips){
    const {nets,gate,gates:units,timing,outputs:keys}=d.logic;
    const get=key=>levels.get(nets[key]);
    const out={};
    const pair=d.type==='74hc74'?[1,2].map(n=>bistable(n,get,out,cpu)):null;
    const chip=d.type.startsWith('mcp')?converter(d,get,out,analog,adc):null;
    let clk=false,latch=false,shift=0,stored=0,count=0,enabled=false,pulse=false;
    let captured,readable,pulses=0;
    const comparison=d.type==='lm393'?[1,2].map(n=>({n})):null;
    let visited,inputs;
    const channels=d.type==='74hc151'?Array.from({length:8},(_,i)=>'D'+i):null;
    const byte=keys=>[...keys].reduce((n,k,i)=>n|(Number(!!get(k))<<i),0);
    function tick(){
      pulse=!pulse;
      cpu.addClockEvent(tick,Math.round(16e6*(pulse?timing.high:timing.low)));
      update();
    }
    function sample(){
      if(pair){for(const half of pair)half.sample()}
      else if(chip)chip.sample();
      else if(comparison){
        for(const half of comparison){
          const key=half.n+'OUT';
          half.plus=analog.get(nets[half.n+'IN+']);
          half.minus=analog.get(nets[half.n+'IN-']);
          half.range=Math.min(half.plus,half.minus)<=3;
          // Above threshold the transistor releases the output. Only an
          // external pull-up supplies a HIGH level. Equality maps to LOW.
          out[key]=!half.range?undefined:half.plus>half.minus?d.logic.pulls[key]:false;
        }
      }else if(d.type==='74hc151'){
        enabled=!get('/G');
        stored=byte('ABC');
        // Fast scans finish between two UI frames. Track channels selected
        // since the last change of the eight input levels.
        const current=byte(channels);
        if(current!==inputs){inputs=current;visited=0}
        if(enabled)visited|=1<<stored;
        out.Y=enabled&&get('D'+stored);
        out.W=out.Y==null?undefined:!out.Y;
      }else if(d.type==='74hc148'){
        const priority=get('/EI')?-1:[7,6,5,4,3,2,1,0].find(i=>!get('I'+i))??-1;
        for(let i=0;i<3;i++)out['/A'+i]=priority<0||!(priority&(1<<i));
        out['/GS']=priority<0;
        out['/EO']=!!get('/EI')||priority>=0;
        stored=priority;
      }else if(gate){
        for(const {out:key,ins} of units){
          const args=ins.map(get);
          out[key]=args.includes(undefined)?undefined:gates[gate](...args);
        }
      }else if(d.type==='74hc595'){
        const clock=get('SRCLK'),store=get('RCLK');
        if(store&&!latch)stored=shift;
        if(!get('/SRCLR'))shift=0;
        else if(clock&&!clk)shift=((shift<<1)|Number(!!get('SER')))&255;
        clk=clock;latch=store;
        for(let i=0;i<8;i++)out[keys[i]]=get('/OE')?undefined:!!(stored&(1<<i));
        out['QH′']=!!(shift&128);
      }else if(d.type==='74hc165'){
        const clock=get('CLK')||get('INH');
        const serial=get('/PL');
        if(!serial){
          shift=byte('ABCDEFGH');
          pulses=0;
        }else{
          // Keep the last capture across frames, even if a new transfer
          // has already started. Seven rising edges bring A to QH.
          if(!latch)captured=shift;
          if(clock&&!clk){
            shift=((shift<<1)|Number(!!get('SER')))&255;
            if(++pulses===7)readable=captured;
          }
        }
        latch=serial;
        clk=clock;
        out.QH=!!(shift&128);out['/QH']=!out.QH;
      }else if(d.type==='cd4017'){
        const clock=get('CLK')&&!get('INH');
        if(get('RESET'))count=0;
        else if(clock&&!clk)count=(count+1)%10;
        clk=clock;
        for(let i=0;i<10;i++)out['Q'+i]=i===count;
        out.CO=count<5;
      }else if(d.type==='cd4511'){
        if(!get('LE'))stored=byte('ABCD');
        const bits=!get('/LT')?127:!get('/BI')?0:digits[stored]||0;
        for(let i=0;i<7;i++)out[keys[i]]=!!(bits&(1<<i));
      }else if(d.type==='ne555'){
        if(!!get('RST')!==enabled){
          enabled=!enabled;
          if(enabled)tick();
          else{cpu.clearClockEvent(tick);pulse=false}
        }
        out.OUT=pulse;
      }
    }
    stages.push({nets,out,sample});
    parts.set(d,{read:()=>({out,unstable,count,stored,shift,enabled,visited,comparison,
      memory:pair?.map(half=>half.read()),
      parallel:d.type==='74hc165'?{captured,readable}:undefined,conversion:chip?.read(),
      rows:units.map(({ins,out:key})=>[...ins.map(get),out[key]])})});
  }
  for(const d of devices)if(d.logicButton){
    const {net,up}=d.logicButton;
    let active=false;
    levels.set(net,up);
    parts.set(d,{
      change(pressed){active=pressed;levels.set(net,pressed?!up:up);update()},
      read:()=>({active,level:levels.get(net)})
    });
  }
  // AVR8js supplies the transfer timing. Route the 8 clock edges only to
  // chips electrically connected to the selected board’s SPI pins.
  const miso=[...gpio].find(([net,p])=>p.number===target.miso&&outputs.has(net))?.[0];
  spi.onTransfer=value=>{
    if(!spi.isMaster||spi.spiMode!==0)return 0;
    let received=0;
    for(let i=0;i<8;i++){
      const index=spi.dataOrder==='msbFirst'?7-i:i;
      bus={[target.mosi]:!!(value&(1<<index)),[target.sck]:false};update();
      if(levels.get(miso))received|=1<<index;
      bus[target.sck]=true;update();
      bus[target.sck]=false;update();
    }
    bus=null;
    return received;
  };
  for(const port of watch)port.addListener(update);
  update();
  return parts;
}
