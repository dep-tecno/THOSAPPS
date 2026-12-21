import {mountGpio} from './gpio.js?v=avr-79';
import {mountComparator} from './comparator.js?v=avr-65';
import {mountMux} from './mux.js?v=avr-64';
import {mountMemory} from './memory.js?v=avr-63';
import {mountConversion} from './conversion.js?v=avr-62';
import {mountClock} from './clock.js?v=avr-61';
import {mountShift} from './shift.js?v=avr-64';
import {mountCoding} from './coding.js?v=avr-59';
import {mountDigit} from './digits.js?v=avr-58';
import {mountGates} from './gates.js?v=avr-58';
import {switchedLEDs,rcCircuit} from './discretes.js?v=avr-54';
import {targets,targetFor,pinName,pinNumber} from './targets.js?v=avr-53';
import {logicWiring,logicOutputs} from './ic-wiring.js?v=avr-65';
import {sensors} from './sensors.js?v=avr-53';

export function selectedBoard() {
  const boards=state.boards.filter(b=>!['mb102','proto830','proto400'].includes(b.type));
  return boards.length===1 && Object.hasOwn(targets,boards[0].type) ? boards[0] : null;
}

export function uno(){
  const board=selectedBoard();
  return board?.type==='uno'?board:null;
}

// Collapse ideal conductors, keeping resistors as distinct edges.
// The guided GPIO exercise runs portable Arduino C++ on a virtual Mega.
// Keep both ESP32s out of selectedBoard() and the AVR upload targets.
export const isGpioBoard=board=>board?.type==='esp32'||board?.type==='esp32v1';
function network(board,contacts=[]) {
  const gpio=isGpioBoard(board);
  const target=targetFor(gpio?'mega':board.type);
  const nets=new Map();
  function root(key) {
    if (!nets.has(key)) return key;
    const value=root(nets.get(key));
    nets.set(key,value);
    return value;
  }
  const net=e=>root(electricalTerminal(state.boards,e).key);
  for(const {from,to} of [...state.wires,...mountedConnections(),...buttonConnections(state.components)]) {
    const a=net(from),b=net(to);
    if(a!==b) nets.set(a,b);
  }
  const pin=(c,pin)=>net({kind:'comp',id:c.id,pin});
  for(const {id,contact} of contacts){
    const common=pin({id},'COM'),switched=pin({id},contact);
    if(common!==switched)nets.set(common,switched);
  }
  const serial=board.type==='mega'?{RX0:'D0',TX0:'D1',RX1:'D19',TX1:'D18',RX2:'D17',TX2:'D16',RX3:'D15',TX3:'D14',SDA:'D20',SCL:'D21'}:
      {RX0:'D0',TX1:'D1',RX:'D0',TX:'D1'};
  const terminals=new Map();
  for(const {id,net:alias} of BOARDS[board.type].pins) {
    const n=net({kind:'board',id:board.id,pin:id});
    const key=(alias||id).replace(/^~/,'');
    // ESP32 Wire defaults (21/22) feed the emulated Mega's SDA/SCL (20/21).
    const signal=gpio?(key==='IO21'?'D20':key==='IO22'?'D21':key.replace(/^IO(4|18|19)$/,'D$1')):serial[key]||key;
    const label=pinRole(key)==='gnd'?'GND':signal;
    if(!terminals.has(n)) terminals.set(n,new Set());
    terminals.get(n).add(label);
  }
  const single=n=>terminals.get(n)?.size===1 ? [...terminals.get(n)][0] : '';
  const resistors=state.components.filter(c=>c.type==='resistor').map(c=>[pin(c,'1'),pin(c,'2')]);
  function through(n) {
    if(terminals.has(n)) return null;
    const paths=resistors.filter(pair=>pair.includes(n));
    return paths.length===1 ? paths[0].find(x=>x!==n) : null;
  }
  const external=new Set(state.components.filter(c=>c.type==='supply5'&&single(pin(c,'GND'))==='GND')
    .map(c=>pin(c,'5V')).filter(n=>!terminals.has(n)));
  return {net,pin,single,terminals,resistors,through,external,target,esp32:gpio};
}

function lampPaths({pin,single,through,target},allowSupply=false,drivers=new Map(),routes=new Map()) {
  const result=[];
  for(const c of state.components) {
    const module=c.type==='traffic-light';
    const digit=c.type==='5161as';
    if(!module&&!digit && !/^led(-red|-green|-blue)?$/.test(c.type)) continue;
    const k=pin(c,digit?'3':module?'GND':'K');
    const channels=digit?COMPS[c.type].pins.filter(p=>p.signal!=='K'):
      [...(module?'RYG':'A')].map(id=>({id,signal:id}));
    for(const {id,signal:channel} of channels) {
      const a=pin(c,id);
      if(a===k) continue;
      const direct=single(k)==='GND';
      const drive=direct ? (module && (single(a)||drivers.has(a)) ? a : through(a)) :
        (!module&&!digit && single(through(k))==='GND' ? a : null);
      const route=routes.get(c.id);
      if(route===null)continue;
      const chip=route?undefined:drivers.get(drive);
      const label=route?.label||chip?.label||single(drive);
      const number=route?.number??(allowSupply&&label==='5V'?-1:pinNumber(label,target));
      if(number===null&&!chip)continue;
      // Only the Uno notebook grader needs a 32-bit mask.
      const bit=chip||number<0||number>=20?0:1<<number;
      const element=document.querySelector('#comp-'+c.id+' [data-lamp="'+channel+'"]');
      const color=digit?'red':({R:'red',Y:'gold',G:'lime'})[channel]||c.ledColor||c.type.split('-')[1]||'red';
      if(element) result.push({element,bit,color,label,channel,component:c,chip,number});
    }
  }
  return result;
}

