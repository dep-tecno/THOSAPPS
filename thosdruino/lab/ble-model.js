import {suffix} from './ble.js?v=avr-72';

// Virtual device registers in the unused Mega extended I/O range, below
// SRAM (0x200). Only mapped for this lesson. Both sides use the same layout.
// The sketch creates the GATT attributes. The client never drives GPIO18.
const reg={SERVICE:0x160,ANNOUNCED:0x161,VISIBLE:0x162,LINK:0x163,
  COMMAND:0x164,STATUS:0x165,COMMAND_VALUE:0x166,STATUS_VALUE:0x167,NAME:0x168,SEEN:0x179};
const addresses=Object.entries(reg).map(([name,value])=>'BLE_'+name+'='+value).join(',');
const header=`#pragma once
#include <Arduino.h>
#include <string.h>
enum { ${addresses} };
static volatile byte *const bleIO = (volatile byte *) BLE_SERVICE;
static volatile byte &bleReg(int address) { return bleIO[address - BLE_SERVICE]; }
static bool bleMatch(const char *id, char last) {
  return strlen(id) == 36 && !strncasecmp(id,"b100000",7) && id[7] == last
      && !strcasecmp(id+8, "${suffix}");
}
class BLECharacteristic {
  int slot;
public:
  enum { PROPERTY_READ=2, PROPERTY_WRITE=8 };
  BLECharacteristic(int address):slot(address) {}
  String getValue() const {
    byte c = bleReg(slot);
    if (slot==BLE_COMMAND_VALUE && c) bleReg(BLE_SEEN)=1;
    return c ? String((char)c) : String("");
  }
  void setValue(const String &value) {
    bleReg(slot) = value.length() > 1 ? 255 : value[0];
  }
};
class BLEService {
  bool valid=false;
  BLECharacteristic command{BLE_COMMAND_VALUE}, status{BLE_STATUS_VALUE}, other{BLE_NAME+16};
public:
  void configure(const char *uuid) { valid=bleMatch(uuid,'1'); }
  BLECharacteristic *createCharacteristic(const char *uuid, uint32_t properties) {
    if (bleMatch(uuid,'2')) { bleReg(BLE_COMMAND)=properties; return &command; }
    if (bleMatch(uuid,'3')) { bleReg(BLE_STATUS)=properties; return &status; }
    return &other;
  }
  void start() { bleReg(BLE_SERVICE)=valid; }
};
class BLEAdvertising {
public:
  void addServiceUUID(const char *uuid) { bleReg(BLE_ANNOUNCED)=bleMatch(uuid,'1'); }
  void start() { if (!bleReg(BLE_LINK)) bleReg(BLE_VISIBLE)=1; }
};
class BLEServer {
  BLEService service;
public:
  BLEAdvertising advertising;
  BLEService *createService(const char *uuid) { service.configure(uuid); return &service; }
  uint32_t getConnectedCount() { return bleReg(BLE_LINK); }
  BLEAdvertising *getAdvertising() { return &advertising; }
  void startAdvertising() { advertising.start(); }
};
class BLEDevice {
public:
  static bool init(String name="") {
    for (byte i=0;i<16;++i) bleReg(BLE_NAME+i)=name[i];
    return true;
  }
  static BLEServer *createServer() { static BLEServer server; return &server; }
  static BLEAdvertising *getAdvertising() { return createServer()->getAdvertising(); }
  static void startAdvertising() { getAdvertising()->start(); }
};
`;
export const bleHeaders={'BLEDevice.h':header,'BLEServer.h':'#include <BLEDevice.h>',
  'BLEUtils.h':'#include <BLEDevice.h>','BLECharacteristic.h':'#include <BLEDevice.h>'};

export function attachBle(cpu){
  const mem=cpu.data;
  let event;
  function state(){
    const name=String.fromCharCode(...mem.subarray(reg.NAME,reg.NAME+16)).split('\0')[0];
    const visible=!!mem[reg.VISIBLE],connected=!!mem[reg.LINK];
    const service=!!(mem[reg.SERVICE]&&mem[reg.ANNOUNCED]);
    const read=!!(mem[reg.STATUS]&2),write=!!(mem[reg.COMMAND]&8);
    return {name,visible,connected,service,read,write,seen:!!mem[reg.SEEN]};
  }
  return {
    change(action){
      const {name,visible,connected,service,read,write}=state();
      if(action==='connect'&&visible&&name&&service&&!connected){
        mem[reg.VISIBLE]=0;
        mem[reg.LINK]=1;
      }else if(action==='disconnect'&&connected){
        mem[reg.LINK]=0;
      }else if(action==='read'&&connected&&read){
        event={action,value:mem[reg.STATUS_VALUE]?String.fromCharCode(mem[reg.STATUS_VALUE]):''};
        return;
      }else if(connected&&write&&['1','0','X'].includes(action)){
        mem[reg.SEEN]=0;
        mem[reg.COMMAND_VALUE]=action.charCodeAt(0);
      }else return;
      event={action};
    },
    sample(){
      const frame={...state(),event};
      event=null;
      return frame;
    }
  };
}
