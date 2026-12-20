import {ohms,farads} from './discretes.js?v=avr-54';
import {pinNumber} from './targets.js?v=avr-53';
// Resolve the DIP pins against the same ideal nets as the Uno and breadboard.
// Keep net identifiers, not GPIO masks: a chip can drive another chip directly.
function timer(c,{pin,single,terminals},components,report,used){
  const dis=pin(c,'DIS'),cap=pin(c,'TR');
  const fail=reason=>{report(c,reason);return null};
  if(cap!==pin(c,'THR')||cap===dis||terminals.has(dis)||terminals.has(cap))
    return fail('Uneix TR (2) i THR (6). Deixa DIS (7) entre les dues resistències.');
  const at=(part,a,b,node)=>pin(part,a)===node?pin(part,b):pin(part,b)===node?pin(part,a):null;
  const rs=components.filter(r=>r.type==='resistor'&&at(r,'1','2',dis)!=null);
  const a=rs.find(r=>single(at(r,'1','2',dis))==='5V');
  const b=rs.find(r=>at(r,'1','2',dis)===cap);
  if(!a||!b||rs.length!==2)return fail('Connecta RA de 5 V a DIS i RB de DIS a TR i THR.');
  const capacitors=components.filter(p=>p.type==='cap-elec'||p.type==='cap-cer');
  const matches=capacitors.filter(p=>p.type==='cap-elec'?pin(p,'+')===cap&&single(pin(p,'-'))==='GND':
    single(at(p,'1','2',cap))==='GND');
  if(matches.length!==1)return fail('Cal un condensador entre TR i GND. Si té polaritat, posa el positiu a TR.');
  const cv=pin(c,'CV');
  const bypass=capacitors.find(p=>p.type==='cap-cer'&&single(at(p,'1','2',cv))==='GND');
  if(terminals.has(cv)||cv===cap||cv===dis)return fail('Deixa CV lliure o posa un condensador ceràmic a GND.');
  const C=farads(matches[0]);
  const high=Math.LN2*(ohms(a)+ohms(b))*C,low=Math.LN2*ohms(b)*C;
  if(!Number.isFinite(high+low)||Math.min(high,low)<.00001)
    return fail('Augmenta R o C. La simulació necessita almenys 10 µs per nivell.');
  used.add(matches[0]);
  if(bypass)used.add(bypass);
  // Both capacitors belong to this timer, not to independent peripherals.
  return {high,low,capacitors:[matches[0].id,...(bypass?[bypass.id]:[])]};
}

