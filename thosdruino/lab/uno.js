import {targetFor} from './targets.js?v=avr-53';

// Intel HEX data, extended segment/linear addresses and optional entry points.
export function decodeHex(hex,type='uno'){
  const target=targetFor(type);
  const flash=new Uint8Array(target.flash).fill(255);
  let base=0,size=0,eof=false;
  for(const line of hex.trim().split(/\r?\n/)){
    if(eof||!/^:(?:[\da-f]{2}){5,}$/i.test(line))throw Error('Format HEX incorrecte');
    const bytes=line.slice(1).match(/../g).map(x=>parseInt(x,16));
    const [n,h,l,kind]=bytes,offset=h*256+l;
    if(bytes.length!==n+5||bytes.reduce((a,b)=>a+b,0)%256)throw Error('HEX malmès');
    if(kind===1&&!n&&!offset)eof=true;
    else if((kind===2||kind===4)&&n===2&&!offset)base=(bytes[4]*256+bytes[5])*(kind===2?16:65536);
    else if((kind===3||kind===5)&&n===4&&!offset)continue;
    else if(kind===0&&n&&base+offset+n<=target.limit){
      flash.set(bytes.slice(4,-1),base+offset);
      size=Math.max(size,base+offset+n);
    }else throw Error('Adreça HEX incompatible amb '+target.name+'.');
  }
  if(!size||!eof)throw Error('HEX incomplet');
  return {flash,size,type};
}

const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const xor=bytes=>bytes.reduce((a,b)=>a^b,0);
class SyncError extends Error {}

export async function upload(port,image){
  const target=targetFor(image.type);
  if(image.flash?.length!==target.flash||!Number.isInteger(image.size)||image.size<=0||image.size>target.limit)
    throw Error('Programa incompatible amb '+target.name+'. Torna a simular.');
  try{await session(port,image,115200)}
  catch(e){
    // Classic Nano with ATmegaBOOT. Only retry synchronisation on the SAME
    // selected port, never repeat a programming or verification operation.
    if(image.type!=='nano'||!(e instanceof SyncError))throw e;
    await session(port,image,57600);
  }
}

async function session(port,{flash,size,type},baudRate){
  const mega=type==='mega',name=targetFor(type).name;
  let reader,writer,opened=false,seq=1,phase='el reinici';
  const pending=[];
  const timeout=()=>Error('La placa no respon durant '+phase+'. Comprova el port, el cable i el model '+name+'.');
  async function bounded(operation,ms=2000){
    let timer;
    try{
      return await Promise.race([operation,new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(timeout()),ms);
      })]);
    }finally{clearTimeout(timer)}
  }
  async function read(count,deadline){
    while(pending.length<count){
      const remaining=deadline-Date.now();
      if(remaining<=0)throw timeout();
      const {value,done}=await bounded(reader.read(),remaining);
      if(done)throw new DOMException('Placa desconnectada.','NetworkError');
      pending.push(...value);
    }
    return pending.splice(0,count);
  }
  async function v1(payload,n=0,ms=1800){
    await bounded(writer.write(Uint8Array.from([...payload,0x20])));
    const reply=await read(n+2,Date.now()+ms);
    if(reply.shift()!==0x14||reply.pop()!==0x10)throw Error('Resposta incorrecta del carregador de '+name+'.');
    return reply;
  }
  async function v2(payload,n=0,ms=1800){
    const packet=[0x1b,seq,payload.length>>8,payload.length&255,0x0e,...payload];
    await bounded(writer.write(Uint8Array.from([...packet,xor(packet)])));
    const deadline=Date.now()+ms;
    const header=await read(5,deadline);
    const length=header[2]*256+header[3];
    if(header[0]!==0x1b||header[1]!==seq||header[4]!==0x0e||length<2||length>280)
      throw Error('Capçalera incorrecta del carregador del Mega 2560.');
    const reply=await read(length+1,deadline);
    if(xor(header)!==xor(reply)||reply[0]!==payload[0]||reply[1]!==0)
      throw Error('El Mega 2560 ha rebutjat la comanda o la resposta és incorrecta.');
    seq=(seq+1)&255;
    if(payload[0]===1){
      if(length!==3+reply[2])throw Error('Identificació incorrecta del carregador.');
    }else if(length!==2+n+(n?1:0)||(n&&reply[length-1]!==0))
      throw Error('Resposta incompleta del Mega 2560.');
    return reply.slice(2,2+n);
  }
  try{
    await port.open({baudRate});
    opened=true;
    writer=port.writable.getWriter();
    await bounded(port.setSignals({dataTerminalReady:false}));
    await pause(100);
    await bounded(port.setSignals({dataTerminalReady:true}));
    await pause(mega?180:80);
    phase='la sincronització inicial';
    for(let i=0;i<3;i++){
      reader=port.readable.getReader();
      pending.length=0;
      try{
        if(mega)await v2([1],0,750);
        else await v1([0x30],0,750);
        break;
      }catch(e){
        if(e.name!=='Error')throw e;
        if(i===2)throw new SyncError(e.message);
        reader.releaseLock();
        reader=null;
      }
    }
    phase='la identificació del microcontrolador';
    if(mega){
      await v2([0x10,200,100,25,32,0,0x53,3,0xac,0x53,0,0]);
      const signature=[];
      for(let i=0;i<3;i++)signature.push(...await v2([0x1b,4,0x30,0,i,0],1));
      if(signature.join()!=='30,152,1')throw Error('Cal un Mega amb ATmega2560.');
    }else{
      await v1([0x50]);
      if((await v1([0x75],3)).join()!=='30,149,15')throw Error('Cal un ATmega328P.');
    }
    const pageSize=mega?256:128;
    for(const verify of [false,true]){
      phase=verify?'la verificació':'l’escriptura';
      for(let offset=0;offset<size;offset+=pageSize){
        const page=flash.subarray(offset,offset+pageSize);
        const word=offset/2;
        if(mega)await v2([6,0,word>>16,(word>>8)&255,word&255]);
        else await v1([0x55,word&255,word>>8]);
        if(verify){
          const bytes=mega?await v2([0x14,1,0,0x20],256):await v1([0x74,0,128,0x46],128);
          if(!page.every((v,i)=>v===bytes[i]))throw Error('El programa llegit de la placa no coincideix.');
        }else if(mega)await v2([0x13,1,0,0xc1,10,0x40,0x4c,0x20,0xff,0xff,...page]);
        else await v1([0x64,0,128,0x46,...page]);
      }
    }
    phase='la sortida del carregador';
    if(mega)await v2([0x11,1,1]);
    else await v1([0x51]);
  }finally{
    reader?.releaseLock();
    writer?.releaseLock();
    phase='el tancament del port';
    if(opened)await bounded(port.close());
  }
}
