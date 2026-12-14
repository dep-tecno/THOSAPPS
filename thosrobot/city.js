(() => {
  const model=window.robotModel,board=model.maps.find(b=>b.crossing);
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const time=()=>reduced?.matches?0:performance.now()/1000;
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const navy='#0e1831',white='#effaff',gold='#ffd166',mint='#48ffd5',pink='#ff6085';
  const names={school:'ESCOLA',station:'ESTACIÓ',hospital:'HOSPITAL',park:'PARC'};
  const colors={school:gold,station:'#88caff',hospital:pink,park:mint};
  const blocks=board.walls.filter(w=>!w.radius);
  function aim(m,n,p){
    if(m.traffic&&!p.completed)return p.gates.length?[320,60]:[560,220];
    return m.goal??m.route[Math.min(n,m.route.length-1)];
  }
  function hint(p,m){
    if(m.id==='slapshot-home')return 'Revisa la distància fins a l’escola. Cada tram entre cruïlles fa 60 cm.';
    if(m.avoidWalls&&p.hitWall)return 'Has topat. Torna a provar el trajecte pel centre dels carrers.';
    if(m.traffic)return !p.completed?'A la cruïlla, comprova «Obstacle» amb «Si… aleshores… si no…» i fes el primer tram dins la branca corresponent.':'Acaba a la bandera de l’estació.';
    if(m.id==='slapshot-crossing')return 'Atura’t sobre la franja amb «Avança fins a la línia».';
    return m.tasks?.[p.completed]?.hint??(m.bothLeds?'Acaba a l’hospital amb els dos LED encesos.':'Atura’t dins de la meta.');
  }
  function rect(c,x,y,w,h,col,r=0){
    c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill();
  }
  function dot(c,x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function glow(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col+'a8');g.addColorStop(1,col+'00');dot(c,x,y,r,g);
  }
  function text(c,x,y,str,size,col){
    c.font='900 '+size+'px system-ui';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y);
  }
  function line(c,x,y,u,v,col,w=2){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  let ground;
  function floor(){
    if(ground)return ground;
    ground=canvas(1280,880);
    const c=ground.getContext('2d');c.scale(2,2);
    rect(c,320,220,640,440,'#14223e');
    for(let i=0;i<640;i+=16)for(let j=0;j<440;j+=16)rect(c,i,j,15,15,'#223257');
    for(const [w,col] of [[74,'#8997b8'],[70,'#13223c'],[64,'#3b4964']]){
      for(const x of [80,320,560])rect(c,x,220,w,440,col);
      for(const y of [60,220,380])rect(c,320,y,640,w,col);
    }
    c.setLineDash([12,10]);
    for(const y of [60,220,380])for(const x of [120,360])line(c,x,y,x+160,y,'#bfc4d3');
    for(const x of [80,320,560])for(const y of [103,263])line(c,x,y,x,y+77,'#bfc4d3');
    c.setLineDash([]);
    for(const b of blocks){
      rect(c,b.x,b.y,b.width,b.height,colors[b.feature],10);
      rect(c,b.x,b.y,b.width-4,b.height-4,b.feature==='park'?'#14615a':'#273254',9);
      for(const x of [b.x-71,b.x+71])for(const y of [b.y-37,b.y+37]){
        glow(c,x,y,32,'#ffb72b');dot(c,x,y,3,'#fff6b8');
      }
    }
    const s=board.crossing;
    rect(c,s.x,s.y,s.width,s.height,'#080c15');
    for(let j=0;j<7;j++)rect(c,231,354+j*8,34,5,white);
    for(const x of [454,506])rect(c,x,380,3,54,'#ace7ff');
    rect(c,480,406,55,3,'#ace7ff');
    for(const [r,col] of [[29,white],[26,'#147969'],[20,'#253654'],[16,'#5ad6fa'],[12,'#1173a9'],[5,white]])dot(c,80,220,r,col);
    for(const x of [16,624]){rect(c,x,220,27,440,'#0e162a');rect(c,x,220,2,440,'#536286');}
    return ground;
  }
  function badge(c,x,y,label,active,done){
    const col=active?gold:done?mint:'#92c9ff';
    glow(c,x,y,35,col);dot(c,x,y,21,col);dot(c,x,y,18,navy);
    const symbol={flag:'⚑',led:'LED',light:'☀',stop:'!',school:'E'}[label]??label;
    if(label==='flag'){
      line(c,x-7,y+11,x-7,y-11,white,2);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++)rect(c,x-4+i*6,y-8+j*6,6,6,(i+j)%2?navy:col);
    }else text(c,x,y,done?'✓':symbol,label==='led'?13:20,col);
  }
  function marks(c,m,n,p){
    if(!m)return;
    const [x,y]=model.startFor(board,m);
    dot(c,x,y,23,mint);dot(c,x,y,20,'#175157');
    if(m.traffic&&!n)badge(c,...aim(m,n,p),'1',true,false);
    if(m.goal)badge(c,...m.goal,m.id==='slapshot-home'?'E':'flag',!m.traffic||!!n,false);
    m.route?.forEach(([u,v,label],i)=>badge(c,u,v,label,i===n,i<n));
  }
  function buildings(c){
    for(const b of blocks){
      const {x,y,feature:f}=b,col=colors[f];
      if(f==='park'){
        for(let i=0;i<11;i++){
          const u=x-59+i*12,v=y+(i%2?19:-19);
          dot(c,u+2,v+3,12,'#082f36');dot(c,u,v,10,'#208455');dot(c,u-2,v-2,7,'#60cb79');
        }
      }else{
        rect(c,x,y+4,126,60,'#0a142a',5);rect(c,x,y,124,58,'#42547a',5);
        for(let i=-4;i<=4;i++)for(const k of [-1,1])rect(c,x+i*13,y+k*21,8,7,(i+k)%3?col:'#192c4a',2);
      }
      rect(c,x,y,110,28,navy,5);text(c,x+(f==='hospital'?7:0),y,names[f],15,col);
      if(f==='hospital'){rect(c,x-46,y,13,5,pink);rect(c,x-46,y,5,13,pink);}
    }
  }
  function car(c,x,y,col,w=17,h=33){
    rect(c,x,y,w,h,col,4);rect(c,x,y,w-4,h*.58,navy,3);rect(c,x,y,w-5,h*.29,col,2);
    for(const s of [-1,1]){dot(c,x+s*5,y-h/2+2,2,white);dot(c,x+s*5,y+h/2-2,2,pink);}
  }
  function hud(c,w,h,m,p,plan=false){
    if(!m?.traffic && m?.id!=='slapshot-light')return;
    const blocked=p.gates.length>0;
    const label=m.traffic?(blocked?'1/2 · CARRER TALLAT':'2/2 · PAS LLIURE'):(blocked?'ESPERA LA LLUM':'POTS PASSAR');
    c.save();c.translate(w/2,plan?14:22);
    rect(c,0,0,192,25,navy,9);dot(c,-84,0,5,blocked?pink:mint);
    text(c,6,0,label,13,white);c.restore();
  }
  function top(c,map,m,n,p){
    const t=time();
    c.drawImage(floor(),0,0,640,440);buildings(c);marks(c,m,n,p);
    for(const s of [-1,1]){
      const x=320+s*304,y=(t*43+150+s*58)%500-30;
      for(let j=0;j<2;j++){
        c.save();c.translate(x,(y+250*j+30)%500-30);if(s===1)c.rotate(Math.PI);
        car(c,0,0,j?pink:'#4197e4');glow(c,0,-18,14,'#a2dbff');c.restore();
      }
    }
    const wait=m?.id==='slapshot-light'&&p.gates.length;
    for(const g of p.gates??[]){
      if(wait){rect(c,g.x,g.y,5,64,'#ff505d');continue;}
      car(c,g.x,g.y,redCar,20,68);glow(c,g.x,g.y-31,16,gold);
    }
    for(const y of [340,420]){
      rect(c,261,y,32,14,navy,5);dot(c,253,y,5,wait?pink:'#533547');dot(c,269,y,5,wait?'#215047':mint);
      glow(c,wait?253:269,y,16,wait?pink:mint);
    }
    const y=wait?380+28*Math.sin(t*1.4):422;
    dot(c,230,y,6,gold);dot(c,230,y-3,4,'#91512e');
    hud(c,640,440,m,p,true);
  }
  const redCar='#ff565d';
  function preview(){
    const el=canvas(320,220),c=el.getContext('2d');c.scale(.5,.5);
    const m=model.missionById('slapshot-goal');
    top(c,board,m,0,model.initialPose(board,m));return el.toDataURL();
  }
  window.cityView={board,canvas,blocks,names,colors,time,floor,marks,hud,top,aim,hint,preview};
})();
