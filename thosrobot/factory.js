// The same floor, gates, labels and cargo positions drive both factory views.
(() => {
  const model=window.robotModel,board=model.maps.find(b=>b.id==='disk');
  const tau=Math.PI*2,reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const time=()=>reduced?.matches?0:performance.now()/1000;
  const colors={A:'#ff6666',B:'#ffcc43',C:'#47bcff'},dark='#101d30',green='#60ffc0';
  const lanes=Object.entries(board.bays);
  const belts=board.walls.filter(w=>w.feature==='belt'),rails=board.walls.filter(w=>w.feature==='rail');
  let ground;
  function rect(c,x,y,w,h,fill,r=0){
    c.fillStyle=fill;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill();
  }
  function dot(c,x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function line(c,x,y,u,v,col,w=2){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function ring(c,x,y,r,col,w=2){
    c.beginPath();c.arc(x,y,r,0,tau);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function text(c,x,y,value,size,col){
    c.font='900 '+size+'px system-ui';c.fillStyle=col;
    c.textAlign='center';c.textBaseline='middle';c.fillText(value,x,y);
  }
  function shine(c,x,y,r,col){
    const glow=c.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,col+'99');glow.addColorStop(1,col+'00');dot(c,x,y,r,glow);
  }
  function floor(){
    if(ground)return ground;
    ground=canvas(1280,880);
    const c=ground.getContext('2d');c.scale(2,2);
    rect(c,320,220,640,440,'#1b2b42');
    for(let i=0;i<16;i++)for(let j=0;j<11;j++){
      const x=i*40+20,y=j*40+20;
      rect(c,x,y,39,39,(i+j)%3?'#344961':'#304359',2);
      line(c,x-17,y-18,x+17,y-18,'#546982',1);
      dot(c,x+15,y+15,1,'#182c43');
    }
    for(const [bay,{x,y,radius:r}] of lanes){
      const color=colors[bay];
      const lane=c.createLinearGradient(0,y-45,0,y+45);
      lane.addColorStop(0,'#223448');lane.addColorStop(.5,'#52657c');lane.addColorStop(1,'#273b50');
      rect(c,306,y,562,92,'#12253a',12);rect(c,306,y,558,88,lane,10);
      rect(c,43,y,28,78,color,7);text(c,43,y,bay,22,dark);
      for(const s of [-1,1]){
        for(let u=70;u<457;u+=19)line(c,u,y+s*34,u+11,y+s*34,'#c7e4f180',2);
        line(c,74,y+s*41,552,y+s*41,color,2);
      }
      for(const u of [120,283,394]){
        for(let i=0;i<2;i++)for(const s of [-1,1])
          line(c,u+i*10,y+s*9,u+8+i*10,y,'#b3cde356',4);
      }
      for(const u of [80,160,240])ring(c,u,y,19,'#d7eaff33',1);
      dot(c,x,y,r,dark);ring(c,x,y,r-2,color,4);
      dot(c,x,y,r-6,color+'30');ring(c,x,y,29,color+'88',1.5);
      text(c,x,y,bay,33,color);
      for(let j=0;j<12;j++){
        const a=tau*j/12;
        dot(c,x+33*Math.cos(a),y+33*Math.sin(a),1.5,color);
      }
      for(const s of [-1,1])line(c,x+s*43,y,x+s*30,y,'#e1fbff',2);
      for(const u of [568,577])for(const s of [-1,1])line(c,u,y+s*8,u+6,y,color,3);
    }
    for(const w of board.walls)rect(c,w.x,w.y,w.width,w.height,'#0c182b',2);
    return ground;
  }
  function parcel(c,x,y,teal){
    rect(c,x+1,y+2,29,25,'#07132399',3);
    rect(c,x,y,27,23,teal?'#277e98':'#ac5d34',2);
    rect(c,x,y-1,25,20,teal?'#4fb8c8':'#e79c60',2);
    rect(c,x,y-1,6,20,teal?'#89dfeb':'#ffe19f');
    rect(c,x+7,y-5,6,5,'#f1f5ee',1);rect(c,x+7,y-5,4,1,dark);
  }
  function machinery(c,t){
    for(const {y} of belts){
      const s=y<200?1:-1;
      for(let x=0;x<660;x+=12){
        const u=x-6+s*(t*27%12);
        rect(c,u,y,9,30,'#32465b',2);line(c,u-2,y-14,u-2,y+14,'#688397',1.5);
      }
      for(let i=0;i<8;i++){
        const x=((i*88+t*27)%704)-32;
        parcel(c,s===1?x:640-x,y,i%3===0);
      }
      for(const k of [-1,1]){
        rect(c,320,y+17*k,640,5,'#90a4b9');
        for(let x=12;x<640;x+=40)rect(c,x,y+17*k,26,2,'#d2f8ff');
      }
    }
    for(const {x,y,width} of rails){
      rect(c,x,y,width-3,20,'#567084',4);
      rect(c,x,y,width-8,16,'#17263c',2);
      for(let u=234;u<510;u+=13)line(c,u-3,y+5,u+3,y-5,'#f6b742',6);
      for(const u of [270,470]){
        const s=u<370?1:-1,wave=Math.sin(t*1.35+y+u);
        const mid=u+s*27,tip=u+s*(54+7*wave);
        rect(c,u+s*30,y,84,20,'#142537',4);
        rect(c,u,y,23,22,'#1d334c',4);
        line(c,u,y,mid,y+wave*4,'#e4651e',13);
        line(c,u,y-3,mid,y+wave*4-3,'#ffb03f',5);
        line(c,mid,y+wave*4,tip,y,'#f58424',9);
        for(const [a,b] of [[u,y],[mid,y+wave*4],[tip,y]]){
          dot(c,a,b,8,'#0b192c');dot(c,a,b,5,'#9bbed5');dot(c,a,b,3,'#294057');
        }
        for(const k of [-1,1])line(c,tip,y+k*4,tip+10*s,y+k*(4+2*wave),'#dae6ee',3);
      }
      rect(c,370,y,37,8,dark,2);rect(c,370,y,30,3,'#71eee9',1);
    }
    for(let j=0;j<9;j++){
      const y=60+40*j;
      rect(c,620,y,37,38,'#485f79',2);rect(c,620,y,31,32,'#17263c',2);
      parcel(c,620,y,j%3===1);
    }
    for(const x of [3,12,601,637])rect(c,x,220,3,358,'#8ba3bc');
    for(let j=0;j<6;j++)rect(c,8,69+60*j,4,37,'#86f3ff',2);
  }
  function counter(pose,m){
    const wanted=pose.cargo.filter(d=>d.required);
    return 'Discos '+wanted.filter(d=>model.inBay(d,board,m)).length+'/'+wanted.length;
  }
  function aim(m,progress,pose){
    if(m?.route?.[progress])return m.route[progress];
    const pending=pose.cargo.filter(d=>d.required&&!model.inBay(d,board,m));
    pending.sort((a,b)=>Math.abs(a.y-pose.y)-Math.abs(b.y-pose.y));
    if(!pending.length)return [pose.x,pose.y,'✓'];
    const d=pending[0],bay=board.bays[d.bay];
    const group=pose.cargo.filter(o=>o.bay===d.bay);
    return [bay.x-19-group.length*d.radius,bay.y,d.bay];
  }
  function mark(c,label,done,active){
    const color=done?green:active?'#ffdc70':'#b9d1db';
    dot(c,0,0,17,dark);ring(c,0,0,15,color,2.5);
    if(done||label==='✓'){
      line(c,-8,0,-2,6,color,3.8);line(c,-2,6,8,-6,color,3.8);
    }else if(label==='led'){
      for(const x of [-6,6]){
        dot(c,x,-2,4.8,color);rect(c,x,2,10,3,color);line(c,x,4,x,9,color,2);
      }
    }else text(c,0,0,label,18,colors[label]??color);
  }
  function top(c,map,m,progress,pose){
    c.drawImage(floor(),0,0,640,440);
    machinery(c,time());
    const [sx,sy]=model.startFor(map,m);
    c.save();c.setLineDash([6,4]);ring(c,sx,sy,24,'#eaf6ff',2.5);c.restore();
    for(const [id,bay] of lanes){
      const order=pose.cargo.filter(d=>d.bay===id&&d.required);
      const ready=order.length&&order.every(d=>model.inBay(d,map,m));
      if(ready){
        ring(c,bay.x,bay.y,bay.radius,green,5);
        c.save();c.translate(bay.x+46,bay.y-23);c.scale(.7,.7);mark(c,'✓',true);c.restore();
      }
      if(m?.precision&&order.length)ring(c,bay.x,bay.y,m.precision,'#fff',2);
    }
    for(const g of m?.gates??[]){
      const locked=pose.gates.includes(g);
      if(locked){
        rect(c,g.x,g.y,g.width,g.height,dark,2);
        for(let j=-34;j<=35;j+=10)line(c,g.x-5,g.y+j+3,g.x+5,g.y+j-3,'#ff5a47',5);
      }
      for(const s of [-1,1]){
        const y=g.y+s*g.height/2,color=locked?'#ff5747':green;
        rect(c,g.x,y,21,16,'#101824',4);dot(c,g.x,y,5,color);shine(c,g.x,y,13,color);
      }
    }
    (m?.route??[]).forEach(([x,y,label],i)=>{
      const s=y===100?1:-1;
      line(c,x,y,x,y+s*22,i===progress?'#ffe386':'#8ba3c1',2);
      ring(c,x,y,22,i===progress?'#ffdf89':'#afc4cf80',2);
      c.save();c.translate(x,y+s*31);mark(c,label,i<progress,i===progress);c.restore();
    });
  }
  function face(c,d){
    const color=colors[d.bay];
    dot(c,0,0,17,'#0a1422');dot(c,0,-1,15.7,color);
    ring(c,0,-1,13.4,'#ffffff8c',1.5);dot(c,0,-1,11.4,dark);
    text(c,0,-1,d.bay,15,'#fff');
  }
  function discs(c,pose,m){
    for(const d of pose.cargo){
      dot(c,d.x+2,d.y+4,18,'#07152991');
      c.save();c.translate(d.x,d.y);face(c,d);
      if(!d.required&&d.moved)ring(c,0,0,19,'#ff5949',3);
      c.restore();
    }
  }
  function preview(){
    const el=canvas(320,220),c=el.getContext('2d');c.scale(.5,.5);
    const pose=model.initialPose(board);
    top(c,board,null,0,pose);discs(c,pose,null);
    return el.toDataURL();
  }
  window.factoryView={board,canvas,colors,lanes,belts,rails,floor,time,counter,aim,mark,face,top,discs,preview};
})();