// Pin numbers come exclusively from the electrical nets, never from the sketch.
// "sources" drive the selected board. Multiple consumers of one output are allowed.
function freeDevices(wiring,components) {
  const {pin,single,terminals,resistors,external,through,target}=wiring;
  const gpioNumber=label=>pinNumber(label,target);
  const devices=[],diagnostics=[],sources=new Map();
  const report=(c,reason,l='warn')=>diagnostics.push({l,m:label(c)+' · '+reason.replaceAll('A0–A5','A0–A'+(target.analog-1)),components:[c.id]});
  const rail=(c,p)=>single(pin(c,p));
  const gpio=(c,p)=>gpioNumber(rail(c,p));
  const adc=(c,p)=>pinNumber(rail(c,p),target,true);
  const lightPin=(c,p)=>gpioNumber(single(through(pin(c,p))));
  const drivers=components.filter(c=>['l298n','l298n2'].includes(c.type) &&
    external.has(pin(c,'VS')) && rail(c,'GND')==='GND' && (rail(c,'5V')==='5V'||wiring.esp32&&external.has(pin(c,'5V'))));
  const label=c=>COMPS[c.type].label;
  const {routes,parts}=switchedLEDs(wiring,components,report);
  const logic=logicWiring(wiring,components,report,target);
  for(const d of logic.devices){
    devices.push(d);
    for(const key of d.driven||[]){
      const n=d.pins[key];
      if(!sources.has(n))sources.set(n,[]);
      sources.get(n).push(d);
    }
  }
  const usedDrivers=new Set();
  const contrasts=new Map();
  for(const lcd of components.filter(c=>c.type==='lcd')){
    const pot=components.find(c=>c.type==='pot'&&pin(c,'W')===pin(lcd,'V0')&&
      [rail(c,'V'),rail(c,'G')].sort().join()==='5V,GND');
    if(pot)contrasts.set(lcd.id,pot);
  }
  for(const c of components){
    if(logic.used.has(c)||c.type==='5161as')continue;
    const {id,type}=c;
    const initial=diagnostics.length;
    let supply;
    function add(pins,outputs=[],extra={}){
      const numbers=Object.values(pins);
      if(numbers.includes(null))return;
      if(new Set(numbers).size!==numbers.length){
        report(c,'Dos senyals comparteixen pin. Connecta cada senyal a un pin diferent.','err');
        return;
      }
      const device={id,type,pins,...extra};
      devices.push(device);
      for(const key of outputs){
        const number=pins[key];
        if(!sources.has(number))sources.set(number,[]);
        sources.get(number).push(device);
      }
    }
    const powered=(v='V',g='G')=>{
      supply??=[v,g];
      return rail(c,v)==='5V'&&rail(c,g)==='GND';
    };
    const before=devices.length;
    let hint='Revisa els pins, els 5 V i GND.';
    const sensor=sensors[type];
    if(sensor){
      const {analog,digital,data,ground='-'}=sensor;
      const signal=data?'S a un pin digital':analog&&digital?'AO a A0–A5 o DO a un pin digital':
        analog?analog+' a A0–A5':'S a un pin digital';
      hint='Connecta '+signal+', + a 5 V i − a GND.';
      if(powered('+',ground)){
        const pins={};
        if(data)pins.data=gpio(c,data);
        if(analog){
          const n=adc(c,analog);
          if(n!==null)pins.analog=n;
          else if(digital&&terminals.has(pin(c,analog)))report(c,'AO necessita una entrada A0–A5.');
        }
        if(digital&&gpio(c,digital)!==null)pins.digital=gpio(c,digital);
        if(Object.keys(pins).length)add(pins,Object.keys(pins));
      }
    }else switch(type){
      case 'ky005': {
        hint='Connecta S a una sortida i − a GND amb una resistència en sèrie. Deixa NC lliure.';
        if(rail(c,'+')){
          report(c,'El terminal central és NC. Deixa’l lliure i revisa S i −.');
          break;
        }
        if(rail(c,'-')==='GND')add({signal:lightPin(c,'S')});
        else if(single(through(pin(c,'-')))==='GND')add({signal:gpio(c,'S')});
        break;
      }
      case 'ky022':
        hint='Connecta S a una entrada digital, + a 5 V i − a GND.';
        if(powered('+','-'))add({digital:gpio(c,'S')},['digital']);
        break;
      case 'hc05': {
        if(!powered('VCC','GND'))break;
        const TX=gpio(c,'TX'),rx=pin(c,'RX');
        if(TX===null){hint='Connecta TX del mòdul a la recepció de la placa.';break}
        if(terminals.has(rx)){
          report(c,'No connectis RX directament a una sortida de 5 V. Fes un divisor de tensió per a RX.','err');
          break;
        }
        // RX is the midpoint of the divider. Retain the selected resistor values.
        const branches=components.filter(r=>r.type==='resistor').flatMap(r=>{
          const ends=[pin(r,'1'),pin(r,'2')];
          if(!ends.includes(rx))return [];
          const str=String(r.value||'4.7kΩ');
          const ohms=parseFloat(str)*(str.includes('k')?1000:str.includes('M')?1000000:1);
          return [{terminal:single(ends.find(n=>n!==rx)),ohms}];
        });
        const top=branches.find(b=>gpioNumber(b.terminal)!==null);
        const bottom=branches.find(b=>b.terminal==='GND');
        hint='Connecta una resistència d’1 kΩ de la sortida TX de la placa a RX del mòdul i una de 2 kΩ de RX a GND.';
        if(branches.length!==2||!top||!bottom)break;
        const voltage=5*bottom.ohms/(top.ohms+bottom.ohms);
        if(!(voltage>=2.9&&voltage<=3.4))break;
        const RX=gpioNumber(top.terminal);
        if((TX<2||RX<2)&&!(TX===0&&RX===1)){
          hint='Per usar Serial, connecta TX a D0 i RX a D1 amb divisor. Per a SoftwareSerial, tria dos pins diferents de D0 i D1.';
          break;
        }
        const uart=TX===0?0:target===targets.mega&&[19,17,15].includes(TX)&&RX===TX-1?(21-TX)/2:null;
        add({TX,RX},['TX'],{hardware:uart!=null,uart});
        break;
      }
      case 'lcd': {
        if(!powered('VDD','VSS'))break;
        const pot=contrasts.get(id);
        if(rail(c,'V0')!=='GND'&&!pot){
          hint='Connecta V0 a GND o al cursor d’un potenciòmetre entre 5 V i GND per ajustar el contrast.';
          break;
        }
        const pins={RS:gpio(c,'RS'),E:gpio(c,'E')};
        if(rail(c,'RW')!=='GND')pins.RW=gpio(c,'RW');
        const eight=['D0','D1','D2','D3'].some(key=>gpio(c,key)!==null);
        for(let i=eight?0:4;i<8;i++)pins['D'+i]=gpio(c,'D'+i);
        const missing=Object.keys(pins).filter(key=>pins[key]===null);
        if(missing.length){
          hint='Revisa '+missing.join(', ')+'. Connecta RW a GND i RS, E i D4–D7 a sortides diferents. Deixa D0–D3 lliures per treballar amb 4 bits.';
          break;
        }
        const backlight=(single(through(pin(c,'A')))==='5V'&&rail(c,'K')==='GND')||
          (rail(c,'A')==='5V'&&single(through(pin(c,'K')))==='GND');
        if(rail(c,'A')==='GND'||rail(c,'K')==='5V')
          report(c,'Revisa la polaritat de la llum de fons. A és el positiu i K el negatiu.','err');
        else if(!backlight&&(rail(c,'A')||rail(c,'K')))
          report(c,'Per il·luminar el fons, connecta A a 5 V amb una resistència en sèrie i K a GND.');
        add(pins,[],{backlight,contrastPot:pot?.id});
        break;
      }
      case 'mpu6050': case 'oled': {
        const v=rail(c,'VCC'),g=rail(c,'GND');
        if(v==='GND'||['5V','3V3'].includes(g)){
          report(c,'Polaritat invertida. Revisa VCC i GND.','err');
          break;
        }
        if(!(wiring.esp32?v==='3V3':['5V','3V3'].includes(v))||g!=='GND'){
          hint='Falta alimentació. Revisa VCC i GND del mòdul.';
          break;
        }
        hint=wiring.esp32?'Connecta SDA a GPIO21 i SCL a GPIO22.':'Connecta SDA a '+pinName(target.sda,target)+' i SCL a '+pinName(target.scl,target)+'.';
        if(gpio(c,'SDA')!==target.sda||gpio(c,'SCL')!==target.scl)break;
        if(type==='oled')add({SDA:target.sda,SCL:target.scl},[],{address:0x3c});
        else{
          const select=rail(c,'ADO');
          if(select&&select!=='GND'&&select!=='3V3'){
            hint='Deixa AD0 lliure o a GND per a 0x68. Connecta’l a 3V3 per a 0x69.';
            break;
          }
          add({SDA:target.sda,SCL:target.scl},[],{address:select==='3V3'?0x69:0x68});
        }
        break;
      }
      case 'ky023': case 'ky040': {
        const stick=type==='ky023';
        hint=stick?'Connecta + a 5 V, − a GND i VRx o VRy a A0–A5. SW és opcional.':
          'Connecta + a 5 V, GND a massa i CLK i DT a entrades diferents. SW és opcional.';
        if(!powered('+',stick?'-':'G'))break;
        const pins={};
        const signals=stick?{x:'X',y:'Y',sw:'B'}:{clk:'C',dt:'D',sw:'S'};
        for(const [role,id] of Object.entries(signals)){
          const axis=role==='x'||role==='y';
          const n=axis?adc(c,id):gpio(c,id);
          if(n!==null)pins[role]=n;
          else if(terminals.has(pin(c,id))){
            const name=axis?'VR'+role:role.toUpperCase();
            report(c,name+(axis?' necessita una entrada A0–A5.':' necessita una entrada digital.'));
          }
        }
        if(Object.keys(pins).length){
          hint='Connecta cada senyal a un pin diferent.';
          add(pins,Object.keys(pins));
        }
        break;
      }
      case 'ky009': case 'ky011': case 'ky016': {
        hint='Connecta − a GND i una resistència en sèrie per cada color que vulguis controlar.';
        if(rail(c,'-')!=='GND')break;
        const pins={};
        for(const key of type==='ky011'?'RG':'RGB'){
          const number=lightPin(c,key);
          if(number!==null)pins[key]=number;
          else if(gpio(c,key)!==null)report(c,'Falta la resistència en sèrie del canal '+key+'.');
        }
        if(Object.keys(pins).length)add(pins);
        break;
      }
      case 'ky008': case 'ky012': case 'ky034':
        hint=type==='ky034'?'Connecta + al pin amb una resistència en sèrie i − a GND.':
          'Connecta S a una sortida digital i − a GND.';
        if(rail(c,'-')==='GND')add({signal:type==='ky034'?lightPin(c,'+'):gpio(c,'+')});
        break;
      case 'ky019':
        hint='Connecta IN al pin de control, VCC a 5 V i GND a massa.';
        if(powered())add({signal:gpio(c,'C')});
        break;
      case 'ky027': {
        hint='Connecta G a GND, V a 5 V, S a una entrada i L a una sortida amb resistència.';
        if(!powered())break;
        const digital=gpio(c,'S'),lamp=lightPin(c,'L');
        if(digital!==null&&lamp!==null)add({digital,lamp},['digital']);
        break;
      }
      case 'motor': {
        hint='Revisa les sortides del L298N, la font externa i el GND comú.';
        const plus=pin(c,'+'),minus=pin(c,'-');
        if(plus===minus||[plus,minus].some(n=>terminals.has(n)||external.has(n)))break;
        for(const driver of drivers){
          const outputs=driver.type==='l298n2'?['OUT1','OUT2','OUT3','OUT4']:['OUT1','OUT2'];
          if(new Set(outputs.map(p=>pin(driver,p))).size!==outputs.length)continue;
          for(const channel of driver.type==='l298n2'?['A','B']:['A']){
            const n=channel==='A'?1:3;
            const a=pin(driver,'OUT'+n),b=pin(driver,'OUT'+(n+1));
            const polarity=plus===a&&minus===b?1:plus===b&&minus===a?-1:0;
            if(!polarity)continue;
            if(wiring.esp32&&driver.type==='l298n2'){
              const en=pin(driver,'EN'+channel);
              const pull=components.some(r=>r.type==='resistor'&&r.value==='10kΩ'&&
                [pin(r,'1'),pin(r,'2')].includes(en)&&[rail(r,'1'),rail(r,'2')].includes('GND'));
              if(pull&&external.has(pin(driver,'IN'+n))&&rail(driver,'IN'+(n+1))==='GND')
                add({enable:gpio(driver,'EN'+channel)},[],{channel,polarity});
            }else add({enable:gpio(driver,'EN'+channel),a:gpio(driver,'IN'+n),b:gpio(driver,'IN'+(n+1))},[],{channel,polarity});
            if(devices.length>before)usedDrivers.add(driver.id);
          }
        }
        break;
      }
      case 'servo':
        hint='Connecta S a un pin digital, V a la font externa i G al GND comú.';
        if(rail(c,'G')==='GND'&&external.has(pin(c,'V')))add({signal:gpio(c,'S')});
        break;
      case 'button':
        hint='Connecta el polsador a GND amb INPUT_PULLUP o a 5 V amb una resistència a GND.';
        for(const [a,b] of [['1','3'],['3','1']]){
          const signal=pin(c,a),pulls=resistors.filter(pair=>pair.includes(signal));
          const up=rail(c,b)==='GND';
          const down=pulls.length===1&&single(pulls[0].find(x=>x!==signal))==='GND';
          if((up&&!pulls.length)||(rail(c,b)==='5V'&&down))
            add({digital:gpio(c,a)},['digital'],{up});
        }
        break;
      case 'buzzer':
        hint='Connecta + al pin de tone() i − a GND.';
        if(rail(c,'-')==='GND')add({signal:gpio(c,'+')});
        break;
      case 'pot':
        if(wiring.esp32){
          hint='Connecta el cursor al GPIO34 i els extrems a GND i 3,3 V.';
          if(rail(c,'W')==='IO34'&&rail(c,'G')==='GND'&&rail(c,'V')==='3V3')
            add({analog:target.base},['analog'],{gpio34:true});
          break;
        }
        hint='Connecta el cursor a A0–A5 i els extrems a 5 V i GND.';
        if(powered()||powered('G','V')){
          const analog=adc(c,'W');
          if(analog===null&&[...contrasts.values()].includes(c))add({},[],{contrast:true,reverse:!powered()});
          else add({analog},['analog'],{reverse:!powered()});
        }
        break;
      case 'ldr':
        hint='Fes un divisor entre 5 V i GND amb una resistència i llegeix la unió a A0–A5.';
        for(const [a,b] of [['1','2'],['2','1']]){
          const reverse=rail(c,a)==='GND';
          if((reverse||rail(c,a)==='5V')&&resistors.some(pair=>pair.includes(pin(c,b))&&
            pair.some(n=>single(n)===(reverse?'5V':'GND'))))
            add({analog:adc(c,b)},['analog'],{reverse});
        }
        break;
      case 'ky032': case 'pir':
        if(wiring.esp32&&type==='pir'){
          hint='Revisa la font de 5 V del PIR, el GND comú i OUT al GPIO19.';
          if(external.has(pin(c,'V'))&&rail(c,'G')==='GND'&&rail(c,'O')==='D19')
            add({digital:19},['digital']);
        }else if(powered())add({digital:gpio(c,'O')},['digital']);
        break;
      case 'line-ir': case 'ky020': case 'ky002':
        if(powered('+','-'))add({digital:gpio(c,'S')},['digital']);
        break;
      case 'hc-sr04':
        hint='Connecta TRIG i ECHO a dos pins diferents, V a 5 V i G a GND.';
        if(wiring.esp32){
          hint='Revisa el TRIG al GPIO4 i el divisor d’ECHO cap al GPIO19 (1 kΩ i 2 kΩ).';
          const edge=(from,to,value)=>components.some(r=>r.type==='resistor'&&r.value===value&&
            [['1','2'],['2','1']].some(([i,j])=>from(pin(r,i))&&to(pin(r,j))));
          if(external.has(pin(c,'V'))&&rail(c,'G')==='GND'&&rail(c,'T')==='D4'&&
            !terminals.has(pin(c,'E'))&&!external.has(pin(c,'E'))&&
            edge(n=>n===pin(c,'E'),n=>single(n)==='D19','1kΩ')&&
            edge(n=>single(n)==='D19',n=>single(n)==='GND','2kΩ'))add({trig:4,echo:19},['echo']);
        }else if(powered())add({trig:gpio(c,'T'),echo:gpio(c,'E')},['echo']);
        break;
      case 'dht11':
        if(wiring.esp32){
          hint='Connecta el DHT11 a 3,3 V, GPIO4 i GND.';
          if(rail(c,'V')==='3V3'&&rail(c,'G')==='GND'&&gpio(c,'D')===4)add({data:4},['data']);
        }else if(powered())add({data:gpio(c,'D')},['data']);
        break;
      case 'yl-69': case 'rain': case 'mq2':
        if(wiring.esp32&&type==='yl-69'){
          hint='Connecta AO al GPIO34, VCC a 3,3 V i GND a GND.';
          if(rail(c,'AO')==='IO34'&&rail(c,'VCC')==='3V3'&&rail(c,'GND')==='GND')
            add({analog:target.base},['analog'],{gpio34:true});
          break;
        }
        hint='Connecta AO a A0–A5, VCC a 5 V i GND a GND.';
        if(powered('VCC','GND'))add({analog:adc(c,'AO')},['analog']);
        break;
      case 'flame-ir':
        hint='Connecta DO a un pin digital i revisa els 5 V i GND.';
        if(powered('VCC','GND'))add({digital:gpio(c,'DO')},['digital']);
        break;
      case 'mic4': {
        hint='Connecta AO a A0–A5 o DO a un pin digital i revisa els 5 V i GND.';
        if(!powered('VCC','GND'))break;
        const analog=adc(c,'AO'),digital=gpio(c,'DO'),pins={};
        if(analog!==null)pins.analog=analog;
        if(digital!==null)pins.digital=digital;
        if(Object.keys(pins).length)add(pins,Object.keys(pins));
        break;
      }
      case 'cap-elec': case 'cap-cer': {
        const rc=rcCircuit(c,wiring,components,report);
        if(rc)add({signal:rc.signal,analog:rc.analog},['analog'],{tau:rc.tau});
        continue;
      }
      case 'transistor': case 'diode': {
        const route=parts.get(id);
        if(route)add(route.number===-1?{}:{signal:route.number});
        else if(parts.has(id))continue;
        else if(type==='transistor')
          report(c,'Connecta E a GND, B a una sortida amb resistència i C al càtode del LED. Alimenta el LED amb 5 V i una altra resistència.');
        else report(c,'Posa el díode en sèrie amb un LED i una resistència. A cap a la sortida i K (banda) cap a GND.');
        continue;
      }
      case 'resistor': case 'supply5': case 'l298n': case 'l298n2': continue;
      default:
        if(!/^(traffic-light|led(-red|-green|-blue)?)$/.test(type))report(c,'Només dibuix. La simulació no pot comprovar aquesta peça.');
        continue;
    }
    if(devices.length!==before||diagnostics.length!==initial)continue;
    if(supply){
      const [v,g]=supply;
      const positive=rail(c,v),ground=rail(c,g);
      const name=id=>COMPS[type].pins.find(p=>p.id===id)?.label||id;
      if(type!=='pot'&&(positive==='GND'||ground==='5V')){
        report(c,'Polaritat incorrecta. Connecta '+name(v)+' a 5 V i '+name(g)+' a GND.','err');
        continue;
      }
      if(positive!=='5V'||ground!=='GND'){
        const missing=[];
        if(positive!=='5V')missing.push(name(v)+' a 5 V');
        if(ground!=='GND')missing.push(name(g)+' al GND de la placa');
        hint='Falta alimentació. Connecta '+missing.join(' i ')+'.';
      }
    }
    report(c,hint);
  }
  for(const c of components)if(['l298n','l298n2'].includes(c.type)&&!usedDrivers.has(c.id))
    report(c,'Revisa el motor, l’alimentació i els tres pins de control del canal.');
  const conflicts=new Set();
  for(const [number,items] of sources)if(items.length>1){
    diagnostics.push({l:'err',components:items.map(d=>d.id),
      m:pinName(number,target)+' · Hi ha dues fonts de senyal. Separa els cables i tria entrades diferents.'});
    for(const device of items)conflicts.add(device);
  }
  const bus=devices.filter(d=>d.address!=null);
  for(const address of new Set(bus.map(d=>d.address))){
    const same=bus.filter(d=>d.address===address);
    if(same.length<2)continue;
    diagnostics.push({l:'err',components:same.map(d=>d.id),
      m:'Adreça I²C repetida a 0x'+address.toString(16).toUpperCase()+'. '+
        (address===0x3c?'Deixa una sola OLED al bus.':'Canvia AD0 en un dels MPU6050 per triar una altra adreça.')});
    for(const device of same)conflicts.add(device);
  }
  const shared=devices.filter(d=>d.address==null&&Object.values(d.pins).some(n=>n===target.sda||n===target.scl));
  if(bus.length&&shared.length){
    diagnostics.push({l:'err',components:[...bus,...shared].map(d=>d.id),
      m:'El bus I²C necessita '+pinName(target.sda,target)+' i '+pinName(target.scl,target)+'. Mou els altres senyals a pins diferents.'});
    for(const device of bus)conflicts.add(device);
  }
  return {devices:devices.filter(d=>!conflicts.has(d)),diagnostics,routes};
}

