// Reproduce the local ATmega2560 supplement from the three pinned archives.
// Usage: node build-mega.mjs silinx.tgz avr-toolchain.tar.bz2 avr-core.tar.bz2
import {createAvrGcc} from '../lab/gcc/src/index.js';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const [wasm,tools,core]=process.argv.slice(2).map(p=>resolve(p));
for(const [file,hash] of [
  [wasm,'9d44d756603bb8695263be9bd00145111f678635f1921842b4ca4c0a044747f2'],
  [tools,'bd8c37f6952a2130ac9ee32c53f6a660feb79bee8353c8e289eb60fdcefed91e'],
  [core,'a234c2a43dcd01ce54be665806f183b8e6ec4e966d2e3e0c3358b63023d6390c']
])if(createHash('sha256').update(readFileSync(file)).digest('hex')!==hash)throw Error('Incorrect archive '+file);

const dir=mkdtempSync(join(tmpdir(),'thos-avr6-'));
try{
  const extract=(file,...names)=>execFileSync('tar',['-xf',file,'-C',dir,...names]);
  extract(wasm,'package/dist');
  const files={
    'arduino/variants/mega/pins_arduino.h':'ArduinoCore-avr-1.8.8/variants/mega/pins_arduino.h',
    'sysroot/gcc/lib/libgcc.a':'avr/lib/gcc/avr/7.3.0/avr6/libgcc.a',
    'sysroot/ldscripts/avr6.x':'avr/avr/lib/ldscripts/avr6.x'
  };
  for(const name of ['iom2560.h','iomxx0_1.h'])files['sysroot/avr/include/avr/'+name]='avr/avr/include/avr/'+name;
  for(const name of ['libatmega2560.a','crtatmega2560.o','libc.a','libm.a'])files['sysroot/avr/lib/'+name]='avr/avr/lib/avr6/'+name;
  extract(core,Object.values(files)[0]);
  extract(tools,...Object.values(files).slice(1));
  const dist=join(dir,'package','dist');
  const extra=Object.fromEntries(Object.entries(files).map(([k,v])=>[k,readFileSync(join(dir,v))]));
  const list=JSON.parse(readFileSync(join(dist,'manifest.json'))).files;
  extra['manifest.json']=Buffer.from(JSON.stringify({files:[...new Set([...list,...Object.keys(extra)])]}));
  const gcc=await createAvrGcc({read:p=>extra[p]||readFileSync(join(dist,p))});
  for(const lib of ['core','Wire','SPI']){
    const prefix=lib==='core'?'arduino/core/':'arduino/libraries/'+lib+'/src/';
    const objects={};
    for(const src of list.filter(p=>p.startsWith(prefix)&&/\.(cpp|c|S)$/.test(p))){
      const name=src.split('/').pop(),obj=name+'.o';
      const result=await gcc.compile(name,obj,{[name]:readFileSync(join(dist,src))},{board:'arduino-mega'});
      if(!result.ok)throw Error(name+' '+result.log);
      objects[obj]=result.work[obj];
    }
    const result=await gcc.run('ar',['rcsD',lib+'.a',...Object.keys(objects)],objects);
    if(result.code!==0)throw Error(result.log);
    extra['arduino/lib/'+lib+'.a']=result.work[lib+'.a'];
  }
  const check=await gcc.buildSketch({board:'arduino-mega',files:{'test.ino':'#include <Wire.h>\n#include <SPI.h>\nvoid setup(){Serial.begin(9600); Wire.begin(); SPI.begin();pinMode(53,OUTPUT);}\nvoid loop(){digitalWrite(53,HIGH);delay(10);Serial.println(analogRead(A15));}'}});
  if(!check.ok)throw Error(check.log);
  console.log(check.log);
  const bundle=Object.fromEntries(Object.entries(extra).map(([k,b])=>[k,Buffer.from(b).toString('base64')]));
  writeFileSync(new URL('../lab/gcc/mega.bin',import.meta.url),gzipSync(JSON.stringify(bundle),{level:9}));
}finally{rmSync(dir,{recursive:true,force:true})}
