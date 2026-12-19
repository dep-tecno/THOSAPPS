// Centimetres, seconds, clockwise headings in screen coordinates.
// The drawing, KY-033 and HC-SR04 use the same arena geometry.
export const width=150,height=76,nose=7;
// The sign is the open side in screen coordinates. Zero means a dead end.
export const courses=[[1],[-1],[1],[-1],[1],[-1,1],[0],[1,0,-1]];
export function arena(kind,n,course=0){
  const line=kind==='line',mirror=n>=6?-1:1;
  const walls=[],bars=[];
  let x=14,y=38;
  if(kind==='explorer'){
    x=19;
    const side=courses[n][course],front=[70,90,60][course];
    walls.push([front,26,10,24]);
    if(side>=0)walls.push([front-34,0,29,23]);
    if(side<=0)walls.push([front-34,53,29,23]);
  }else if(kind==='route'){
    x=27;
    const blocks=n===7?[[51,38],[51,62],[99,14]]:n===4||n===5?[[75,38]]:[];
    for(const [a,b] of blocks)walls.push([a-10,b-10,20,20]);
  }else if(kind==='escort'){
    x=32;
    const gap=[44,44,10,44,20,20,30,44][n];
    walls.push([x+nose+gap,28,18,20]);
  }else if(kind==='delivery'){
    for(const start of [42,90,124])bars.push([start,8]);
    if([2,4,5,6,7].includes(n))walls.push([78,28,9,20]);
  }else if(line){
    if(n===1)bars.push([70,9]);
    if(n===2||n===6)for(const start of [43,74,108])bars.push([start,7]);
    if(n===5||n===7)bars.push([121,26]);
  }else if(n<3){
    walls.push([112,10,9,56]);
    if(n===2)x=99;
  }else{
    y=38-21*mirror;
    walls.push([75,mirror===1?0:42,15,34]);
  }
  const track=line&&[3,4,5,7].includes(n);
  const edge=x=>38+(n===3?0:mirror*9*Math.sin((x-21)/16));
  const black=(x,y)=>bars.some(([start,size])=>x>=start&&x<=start+size&&Math.abs(y-38)<23)||
    (track&&x>=5&&x<=146&&(y-edge(x))*mirror>=0&&(y-edge(x))*mirror<=8);
  return {x,y,walls,bars,track,edge,black,mirror};
}

// Front ray against the room and axis-aligned obstacles.
function distance(world,x,y,dx,dy){
  let limit=Math.min(dx>0?(width-x)/dx:dx<0?-x/dx:Infinity,
    dy>0?(height-y)/dy:dy<0?-y/dy:Infinity);
  for(const [a,b,w,h] of world.walls){
    const x1=(a-x)/(dx||1e-12),x2=(a+w-x)/(dx||1e-12);
    const y1=(b-y)/(dy||1e-12),y2=(b+h-y)/(dy||1e-12);
    const near=Math.max(Math.min(x1,x2),Math.min(y1,y2));
    if(near>=0&&near<=Math.min(Math.max(x1,x2),Math.max(y1,y2)))limit=Math.min(limit,near);
  }
  return Math.max(2,Math.round(limit));
}
export function chassis(kind,n){
  const world=arena(kind,n);
  const state={x:world.x,y:world.y,heading:0,left:0,right:0,turnA:0,turnB:0,
    box:kind==='delivery'&&world.walls.length>0,black:false,cm:0,collision:false,lost:false,crossings:0};
  // The cart is a moving wall in the sonar and collision model. Its clock
  // advances with the AVR, so pausing and stepping also stop the cart.
  if(kind==='explorer')state.course=0;
  if(kind==='escort')state.cart={x:world.walls[0][0],leg:0,elapsed:0,moving:false,lost:false};
  function advanceCart(cart,dt){
    const speed=n===0?-16:cart.leg===1?14:-10;
    const span=n===0?2:cart.leg===1?2.5:2;
    const step=Math.min(span-cart.elapsed,dt);
    cart.elapsed+=step;
    cart.x+=speed*step;
    world.walls[0][0]=cart.x;
    cart.moving=cart.elapsed<span;
    cart.lost=n===5&&cart.leg===1&&cart.elapsed>=.8&&cart.elapsed<1.6;
  }
  function move(left,right,dt){
    // Reposition a stopped chassis without resetting the Uno or its RAM.
    if(state.nextCourse){
      state.nextCourse=false;
      if(!state.collision&&!left&&!right&&state.course+1<courses[n].length){
        Object.assign(world,arena(kind,n,++state.course));
        state.x=world.x;
        state.y=world.y;
        state.heading=0;
      }
    }
    if(state.cart?.moving&&!state.collision)advanceCart(state.cart,dt);
    if(kind==='delivery'&&!state.box)world.walls.length=0;
    state.left=left;
    state.right=right;
    state.turnA=(state.turnA+360*left*dt)%360;
    state.turnB=(state.turnB+360*right*dt)%360;
    // 12 cm wheel spacing and a nominal full speed of 40 cm/s.
    const delta=40*(left-right)/12*dt;
    const travel=20*(left+right)*dt;
    const x=state.x+travel*Math.cos(state.heading+delta/2);
    const y=state.y+travel*Math.sin(state.heading+delta/2);
    if(Math.min(x,y,width-x,height-y)<7||world.walls.some(([a,b,w,h])=>
      Math.hypot(Math.max(a-x,0,x-a-w),Math.max(b-y,0,y-b-h))<7))state.collision=true;
    if(state.collision)return;
    state.x=x;state.y=y;state.heading+=delta;
    const dx=Math.cos(state.heading),dy=Math.sin(state.heading);
    const sx=x+nose*dx,sy=y+nose*dy;
    const black=world.black(sx,sy);
    if(black&&!state.black)state.crossings++;
    state.black=black;
    if(world.track&&sx<121&&Math.abs(sy-world.edge(sx))>6)state.lost=true;
    state.cm=distance(world,sx,sy,dx,dy);
  }
  move(0,0,0);
  return {state,move};
}

// Integrate both signed L298N outputs on pin edges. Each integration window
// spans two Timer2 PWM periods on D3/D11, independent of browser frame rate.
export function attachRover(cpu,low,high,PinState,config,signal){
  const {kind,n,polarities}=config;
  const {state,move}=chassis(kind,n);
  let edge=cpu.cycles,a=0,b=0,sumA=0,sumB=0,last=edge;
  const accumulate=()=>{
    sumA+=a*(cpu.cycles-edge);
    sumB+=b*(cpu.cycles-edge);
    edge=cpu.cycles;
  };
  const bit=(port,i)=>port.pinState(i)===PinState.High?1:0;
  function change(){
    accumulate();
    a=polarities[0]*bit(low,3)*(bit(low,6)-bit(low,7));
    b=polarities[1]*bit(high,3)*(bit(low,4)-bit(low,5));
  }
  low.addListener(change);
  high.addListener(change);
  function step(){
    accumulate();
    const span=cpu.cycles-last;
    const before=state.black;
    move(sumA/span,sumB/span,span/16000000);
    last=cpu.cycles;
    sumA=sumB=0;
    if((kind==='line'||kind==='delivery')&&before!==state.black)signal(state.black);
    cpu.addClockEvent(step,2*510*64);
  }
  if(kind==='line'||kind==='delivery')signal(state.black);
  cpu.addClockEvent(step,2*510*64);
  return state;
}
