// Uno R3, 32 KiB including 512 bytes reserved for Optiboot.
export function decodeHex(hex) {
  const flash = new Uint8Array(32768).fill(255);
  let eof = false, size = 0;
  for (const line of hex.trim().split(/\r?\n/)) {
    if (eof || !/^:(?:[\da-f]{2}){5,}$/i.test(line)) throw Error('Format HEX incorrecte');
    const bytes = line.slice(1).match(/../g).map(x=>parseInt(x,16));
    const [n,h,l,type] = bytes, address = h*256+l;
    if (bytes.length!==n+5 || bytes.reduce((a,b)=>a+b,0)%256) throw Error('HEX malmès');
    if (type===1 && !n && !address) eof=true;
    else if (!type && address+n<=32256) {
      flash.set(bytes.slice(4,-1),address);
      size=Math.max(size,address+n);
    } else throw Error('Adreça HEX incompatible amb l’Uno');
  }
  if (!size || !eof) throw Error('HEX incomplet');
  return {flash,size};
}

const pause = ms => new Promise(resolve=>setTimeout(resolve,ms));

export async function upload(port,{flash,size}) {
  let reader,writer,opened=false;
  let phase='el reinici';
  const timeout=()=>new Error('La placa no respon durant '+phase+'. Comprova el port, el cable i el model Uno R3.');
  async function bounded(operation,ms=2000) {
    let timer;
    try {
      return await Promise.race([operation,new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(timeout()),ms);
      })]);
    } finally {clearTimeout(timer)}
  }
  let pending=[];
  async function command(payload,n=0,ms=1800) {
    await bounded(writer.write(Uint8Array.from([...payload,0x20])));
    const deadline=Date.now()+ms;
    while (pending.length<n+2) {
      const remaining=deadline-Date.now();
      if (remaining<=0) throw timeout();
      const {value,done}=await bounded(reader.read(),remaining);
      if (done) throw Error('Placa desconnectada.');
      pending.push(...value);
    }
    const reply=pending.splice(0,n+2);
    if (reply.shift()!==0x14 || reply.pop()!==0x10) throw Error('Resposta incorrecta del carregador de l’Uno.');
    return reply;
  }
  try {
    await port.open({baudRate:115200});
    opened=true;
    writer=port.writable.getWriter();
    await bounded(port.setSignals({dataTerminalReady:false}));
    await pause(100);
    await bounded(port.setSignals({dataTerminalReady:true}));
    await pause(80);
    // A CH340 Uno on Windows responded ~445 ms after DTR. Early retries can
    // queue several identical ACKs before the bootloader returns its signature.
    phase='la sincronització inicial';
    for(let i=0;i<3;i++) {
      reader=port.readable.getReader();
      pending=[];
      try {await command([0x30],0,750); break}
      catch(e) {
        if(i===2 || e.name!=='Error') throw e;
        reader.releaseLock();
        reader=null;
      }
    }
    phase='la identificació del microcontrolador';
    await command([0x50]);
    if ((await command([0x75],3)).join()!=='30,149,15') throw Error('Cal un ATmega328P.');
    // STK500v1 uses word addresses and 128-byte flash pages.
    for(const verify of [false,true]) {
      phase=verify?'la verificació':'l’escriptura';
      for(let offset=0;offset<size;offset+=128) {
        await command([0x55,(offset>>1)&255,offset>>9]);
        const page=flash.subarray(offset,offset+128);
        if (!verify) await command([0x64,0,128,0x46,...page]);
        else {
          const read=await command([0x74,0,128,0x46],128);
          if (!page.every((v,i)=>v===read[i])) throw Error('El programa llegit de la placa no coincideix.');
        }
      }
    }
    phase='la sortida del carregador';
    await command([0x51]);
  } finally {
    reader?.releaseLock();
    writer?.releaseLock();
    phase='el tancament del port';
    if(opened) await bounded(port.close());
  }
}
