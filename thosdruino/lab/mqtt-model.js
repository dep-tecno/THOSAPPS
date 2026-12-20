import {wifiHeaders,netRegisters as net} from './wifi-model.js?v=avr-78';

// Small PubSubClient-compatible interface for this lesson. Reuse WiFi.begin,
// then exchange commands with the broker in the Mega's unused extended I/O.
// No sockets, third-party client code or network credentials leave the worker.
const reg={command:0x1a5,result:0x1a6,connected:0x1a7,topic:0x1a8,payload:0x1ca};
const registers=Object.entries(reg).map(([k,v])=>'MQ_'+k+'='+v).join(',');
export const mqttHeaders={
  'WiFi.h':wifiHeaders['WiFi.h']+'\nclass WiFiClient {};\n',
  'PubSubClient.h':`#pragma once
#include <WiFi.h>
enum { ${registers} };
class PubSubClient {
  bool server=false;
  void (*callback)(char*,byte*,unsigned int)=nullptr;
  bool call(byte cmd,const char *topic="",const char *payload="") {
    if (!topic || !payload || strlen(topic)>32 || strlen(payload)>16) return false;
    for (byte i=0;i<=strlen(topic);i++) netReg(MQ_topic+i)=topic[i];
    for (byte i=0;i<=strlen(payload);i++) netReg(MQ_payload+i)=payload[i];
    netReg(MQ_command)=cmd;
    return netReg(MQ_result);
  }
public:
  PubSubClient(WiFiClient&) {}
  PubSubClient& setServer(IPAddress ip,uint16_t port) {
    server=ip==IPAddress(192,168,4,2) && port==1883;
    return *this;
  }
  PubSubClient& setCallback(void (*fn)(char*,byte*,unsigned int)) {
    callback=fn;
    return *this;
  }
  bool connected() { return netReg(MQ_connected); }
  bool connect(const char *id) { return server && call(1,id); }
  bool subscribe(const char *filter) { return connected() && call(2,filter); }
  bool publish(const char *topic,const char *payload) { return connected() && call(3,topic,payload); }
  bool loop() {
    if (!connected()) return false;
    if (callback && call(4)) {
      char topic[33];
      byte data[17];
      for (byte i=0;i<33;i++) topic[i]=netReg(MQ_topic+i);
      for (byte i=0;i<17;i++) data[i]=netReg(MQ_payload+i);
      callback(topic,data,strlen((char*)data));
    }
    return true;
  }
};
`
};

export function matches(filter,topic){
  const parts=topic.split('/'),tokens=filter.split('/');
  return parts.length===tokens.length&&tokens.every((t,i)=>t==='+'||t===parts[i]);
}

// One in-memory broker per simulation. Only live QoS 0 messages, no retention.
export function mqttNetwork(a,b,event,PinState){
  const pins=[19,18,4].map(n=>b.pins[n]);
  let pressed=0,muted=false,problem='';
  function buttons(){
    pins.forEach(({port,bit},i)=>port.setPin(bit,!(pressed&(1<<i))));
  }
  buttons();
  const clients=[a,b].map(({cpu},i)=>({cpu,side:i?'B':'A',filters:new Set(),queue:[]}));
  for(const client of clients){
    const {cpu,side,filters,queue}=client,m=cpu.data;
    const read=(addr,max)=>String.fromCharCode(...m.subarray(addr,addr+max)).split('\0')[0];
    const put=(addr,s)=>m.set([...s].map(c=>c.charCodeAt(0)).concat(0),addr);
    cpu.writeHooks[net.join]=()=>{
      m[net.link]=Number(m[net.mode]===1&&read(net.ssid,33)==='THOS-LAB'&&read(net.key,64)==='practica');
      if(!m[net.link])problem='Revisa el nom i la clau de la xarxa de prova a '+side+'.';
      return true;
    };
    cpu.writeHooks[reg.command]=cmd=>{
      m[reg.result]=0;
      if(!m[net.link])return true;
      if(cmd===4){
        if(queue.length){
          const {topic,value}=queue.shift();
          put(reg.topic,topic);
          put(reg.payload,value);
          m[reg.result]=1;
          event('delivery',{side,topic,value});
        }
        return true;
      }
      const topic=read(reg.topic,33);
      if(!topic)return true;
      if(cmd===1){
        if(clients.some(c=>c!==client&&c.id===topic)){
          problem='Tria identificadors MQTT diferents per a A i B.';
          return true;
        }
        client.id=topic;
        m[reg.connected]=1;
      }else if(!client.id)return true;
      else if(cmd===2){
        if(topic.includes('#')||topic.split('/').some(s=>s.includes('+')&&s!=='+'))return true;
        filters.add(topic);
      }else if(cmd===3){
        if(/[+#]/.test(topic))return true;
        const value=read(reg.payload,17);
        const lost=muted&&topic==='edifici/aula';
        event('publish',{side,topic,value,pressed},!lost);
        if(!lost)for(const peer of clients){
          if([...peer.filters].some(f=>matches(f,topic))&&peer.queue.length<8)
            peer.queue.push({topic,value});
        }
      }else return true;
      m[reg.result]=1;
      return true;
    };
  }
  return {
    change({mask,silence}){
      if(mask!=null){pressed=mask;buttons()}
      if(silence!=null)muted=silence;
      event('rooms',{pressed,muted});
    },
    sample:()=>({pressed,muted,problem,ready:clients.every(c=>c.id),
      filters:[...clients[0].filters],pullups:pins.map(({port,bit})=>port.pinState(bit)===PinState.InputPullUp)})
  };
}
