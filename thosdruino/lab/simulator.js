import {CPU, avrInstruction, AVRIOPort, PinState, portBConfig, portDConfig,
  AVRTimer, timer0Config, timer1Config, timer2Config} from './avr8js.js';

onmessage = ({data:flash}) => {
  const cpu = new CPU(new Uint16Array(flash.buffer), 2048);
  const low = new AVRIOPort(cpu, portDConfig);
  const high = new AVRIOPort(cpu, portBConfig);
  for (const config of [timer0Config,timer1Config,timer2Config]) new AVRTimer(cpu, config);
  let last = -1;
  function sample() {
    let mask = 0;
    for (let i=0; i<14; ++i) {
      if ((i<8 ? low : high).pinState(i%8) === PinState.High) mask |= 1<<i;
    }
    if (mask !== last) {
      last = mask;
      postMessage({mask, cycles:cpu.cycles});
    }
  }

  const start = performance.now();
  function step() {
    // Limit catch-up work after background throttling. Uno clock = 16 MHz.
    const until = Math.min(cpu.cycles+320000, (performance.now()-start+4)*16000);
    while (cpu.cycles < until) {
      avrInstruction(cpu);
      cpu.tick();
    }
    sample();
    setTimeout(step, Math.max(0, cpu.cycles/16000-(performance.now()-start)));
  }
  step();
};
