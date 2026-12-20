// Guided ESP32 only. Mailbox in unused extended I/O below ATmega2560 SRAM.
// The worker suspends instruction dispatch. No sketch delay counts as sleep.
const request=0x164;
export const sleepHeaders={'esp_sleep.h':`#pragma once
#include <Arduino.h>
extern volatile unsigned long timer0_millis, timer0_overflow_count;
static uint64_t wakeUs;
static __attribute__((noinline)) int esp_sleep_enable_timer_wakeup(uint64_t us) {
  wakeUs = us;
  return 0;
}
static __attribute__((noinline)) int esp_light_sleep_start() {
  volatile byte &pending = *(volatile byte*)0x164;
  unsigned long us = wakeUs <= 60000000ULL ? wakeUs : 0;
  *(volatile unsigned long*)0x160 = us;
  pending = 1;
  while (pending) {}
  // Advance the virtual Arduino clock and preserve the DHT library cache interval.
  byte saved = SREG;
  noInterrupts();
  timer0_millis += us / 1000;
  timer0_overflow_count += us / 1024;
  SREG = saved;
  return 0;
}
`};

export function attachSleep(cpu){
  const duration=new DataView(cpu.data.buffer,cpu.data.byteOffset+request-4,4);
  let total=0,elapsed=0,interval=0,count=0;
  const clock={
    get cycles(){return cpu.cycles+total*16},
    addClockEvent:(fn,delay)=>cpu.addClockEvent(fn,delay)
  };
  return {
    clock,
    get pending(){return cpu.data[request]===1},
    start(){
      interval=duration.getUint32(0,true);
      elapsed=0;
      return interval>=1000&&interval<=60000000;
    },
    advance(step){
      const delta=step?interval-elapsed:Math.min(100000,interval-elapsed);
      total+=delta;
      elapsed+=delta;
      if(elapsed===interval){
        count++;
        cpu.data[request]=0;
      }
    },
    sample(){return {sleeping:elapsed<interval,count,interval,elapsed,total}}
  };
}
