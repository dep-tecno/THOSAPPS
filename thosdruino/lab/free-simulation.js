import {attachBle} from './ble-model.js?v=avr-72';
import {attachLogic} from './logic.js?v=avr-65';
import {infrared,bluetooth} from './communications.js?v=avr-53';
import {attachI2C,attachLCD} from './displays.js?v=avr-53';
import {sensors,attachSensor} from './sensors.js?v=avr-53';
import {attachDS18B20} from './ds18b20.js?v=uno-20261216-47';
import {AVRIOPort,PinState,timer0Config} from './avr8js.js';
import {attachMotor,attachServo,attachBuzzer} from './outputs.js?v=uno-20261216-45';
import {attachSonar} from './distance.js?v=uno-20261216-45';
import {attachDHT} from './dht.js?v=uno-20261216-45';
import {microphone} from './mic-signal.js?v=uno-20261216-45';
import {voltage} from './analog.js?v=uno-20261216-35';
import {gardenValues} from './garden.js?v=uno-20261216-35';

// ATmega328P registers for port C. The bundled AVR8js build exports B and D only.
const portCConfig={
  PIN:0x26, DDR:0x27, PORT:0x28, externalInterrupts:[],
  pinChange:{PCIE:1,PCICR:0x68,PCIFR:0x3b,PCMSK:0x6c,pinChangeInterrupt:8,mask:0x7f,offset:0}
};
export function unoPorts(cpu,low,high){
  const analog=new AVRIOPort(cpu,portCConfig);
  return Array.from({length:20},(_,number)=>({
    number,port:number<8?low:number<14?high:analog,bit:number<14?number%8:number-14
  }));
}

// Average fast switching over simulated time. Slow blinks use the instantaneous bit.
function measurePWM(cpu,{port,bit}){
  let start=0,last=0,high=false,on=0,edges=0,duty=null;
  function accrue(){
    if(high)on+=cpu.cycles-last;
    last=cpu.cycles;
  }
  port.addListener(()=>{
    const next=port.pinState(bit)===PinState.High;
    if(next===high)return;
    accrue();
    edges++;
    high=next;
  });
  return ()=>{
    if(cpu.cycles-start>=640000){
      accrue();
      duty=edges>=8?on/(cpu.cycles-start):null;
      start=cpu.cycles;
      on=edges=0;
    }
    return duty;
  };
}

// Both modules have a normally open switch between SW and GND.
function attachHandControl(cpu,adc,ports,{type,pins}){
  const sw=ports[pins.sw];
  let pressed=false;
  const pull=()=>sw?.port.pinState(sw.bit)===PinState.InputPullUp;
  const switchLevel=()=>sw.port.setPin(sw.bit,!pressed&&pull());
  if(sw){
    sw.port.addListener(switchLevel);
    switchLevel();
  }
  const state={};
  if(type==='ky023')Object.assign(state,{x:512,y:512});
  else Object.assign(state,{steps:0,clk:true,dt:true});
  function drive(key){
    const pin=ports[pins[key]];
    if(!pin)return;
    const value=state[key];
    if(key==='x'||key==='y'){
      adc.channelValues[pin.number-adc.base]=value*5/1024;
      pin.port?.setPin(pin.bit,value>=512);
    }else pin.port.setPin(pin.bit,value);
  }
  // One quadrature cycle per click. Schedule edges on the AVR clock so that
  // polling sketches and interrupt handlers see the same order, even after pause.
  const queue=[];
  let phase=0;
  function edge(){
    const direction=queue[0];
    const key=(phase%2===0)===(direction>0)?'clk':'dt';
    state[key]=!state[key];
    drive(key);
    if(++phase===4){
      state.steps+=queue.shift();
      phase=0;
    }
    if(queue.length)cpu.addClockEvent(edge,8*16000);
  }
  if(type==='ky023'){drive('x');drive('y')}
  else{drive('clk');drive('dt')}
  return {
    change(value){
      if(typeof value==='boolean'){
        pressed=value;
        if(sw)switchLevel();
      }else if(type==='ky023'){
        state.x=value.x;
        state.y=value.y;
        drive('x');drive('y');
      }else if(value===1||value===-1){
        if(queue.push(value)===1)cpu.addClockEvent(edge,8*16000);
      }
    },
    read:()=>({...state,pressed,needsPull:!!sw&&!pull()})
  };
}