// Explain the missing path using the same nets and series resistors as lampPaths.
// A relay lamp is valid if it works in either position of its contact.
function checkLights({single,pin,through,net,target},paths,diagnostics,drivers,routes){
  const source=n=>pinNumber(n,target)!==null||n==='5V'||n==='3V3';
  const end=n=>single(n)||single(through(n));
  const wired=new Set(state.wires.flatMap(w=>[net(w.from),net(w.to)]));
  for(const c of state.components){
    const traffic=c.type==='traffic-light';
    if(!traffic&&c.type!=='5161as'&&!/^led(-red|-green|-blue)?$/.test(c.type))continue;
    const valid=paths.filter(path=>path.component===c);
    const report=(m,l='warn')=>diagnostics.push({l,m:COMPS[c.type].label+' · '+m,components:[c.id]});
    if(c.type==='5161as'){
      if(single(pin(c,'3'))!=='GND')report('Connecta el càtode comú (3 o 8) a GND.');
      else{
        const broken=COMPS[c.type].pins.filter(p=>p.signal!=='K'&&wired.has(pin(c,p.id))&&!valid.some(v=>v.channel===p.signal));
        if(broken.length)report('Revisa '+broken.map(p=>p.signal).join(', ')+'. Cada segment necessita una sortida i una resistència pròpia.');
        else if(!valid.length)report('Connecta almenys un segment amb una resistència en sèrie.');
      }
      continue;
    }
    const k=pin(c,traffic?'GND':'K');
    if(!COMPS[c.type].pins.some(p=>wired.has(pin(c,p.id)))){
      report('Sense connexions. Connecta la peça a la placa o a la protoboard.');
      continue;
    }
    if(traffic){
      if(single(k)==='5V')report('El terminal GND està connectat a 5 V. Mou-lo a GND.','err');
      else if(single(k)!=='GND')report('Connecta el GND comú del semàfor a GND de la placa.');
      else if(!valid.length)report('Connecta almenys un color a una sortida de la placa.');
      else for(const ch of 'RYG'){
        if(wired.has(pin(c,ch))&&!valid.some(p=>p.channel===ch))
          report('El canal '+ch+' no arriba a una sortida de la placa. Revisa el cable.');
      }
      continue;
    }
    if(valid.length||routes.has(c.id))continue;
    const a=pin(c,'A');
    if(a===k)report('Les dues potes estan unides. Separa A i K en grups de forats diferents.','err');
    else if(end(a)==='GND'&&source(end(k)))
      report('LED invertit. Connecta l’ànode A cap a la sortida i el càtode K cap a GND, amb una resistència en sèrie.','err');
    else if(end(k)!=='GND')report('Falta el retorn a GND. Revisa el cable del càtode K i el carril de la protoboard.');
    else if((source(single(a))||drivers.has(a))&&single(k)==='GND')
      report('Falta la resistència en sèrie. Intercala-la entre la sortida i A o entre K i GND.');
    else report('Revisa el camí des de la sortida fins a l’ànode A. Cal una resistència en sèrie i retorn a GND.');
  }
}

