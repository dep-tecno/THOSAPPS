(() => {
  const model=window.robotModel,board=model.maps.find(b=>b.track),t=board.track;
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const navy='#102137',white='#fffcf0',red='#f44336',mint='#55ffd5',gold='#ffd340';
  const fmt=s=>s.toFixed(2).replace('.',',')+' s';
  const key=m=>'thosrobot.circuit.v1.'+m.id;
  const records=new Map();
  let pages;
  function best(m){
    if(!m?.laps)return 0;
    if(pages)return pages[m.id]?.record ?? 0;
    if(!records.has(m.id)){
      let value;
      try{value=Number(localStorage.getItem(key(m)));}catch{}
      records.set(m.id,value>0&&Number.isFinite(value)?value:0);
    }
    return records.get(m.id);
  }
  function save(m,p){
    const value=Math.round(p.race.finish*100)/100;
    if(!Number.isFinite(value)||value<=0||(best(m)&&best(m)<=value))return false;
    if(pages){pages[m.id].record=value;return true;}
    records.set(m.id,value);
    try{localStorage.setItem(key(m),String(value));}catch{}
    return true;
  }
  function result(m,p,record){
    return (record?'Nou rècord! ':'Temps ')+fmt(p.race.finish)+' · Millor '+fmt(best(m));
  }
  function hint(p,m){
    const r=p.race;
    if(r.early)return 'Sortida nul·la. Espera 3 s abans de moure el robot.';
    if(m.onTrack&&r.outside)return 'Has sortit de l’asfalt. Revisa els girs o la posició del sensor.';
    if(m.laps){
      if(r.laps!==m.laps)return 'Voltes completes: '+r.laps+' de '+m.laps+'. Travessa la meta en el sentit de les fletxes.';
      if(m.id==='spin-gp'&&r.bips!==2)return 'Fes un bip dins de «Repeteix» just després de cada volta.';
      return 'Atura’t a la meta just després de travessar-la.';
    }
    return ({
      'spin-follow':'Utilitza «Segueix la línia fins a un obstacle» fins a la barrera.',
      'spin-bend':'Fes tres trams rectes de 20 cm. Gira 30° entre trams.',
      'spin-pit':'Atura’t a la plaça de boxes i encén els dos LED allà.',
      'spin-rescue':'Frena amb «Avança fins a un obstacle» i passa pel costat interior del cotxe.'
    })[m.id]??'Ajusta la distància fins a la bandera.';
  }
  function rect(c,x,y,w,h,col,r=0){
    c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill();
  }
  function dot(c,x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function text(c,x,y,s,size,col){
    c.font='900 '+size+'px system-ui';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);
  }
  function oval(c,r,width,color){
    c.beginPath();c.arc(t.right,t.cy,r,-Math.PI/2,Math.PI/2);
    c.arc(t.left,t.cy,r,Math.PI/2,1.5*Math.PI);c.closePath();
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function checks(c,x,y,n,k,s){
    for(let i=0;i<n;i++)for(let j=0;j<k;j++)rect(c,x+s*i,y+s*j,s,s,(i+j)%2?navy:white);
  }
  let ground;
  function floor(){
    if(ground)return ground;
    ground=canvas(1280,880);
    const c=ground.getContext('2d');c.scale(2,2);
    for(let i=0;i<20;i++)rect(c,i*32+16,220,32,440,i%2?'#43924f':'#478f48');
    oval(c,t.r,110,'#24665c');oval(c,t.r,100,white);
    for(const r of [t.r-t.road-5,t.r+t.road+5]){
      c.setLineDash([14,14]);oval(c,r,10,red);c.setLineDash([]);
    }
    oval(c,t.r,80,'#8e98a4');oval(c,t.r,74,'#687686');
    c.setLineDash([12,10]);oval(c,t.r-25,2,'#ced4d8');oval(c,t.r+25,2,'#ced4d8');c.setLineDash([]);
    rect(c,320,278,67,108,white);rect(c,320,279,61,106,'#75808c');
    rect(c,320,307,58,8,white);rect(c,320,261,53,60,navy,5);rect(c,320,261,47,54,'#2ca6b7',4);
    text(c,320,259,'P',26,white);
    for(const x of [272,368]){
      for(let j=0;j<3;j++){dot(c,x,267+j*17,9,navy);dot(c,x,267+j*17,4,'#a4bdbe');}
    }
    checks(c,312,328,3,10,8);
    oval(c,t.r,t.half*2,'#11161d');
    for(const [x,y,a] of [[225,383,0],[415,383,0],[603,220,-1.57],[37,220,1.57],[280,57,Math.PI],[370,57,Math.PI]]){
      c.save();c.translate(x,y);c.rotate(a);
      c.beginPath();c.moveTo(10,0);c.lineTo(-8,-8);c.lineTo(-4,0);c.lineTo(-8,8);c.fillStyle=gold;c.fill();c.restore();
    }
    for(const y of [16,424])for(let i=0;i<6;i++){
      const x=127+i*77;rect(c,x,y,72,22,navy,3);
      for(let j=0;j<24;j++)dot(c,x-31+j%12*5.6,y-4+8*Math.floor(j/12),2.6,[white,red,'#56c1ee',gold,'#45e1ab'][(j*7+i)%5]);
    }
    for(const [x,y] of [[169,174],[471,174]]){
      rect(c,x,y,69,34,navy,5);checks(c,x-26,y-9,5,4,6);
      text(c,x+18,y,'GP',13,gold);
    }
    return ground;
  }
  function paint(c,m){
    c.drawImage(floor(),0,0,640,440);
    if(m?.goal){
      const [x,y]=m.goal;
      dot(c,x,y,22,'#ffde4880');c.beginPath();c.arc(x,y,21,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=3;c.stroke();
      if(m.id!=='spin-pit')checks(c,x-9,y-6,4,3,6);
    }
  }
  function top(c,map,m,progress,p){
    paint(c,m);
    rect(c,320,175,180,56,navy,6);
    rect(c,320,150,173,5,red);
    text(c,320,168,'THOSBOT  RACING',16,white);
    text(c,320,190,'BOXES',13,gold);
    for(const gate of p.gates??[]){
      const {x,y}=gate;
      if(m.id==='spin-rescue'){
        for(const s of [-1,1])for(const u of [-12,12])rect(c,x+8*s,y+u,6,11,navy,2);
        rect(c,x,y,15,41,red,4);rect(c,x,y-4,13,12,navy,3);rect(c,x,y+18,20,5,gold);
      }else{
        rect(c,x,y,19,48,white);
        for(let i=-2;i<=2;i++)rect(c,x,y+i*10,19,5,red);
      }
    }
    hud(c,640,440,m,p,true);
  }
  function hud(c,w,h,m,p,plan=false){
    const r=p.race,s=p.seconds??0;
    c.save();
    if(plan)c.translate(320,218);
    else {const k=Math.min(1,w/322);c.translate(w/2,22*k);c.scale(k,k);}
    rect(c,0,0,304,29,navy,8);
    const lights=s+1e-7<r.green;
    for(let i=0;i<3;i++)dot(c,-137+i*17,0,6,lights?(i<Math.floor(s+1e-7)?'#503342':red):mint);
    text(c,-64,0,r.early?'NUL·LA':lights?'ESPERA':'VERD',12,r.early||lights?'#ffaa7e':mint);
    text(c,12,0,fmt(s),14,white);
    text(c,101,0,'VOLTES '+r.laps+(m?.laps?'/'+m.laps:''),13,gold);
    if(best(m)){
      const y=plan?33:30;
      rect(c,plan?118:0,y,130,22,navy,6);text(c,plan?118:0,y,'Millor '+fmt(best(m)),12,mint);
    }
    c.restore();
  }
  function preview(){
    const el=canvas(320,220),c=el.getContext('2d');c.scale(.5,.5);
    top(c,board,null,0,model.initialPose(board));return el.toDataURL();
  }
  window.circuitView={board,canvas,paint,top,hud,hint,save,result,preview,setPages(value){pages=value;}};
})();
