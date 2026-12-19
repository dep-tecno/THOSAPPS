import {pinNumber} from './targets.js?v=avr-53';

export function ohms(r){
  const v=r.value||'4.7kΩ';
  return parseFloat(v)*(v.includes('k')?1e3:v.includes('M')?1e6:1);
}
export function farads(c){
  const v=c.value||(c.type==='cap-cer'?'100nF':'100µF');
  return parseFloat(v)*(v.includes('p')?1e-12:v.includes('n')?1e-9:1e-6);
}

// One digital output charges a capacitor through R. Measure at the junction.
export function rcCircuit(c,{pin,single,target},components,report){
  const polar=c.type==='cap-elec';
  let node=pin(c,polar?'+':'1'),ground=pin(c,polar?'-':'2');
  if(single(node)==='GND'){
    if(polar)return report(c,'Condensador invertit. Connecta − a GND i + a la unió de la resistència i l’entrada analògica.','err');
    [node,ground]=[ground,node];
  }
  const analog=pinNumber(single(node),target,true);
  const links=components.filter(r=>r.type==='resistor'&&(pin(r,'1')===node||pin(r,'2')===node));
  const r=links[0];
  const signal=links.length===1?pinNumber(single(pin(r,pin(r,'1')===node?'2':'1')),target):null;
  if(single(ground)!=='GND'||analog===null||signal===null||signal===analog)
    return report(c,'Circuit RC. Uneix una sortida a A0–A5 amb una resistència. Posa el condensador entre aquesta entrada i GND.');
  const tau=ohms(r)*farads(c);
  if(!Number.isFinite(tau)||tau<=0)return report(c,'Revisa els valors de la resistència i del condensador.');
  return {signal,analog,tau};
}

// Follow each LED leg outwards. Only accept series paths with a single
// unambiguous continuation. A transistor switches the return, not the supply.
export function switchedLEDs({pin,single,terminals,through,external,target},components,report){
  const routes=new Map(),parts=new Map();
  if(!components.some(c=>c.type==='transistor'||c.type==='diode'))return {routes,parts};
  const edges=[],collectors=new Map();
  for(const c of components){
    if(c.type==='resistor')edges.push({c,a:pin(c,'1'),b:pin(c,'2')});
    if(c.type==='diode')edges.push({c,a:pin(c,'A'),b:pin(c,'K')});
    if(c.type==='transistor'){
      const net=pin(c,'C');
      collectors.set(net,collectors.has(net)?null:c);
    }
  }
  for(const led of components.filter(c=>/^led(-red|-green|-blue)?$/.test(c.type))){
    const seen=new Set(),diodes=[];
    let reversed=null,resistors=0;
    function trace(node,down){
      let last;
      while(!terminals.has(node)&&!external.has(node)&&!collectors.has(node)){
        if(seen.has(node))return null;
        seen.add(node);
        const next=edges.filter(e=>e!==last&&(e.a===node||e.b===node));
        if(next.length!==1)return null;
        last=next[0];
        if(last.c.type==='diode'){
          diodes.push(last.c);
          if((last.a===node)!==down)reversed=last.c;
        }else resistors++;
        node=last.a===node?last.b:last.a;
      }
      return node;
    }
    const source=trace(pin(led,'A'),false),sink=trace(pin(led,'K'),true);
    const transistor=collectors.get(sink);
    if(!diodes.length&&!transistor)continue;
    // A null route has a specific diagnostic. Avoid a second generic
    // "missing GND" on the LED or a wiring warning on the other parts.
    routes.set(led.id,null);
    for(const part of [...diodes,transistor]){
      if(part&&!parts.has(part.id))parts.set(part.id,null);
    }
    const powered=single(source)==='5V'||external.has(source);
    let label=single(source);
    if(reversed){
      report(reversed,'Díode invertit. Orienta la banda K cap al retorn a GND.','err');
      continue;
    }
    if(!resistors){
      report(led,'Falta una resistència en sèrie amb el LED.');
      continue;
    }
    if(transistor){
      if(terminals.has(sink)||external.has(sink)){
        report(transistor,'Connecta el col·lector C al LED sense unir-lo directament a la placa.');
        continue;
      }
      if(!powered){
        report(led,'Per controlar el LED amb un BC547, alimenta’l des de 5 V amb una resistència en sèrie.');
        continue;
      }
      if(single(pin(transistor,'E'))!=='GND'){
        report(transistor,'Connecta l’emissor E a GND.');
        continue;
      }
      const base=pin(transistor,'B');
      label=base===sink||seen.has(base)?'':single(through(base));
    }else if(single(sink)!=='GND'){
      report(led,'Revisa el retorn del càtode K a GND i el sentit del LED.');
      continue;
    }
    const number=powered&&!transistor?-1:pinNumber(label,target);
    if(number===null){
      if(transistor)report(transistor,'Connecta la base B a una sortida amb una resistència pròpia.');
      else report(led,'Revisa la connexió de l’ànode A cap a una sortida o 5 V.');
      continue;
    }
    const route={number,label};
    routes.set(led.id,route);
    if(transistor)parts.set(transistor.id,route);
    for(const d of diodes)parts.set(d.id,route);
  }
  return {routes,parts};
}
