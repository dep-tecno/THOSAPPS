// Decode the AVR-GCC -gdwarf-2 line table from the same ELF used by objcopy.
// The simulator addresses words, while ELF addresses bytes.
export function sketchLines(elf,flash=32768) {
  const view=new DataView(elf.buffer,elf.byteOffset,elf.byteLength);
  const u32=i=>view.getUint32(i,true), u16=i=>view.getUint16(i,true);
  const section=i=>u32(32)+u16(46)*i;
  const names=u32(section(u16(50))+16);
  const decoder=new TextDecoder();
  const string=i=>decoder.decode(elf.subarray(i,elf.indexOf(0,i)));
  const map=new Uint32Array(flash/2);
  for(let i=0;i<u16(48);i++) {
    const header=section(i);
    if(string(names+u32(header))!=='.debug_line')continue;
    const start=u32(header+16), end=start+u32(header+20);
    for(let unit=start;unit<end;) {
      const next=unit+4+u32(unit);
      if(next>end || next<=unit+10)break;
      if(u16(unit+4)===2) parse(unit+10,unit+10+u32(unit+6),next);
      unit=next;
    }
  }
  return map;

  function parse(p,program,end) {
    const min=elf[p++], stmt=elf[p++], base=view.getInt8(p++), range=elf[p++], first=elf[p++];
    const lengths=p;
    p+=first-1;
    function leb(signed=false) {
      let x=0,shift=0,b;
      do {
        b=elf[p++];
        x|=(b&127)<<shift;
        shift+=7;
      } while(b&128);
      return signed && shift<32 && (b&64) ? x|(-1<<shift) : x;
    }
    function skipString() {while(p<program && elf[p++]){}}
    while(p<program && elf[p])skipString();
    p++;
    const files=[''];
    while(p<program && elf[p]) {
      files.push(string(p));
      skipString(); leb(); leb(); leb();
    }
    let file=1, line=1, pc=0, show=stmt;
    function emit() {
      if(show && line>0 && ['semafor.ino','muntatge.ino','melodia.ino','polsador.ino','serie.ino'].includes(files[file]?.split('/').pop()) && !(pc%2)) map[pc/2]=line;
    }
    p=program;
    while(p<end) {
      const op=elf[p++];
      if(op>=first) {
        pc+=Math.floor((op-first)/range)*min;
        line+=base+(op-first)%range;
        emit();
      } else if(op===0) {
        const len=leb(), stop=p+len, sub=elf[p++];
        if(sub===1){pc=0;line=file=1;show=stmt}
        if(sub===2)pc=len===3?u16(p):u32(p);
        p=stop;
      } else if(op===1)emit();
      else if(op===2)pc+=leb()*min;
      else if(op===3)line+=leb(true);
      else if(op===4)file=leb();
      else if(op===6)show=!show;
      else if(op===8)pc+=Math.floor((255-first)/range)*min;
      else if(op===9){pc+=u16(p);p+=2}
      else for(let j=0;j<elf[lengths+op-1];j++)leb();
    }
  }
}
