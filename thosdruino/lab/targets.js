// The canvas selects the target. No guesswork from the USB product name.
const small={
  flash:32768,ram:2048,base:14,digital:20,sda:18,scl:19,
  pwm:[3,5,6,9,10,11],mosi:11,miso:12,sck:13
};
export const targets={
  uno:{...small,name:'Uno R3',analog:6,limit:32256},
  nano:{...small,name:'Nano · ATmega328P',analog:8,limit:30720},
  mega:{name:'Mega 2560',flash:262144,ram:8192,limit:253952,base:54,digital:70,analog:16,
    sda:20,scl:21,pwm:[2,3,4,5,6,7,8,9,10,11,12,13,44,45,46],mosi:51,miso:50,sck:52}
};
export function targetFor(type){
  if(!Object.hasOwn(targets,type))throw Error('Placa incompatible. Tria Uno R3, Nano clàssic o Mega 2560.');
  return targets[type];
}
export function pinName(n,target){
  return n<target.base?'D'+n:'A'+(n-target.base);
}
export function pinNumber(label,target,analogOnly=false){
  if(/^A\d+$/.test(label)){
    const n=target.base+Number(label.slice(1));
    if(n<target.base+target.analog&&(analogOnly||n<target.digital))return n;
  }
  if(!analogOnly&&/^D\d+$/.test(label)&&Number(label.slice(1))<target.base)return Number(label.slice(1));
  return null;
}