// LM393 with two independent open-collector outputs. Resolve only the
// classroom voltage sources, using the same breadboard nets as the Uno.
function comparatorWiring(c,nets,{pin,single,terminals},components,connected,target,devices,used,report){
  const rails={'5V':5,'3V3':3.3,GND:0};
  const rail=n=>rails[single(n)];
  const other=(r,n)=>pin(r,'1')===n?pin(r,'2'):pin(r,'2')===n?pin(r,'1'):null;
  const resistors=components.filter(r=>r.type==='resistor');
  const branches=n=>resistors.filter(r=>other(r,n)!=null).map(r=>({v:rail(other(r,n)),r:ohms(r)}));
  const volts={},pulls={},controls=new Map();
  for(const key of ['1OUT','2OUT']){
    const n=nets[key];
    if(!connected(n))continue;
    const pull=branches(n).filter(b=>b.v===5&&b.r>0);
    if(pull.length!==1){
      report(c,'Afegeix una resistència de polarització entre '+key+' i 5 V, per exemple de 10 kΩ.');
      return;
    }
    pulls[key]=true;
  }
  // With a resistor above the potentiometer, its top terminal also
  // supplies a fixed reference for the other half of the comparator.
  for(const pot of components.filter(p=>p.type==='pot')){
    const w=pin(pot,'W');
    for(const [a,b] of [['G','V'],['V','G']]){
      if(rail(pin(pot,a))!==0)continue;
      const top=pin(pot,b),rs=branches(top);
      let high=rail(top);
      if(high==null&&!terminals.has(top)&&rs.length===1&&rs[0].v>0){
        const r=pot.value?ohms(pot):10000;
        high=rs[0].v*r/(r+rs[0].r);
        volts[top]=high;
      }
      if(high>0)controls.set(w,{part:pot,reverse:a==='V',high});
    }
  }
  for(const ldr of components.filter(p=>p.type==='ldr')){
    for(const [a,b] of [['1','2'],['2','1']]){
      const v=rail(pin(ldr,a)),n=pin(ldr,b),rs=branches(n);
      if(rs.length===1&&rs[0].r>0&&(v===5&&rs[0].v===0||v===0&&rs[0].v===5))
        controls.set(n,{part:ldr,reverse:v===0,resistance:rs[0].r});
    }
  }
  const sources=[];
  for(const key of ['1IN+','1IN-','2IN+','2IN-']){
    const n=nets[key],control=controls.get(n);
    const number=pinNumber(single(n),target,true);
    if(rail(n)!=null)volts[n]=rail(n);
    else if(control&&(!terminals.has(n)||number!=null)){
      const {part,reverse,high,resistance}=control;
      if(!used.has(part)&&!sources.some(s=>s.c===part)){
        sources.push({c:part,device:{type:part.type,id:part.id,logicAnalog:n,reverse,high,resistance,
          pins:number==null?{}:{analog:number},driven:number==null?[]:['analog']}});
      }
    }else if(volts[n]==null){
      const rs=branches(n),top=rs.find(b=>b.v>0),bottom=rs.find(b=>b.v===0);
      if(!terminals.has(n)&&rs.length===2&&top&&bottom)
        volts[n]=top.v*bottom.r/(top.r+bottom.r);
      else{
        report(c,'Defineix '+key+' amb una tensió fixa, un potenciòmetre o un divisor de tensió.');
        return;
      }
    }
  }
  for(const source of sources){used.add(source.c);devices.push(source)}
  return {volts,pulls};
}

