(() => {
  const model=window.robotModel,board=model.maps.find(b=>b.id==='rover'),tau=2*Math.PI;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let ground,plan;
  function canvas(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h});}
  function random(seed){return ()=> (seed=seed*16807%2147483647)/2147483647;}
  function oval(c,x,y,w,h,color,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
  }
  function dot(c,x,y,r,color){oval(c,x,y,r,r,color);}
  function rect(c,x,y,w,h,color,r=0){
    c.fillStyle=color;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill();
  }
  function line(c,x,y,u,v,col,width=2){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  function glow(c,x,y,r,colors){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    dot(c,x,y,r,g);
  }
  function crater(c,x,y,r){
    c.save();c.translate(x,y);
    const rnd=random(291+Math.round(x+y));
    for(let i=0;i<80;i++){
      const a=i*tau/80,len=r*(1+rnd()*.44);
      line(c,0,0,len*Math.cos(a),len*Math.sin(a),'#d0d5e155',r*.045);
    }
    const slope=c.createLinearGradient(-r,-r,r,r);
    ['#f6efe5','#b4bbc9','#33384a'].forEach((col,i)=>slope.addColorStop(i/2,col));
    dot(c,0,0,r,slope);
    const bowl=c.createLinearGradient(-r*.57,-r*.57,r*.64,r*.64);
    ['#151927','#30354a','#555d72','#afb3c0','#e0dfd8'].forEach((col,i)=>bowl.addColorStop(i/4,col));
    dot(c,0,0,r*.86,bowl);
    oval(c,-r*.05,-r*.13,r*.61,r*.53,'#242a3b87',-.7);
    for(let i=0;i<75;i++){
      const a=tau*rnd(),d=(.76+rnd()*.24)*r;
      dot(c,d*Math.cos(a),d*Math.sin(a),(.02+rnd()*.045)*r,i%2?'#e7ebfa5a':'#171f3b4a');
    }
    c.restore();
  }
  function surface(){
    if(ground)return ground;
    ground=canvas(1280,880);
    const c=ground.getContext('2d');c.scale(2,2);
    const rnd=random(36091);
    const g=c.createLinearGradient(0,0,350,440);
    g.addColorStop(0,'#677084');g.addColorStop(.4,'#aaaeba');g.addColorStop(1,'#686d82');
    rect(c,320,220,640,440,g);
    for(let i=0;i<240;i++){
      const x=rnd()*640,y=rnd()*440,r=12+45*rnd();
      glow(c,x,y,r,[i%3?'#1e254528':'#fff4d540','#86809600']);
    }
    for(let i=0;i<9200;i++)dot(c,640*rnd(),440*rnd(),.2+1.25*rnd(),i%2?'#151d3527':'#ffffff35');
    for(let i=0;i<135;i++){
      const x=640*rnd(),y=440*rnd(),r=1+6*rnd()**3;
      oval(c,x,y+1,r,r*.75,'#dfdfdc90');oval(c,x-.5,y,r,r*.7,'#343f5788');
    }
    // A flat rescue lane and the repair circle, independent of the chosen mission.
    rect(c,320,220,558,64,'#2b37545e',30);
    for(const s of [-1,1]){
      const y=220+s*30;
      for(let x=102;x<537;x+=22)line(c,x,y,x+12,y,'#e2edfaad',2);
      for(let x=95;x<535;x+=6)line(c,x,220+s*15,x+2,220+s*19,'#38405766',2);
    }
    for(const x of [80,560]){
      const color=x===80?'#65eaff':'#6dffb6';
      dot(c,x,220,38,'#14223d');dot(c,x,220,35,color);dot(c,x,220,31,'#33405c');
      dot(c,x,220,26,x===80?'#25627e':'#167862');
      c.save();c.translate(x,220);
      for(let j=0;j<12;j++){c.rotate(tau/12);rect(c,0,33,3,7,'#213453');}
      if(x===560){rect(c,0,0,29,8,color,2);rect(c,0,0,8,29,color,2);}
      else{rect(c,0,0,22,6,color);for(const dx of [-10,10])rect(c,dx,0,6,26,color);}
      c.restore();
    }
    for(let i=0;i<35;i++){
      const x=145+i*10,y=60+19*Math.sin(i*.27)+(i%2?4:-4);
      oval(c,x+1,y+1,4,2,'#efe6da88',.3);oval(c,x,y,4,2,'#242b4299',.3);
    }
    for(const {x,y,radius:r,feature} of board.walls){
      if(feature==='crater'){crater(c,x,y,r);continue;}
      oval(c,x+.35*r,y+.45*r,r*1.13,r*.97,'#10203e77',.6);
      dot(c,x,y,r,'#30384e');dot(c,x-1,y-2,r-2,'#5e657c');
      if(feature!=='rocks')dot(c,x,y,r-5,'#343751');
    }
    return ground;
  }
  function panels(c,x,y,w,h){
    rect(c,x,y,w+4,h+4,'#f3d9a1',2);rect(c,x,y,w,h,'#233e7e');
    for(let i=1;i<5;i++)line(c,x-w/2+i*w/5,y-h/2,x-w/2+i*w/5,y+h/2,'#85bdff',1);
    line(c,x-w/2,y,x+w/2,y,'#dbedff',1);
  }
  function backdrop(){
    if(plan)return plan;
    plan=canvas(1280,880);const c=plan.getContext('2d');c.scale(2,2);c.drawImage(surface(),0,0,640,440);
    for(const {x,y,feature} of board.walls){
      c.save();c.translate(x,y);
      if(feature==='lander'){
        for(let i=0;i<4;i++){
          c.rotate(tau/4);line(c,0,0,25,25,'#ffc056',5);dot(c,25,25,7,'#202940');dot(c,24,24,5,'#e8c472');
        }
        rect(c,0,0,49,49,'#b36327',8);rect(c,-1,-2,46,46,'#ffc357',8);
        for(const y of [-17,17])rect(c,0,y,32,4,'#925132');
        dot(c,0,0,18,'#dae5f4');dot(c,0,0,13,'#617593');dot(c,-2,-2,10,'#eff8ff');
        dot(c,-3,-4,6,'#35445e');
      }else if(feature==='habitat'){
        for(const s of [-1,1]){
          panels(c,s*29,0,22,52);
          rect(c,0,s*31,22,23,'#edf6ff',6);rect(c,0,s*31,23,6,'#fc8344');
        }
        dot(c,0,0,22,'#1b2435');dot(c,-1,-1,20,'#e9edf4');
        dot(c,0,0,14,'#4381a7');dot(c,-2,-3,10,'#79d7ef');dot(c,-5,-6,5,'#c8ffff');
        line(c,0,0,22,-27,'#f4fcff',3);dot(c,22,-27,9,'#94aec8');dot(c,19,-29,7,'#f9fcff');
      }else if(feature==='rocks'){
        for(const [u,v,r] of [[-13,6,15],[11,8,17],[2,-10,18]]){
          c.beginPath();c.moveTo(u-r,v);c.lineTo(u-r*.5,v-r);c.lineTo(u+r*.8,v-r*.7);c.lineTo(u+r,v+r*.5);c.lineTo(u,v+r);c.closePath();
          c.fillStyle='#242d42';c.fill();
          c.beginPath();c.moveTo(u-r,v);c.lineTo(u-r*.5,v-r);c.lineTo(u+r*.8,v-r*.7);c.lineTo(u,v+r*.15);c.fillStyle='#a7afc1';c.fill();
        }
      }
      c.restore();
    }
    return plan;
  }
  function targets(m){return m?.route??(m?.goal?[[...m.goal,m.requireSensor?'signal':'flag']]:[]);}
  function aim(m,progress,pose){
    const points=targets(m);
    const target=points[Math.min(progress,points.length-1)];
    if(target?.[2]!=='bay')return target;
    // The robot trails the rover by both contact radii during the push.
    const {x,y,radius}=pose.disc;
    const a=Math.atan2(target[1]-y,target[0]-x);
    return model.delivered(pose,board)?[pose.x,pose.y,'bay']:
      [target[0]-(19+radius)*Math.cos(a),target[1]-(19+radius)*Math.sin(a),'bay'];
  }
  function token(c,label,done,active){
    const col=done?'#5effbd':active?'#ffcd58':'#8adbff';
    dot(c,0,0,26,'#101931');dot(c,0,0,23,col);dot(c,0,0,19,'#182c50');
    c.save();c.lineCap='round';
    if(done){
      line(c,-10,0,-3,7,col,4);line(c,-3,7,10,-8,col,4);
    }else if(label==='sun'){
      dot(c,0,0,8,col);
      for(let i=0;i<8;i++){c.rotate(tau/8);line(c,0,12,0,15,col,3);}
    }else if(label==='led'){
      for(const x of [-8,8]){dot(c,x,-2,6,col);rect(c,x,3,13,6,col);line(c,x,7,x,12,'#bed6ed',2);}
    }else if(label==='signal'){
      dot(c,0,0,4,col);
      for(const a of [0,Math.PI])for(const r of [9,15]){
        c.beginPath();c.arc(0,0,r,a-.79,a+.79);c.strokeStyle=col;c.lineWidth=2.6;c.stroke();
      }
    }else if(label==='bay'){
      rect(c,0,0,25,7,col);rect(c,0,0,7,25,col);
    }else if(label==='flag'){
      line(c,-8,-12,-8,13,'#fffbee',3);
      c.fillStyle=col;c.beginPath();c.moveTo(-7,-12);c.lineTo(14,-6);c.lineTo(-7,1);c.fill();
    }else{
      c.fillStyle=col;c.font='bold 22px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(label,0,0);
    }
    c.restore();
  }
  function beacon(pose){
    return model.delivered(pose,board)?'#45ffad':reduced?.matches || Math.sin(performance.now()*.006)>0?'#ff4741':'#971b35';
  }
  function vehicle(c,pose){
    const {x,y,angle}=pose.disc;
    c.save();c.translate(x,y);c.rotate(angle);
    oval(c,4,5,21,17,'#16263d99');
    for(const s of [-1,1])for(const u of [-12,0,12]){
      rect(c,u,15*s,10,8,'#0e1930',2);
      for(const dx of [-2,2])rect(c,u+dx,15*s,1.4,8,'#57617b');
    }
    rect(c,0,0,37,27,'#283348',5);rect(c,0,-1,34,23,'#ebf2ff',4);
    rect(c,5,0,13,20,'#fbb03f',2);rect(c,13,0,5,17,'#304965',2);
    const col=beacon(pose);
    dot(c,-6,0,9,'#142039');dot(c,-6,0,6,col);glow(c,-6,0,17,[col+'aa',col+'00']);
    dot(c,-8,-2,2,'#fff9e2');c.restore();
  }
  function top(c,map,m,progress,pose){
    c.drawImage(backdrop(),0,0,640,440);
    for(const g of pose.gates??[]){
      rect(c,g.x,g.y,g.width,g.height,'#13223c');
      for(let j=-28;j<=28;j+=8)line(c,g.x-5,g.y+j+3,g.x+5,g.y+j-3,'#ffb054',4);
      for(const s of [-1,1])dot(c,g.x,g.y+s*32,5,'#ff4936');
    }
    const [sx,sy]=model.startFor(map,m);
    c.save();c.strokeStyle='#e2f9ff';c.lineWidth=3;c.setLineDash([6,4]);
    c.beginPath();c.arc(sx,sy,24,0,tau);c.stroke();c.restore();
    targets(m).forEach(([x,y,label],i)=>{
      c.save();c.translate(x,y);
      if(label!=='bay')token(c,label,i<progress,i===progress);
      if(i===progress){
        c.save();c.rotate((pose.seconds||0)*1.3);
        const r=label==='bay'?43:30;
        for(let j=0;j<4;j++){
          c.rotate(tau/4);c.beginPath();c.arc(0,0,r,-.32,.32);c.strokeStyle='#ffcb59';c.lineWidth=4;c.stroke();
        }
        c.restore();
      }
      c.restore();
    });
    vehicle(c,pose);
  }
  function preview(){
    const img=canvas(320,220),c=img.getContext('2d');c.scale(.5,.5);
    const m=model.missions.find(m=>m.id==='rover-rescue');
    top(c,board,m,0,model.initialPose(board,m));return img.toDataURL();
  }
  window.moonView={board,canvas,random,surface,aim,targets,token,beacon,top,preview};
})();
