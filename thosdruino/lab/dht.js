// Local Arduino header for the Uno R3. Handles whole degrees and % RH.
export const header = `#pragma once
#include <Arduino.h>
class THOSDHT {
  const byte pin;
  byte frame[5];
  bool receive() {
    volatile byte *port = portInputRegister(digitalPinToPort(pin));
    byte mask = digitalPinToBitMask(pin);
    // Wait for an edge with a bounded timeout, even on a disconnected wire.
    auto finish = [&](bool level) {
      unsigned int timeout = 600;
      while (bool(*port & mask) == level)
        if (--timeout == 0) return false;
      return true;
    };
    pinMode(pin, INPUT_PULLUP);
    if (!finish(true) || !finish(false) || !finish(true)) return false;
    for (byte i = 0; i < 40; ++i) {
      if (!finish(false)) return false;
      delayMicroseconds(40);
      frame[i/8] = (frame[i/8] << 1) | !!(*port & mask);
      if (!finish(true)) return false;
    }
    return byte(frame[0]+frame[1]+frame[2]+frame[3]) == frame[4]
      && frame[0] <= 100 && frame[2] <= 50;
  }
public:
  THOSDHT(byte dataPin): pin(dataPin), frame{} {}
  bool llegir() {
    if (pin >= NUM_DIGITAL_PINS) return false;
    digitalWrite(pin, LOW);
    pinMode(pin, OUTPUT);
    delay(20);
    byte saved = SREG;
    noInterrupts();
    bool ok = receive();
    SREG = saved;
    return ok;
  }
  int temperatura() const { return frame[2]; }
  int humitat() const { return frame[0]; }
};
`;

// DHT11 defaults to PB0. Schedule edges in virtual CPU time so pause and step preserve timing.
export function attachDHT(cpu,port,PinState,pin=0){
  let low=null, next=0, climate={temp:22,rh:50}, sample=null;
  port.setPin(pin,true);
  port.addListener(()=>{
    const mode=port.pinState(pin);
    if(mode===PinState.Low){low??=cpu.cycles;return}
    if(low===null)return;
    const duration=cpu.cycles-low;
    low=null;
    if(duration<18000*16 || cpu.cycles<next || mode===PinState.High)return;
    next=cpu.cycles+16000000;
    if(climate.offline){
      // No response edges: the same timeout path as an unplugged DHT11.
      sample={offline:true,at:cpu.cycles};
      return;
    }
    const {temp,rh}=climate;
    const bytes=[rh,0,temp,0,(rh+temp)&255];
    let time=30;
    function pulse(high,us){
      cpu.addClockEvent(()=>port.setPin(pin,high),time*16);
      time+=us;
    }
    pulse(false,80);pulse(true,80);
    for(const byte of bytes)for(let bit=7;bit>=0;bit--){
      pulse(false,50);
      pulse(true,byte&(1<<bit)?70:27);
    }
    pulse(false,50);
    pulse(true,0);
    cpu.addClockEvent(()=>{sample={temp,rh,at:cpu.cycles}},time*16);
  });
  return {set(value){climate=value},get(){return sample}};
}