export function logicWiring(wiring,components,report,target){
  const {pin,single,terminals,through}=wiring;
  const used=new Set(),devices=[],drivers=new Map(),invalid=new Set();
  const parts=components.filter(c=>COMPS[c.type].logic);
  if(!parts.length)return {used,devices};
  const loads=new Map();
  for(const c of components)for(const p of COMPS[c.type].pins){
    const net=pin(c,p.id);
    loads.set(net,(loads.get(net)||0)+1);
  }
  const connected=n=>terminals.has(n)||loads.get(n)>1;
  for(const c of parts){
    used.add(c);
    const def=COMPS[c.type],{model,outputs,gate}=def.logic;
    const nets=Object.fromEntries(def.pins.map(p=>[p.signal||p.id,pin(c,p.id)]));
    const v=nets.VDD?'VDD':'VCC',g=nets.DGND?'DGND':v==='VDD'?'VSS':'GND';
    if(single(nets[v])!=='5V'||single(nets[g])!=='GND'){
      report(c,'Connecta '+v+' a 5 V i '+g+' a GND.');continue;
    }
    if(nets.VREF&&(single(nets.VREF)!=='5V'||nets.AGND&&single(nets.AGND)!=='GND')){
      report(c,'Connecta VREF a 5 V.'+(nets.AGND?' Connecta també AGND a GND.':''));continue;
    }
    const timing=c.type==='ne555'?timer(c,wiring,components,report,used):null;
    if(c.type==='ne555'&&!timing)continue;
    const gates=gate?outputs.map((out,i)=>({out,ins:gate==='NOT'?[i+1+'A']:[i+1+'A',i+1+'B']}))
      .filter(({out,ins})=>[out,...ins].some(key=>connected(nets[key]))):[];
    const comparator=c.type==='lm393'?comparatorWiring(c,nets,wiring,components,connected,target,devices,used,report):null;
    if(c.type==='lm393'&&!comparator)continue;
    const inputs=comparator?[]:c.type==='mcp3008'?['/CS','CLK','DIN']:c.type==='mcp4921'?['/CS','CLK','DIN','/LDAC']:gate?gates.flatMap(g=>g.ins):c.type==='ne555'?['RST']:
      Object.keys(nets).filter(k=>k!==v&&k!==g&&!outputs.includes(k));
    if(gate&&!gates.length){report(c,'Tria una porta i connecta les entrades.');continue}
    const pins={},levels={},driven=[],analog=comparator?.volts||{};
    if(c.type==='mcp3008'){
      for(let i=0;i<8;i++){
        const n=nets['CH'+i],v=single(n);
        if(['GND','5V','3V3'].includes(v))analog[n]={'GND':0,'5V':5,'3V3':3.3}[v];
        const pot=components.find(p=>p.type==='pot'&&pin(p,'W')===n);
        if(!pot||[single(pin(pot,'V')),single(pin(pot,'G'))].sort().join()!=='5V,GND')continue;
        if(!used.has(pot)){
          used.add(pot);
          const input=pinNumber(v,target,true);
          devices.push({c:pot,device:{type:'pot',id:pot.id,logicPot:n,pins:input>=target.base?{analog:input}:{},
            driven:input>=target.base?['analog']:[],reverse:single(pin(pot,'V'))==='GND'}});
        }
      }
    }
    for(const key of [...inputs,...outputs]){
      const n=nets[key],label=single(n),num=pinNumber(label,target,key==='VOUT')??pinNumber(label,target);
      if(num!=null)pins[key]=num;
      if(outputs.includes(key)){
        if(key==='VOUT'&&num!=null&&num<target.base){
          report(c,'Per llegir VOUT tria una entrada analògica.');invalid.add(c);
        }
        if(num!=null)driven.push(key);
        if(drivers.has(n)||terminals.has(n)&&num==null){
          report(c,'Sortida '+key+' unida a una altra sortida o a l’alimentació. Separa els cables.','err');
          invalid.add(c);if(drivers.has(n))invalid.add(drivers.get(n));continue;
        }
        drivers.set(n,c);
      }else if(label==='GND'||label==='5V')levels[n]=label==='5V';
    }
    const device={type:c.type,id:c.id,pins,driven,logic:{model,nets,inputs,outputs,levels,analog,gate,gates,timing,pulls:comparator?.pulls}};
    devices.push({c,device});
  }
  const buttons=new Map();
  for(const {c,device} of devices){
    if(!device.logic)continue;
    const {inputs,nets,levels}=device.logic;
    for(const key of inputs){
      const n=nets[key];
      if(n in levels||drivers.has(n)||key in device.pins||buttons.has(n))continue;
      const pull=single(through(n));
      if(pull==='GND'||pull==='5V'){
        const button=components.find(b=>b.type==='button'&&[['1','3'],['3','1']].some(([a,z])=>
          pin(b,a)===n&&single(pin(b,z))===(pull==='GND'?'5V':'GND')));
        if(button){
          used.add(button);
          buttons.set(n,{type:'button',id:button.id,pins:{},logicButton:{net:n,up:pull==='5V',key}});
        }else levels[n]=pull==='5V';
      }else{
        report(c,'Falta un nivell definit a '+key+'. Connecta aquesta entrada a un senyal, a 5 V o a GND.');
        invalid.add(c);
      }
    }
  }
  // Propagate broken connections before passing the circuit to the worker.
  let changed=true;
  while(changed){
    changed=false;
    for(const {c,device} of devices){
      if(!device.logic)continue;
      const {inputs,nets}=device.logic;
      if(invalid.has(c)||!inputs.some(k=>invalid.has(drivers.get(nets[k]))))continue;
      invalid.add(c);changed=true;
    }
  }
  return {used,devices:[...devices.filter(d=>!invalid.has(d.c)).map(d=>d.device),...buttons.values()]};
}

export function logicOutputs(devices){
  const outputs=new Map();
  devices.forEach((d,index)=>{
    if(!d.logic)return;
    for(const key of d.logic.outputs)if(key!=='VOUT')outputs.set(d.logic.nets[key],{index,key,label:d.logic.model+' '+key});
  });
  return outputs;
}
