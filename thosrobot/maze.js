(() => {
  const tau = 2 * Math.PI;
  const { width, height, goalRadius } = window.robotModel;
  const standard = window.robotModel.maps.find(item => item.id === 'maze');
  let map=standard, floor, plan, render, gl, unavailable = false;
  function useBoard(board) {
    if (board === map) return;
    render?.dispose();
    map=board;
    floor=plan=render=undefined;
  }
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
    metal.addColorStop(0,'#284669');
    metal.addColorStop(.52,'#172c4e');
    metal.addColorStop(1,'#201f47');
    const spacing=map.cellSize??90, half=spacing/2;
    for (let x=map.cellSize?40:50;x<width;x+=spacing) for (let y=map.cellSize?60:40;y<height;y+=spacing) {
      panel(c,x-half+1,y-half+1,spacing-2,spacing-2,7,metal);
      c.strokeStyle = '#91b9cf44';
      c.lineWidth = 1;
      c.strokeRect(x-half+7,y-half+7,spacing-14,spacing-14);
      const corner=half-12;
      for (const dx of [-corner,corner]) for (const dy of [-corner,corner]) {
        disc(c,x+dx,y+dy,2,'#0e1630');
        disc(c,x+dx,y+dy,1,'#85fff399');
      }
      c.strokeStyle='#7fa1d820';
      c.beginPath();c.arc(x,y,18,0,tau);c.stroke();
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
      const neon=h>w?'#b49aff':'#53f5ff';
      c.shadowColor=neon;c.shadowBlur=14;
      panel(c,-length/2,-depth/2,length,depth,2,neon);
      c.shadowBlur=0;
      panel(c,-length/2,-depth/2+2,length,depth-4,2,'#29436a');
      panel(c,-length/2+3,-depth/2+1,length-6,1.5,1,'#ffffff');
      for (let j=-length/2+12;j<length/2-5;j+=spacing/2) panel(c,j,-1,14,2,1,neon);
      for (const end of [-1,1]) panel(c,end*(length/2-6)-3,-depth/2,6,depth,1,'#9fb6da');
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
  function laser(c,gate,open,time) {
    c.save();c.translate(gate.x,gate.y);
    if(!open){
      c.shadowColor='#ff205a';c.shadowBlur=14;
      const pulse=2+Math.sin(time*7);
      panel(c,-pulse-2,-39,2*pulse+4,78,3,'#ff1759');
      panel(c,-1,-39,2,78,1,'#fffada');
    }
    for(const s of [-1,1]){
      c.shadowBlur=0;
      panel(c,-9,s*34-6,18,12,3,'#12162c');
      panel(c,-6,s*34-3,12,6,2,open?'#56ffb7':'#ff5169');
    }
    c.restore();
  }
  function guide(c,w,pose,mission,progress) {
    const points=targets(mission);
    if(!points.length || !pose)return;
    const [x,y,label]=points[Math.min(progress,points.length-1)];
    const delta=Math.hypot(x-pose.x,y-pose.y);
    const distance=Math.round(delta/window.robotModel.pixelsPerCm);
    const reached=delta<=(mission.tolerance??goalRadius)+1e-6;
    c.save();
    c.translate(w/2,22);
    panel(c,-63,-16,126,32,16,'#07152bf5');
    c.strokeStyle='#50879c';c.lineWidth=1;c.stroke();
    c.fillStyle=reached?'#5dffbc':'#ffdc78';c.font='bold 17px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.fillText(label,-44,0);
    c.font='bold 14px system-ui';c.fillText(distance+' cm',22,0);
    c.translate(-17,0);
    if(delta<1)c.fillText('✓',0,0);
    else{
      c.rotate(Math.atan2(y-pose.y,x-pose.x)-pose.angle-Math.PI/2);
      c.beginPath();c.moveTo(10,0);c.lineTo(-8,-8);c.lineTo(-4,0);c.lineTo(-8,8);c.fill();
    }
    c.restore();
  }
  function top(c,board,mission,progress,pose) {
    useBoard(board);
    plan ??= surface(true);
    c.drawImage(plan,0,0,width,height);
    const [sx,sy]=window.robotModel.startFor(board,mission);
    c.save();
    c.translate(sx,sy);
    c.strokeStyle='#5affe6'; c.lineWidth=3;
    c.setLineDash([12,5]); c.beginPath(); c.arc(0,0,25,0,tau); c.stroke();
    c.restore();
    for(const gate of mission?.gates??[])laser(c,gate,progress>=gate.unlock,pose?.seconds??0);
    targets(mission).forEach(([x,y,label],i)=>{
      c.save(); c.translate(x,y);
      if(i===progress){
        c.save();c.rotate((pose?.seconds??0)*1.5);
        c.strokeStyle='#ffdc78';c.lineWidth=2.5;
        for(let j=0;j<4;j++){c.beginPath();c.arc(0,0,31,j*tau/4,j*tau/4+.68);c.stroke();}
        c.restore();
      }
      token(c,label,i<progress,i===progress); c.restore();
    });
  }

  function createRenderer() {
    const T=window.THREE;
    gl??=new T.WebGLRenderer({antialias:true,alpha:true});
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
      part(0x435580,x,18,y,w,24,d);
      part(0x224769,x,26,y,w+.4,6,d+.4);
      const neon=w>d?0x4fe6ff:0xb28bff;
      part(neon,x,26,y,w+.6,2,d+.6);
      part(neon,x,6,y,w+.5,1.5,d+.5);
      part(0xc5d5ef,x,32,y,w+1,4,d+1);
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
        const material = [0x4fe6ff,0xffaf3c,0xb28bff].includes(color)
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
      for(let j=25;j<h;j+=32) part(i%3?0x4fe6ff:0xb28bff,x,j,z,56,3,56);
      if(i%4===0){
        part(0x192645,x,h+15,z,4,36,4);
        part(0xffaf3c,x,h+35,z,6,6,6);
      }
    }
    assemble(false);
    const markers=new T.Group();scene.add(markers);
    let lastMission, lastProgress;
    const beams=[];
    function glowingBox(x,y,z,w,h,d,color,opacity=1){
      const material=new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,clippingPlanes:[cut]});
      const node=new T.Mesh(new T.BoxGeometry(w,h,d),material);
      node.position.set(x,y,z);markers.add(node);
      return node;
    }
    function signs(mission,progress) {
      if(lastMission===mission && lastProgress===progress)return;
      lastMission=mission;lastProgress=progress;
      markers.children.forEach(o=>{
        o.material.map?.dispose();o.material.dispose();
        if(o.isMesh)o.geometry.dispose();
      });
      markers.clear();beams.length=0;
      for(const gate of mission?.gates??[]){
        const open=progress>=gate.unlock;
        for(const s of [-1,1]){
          const z=gate.y+s*34;
          glowingBox(gate.x,17,z,14,34,10,0x1c2445);
          for(const y of [5,17,29])glowingBox(gate.x,y,z,15,4,11,open?0x51ffba:0xff215c);
        }
        if(!open){
          beams.push(glowingBox(gate.x,16,gate.y,5,30,68,0xff1157,.22));
          for(const y of [5,17,29]){
            glowingBox(gate.x,y,gate.y,3,3,68,0xff1950);
            glowingBox(gate.x,y,gate.y,3.2,1.1,68,0xffeff2);
          }
        }
      }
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
    const draw=(ctx,w,h,pose,mission,trail,progress)=>{
      signs(mission,progress);
      for(const beam of beams)beam.material.opacity=.23+.12*Math.sin((pose.seconds||0)*7);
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
      guide(ctx,w,pose,mission,progress);
    };
    draw.dispose=()=>{
      const resources=new Set();
      scene.traverse(node=>{
        if(node.isInstancedMesh)resources.add(node);
        if(node.isMesh)resources.add(node.geometry);
        if(node.material)resources.add(node.material);
        if(node.material?.map)resources.add(node.material.map);
      });
      resources.add(buffer);
      resources.forEach(resource=>resource.dispose());
      gl.renderLists?.dispose();
    };
    return draw;
  }
  function chase(ctx,w,h,pose,mission,trail,progress,board=standard) {
    if (unavailable) return false;
    try {
      useBoard(board);
      render ??= createRenderer();
      render(ctx,w,h,pose,mission,trail,progress);
      return true;
    } catch (error) {
      console.warn(error);unavailable=true;return false;
    }
  }
  window.mazeView={top,chase};
})();
