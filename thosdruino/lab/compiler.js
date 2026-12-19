// SPDX-License-Identifier: AGPL-3.0-only
import {dsHeader} from './ds18b20.js?v=uno-20261216-47';
import {header} from './dht.js?v=uno-20261216-15';
import { sketchLines } from './lines.js?v=uno-20261216-9';
import { createAvrGcc } from './gcc/src/index.js?v=uno-20261216-35';

// The only third-party request is constant and contains no sketch or student data.
const url='https://registry.npmjs.org/@silinx/avr-gcc/-/avr-gcc-0.1.0.tgz';
const expected='9d44d756603bb8695263be9bd00145111f678635f1921842b4ca4c0a044747f2';
async function verified(response) {
  if(!response?.ok)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from(hash,v=>v.toString(16).padStart(2,'0')).join('')===expected ? bytes : null;
}

async function archive() {
  let cache;
  try {
    cache=await caches.open('thosdruino-avr-gcc-v1');
    const stored=await verified(await cache.match(url));
    if(stored)return stored;
  } catch { /* Private browsing can restrict persistent storage. */ }
  let response;
  try {
    response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
  } catch {}
  if(!response?.ok)throw Error('No s’ha pogut descarregar AVR-GCC. Comprova la connexió i l’accés a registry.npmjs.org.');
  const bytes=await verified(response);
  if(!bytes)throw Error('La comprovació d’integritat d’AVR-GCC ha fallat.');
  try {await cache?.put(url,new Response(bytes))} catch {}
  return bytes;
}

// Read only regular package/dist files from the pinned, verified npm tarball.
async function toolchain() {
  const stream=new Blob([await archive()]).stream().pipeThrough(new DecompressionStream('gzip'));
  const tar=new Uint8Array(await new Response(stream).arrayBuffer());
  const files=new Map(), decoder=new TextDecoder();
  const field=(i,n)=>decoder.decode(tar.subarray(i,i+n)).split('\0')[0];
  for(let i=0;i+512<=tar.length && tar[i];) {
    const name=field(i,100), size=parseInt(field(i+124,12),8);
    if(!Number.isSafeInteger(size)||size<0||i+512+size>tar.length) throw Error('Paquet AVR-GCC incomplet.');
    if(name.startsWith('package/dist/') && [0,48].includes(tar[i+156])) {
      files.set(name.slice(13),tar.subarray(i+512,i+512+size));
    }
    i+=512+Math.ceil(size/512)*512;
  }
  return createAvrGcc({read:path=>files.get(path)});
}

// Only fetch the fixed, local AVR sources for programs that include Servo.h.
async function libraries(source) {
  if(!/^\s*#\s*include\s*[<"]Servo\.h[>"]/m.test(source))return {};
  const files=['Servo.h','avr/ServoTimers.h','avr/Servo.cpp'];
  return Object.fromEntries(await Promise.all(files.map(async name=>{
    const response=await fetch(new URL('./servo-1.3.0/'+name,import.meta.url),{mode:'same-origin'});
    if(!response.ok)throw Error('No s’ha pogut obrir la biblioteca local Servo.');
    return [name,await response.text()];
  })));
}

onmessage = async ({data}) => {
  try {
    // A tab opened before the guided editor sent the sketch as plain text.
    const source=typeof data==='string'?data:data?.source;
    if(typeof source!=='string')throw Error('No s’ha rebut el codi. Torna a obrir l’editor.');
    const result = await (await toolchain()).buildSketch({
      board:'arduino-uno', trace:!!data.trace, files:{...await libraries(source),'THOSDHT.h':header,'THOSDS18B20.h':dsHeader,[data.serial?'serie.ino':data.button?'polsador.ino':data.sound?'melodia.ino':data.guided?'semafor.ino':'muntatge.ino']:source}
    });
    if (!result.ok) throw Error(result.log || 'Error de compilació');
    if(!result.hex)throw Error('No s’ha generat el HEX. Torna a compilar el programa.');
    // Earlier compiler drivers return a valid HEX without exposing the ELF.
    // Debug metadata must never be required to execute that HEX.
    let lines=null;
    if(data.trace && result.elf?.byteLength) {
      try {lines=sketchLines(result.elf)}
      catch { /* Missing or unsupported debug sections disable stepping only. */ }
    }
    postMessage({hex:result.hex,lines});
  } catch (e) {
    postMessage({error: e.message});
  }
};