// Integrate the previous drive level right up to each GPIO edge or ADC
// conversion. Rendering can be paused or throttled without changing the result.
function attachRC(cpu,adc,{port,bit},channel,tau){
  let last=cpu.cycles,volts=0,drive=null;
  function advance(){
    if(drive!==null){
      const dt=(cpu.cycles-last)/16000000;
      volts+=(drive-volts)*-Math.expm1(-dt/tau);
    }
    last=cpu.cycles;
    adc.channelValues[channel]=volts;
  }
  function edge(){
    const mode=port.pinState(bit);
    const next=mode===PinState.High?5:mode===PinState.Low?0:null;
    if(next===drive)return;
    advance();
    drive=next;
  }
  edge();
  port.addListener(edge);
  const read=adc.onADCRead;
  adc.onADCRead=input=>{
    if(input.channel===channel)advance();
    read(input);
  };
  return {read(){advance();return {volts,drive}}};
}

// LABS VI uses A0 only as a transport for the GPIO34 sample. Keep the
// conversion latency and return all 12 bits through the ADC register pair.
function gpioPot(cpu,adc){
  let raw=0,reads=0;
  const normal=adc.onADCRead;
  adc.onADCRead=input=>{
    if(input.channel!==0)return normal(input);
    const value=raw;
    cpu.addClockEvent(()=>{
      adc.completeADCRead(value);
      cpu.data[adc.config.ADCH]=value>>8;
      reads++;
    },adc.sampleCycles);
  };
  return {change(value){raw=value},read:()=>({raw,reads})};
}

function attachDevice(cpu,adc,ports,device){
  if(device.gpio34)return gpioPot(cpu,adc);
  const {type,pins}=device;
  // Plain output devices use the sampled GPIO mask and PWM in the renderer.
  if(['transistor','diode','ky008','ky009','ky011','ky012','ky016','ky019','ky034'].includes(type))return {};
  const digital=ports[pins.digital],channel=pins.analog-adc.base;
  if(device.tau)return attachRC(cpu,adc,ports[pins.signal],channel,device.tau);
  const drive=value=>digital.port.setPin(digital.bit,value);
  if(type==='ky023'||type==='ky040')return attachHandControl(cpu,adc,ports,device);
  if(type==='servo'){
    const {servo,sample}=attachServo(cpu,ports[pins.signal]);
    return {read(){sample();return servo}};
  }
  if(type==='motor'){
    const {motor,sample}=attachMotor(cpu,[pins.enable,pins.a,pins.b].map(n=>ports[n]),device.polarity);
    return {read(){sample();return motor}};
  }
  if(type==='buzzer')return {read:attachBuzzer(cpu,ports[pins.signal])};
  if(type==='hc-sr04'){
    const trig=ports[pins.trig],echo=ports[pins.echo];
    const sensor=attachSonar(cpu,trig.port,PinState,null,trig.bit,echo.port,echo.bit);
    return {change:sensor.set};
  }
  if(type==='dht11'){
    const pin=ports[pins.data];
    const sensor=attachDHT(cpu,pin.port,PinState,pin.bit);
    return {change:sensor.set,read:sensor.get};
  }
  if(type==='mic4'||type==='ky038'){
    const mic=microphone(cpu,adc,digital?.port,{ao:pins.analog!=null,digital:!!digital},channel,digital?.bit);
    return {change:mic.select,read:mic.sample};
  }
  if(type==='ky001')return attachDS18B20(cpu,ports[pins.data],PinState,sensors[type].range[1]);
  if(sensors[type])return attachSensor(cpu,adc,ports,device);
  if(pins.analog!=null){
    const change=position=>{
      let value;
      switch(type){
        case 'pot': value=voltage(false,device.reverse?100-position:position);break;
        case 'ldr': value=voltage(true,device.reverse?100-position:position);break;
        case 'yl-69': value=gardenValues(position,0)[0]*5/1024;break;
        case 'rain': value=gardenValues(0,position)[1]*5/1024;break;
        case 'mq2': value=position*5/1024;break;
      }
      adc.channelValues[channel]=value;
      const pin=ports[pins.analog];
      pin.port?.setPin(pin.bit,value>=2.5);
    };
    change(type==='mq2'?200:0);
    return {change};
  }
  // The actual port and bit are independent of the sensor's polarity.
  let active=false,until=0,level=false;
  const up=device.up||type==='ky020'||type==='ky002';
  function refresh(){
    const pull=digital.port.pinState(digital.bit)===PinState.InputPullUp;
    level=up?!active&&pull:type==='ky032'?!active:active;
    drive(level);
  }
  if(up)digital.port.addListener(refresh);
  refresh();
  return {
    change(value){
      active=value;
      if(type==='pir'||type==='ky002'){
        until=cpu.cycles+(type==='pir'?3000:120)*16000;
        const finish=()=>{
          if(cpu.cycles<until)return;
          active=false;
          refresh();
        };
        cpu.addClockEvent(finish,until-cpu.cycles);
      }
      refresh();
    },
    read(){return {active,level,needsPull:up&&digital.port.pinState(digital.bit)!==PinState.InputPullUp}}
  };
}

