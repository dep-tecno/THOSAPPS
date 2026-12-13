(() => {
  const tau = Math.PI * 2;
  let terrain, renderer, unavailable;
  function ground(map) {
    if (terrain) return terrain;
    terrain = document.createElement('canvas');
    terrain.width = 1280;
    terrain.height = 880;
    const c = terrain.getContext('2d');
    c.scale(2,2);
    let seed = 43;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const disk = (x,y,r,color) => {
      c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=color; c.fill();
    };
    const sand = c.createLinearGradient(0,0,180,440);
    sand.addColorStop(0,'#a84f39'); sand.addColorStop(.55,'#e28a52'); sand.addColorStop(1,'#b85436');
    c.fillStyle=sand; c.fillRect(0,0,640,440);
    for(let i=0;i<130;i++){
      const x=random()*640, y=random()*440;
      c.beginPath(); c.moveTo(x,y); c.bezierCurveTo(x+65,y-28,x+87,y+8,x+168,y-37);
      c.strokeStyle=i%2?'#ffcd8426':'#722e2320'; c.lineWidth=random()*6; c.stroke();
    }
    for(let i=0;i<4700;i++) disk(random()*640,random()*440,random()*1.7,i%3?'#65221332':'#ffe6b34d');
    for(const [x,y,r] of [[53,407,20],[421,48,29],[590,185,18],[155,287,11],[380,397,15],[36,155,25],[320,232,61]]){
      const g=c.createRadialGradient(x+3,y+6,0,x,y,r);
      ['#582933','#8b392e','#be5c3c','#fca667','#9d432b'].forEach((col,i)=>g.addColorStop([0,.66,.82,.92,1][i],col));
      disk(x,y,r,g);
      for(let j=0;j<35;j++){
        const a=random()*tau, d=r*(.86+random()*.23);
        disk(x+Math.cos(a)*d,y+Math.sin(a)*d,random()*r*.065,j%2?'#ffc68b99':'#73352677');
      }
    }
    for(const {x,y,radius:r} of map.walls.slice(1)){
      disk(x+5,y+5,r,'#52233166');
      for(let i=0;i<9;i++){
        c.beginPath(); c.moveTo(x-6,y-5);
        for(const a of [i*tau/9,(i+1)*tau/9]) c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));
        c.fillStyle=['#773637','#663137','#522632','#773535','#934638','#bc6750','#e69963','#d18052','#9d4933'][i];c.fill();
      }
    }
    c.strokeStyle='#ffdc99aa'; c.lineWidth=2; c.setLineDash([14,8]); c.strokeRect(7,7,626,426); c.setLineDash([]);
    // The research station, power array and access tunnel share the floor texture in both views.
    c.save();
    c.lineCap='round';
    for (const y of [393,409]) {
      c.beginPath();c.moveTo(185,y-7);c.bezierCurveTo(320,y+30,358,y-35,516,y);
      c.lineWidth=7;c.strokeStyle='#71311e66';c.setLineDash([2,4]);c.stroke();
    }
    c.restore();
    c.fillStyle='#452b35aa';c.fillRect(471,389,134,25);
    c.fillStyle='#c3ae9a';c.fillRect(484,395,102,12);
    for (let x=534;x<552;x+=4) {c.fillStyle='#57475a';c.fillRect(x,395,2,12);}
    for (const x of [506,563]) {
      c.fillStyle='#742d29aa';c.fillRect(x-18,34,47,30);
      c.fillStyle='#ebede2';c.fillRect(x-23,26,46,30);
      c.fillStyle='#112447';c.fillRect(x-21,28,42,26);
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        c.fillStyle=k===0?'#64b8d5':j%2?'#376492':'#284870';c.fillRect(x-20+j*10,29+k*8,9,7);
      }
    }
    c.fillStyle='#361f2c99';c.fillRect(455,368,15,51);
    for(let y=372;y<414;y+=10){c.fillStyle='#ffcb53';c.fillRect(457,y,11,4);}
    for(let i=0;i<2;i++){
      const x=507+i*69;
      disk(x+4,406,29,'#60293480');disk(x,401,28,'#4e4753');disk(x,401,25,'#ede3ce');
      for(let j=0;j<8;j++){
        c.beginPath();c.moveTo(x,401);c.lineTo(x+25*Math.cos(j*tau/8),401+25*Math.sin(j*tau/8));
        c.strokeStyle='#aaa39b';c.stroke();
      }
      disk(x,401,11,'#385776');disk(x-2,399,7,'#92d8ea');
      disk(x-2,397,3,'#ecffff');
    }
    disk(606,385,6,'#283343');c.fillStyle='#4cf8ee';c.fillRect(606,382,22,6);
    return terrain;
  }

  function createRenderer(map) {
    const T=window.THREE;
    const gl=new T.WebGLRenderer({antialias:true,alpha:true});
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(54,1,1,1800);
    scene.fog=new T.FogExp2(0xf4a478,.0017);
    scene.add(new T.HemisphereLight(0xfff4e3,0xcd8168,1.7));
    const sun=new T.DirectionalLight(0xffefd7,2.1);
    sun.position.set(-260,500,-230);scene.add(sun);
    const materials=new Map();
    function mesh(parent,geo,color,x,y,z) {
      if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,flatShading:true}));
      const obj=new T.Mesh(geo,materials.get(color));obj.position.set(x,y,z);parent.add(obj);return obj;
    }
    function box(parent,x,y,z,w,h,d,color){return mesh(parent,new T.BoxGeometry(w,h,d),color,x,y,z)}
    function cylinder(parent,x,y,z,r,h,color){return mesh(parent,new T.CylinderGeometry(r,r,h,24),color,x,y,z)}
    function solarPanel(parent,x,z){
      cylinder(parent,x,11,z,2,22,0xc0c7ca);
      const panel=new T.Group();panel.position.set(x,23,z);panel.rotation.x=.45;parent.add(panel);
      box(panel,0,0,0,46,2,29,0xaccbd6);
      box(panel,0,1.1,0,43,1,26,0x153871);
      for(let j=-1;j<=1;j++)box(panel,j*11,1.8,0,.7,.5,26,0x81d8ff);
      box(panel,0,1.8,0,43,.5,.65,0x81d8ff);
    }
    const texture=new T.CanvasTexture(ground(map));texture.colorSpace=T.SRGBColorSpace;
    const floor=new T.Mesh(new T.PlaneGeometry(640,440),new T.MeshBasicMaterial({map:texture}));
    floor.rotation.x=-Math.PI/2;floor.position.set(320,0,220);scene.add(floor);
    box(scene,320,-4,220,2200,7,2200,0xb85237);
    for(let i=0;i<44;i++){
      const a=i*tau/44, h=60+85*(1+Math.sin(i*17))*.5;
      const peak=mesh(scene,new T.ConeGeometry(125,h,6),i%2?0x9a4036:0x803738,320+630*Math.cos(a),h*.35,220+570*Math.sin(a));
      peak.rotation.y=i;
    }
    for(const {x,y,radius} of map.walls.slice(1)){
      const rock=mesh(scene,new T.DodecahedronGeometry(radius),0x823e32,x,6,y);
      rock.scale.y=1.3;rock.rotation.y=x;
    }
    for(let i=0;i<24;i++){
      const a=i*tau/24;
      mesh(scene,new T.IcosahedronGeometry(7+i%4),0x994832,320+55*Math.cos(a),1,232+55*Math.sin(a));
    }
    for(const x of [507,576]){
      cylinder(scene,x,10,401,27,20,0xd1c4af);
      cylinder(scene,x,16,401,28,6,0x275272);
      mesh(scene,new T.SphereGeometry(26,12,6,0,tau,0,Math.PI/2),0xffead1,x,21,401);
      cylinder(scene,x,47,401,6,5,0x384459);
      for(let n=0;n<8;n++) {
        const a=n*tau/8;
        box(scene,x+27.7*Math.sin(a),16,401+27.7*Math.cos(a),8,3,1,0x93f8fb).rotation.y=a;
      }
    }
    for(const x of [506,563])solarPanel(scene,x,41);
    // A dish with an elevated receiver and three support arms.
    cylinder(scene,491,24,411,2,48,0xb7c7d7);
    const dish=new T.Group();scene.add(dish);dish.position.set(491,53,411);dish.rotation.z=.68;
    const bowl=mesh(dish,new T.SphereGeometry(26,18,6,0,tau,2.35,.79),0xd2d9d4,0,26,0);
    bowl.material.side=T.DoubleSide;
    for(let n=0;n<3;n++){
      const arm=new T.Group();arm.rotation.y=n*tau/3;dish.add(arm);
      cylinder(arm,9,12,0,.65,22,0x45566a).rotation.z=1.05;
    }
    cylinder(dish,0,19,0,3,6,0xf59335);
    box(scene,541,10,401,30,18,18,0x52566b);
    cylinder(scene,608,34,385,1.6,68,0xededde);box(scene,596,61,385,24,13,2,0x21cacf);
    const updateRobot=window.createEdison3D(T,scene,box,cylinder);
    const marks=new T.Group();scene.add(marks);
    let lastMission, pins=[], gates=[];
    function updateSigns(mission){
      if(lastMission===mission)return;
      lastMission=mission;
      pins.forEach(pin=>pin.material.dispose());
      marks.traverse(o=>o.geometry?.dispose());marks.clear();pins=[];gates=[];
      for(const gate of mission?.gates ?? []){
        const frame=new T.Group();marks.add(frame);frame.position.set(gate.x,0,gate.y);
        frame.rotation.y=gate.width>gate.height?0:Math.PI/2;
        const span=Math.max(gate.width,gate.height);
        const bar=new T.Group();frame.add(bar);
        box(bar,0,14,0,span,20,7,0x30304a);
        for(let i=-3;i<=3;i++)box(bar,i*11,14,0,5,18,7.5,0xffac20).rotation.z=-.42;
        for(const s of [-1,1]){
          box(frame,s*span/2,16,0,8,32,12,0x373951);
          box(frame,s*span/2,28,0,9,3,13,0xededcc);
          const light=cylinder(frame,s*span/2,34,0,4,5,0xd53522);
          gates.push({bar,light,gate});
        }
      }
      for(const [x,y] of points(mission)){
        const pin=mesh(marks,new T.RingGeometry(22,27,32),0xffda56,x,.6,y);pin.rotation.x=-Math.PI/2;pin.material=new T.MeshBasicMaterial();pins.push(pin);
        if(mission.id==='mars-solar'){
          solarPanel(marks,x,y-37);
        }
        if(mission.tasks){
          pin.lights=[];
          for(const s of [-1,1]){
            cylinder(marks,x,7,y+s*29,2.7,14,0x223447);
            pin.lights.push(cylinder(marks,x,15,y+s*29,3.3,4,0x84ebff));
          }
        }
        if(mission.sensorFinish)pin.mineral=mesh(marks,new T.OctahedronGeometry(10),0x33f3da,x,11,y);
      }
    }
    const linePoints=new T.BufferAttribute(new Float32Array(1200*3),3);
    const geometry=new T.BufferGeometry().setAttribute('position',linePoints);
    const line=new T.Line(geometry,new T.LineBasicMaterial({color:0x00fff0}));line.frustumCulled=false;scene.add(line);
    const openLight=new T.MeshBasicMaterial({color:0x44ffb6});
    const closedLight=new T.MeshBasicMaterial({color:0xff4038});
    return (ctx,w,h,pose,mission,trail,progress)=>{
      updateSigns(mission);
      pins.forEach((pin,i)=>{
        pin.material.color.setHex(i<progress ? 0x37ffaf : i===progress ? 0xffdc53 : 0x94dafa);
        for(const light of pin.lights??[])light.material=pin.material;
        if(pin.mineral){
          pin.mineral.visible=i>=progress;
          pin.mineral.rotation.y=(pose.seconds||0)*1.6;
        }
      });
      for(const {bar,light,gate} of gates){
        bar.visible=progress<gate.unlock;
        light.material=bar.visible?closedLight:openLight;
      }
      updateRobot(pose);
      const dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
      camera.position.set(pose.x-84*dx,52,pose.y-84*dy);
      camera.lookAt(pose.x+75*dx,5,pose.y+75*dy);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1,1100/w,750/h);
      if(gl.domElement.width!==Math.floor(w*scale)||gl.domElement.height!==Math.floor(h*scale))gl.setSize(w*scale,h*scale,false);
      line.visible=trail.length>1;
      if(line.visible){
        const n=Math.min(linePoints.count,trail.length);
        for(let i=0;i<n;i++){
          const point=trail[trail.length-n+i];linePoints.setXYZ(i,point.x,1,point.y);
        }
        linePoints.needsUpdate=true;geometry.setDrawRange(0,n);
      }
      const sky=ctx.createLinearGradient(0,0,0,h*.45);
      sky.addColorStop(0,'#682e48');sky.addColorStop(.65,'#ef8c63');sky.addColorStop(1,'#ffe0a2');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      const sx=w*.78,sy=h*.14;
      const glow=ctx.createRadialGradient(sx,sy,0,sx,sy,h*.24);
      glow.addColorStop(0,'#fff4cd');glow.addColorStop(.3,'#ffb45fa0');glow.addColorStop(1,'#ffb16800');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h*.4);
      ctx.fillStyle='#ffedb9';ctx.beginPath();ctx.arc(sx,sy,h*.055,0,tau);ctx.fill();
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      points(mission).forEach(([x,y,label],i)=>{
        const v=new T.Vector3(x,34,y).project(camera);
        if(v.z<1&&v.z>0&&Math.abs(v.x)<1&&Math.abs(v.y)<1) badge(ctx,(v.x+1)*w/2,(1-v.y)*h/2,label,i<progress,12);
      });
      navigation(ctx,w,h,pose,mission,progress,true);
    };
  }
  function points(m){return m?.route ?? (m?.goal ? [[...m.goal,'⚑']] : []);}
  function navigation(c,w,h,pose,m,progress,chase){
    const targets=points(m);
    if(!targets.length)return;
    const [x,y,label]=targets[Math.min(progress,targets.length-1)];
    const dx=x-pose.x,dy=y-pose.y;
    const distance=Math.hypot(dx,dy);
    const done=distance<=(m.tolerance??window.robotModel.goalRadius)+1e-6;
    const colour=done?'#5effbe':'#ffdc70';
    const text=label==='⚑'?'Meta':label==='Base'?'Base':'Fita '+label;
    const cm=Math.round(distance/window.robotModel.pixelsPerCm);
    c.save();
    c.translate(w*.5,chase?23:30);
    const size=chase?Math.min(1,w/235,h/185):1.23;
    c.scale(size,size);
    c.beginPath();c.roundRect(-83,-17,166,34,17);c.fillStyle='#101d31ef';c.fill();
    c.strokeStyle='#e7e6ff55';c.lineWidth=1;c.stroke();
    c.font='bold 14px system-ui';c.textBaseline='middle';c.textAlign='left';
    c.fillStyle='#fff';c.fillText(text,-44,0);
    c.fillStyle=colour;c.textAlign='right';c.fillText(cm+' cm',69,0);
    c.translate(-63,0);
    if(distance<1)c.fillText('✓',6,0);
    else {
      c.rotate(Math.atan2(dy,dx)-(chase?pose.angle+Math.PI/2:0));
      c.beginPath();c.moveTo(11,0);c.lineTo(-8,-8);c.lineTo(-4,0);c.lineTo(-8,8);c.closePath();c.fill();
    }
    c.restore();
  }
  function barrier(c,gate,open){
    const span=Math.max(gate.width,gate.height);
    c.save();c.translate(gate.x,gate.y);
    if(gate.height>gate.width)c.rotate(Math.PI/2);
    if(!open){
      c.fillStyle='#472c32a0';c.fillRect(-span/2+3,-2,span,13);
      c.fillStyle='#21283c';c.fillRect(-span/2,-6,span,12);
      c.fillStyle='#ffb434';
      for(let x=-span/2+4;x<span/2-8;x+=12){
        c.beginPath();c.moveTo(x,5);c.lineTo(x+5,-5);c.lineTo(x+11,-5);c.lineTo(x+6,5);c.fill();
      }
    }
    for(const s of [-1,1]){
      const x=s*span/2;
      c.fillStyle='#2e3145';c.fillRect(x-7,-9,14,18);
      c.fillStyle=open?'#3effba':'#ff514e';c.fillRect(x-4,-6,8,12);
    }
    c.restore();
  }
  function ruler(c,map,m){
    const [start,y]=window.robotModel.startFor(map,m);
    const end=m.route[0][0];
    const unit=window.robotModel.pixelsPerCm;
    const length=(end-start)/unit;
    c.save();c.translate(start,y-61);
    c.fillStyle='#16253bcc';c.beginPath();c.roundRect(-14,-12,end-start+28,31,6);c.fill();
    c.textAlign='center';c.font='bold 12px system-ui';
    for(let i=0;i<=length;i++){
      const major=i%10===0;
      c.fillStyle=major?'#fff5ce':'#a9bace';
      c.fillRect(i*unit,major?7:12,major?2:1,major?11:6);
      if(major)c.fillText(i,i*unit,3);
    }
    c.restore();
  }
  function badge(c,x,y,label,done,r){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=done?'#5df0ae':'#162339';c.fill();
    c.strokeStyle='#fff0bb';c.lineWidth=2;c.stroke();
    c.fillStyle=done?'#12282a':'#fff';c.font='bold '+r+'px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.fillText(done?'✓':label==='Base'?'⚑':label,x,y);
  }
  function top(c,map,m,progress,pose){
    c.drawImage(ground(map),0,0,640,440);
    c.save();
    if(m?.tolerance)ruler(c,map,m);
    for(const gate of m?.gates??[])barrier(c,gate,progress>=gate.unlock);
    points(m).forEach(([x,y,label],i)=>{
      if(m.id==='mars-solar'){
        c.fillStyle='#162d62';c.fillRect(x-24,y-49,48,20);
        for(let j=0;j<4;j++)for(let k=0;k<2;k++){
          c.fillStyle='#4483c4';c.fillRect(x-23+j*12,y-48+k*10,10,8);
        }
      }
      const completed=i<progress || (m.goal && pose && Math.hypot(pose.x-x,pose.y-y)<=window.robotModel.goalRadius);
      const colour=completed?'#55ffc4':i===progress?'#ffed93':'#9adeff';
      c.beginPath();c.arc(x,y,27,0,tau);c.fillStyle=completed?'#17fac650':'#fff4af40';c.fill();
      c.strokeStyle=colour;c.lineWidth=4;c.stroke();
      if(i===progress){
        for(let j=0;j<4;j++){
          c.beginPath();c.arc(x,y,33,j*tau/4-.2,j*tau/4+.2);c.stroke();
        }
      }
      badge(c,x,y,label,completed,16);
      if(m.tasks && i>=progress && m.tasks[i].type!=='park'){
        const action=m.tasks[i];
        const icon=action.type==='distance'?(action.option==='forward'?'→':'←'):m.id==='mars-radar'?'?':action.type==='beep'?'♪':'☀';
        badge(c,x,y+(m.tolerance?43:-43),icon,false,12);
      }
      if(m.sensorFinish&&i>=progress){
        c.fillStyle='#32f6e1';c.beginPath();c.moveTo(x,y-48);c.lineTo(x+10,y-36);c.lineTo(x,y-24);c.lineTo(x-10,y-36);c.closePath();c.fill();
      }
    });
    c.restore();
  }
  function chase(...args){
    if(unavailable)return false;
    try{
      renderer??=createRenderer(window.robotModel.maps.find(m=>m.id==='mars'));
      renderer(...args);return true;
    }catch(error){console.warn(error);unavailable=true;return false;}
  }
  window.marsView={top,chase,navigation};
})();
