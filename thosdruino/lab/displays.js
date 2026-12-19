import {motionSensor} from './motion-i2c.js?v=uno-20261216-51';
import {AVRTWI,twiConfig} from './twi.js';

// HD44780 in write mode. Latch RS and the data bus on E's falling edge.
// The controller powers up in 8-bit mode, even with D0–D3 left open.
export function attachLCD(cpu,ports,PinState,{pins}){
  const ram=new Uint8Array(128).fill(32),glyphs=new Uint8Array(64);
  let four=false,half=null,enable=false,custom=false,address=0,shift=0;
  let mode=0,step=1,autoscroll=false,revision=0;
  function advance(by){
    address=(address+by)&(custom?63:127);
    if(!custom){
      if(address===40)address=64;
      else if(address===104)address=0;
      else if(address===63)address=39;
      else if(address===127)address=103;
    }
  }
  function latch(data,v){
    revision++;
    if(data){
      if(custom)glyphs[address]=v&31;
      else{
        ram[address]=v;
        if(autoscroll)shift+=step;
      }
      advance(step);
    }else if(v&128){custom=false;address=v&127}
    else if(v&64){custom=true;address=v&63}
    else if(v&32)four=!(v&16);
    else if(v&16){
      const dir=v&4?1:-1;
      if(v&8)shift-=dir;
      else advance(dir);
    }else if(v&8)mode=v&7;
    else if(v&4){step=v&2?1:-1;autoscroll=!!(v&1)}
    else if(v){
      if(v===1){ram.fill(32);step=1}
      address=shift=0;
      custom=false;
    }
  }
  const high=key=>{
    const pin=ports[pins[key]];
    return pin&&pin.port.pinState(pin.bit)===PinState.High;
  };
  ports[pins.E].port.addListener(()=>{
    const next=high('E'),falling=enable&&!next;
    enable=next;
    if(!falling||high('RW'))return;
    let v=0;
    for(let i=four?4:0;i<8;i++)if(high('D'+i))v|=1<<i;
    if(four){
      if(half===null){half=v;return}
      v=half|(v>>4);
      half=null;
    }
    latch(high('RS'),v);
  });
  return {read(){
    const cells=new Uint8Array(32);
    let cursor=-1;
    for(let i=0;i<32;i++){
      const index=(i<16?0:64)+((i%16+shift)%40+40)%40;
      cells[i]=mode&4?ram[index]:32;
      if(!custom&&index===address&&(mode&4))cursor=i;
    }
    const blink=!!((mode&1)&&Math.floor(cpu.cycles/6400000)%2);
    return {revision,cells,glyphs,cursor:blink||mode&2?cursor:-1,blink,on:!!(mode&4)};
  }};
}

// SSD1306, 128 columns and eight pages of eight vertical pixels each.
// Commands and their arguments may be split over several Wire transmissions.
function oledController(){
  const ram=new Uint8Array(1024);
  const argCount={0x20:1,0x21:2,0x22:2,0x26:6,0x27:6,0x29:5,0x2a:5,0x81:1,
    0x8d:1,0xa3:2,0xa8:1,0xd3:1,0xd5:1,0xd9:1,0xda:1,0xdb:1};
  let x=0,y=0,left=0,right=127,top=0,bottom=7,mode=2;
  let on=false,invert=false,full=false,flipX=true,flipY=true,start=0,offset=0;
  let op=null,args=[],revision=0,contrast=207,control=null;
  function command(v){
    if(op===null){
      op=v;
      args=[];
    }else args.push(v);
    if(args.length<(argCount[op]||0))return;
    const c=op;
    op=null;
    if(c<16)x=(x&112)|c;
    else if(c<32)x=(x&15)|((c&7)<<4);
    else if(c===0x20)mode=args[0]&3;
    else if(c===0x21){x=left=args[0]&127;right=args[1]&127}
    else if(c===0x22){y=top=args[0]&7;bottom=args[1]&7}
    else if((c&0xf8)===0xb0)y=c&7;
    else if((c&0xc0)===0x40)start=c&63;
    else if(c===0xd3)offset=args[0]&63;
    else if(c===0xae||c===0xaf)on=c===0xaf;
    else if(c===0xa6||c===0xa7)invert=c===0xa7;
    else if(c===0xa4||c===0xa5)full=c===0xa5;
    else if(c===0xa0||c===0xa1)flipX=c===0xa0;
    else if(c===0xc0||c===0xc8)flipY=c===0xc0;
    else if(c===0x81)contrast=args[0];
    revision++;
  }
  function data(v){
    const i=y*128+x;
    if(ram[i]!==v){ram[i]=v;revision++}
    if(mode===0){
      if(++x>right){x=left;if(++y>bottom)y=top}
    }else if(mode===1){
      if(++y>bottom){y=top;if(++x>right)x=left}
    }else x=(x+1)&127;
  }
  return {
    begin(){control=null},
    write(v){
      if(control===null){control=v;return}
      if(control&64)data(v);
      else command(v);
      if(control&128)control=null;
    },
    read(){return {revision,ram,on,full,invert,flipX,flipY,start,offset,contrast}}
  };
}

// A missing or miswired screen must NACK rather than hanging Wire.endTransmission().
export function attachI2C(cpu,devices,mega=false){
  const twi=new AVRTWI(cpu,mega?{...twiConfig,twiInterrupt:78}:twiConfig,16000000);
  const bus=new Map(devices.filter(d=>d.address!=null).map(d=>
    [d.address,d.type==='mpu6050'?motionSensor():oledController()]));
  let target=null,attempt=null;
  const transfer=fn=>cpu.addClockEvent(fn,Math.round(9*16000000/twi.sclFrequency));
  twi.eventHandler={
    start(){target=null;twi.completeStart()},
    stop(){target=null;twi.completeStop()},
    connectToSlave(address,write){
      target=bus.get(address);
      if(!write&&!target?.readByte)target=null;
      if(!target||address===0x3c)attempt=address;
      target?.begin(write);
      transfer(()=>twi.completeConnect(!!target));
    },
    writeByte(value){
      target?.write(value);
      transfer(()=>twi.completeWrite(!!target));
    },
    readByte(){transfer(()=>twi.completeRead(target?.readByte?.()??255))}
  };
  return address=>{
    const device=bus.get(address);
    return {read:()=>({...device.read(),attempt}),change:device.change};
  };
}
