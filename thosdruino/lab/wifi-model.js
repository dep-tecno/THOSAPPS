// Teaching adapter for two Mega CPUs. Map only the exercise's Wi-Fi and UDP
// registers in unused extended I/O, below SRAM. No browser network operations.
const R={mode:0x140,join:0x141,link:0x142,autoJoin:0x143,ssid:0x144,key:0x165,
  port:0x1a5,dest:0x1a7,ip:0x1a9,tx:0x1aa,send:0x1ba,rx:0x1bb,size:0x1cb,read:0x1cc};
export {R as netRegisters};
const addresses=Object.entries(R).map(([k,v])=>'NET_'+k+'='+v).join(',');
const wifi=`#pragma once
#include <Arduino.h>
#include <IPAddress.h>
#include <string.h>
enum { ${addresses} };
enum { WIFI_STA=1, WIFI_AP=2, WL_CONNECTED=3, WL_DISCONNECTED=6 };
static volatile byte *const netIO = (volatile byte *)NET_mode;
static volatile byte &netReg(int address) { return netIO[address-NET_mode]; }
static void netPort(int address, uint16_t p) {
  netReg(address)=lowByte(p);
  netReg(address+1)=highByte(p);
}
class LessonWiFi {
  bool configure(byte role,const char *name,const char *key) {
    if (!name || !*name || strlen(name)>32 || !key || strlen(key)<8 || strlen(key)>63) return false;
    if (netReg(NET_mode) && netReg(NET_mode)!=role) return false;
    for (int i=0;i<=int(strlen(name));i++) netReg(NET_ssid+i)=name[i];
    for (int i=0;i<=int(strlen(key));i++) netReg(NET_key+i)=key[i];
    netReg(NET_mode)=role;
    netReg(NET_join)=1;
    return true;
  }
public:
  bool mode(byte role) { netReg(NET_mode)=role; return true; }
  bool softAP(const char *name, const char *key) { return configure(WIFI_AP,name,key); }
  byte softAPgetStationNum() { return netReg(NET_link); }
  byte begin(const char *name, const char *key) { configure(WIFI_STA,name,key); return status(); }
  byte status() { return netReg(NET_link)?WL_CONNECTED:WL_DISCONNECTED; }
  bool setAutoReconnect(bool enabled) { netReg(NET_autoJoin)=enabled; return true; }
  bool reconnect() { netReg(NET_join)=1; return true; }
  IPAddress gatewayIP() { return IPAddress(192,168,4,1); }
};
static LessonWiFi WiFi;
`;
const udp=`#pragma once
#include <WiFi.h>
class WiFiUDP {
  byte used=0;
  bool open=false;
public:
  uint8_t begin(uint16_t port) { netPort(NET_port,port); return port!=0; }
  void stop() { netPort(NET_port,0); open=false; }
  int beginPacket(IPAddress ip, uint16_t port) {
    used=0;
    netPort(NET_dest,port);
    netReg(NET_ip)=ip==WiFi.gatewayIP();
    return open=netReg(NET_link)!=0;
  }
  size_t write(uint8_t value) {
    if (!open || used>=16 || netReg(NET_send)) return 0;
    netReg(NET_tx+used++)=value;
    return 1;
  }
  int endPacket() {
    if (!open || !used || netReg(NET_send)) return 0;
    netReg(NET_send)=used;
    open=false;
    return 1;
  }
  int parsePacket() { return available(); }
  int available() { return netReg(NET_size)-netReg(NET_read); }
  int read() {
    if (available()<=0) return -1;
    return netReg(NET_rx+netReg(NET_read)++);
  }
};
`;
export const wifiHeaders={'WiFi.h':wifi,'WiFiUdp.h':udp};

// The access point receives unicast datagrams from one station. Exchange
// configuration locally and never include the passphrase in UI messages.
export function localNetwork(ap,sta,sensor,event,enqueue){
  const a=ap.cpu.data,b=sta.cpu.data;
  const port=(m,addr)=>m[addr]+256*m[addr+1];
  function same(start,max){
    for(let i=0;i<=max;i++){
      if(a[start+i]!==b[start+i])return false;
      if(!a[start+i])return i>0;
    }
    return false;
  }
  let online=true,linked=false,problem='',last,copy=false;
  function link(value){
    linked=value;
    a[R.link]=b[R.link]=Number(value);
    if(!value)last=null;
    event('connection',value);
  }
  function change({coverage,duplicate,climate}){
    if(climate)sensor.set(climate);
    if(duplicate&&linked&&last)copy=true;
    if(coverage!==undefined&&coverage!==online){
      online=coverage;
      event('coverage',online);
      if(!online){
        link(false);
        b[R.join]=0;
        copy=false;
      }
    }
  }
  function deliver(bytes,repeat){
    if(enqueue)return enqueue(bytes);
    if(a[R.read]<a[R.size]){problem='A encara no ha llegit el paquet anterior.';return}
    a.set(bytes,R.rx);
    a[R.read]=0;
    a[R.size]=bytes.length;
    event('packet',{bytes,repeat,reading:sensor.get()});
    if(!repeat)last=bytes;
  }
  function sample(){
    const ready=a[R.mode]===2&&!!a[R.join]&&b[R.mode]===1&&!!b[R.ssid];
    const match=ready&&same(R.ssid,32)&&same(R.key,63);
    if(!linked&&ready&&(b[R.join]||b[R.autoJoin])){
      if(!match)problem='El nom o la clau no coincideixen a les dues plaques.';
      if(online&&match)link(true);
      b[R.join]=0;
    }
    if(copy&&last&&a[R.read]===a[R.size]){
      deliver(last,true);
      copy=false;
      return {online,linked,problem};
    }
    if(b[R.send]){
      if(linked){
        if(!b[R.ip])problem='Envia el paquet a la passarel·la de l’estació.';
        else if(port(a,R.port)!==4210||port(b,R.dest)!==4210)problem='Revisa el port UDP 4210 a les dues plaques.';
        else deliver(Array.from(b.subarray(R.tx,R.tx+Math.min(b[R.send],16))),false);
      }
      b[R.send]=0;
    }
    return {online,linked,problem};
  }
  return {change,sample};
}

// A single access point, two independently programmed stations. Serialize
// simultaneous UDP arrivals until the sketch has consumed the previous one.
export function classroomNetwork(ap,stations,event){
  const a=ap.cpu.data,queue=[],muted=[false,false];
  let overflow=false;
  const links=stations.map(({unit,sensor},index)=>{
    sensor.set({temp:index?26:22,rh:50});
    return localNetwork(ap,unit,sensor,()=>{},bytes=>{
      if(muted[index])return;
      if(queue.length>=8){overflow=true;return}
      queue.push({index,bytes,reading:sensor.get()});
    });
  });
  return {
    change({index,temp,mute}){
      if(temp!=null)links[index].change({climate:{temp,rh:50}});
      if(mute!=null)muted[index]=mute;
    },
    sample(){
      const states=links.map(link=>link.sample());
      const linked=states.map(s=>s.linked);
      a[R.link]=linked.filter(Boolean).length;
      if(queue.length&&a[R.read]===a[R.size]){
        const packet=queue.shift();
        a.set(packet.bytes,R.rx);
        a[R.read]=0;
        a[R.size]=packet.bytes.length;
        event('node',packet);
      }
      const errors=states.map((s,i)=>s.problem&&('BC'[i]+' · '+s.problem));
      return {linked,muted,problem:errors.find(Boolean)||(overflow?'La central no buida els paquets. Revisa udp.read().':'')};
    }
  };
}
