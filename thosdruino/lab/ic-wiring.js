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
  const farad=matches[0].value||(matches[0].type==='cap-cer'?'100nF':'100µF');
  const C=parseFloat(farad)*(farad.includes('p')?1e-12:farad.includes('n')?1e-9:1e-6);
  const ohms=r=>{
    const v=r.value||'4.7kΩ';
    return parseFloat(v)*(v.includes('k')?1e3:v.includes('M')?1e6:1);
  };
  const high=Math.LN2*(ohms(a)+ohms(b))*C,low=Math.LN2*ohms(b)*C;
  if(!Number.isFinite(high+low)||Math.min(high,low)<.00001)
    return fail('Augmenta R o C. La simulació necessita almenys 10 µs per nivell.');
  used.add(matches[0]);
  if(bypass)used.add(bypass);
  return {high,low};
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
    const inputs=c.type==='mcp3008'?['/CS','CLK','DIN']:c.type==='mcp4921'?['/CS','CLK','DIN','/LDAC']:gate?gates.flatMap(g=>g.ins):c.type==='ne555'?['RST']:
      Object.keys(nets).filter(k=>k!==v&&k!==g&&!outputs.includes(k));
    if(gate&&!gates.length){report(c,'Tria una porta i connecta les entrades.');continue}
    const pins={},levels={},driven=[],analog={};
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
    const device={type:c.type,id:c.id,pins,driven,logic:{model,nets,inputs,outputs,levels,analog,gate,gates,timing}};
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
