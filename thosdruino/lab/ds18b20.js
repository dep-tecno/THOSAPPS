// One externally powered DS18B20 per wire. The sketch runs the same bus
// transactions on the ATmega328P and in AVR8js, including the scratchpad CRC.
export const dsHeader = `#pragma once
#include <Arduino.h>

class THOSDS18B20 {
  const byte pin;
  volatile byte *ddr, *input;
  byte mask;
  int16_t raw = 0;
  bool resetBus() {
    digitalWrite(pin, LOW);
    pinMode(pin, OUTPUT);
    delayMicroseconds(500);
    byte saved = SREG;
    noInterrupts();
    *ddr &= ~mask; // Release to the module's pull-up
    delayMicroseconds(70);
    bool present = !(*input & mask);
    SREG = saved;
    delayMicroseconds(410);
    return present && (*input & mask);
  }
  bool slot(bool one) {
    byte saved = SREG;
    noInterrupts();
    *ddr |= mask;
    if (one) delayMicroseconds(3);
    else delayMicroseconds(62);
    *ddr &= ~mask;
    if (one) delayMicroseconds(9);
    bool bitReadBack = *input & mask;
    SREG = saved;
    if (one) delayMicroseconds(55);
    else delayMicroseconds(5);
    return bitReadBack;
  }
  void sendByte(byte value) {
    for (byte i=0; i<8; i++, value>>=1) slot(value & 1);
  }
public:
  THOSDS18B20(byte dataPin): pin(dataPin) {}
  bool llegir() {
    if (pin >= NUM_DIGITAL_PINS) return false;
    mask = digitalPinToBitMask(pin);
    ddr = portModeRegister(digitalPinToPort(pin));
    input = portInputRegister(digitalPinToPort(pin));
    if (!resetBus()) return false;
    sendByte(0xCC);
    sendByte(0x44);
    delay(751);
    if (!resetBus()) return false;
    sendByte(0xCC);
    sendByte(0xBE);
    byte bytes[9] = {}, crc = 0;
    for (byte i=0; i<9; i++) {
      for (byte j=0; j<8; j++) {
        byte bitIn = slot(true);
        bytes[i] |= bitIn << j;
        crc = (crc >> 1) ^ (((crc ^ bitIn) & 1) ? 0x8C : 0);
      }
    }
    if (crc || bytes[4] != 0x7F) return false;
    raw = int16_t(word(bytes[1], bytes[0]));
    return true;
  }
  float temperatura() const { return raw / 16.0f; }
};
`;

function scratchpad(temp){
  const n=Math.round(temp*16);
  const bytes=[n&255,(n>>8)&255,75,70,0x7f,0xff,0x0c,0x10];
  let crc=0;
  for(let byte of bytes){
    for(let i=0;i<8;i++,byte>>=1)crc=(crc>>1)^(((crc^byte)&1)?0x8c:0);
  }
  return [...bytes,crc];
}

export function attachDS18B20(cpu,{port,bit},PinState,temperature){
  let low=null,phase='idle',byte=0,count=0,reply,offline=false;
  let converted=85,busy=false;
  const drive=high=>port.setPin(bit,high);
  const finish=()=>{converted=temperature;busy=false};
  function command(code){
    if(phase==='rom'){
      phase=code===0xcc?'function':'idle';
    }else if(code===0x44){
      busy=true;
      cpu.clearClockEvent(finish);
      cpu.addClockEvent(finish,750*16000);
      phase='poll';
    }else if(code===0xbe){
      reply=scratchpad(converted);
      phase='read';
    }else phase='idle';
  }
  drive(true);
  port.addListener(()=>{
    if(offline)return;
    const mode=port.pinState(bit);
    if(mode===PinState.Low){low??=cpu.cycles;return}
    if(low===null)return;
    const us=(cpu.cycles-low)/16;
    low=null;
    if(mode===PinState.High||us<1)return;
    if(us>=480){
      phase='rom';
      byte=count=0;
      cpu.addClockEvent(()=>drive(offline),25*16);
      cpu.addClockEvent(()=>drive(true),145*16);
    }else if(phase==='read'||phase==='poll'){
      const one=phase==='poll'?!busy:reply[count>>3]&(1<<(count&7));
      if(!one){
        drive(false);
        cpu.addClockEvent(()=>drive(true),40*16);
      }
      if(phase==='read'&&++count===72)phase='idle';
    }else if(phase!=='idle'){
      if(us<30)byte|=1<<count;
      if(++count===8){
        command(byte);
        byte=count=0;
      }
    }
  });
  return {
    change(input){
      if('value' in input)temperature=input.value;
      if('active' in input){
        offline=input.active;
        phase='idle';
        low=null;
        drive(true);
      }
    },
    read:()=>({active:offline,busy})
  };
}
