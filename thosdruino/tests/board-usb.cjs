// Emulate the bootloader at the Web Serial boundary. Never open a real port.
module.exports=async function boardUSB(p,type){
  const assert=require('node:assert/strict');
  await p.evaluate(type=>{
    const mega=type==='mega';
    window.picks=0;
    Object.defineProperty(navigator.serial,'requestPort',{configurable:true,value:async()=>{
      window.picks++;
      let rx,addr=0,sequence=1;
      const xor=bytes=>bytes.reduce((a,b)=>a^b,0);
      window.baudLog=[];
      window.memory=new Uint8Array(mega?262144:32768).fill(255);
      window.writes=0;
      const port={
        async open({baudRate}){
          window.baudLog.push(baudRate);
          this.readable=new ReadableStream({start(c){rx=c}});
          this.writable=new WritableStream({write(packet){
            if(!mega&&window.fault==='old'&&baudRate!==57600){
              rx.enqueue(Uint8Array.of(0,0));return;
            }
            const bytes=[...packet];
            let reply=[];
            if(mega){
              if(bytes[0]!==27||bytes[1]!==sequence||bytes[2]*256+bytes[3]!==bytes.length-6||bytes[4]!==14||xor(bytes))throw Error('Frame');
              const cmd=bytes.slice(5,-1),op=cmd[0];
              const body=[op,0];
              if(op===1)body.push(8,...new TextEncoder().encode('AVRISP_2'));
              else if(op===0x1b)body.push((window.fault==='wrong'?[30,149,15]:[30,152,1])[cmd[4]],0);
              else if(op===6)addr=2*(cmd[2]*65536+cmd[3]*256+cmd[4]);
              else if(op===0x13){
                if(cmd.length!==266||cmd[1]!==1||cmd[2]!==0||addr>=253952)throw Error('Page');
                window.writes++;memory.set(cmd.slice(10),addr);addr+=256;
              }else if(op===0x14){body.push(...memory.slice(addr,addr+256),0);addr+=256}
              else if(op!==0x10&&op!==0x11)throw Error('Unsupported command');
              reply=[27,sequence,body.length>>8,body.length&255,14,...body];
              sequence=(sequence+1)&255;
              reply.push(xor(reply)^(window.fault==='checksum'&&op===0x14?1:0));
            }else{
              if(bytes.pop()!==32)throw Error('EOP');
              const op=bytes[0];
              reply=[20];
              if(op===0x75)reply.push(30,149,window.fault==='wrong'?14:15);
              else if(op===0x55)addr=2*(bytes[1]+256*bytes[2]);
              else if(op===0x64){
                if(bytes.length!==132||addr>=30720)throw Error('Page');
                window.writes++;memory.set(bytes.slice(4),addr);
              }else if(op===0x74)reply.push(...memory.slice(addr,addr+128));
              else if(![0x30,0x50,0x51].includes(op))throw Error('Unsupported command');
              reply.push(16);
            }
            const result=Uint8Array.from(reply);
            rx.enqueue(result.slice(0,1));rx.enqueue(result.slice(1,6));
            if(result.length>6)rx.enqueue(result.slice(6));
          }});
        },
        async close(){if(this.readable.locked||this.writable.locked)throw Error('Port still locked')},
        async setSignals(){}
      };
      return port;
    }});
  },type);
  for(const [index,fault] of (type==='nano'?['ok','old','wrong']:['ok','wrong','checksum']).entries()){
    await p.evaluate(fault=>{window.fault=fault},fault);
    await p.click('#upload');
    await p.waitForFunction(()=>!document.querySelector('#upload').disabled);
    const status=await p.textContent('#usb');
    const result=await p.evaluate(()=>({picks,baudLog,writes,same:memory.every((v,i)=>v===window.simulated[i])}));
    assert.equal(result.picks,index+1);
    assert.deepEqual(result.baudLog,fault==='old'?[115200,57600]:[115200]);
    const success=['ok','old'].includes(fault);
    assert.equal(status.includes('Carregat'),success,status);
    if(success)assert(result.writes>0&&result.same);
    if(fault==='wrong')assert.equal(result.writes,0);
    if(fault==='checksum')assert.match(status,/resposta/);
    console.log(type,fault,status);
  }
  await p.fill('#sketch','invalid()');
  assert(await p.isDisabled('#upload'));
  await p.click('#simulate');
  await p.waitForFunction(()=>document.querySelector('#errors').textContent);
  assert(await p.isDisabled('#upload'));
  assert(await p.isHidden('#hex'));
};
