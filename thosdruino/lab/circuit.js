export function uno() {
  const boards=state.boards.filter(b=>!['mb102','proto830','proto400'].includes(b.type));
  return boards.length===1 && boards[0].type==='uno' ? boards[0] : null;
}

// Collapse ideal conductors, keeping resistors as distinct edges.
export function lamps(board,buzzers=[]) {
  const nets=new Map();
  function root(key) {
    if (!nets.has(key)) return key;
    const value=root(nets.get(key));
    nets.set(key,value);
    return value;
  }
  const net=e=>root(electricalTerminal(state.boards,e).key);
  for(const {from,to} of [...state.wires,...mountedConnections()]) {
    const a=net(from),b=net(to);
    if(a!==b) nets.set(a,b);
  }
  const pin=(c,pin)=>net({kind:'comp',id:c.id,pin});
  const terminals=new Map();
  for(const {id,net:alias} of BOARDS.uno.pins) {
    const n=net({kind:'board',id:board.id,pin:id});
    const label=pinRole(alias||id)==='gnd'?'GND':(alias||id).replace(/^~/,'').replace(/^(TX|RX)/,'D');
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
  const result=[];
  for(const c of state.components) {
    if(c.type==='buzzer') {
      if(single(pin(c,'+'))==='D3' && single(pin(c,'-'))==='GND')buzzers.push(c.id);
      continue;
    }
    const module=c.type==='traffic-light';
    if(!module && !/^led(-red|-green|-blue)?$/.test(c.type)) continue;
    const k=pin(c,module?'GND':'K');
    for(const channel of module?'RYG':'A') {
      const a=pin(c,channel);
      if(a===k) continue;
      const direct=single(k)==='GND';
      const drive=direct ? (module && single(a) ? a : through(a)) :
        (!module && single(through(k))==='GND' ? a : null);
      const label=single(drive);
      if(!/^D\d+$/.test(label)) continue;
      const bit=1<<Number(label.slice(1));
      const element=document.querySelector('#comp-'+c.id+' [data-lamp="'+channel+'"]');
      const color=({R:'red',Y:'gold',G:'lime'})[channel]||c.ledColor||c.type.split('-')[1]||'red';
      if(element) result.push({element,bit,color,label,channel,component:c});
    }
  }
  return result;
}

export function prepare(channels, wired, guided=false, double=false, sound=false) {
  if (!guided && (state.boards.length||state.components.length||state.texts.length||state.wires.length) &&
      !confirm('Vols substituir el muntatge actual? Podràs recuperar-lo amb Desfer. El codi es conserva.')) return false;
  cancelWire();
  select(null);
  const board={id:state.boardId++,type:'uno',x:0,y:245};
  const proto={id:state.boardId++,type:'proto400',x:16,y:52};
  state.boards=[board,proto];
  state.texts=[];
  if(sound) {
    state.components=[{id:state.compId++,type:'buzzer',x:122,y:32,
      mount:{boardId:proto.id,rotation:0,holes:['U13_0','U16_0']}}];
    state.wires=[
      {id:state.wireId++,color:'#e85648',from:{kind:'board',id:board.id,pin:'~D3'},to:{kind:'board',id:proto.id,pin:'U13_4'},points:[]},
      {id:state.wireId++,color:'#111827',from:{kind:'board',id:board.id,pin:'GND'},to:{kind:'board',id:proto.id,pin:'U16_4'},points:[]}
    ];
  } else {
    const road=double?19:12, walk=7;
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
  const {width,height}=document.getElementById('canvas').getBoundingClientRect();
  const scale=Math.max(.1,Math.min(width/340,(height-75)/490));
  state.view={x:(width-300*scale)/2,y:10,s:scale};
  setMode(wired?'move':'wire');
  updateView();
  renderAll();
  snapshot();
  return true;
}
