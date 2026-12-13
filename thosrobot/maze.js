(() => {
  const tau = 2 * Math.PI;
  const { width, height, goalRadius } = window.robotModel;
  const map = window.robotModel.maps.find(item => item.id === 'maze');
  let floor, plan, render, unavailable = false;
  function targets(mission) {
    if (!mission) return [];
    return mission.route ?? [[...mission.goal, mission.requireSensor ? '◎' : '⚑']];
  }
  function panel(c,x,y,w,h,r,color) {
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fillStyle = color;
    c.fill();
  }
  function disc(c,x,y,r,color) {
    c.beginPath();
    c.arc(x,y,r,0,tau);
    c.fillStyle = color;
    c.fill();
  }
  function surface(withWalls) {
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    const c = canvas.getContext('2d');
    c.scale(2,2);
    c.fillStyle = '#0c2032';
    c.fillRect(0,0,width,height);
    const metal = c.createLinearGradient(0,0,180,450);
    metal.addColorStop(0,'#345572');
    metal.addColorStop(.52,'#203d58');
    metal.addColorStop(1,'#172d44');
    for (let x=50;x<width;x+=90) for (let y=40;y<height;y+=90) {
      panel(c,x-44,y-44,88,88,7,metal);
      c.strokeStyle = '#91b9cf33';
      c.lineWidth = 1;
      c.strokeRect(x-38,y-38,76,76);
      for (const dx of [-33,33]) for (const dy of [-33,33]) disc(c,x+dx,y+dy,1.5,'#0e2438');
      c.fillStyle = '#94bad955';
      c.fillRect(x-5,y-.7,10,1.4);
      c.fillRect(x-.7,y-5,1.4,10);
    }
    for (const wall of map.walls) {
      const {x,y,width:w,height:h} = wall;
      c.save();
      c.translate(x,y);
      if (h>w) c.rotate(Math.PI/2);
      const length = Math.max(w,h), depth = Math.min(w,h);
      c.shadowColor='#030c1ecc'; c.shadowBlur=14; c.shadowOffsetY=9; c.shadowOffsetX=4;
      panel(c,-length/2,-depth/2,length,depth,2,'#0a1a2a');
      c.restore();
    }
    if (withWalls) for (const wall of map.walls) {
      const {x,y,width:w,height:h} = wall;
      c.save(); c.translate(x,y);
      if (h>w) c.rotate(Math.PI/2);
      const length=Math.max(w,h), depth=Math.min(w,h);
      panel(c,-length/2,-depth/2,length,depth,2,'#6392ad');
      panel(c,-length/2,-depth/2,length,depth-3,2,'#d7eff8');
      panel(c,-length/2+3,-depth/2+1,length-6,2,1,'#ffffff');
      for (let j=-length/2+12;j<length/2-5;j+=45) panel(c,j,-3,14,4,1,'#1eaac1');
      for (const end of [-1,1]) panel(c,end*(length/2-6)-3,-depth/2,6,depth-2,1,'#ffa548');
      c.restore();
    }
    return canvas;
  }

  function token(c,label,done,next) {
    const color=done?'#5dffbc':next?'#ffcd57':'#9ce5ff';
    c.save();
    c.shadowColor=color; c.shadowBlur=next?14:4;
    disc(c,0,0,goalRadius,color);
    c.shadowBlur=0;
    disc(c,0,0,goalRadius-3,'#102337');
    disc(c,0,0,goalRadius-7,next?color:'#26455b');
    c.fillStyle=next?'#132336':color;
    c.font='900 27px system-ui'; c.textAlign='center'; c.textBaseline='middle';
    c.fillText(done?'✓':label,0,0);
    c.restore();
  }
  function top(c,board,mission,progress) {
    plan ??= surface(true);
    c.drawImage(plan,0,0,width,height);
    const [sx,sy]=window.robotModel.startFor(board,mission);
    c.save();
    c.translate(sx,sy);
    c.strokeStyle='#5affe6'; c.lineWidth=3;
    c.setLineDash([12,5]); c.beginPath(); c.arc(0,0,25,0,tau); c.stroke();
    c.restore();
    targets(mission).forEach(([x,y,label],i)=>{
      c.save(); c.translate(x,y); token(c,label,i<progress,i===progress); c.restore();
    });
  }

  function createRenderer() {
    const T=window.THREE;
    const gl=new T.WebGLRenderer({antialias:true,alpha:true});
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(56,1,1,1800);
    scene.fog=new T.FogExp2(0x415b82,.0019);
    scene.add(new T.HemisphereLight(0xdbf8ff,0x697ab9,1.8));
    const key=new T.DirectionalLight(0xffeed9,2.1);
    key.position.set(-180,360,180);scene.add(key);
    const materials=new Map();
    function solid(parent,geometry,x,y,z,color) {
      if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,flatShading:true}));
      const part=new T.Mesh(geometry,materials.get(color));
      part.position.set(x,y,z);parent.add(part);return part;
    }
    const box=(p,x,y,z,w,h,d,col)=>solid(p,new T.BoxGeometry(w,h,d),x,y,z,col);
    const cylinder=(p,x,y,z,r,h,col)=>solid(p,new T.CylinderGeometry(r,r,h,24),x,y,z,col);
    const updateRobot=window.createEdison3D(T,scene,box,cylinder);
    floor ??= surface(false);
    const texture=new T.CanvasTexture(floor);
    texture.colorSpace=T.SRGBColorSpace;
    const ground=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}));
    ground.rotation.x=-Math.PI/2;
    ground.position.set(width/2,0,height/2);scene.add(ground);
    box(scene,320,-4,220,2200,7,2200,0x192942);

    // Batch the repeated architecture and cut away walls between the camera and the robot.
    gl.localClippingEnabled=true;
    const cut=new T.Plane();
    const batches=new Map();
    function part(color,x,y,z,w,h,d) {
      if (!batches.has(color)) batches.set(color,[]);
      batches.get(color).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
    }
    for(const {x,y,width:w,height:d} of map.walls) {
      part(0x19354d,x,3,y,w,6,d);
      part(0x87a9c5,x,18,y,w,24,d);
      part(0x224769,x,26,y,w+.4,6,d+.4);
      part(0x4fe6ff,x,26,y,w+.6,2,d+.6);
      part(0xe9f7ff,x,32,y,w+1,4,d+1);
      const horizontal=w>d;
      for(let offset=-Math.max(w,d)/2+7;offset<Math.max(w,d)/2;offset+=45) {
        const px=x+(horizontal?offset:0), pz=y+(horizontal?0:offset);
        part(0x385578,px,16,pz,horizontal?5:w+1,31,horizontal?d+1:5);
        part(0xffaf3c,px,31,pz,horizontal?6:w+2,7,horizontal?d+2:6);
      }
    }
    const cube=new T.BoxGeometry();
    function assemble(clipped) {
      for (const [color,matrices] of batches) {
        const material = [0x4fe6ff,0xffaf3c].includes(color)
          ? new T.MeshBasicMaterial({color}) : new T.MeshStandardMaterial({color});
        if(clipped) material.clippingPlanes=[cut];
        const group=new T.InstancedMesh(cube,material,matrices.length);
        matrices.forEach((value,i)=>group.setMatrixAt(i,value));
        scene.add(group);
      }
      batches.clear();
    }
    assemble(true);
    for(let i=0;i<56;i++){
      const a=i*tau/56, x=320+740*Math.cos(a), z=220+680*Math.sin(a);
      const h=65+Math.floor(85*(1+Math.sin(7*i)));
      part(0x243b61,x,h/2,z,55,h,55);
      for(let j=25;j<h;j+=32) part(0x4fe6ff,x,j,z,56,3,56);
    }
    assemble(false);
    const markers=new T.Group();scene.add(markers);
    let lastMission, lastProgress;
    function signs(mission,progress) {
      if(lastMission===mission && lastProgress===progress)return;
      lastMission=mission;lastProgress=progress;
      markers.children.forEach(o=>{
        o.material.map?.dispose();o.material.dispose();
        if(o.isMesh)o.geometry.dispose();
      });
      markers.clear();
      targets(mission).forEach(([x,y,label],i)=>{
        const icon=document.createElement('canvas');icon.width=icon.height=128;
        const c=icon.getContext('2d');c.translate(64,64);c.scale(2,2);
        token(c,label,i<progress,i===progress);
        const image=new T.CanvasTexture(icon);image.colorSpace=T.SRGBColorSpace;
        const sign=new T.Sprite(new T.SpriteMaterial({map:image,depthWrite:false}));
        sign.scale.setScalar(37);sign.position.set(x,28,y);markers.add(sign);
        const ring=new T.Mesh(new T.RingGeometry(goalRadius-4,goalRadius,40),
          new T.MeshBasicMaterial({color:i<progress?0x5dffbc:i===progress?0xffcd57:0x9ce5ff}));
        ring.rotation.x=-Math.PI/2;ring.position.set(x,.5,y);markers.add(ring);
      });
    }
    const buffer=new T.BufferGeometry();
    const linePoints=new T.BufferAttribute(new Float32Array(3*1600),3);
    buffer.setAttribute('position',linePoints);
    const line=new T.Line(buffer,new T.LineBasicMaterial({color:0x55f4cd}));
    line.frustumCulled=false;scene.add(line);
    return (ctx,w,h,pose,mission,trail,progress)=>{
      signs(mission,progress);
      updateRobot(pose);
      const dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
      cut.normal.set(dx,0,dy);cut.constant=21-pose.x*dx-pose.y*dy;
      camera.position.set(pose.x-78*dx,65,pose.y-78*dy);
      camera.lookAt(pose.x+57*dx,6,pose.y+57*dy);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.5,1200/w,800/h);
      const rw=Math.round(w*scale),rh=Math.round(h*scale);
      if(gl.domElement.width!==rw || gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      const n=Math.min(linePoints.count,trail.length);
      for(let i=0;i<n;i++){
        const point=trail[trail.length-n+i];linePoints.setXYZ(i,point.x,1,point.y);
      }
      linePoints.needsUpdate=true;buffer.setDrawRange(0,n);
      const sky=ctx.createLinearGradient(0,0,0,h*.36);
      sky.addColorStop(0,'#122348');sky.addColorStop(.65,'#8879b0');sky.addColorStop(1,'#fcc89e');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      const points=targets(mission);
      if(points.length){
        const [x,y,label]=points[Math.min(progress,points.length-1)];
        const reached=Math.hypot(x-pose.x,y-pose.y)<=goalRadius;
        ctx.save();ctx.translate(w/2,21);
        panel(ctx,-36,-15,72,30,15,'#0a182eeb');
        ctx.fillStyle='#ffdc78';ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(label,-13,0);ctx.translate(14,0);
        if(reached)ctx.fillText('✓',0,0);
        else {
          ctx.rotate(Math.atan2(y-pose.y,x-pose.x)-pose.angle);
          ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-8,-8);ctx.lineTo(-4,0);ctx.lineTo(-8,8);ctx.fill();
        }
        ctx.restore();
      }
    };
  }
  function chase(...args) {
    if (unavailable) return false;
    try {
      render ??= createRenderer();
      render(...args);
      return true;
    } catch (error) {
      console.warn(error);unavailable=true;return false;
    }
  }
  window.mazeView={top,chase};
})();
