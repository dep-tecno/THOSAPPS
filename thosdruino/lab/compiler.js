import {sleepHeaders} from './sleep-model.js?v=avr-74';
// SPDX-License-Identifier: AGPL-3.0-only
import {bleHeaders} from './ble-model.js?v=avr-72';
import {mqttHeaders} from './mqtt-model.js?v=avr-78';
import {wifiHeaders} from './wifi-model.js?v=avr-75';
import {pairHeaders} from './pair-adapter.js?v=avr-71';
import {dsHeader} from './ds18b20.js?v=uno-20261216-47';
import {header} from './dht.js?v=uno-20261216-15';
import {targetFor} from './targets.js?v=avr-53';
import { sketchLines } from './lines.js?v=avr-53';
import { createAvrGcc } from './gcc/src/index.js?v=avr-53';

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
async function toolchain(type) {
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
  if(type==='mega'){
    const response=await fetch(new URL('./gcc/mega.bin?v=avr-53',import.meta.url),{mode:'same-origin'});
    if(!response.ok)throw Error('Falten les biblioteques locals del Mega 2560.');
    const extra=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
    for(const [path,base64] of Object.entries(extra))files.set(path,Uint8Array.from(atob(base64),c=>c.charCodeAt(0)));
  }
  return createAvrGcc({read:path=>files.get(path)});
}

// Library paths are fixed and local. No part of the student's source enters a URL.
async function libraries(source) {
  const includes=new Set([...source.matchAll(/^\s*#\s*include\s*[<"]([^>"]+)[>"]/gm)].map(m=>m[1]));
  const files=[];
  const add=(folder,names)=>names.forEach(name=>files.push([folder,name]));
  if(includes.has('DHT.h'))add('DHT_sensor_library-1.4.7',['DHT.h','DHT.cpp']);
  if(includes.has('Servo.h'))add('servo-1.3.0',['Servo.h','avr/ServoTimers.h','avr/Servo.cpp']);
  if(includes.has('SoftwareSerial.h'))
    add('communications/SoftwareSerial-1.0',['SoftwareSerial.h','SoftwareSerial.cpp']);
  if(['IRremote.hpp','IRremote.h','TinyIRReceiver.hpp','TinyIRSender.hpp'].some(name=>includes.has(name)))
    add('communications/IRremote-4.6.1',[
    'IRFeedbackLED.hpp','IRProtocol.h','IRProtocol.hpp','IRReceive.hpp',
    'IRSend.hpp','IRVersion.h','IRremote.h','IRremote.hpp',
    'IRremoteInt.h','LocalDebugLevelEnd.h','LocalDebugLevelStart.h','LongUnion.h',
    'TinyIR.h','TinyIRReceiver.hpp','TinyIRSender.hpp','digitalWriteFast.h',
    'ir_BangOlufsen.hpp','ir_BoseWave.hpp','ir_Denon.hpp','ir_DistanceWidthProtocol.hpp',
    'ir_FAST.hpp','ir_JVC.hpp','ir_Kaseikyo.hpp','ir_LG.hpp',
    'ir_Lego.hpp','ir_MagiQuest.hpp','ir_NEC.hpp','ir_OpenLASIR.hpp',
    'ir_Others.hpp','ir_Pronto.hpp','ir_RC5_RC6.hpp','ir_Samsung.hpp',
    'ir_Sony.hpp','private/IRTimer.hpp'
    ]);
  if(includes.has('LiquidCrystal.h'))
    add('displays/LiquidCrystal-1.0.7',['LiquidCrystal.h','LiquidCrystal.cpp']);
  if(includes.has('Adafruit_SSD1306.h')||includes.has('Adafruit_GFX.h')){
    add('displays/Adafruit_GFX_Library-1.12.4',['Adafruit_GFX.h','Adafruit_GFX.cpp','gfxfont.h','glcdfont.c']);
    add('displays/Adafruit_BusIO-1.17.4',['Adafruit_I2CDevice.h','Adafruit_SPIDevice.h']);
  }
  if(includes.has('Adafruit_SSD1306.h'))
    add('displays/Adafruit_SSD1306-2.5.15',['Adafruit_SSD1306.h','Adafruit_SSD1306.cpp','splash.h']);
  return Object.fromEntries(await Promise.all(files.map(async ([folder,name])=>{
    const response=await fetch(new URL('./'+folder+'/'+name,import.meta.url),{mode:'same-origin'});
    if(!response.ok)throw Error('No s’ha pogut obrir el fitxer local '+name+'.');
    return [name,await response.text()];
  })));
}

async function compile(data) {
    // A tab opened before the guided editor sent the sketch as plain text.
    const source=typeof data==='string'?data:data?.source;
    if(typeof source!=='string')throw Error('No s’ha rebut el codi. Torna a obrir l’editor.');
    const type=data.type??'uno',target=targetFor(type);
    // A separate first tab keeps the student's .ino and its line numbers intact.
    // Only the guided GPIO34 circuit connects to the virtual 12-bit ADC.
    const adapter=data.dimmer&&type==='mega'&&data.guided?
      {'00-gpio.ino':'#define analogRead(pin) ((pin) == 34 ? analogRead(A0) : 0)'}:{};
    if(data.sleep&&data.guided&&type==='mega')Object.assign(adapter,sleepHeaders);
    if(data.ble&&data.guided&&type==='mega')Object.assign(adapter,bleHeaders);
    if(data.pair&&data.guided&&type==='mega')Object.assign(adapter,data.mqtt?mqttHeaders:data.wifi?wifiHeaders:pairHeaders);
    const libs=await libraries(source);
    // Compare the OLED RAM with the same classic ASCII glyphs used by GFX.
    const font=data.desktop&&libs['glcdfont.c']?
      Uint8Array.from(libs['glcdfont.c'].split('PROGMEM = {')[1].match(/0x[0-9a-f]{2}/gi).slice(0,640),Number):null;
    const result = await (await toolchain(type)).buildSketch({
      board:'arduino-'+type, trace:!!data.trace, files:{...adapter,...libs,'THOSDHT.h':header,'THOSDS18B20.h':dsHeader,[data.serial?'serie.ino':data.button?'polsador.ino':data.sound?'melodia.ino':data.guided?'semafor.ino':'muntatge.ino']:source}
    });
    if (!result.ok) throw Error(result.log || 'Error de compilació');
    if(!result.hex)throw Error('No s’ha generat el HEX. Torna a compilar el programa.');
    // Earlier compiler drivers return a valid HEX without exposing the ELF.
    // Debug metadata must never be required to execute that HEX.
    let lines=null;
    if(data.trace && result.elf?.byteLength) {
      try {lines=sketchLines(result.elf,target.flash)}
      catch { /* Missing or unsupported debug sections disable stepping only. */ }
    }
    return {hex:result.hex,lines,type,font};
}

onmessage = async ({data}) => {
  let side;
  try {
    if(data.pair)side='A';
    const result=await compile(data);
    if(data.pair){
      side='B';
      result.peer=await compile({...data,source:data.codeB,dimmer:!!data.grow});
      if(data.iot){
        side='C';
        result.third=await compile({...data,source:data.codeC});
      }
    }
    postMessage(result);
  } catch (e) {
    postMessage({side,error: e.message});
  }
};