export function freeCircuit(board) {
  const wiring=network(board);
  // The guided classroom has three independent circuits and wireless data only.
  const stations=isGpioBoard(board)&&state.boards.filter(isGpioBoard).length===3;
  const parts=i=>state.components.filter(c=>c.mount?.boardId===state.boards[i+1]?.id);
  const {devices,diagnostics,routes}=freeDevices(wiring,stations?parts(0):state.components);
  if(stations){
    for(const i of [2,4]){
      const other=freeDevices(network(state.boards[i]),parts(i));
      devices.push(...other.devices);
      diagnostics.push(...other.diagnostics);
    }
  }
  for(const [key,terminals] of wiring.terminals){
    const signals=[...terminals].filter(t=>pinNumber(t,wiring.target)!==null);
    if(signals.length<2)continue;
    const wires=state.wires.filter(w=>wiring.net(w.from)===key).map(w=>w.id);
    diagnostics.push({l:'warn',wires,m:signals.join(' i ')+' estan units. Revisa si vols compartir el senyal o separa els cables.'});
  }
  const drivers=logicOutputs(devices);
  const relays=devices.filter(d=>d.type==='ky019');
  // Resolve the isolated contacts only when a relay changes state.
  const relayPins=relays.map(r=>r.pins.signal);
  const switchedPaths=(levels=[])=>{
    if(!relays.length)return lampPaths(wiring,true,drivers,routes);
    const current=network(board,relays.map(({id,pins})=>({
      id,contact:levels[pins.signal]?'NO':'NC'
    })));
    return lampPaths(current,true,drivers,switchedLEDs(current,state.components,()=>{}).routes);
  };
  const paths=switchedPaths();
  const closed=relays.length?switchedPaths(Array(wiring.target.digital).fill(true)):[];
  checkLights(wiring,[...paths,...closed],diagnostics,drivers,routes);
  const power=findPowerConflicts(state.wires,state.boards,mountedConnections(),state.components);
  // A short joins power nets. Other checks would then report spurious missing grounds.
  const problems=power.some(p=>p.power)?power:
    [...power,...diagnostics.filter(d=>!power.some(p=>p.components?.includes(d.components?.[0])))];
  return {paths,devices,issues:problems.map(d=>d.m),diagnostics:problems,relayPins,switchedPaths,target:wiring.target};
}

