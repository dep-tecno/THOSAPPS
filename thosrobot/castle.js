// The plan and the chase camera share this terrain, the targets and the mechanisms.
(() => {
  const model=window.robotModel, board=model.maps.find(m=>m.id==='castle');
  const tau=Math.PI*2;
  const flags=[[24,24],[616,24],[24,416],[616,416],[164,152],[436,288]];
  let ground,plan;
  function canvas(w,h){
    const el=document.createElement('canvas');el.width=w;el.height=h;return el;
  }
  function rect(c,x,y,w,h,fill,r=0){
    c.fillStyle=fill;
    if(!r)return c.fillRect(x,y,w,h);
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function disk(c,x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
  }
  function polygon(c,pts,fill,outline,sw=2){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=fill;c.fill();
    if(outline){c.strokeStyle=outline;c.lineWidth=sw;c.stroke();}
  }
  function paving(){
    if(ground)return ground;
    ground=canvas(1280,880);
    const c=ground.getContext('2d');c.scale(2,2);
    let seed=127;
    const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
    const grass=c.createLinearGradient(0,0,180,440);
    grass.addColorStop(0,'#83aa55');grass.addColorStop(.55,'#789a43');grass.addColorStop(1,'#476b40');
    rect(c,0,0,640,440,grass);
    for(let i=0;i<3200;i++){
      const x=rnd()*640,y=rnd()*440;
      disk(c,x,y,rnd()*4,i%2?'#24402f20':'#d5e36d26');
      if(i%7===0)rect(c,x,y,1,3,'#334d3359');
      if(i%11===0)disk(c,x,y,1.3,i%3?'#ffee9d':'#fde7ee');
    }
    // Paths are inlaid in the grass, with staggered flagstones and lit edges.
    const paths=[[76,220,68,344],[236,220,68,344],[396,156,56,196],[556,220,68,344],
      [320,220,566,76],[472,88,176,54]];
    for(const [x,y,w,h] of paths){
      rect(c,x-w/2-5,y-h/2-5,w+10,h+10,'#35442b80',14);
      rect(c,x-w/2-2,y-h/2-2,w+4,h+4,'#a8875a',10);
    }
    c.save();c.beginPath();
    for(const [x,y,w,h] of paths)c.roundRect(x-w/2,y-h/2,w,h,9);
    c.clip();
    for(let row=0;row<32;row++)for(let col=-1;col<30;col++){
      const x=col*22+row%2*11,y=row*14;
      rect(c,x,y,21,13,['#dabb86','#d3ac7f','#e3c697','#e1bf8a','#c7a375'][Math.floor(rnd()*5)],2);
      rect(c,x+2,y,17,1,'#fff0c999');
      disk(c,x+5+rnd()*10,y+3+rnd()*7,rnd()*1.7,'#99623840');
    }
    c.restore();
    const moat=c.createLinearGradient(284,0,356,0);
    ['#124e5b','#318e98','#52bfbe','#299399','#134655'].forEach((col,i)=>moat.addColorStop([0,.14,.45,.86,1][i],col));
    rect(c,284,0,72,440,moat);
    for(let i=0;i<165;i++){
      const x=288+rnd()*49, y=rnd()*440;
      rect(c,x,y,3+rnd()*13,1.5,i%2?'#a2fff568':'#08587150',1);
    }
    for(const s of [-1,1])for(let y=10;y<440;y+=15){
      if(y>170&&y<270)continue;
      const x=320+s*39;
      rect(c,x-4,y,8,14,'#5d635a',2);rect(c,x-4,y,8,10,'#c9b894',2);
      if(rnd()<.48)disk(c,x-s*10,y,3,'#75ae59');
    }
    for(const wall of board.walls){
      if(wall.water)continue;
      const {x,y,width:w,height:h}=wall;
      c.save();c.shadowColor='#18223490';c.shadowBlur=15;
      rect(c,x-w/2+6,y-h/2+7,w+3,h+3,'#13253c55',4);c.restore();
      for(let i=0;i<Math.max(w,h)/9;i++){
        const px=x+(rnd()-.5)*(w+6),py=y+(rnd()-.5)*(h+6);
        disk(c,px,py,4+rnd()*5,'#34593b');disk(c,px-2,py-2,3+rnd()*4,'#729346');
      }
    }
    return ground;
  }
  function wallTop(c,wall){
    const {x,y,width:w,height:h}=wall;
    c.save();c.translate(x,y);
    if(wall.tower){
      const r=w/2;
      rect(c,-r-3,-h/2-3,w+6,h+7,'#363e52',4);
      rect(c,-r-1,-h/2-1,w+2,h+2,'#dfd1b3',3);
      rect(c,-r+4,-h/2+4,w-8,h-8,'#565368',2);
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);
        for(const a of [-1,0,1])rect(c,a*(r-5)-4,-r-2,9,7,'#f9e6bf',1);
      }
      if(w===44){
        for(let i=0;i<8;i++){
          const a=i*tau/8,b=a+tau/8;
          polygon(c,[[0,0],[20*Math.cos(a),20*Math.sin(a)],[20*Math.cos(b),20*Math.sin(b)]],
            ['#813448','#672c43','#8a3649','#a6424e','#db6755','#f18261','#d3514c','#a03d4b'][i]);
        }
        disk(c,0,0,4,'#ffde78');
      }else{
        rect(c,-8,-9,16,18,'#8e7c7c',2);
        rect(c,-4,-7,8,14,'#282e43',1);
      }
    }else{
      if(h>w)c.rotate(Math.PI/2);
      const len=Math.max(w,h),d=Math.min(w,h);
      rect(c,-len/2,-d/2,len,d,'#494c60');
      for(let i=0;i<len;i+=15){
        const x=i-len/2;
        rect(c,x,-d/2+1,Math.min(14,len-i),d-4,i%2?'#a59e9e':'#c3b9ab',1);
        rect(c,x,-d/2+1,Math.min(14,len-i),2,'#f3dbb7');
        if(i%2===0)rect(c,x,-d/2,Math.min(9,len-i),d-2,'#e1d3bb',1);
      }
    }
    c.restore();
  }
  function backdrop(){
    if(plan)return plan;
    plan=canvas(1280,880);
    const c=plan.getContext('2d');c.scale(2,2);c.drawImage(paving(),0,0,640,440);
    for(const tower of [false,true])for(const w of board.walls){
      if(!w.water&&!!w.tower===tower)wallTop(c,w);
    }
    for(const [x,y] of flags){
      const s=x>500?-1:1;
      c.save();c.translate(x,y);c.scale(s,1);
      polygon(c,[[2,-3],[31,-8],[25,0],[32,5],[2,7]],'#a92445','#5d2338');
      polygon(c,[[10,1],[15,-4],[20,1],[15,5]],'#ffd567');
      disk(c,0,1,3,'#ffe095');c.restore();
    }
    return plan;
  }
  function targets(m){return m?.route??(m?.goal?[[...m.goal,'⚑']]:[]);}
  function opening(pose,kind){
    if(pose.gates?.some(g=>g.kind===kind))return 0;
    const when=pose.opened?.[kind];
    return when===undefined?1:Math.min(1,.15+(pose.seconds-when)*3.5);
  }
  function doors(c,pose){
    const f=opening(pose,'bridge');
    c.save();c.translate(356,220);c.scale(.06+.94*f,1);
    rect(c,-72,-44,72,88,'#442734');
    for(let i=0;i<8;i++){
      const x=-71+i*9;
      rect(c,x,-43,8,86,i%2?'#be713b':'#da9352');
      rect(c,x,-42,2,84,'#f6ba64');
      for(const s of [-1,1])disk(c,x+4,s*33,1.5,'#483034');
    }
    for(const s of [-1,1])rect(c,-72,s*40-2,72,4,'#452e37');
    c.restore();
    if(!f){
      for(const y of [183,257]){
        rect(c,284,y-2,70,4,'#42303a',2);
        for(let x=285;x<351;x+=8)rect(c,x,y-1,5,2,'#efbe78',1);
      }
      rect(c,347,176,10,88,'#532c31',2);
      for(let y=178;y<264;y+=11)rect(c,349,y,6,9,'#de914a',1);
    }
    for(const [kind,x] of [['entrance',164],['keep',436]]){
      const closed=1-opening(pose,kind);
      if(closed>0){
        c.save();c.translate(x,176);c.scale(1,closed);
        rect(c,-9,0,18,88,'#362232',2);
        for(let y=2;y<88;y+=9)rect(c,-8,y,16,7,'#ab5034');
        for(const dx of [-5,3])rect(c,dx,0,2,88,'#372839');
        rect(c,-10,35,20,18,'#ffc554',3);disk(c,0,43,3,'#54273a');rect(c,-1,43,2,6,'#54273a');
        c.restore();
      }
      for(const y of [177,263]){disk(c,x,y,6,'#422a31');disk(c,x,y,4,closed?'#ff6437':'#6fffc3');}
    }
    const secret=opening(pose,'secret');
    if(secret<1)wallTop(c,{x:436,y:48+40*(1-secret),width:22,height:80*(1-secret)});
    if(secret>0)for(const x of [421,451])disk(c,x,88,4,'#aaffb9');
  }
  function icon(c,label,done,chest=false){
    c.save();c.lineJoin='round';
    const gold='#ffd254',dark='#502c2e';
    if(done)label='✓';
    if(done){
      c.beginPath();c.moveTo(-11,0);c.lineTo(-3,8);c.lineTo(12,-9);
      c.lineCap='round';c.lineWidth=5;c.strokeStyle='#65ffc4';c.stroke();
    }else if(label==='☀'){
      disk(c,0,0,9,gold);
      for(let i=0;i<8;i++){c.rotate(tau/8);rect(c,-1.7,-17,3.4,6,gold,1.7);}
    }else if(label==='♪'){
      disk(c,-5,9,6,gold);rect(c,-3,-15,4,24,gold);
      polygon(c,[[0,-15],[11,-8],[11,-1],[0,-8]],gold);
    }else if(label==='key'){
      c.rotate(-.64);
      disk(c,-9,0,8,gold);disk(c,-9,0,3.8,dark);rect(c,-3,-2,21,5,gold);
      rect(c,13,0,5,8,gold);rect(c,6,0,4,6,gold);
    }else if(label==='crown'){
      polygon(c,[[-14,10],[-18,-9],[-8,-2],[0,-15],[8,-2],[18,-9],[14,10]],gold,'#f48b34');
      rect(c,-13,6,26,3,'#d67830');disk(c,0,1,3.5,'#cb2852');
    }else if(chest&&!done){
      rect(c,-16,-12,32,25,'#ffc451',4);rect(c,-13,-10,26,21,'#a74432',3);
      rect(c,-15,-3,30,3,gold);rect(c,-4,-5,8,9,gold);disk(c,0,-1,1.7,dark);
    }else if(label==='⚑'){
      rect(c,-10,-15,3,31,'#ffefaf');polygon(c,[[-7,-14],[17,-7],[-7,1]],'#ffba46');
    }else{
      c.fillStyle=done?'#65ffc4':gold;c.textAlign='center';c.textBaseline='middle';c.font='bold 27px system-ui';c.fillText(label,0,0);
    }
    c.restore();
  }
  function token(c,label,done,active,chest){
    const col=done?'#50f3ad':active?'#ffdb60':'#fff0bf';
    c.save();
    c.shadowColor='#49272996';c.shadowBlur=6;c.shadowOffsetY=3;
    disk(c,0,0,27,'#392942');c.shadowBlur=0;c.shadowOffsetY=0;
    disk(c,0,0,25,col);disk(c,0,0,21,active?'#672e47':'#28263b');
    icon(c,label,done,chest);
    if(chest&&!done){
      disk(c,16,-14,10,'#382741');c.fillStyle='#ffef9f';c.font='bold 14px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(label,16,-14);
    }
    c.restore();
  }
  function top(c,map,m,progress,pose){
    c.drawImage(backdrop(),0,0,640,440);
    doors(c,pose);
    const [x,y]=model.startFor(map,m);
    c.save();c.setLineDash([6,5]);c.strokeStyle='#483455';c.lineWidth=3;
    c.beginPath();c.arc(x,y,24,0,tau);c.stroke();c.restore();
    targets(m).forEach(([x,y,label],i)=>{
      c.save();c.translate(x,y);
      if(i===progress){
        c.save();c.rotate((pose.seconds||0)*1.6);c.fillStyle='#ffe873';
        for(let j=0;j<4;j++){c.rotate(tau/4);polygon(c,[[0,27],[-5,35],[5,35]],'#ffe873','#432940',1.5);}
        c.restore();
      }
      token(c,label,i<progress,i===progress,m.id==='castle-chests');c.restore();
    });
  }
  function preview(){
    const image=canvas(320,220),c=image.getContext('2d');c.scale(.5,.5);
    const m=model.missions.find(m=>m.id==='castle-crown');
    top(c,board,m,0,model.initialPose(board,m));
    return image.toDataURL();
  }
  window.castleView={top,preview,targets,board,flags,opening,token,paving,canvas};
})();
