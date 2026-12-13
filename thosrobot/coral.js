// The plan and the chase camera share the seabed, reef footprints and station artwork.
(() => {
  const model=window.robotModel,board=model.maps.find(b=>b.id==='coral');
  const tau=Math.PI*2;
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const stars=[[198,96],[344,365],[582,170],[104,262],[451,139],[56,64],[592,393]];
  const gardens=[[18,62],[92,22],[268,18],[434,20],[614,148],[628,324],[533,423],[289,418],[134,429],[20,293],[30,174]];
  let ground,plan;
  function oval(c,x,y,w,h,fill,rot=0){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);c.fill();
  }
  function dot(c,x,y,r,color){oval(c,x,y,r,r,color);}
  function path(c,pts,fill,stroke,width=2){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.lineJoin=c.lineCap='round';c.stroke();}
  }
  const line=(c,pts,col,w)=>path(c,pts,null,col,w);
  function radial(c,x,y,r,colors){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function star(c,x,y,size){
    const pts=[];
    for(let i=0;i<10;i++){
      const a=i*tau/10+x,r=(i%2?.42:1)*size;
      pts.push([x+r*Math.cos(a),y+r*Math.sin(a)]);
    }
    path(c,pts,'#f57849','#b0503a',1);
    for(let i=0;i<10;i+=2)line(c,[[x,y],pts[i]],'#ffc481',1.6);
  }
  function sand(){
    if(ground)return ground;
    ground=canvas(1280,880);
    const c=ground.getContext('2d');c.scale(2,2);
    let seed=9326;
    const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
    c.fillStyle='#096589';c.fillRect(0,0,640,440);
    c.save();c.translate(320,220);c.scale(1.47,1);
    dot(c,0,0,340,radial(c,0,0,315,['#f9d99d','#ffe5ae','#f3d9a1','#b2d8af','#40bdb3','#0687a0','#06567c']));
    c.restore();
    for(let i=0;i<75;i++){
      const x=rnd()*640,y=rnd()*440,r=22+55*rnd();
      dot(c,x,y,r,radial(c,x,y,r,[i%3?'#fff5bc50':'#78996338','#ffeea900']));
    }
    for(let i=0;i<140;i++){
      const x=rnd()*640,y=rnd()*440;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+10,y-7,x+28,y+3,x+41,y-3);
      c.strokeStyle='#ae86532b';c.lineWidth=2;c.stroke();
      c.translate(0,-2);c.strokeStyle='#fffde54a';c.stroke();c.translate(0,2);
    }
    for(let i=0;i<3300;i++){
      const x=rnd()*640,y=rnd()*440;
      oval(c,x,y,.3+rnd()*1.5,.3+rnd()*.8,i%2?'#754d342d':'#fffad569',rnd()*3);
    }
    // Sunlight refracted by the surface.
    for(let i=0;i<105;i++){
      const x=rnd()*640,y=rnd()*440;
      c.beginPath();c.moveTo(x-25,y-1);c.quadraticCurveTo(x,y+5,x+8,y-10);
      c.quadraticCurveTo(x+2,y+2,x+19,y+6);c.quadraticCurveTo(x+8,y+5,x+4,y+18);
      c.quadraticCurveTo(x+6,y-2,x-25,y-1);c.fillStyle='#fffce638';c.fill();
    }
    for(const [x,y] of stars)star(c,x,y,8+rnd()*5);
    for(const {x,y,radius:r} of board.walls){
      dot(c,x+6,y+9,r+20,radial(c,x+6,y+9,r+20,['#123b4baa','#175265a8','#123f5410']));
      for(let j=0;j<26;j++){
        const a=tau*rnd(),d=r+10*rnd(),u=x+d*Math.cos(a),v=y+d*Math.sin(a),s=1+3*rnd();
        oval(c,u,v,s,s*.8,'#657c73');oval(c,u-1,v-1,s*.84,s*.63,'#aac1a0');
      }
    }
    const [x,y]=board.start;
    for(const [r,color] of [[37,'#285562'],[34,'#f5f2d0'],[31,'#449fa3'],[26,'#1b666f']])dot(c,x,y,r,color);
    c.save();c.translate(x,y);
    for(let i=0;i<8;i++){c.rotate(tau/8);line(c,[[0,28],[0,33]],i%2?'#fab253':'#ffeeb1',5);}
    path(c,[[-11,7],[0,-12],[11,7]],null,'#9bfff2',4);c.restore();
    return ground;
  }
  function fan(c,x,y,s,colors){
    c.save();c.translate(x,y);c.scale(s,s);
    for(const [k,col] of colors.entries()){
      for(const stalk of [
        [[0,12],[-3,0],[1,-10],[0,-22]],[[-2,3],[-13,-2],[-16,-12]],[[-14,-5],[-22,-7],[-24,-12]],
        [[0,5],[12,-2],[14,-14]],[[12,-2],[22,-5],[24,-9]],[[1,-9],[-7,-13],[-8,-18]],
        [[1,-13],[7,-17],[7,-24]],[[14,-9],[20,-14]]
      ])line(c,stalk,col,[8,5.6,2][k]);
      c.translate(-.6,-1);
    }
    c.restore();
  }
  function cluster(c,x,y,s){
    for(let i=0;i<7;i++){
      const a=i*2.39,u=x+s*10*Math.cos(a),v=y+s*9*Math.sin(a),r=s*(4+i%4);
      oval(c,u,v+3,r,r*1.25,'#613a84');
      dot(c,u,v,r,'#dc87d1');dot(c,u-1,v-1,r*.69,'#8e4699');dot(c,u,v,r*.46,'#472e70');
    }
  }
  function leaves(c,x,y,s){
    for(let i=0;i<9;i++){
      const a=i*2.4,r=s*(10+i*1.3);
      const u=x+r*Math.cos(a),v=y+r*Math.sin(a);
      oval(c,u,v,r,4*s,i%2?'#09695f':'#138b71',a);
      line(c,[[x,y],[u+r*.7*Math.cos(a),v+r*.7*Math.sin(a)]],'#65c887',1.5*s);
    }
  }
  function reef(c,{x,y,radius:r,feature}){
    c.save();c.translate(x,y);
    dot(c,0,0,r,'#123b54');dot(c,-1,-2,r-2,'#357387');
    for(let i=0;i<11;i++){
      const a=tau*i/11,u=Math.cos(a)*r*.69,v=Math.sin(a)*r*.69;
      dot(c,u,v,r*.31,'#224c65');dot(c,u-1,v-3,r*.28,i%2?'#518d9a':'#417485');
      oval(c,u-3,v-7,r*.18,r*.1,'#80b7ad',a);
    }
    if(feature==='cave'){
      oval(c,-5,2,34,32,'#112e50');oval(c,-9,4,26,23,'#051c35');
      for(let i=-3;i<=3;i++){
        const a=i*.48,u=32*Math.cos(a)-6,v=32*Math.sin(a);
        dot(c,u,v,12,'#233c55');dot(c,u-1,v-2,11,'#54899a');oval(c,u-2,v-7,8,4,'#87b6b0',a);
      }
      cluster(c,30,10,.63);leaves(c,14,-26,.6);
      for(const [a,b] of [[-5,-17],[-12,-11],[-3,-7]])dot(c,a,b,2,'#8dfff9');
    }else if(feature==='wreck'){
      c.rotate(-.56);
      path(c,[[-39,-17],[4,-23],[26,-16],[44,0],[25,18],[-10,22],[-39,15]],'#773a2b','#402735',4);
      for(let i=-3;i<=3;i++){
        const b=Math.abs(i);
        line(c,[[-35,i*5],[15-b*3,i*5],[38-b*7,i*5]],i%2?'#ba6238':'#dd8b50',4);
      }
      for(const s of [-1,1])line(c,[[-35,15*s],[3,19*s],[23,14*s],[41,0]],'#ffca75',2);
      path(c,[[-31,-11],[-14,-11],[-14,11],[-31,11]],'#392936','#86452e',3);
      line(c,[[0,-22],[0,22]],'#5a302a',5);
      path(c,[[0,-17],[19,-11],[13,0],[16,8],[0,18]],'#fff0bb','#a55e45',1.5);
      dot(c,0,0,5,'#603b32');dot(c,-1,-1,3,'#ffb44c');
      leaves(c,-30,18,.5);cluster(c,15,-18,.53);
    }else{
      leaves(c,5,4,.97);
      fan(c,-6,0,r/36,feature==='sponge'?['#653578','#c55cba','#ffabd4']:['#a2324b','#ff6754','#ffbe7b']);
      cluster(c,15,12,.76);
      fan(c,-18,18,.52,['#975126','#ef9728','#ffeb7b']);
    }
    c.restore();
  }
  function backdrop(){
    if(plan)return plan;
    plan=canvas(1280,880);const c=plan.getContext('2d');c.scale(2,2);
    c.drawImage(sand(),0,0,640,440);
    gardens.forEach(([x,y],i)=>{
      leaves(c,x,y,.95);
      if(i%2)cluster(c,x,y,.78);
      else fan(c,x,y,.7,['#973451','#fa6e57','#ffbb77']);
    });
    for(const wall of board.walls)reef(c,wall);
    return plan;
  }
  function turtle(c){
    for(const s of [-1,1]){
      oval(c,4,s*10,4,8,'#75e4a3',-s*.55);
      oval(c,-10,s*8,3,5,'#4ec890',s*.6);
    }
    dot(c,13,0,5,'#8be39a');dot(c,15,-2,1.3,'#083953');
    oval(c,-3,0,12,10,'#c7ea77');oval(c,-3,0,10,8,'#148876');
    path(c,[[-10,0],[-5,-6],[2,-5],[5,0],[2,5],[-5,6]],'#69cc81','#b7ed85',1);
  }
  function badge(c,label,done,active,sample){
    const white='#e1fffa',gold='#ffd46a',ink='#08334b';
    dot(c,0,2,27,'#09394bc4');dot(c,0,0,27,ink);
    dot(c,0,0,24,done?'#62f9bf':active?gold:'#affff9');
    dot(c,0,0,20,active?'#145078':'#124460');
    if(done)line(c,[[-11,0],[-3,8],[11,-8]],'#7affc3',5);
    else if(label==='turtle')turtle(c);
    else if(label==='shell'||sample){
      path(c,[[-6,13],[-17,-3],[-13,-11],[-7,-10],[0,-15],[7,-10],[13,-11],[17,-3],[6,13]],'#f48985','#ffdbb0');
      for(const x of [-10,-5,0,5,10])line(c,[[0,10],[x,-6]],'#ffdec4',1.8);
      dot(c,0,8,4,white);
      if(sample){
        dot(c,16,-14,10,ink);c.fillStyle=white;c.textAlign='center';c.textBaseline='middle';c.font='bold 14px system-ui';c.fillText(label,16,-14);
      }
    }else if(label==='chest'){
      path(c,[[-14,-10],[14,-10],[14,11],[-14,11]],'#a44b2a',gold,3);
      line(c,[[-14,-2],[14,-2]],gold,3);dot(c,0,1,4,gold);
    }else if(label==='light'){
      dot(c,0,-8,6,gold);
      for(const s of [-1,1])path(c,[[s*6,-8],[s*16,-12],[s*16,-4]],gold);
      path(c,[[-4,-2],[4,-2],[8,14],[-8,14]],white);line(c,[[-5,6],[5,6]],'#ff7166',5);
    }else if(label==='anchor'){
      dot(c,0,-10,6,white);dot(c,0,-10,3,ink);
      line(c,[[0,-5],[0,13]],white,3);line(c,[[-13,3],[-9,10],[0,14],[9,10],[13,3]],white,3);
      line(c,[[-7,-2],[7,-2]],white,3);
    }else if(label==='base'){
      path(c,[[-15,-1],[0,-14],[15,-1],[11,-1],[11,12],[-11,12],[-11,-1]],white);
      path(c,[[-4,12],[-4,0],[4,0],[4,12]],'#159997');
    }else if(label==='air'){
      for(const x of [-7,7]){
        line(c,[[x,-13],[x,11]],gold,4);line(c,[[x,-6],[x,10]],'#55dfdf',10);line(c,[[x,-2],[x,2]],white,10);
      }
    }else if(label==='buoy'){
      for(const [r,color] of [[15,white],[8,ink]])dot(c,0,0,r,color);
      for(let i=0;i<4;i++){c.rotate(tau/4);line(c,[[0,-12],[0,-11]],'#ff6550',8);}
    }else{
      c.fillStyle=white;c.font='bold 23px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(label,0,0);
    }
  }
  function targets(m){return m?.route??(m?.goal?[[...m.goal,'buoy']]:[]);}
  function top(c,map,m,progress,pose){
    c.drawImage(backdrop(),0,0,640,440);
    for(const {x,y,width,height} of pose.gates??[]){
      c.save();c.translate(x,y);if(width>height)c.rotate(Math.PI/2);
      const h=Math.max(width,height)/2;
      for(const dx of [-5,0,5])line(c,[[dx,-h],[dx,h]],'#18384c',3);
      for(let i=-h;i<h;i+=7)line(c,[[-5,i],[5,i+4]],'#ff7f55',3);
      for(const s of [-1,1]){dot(c,0,h*s,6,'#18384c');dot(c,0,h*s,4,'#ffe870');}
      c.restore();
    }
    const [sx,sy]=model.startFor(map,m);
    c.save();c.setLineDash([6,4]);c.beginPath();c.arc(sx,sy,24,0,tau);
    c.strokeStyle=sx===80&&sy===360?'#c5fffa':'#12495a';c.lineWidth=3;c.stroke();c.restore();
    targets(m).forEach(([x,y,label],i)=>{
      c.save();c.translate(x,y);
      if(i===progress){
        c.save();c.rotate((pose.seconds||0)*1.3);
        for(let j=0;j<4;j++){c.rotate(tau/4);path(c,[[0,-27],[-5,-35],[5,-35]],'#ffdc55','#124056',1.8);}
        c.restore();
      }
      badge(c,label,i<progress,i===progress,m.id==='coral-samples');
      if(m.tolerance){dot(c,0,0,m.tolerance+1,'#112b43');dot(c,0,0,m.tolerance,'#fffa8a');}
      c.restore();
    });
    if(m?.id==='coral-turtle' && progress){
      c.save();c.translate(Math.max(435,Math.min(pose.x+37,570)),176);turtle(c);c.restore();
    }
  }
  function preview(){
    const img=canvas(320,220),c=img.getContext('2d');
    c.scale(.5,.5);const m=model.missions.find(m=>m.id==='coral-turtle');
    top(c,board,m,0,model.initialPose(board,m));return img.toDataURL();
  }
  window.coralView={board,canvas,sand,gardens,badge,targets,preview,top};
})();