// The notebook keeps its prescribed pin assignments and grading rules.
export function lamps(board,buzzers=[],inputs=[],analog=[],climate=[],sonars=[],garden=[],mics=[],envParts=[],servos=[],motors=[]) {
  const wiring=network(board);
  const {pin,single,terminals,resistors,external}=wiring;
  const bridges=state.components.filter(c=>c.type==='l298n'&&external.has(pin(c,'VS'))&&single(pin(c,'GND'))==='GND'&&
    single(pin(c,'5V'))==='5V'&&single(pin(c,'ENA'))==='D3'&&single(pin(c,'IN1'))==='D6'&&single(pin(c,'IN2'))==='D7');
  const dual=state.components.filter(c=>c.type==='l298n2'&&external.has(pin(c,'VS'))&&
    single(pin(c,'GND'))==='GND'&&single(pin(c,'5V'))==='5V');
  for(const c of state.components) {
    if(c.type==='motor'){
      const plus=pin(c,'+'),minus=pin(c,'-');
      if(plus===minus||[plus,minus].some(n=>terminals.has(n)||external.has(n)))continue;
      for(const driver of dual){
        const outputs=['OUT1','OUT2','OUT3','OUT4'].map(id=>pin(driver,id));
        if(new Set(outputs).size!==4)continue;
        for(const [side,enable,in1,in2,offset,pwm,a,b] of [
          ['left','ENA','IN1','IN2',0,'D3','D6','D7'],['right','ENB','IN3','IN4',2,'D11','D4','D5']]){
          if(single(pin(driver,enable))!==pwm||single(pin(driver,in1))!==a||single(pin(driver,in2))!==b)continue;
          if(plus===outputs[offset]&&minus===outputs[offset+1])motors.push({id:c.id,side,polarity:1});
          if(minus===outputs[offset]&&plus===outputs[offset+1])motors.push({id:c.id,side,polarity:-1});
        }
      }
      for(const driver of bridges){
        const a=pin(driver,'OUT1'),b=pin(driver,'OUT2');
        if(plus===a&&minus===b)motors.push({id:c.id,polarity:1});
        if(plus===b&&minus===a)motors.push({id:c.id,polarity:-1});
      }
    }
    if(c.type==='servo'&&single(pin(c,'G'))==='GND'&&external.has(pin(c,'V'))){
      const signal=single(pin(c,'S'));
      if(signal==='D9'||signal==='D10')servos.push({id:c.id,signal});
    }
    if(c.type==='ky032' && single(pin(c,'G'))==='GND' && single(pin(c,'V'))==='5V' && single(pin(c,'O'))==='D8')
      inputs.push({id:c.id,bit:0,ir:true,up:false});
    if(c.type==='line-ir' && single(pin(c,'-'))==='GND' && single(pin(c,'+'))==='5V' && single(pin(c,'S'))==='D9')
      inputs.push({id:c.id,bit:1,ir:true,up:false});
    if(c.type==='line-ir'&&dual.length&&single(pin(c,'-'))==='GND'&&single(pin(c,'+'))==='5V'&&single(pin(c,'S'))==='D12')
      inputs.push({id:c.id,bit:4,ir:true,up:false});
    if(['ky020','ky002'].includes(c.type) && single(pin(c,'-'))==='GND' && single(pin(c,'+'))==='5V'){
      const bit=c.type==='ky020'?0:1;
      if(single(pin(c,'S'))==='D'+(8+bit))inputs.push({id:c.id,bit,up:true,balance:true});
    }
    if(['mq2','flame-ir'].includes(c.type) && single(pin(c,'GND'))==='GND' && single(pin(c,'VCC'))==='5V' &&
       (c.type==='mq2'?single(pin(c,'AO'))==='A0':single(pin(c,'DO'))==='D8'))envParts.push(c);
    if(c.type==='mic4' && single(pin(c,'GND'))==='GND' && single(pin(c,'VCC'))==='5V'){
      const ao=single(pin(c,'AO'))==='A0',digital=single(pin(c,'DO'))==='D8';
      if(ao||digital)mics.push({id:c.id,ao,digital});
    }
    if(['yl-69','rain'].includes(c.type) && single(pin(c,'GND'))==='GND' && single(pin(c,'VCC'))==='5V' &&
       single(pin(c,'AO'))===(c.type==='yl-69'?'A0':'A1'))garden.push(c);
    if(c.type==='hc-sr04' && single(pin(c,'G'))==='GND' && single(pin(c,'V'))==='5V' &&
       single(pin(c,'T'))==='D8' && single(pin(c,'E'))==='D9')sonars.push(c);
    if(c.type==='dht11' && single(pin(c,'G'))==='GND' && single(pin(c,'V'))==='5V' && single(pin(c,'D'))==='D8')
      climate.push(c);
    if(c.type==='pot' && single(pin(c,'G'))==='GND' && single(pin(c,'V'))==='5V' && single(pin(c,'W'))==='A0')
      analog.push(c);
    if(c.type==='ldr' && single(pin(c,'1'))==='5V' && single(pin(c,'2'))==='A0' &&
      resistors.some(pair=>pair.includes(pin(c,'2'))&&pair.some(n=>single(n)==='GND')))analog.push(c);
    if(c.type==='pir' && single(pin(c,'V'))==='5V' && single(pin(c,'G'))==='GND' && single(pin(c,'O'))==='D9'){
      inputs.push({id:c.id,bit:1,up:false,pir:true});
    }
    if(c.type==='button'){
      for(const [a,b] of [['1','3'],['3','1']]){
        const signal=pin(c,a),label=single(signal),rail=single(pin(c,b));
        if(!/^D(?:8|9|12)$/.test(label))continue;
        const pulls=resistors.filter(pair=>pair.includes(signal));
        const down=pulls.length===1 && single(pulls[0].find(x=>x!==signal))==='GND';
        if((rail==='GND' && !pulls.length) || (rail==='5V' && down))
          inputs.push({id:c.id,bit:Number(label.slice(1))-8,up:rail==='GND'});
      }
      continue;
    }
    if(c.type==='buzzer') {
      if(single(pin(c,'+'))==='D3' && single(pin(c,'-'))==='GND')buzzers.push(c.id);
      continue;
    }
  }
  return lampPaths(wiring);
}