export function attachFree(cpu,adc,ports,{devices,lights,gpioLab,ble},serialPorts,target,dhtClock=cpu){
  const gatt=ble?attachBle(cpu):null;
  const ir=infrared(cpu,ports);
  const i2c=attachI2C(cpu,devices,target.base===54);
  const logic=attachLogic(cpu,adc,ports,devices,target);
  const parts=devices.map(d=>{
    if(logic.has(d))return logic.get(d);
    if(d.type==='ky005'||d.type==='ky022')return ir(d);
    if(d.type==='hc05')return bluetooth(cpu,ports,d,serialPorts[d.uart??0]);
    if(d.type==='lcd')return attachLCD(cpu,ports,PinState,d);
    if(d.address!=null)return i2c(d.address);
    if(d.type==='pot'&&d.contrast)return {};
    return attachDevice(d.type==='dht11'?dhtClock:cpu,adc,ports,d);
  });
  // These lines are driven by sensors. DHT11 and 1-Wire DATA are bidirectional.
  const inputs=devices.map(({pins,driven})=>(driven?driven.map(key=>pins[key]):[pins.analog,pins.digital,pins.echo,pins.x,pins.y,pins.sw,pins.clk,pins.dt,pins.TX])
    .filter(n=>n!=null&&ports[n]?.port).map(n=>ports[n]));
  // The chip exercises need to distinguish LOW outputs from floating inputs.
  const outputPins=devices.filter(d=>['cd4511','74hc595','74hc165','ne555','cd4017','74hc74','74hc151','mcp3008','mcp4921'].includes(d.type))
    .flatMap(d=>d.logic.inputs.map(key=>d.pins[key]).filter(n=>n!=null));
  // Count every transition, including rapid toggles between screen refreshes.
  let edges=0;
  const dimmer=gpioLab&&devices.some(d=>d.gpio34);
  if(dimmer){
    outputPins.push(4);
  }else if(gpioLab&&(ble||devices.some(d=>d.type==='button'))){
    outputPins.push(18);
    const {port,bit}=ports[18];
    port.addListener((value,previous)=>{if((value^previous)&(1<<bit))edges++});
  }
  const pwm=lights.filter(n=>target.pwm.includes(n)).map(n=>[n,measurePWM(cpu,ports[n])]);
  return {
    change({index,value}){
      if(index==='ble')gatt?.change(value);
      else parts[index]?.change?.(value);
    },
    sample(){
      const blocked=inputs.map(group=>group.find(({port,bit})=>{
        const mode=port.pinState(bit);
        return mode===PinState.Low||mode===PinState.High;
      })?.number);
      const levels=ports.map(({port,bit})=>port?.pinState(bit)===PinState.High);
      const floating=outputPins.find(n=>{
        const {port,bit}=ports[n];
        const mode=port.pinState(bit);
        return mode!==PinState.Low&&mode!==PinState.High;
      });
      // D4 on the virtual Mega is OC0B. Show the programmed setting separately
      // from measured duty, which fluctuates by a fraction of a PWM period.
      const pwm4=dimmer&&(cpu.data[timer0Config.TCCRA]&0x20)?cpu.data[timer0Config.OCRB]:null;
      return {levels,blocked,floating,edges,pwm4,ble:gatt?.sample(),values:parts.map(p=>p.read?.()),brightness:Object.fromEntries(pwm.map(([n,read])=>[n,read()]))};
    }
  };
}
