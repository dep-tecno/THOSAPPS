(() => {
  const model=window.robotModel,board=model.maps.find(b=>b.id==='tipping');
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const time=()=>media?.matches?0:performance.now()/1000;
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const ink='#28333f',yellow='#ffbd16',orange='#ed5c21',cream='#fff4c9',steel='#64788b',tau=Math.PI*2;
  const byType=key=>board.walls.find(w=>w.feature===key);
  const pivot=byType('crane'),span=board.trench;
  function motion(pose){
    const t=time(),ready=!pose.gates?.length;
    const f=ready?1:pose.craneAt==null?0:Math.min(1,Math.max(0,pose.seconds-pose.craneAt));
    const a=Math.atan2(span.y-pivot.y,span.x-pivot.x);
    const angle=ready?a:media?.matches?0:a-(.93+.26*Math.cos(t*.8))*Math.max(0,1-f*2);
    return {t,ready,angle,tilt:ready||media?.matches?0:Math.sin(Math.PI*f),lift:ready?0:media?.matches?1:Math.min(1,2*(1-f)),reach:Math.hypot(span.x-pivot.x,span.y-pivot.y)};
  }
  function aim(m,progress){
    if(m.id==='tipping-road'&&!progress)return m.route[1];
    const {x,y}=board.bays.M;
    return m.route?.[Math.min(progress,m.route.length-1)]??m.goal??[x,y,'M'];
  }
  function hint(p,m){
    if(m.avoidWalls&&p.hitWall)return 'Has topat. Torna a provar el pas entre els munts de sorra.';
    if(p.cargo && (!p.completed || !model.inBay(p.cargo[0],board,m)))return 'Deixa la bobina sencera dins de M. Ajusta la distància d’empenta.';
    if(m.requireSensor)return 'Atura’t davant de la tanca amb «Avança fins a un obstacle».';
    return m.tasks?.[p.completed]?.hint??'Atura’t dins de la meta.';
  }
  function rect(c,x,y,w,h,col,r=0){
    c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill();
  }
  function dot(c,x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function line(c,x,y,u,v,col,w=2){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function text(c,x,y,str,size,col){
    c.font='900 '+size+'px system-ui';c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y);
  }
  function stripe(c,x,y,w,h,red=false){
    c.save();c.translate(x,y);rect(c,0,0,w,h,red?'#fff':yellow);c.clip();
    for(let i=-w/2-h;i<w/2+h;i+=12)line(c,i,-h/2,i-h/2,h/2,red?'#de3429':ink,6);
    c.restore();
  }
  function mound(c,x,y,r){
    dot(c,x+5,y+5,r,'#68381859');
    const g=c.createRadialGradient(x-r*.35,y-r*.43,0,x,y,r);
    g.addColorStop(0,'#ffe995');g.addColorStop(.68,'#edac41');g.addColorStop(1,'#a55924');dot(c,x,y,r,g);
    for(let i=0;i<60;i++){
      const d=r*Math.sqrt((i*37%61)/62);
      dot(c,x+Math.sin(i*12)*d,y+Math.cos(i*12)*d,i%3+1,i%2?'#9c481745':'#fff5b34d');
    }
  }
  function vehicle(c,w){
    const truck=w.feature==='truck';
    c.save();c.translate(w.x,w.y);rect(c,3,5,w.width,w.height,'#54321655',9);
    for(const k of [-1,1]){
      rect(c,0,k*22,truck?88:70,13,ink,5);
      for(let x=-30;x<=30;x+=7)rect(c,x,k*22,3,12,'#515964');
    }
    rect(c,0,0,truck?96:74,41,'#cd6018',6);
    rect(c,0,-2,truck?96:74,39,yellow,5);
    rect(c,-23,0,21,34,ink,5);rect(c,-26,0,8,29,'#80bfce',3);
    if(truck){
      rect(c,16,0,62,47,'#e6901f',3);rect(c,16,0,55,40,'#8e5425');
      for(let i=0;i<32;i++)dot(c,(-5+i*13%44),(-14+i*7%29),6,i%2?'#d29659':'#f7bc64');
    }else{
      dot(c,7,0,15,ink);c.translate(7,0);c.rotate(-.8+.24*Math.sin(time()*1.7));
      rect(c,26,0,62,13,ink,4);rect(c,26,0,60,9,yellow,4);
      rect(c,52,0,14,32,ink,4);stripe(c,48,0,7,25);
    }
    c.restore();
  }
  function building(c,w,done){
    c.save();c.translate(w.x,w.y);
    rect(c,5,6,w.width,w.height,'#59422b66',4);
    rect(c,0,0,w.width,w.height,done?'#175477':'#71808a',4);
    rect(c,0,0,108,112,done?'#d2f3ff':'#405066',3);
    if(done){
      for(const i of [-32,0,32])for(const j of [-35,35])rect(c,i,j,25,26,'#26749a',2);
      rect(c,0,0,140,35,'#193052',4);text(c,0,0,'THOS I CODINA',14,'#fff');
      line(c,-49,-49,-49,-78,ink,3);rect(c,-25,-68,46,16,'#00a587');text(c,-25,-68,'THOS',11,'#fff');
    }else{
      for(const k of [-52,0,52]){
        rect(c,k,0,5,112,'#9fbbcd');rect(c,0,k,110,5,'#9fbbcd');
        for(const y of [-52,0,52]){rect(c,k,y,12,12,ink);rect(c,k,y,8,8,orange);}
      }
      for(const x of [-52,0])for(const y of [-52,0])line(c,x,y,x+52,y+52,yellow,3);
      stripe(c,0,62,120,6);
    }
    c.restore();
  }
  let ground;
  function floor(){
    if(ground)return ground;
    ground=canvas(1280,880);
    const c=ground.getContext('2d');c.scale(2,2);
    rect(c,320,220,640,440,'#ce9e63');
    for(const [x,y,w,h] of [[178,360,340,65],[160,290,65,161],[310,220,594,68],[340,290,62,153],[140,140,224,225]])
      rect(c,x,y,w,h,'#e6c690',14);
    for(let i=0;i<3200;i++){
      const x=(i*173.54)%640,y=(i*i*11.352)%440;
      dot(c,x,y,.5+i%3*.45,i%2?'#713a191c':'#ffffee40');
    }
    for(const y of [204,236,344,376]){
      c.setLineDash([3,5]);line(c,18,y,y>300?365:610,y,'#75441a28',7);c.setLineDash([]);
    }
    for(const y of [186,254]){
      c.setLineDash([20,12]);line(c,24,y,610,y,cream,3);c.setLineDash([]);
    }
    rect(c,430,220,68,440,'#4e3429');
    for(let i=0;i<22;i++){
      rect(c,430,10+i*20,58,18,i%2?'#734936':'#674031');
      rect(c,430,10+i*20,39,16,'#412f2c');
    }
    for(const x of [393,467]){
      c.save();c.translate(x,220);c.rotate(Math.PI/2);stripe(c,-132,0,176,7);stripe(c,132,0,176,7);c.restore();
    }
    for(const w of board.walls){
      if(w.feature==='sand')mound(c,w.x,w.y,w.radius);
      if(w.feature==='office'){
        rect(c,w.x,w.y,100,44,'#1c5168',4);rect(c,w.x,w.y-2,94,34,'#367b9b',2);
        text(c,w.x,w.y,'OFICINA',14,'white');
      }
    }
    for(let i=0;i<4;i++){rect(c,52+i*12,404,9,38,'#5b6573',3);rect(c,50+i*12,404,3,37,'#aabacd');}
    for(const [x,y] of [[116,258],[204,313],[33,188],[376,184],[376,256],[484,186],[484,254],[605,277],[261,93]]){
      rect(c,x,y,13,13,ink,2);dot(c,x,y,6,orange);dot(c,x,y,3,'white');dot(c,x,y,1.8,orange);
    }
    return ground;
  }
  function marker(c,x,y,n,active,done){
    const col=done?'#087054':active?'#ffcd27':ink;
    dot(c,x,y,23,'#fff9');dot(c,x,y,20,col);
    const fg=active?ink:'white';
    if(n==='flag'){
      line(c,x-6,y-11,x-6,y+12,fg,3);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++)rect(c,x-3+i*5,y-8+j*6,5,6,(i+j)%2?'#fff':'#172438');
    }else if(n==='led'){
      for(const s of [-1,1]){dot(c,x+s*8,y,7,fg);dot(c,x+s*8,y,4,'#ff4328');}
    }else text(c,x,y,n==='stop'?'!':n,20,fg);
  }
  function marks(c,m,progress){
    if(!m)return;
    const [sx,sy]=model.startFor(board,m);
    dot(c,sx,sy,23,'#177e62');dot(c,sx,sy,20,'#b3f3c7');
    if(m.cargo){
      const b=board.bays.M;dot(c,b.x,b.y,b.radius,ink);dot(c,b.x,b.y,b.radius-3,'#b8e4ab');
      text(c,b.x,b.y,'M',24,'#1e6448');
    }
    if(m.goal)marker(c,...m.goal,'flag',true,false);
    m.route?.forEach(([x,y,n],i)=>{
      if(n!=='bridge'&&n!=='M')marker(c,x,y,n,i===progress,i<progress);
    });
  }
  function bridge(c,ready){
    if(ready){
      rect(c,430,220,84,88,'#314051');
      for(let i=0;i<7;i++)rect(c,394+12*i,220,10,78,'#9eb1bf');
      for(const y of [180,260])stripe(c,430,y,84,6);
    }else{
      for(const x of [396,464]){
        c.save();c.translate(x,220);c.rotate(Math.PI/2);stripe(c,0,0,88,10,true);c.restore();
        for(const y of [181,259]){dot(c,x,y,7,ink);dot(c,x,y,5,Math.cos(time()*5)>0?'#ff3e1a':'#ffc417');}
      }
    }
  }
  function crane(c,state){
    const {angle,reach,ready,lift}=state;
    c.save();c.translate(pivot.x,pivot.y);
    dot(c,0,0,28,ink);dot(c,0,0,24,steel);
    c.rotate(angle);rect(c,45,5,184,17,'#51321a44');rect(c,45,0,184,14,'#de7e0b');
    for(let i=-43;i<131;i+=12)line(c,i,-6,i+10,6,yellow,4);
    for(const y of [-6,6])line(c,-47,y,137,y,'#ffda39',3);
    rect(c,-38,0,20,23,ink,3);dot(c,0,0,16,yellow);dot(c,0,0,9,ink);
    if(!ready){
      c.translate(reach,0);c.rotate(-angle);
      rect(c,0,0,46+lift*6,27,'#49525b',3);stripe(c,0,0,42+lift*6,17);
    }
    c.restore();
  }
  function load(c,pose){
    for(const d of pose.cargo??[]){
      dot(c,d.x+2,d.y+3,d.radius,'#45322566');
      for(const [r,color] of [[17,ink],[14,'#e37228'],[11,'#a84019'],[8,'#ffbc5a'],[5,ink]])dot(c,d.x,d.y,r,color);
    }
  }
  function top(c,map,m,progress,pose){
    const state=motion(pose);
    c.drawImage(floor(),0,0,640,440);
    vehicle(c,byType('truck'));vehicle(c,byType('digger'));
    building(c,byType('building'),pose.inaugurated);
    bridge(c,state.ready);crane(c,state);marks(c,m,progress);
  }
  function preview(){
    const el=canvas(320,220),c=el.getContext('2d');c.scale(.5,.5);
    const m=model.missionById('tipping-open'),pose=model.initialPose(board,m);
    top(c,board,m,0,pose);load(c,pose);return el.toDataURL();
  }
  window.siteView={board,byType,pivot,span,canvas,time,motion,aim,hint,top,load,floor,marks,preview};
})();
