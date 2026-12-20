import {attachSonar} from './distance.js?v=uno-20261216-45';
import {mqttNetwork} from './mqtt-model.js?v=avr-78';
import {gpioADC} from './gpio-adc.js?v=avr-76';
import {AVRADC} from './adc.js';
// Independent AVR programs advance together on a single virtual clock.
import {CPU,avrInstruction,PinState} from './avr8js.js';
import {megaPorts,megaTimers,megaSerial,megaADC} from './mega.js?v=avr-53';
import {localNetwork,classroomNetwork} from './wifi-model.js?v=avr-75';
import {attachI2C} from './displays.js?v=avr-53';
import {attachDHT} from './dht.js?v=uno-20261216-15';
import {targetFor} from './targets.js?v=avr-53';

function input(uart){
  const queue=[];
  function feed(){if(queue.length&&uart.writeByte(queue[0]))queue.shift()}
  uart.onRxComplete=feed;
  return bytes=>{
    if(!uart.rxEnable||queue.length+bytes.length>4096)return false;
    queue.push(...bytes);
    feed();
    return true;
  };
}
function board({flash,lines}){
  const target=targetFor('mega');
  if(flash?.byteLength!==target.flash)throw Error('Falta el programa d’una de les plaques.');
  const cpu=new CPU(new Uint16Array(flash.buffer,flash.byteOffset,target.flash/2),target.ram+256);
  const pins=megaPorts(cpu),[usb,,,radio]=megaSerial(cpu);
  megaTimers(cpu);
  return {cpu,usb,radio,pins,lines,trace:!!lines?.some(Boolean),row:0,skip:false,
    config:[],receive:input(radio),send:input(usb)};
}

onmessage=({data})=>{
  const a=board(data.a),b=board(data.b),tx=[],events=[];
  const c=data.c?board(data.c):null;
  const units={A:a,B:b,C:c};
  const {port,bit}=b.pins[18];
  const led=()=>port.pinState(bit)===PinState.High;
  const pir=data.inbox?b.pins[19]:null;
  let motionUntil=0,loseReply=false;
  pir?.port.setPin(pir.bit,false);
  let mode=data.mode,focus=units[data.side]||a,online=true,start=performance.now(),timer;
  const cycles=()=>Math.min(a.cpu.cycles,b.cpu.cycles,c?c.cpu.cycles:Infinity);
  const event=(kind,value,ok=true)=>events.push({kind,value,ok,at:cycles()/16000});
  function setup(unit,other,id){
    unit.radio.onByteTransmit=byte=>{
      if(unit.config.length<9){
        unit.config.push(byte);
        if(unit.config.length===9){
          const c=unit.config;
          unit.valid=c[8]===1&&c[6]===1&&c[7]===1&&[2,0,0,0,0,id].every((v,i)=>c[i]===v);
        }
        return;
      }
      // A deliberately lost confirmation never enters B's receive buffer.
      const lost=unit===a&&loseReply;
      if(lost)loseReply=false;
      const sent=!!(unit.valid&&other.valid&&online&&!lost&&other.receive([byte]));
      event(unit===a?'A':'B',String.fromCharCode(byte),sent);
    };
  }
  let distance=80;
  if(data.vehicle){
    const t=b.pins[4],e=b.pins[19];
    attachSonar(b.cpu,t.port,PinState,()=>{
      event('probe',distance);
      return {cm:distance};
    },t.bit,e.port,e.bit);
  }
  let wifi,oled,soil,mqtt;
  if(data.mqtt){
    mqtt=mqttNetwork(a,b,event,PinState);
  }else if(c){
    oled=attachI2C(a.cpu,[data.display],true)(data.display.address);
    wifi=classroomNetwork(a,[b,c].map(unit=>{
      const pin=unit.pins[4];
      return {unit,sensor:attachDHT(unit.cpu,pin.port,PinState,pin.bit)};
    }),event);
  }else if(data.grow){
    soil=gpioADC(b.cpu,new AVRADC(b.cpu,megaADC),2200);
    wifi=localNetwork(a,b,{get:()=>({...soil.read(),led:led()})},event);
  }else if(data.wifi){
    const pin=b.pins[4];
    wifi=localNetwork(a,b,attachDHT(b.cpu,pin.port,PinState,pin.bit),event);
  }else{
    setup(a,b,2);
    setup(b,a,1);
  }
  a.usb.onByteTransmit=value=>{tx.push(value);event('print',String.fromCharCode(value))};
  if(!wifi&&!mqtt)port.addListener((value,old)=>{if((value^old)&(1<<bit))event('led',led())});
  function sample(){
    const pin=port.pinState(bit);
    const inbox=pir?{motion:!!motionUntil,loseReply,input:pir.port.pinState(pir.bit)===PinState.Input}:null;
    const freeFrame={distance,mqtt:mqtt?.sample(),inbox,soil:soil?.read(),wifi:wifi?.sample(),oled:oled?.read(),events:events.splice(0),led:led(),output:pin===PinState.High||pin===PinState.Low,
      a:a.valid,b:b.valid,online,side:focus===c?'C':focus===b?'B':'A'};
    postMessage({freeFrame,cycles:cycles(),mode,line:focus.row,trace:focus.trace,tx:tx.splice(0),rx:[],
      baud:a.usb.txEnable?a.usb.baudRate:0,mask:0});
  }
  function tick(){
    if(motionUntil&&cycles()>=motionUntil){
      motionUntil=0;
      pir.port.setPin(pir.bit,false);
      event('motion',false);
    }
    const until=mode==='step'?cycles()+160000:Math.min(cycles()+240000,(performance.now()-start+4)*16000);
    while(cycles()<until){
      let unit=a.cpu.cycles<=b.cpu.cycles?a:b;
      if(c&&c.cpu.cycles<unit.cpu.cycles)unit=c;
      const cpu=unit.cpu;
      const line=unit.lines?.[cpu.pc];
      if(line&&!unit.skip){
        unit.row=line;
        if(mode==='step'&&unit===focus){
          unit.skip=true;
          mode='paused';
          sample();
          return;
        }
      }
      unit.skip=false;
      avrInstruction(cpu);
      cpu.tick();
    }
    sample();
    timer=setTimeout(tick,mode==='step'?0:Math.max(0,cycles()/16000-(performance.now()-start)));
  }
  onmessage=({data})=>{
    if(data.rx){
      if(!a.send(data.rx))return postMessage({serialError:'El monitor d’A encara no està disponible.'});
      for(const byte of data.rx)event('input',String.fromCharCode(byte));
    }else if(data.motion&&pir&&!motionUntil){
      motionUntil=cycles()+48000000;
      pir.port.setPin(pir.bit,true);
      event('motion',true);
    }else if(data.loseReply&&pir)loseReply=true;
    else if(data.soil!=null)soil?.change(data.soil);
    else if(data.vehicle){
      distance=data.vehicle.cm;
      event('obstacle',distance);
    }
    else if(data.mqtt)mqtt?.change(data.mqtt);
    else if(data.wifi)wifi?.change(data.wifi);
    else if(data.side)focus=units[data.side]||a;
    else if(typeof data.online==='boolean'){
      online=data.online;
      event('link',online);
    }else{
      clearTimeout(timer);
      mode=data;
      if(mode!=='paused'){
        start=performance.now()-cycles()/16000;
        tick();
        return;
      }
    }
    sample();
  };
  tick();
};
