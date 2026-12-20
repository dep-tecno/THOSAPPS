// The ESP32 adapter uses A0 only as a transport for the GPIO34 sample. Keep the
// conversion latency and return all 12 bits through the ADC register pair.
export function gpioADC(cpu,adc,initial=0){
  let raw=initial,reads=0,last,at;
  const normal=adc.onADCRead;
  adc.onADCRead=input=>{
    if(input.channel!==0)return normal(input);
    const value=raw;
    cpu.addClockEvent(()=>{
      adc.completeADCRead(value);
      cpu.data[adc.config.ADCH]=value>>8;
      last=value;
      at=cpu.cycles;
      reads++;
    },adc.sampleCycles);
  };
  return {change(value){raw=value},read:()=>({raw,reads,last,at})};
}
