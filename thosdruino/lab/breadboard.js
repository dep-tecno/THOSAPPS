export function breadboard(board,proto,append=false){
  if(!append){
    state.components=[];
    state.wires=[];
  }
  function mount(type,holes,rotation=0,props={}){
    const c={id:state.compId++,type,x:0,y:0,mount:{boardId:proto.id,holes,rotation},...props};
    Object.assign(c,componentPose(c,componentDef(c)));
    state.components.push(c);
  }
  function wire(from,to,color,points=[]){
    const end=pin=>typeof pin==='object'?pin:({kind:'board',id:pin.startsWith('@')?board.id:proto.id,pin:pin.replace('@','')});
    state.wires.push({id:state.wireId++,from:end(from),to:end(to),color,points:points.map(([x,y])=>({x,y}))});
  }
  const pad=(upper,col,row)=>(upper?'U':'L')+col+'_'+row;
  return {mount,wire,pad};
}