export function prepare(channels, wired, guided=false, double=false, sound=false, lesson=null,sensor=null) {
  if (!guided && (state.boards.length||state.components.length||state.texts.length||state.wires.length) &&
      !confirm('Vols substituir el muntatge actual? Podràs recuperar-lo amb Desfer. El codi es conserva.')) return false;
  cancelWire();
  select(null);
  const board={id:state.boardId++,type:'uno',x:0,y:245};
  const proto={id:state.boardId++,type:'proto400',x:16,y:52};
  state.boards=[board,proto];
  state.texts=[];
  if(sensor?.gpioLab){
    mountGpio(board,proto,sensor.model,sensor);
  }else if(sensor?.comparatorLab){
    mountComparator(sensor,board,proto);
  }else if(sensor?.muxLab){
    mountMux(sensor,board,proto);
  }else if(sensor?.memoryLab){
    mountMemory(sensor,board,proto);
  }else if(sensor?.conversionLab){
    mountConversion(sensor,board,proto);
  }else if(sensor?.clockLab){
    mountClock(sensor,board,proto);
  }else if(sensor?.shiftLab){
    mountShift(sensor,board,proto);
  }else if(sensor?.coding){
    mountCoding(sensor,board,proto);
  }else if(sensor?.digit){
    mountDigit(sensor,board,proto);
  }else if(sensor?.gates){
    mountGates(sensor,board,proto);
  }else if(sensor){
    lesson=sensor.button?{up:true,n:0}:null;
    state.components=[];
    state.wires=[];
    const link=(pin,target,color,points=[])=>state.wires.push({id:state.wireId++,from:{kind:'board',id:board.id,pin},to:{kind:'board',id:proto.id,pin:target},color,points});
    const mount=(type,cols)=>{
      const part={id:state.compId++,type,x:0,y:0,mount:{boardId:proto.id,rotation:0,holes:cols.map(i=>'U'+i+'_0')}};
      Object.assign(part,componentPose(part,componentDef(part)));
      state.components.push(part);
    };
    link('GND',sensor.robot?'U9_4':sensor.motor?'U12_4':'U21_4','#111827');
    const hole=pin=>({kind:'board',id:proto.id,pin});
    const bridge=(from,to,color)=>state.wires.push({id:state.wireId++,from:hole(from),to:hole(to),color,points:[]});
    function wireGarden(){
      if(sensor.soil)mount('yl-69',[2,3,4,5]);
      if(sensor.rain)mount('rain',[11,12,13,14]);
      if(sensor.station){
        mount('dht11',[3,4,5]);
        bridge('U3_1','U11_1','#ef4444');
        bridge('U5_2','U12_2','#111827');
        link('D8','U4_4','#0284c7',[{x:66,y:220}]);
      }
      if(sensor.soil&&sensor.rain){
        bridge('U2_1','U11_1','#ef4444');
        bridge('U3_2','U12_2','#111827');
      }
      if(sensor.house){
        mount('dht11',[9,10,11]);
        bridge('U2_1','U9_1','#ef4444');
        bridge('U3_2','U11_2','#111827');
        bridge('U11_1','U13_1','#111827');
        link('D8','U10_4','#0284c7',[{x:114,y:214}]);
      }else bridge(sensor.rain?'U12_3':'U3_3',sensor.servo?'U17_3':'U21_3','#111827');
      link('5V',sensor.soil?'U2_4':'U11_4','#ef4444',[{x:66,y:470},{x:-6,y:470},{x:-6,y:190}]);
      if(sensor.soil)link('A0','U5_4','#28b7b0',[{x:166,y:485},{x:308,y:485},{x:308,y:197},{x:74,y:197}]);
      if(sensor.rain)link('A1','U14_4','#a876ff',[{x:180,y:471},{x:298,y:471},{x:298,y:211},{x:146,y:211}]);
    }
    function wireAnalog(){
      const hole=pin=>({kind:'board',id:proto.id,pin});
      const bridge=(from,to,color)=>state.wires.push({id:state.wireId++,from,to,color,points:[]});
      if(sensor.ldr){
        const id=state.compId++;
        state.components.push({id,type:'ldr',x:sensor.home?19:54,y:15});
        bridge({kind:'comp',id,pin:'1'},hole('U4_0'),'#ef4444');
        bridge({kind:'comp',id,pin:'2'},hole('U7_0'),'#14b8a6');
        mount('resistor',[7,12]);
        const resistor=state.components.at(-1);
        resistor.mount.holes=['U7_2','U12_2'];
        resistor.value='10kΩ';
        Object.assign(resistor,componentPose(resistor,componentDef(resistor)));
        bridge(hole('U12_3'),hole(sensor.servo?'U17_3':'U21_3'),'#111827');
      }else{
        mount('pot',[6,7,8]);
        state.components.at(-1).value='10kΩ';
        bridge(hole('U6_2'),hole('U21_2'),'#111827');
      }
      link('5V',sensor.ldr?'U4_4':'U8_4','#ef4444',[{x:66,y:470},{x:-6,y:470},{x:-6,y:185}]);
      link('A0','U7_4','#14b8a6',[{x:166,y:480},{x:306,y:480},{x:306,y:206},{x:90,y:206}]);
      if(sensor.rain){
        mount('rain',[11,12,13,14]);
        bridge(hole('U4_1'),hole('U11_1'),'#ef4444');
        // GND shares column 12 with the grounded end of the LDR divider.
        link('A1','U14_4','#a876ff',[{x:180,y:471},{x:298,y:471},{x:298,y:195},{x:146,y:195}]);
      }
      if(sensor.led&&!sensor.home){mount('traffic-light',[21,22,23,24]);link('~D3','U23_4','#eab308')}
    }
    if(sensor.irrigation||sensor.house)wireGarden();
    if(sensor.sorter){
      mount('line-ir',[8,9,10]);
      link('~D9','U8_4','#9333ea',[{x:98,y:204}]);
      link('5V','U9_4','#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:186}]);
      bridge('U10_3',sensor.servo?'U17_3':'U21_2','#111827');
    }
    if(sensor.sonar){
      const id=state.compId++;
      state.components.push({id,type:'hc-sr04',x:sensor.parking||sensor.lift?-1:7,y:9});
      for(const [pin,col,color] of [['V',1,'#e85648'],['T',3,'#0284c7'],['E',7,'#9333ea'],['G',9,'#111827']]){
        state.wires.push({id:state.wireId++,from:{kind:'comp',id,pin},to:{kind:'board',id:proto.id,pin:'U'+col+'_0'},points:[],color});
      }
      link('5V','U1_4','#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:190}]);
      link('D8','U3_4','#0284c7',[{x:58,y:221}]);
      link('~D9','U7_4','#9333ea',[{x:90,y:201}]);
      bridge('U9_2',sensor.servo?'U17_1':'U21_2','#111827');
    }
    if(sensor.robot){
      proto.y=157;
      board.y=347;
      const add=(type,x,y)=>{
        const id=state.compId++;
        state.components.push({id,type,x,y});
        return pin=>({kind:'comp',id,pin});
      };
      const wire=(from,to,color,points=[])=>state.wires.push({id:state.wireId++,from,to,color,points});
      const driver=add('l298n2',78,19),left=add('motor',0,18),right=add('motor',224,18);
      const supply=add('supply5',229,108);
      wire(driver('OUT1'),left('+'),'#ef4444',[{x:76,y:40},{x:76,y:5},{x:24,y:5}]);
      wire(driver('OUT2'),left('-'),'#334155',[{x:73,y:59},{x:73,y:12},{x:56,y:12}]);
      wire(driver('OUT3'),right('+'),'#ef4444',[{x:229,y:40},{x:229,y:12},{x:248,y:12}]);
      wire(driver('OUT4'),right('-'),'#334155',[{x:226,y:59},{x:226,y:5},{x:280,y:5}]);
      for(const [pin,col,color,uno] of [
        ['VS',7,'#ef4444'],['GND',9,'#111827'],['5V',11,'#dc648f'],
        ['ENA',13,'#ea8c20','~D3'],['IN1',15,'#0284c7','~D6'],['IN2',17,'#9357c4','D7'],
        ['IN3',19,'#0891b2','D4'],['IN4',21,'#be65b5','~D5'],['ENB',23,'#dca528','~D11']]){
        const bend=sensor.robot!=='line'&&col<=9?[{x:col===7?112:117,y:106},{x:col===7?112:117,y:175}]:[];
        wire(driver(pin),hole('U'+col+'_0'),color,bend);
        if(uno)link(uno,'U'+col+'_4',color);
      }
      wire(supply('GND'),hole('U26_0'),'#111827');
      wire(supply('5V'),hole('U29_0'),'#ef4444');
      bridge('U7_1','U29_1','#ef4444');
      bridge('U9_3','U26_3','#111827');
      link('5V','U11_4','#dc648f',[{x:66,y:572},{x:-6,y:572},{x:-6,y:290},{x:122,y:290}]);
      if(sensor.robot==='line'){
        mount('line-ir',[1,2,3]);
        bridge('U2_2','U11_2','#dc648f');
        bridge('U3_3','U9_2','#111827');
        link('~D9','U1_4','#9357c4',[{x:42,y:316}]);
      }else{
        const sonar=add('hc-sr04',1,108);
        for(const [pin,col,color] of [['V',0,'#dc648f'],['T',2,'#0284c7'],['E',4,'#9357c4'],['G',6,'#111827']])
          wire(sonar(pin),hole('U'+col+'_0'),color);
        bridge('U0_2','U11_2','#dc648f');
        bridge('U6_3','U9_2','#111827');
        link('D8','U2_4','#0284c7',[{x:50,y:326}]);
        link('~D9','U4_4','#9357c4',[{x:66,y:311}]);
        if(sensor.robot==='delivery'){
          const eye=add('line-ir',303,102);
          wire(eye('S'),hole('U25_0'),'#03a08b');
          wire(eye('+'),hole('U27_0'),'#dc648f');
          wire(eye('-'),hole('U28_0'),'#111827');
          bridge('U27_2','U11_3','#dc648f');
          bridge('U28_2','U26_2','#111827');
          link('D12','U25_4','#03a08b',[{x:80,y:334},{x:234,y:334}]);
        }
      }
    }else if(sensor.motor){
      proto.y=94;
      board.y=285;
      const add=(type,x,y)=>{
        const id=state.compId++;
        state.components.push({id,type,x,y});
        return pin=>({kind:'comp',id,pin});
      };
      const wire=(from,to,color,points=[])=>state.wires.push({id:state.wireId++,from,to,color,points});
      const driver=add('l298n',104,15),motor=add('motor',9,14),supply=add('supply5',228,38);
      wire(driver('OUT1'),motor('+'),'#ef4444',[{x:96,y:36},{x:96,y:6},{x:33,y:6}]);
      wire(driver('OUT2'),motor('-'),'#334155',[{x:89,y:55},{x:89,y:12},{x:65,y:12}]);
      for(const [pin,col,color] of [['VS',10,'#ed4c42'],['GND',12,'#111827'],['5V',14,'#dc648f'],
        ['ENA',17,'#ea8c20'],['IN1',19,'#0284c7'],['IN2',21,'#9357c4']]){
        wire(driver(pin),hole('U'+col+'_0'),color);
      }
      wire(supply('GND'),hole('U26_0'),'#111827');
      wire(supply('5V'),hole('U29_0'),'#ed4c42');
      bridge('U10_1','U29_1','#ed4c42');
      bridge('U12_3','U26_3','#111827');
      link('5V','U14_4','#dc648f',[{x:66,y:510},{x:-6,y:510},{x:-6,y:233},{x:146,y:233}]);
      link('~D3','U17_4','#ea8c20',[{x:217,y:264},{x:170,y:264}]);
      link('~D6','U19_4','#0284c7');
      link('D7','U21_4','#9357c4',[{x:161,y:277},{x:202,y:277}]);
      if(sensor.pot){
        mount('pot',[6,7,8]);
        state.components.at(-1).value='10kΩ';
        bridge('U6_3','U12_1','#111827');
        bridge('U8_2','U14_2','#dc648f');
        link('A0','U7_4','#14b8a6',[{x:166,y:520},{x:308,y:520},{x:308,y:246},{x:90,y:246}]);
      }
    }else if(sensor.servo){
      if(sensor.awning||sensor.home)wireAnalog();
      const connect=(type,x,y,pins)=>{
        const id=state.compId++;
        state.components.push({id,type,x,y});
        for(const [pin,col,color] of pins){
          state.wires.push({id:state.wireId++,from:{kind:'comp',id,pin},to:hole('U'+col+'_0'),color,points:[]});
        }
      };
      const wide=sensor.home||sensor.house||sensor.awning||sensor.irrigation&&sensor.rain;
      connect('servo',wide?167:146,0,[['G',17,'#754432'],['S',20,'#ea8c20'],['V',23,'#ef4444']]);
      connect('supply5',wide?260:241,22,[['GND',26,'#111827'],['5V',29,'#ef4444']]);
      bridge('U23_1','U29_1','#ef4444');
      bridge('U17_2','U21_2','#111827');
      bridge('U21_3','U26_3','#111827');
      const useD10=sensor.home||sensor.sonar||sensor.door||sensor.sorter;
      link(useD10?'~D10':'~D9','U20_4','#ea8c20',[{x:useD10?106:120,y:225},{x:194,y:225}]);
      if(sensor.pot){
        mount('pot',[4,5,6]);
        state.components.at(-1).value='10kΩ';
        bridge('U4_1','U17_1','#111827');
        link('5V','U6_4','#ef4444',[{x:66,y:470},{x:-6,y:470},{x:-6,y:187}]);
        link('A0','U5_4','#14b8a6',[{x:166,y:480},{x:306,y:480},{x:306,y:212},{x:74,y:212}]);
      }
      if(sensor.led){
        const col=sensor.house||sensor.home?13:sensor.reflex?8:sensor.parking||sensor.door||sensor.box||sensor.lift?11:10;
        mount('traffic-light',[col,col+1,col+2,col+3]);
        bridge('U'+col+'_3',sensor.home?'U17_1':'U17_3','#111827');
        link('D2','U'+(col+1)+'_4','#ef4444');
        if(sensor.parking||sensor.yellow)link(sensor.lift?'~D5':'~D3','U'+(col+2)+'_4','#eab308');
        link('D4','U'+(col+3)+'_4','#21a962');
      }
    }else if(sensor.environment){
      if(sensor.mq){
        mount('mq2',[1,2,3,4]);
        link('A0','U4_4','#28b7b0',[{x:166,y:470},{x:302,y:470},{x:302,y:204},{x:66,y:204}]);
      }
      if(sensor.flame){
        mount('flame-ir',[7,8,9,10]);
        link('D8','U10_4','#9333ea',[{x:114,y:215}]);
      }
      if(sensor.mq&&sensor.flame){
        bridge('U1_1','U9_1','#e85648');
        bridge('U2_2','U8_2','#111827');
      }
      link('5V',sensor.mq?'U1_4':'U9_4','#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:186}]);
      bridge(sensor.flame?'U8_3':'U2_3','U21_2','#111827');
      if(sensor.led){
        mount('traffic-light',[21,22,23,24]);
        link('D2','U22_4','#ef4444');
        if(sensor.colors){
          link('~D3','U23_4','#eab308');
          link('D4','U24_4','#21a962');
        }
      }
    }else if(sensor.infrared){
      if(sensor.obstacle){
        const id=state.compId++;
        state.components.push({id,type:'ky032',x:29,y:12});
        for(const [pin,col,color] of [['G',1,'#111827'],['V',2,'#e85648'],['O',4,'#0284c7']]){
          state.wires.push({id:state.wireId++,from:{kind:'comp',id,pin},to:hole('U'+col+'_0'),color,points:[]});
        }
        link('D8','U4_4','#0284c7',[{x:66,y:220}]);
      }
      if(sensor.track){
        mount('line-ir',[8,9,10]);
        link('~D9','U8_4','#9333ea',[{x:98,y:204}]);
      }
      if(sensor.track&&sensor.obstacle){
        bridge('U2_1','U9_1','#e85648');
        bridge('U1_2','U10_2','#111827');
      }
      link('5V',sensor.obstacle?'U2_4':'U9_4','#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:186}]);
      bridge(sensor.track?'U10_3':'U1_3','U21_2','#111827');
      if(sensor.led){
        mount('traffic-light',[21,22,23,24]);
        link('D2','U22_4','#ef4444');
        link('D4','U24_4','#21a962');
        if(sensor.n===5)link('~D3','U23_4','#eab308');
      }
    }else if(sensor.balance){
      function module(type,x,col){
        const id=state.compId++;
        state.components.push({id,type,x,y:8});
        ['S','+','-'].forEach((pin,i)=>state.wires.push({id:state.wireId++,from:{kind:'comp',id,pin},
          to:hole('U'+(col+i)+'_0'),color:[type==='ky020'?'#0284c7':'#9333ea','#e85648','#111827'][i],points:[]}));
      }
      if(sensor.tilt){
        module('ky020',24,1);
        link('D8','U1_4','#0284c7',[{x:42,y:228}]);
      }
      if(sensor.shock){
        module('ky002',84,8);
        link('~D9','U8_4','#9333ea',[{x:98,y:204}]);
      }
      if(sensor.tilt&&sensor.shock){
        bridge('U2_1','U9_1','#e85648');
        bridge('U3_2','U10_2','#111827');
      }
      link('5V',sensor.tilt?'U2_4':'U9_4','#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:186}]);
      bridge(sensor.shock?'U10_3':'U3_3','U21_2','#111827');
      if(sensor.led){mount('traffic-light',[21,22,23,24]);link('D2','U22_4','#ef4444')}
    }else if(sensor.mic){
      mount('mic4',[4,5,6,7]);
      link('5V','U6_4','#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:190}]);
      state.wires.push({id:state.wireId++,from:{kind:'board',id:proto.id,pin:'U5_2'},to:{kind:'board',id:proto.id,pin:'U21_2'},points:[],color:'#111827'});
      if(sensor.ao)link('A0','U4_4','#28b7b0',[{x:166,y:470},{x:302,y:470},{x:302,y:204},{x:66,y:204}]);
      else link('D8','U7_4','#0284c7',[{x:90,y:206}]);
      if(sensor.led){mount('traffic-light',[21,22,23,24]);link('D2','U22_4','#ef4444')}
    }else if(sensor.garden){
      wireGarden();
      if(sensor.led)mount('traffic-light',[21,22,23,24]);
      if(sensor.red)link('D2','U22_4','#ef4444');
      if(sensor.yellow)link('~D3','U23_4','#eab308');
      if(sensor.green)link('D4','U24_4','#21a962');
    }else if(sensor.dht){
      mount('dht11',[6,7,8]);
      link('5V','U6_4','#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:190}]);
      link('D8','U7_4','#0284c7',[{x:90,y:206}]);
      state.wires.push({id:state.wireId++,from:{kind:'board',id:proto.id,pin:'U8_2'},to:{kind:'board',id:proto.id,pin:'U21_2'},points:[],color:'#111827'});
      if(sensor.led){mount('traffic-light',[21,22,23,24]);link('D2','U22_4','#ef4444')}
    }else if(sensor.remote){
      const id=state.compId++;
      state.components.push({id,type:'ky022',x:59,y:0});
      for(const [pin,col,color] of [['S',5,'#2684ca'],['+',7,'#e85648'],['-',9,'#111827']])
        state.wires.push({id:state.wireId++,from:{kind:'comp',id,pin},to:hole('U'+col+'_0'),color,points:[]});
      mount('traffic-light',[21,22,23,24]);
      link('5V','U7_4','#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:190},{x:86,y:190}]);
      bridge('U9_2','U21_2','#111827');
      link('D2','U5_4','#2684ca',[{x:253,y:224},{x:70,y:224}]);
      link('D4','U22_4','#ef4444');
      link('~D5','U23_4','#eab308');
      link('~D6','U24_4','#21a962');
    }else if(sensor.analog||sensor.awning||sensor.box){
      wireAnalog();
    }else if(sensor.led){
      mount('traffic-light',[21,22,23,24]);
      link('D2','U22_4','#ef4444');
      if(sensor.reflex||sensor.lift||sensor.museum){
        if(sensor.yellow)link(sensor.lift||sensor.museum?'~D5':'~D3','U23_4','#eab308');
        link('D4','U24_4','#21a962');
      }
    }
    if(sensor.lift&&sensor.buzz){
      // Keep D3 free for tone(). The yellow lamp is on D5.
      const piezo={id:state.compId++,type:'buzzer',x:0,y:0,mount:{boardId:proto.id,rotation:0,holes:['L23_3','L26_3']}};
      Object.assign(piezo,componentPose(piezo,componentDef(piezo)));
      state.components.push(piezo);
      link('~D3','L23_4','#ea8c20');
      bridge('L26_4','U26_2','#111827');
    }else if(sensor.buzz){
      mount('buzzer',[13,16]);
      link('~D3','U13_4','#ea8c20');
      state.wires.push({id:state.wireId++,from:{kind:'board',id:proto.id,pin:'U16_3'},to:{kind:'board',id:proto.id,pin:'U21_3'},points:[],color:'#111827'});
    }
    if(sensor.home){
      // The sensor and LDR share the Uno's supply. The servo has its own 5 V.
      const id=state.compId++;
      state.components.push({id,type:'pir',x:76,y:2});
      for(const [pin,col,color] of [['V',8,'#e85648'],['O',10,'#0284c7'],['G',12,'#111827']]){
        state.wires.push({id:state.wireId++,from:{kind:'comp',id,pin},to:hole('U'+col+'_0'),color,points:[]});
      }
      bridge('U4_1','U8_1','#e85648');
      link('~D9','U10_4','#0284c7',[{x:114,y:214}]);
    }else if(sensor.pir){
      const id=state.compId++;
      state.components.push({id,type:'pir',x:38,y:-18});
      for(const [pin,target,color,points] of [['V','5V','#e85648',[{x:-8,y:62},{x:-8,y:470},{x:66,y:470}]],['O','~D9','#0284c7',[{x:88,y:206}]],['G','U21_1','#111827',[{x:105,y:88}]]]){
        state.wires.push({id:state.wireId++,from:{kind:'comp',id,pin},to:{kind:'board',id:pin==='G'?proto.id:board.id,pin:target},color,points});
      }
    }
  } else if(guided && !channels){
    board.y=130;
    state.boards=[board];
    state.components=[];
    state.wires=[];
  } else if(sound || lesson?.n===3) {
    state.components=[{id:state.compId++,type:'buzzer',x:122,y:32,
      mount:{boardId:proto.id,rotation:0,holes:['U13_0','U16_0']}}];
    state.wires=[
      {id:state.wireId++,color:'#e85648',from:{kind:'board',id:board.id,pin:'~D3'},to:{kind:'board',id:proto.id,pin:'U13_4'},points:[]},
      {id:state.wireId++,color:'#111827',from:{kind:'board',id:board.id,pin:'GND'},to:{kind:'board',id:proto.id,pin:'U16_4'},points:[]}
    ];
  } else {
    const road=lesson?21:double?19:12, walk=7;
    const moduleAt=col=>({id:state.compId++,type:'traffic-light',x:26.5+8*col,y:9,
      mount:{boardId:proto.id,rotation:0,holes:[0,1,2,3].map(i=>'U'+(col+i)+'_0')}});
    state.components=[moduleAt(road)];
    if(double)state.components.push(moduleAt(walk));
    state.wires=[];
    if(wired) ['GND',...channels].forEach(ch=>{
      const i=['GND','R','Y','G'].indexOf(ch);
      state.wires.push({id:state.wireId++,color:['#111827','#ef4444','#eab308','#16a34a'][i],
        from:{kind:'board',id:board.id,pin:['GND','D2','~D3','D4'][i]},
        to:{kind:'board',id:proto.id,pin:'U'+(road+i)+'_4'},points:[]});
    });
    if(double && wired) {
      // Bridge the two ground columns. The pedestrian module's Y terminal stays open.
      const hole=(col,row)=>({kind:'board',id:proto.id,pin:'U'+col+'_'+row});
      state.wires[0].to=hole(walk,4);
      state.wires.push(
        {id:state.wireId++,color:'#111827',from:hole(walk,2),to:hole(road,2),points:[]},
        {id:state.wireId++,color:'#ef4444',from:{kind:'board',id:board.id,pin:'~D6'},to:hole(walk+1,4),points:[]},
        {id:state.wireId++,color:'#16a34a',from:{kind:'board',id:board.id,pin:'D7'},to:hole(walk+3,4),points:[]}
      );
    }
  }
  if(lesson) {
    const hole=pin=>({kind:'board',id:proto.id,pin});
    const unoPin=pin=>({kind:'board',id:board.id,pin});
    const link=(from,to,color,points=[])=>state.wires.push({id:state.wireId++,from,to,color,points});
    const ground=hole(lesson.n===3?'U16_2':'U21_2');
    const guardButton=sensor?.lift||sensor?.museum;
    const columns=lesson.n===2?[2,11]:sensor?.home?[1]:guardButton?[5]:sensor?.box?[sensor.led?8:11]:sensor?.arm?[11]:[2];
    for(const [bit,c] of columns.entries()){
      const upper=(col,row)=>'U'+col+'_'+row;
      const lower=(col,row)=>'L'+col+'_'+row;
      const mount=(type,rotation,holes,value)=>{
        const part={id:state.compId++,type,value,x:0,y:0,mount:{boardId:proto.id,rotation,holes}};
        Object.assign(part,componentPose(part,componentDef(part)));
        state.components.push(part);
      };
      mount('button',90,[upper(c+1,4),upper(c,4),lower(c+1,0),lower(c,0)]);
      const x=34+c*8-12;
      link(unoPin(guardButton?'D12':bit?'~D9':'D8'),hole(upper(c,2)),bit?'#9333ea':'#0284c7',
        [{x,y:bit?213:221},{x,y:104}]);
      if(lesson.up){
        const target=!bit && lesson.n===2?lower(11,3):lesson.n===3?'U16_3':
          sensor?.home?upper(12,1):guardButton?upper(9,3):sensor?.motor?upper(12,2):sensor?.door||sensor?.sorter||sensor?.reflex&&sensor.servo?upper(17,1):sensor?.arm?upper(17,3):upper(21,sensor?.awning||sensor?.box?1:2);
        link(hole(lower(c,4)),hole(target),'#111827',sensor?.box?[{x:202,y:186},{x:202,y:96}]:[]);
      }
      else {
        mount('resistor',0,[upper(c+1,0),upper(c+6,0)],'10kΩ');
        link(hole(upper(c+6,2)),!bit && lesson.n===2?hole(upper(17,3)):ground,'#111827');
        if(bit)link(hole(lower(2,3)),hole(lower(c,3)),'#e85648');
        else link(unoPin('5V'),hole(lower(c,4)),'#e85648',[{x:66,y:470},{x:-6,y:470},{x:-6,y:192}]);
      }
    }
  }
  const {width,height}=document.getElementById('canvas').getBoundingClientRect();
  const scale=Math.max(.1,Math.min(width/340,(height-75)/(sensor?.robot?590:sensor?.motor?530:490)));
  state.view={x:(width-300*scale)/2,y:10,s:scale};
  setMode(wired?'move':'wire');
  updateView();
  renderAll();
  snapshot();
  return true;
}
