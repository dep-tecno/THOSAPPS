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
    for(let i=0;i<2;i++){
      const x=507+i*69;
      disk(x+4,406,29,'#60293480');disk(x,401,28,'#4e4753');disk(x,401,25,'#ede3ce');
      for(let j=0;j<8;j++){
        c.beginPath();c.moveTo(x,401);c.lineTo(x+25*Math.cos(j*tau/8),401+25*Math.sin(j*tau/8));
        c.strokeStyle='#aaa39b';c.stroke();
      }
      disk(x,401,11,'#385776');disk(x-2,399,7,'#92d8ea');
    }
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
    }
    box(scene,541,10,401,30,18,18,0x52566b);
    cylinder(scene,608,34,385,1.6,68,0xededde);box(scene,596,61,385,24,13,2,0x21cacf);
    const robot=new T.Group();scene.add(robot);
    box(robot,0,10,0,34,12,25,0xf56c19);box(robot,0,17,0,31,3,23,0xffac42);
    box(robot,-3,19,0,19,2,16,0x233141);
    const wheels=[],lights=[];
    for(const side of [-1,1]){
      const wheel=new T.Group();wheel.position.set(0,10,side*16);robot.add(wheel);wheels.push(wheel);
      cylinder(wheel,0,0,0,10,7,0x141d2a).rotation.x=Math.PI/2;
      for(let i=0;i<14;i++){
        const a=i*tau/14;
        box(wheel,10*Math.cos(a),10*Math.sin(a),0,1.6,2.2,7.5,0x354151).rotation.z=a;
      }
      const led=box(robot,11,19,side*7,6,2,4,0xffffff);
      led.material=new T.MeshBasicMaterial();lights.push(led);
    }
    const shadow=new T.Mesh(new T.CircleGeometry(22,28),new T.MeshBasicMaterial({color:0x361825,transparent:true,opacity:.38}));
    shadow.rotation.x=-Math.PI/2;shadow.position.set(3,.4,2);robot.add(shadow);
    const marks=new T.Group();scene.add(marks);
    let lastMission, pins=[];
    function updateSigns(mission){
      if(lastMission===mission)return;
      lastMission=mission;
      pins.forEach(pin=>pin.material.dispose());
      marks.traverse(o=>o.geometry?.dispose());marks.clear();pins=[];
      for(const [x,y] of points(mission)){
        const pin=mesh(marks,new T.RingGeometry(22,27,32),0xffda56,x,.6,y);pin.rotation.x=-Math.PI/2;pin.material=new T.MeshBasicMaterial();pins.push(pin);
        if(mission.id==='mars-solar'){
          cylinder(marks,x,11,y-34,2,22,0xc0c7ca);
          box(marks,x,23,y-34,45,2,24,0x182d66).rotation.x=.45;
          for(let j=-1;j<=1;j++)box(marks,x+j*11,24.3,y-34,1,1,24,0x81d8ff).rotation.x=.45;
        }
        if(mission.sensorFinish)pin.mineral=mesh(marks,new T.OctahedronGeometry(10),0x33f3da,x,11,y);
      }
    }
    const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x00fff0}));scene.add(line);
    return (ctx,w,h,pose,mission,trail,progress)=>{
      updateSigns(mission);
      pins.forEach((pin,i)=>{
        pin.material.color.setHex(i<progress ? 0x37ffaf : 0xffdc53);
        if(pin.mineral)pin.mineral.visible=i>=progress;
      });
      robot.position.set(pose.x,0,pose.y);robot.rotation.y=-pose.angle;
      wheels[0].rotation.z=-pose.leftWheel;wheels[1].rotation.z=-pose.rightWheel;
      lights.forEach((light,i)=>light.material.color.setHex((i?pose.rightLed:pose.led)?0xfffc83:0x922318));
      const dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
      camera.position.set(pose.x-84*dx,52,pose.y-84*dy);
      camera.lookAt(pose.x+75*dx,5,pose.y+75*dy);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1,1100/w,750/h);
      if(gl.domElement.width!==Math.floor(w*scale)||gl.domElement.height!==Math.floor(h*scale))gl.setSize(w*scale,h*scale,false);
      line.visible=trail.length>1;
      if(line.visible){
        line.geometry.dispose();
        line.geometry=new T.BufferGeometry().setFromPoints(trail.slice(-1200).map(p=>new T.Vector3(p.x,1,p.y)));
      }
      const sky=ctx.createLinearGradient(0,0,0,h*.45);
      sky.addColorStop(0,'#682e48');sky.addColorStop(.65,'#ef8c63');sky.addColorStop(1,'#ffe0a2');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#ffedb9';ctx.beginPath();ctx.arc(w*.78,h*.14,h*.065,0,tau);ctx.fill();
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      points(mission).forEach(([x,y,label],i)=>{
        const v=new T.Vector3(x,34,y).project(camera);
        if(v.z<1&&v.z>0&&Math.abs(v.x)<1) badge(ctx,(v.x+1)*w/2,(1-v.y)*h/2,label,i<progress,12);
      });
    };
  }
  function points(m){return m?.route ?? (m?.goal ? [[...m.goal,'⚑']] : []);}
  function badge(c,x,y,label,done,r){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=done?'#5df0ae':'#162339';c.fill();
    c.strokeStyle='#fff0bb';c.lineWidth=2;c.stroke();
    c.fillStyle=done?'#12282a':'#fff';c.font='bold '+r+'px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.fillText(done?'✓':label==='Base'?'⚑':label,x,y);
  }
  function top(c,map,m,progress){
    c.drawImage(ground(map),0,0,640,440);
    c.save();
    points(m).forEach(([x,y,label],i)=>{
      if(m.id==='mars-solar'){
        c.fillStyle='#162d62';c.fillRect(x-24,y-49,48,20);
        for(let j=0;j<4;j++)for(let k=0;k<2;k++){
          c.fillStyle='#4483c4';c.fillRect(x-23+j*12,y-48+k*10,10,8);
        }
      }
      c.beginPath();c.arc(x,y,27,0,tau);c.fillStyle=i<progress?'#17fac650':'#fff4af40';c.fill();
      c.strokeStyle=i<progress?'#55ffc4':'#ffed93';c.lineWidth=4;c.stroke();
      badge(c,x,y,label,i<progress,16);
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
  window.marsView={top,chase};
})();
