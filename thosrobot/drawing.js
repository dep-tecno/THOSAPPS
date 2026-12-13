(() => {
  const model=window.robotModel,board=model.boards.find(b=>b.id==='shape');
  const colors=['#ff5065','#ff8e31','#ffcb32','#14ba94','#2681ee','#8c52db'];
  const navy='#23395c';
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  function line(c,x,y,u,v,col,w=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function dot(c,x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();
  }
  function text(c,x,y,s,size,col){
    c.font='800 '+size+'px system-ui';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);
  }
  function pencil(c,x,y,size,color){
    c.save();c.translate(x,y);
    c.fillStyle=color;c.fillRect(-8,0,16,size);
    c.fillStyle='#fff5';c.fillRect(-6,0,4,size);
    c.fillStyle='#18244633';c.fillRect(4,0,4,size);
    c.beginPath();c.moveTo(-8,0);c.lineTo(0,-21);c.lineTo(8,0);c.fillStyle='#efc18d';c.fill();
    c.beginPath();c.moveTo(-3,-13);c.lineTo(0,-21);c.lineTo(3,-13);c.fillStyle=color;c.fill();
    c.restore();
  }
  let sheet;
  function paper(){
    if(sheet)return sheet;
    sheet=canvas(1280,880);
    const c=sheet.getContext('2d');c.scale(2,2);
    c.fillStyle='#fffdf6';c.fillRect(0,0,640,440);
    for(let i=20;i<640;i+=20){
      if(i%80===0)line(c,i,0,i,440,'#c7dae7');
      for(let j=20;j<440;j+=20)dot(c,i,j,1.35,'#b8cee1');
    }
    for(let j=80;j<440;j+=80)line(c,0,j,640,j,'#c7dae7');
    c.fillStyle=navy;c.fillRect(0,0,640,19);c.fillRect(0,0,19,440);
    for(let u=20;u<640;u+=20){
      const size=u%40===0?8:4;
      if(u%80){
        line(c,u,19,u,19-size,'#aecae8',1.8);
        if(u<440)line(c,19,u,19-size,u,'#aecae8',1.8);
      }else{
        text(c,u,10,u/4,12,'white');
        if(u<440)text(c,9.5,u,u/4,10,'white');
      }
    }
    text(c,11,10,'cm',10,'#ffc554');
    for(let y=60;y<440;y+=40){
      dot(c,33,y+1,6,'#a4acbe');dot(c,33,y,5,navy);
      line(c,7,y,33,y,'#7292ac',4);line(c,7,y-1,33,y-1,'#e0efff',2);
    }
    c.save();c.translate(634,304);c.rotate(.21);
    for(let i=0;i<4;i++)pencil(c,i*18-36,[25,0,15,34][i],170,colors[i+2]);
    c.restore();
    c.save();c.translate(585,54);c.rotate(-.27);
    for(let i=0;i<3;i++)dot(c,i*13,0,9,colors[i]);
    c.restore();
    colors.forEach((col,i)=>{c.fillStyle=col;c.fillRect(19+i*103.5,435,104,5);});
    return sheet;
  }
  function badge(c,x,y,n,active,done){
    dot(c,x,y+2,17,'#24365b28');dot(c,x,y,17,'white');
    dot(c,x,y,15,active?'#ffbf35':done?'#008976':navy);
    text(c,x,y,done?'✓':n,18,active?navy:'white');
  }
  function top(c,map,m,progress){
    c.save();c.drawImage(paper(),0,0,640,440);
    const start=model.startFor(map,m);
    if(m){
      const points=[start,...m.route];
      const last=points.at(-1),closed=last[0]===start[0]&&last[1]===start[1];
      if(closed){
        c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));
        const wash=c.createLinearGradient(170,70,440,360);
        wash.addColorStop(0,'#2eaaf22b');wash.addColorStop(.52,'#9651ee21');wash.addColorStop(1,'#ffb73438');
        c.fillStyle=wash;c.fill();
      }
      m.route.forEach(([x,y],i)=>{
        const [u,v]=points[i],active=i===progress;
        c.setLineDash([9,6]);
        line(c,u,v,x,y,active?'#ce4c29':'#596e9f',active?4:2.5);
        c.setLineDash([]);
        if(active && Math.hypot(x-u,y-v)>64){
          c.save();c.translate((x+u)/2,(y+v)/2);c.rotate(Math.atan2(y-v,x-u));
          c.beginPath();c.moveTo(11,0);c.lineTo(-8,-9);c.lineTo(-5,0);c.lineTo(-8,9);
          c.fillStyle='#ce4c29';c.fill();c.restore();
        }
      });
      if(!closed)dot(c,start[0],start[1],19,'#9de2d1');
      m.route.forEach(([x,y,n],i)=>badge(c,x,y,n,i===progress,i<progress));
    }
    c.restore();
  }
  function ink(c,trail,pose){
    if(trail.length<2)return;
    c.save();
    const ink=c.createLinearGradient(130,100,500,355);
    ink.addColorStop(0,'#007990');ink.addColorStop(.45,'#264adc');ink.addColorStop(1,'#af228b');
    c.beginPath();c.moveTo(trail[0].x,trail[0].y);
    for(const p of trail)c.lineTo(p.x,p.y);
    c.lineTo(pose.x,pose.y);c.lineCap='round';c.lineJoin='round';
    c.lineWidth=6;c.strokeStyle=ink;c.stroke();c.restore();
  }
  function preview(){
    const el=canvas(320,180),c=el.getContext('2d');
    c.drawImage(paper(),0,0,320,180);
    c.save();c.translate(45,24);c.rotate(-.25);
    for(let i=0;i<3;i++)pencil(c,i*17,44-i*12,155,colors[i]);
    c.restore();
    const points=[[109,76],[243,76],[135,155],[176,28],[217,155],[109,76]];
    points.slice(1).forEach(([x,y],i)=>line(c,...points[i],x,y,colors[i+1],8));
    points.slice(1).forEach(([x,y])=>dot(c,x,y,6,navy));
    return el.toDataURL();
  }
  window.drawingView={board,colors,canvas,top,ink,preview};
})();
