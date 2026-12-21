import {PinState} from './avr8js.js';

const us=n=>Math.round(16*n);

// Shared optical space. A receiver sees demodulated bursts, not a DC level.
// Delay the first edge until several cycles of the carrier have arrived.
export function infrared(cpu,ports){
  const emitters=new Set(),receivers=[];
  function level(){
    for(const rx of receivers)rx.refresh();
  }
  function transmitter({signal}){
    const {port,bit}=ports[signal];
    let high=false,until=0,bursts=0;
    const edges=[];
    function expire(){
      if(cpu.cycles<until){
        cpu.addClockEvent(expire,until-cpu.cycles);
        return;
      }
      emitters.delete(signal);
      level();
    }
    port.addListener(()=>{
      const now=port.pinState(bit)===PinState.High;
      if(now===high)return;
      high=now;
      if(!now)return;
      // Average three periods so timer interrupts during software PWM do not
      // split one mark into several bursts.
      edges.push(cpu.cycles);
      if(edges.length<4)return;
      const span=cpu.cycles-edges.shift();
      if(span<us(66)||span>us(93))return;
      until=cpu.cycles+us(85);
      if(!emitters.has(signal)){
        bursts++;
        emitters.add(signal);
        level();
        cpu.addClockEvent(expire,us(85));
      }
    });
    return {read:()=>({bursts,active:cpu.cycles<until+us(90000)&&bursts>0,high})};
  }
  function receiver({digital}){
    const {port,bit}=ports[digital];
    let remote=false,busy=false,low=false,bursts=0,last=-Infinity;
    function refresh(){
      const next=remote||emitters.size>0;
      if(next&&!low){bursts++;last=cpu.cycles}
      low=next;
      port.setPin(bit,!low);
    }
    receivers.push({refresh});
    refresh();
    return {
      change(value){
        const held=value?.held===true;
        const command=held?value.command:value;
        if(busy||!Number.isInteger(command)||command<0||command>255)return;
        busy=true;
        let time=0;
        function pulse(mark,length){
          cpu.addClockEvent(()=>{remote=mark;refresh()},us(time)+1);
          time+=length;
        }
        // Standard NEC: address, complement, command, complement, LSB first.
        pulse(true,9000);pulse(false,4500);
        for(const byte of [0,255,command,command^255]){
          for(let i=0;i<8;i++){
            pulse(true,560);
            pulse(false,byte&(1<<i)?1690:560);
          }
        }
        pulse(true,560);pulse(false,0);
        // A held NEC key sends short repeats, not a second full command.
        if(held)for(const start of [110000,220000]){
          time=start;
          pulse(true,9000);pulse(false,2250);pulse(true,560);pulse(false,0);
        }
        cpu.addClockEvent(()=>{busy=false},us(held?330000:110000));
      },
      read:()=>({active:low||cpu.cycles-last<us(90000),bursts,busy})
    };
  }
  return d=>d.type==='ky005'?transmitter(d.pins):receiver(d.pins);
}

// Virtual HC-05 in transparent data mode, UART 9600 8N1. TX and RX refer
// to the module. SoftwareSerial runs inside the student's compiled firmware.
export function bluetooth(cpu,ports,device,serial){
  const tx=ports[device.pins.TX],rx=ports[device.pins.RX];
  const period=16000000/9600;
  let received='',error='',sending=false;
  const queue=[];
  const append=byte=>{received=(received+String.fromCharCode(byte)).slice(-768)};
  const baudHint='Configura Serial'+(device.uart||'')+' a 9600 bauds.';
  const baudOK=()=>Math.abs(serial.uart.baudRate-9600)<200;
  if(device.hardware){
    const previous=serial.uart.onByteTransmit;
    serial.uart.onByteTransmit=byte=>{
      previous?.(byte);
      if(baudOK())append(byte);
      else error=baudHint;
    };
  }else{
    tx.port.setPin(tx.bit,true);
    let wasHigh=false,reading=false;
    const high=()=>rx.port.pinState(rx.bit)===PinState.High;
    rx.port.addListener(()=>{
      const next=high(),falling=wasHigh&&!next;
      wasHigh=next;
      if(!falling||reading)return;
      reading=true;
      let value=0;
      for(let i=0;i<8;i++)
        cpu.addClockEvent(()=>{if(high())value|=1<<i},Math.round((1.5+i)*period));
      cpu.addClockEvent(()=>{
        reading=false;
        if(high())append(value);
        else error='Revisa el cable RX i els 9600 bauds.';
      },Math.round(9.5*period));
    });
  }
  function sendNext(){
    if(!queue.length){sending=false;return}
    sending=true;
    const byte=queue.shift();
    tx.port.setPin(tx.bit,false);
    for(let i=0;i<8;i++){
      cpu.addClockEvent(()=>tx.port.setPin(tx.bit,!!(byte&(1<<i))),Math.round((i+1)*period));
    }
    cpu.addClockEvent(()=>tx.port.setPin(tx.bit,true),Math.round(9*period));
    cpu.addClockEvent(sendNext,Math.round(10*period));
  }
  return {
    change(text){
      if(text===null){received='';error='';return}
      if(typeof text!=='string'||!text)return;
      const bytes=new TextEncoder().encode(text);
      if(device.hardware){
        if(!baudOK()||!serial.uart.rxEnable){error=baudHint;return}
        if(serial.rx.length+bytes.length>4096){error='Espera que es buidi la cua.';return}
        serial.rx.push(...bytes);
        serial.feed();
      }else{
        if(queue.length+bytes.length>512){error='Espera que es buidi la cua.';return}
        queue.push(...bytes);
        if(!sending)sendNext();
      }
      error='';
    },
    read:()=>({received,error,sending})
  };
}
