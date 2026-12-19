'use strict';
// A single transition rule for the guided lesson and the open simulator.
const QGame=(()=>{
  const walls=[3,5,6,8,16,17,18],dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  function dest(pos,a,blocked){
    const x=pos%5+dirs[a][0],y=Math.floor(pos/5)+dirs[a][1],p=5*y+x;
    return x<0||x>4||y<0||y>4||blocked.includes(p)?pos:p;
  }
  function transition(m,rand=Math.random,forced=null,learn=true){
    const from=m.pos,before=m.q[from].slice(),best=Math.max(...before);
    const options=before.flatMap((n,i)=>n===best?[i]:[]);
    const random=learn&&forced===null&&rand()<m.explore/100;
    const a=forced??(random?Math.floor(rand()*4):learn?options[Math.floor(rand()*options.length)]:options[0]);
    const to=dest(from,a,m.walls),reward=to===24?m.goal:to===from?m.hit:m.cost;
    const future=to===24?0:Math.max(...m.q[to]),target=reward+.93*future;
    if(learn)m.q[from][a]+=.35*(target-before[a]);
    return {from,to,a,reward,before,future,target,after:m.q[from][a],
      reason:forced!==null?'manual':!learn?'test':random?'explore':options.length>1?'tie':'best'};
  }
  function fresh(config={}){
    return {walls:[...(config.walls??walls)],hit:config.hit??-20,goal:config.goal??100,cost:config.cost??-1,explore:config.explore??25,
      seed:config.seed??42,q:Array.from({length:25},()=>[0,0,0,0]),episodes:0,log:[],first:null,last:null,pos:0,turn:0,score:0,hits:0,path:[0]};
  }
  const ended=m=>m.pos===24||m.turn>=100;
  function resetRun(m,pos=0){
    Object.assign(m,{pos,path:[pos],turn:0,score:0,hits:0,last:null});
  }
  function walk(m,a=null,learn=true){
    if(ended(m))resetRun(m);
    const rand=()=>((m.seed=(Math.imul(1664525,m.seed)+1013904223)>>>0)/4294967296);
    const t=transition(m,rand,a,learn);
    m.pos=t.to;m.last=t;m.path.push(t.to);m.score+=t.reward;m.turn++;
    if(t.to===t.from)m.hits++;
    if(learn&&ended(m)){
      const record={turn:m.turn,hits:m.hits,score:m.score,success:m.pos===24};
      m.episodes++;m.log.push(record);m.first??=record;
      if(m.log.length>100)m.log.shift();
    }
    return t;
  }
  function train(m,n){
    const target=m.episodes+n;
    while(m.episodes<target)walk(m);
  }
  function probe(m){
    const p=fresh(m);p.q=m.q;
    do{walk(p,null,false)}while(!ended(p));
    return p;
  }
  // Connectivity is used only by the editor and to explain the human score.
  function shortest(blocked){
    const queue=[[0]],seen=new Set([0]);
    for(const path of queue){
      for(let a=0;a<4;a++){
        const next=dest(path.at(-1),a,blocked);
        if(next===24)return [...path,next];
        if(!seen.has(next)){seen.add(next);queue.push([...path,next])}
      }
    }
    return null;
  }
  return {walls,dest,transition,fresh,walk,ended,resetRun,train,probe,shortest};
})();
