(() => {
  const model=window.robotModel,board=model.maps.find(b=>b.pitch),p=board.pitch;
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const navy='#0a1934',blue='#2688fa',red='#ff4358',gold='#ffd33d',white='#fcfffd',mint='#55ffca';
  const palette=[gold,white,mint,blue,red];
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function rect(c,x,y,w,h,col,r=0){
    c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill();
  }
  function dot(c,x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();
  }
  function text(c,x,y,s,size,col){
    c.font='900 '+size+'px system-ui';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);
  }
  function arc(c,x,y,r,a=0,b=2*Math.PI){
    c.beginPath();c.arc(x,y,r,a,b);c.stroke();
  }
  let ground;
  function floor(){
    if(ground)return ground;
    ground=canvas(1280,880);
    const c=ground.getContext('2d');c.scale(2,2);
    rect(c,320,220,640,440,navy);
    for(let i=0;i<14;i++)rect(c,23+46*i,220,46,412,i%2?'#168257':'#1b905c');
    for(let i=0;i<5000;i++)dot(c,i*91.362%640,20+(i*i*18.432)%400,.85,i%2?'#eafff413':'#05371820');
    c.strokeStyle='#e7ffeb';c.lineWidth=2.5;
    c.strokeRect(p.left,p.top,p.right-p.left,p.bottom-p.top);
    rect(c,320,220,2.5,376,'#e7ffeb');arc(c,320,220,58);dot(c,320,220,4,white);
    for(const s of [-1,1]){
      c.save();c.translate(s===1?p.left:p.right,220);c.scale(s,1);
      const col=s===1?blue:gold;
      c.strokeRect(0,-123,114,246);c.strokeRect(0,-84,44,168);
      arc(c,83,0,50,-.9,.9);dot(c,83,0,3,white);
      arc(c,0,-188,14,0,Math.PI/2);arc(c,0,188,14,-Math.PI/2,0);
      rect(c,-14,0,28,136,'#0c243b');
      for(let j=0;j<=4;j++)rect(c,-j*7,0,1.3,136,'#c7e4ff88');
      for(let j=-8;j<=8;j++)rect(c,-14,j*8,28,1,'#c7e4ff88');
      rect(c,-29,0,4,140,col);
      for(const y of [-68,68]){rect(c,-14,y,30,5,col);dot(c,0,y,5,white);}
      c.restore();
    }
    for(const y of [8,432])for(let i=0;i<80;i++){
      const x=4+i*8;
      if(i%8===0)rect(c,x,y,4,16,'#63779a');
      else for(const s of [-1,1])dot(c,x,y+3.5*s,2.8,palette[(i*i+s+7)%5]);
    }
    for(const x of [126,514]){
      rect(c,x,426,141,22,navy,4);text(c,x,426,'THOSBOT  STADIUM',12,white);
    }
    return ground;
  }
  function paint(c,m,progress){
    c.drawImage(floor(),0,0,640,440);
    const [x,y]=model.startFor(board,m);
    c.strokeStyle=mint;c.lineWidth=3;arc(c,x,y,23);
    m?.route?.forEach(([u,v,label],i)=>{
      dot(c,u,v,19,i<progress?mint:i===progress?gold:white);dot(c,u,v,16,navy);
      if(i<progress){
        c.beginPath();c.moveTo(u-8,v);c.lineTo(u-2,v+6);c.lineTo(u+9,v-7);
        c.strokeStyle=white;c.lineWidth=3;c.stroke();
      }else text(c,u,v,label,18,white);
    });
  }
  function top(c,map,m,progress){paint(c,m,progress);}
  function players(c,pose){
    const f=pose.match,b=f.ball;
    for(const d of [...(pose.gates??[]),f.keeper].filter(Boolean)){
      const keeper=d===f.keeper;
      dot(c,d.x+2,d.y+4,d.radius,'#061b3666');dot(c,d.x,d.y,d.radius,navy);
      dot(c,d.x,d.y,d.radius-3,keeper?gold:red);
      text(c,d.x,d.y,keeper?'1':d.x<300?'4':'5',17,keeper?navy:white);
      for(const s of [-1,1])rect(c,d.x,d.y+s*(d.radius-3),14,6,white,3);
    }
    c.save();c.translate(b.x,b.y);c.rotate(b.roll);
    dot(c,0,0,b.radius+1,navy);dot(c,0,0,b.radius,white);dot(c,0,0,4,navy);
    for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);dot(c,0,9,2.7,navy);}
    c.restore();
  }
  function celebrate(f,audio){
    f.cheer=performance.now();
    if(!audio||audio.state!=='running')return;
    const t=audio.currentTime;
    (f.ball.net==='right'?[523,659,784,1047]:[392,294]).forEach((frequency,i)=>{
      const tone=audio.createOscillator(),gain=audio.createGain(),at=t+i*.105;
      tone.frequency.value=frequency;gain.gain.setValueAtTime(.043,at);
      gain.gain.exponentialRampToValueAtTime(.001,at+.28);
      tone.connect(gain).connect(audio.destination);tone.start(at);tone.stop(at+.29);
    });
  }
  const active=pose=>pose.match.cheer!=null && !reduced?.matches && performance.now()-pose.match.cheer<1550;
  function hud(c,w,h,pose,m,plan=false){
    const f=pose.match;
    c.save();c.translate(w/2,plan?17:22);
    const k=Math.min(1,w/300);c.scale(k,k);
    rect(c,0,0,282,32,navy,9);
    text(c,-100,0,'THOS',15,mint);text(c,-47,0,f.goals+' – '+f.own,18,white);
    text(c,12,0,'VISITANT',12,red);
    rect(c,57,0,1,18,'#546480');text(c,96,0,(pose.seconds??0).toFixed(1).replace('.',',')+' s',15,gold);
    c.restore();
    if(!active(pose))return;
    const t=(performance.now()-f.cheer)/1550;
    c.save();c.globalAlpha=Math.min(1,(1-t)*5);
    for(let i=0;i<96;i++){
      const x=(i*41%97)/97*w+16*Math.sin(i+12*t),y=(t*(1.4+(i%7)*.09)-(i*17%31)/34)*h;
      c.save();c.translate(x,y);c.rotate(i+t*13);rect(c,0,0,5,10,palette[i%5]);c.restore();
    }
    rect(c,w/2,h*.27,198,45,navy,12);
    text(c,w/2,h*.27,f.ball.net==='left'?'GOL EN PRÒPIA':m?.id==='pitching-final'&&f.stageAtGoal===2&&!pose.hitWall&&f.scoredAt<=m.battery?'CAMPIONS!':'GOOOL!',24,gold);
    c.restore();
  }
  function hint(p,m){
    const f=p.match;
    if(f.own)return 'Gol en pròpia porta. Xuta cap a la porteria groga de la dreta.';
    if(m.avoidWalls&&p.hitWall)return 'Has topat. Deixa espai entre el robot i els defenses.';
    if(m.route&&f.stage<2)return 'Passa pel punt '+(f.stage+1)+' abans de xutar.';
    if(m.penalty&&!f.aimed)return 'Primer utilitza «Avança fins a un obstacle» davant de la pilota.';
    if(m.goals)return 'Gols: '+f.goals+'/3. Repeteix el xut i recula. Deixa temps perquè la pilota torni al punt de sortida.';
    if(!f.attempts)return 'No has tocat la pilota. Revisa la distància i l’angle.';
    return m.keeper?'Prova de canviar l’espera abans del xut per superar el porter.':'Ajusta l’angle o la velocitat. La pilota ha de travessar tota la línia.';
  }
  function preview(){
    const el=canvas(320,220),c=el.getContext('2d');c.scale(.5,.5);
    const m=model.missionById('pitching-final'),pose=model.initialPose(board,m);
    paint(c,m,0);players(c,pose);return el.toDataURL();
  }
  window.stadiumView={board,canvas,floor,paint,players,top,hud,active,celebrate,hint,preview};
})();
