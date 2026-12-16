const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../lab/uno.js'),'utf8');
const flash=new Uint8Array(32768).fill(255);
flash.set([4,8,15,16,23,42],128);

async function check(upload,mode){
  let controller,start=0,sync=0,offset=0,written=0,closed=false;
  const memory=new Uint8Array(32768).fill(255);
  const port={
    async open(options){assert.equal(options.baudRate,115200)},
    async close(){closed=true},
    async setSignals({dataTerminalReady}){if(dataTerminalReady)start=performance.now()},
    readable:new ReadableStream({start(c){controller=c}}),
    writable:new WritableStream({write(cmd){
      const op=cmd[0];
      if(op===0x30){
        sync++;
        if(mode==='silent')return;
        if(mode==='miss' && sync===1)return;
        // The CH340 on COM6 answered the first sync ~445 ms after reset.
        if(mode==='late'){
          if(sync===1)setTimeout(()=>{
            for(let i=0;i<sync;i++)controller.enqueue(Uint8Array.of(20,16));
          },Math.max(0,445-(performance.now()-start)));
          return;
        }
      }
      if(op===0x55)offset=2*(cmd[1]+256*cmd[2]);
      if(op===0x64){written++;memory.set(cmd.slice(4,-1),offset)}
      const data=op===0x75?[30,149,mode==='wrong'?0:15]:op===0x74?memory.slice(offset,offset+128):[];
      controller.enqueue(Uint8Array.of(20,...data,16));
    }})
  };
  const operation=upload(port,{flash,size:134});
  if(mode==='wrong'||mode==='silent'){
    await assert.rejects(operation,mode==='wrong'?/ATmega328P/:/no respon/);
    assert.equal(written,0);
  }else{
    await operation;
    assert.equal(sync,mode==='miss'?2:1);
    assert.equal(written,2);
    assert.deepEqual(memory,flash);
  }
  assert(closed && !port.readable.locked && !port.writable.locked);
  console.log(mode,'OK');
}
(async()=>{
  const {upload}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
  for(const mode of ['late','miss','wrong','silent'])await check(upload,mode);
})().catch(e=>{console.error(e.message);process.exitCode=1});
