// MCP3008 and MCP4921, single-ended inputs and a 5 V reference.
// GPIO clocks and SPI.transfer pass through the same edge handlers.
export function converter(d,get,out,analog,adc){
  const input=d.type==='mcp3008';
  const {nets}=d.logic;
  let previous=false,selected=false,bits=0,word=0,pending=0,channel=0,code=0,volts=0,error='';
  let frames=0,readback;
  if(!input&&d.pins.VOUT!=null){
    const read=adc.onADCRead;
    adc.onADCRead=source=>{
      if(source.channel===d.pins.VOUT-adc.base)readback={frame:frames,code,volts};
      read(source);
    };
  }
  function sample(){
    const clk=get('CLK'),active=!get('/CS');
    if(active&&!selected){bits=0;word=0}
    if(active&&clk&&!previous){
      const bit=Number(!!get('DIN'));
      if(!input||bits||bit){
        bits++;
        word=((word<<1)|bit)&65535;
      }
      if(input&&bits===5){
        channel=word&7;
        volts=analog.get(nets['CH'+channel]);
        error=!(word&8)?'Selecciona el mode individual.':volts==null?'CH'+channel+' sense senyal.':'';
        code=error?0:Math.min(1023,Math.floor(volts*1024/5));
      }
    }
    if(input){
      if(!active&&selected&&bits>=16&&!error)frames++;
      if(!active)out.DOUT=undefined;
      else if(!clk)out.DOUT=bits>=7&&bits<=16&&!!(code&(1<<(16-bits)));
    }else{
      if(!active&&selected&&bits===16&&!(word&0x8000)){pending=word;frames++}
      if(!get('/LDAC')){
        code=pending&4095;
        volts=pending&0x1000?Math.min(5,5*code*(pending&0x2000?1:2)/4096):0;
        analog.set(nets.VOUT,volts);
        if(d.pins.VOUT!=null)adc.channelValues[d.pins.VOUT-adc.base]=volts;
      }
    }
    previous=clk;selected=active;
  }
  return {sample,read:()=>({frames,readback,code,volts,channel,error,shutdown:!input&&!(pending&0x1000)})};
}
