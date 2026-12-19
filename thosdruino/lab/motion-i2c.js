// MPU6050. The virtual orientation projects 1 g onto the accelerometer.
// Rotation rates are independent inputs. Freeze the sample for each I²C burst.
export function motionSensor(){
  const reg=new Uint8Array(128);
  const input={roll:0,pitch:0,gx:0,gy:0,gz:0,temp:25};
  let pointer=0,first=false,reads=0;
  function reset(){
    reg.fill(0);
    reg[0x6b]=0x40; // sleep after power-up
    reg[0x75]=0x68;
  }
  reset();
  function sample(){
    if(reg[0x6b]&0x40)return;
    const r=input.roll*Math.PI/180,p=input.pitch*Math.PI/180;
    const a=16384>>((reg[0x1c]>>3)&3);
    const g=[131,65.5,32.8,16.4][(reg[0x1b]>>3)&3];
    const values=[-a*Math.sin(p),a*Math.cos(p)*Math.sin(r),a*Math.cos(p)*Math.cos(r),
      reg[0x6b]&8?0:(input.temp-36.53)*340,input.gx*g,input.gy*g,input.gz*g];
    values.forEach((v,i)=>{
      const word=Math.min(32767,Math.max(-32768,Math.round(v)));
      reg[0x3b+i*2]=word>>8;
      reg[0x3c+i*2]=word;
    });
  }
  return {
    begin(write){first=write;if(!write)sample()},
    write(byte){
      if(first){pointer=byte&127;first=false;return}
      if(pointer===0x6b&&byte&128)reset();
      else if(pointer<0x3a||pointer===0x6b||pointer===0x6c)reg[pointer]=byte;
      pointer=(pointer+1)&127;
    },
    readByte(){
      const value=reg[pointer];
      pointer=(pointer+1)&127;
      reads++;
      return value;
    },
    change(value){Object.assign(input,value)},
    read(){return {sleep:!!(reg[0x6b]&0x40),reads,roll:input.roll,pitch:input.pitch}}
  };
}
