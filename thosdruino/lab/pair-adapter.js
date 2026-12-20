// Local, deliberately small Arduino-ESP32 API subset for the two virtual Megas.
// Private USART3 transports the destination, channel and payload to the worker.
// None of this adapter is included in the exported sketches.
export const pairHeaders={
  'WiFi.h':`#pragma once
#include <Arduino.h>
enum { WIFI_STA = 1, WIFI_IF_STA = 0, WIFI_IF_AP = 1 };
struct Station {
  bool enabled = false;
  bool started() { return enabled; }
};
struct LessonWiFi {
  Station STA;
  byte channel = 1;
  bool mode(int m) { return STA.enabled = (m == WIFI_STA); }
  int setChannel(byte n) { channel = n; return 0; }
};
static LessonWiFi WiFi;
`,
  'ESP32_NOW_Serial.h':`#pragma once
#include <WiFi.h>
class ESP_NOW_Serial_Class {
  const byte *dest;
  byte channel, iface;
  bool ready = false;
public:
  ESP_NOW_Serial_Class(const byte *mac, byte ch, byte inter = WIFI_IF_AP)
    : dest(mac),channel(ch),iface(inter) {}
  bool begin(unsigned long = 0) {
    if (ready) return true;
    Serial3.begin(115200);
    Serial3.write(dest,6);
    Serial3.write(channel);
    Serial3.write(WiFi.channel);
    ready = WiFi.STA.started() && iface == WIFI_IF_STA && WiFi.channel == channel;
    Serial3.write(byte(ready));
    return ready;
  }
  size_t write(uint8_t c) { return ready ? Serial3.write(c) : 0; }
  int available() { return ready ? Serial3.available() : 0; }
  int read() { return ready ? Serial3.read() : -1; }
};
`
};
