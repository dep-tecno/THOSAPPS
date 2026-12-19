// Pins are the stable IDs in saved drawings. The labels on the PCB may differ.
const temperature=['Temperatura',25,-20,80,' °C'];
const field=['Camp magnètic',0,-100,100,' %'];
const magnet=['Acosta l’imant','Allunya l’imant'];
export const sensors={
  ky001:{data:'S',range:['Temperatura',22,-55,125,' °C'],toggle:['Simula avaria','Reconnecta']},
  ky003:{digital:'S',toggle:magnet,inverted:true},
  ky010:{digital:'S',toggle:['Talla el feix','Deixa passar la llum']},
  ky013:{analog:'A',range:temperature},
  ky017:{digital:'S',toggle:['Inclina','Posa dret']},
  ky021:{digital:'S',toggle:magnet,inverted:true},
  ky024:{analog:'A',digital:'D',range:field,threshold:40},
  ky025:{analog:'A',digital:'S',toggle:magnet},
  ky028:{analog:'A',digital:'S',range:temperature,threshold:30},
  ky031:{digital:'S',pulse:'Simula un cop',inverted:true},
  ky035:{analog:'A',range:field},
  ky036:{analog:'A',digital:'S',range:['Contacte',0,0,100,' %'],threshold:50},
  ky038:{analog:'A',digital:'D',ground:'G'},
  ky039:{analog:'S',range:['Ritme',75,40,180,' bpm'],toggle:['Posa el dit','Retira el dit']}
};

// School models, not calibrated transfer curves. All timers use simulated Uno time.
export function attachSensor(cpu,adc,ports,{type,pins}){
  const spec=sensors[type];
  let value=spec.range?.[1],threshold=spec.threshold,active=false;
  let raw,level,beat=false,until=0;
  function refresh(){
    switch(type){
      case 'ky013': case 'ky028': {
        const ratio=Math.exp(3950*(1/(value+273.15)-1/298.15));
        raw=Math.round(1023*ratio/(1+ratio));
        break;
      }
      case 'ky024': case 'ky035': raw=Math.round(512+4*value);break;
      case 'ky025': raw=active?0:1023;break;
      case 'ky036': raw=Math.round(1023*value/100);break;
      case 'ky039': raw=active?(beat?720:460):0;break;
    }
    if(pins.analog!=null){
      adc.channelValues[pins.analog-adc.base]=raw*5/1024;
      const {port,bit}=ports[pins.analog];
      port?.setPin(bit,raw>=512);
    }
    level=threshold!=null?value>=threshold:spec.inverted?!active:active;
    if(pins.digital!=null){
      const {port,bit}=ports[pins.digital];
      port.setPin(bit,level);
    }
  }
  function nextBeat(){
    beat=!beat;
    refresh();
    cpu.addClockEvent(nextBeat,Math.round((beat?80:60000/value-80)*16000));
  }
  refresh();
  return {
    change(input){
      if('value' in input)value=input.value;
      if('threshold' in input)threshold=input.threshold;
      if('active' in input)active=input.active;
      if(spec.pulse){
        until=cpu.cycles+120*16000;
        cpu.addClockEvent(()=>{
          if(cpu.cycles<until)return;
          active=false;
          refresh();
        },120*16000);
      }
      if(type==='ky039'){
        cpu.clearClockEvent(nextBeat);
        beat=false;
        if(active)return nextBeat();
      }
      refresh();
    },
    read:()=>({raw,level,active,beat})
  };
}
