import {PinState} from './avr8js.js';

// Integrate the signed bridge drive on every edge, including PWM edges.
export function attachMotor(cpu,pins,polarity) {
  // Twenty complete phase-correct Timer2 periods keep a steady PWM percentage.
  const period=20*510*64;
  let lastEdge=0,end=period,total=0,direction=0,updated=false;
  const motor={drive:0,turn:0,ready:false};
  const integrate=()=>{
    while(cpu.cycles>=end){
      total+=direction*(end-lastEdge);
      motor.drive=total/period;
      // One turn per simulated second at full drive for visibility, not calibrated rpm.
      motor.turn=(motor.turn+360*total/16000000)%360;
      total=0;
      lastEdge=end;
      end+=period;
      updated=true;
    }
    total+=direction*(cpu.cycles-lastEdge);
    lastEdge=cpu.cycles;
  };
  function update(){
    integrate();
    const [enable,a,b]=pins.map(p=>p.port.pinState(p.bit));
    motor.ready=[enable,a,b].every(v=>v===PinState.Low||v===PinState.High);
    direction=motor.ready&&enable===PinState.High?polarity*(Number(a===PinState.High)-Number(b===PinState.High)):0;
  }
  for(const port of new Set(pins.map(p=>p.port)))port.addListener(update);
  const sample=()=>{
    integrate();
    if(!updated)return false;
    updated=false;
    return true;
  };
  return {motor,sample};
}

// Servo.write on an Uno maps 0..180 degrees to 544..2400 microseconds.
export function attachServo(cpu,{port,bit},angle=90) {
  const signal=1<<bit;
  let rise=null,period=0,lastPulse=-Infinity,lastSample=0;
  const servo={target:null,angle};
  port.addListener((value,old)=>{
    if(!((value^old)&signal))return;
    if(value&signal){
      period=rise===null?0:(cpu.cycles-rise)/16000;
      rise=cpu.cycles;
    }else if(rise!==null && port.pinState(bit)===PinState.Low){
      const width=(cpu.cycles-rise)/16;
      if(period>=17&&period<=23&&width>=520&&width<=2420){
        lastPulse=cpu.cycles;
        servo.target=Math.max(0,Math.min(180,Math.round((width-544)*180/1856)));
      }
    }
  });
  const sample=()=>{
    if(cpu.cycles-lastPulse>800000)servo.target=null;
    if(servo.target!==null){
      const maxStep=(cpu.cycles-lastSample)/32000;
      servo.angle+=Math.max(-maxStep,Math.min(maxStep,servo.target-servo.angle));
    }
    lastSample=cpu.cycles;
  };
  return {servo,sample};
}

// Audio frequencies cannot be resolved at the frame rate of the display.
export function attachBuzzer(cpu,{port,bit}) {
  const signal=1<<bit;
  let previous=-1, period=0, hz=0;
  port.addListener((value,old)=>{
    if(!(value&signal) || (old&signal) || port.pinState(bit)!==PinState.High)return;
    const interval=cpu.cycles-previous;
    if(previous>=0 && interval>=3200 && interval<=400000 && Math.abs(interval-period)<interval*.025) {
      const measured=Math.round(16000000/interval);
      if(Math.abs(measured-hz)>hz*.015)hz=measured;
    }
    period=Math.min(interval,400000);
    previous=cpu.cycles;
  });
  return ()=>{
    if(cpu.cycles-previous>Math.max(160000,period*1.6))hz=0;
    return hz;
  };
}
