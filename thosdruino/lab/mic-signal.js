// Synthetic microphone. No audio capture. Sample the voltage on each ADC conversion.
export function microphone(cpu,adc,port,config,channel=0,bit=0){
  const read=adc.onADCRead;
  let level=0,claps=0,until=0;
  if(config.ao)adc.onADCRead=input=>{
    if(input.channel===channel){
      const amplitude=[0,24,110,180][level];
      adc.channelValues[channel]=5*(512+amplitude*Math.sin(cpu.cycles*Math.PI/32000))/1024;
    }
    read(input);
  };
  function set(value){
    level=value;
    if(config.digital)port.setPin(bit,level>=2);
  }
  set(0);
  return {
    select(value){
      if(value===3){
        if(cpu.cycles<until)return;
        claps++;
        until=cpu.cycles+1600000;
      }else until=0;
      set(value);
    },
    sample(){
      if(level===3 && cpu.cycles>=until)set(0);
      return {level,claps};
    }
  };
}
