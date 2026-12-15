# THOSDRUINO · LABS I

Obriu [l’entrada](../thosdruino.html) o [l’aplicació directa](index.html) en Chrome d’escriptori, per HTTPS o amb un servidor estàtic a localhost. Els mòduls i els Workers necessiten aquest origen. Per provar-ho des de l’arrel del repositori podeu usar `python -m http.server 8742 --bind 127.0.0.1` i obrir http://127.0.0.1:8742/thosdruino.html. No hi ha cap servei de compilació.

## A l’aula

1. A **Quadern**, creeu un quadern amb nom o àlies i grup opcional, o obriu un fitxer .thosdruino. Trieu LABS I i la primera part. LABS II queda reservat.
2. Prepareu les peces sense cables, feu servir el vostre muntatge o consulteu l’exemple. El semàfor del laboratori és el mòdul amb limitació de corrent incorporada i massa comuna. Connecteu GND, R a D2, Y a D3 i G a D4 segons la part. Amb un LED discret cal resistència en sèrie.
3. A **Programa**, editeu el codi i premeu **Simula**. La finestra es recull. Observeu el circuit, torneu al codi o atureu-lo. Les parts 1 i 3 accepten parpelleigs amb fases de 100 a 3.000 ms. La 2 demana alternança cada segon i la 4 demana vermell, verd i groc durant 3, 3 i 1 segons, amb un marge del 10 %. Es comprova un cicle complet al mòdul connectat als pins indicats. L’exemple també permet assolir la marca. És un registre de pràctica editable, sense autenticació.
4. Si el programa s’ha simulat, **Carrega a l’Arduino** obre el selector. Trieu només l’Uno R3 del laboratori. La càrrega substitueix el programa anterior de la placa. Cap comprovació de programari certifica el muntatge físic. Una edició invalida el binari. Si falta Web Serial podeu descarregar el HEX.
5. Cada part conserva codi i circuit propis. La primera vegada que es visita una altra part s’aprofita el muntatge actual. **Desa el quadern** descarrega totes les parts i el progrés. La còpia automàtica del quadern dura la sessió de la pestanya. Tanqueu el quadern en ordinadors compartits. En mode lliure es mantenen el JSON de circuit, el desament local original i el codi local per part. Els fitxers no desen cap binari ni autorització de port.

## Implementació i proves

El Worker de compilació rep el text de l’únic .ino i compila al navegador. El primer cop descarrega el paquet fixat de 9,8 MB des de registry.npmjs.org amb un GET sense credencials, referent ni dades del programa. Verifica SHA-256 i el desa a Cache Storage quan està disponible. Si es buida la memòria cau, cal tornar a tenir accés al registre. El HEX validat genera una sola imatge de memòria. El Worker d’AVR8js en rep una còpia i mostra les sortides a 16 MHz, amb mostreig visual aproximat de 4 ms. L’emulació pot alentir-se en ordinadors poc potents. El model comprova unions de protoboard, polaritat, una resistència per al LED discret i GND. No calcula intensitats. Es mantenen les altres plaques per dibuixar.

Web Serial usa STK500v1 a 115200 baud, comprova la signatura ATmega328P, escriu pàgines de 128 bytes, rellegeix i compara abans de sortir del bootloader. La signatura identifica el xip. Cal seleccionar la placa correcta.

Amb Chrome i playwright-core disponibles, feu `npm pack --ignore-scripts @silinx/avr-gcc@0.1.0` en una carpeta temporal i definiu AVR_TGZ amb la ruta absoluta del .tgz. Executeu `node thosdruino/tests/lab.cjs` des de l’arrel. Les peticions de prova es resolen des de fitxers locals. La prova física pendent és comparar el ritme del mateix HEX al simulador i a l’Uno, incloent-hi el reinici USB i la selecció real de port.

## Dependències locals i redistribució

- [avr8js 0.21.1](https://github.com/wokwi/avr8js) · MIT. [Llicència](lab/avr8js.LICENSE). Paquet ESM agrupat amb esbuild a partir de CPU, avrInstruction, AVRIOPort, PinState, portBConfig, portDConfig, AVRTimer i timer0/1/2Config.
- [@silinx/avr-gcc 0.1.0](https://www.npmjs.com/package/@silinx/avr-gcc/v/0.1.0) amb el controlador i els avisos a lab/gcc. El controlador JS i el Worker de compilació estan sota [AGPL-3.0-only](lab/AGPL-3.0.txt). AVR-GCC 7.3.0 i binutils 2.26 sota GPL, libgcc amb excepció d’execució, avr-libc 2.0.0 sota BSD i Arduino AVR Core 1.8.8 sota LGPL. Inclou el [manifest de fonts i llicències](lab/gcc/dist/LICENSES/SOURCES.md) i les sumes SHA-256 del paquet. Sense LTO.
- El repositori no distribueix els binaris de la cadena de compilació. El [Worker independent](lab/compiler.js) i el [controlador](lab/gcc/src/index.js) es distribueixen en codi font amb la llicència AGPL indicada. Les llicències específiques d’aquests fitxers i de les dependències prevalen sobre l’avís general del repositori.

Referències de disseny consultades · [Arduino Web](https://github.com/Shubin123/arduino-web), [Arduino Web Uploader](https://github.com/dbuezas/arduino-web-uploader), [Web Serial](https://developer.chrome.com/docs/capabilities/serial/).
