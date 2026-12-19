// ATmega2560. Interrupt addresses in AVR8js are word addresses (vector × 2).
// Pin order from ArduinoCore-avr 1.8.8 variants/mega/pins_arduino.h.
import {AVRIOPort,AVRTimer,timer0Config,timer1Config,timer2Config} from './avr8js.js';
import {AVRUSART,usart0Config} from './usart.js';
import {adcConfig} from './adc.js';

const registers={A:0x20,B:0x23,C:0x26,D:0x29,E:0x2c,F:0x2f,G:0x32,H:0x100,J:0x103,K:0x106,L:0x109};
const padNames=[
  'E0 E1 E4 E5 G5 E3 H3 H4 H5 H6 B4 B5 B6 B7',
  'J1 J0 H1 H0 D3 D2 D1 D0',
  'A0 A1 A2 A3 A4 A5 A6 A7 C7 C6 C5 C4 C3 C2 C1 C0',
  'D7 G2 G1 G0 L7 L6 L5 L4 L3 L2 L1 L0 B3 B2 B1 B0',
  'F0 F1 F2 F3 F4 F5 F6 F7 K0 K1 K2 K3 K4 K5 K6 K7'
].join(' ').split(' ');

export const megaADC={...adcConfig,numChannels:16,muxInputMask:63,adcInterrupt:58,
  muxChannels:Object.fromEntries(Array.from({length:16},(_,channel)=>[
    channel<8?channel:channel+24,{...adcConfig.muxChannels[0],channel}
  ])),adcReferences:[1,0,2,3]};
export function megaSerial(cpu){
  return [0xc0,0xc8,0xd0,0x130].map((base,i)=>{
    const rx=[50,72,102,108][i];
    return new AVRUSART(cpu,{...usart0Config,UCSRA:base,UCSRB:base+1,UCSRC:base+2,
      UBRRL:base+4,UBRRH:base+5,UDR:base+6,rxCompleteInterrupt:rx,
      dataRegisterEmptyInterrupt:rx+2,txCompleteInterrupt:rx+4},16000000);
  });
}
export function megaPorts(cpu){
  const ports={};
  for(const [name,PIN] of Object.entries(registers)){
    const externalInterrupts=[];
    if(name==='D'||name==='E')for(let i=0;i<4;i++){
      const index=name==='D'?i:i+4;
      externalInterrupts[index]={EICR:name==='D'?0x69:0x6a,EIMSK:0x3d,EIFR:0x3c,
        index,iscOffset:2*i,interrupt:2*(index+1)};
    }
    const group='BJK'.indexOf(name);
    const pinChange=group<0?undefined:{PCIE:group,PCICR:0x68,PCIFR:0x3b,PCMSK:0x6b+group,
      pinChangeInterrupt:18+2*group,mask:group===1?0x7f:0xff,offset:group===1?1:0};
    ports[name]=new AVRIOPort(cpu,{PIN,DDR:PIN+1,PORT:PIN+2,externalInterrupts,pinChange});
  }
  return padNames.map(([name,bit],number)=>({number,port:ports[name],bit:Number(bit)}));
}
function compare(pads){
  const pins={};
  pads.split(' ').forEach(([name,bit],i)=>{
    pins['compPort'+'ABC'[i]]=registers[name]+2;
    pins['compPin'+'ABC'[i]]=Number(bit);
  });
  return pins;
}
export function megaTimers(cpu){
  new AVRTimer(cpu,{...timer0Config,...compare('B7 G5'),compAInterrupt:42,compBInterrupt:44,ovfInterrupt:46,
    externalClockPort:registers.D+2,externalClockPin:7});
  new AVRTimer(cpu,{...timer2Config,...compare('B4 H6'),compAInterrupt:26,compBInterrupt:28,ovfInterrupt:30});
  for(const [n,base,vector,pads,clock] of [
    [1,0x80,16,'B5 B6 B7','D6'],[3,0x90,31,'E3 E4 E5','E6'],
    [4,0xa0,41,'H3 H4 H5','H7'],[5,0x120,46,'L3 L4 L5','L2']
  ]){
    const v=2*vector;
    new AVRTimer(cpu,{...timer1Config,...compare(pads),captureInterrupt:v,compAInterrupt:v+2,
      compBInterrupt:v+4,compCInterrupt:v+6,ovfInterrupt:v+8,OCFC:8,OCIEC:8,
      TIFR:0x35+n,TIMSK:0x6e+n,TCCRA:base,TCCRB:base+1,TCCRC:base+2,TCNT:base+4,
      ICR:base+6,OCRA:base+8,OCRB:base+10,OCRC:base+12,
      externalClockPort:registers[clock[0]]+2,externalClockPin:Number(clock[1])});
  }
}
