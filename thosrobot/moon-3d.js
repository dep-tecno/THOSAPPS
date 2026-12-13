// Stars are directions on a celestial sphere, independent of the robot's position.
(() => {
  const view=window.moonView,tau=2*Math.PI;
  const fov=60,tilt=Math.atan2(32,193),sin=Math.sin(tilt),cos=Math.cos(tilt);
  const rnd=view.random(23191);
  let sky,earth,lastAngle;
  const stars=Array.from({length:3900},(_,i)=>{
    const az=tau*rnd(),band=i>=1800;
    const elevation=band?.16+.18*Math.sin(az*2+.6)+.11*(rnd()+rnd()+rnd()-1.5):rnd()*.67-.1;
    return {az,slope:Math.tan(elevation),size:band?.3+.5*rnd():.4+1.6*rnd()**6,
      color:['#fff','#bcd9ff','#ffe4bd','#8fbcff'][i%4],alpha:band?.18+.4*rnd():.42+.58*rnd()};
  });
  function circle(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function planet(){
    const img=view.canvas(512,512),c=img.getContext('2d'),noise=view.random(6453);
    c.translate(256,256);
    const halo=c.createRadialGradient(0,0,180,0,0,256);
    halo.addColorStop(0,'#83deff');halo.addColorStop(.16,'#3f94ff66');halo.addColorStop(1,'#297bff00');
    circle(c,0,0,256,halo);
    c.save();c.beginPath();c.arc(0,0,188,0,tau);c.clip();
    const water=c.createRadialGradient(-78,-83,15,-32,-53,215);
    water.addColorStop(0,'#55ccff');water.addColorStop(.55,'#1d7de2');water.addColorStop(1,'#123283');
    circle(c,0,0,189,water);
    // Orthographic Atlantic view, with a bright limb and a shaded night side.
    function land(points,col){
      c.beginPath();
      points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#89e2db';c.lineWidth=3;c.stroke();
    }
    land([[6,-49],[29,-76],[56,-80],[93,-63],[131,-53],[137,-16],[158,-8],[134,17],[128,43],
      [108,83],[80,116],[63,85],[61,49],[42,31],[40,9],[10,10],[-5,-12]],'#86c2a3');
    land([[25,-72],[28,-91],[46,-96],[32,-111],[68,-124],[72,-151],[125,-169],[200,-125],[193,-46],
      [150,-14],[134,-64],[95,-70],[75,-84],[64,-72],[58,-91],[36,-70]],'#81b6a4');
    land([[-176,-24],[-141,-17],[-119,-1],[-104,1],[-86,19],[-52,27],[-64,61],[-88,77],
      [-104,116],[-96,150],[-125,115],[-137,61],[-168,31]],'#70b791');
    land([[-200,-130],[-107,-158],[-74,-119],[-98,-84],[-125,-70],[-148,-38],[-141,-19],[-178,-42]],'#9cccb2');
    land([[-112,-171],[-30,-181],[-18,-148],[-58,-114],[-72,-140]],'#dcf5ff');
    for(let i=0;i<42;i++){
      const x=noise()*390-195,y=noise()*360-180,a=noise()*2.2-1.1;
      c.save();c.translate(x,y);c.rotate(a);
      for(let j=0;j<52;j++){
        const u=(noise()-.5)*122,v=10*Math.sin(u/27)+noise()*16;
        c.fillStyle='rgba(245,253,255,'+(.09+.33*noise())+')';c.beginPath();
        c.ellipse(u,v,4+noise()*13,1+noise()*4,.23,0,tau);c.fill();
      }
      c.restore();
    }
    const night=c.createRadialGradient(-116,-91,100,-116,-91,323);
    night.addColorStop(0,'#01143800');night.addColorStop(.44,'#031d5520');
    night.addColorStop(.73,'#030d2bc9');night.addColorStop(1,'#02071bfa');
    circle(c,0,0,189,night);
    const air=c.createRadialGradient(0,0,155,0,0,188);
    air.addColorStop(0,'#65dfff00');air.addColorStop(.8,'#75dfff44');air.addColorStop(1,'#cbfaffed');
    circle(c,0,0,189,air);c.restore();
    return img;
  }
  function skyImage(w,h,angle){
    w=Math.round(w);h=Math.round(h);
    if(sky && sky.width===w && sky.height===h && angle===lastAngle)return sky;
    if(!sky||sky.width!==w||sky.height!==h)sky=view.canvas(w,h);
    lastAngle=angle;
    const c=sky.getContext('2d'),f=h/(2*Math.tan(fov*Math.PI/360));
    const bg=c.createLinearGradient(0,0,0,h*.46);
    bg.addColorStop(0,'#01030b');bg.addColorStop(.65,'#070d22');bg.addColorStop(1,'#233053');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    function project(az,slope){
      const a=az-angle,forward=Math.cos(a),depth=forward*cos-sin*slope;
      if(depth<.05)return null;
      const x=w/2+f*Math.sin(a)/depth,y=h/2-f*(slope*cos+forward*sin)/depth;
      if(x<-.35*h||x>w+.35*h||y<-.35*h||y>.66*h)return null;
      return [x,y,depth];
    }
    for(let i=0;i<150;i++){
      const az=i*tau/150,p=project(az,Math.tan(.16+.18*Math.sin(az*2+.6)));
      if(!p)continue;
      const [x,y]=p,r=h*(.12+.05*Math.sin(i*31));
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,i%3?'#5e69c317':'#9973ca14');g.addColorStop(1,'#45448a00');
      circle(c,x,y,r,g);
    }
    for(const star of stars){
      const p=project(star.az,star.slope);
      if(!p)continue;
      const [x,y]=p,r=star.size*Math.min(1.25,Math.max(.7,h/540));
      c.globalAlpha=star.alpha;circle(c,x,y,r,star.color);
      if(star.size>1.82){
        c.globalAlpha=.5;c.fillStyle=star.color;
        c.fillRect(x-3*r,y-.38,6*r,.76);c.fillRect(x-.38,y-4*r,.76,8*r);
      }
    }
    c.globalAlpha=1;
    const p=project(.36,Math.tan(.17));
    if(p){
      const [x,y,depth]=p,r=.122*f/depth;
      earth??=planet();c.drawImage(earth,x-r,y-r,2*r,2*r);
    }
    return sky;
  }
  view.skyImage=skyImage;
  const model=window.robotModel;
  function guide(c,w,m,pose,progress){
    const target=view.aim(m,progress,pose);
    if(!target)return;
    const [x,y,label]=target,dist=Math.hypot(x-pose.x,y-pose.y);
    c.save();c.translate(Math.min(78,w/2),24);c.beginPath();c.roundRect(-68,-18,136,36,18);
    c.fillStyle='#061027d9';c.fill();c.strokeStyle='#89b9df';c.lineWidth=1;c.stroke();
    c.save();c.translate(-49,0);c.scale(.59,.59);
    view.token(c,label,progress>=view.targets(m).length,true);c.restore();
    c.fillStyle=dist<=(m.tolerance??model.goalRadius)?'#84ffcd':'#ffce6a';
    c.font='bold 14px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.fillText(Math.round(dist/model.pixelsPerCm)+' cm',24,0);
    c.translate(-18,0);c.rotate(Math.atan2(y-pose.y,x-pose.x)-pose.angle-Math.PI/2);
    c.beginPath();
    if(dist<1)c.arc(0,0,4,0,tau);
    else{c.moveTo(10,0);c.lineTo(-8,-8);c.lineTo(-4,0);c.lineTo(-8,8);}
    c.fill();c.restore();
  }

  function build(){
    const T=window.THREE,gl=new T.WebGLRenderer({antialias:true,alpha:true});
    const camera=new T.PerspectiveCamera(fov,1,1,1800),scene=new T.Scene(),cut=new T.Plane();
    gl.localClippingEnabled=true;
    scene.add(new T.HemisphereLight(0xdbedff,0x697698,1.5));
    const key=new T.DirectionalLight(0xfff1de,2.4);key.position.set(-180,240,-150);scene.add(key);
    const mats=new Map();
    function solid(parent,geo,x,y,z,color,clipped=false){
      const id=color+(clipped?16777216:0);
      if(!mats.has(id))mats.set(id,new T.MeshStandardMaterial({color,flatShading:true,clippingPlanes:clipped?[cut]:null}));
      const mesh=new T.Mesh(geo,mats.get(id));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
    }
    const box=(p,x,y,z,w,h,d,col,clip)=>solid(p,new T.BoxGeometry(w,h,d),x,y,z,col,clip);
    const cyl=(p,x,y,z,r,h,col,clip)=>solid(p,new T.CylinderGeometry(r,r,h,18),x,y,z,col,clip);
    const updateRobot=window.createEdison3D(T,scene,box,cyl);
    const floorTexture=new T.CanvasTexture(view.surface());floorTexture.colorSpace=T.SRGBColorSpace;
    const floor=new T.Mesh(new T.PlaneGeometry(640,440),new T.MeshBasicMaterial({map:floorTexture}));
    floor.rotation.x=-Math.PI/2;floor.position.set(320,0,220);scene.add(floor);
    box(scene,320,-6,220,1900,10,1900,0x71758a);
    const rng=view.random(7410),dummy=new T.Object3D(),parts=[];
    function part(x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);
      dummy.updateMatrix();parts.push([dummy.matrix.clone(),col]);
    }
    function batch(geometry,material=new T.MeshStandardMaterial({flatShading:true,clippingPlanes:[cut]})){
      const mesh=new T.InstancedMesh(geometry,material,parts.length);
      parts.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(col));});
      scene.add(mesh);parts.length=0;
    }
    // Silhouettes around the landing site, kept below the Earth.
    for(let i=0;i<118;i++){
      const a=i*tau/118,r=730+rng()*110;
      part(320+r*Math.cos(a),-18,220+r*Math.sin(a),80+rng()*90,35+rng()*73,80,
        [0x454c66,0x63687b,0x878a99][i%3],.1,a,rng()*.52-.26);
    }
    batch(new T.OctahedronGeometry(1));
    for(const {x,y:z,radius:r,feature} of view.board.walls){
      if(feature==='crater'){
        for(let i=0;i<32;i++){
          const a=tau*i/32;
          part(x+.88*r*Math.cos(a),1,z+.88*r*Math.sin(a),r*.14,4+rng()*7,r*.16,
            i%2?0xa9abb9:0x8e94a4,0,-a,.2);
        }
      }else if(feature==='rocks'){
        for(let i=0;i<9;i++){
          const a=i*2.39;
          part(x+15*Math.cos(a),5,z+15*Math.sin(a),16,10+24*rng(),14,
            i%2?0x838799:0x53596e,.4,a,.4);
        }
      }
    }
    batch(new T.DodecahedronGeometry(1));
    const white=0xeaf0ff,navy=0x2d3f5b,gold=0xf8a831;
    const land=view.board.walls.find(o=>o.feature==='lander');
    const base=view.board.walls.find(o=>o.feature==='habitat');
    const lx=land.x,lz=land.y,bx=base.x,bz=base.y;
    cyl(scene,lx,25,lz,25,22,gold,true);cyl(scene,lx,39,lz,22,6,navy,true);
    solid(scene,new T.CylinderGeometry(11,21,24,8),lx,53,lz,white,true);
    cyl(scene,lx,65,lz,12,4,navy,true);
    for(const s of [-1,1])for(const k of [-1,1]){
      const foot=new T.Vector3(lx+26*s,2,lz+26*k),top=new T.Vector3(lx+12*s,29,lz+12*k);
      const mid=foot.clone().lerp(top,.5);
      const leg=cyl(scene,mid.x,mid.y,mid.z,2.1,foot.distanceTo(top),gold,true);
      leg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),top.sub(foot).normalize());
      cyl(scene,foot.x,2,foot.z,6,4,navy,true);
      part(lx+12*s,54,lz+12*k,10,9,2,0x217bad,0,s*k*Math.PI/4,.1);
    }
    cyl(scene,bx,15,bz,27,30,white,true);
    cyl(scene,bx,22,bz,27.5,9,navy,true);
    solid(scene,new T.SphereGeometry(26,18,8,0,tau,0,Math.PI/2),bx,30,bz,0x48a8d1,true);
    for(let i=0;i<10;i++){
      const a=tau*i/10;
      part(bx+27.5*Math.cos(a),22,bz+27.5*Math.sin(a),1.6,5,9,0x85e6ff,0,-a);
    }
    for(const side of [-1,1]){
      const x=bx+side*40;
      part(x,14,bz,3,28,4,white);
      part(x,29,bz,24,3,58,0x314d9e,0,0,-.27);
      for(let j=-3;j<=3;j++)part(x,30.7,bz+j*9,24,.75,.9,white,0,0,-.27);
      part(x,30.7,bz,1,1,58,white);
      part(bx,11,bz+side*33,23,22,24,white);
      part(bx,11,bz+side*45,14,19,1,navy);
    }
    cyl(scene,bx,52,bz,1.5,46,white,true);
    const dish=solid(scene,new T.CylinderGeometry(19,5,9,24),bx,77,bz,white,true);
    dish.rotation.z=.87;
    part(bx-6,82,bz,1.5,18,1.5,navy,0,0,.87);
    part(bx-12,87,bz,4,4,4,gold);
    for(const side of [-1,1]){
      for(let i=0;i<12;i++)part(100+i*40,1,220+side*32,7,2,2,0x95defe);
    }
    batch(new T.BoxGeometry());
    // Separate vehicle so the six wheels only turn during contact.
    const car=new T.Group();scene.add(car);
    box(car,0,11,0,35,11,23,white);
    box(car,2,18,0,21,4,21,gold);box(car,3,20,0,16,2,19,0x354c83);
    box(car,17,14,0,2,5,15,navy);box(car,-16,11,0,3,5,17,navy);
    const wheels=[];
    for(const s of [-1,1])for(const x of [-12,0,12]){
      const wheel=new T.Group();wheel.position.set(x,6,s*14);car.add(wheel);wheels.push(wheel);
      cyl(wheel,0,0,0,6,6,0x1c2537).rotation.x=Math.PI/2;
      cyl(wheel,0,0,s*3,3.8,1,0xb7bdca).rotation.x=Math.PI/2;
      box(wheel,0,0,s*3.65,5,1.4,.4,navy);
    }
    cyl(car,-10,24,0,1.6,14,navy);
    const beacon=new T.Mesh(new T.SphereGeometry(4,14,8),new T.MeshBasicMaterial());
    beacon.position.set(-10,32,0);car.add(beacon);
    const shadow=new T.Mesh(new T.CircleGeometry(22,24),new T.MeshBasicMaterial({transparent:true,opacity:.46,color:0x151934}));
    shadow.rotation.x=-Math.PI/2;shadow.position.set(4,.4,4);car.add(shadow);
    const gate=new T.Group();scene.add(gate);
    for(let j=-3;j<=3;j++)box(gate,0,17,j*8,6,6,8,j%2?gold:navy,true);
    for(const s of [-1,1])cyl(gate,0,13,s*27,4,26,gold,true);
    const signs=new T.Group();scene.add(signs);
    let lastMission,lastProgress;
    function stations(m,progress){
      if(m===lastMission && progress===lastProgress)return;
      lastMission=m;lastProgress=progress;
      for(const o of signs.children){
        o.material.map?.dispose();o.material.dispose();
        if(o.isMesh)o.geometry.dispose();
      }
      signs.clear();
      view.targets(m).forEach(([x,z,label],i)=>{
        const icon=view.canvas(128,128),c=icon.getContext('2d');c.translate(64,64);c.scale(2,2);
        view.token(c,label,i<progress,i===progress);
        const image=new T.CanvasTexture(icon);image.colorSpace=T.SRGBColorSpace;
        const sign=new T.Sprite(new T.SpriteMaterial({map:image,depthWrite:false,clippingPlanes:[cut]}));
        sign.scale.setScalar(i===progress?37:30);sign.position.set(x,label==='bay'?60:38,z);signs.add(sign);
        const r=label==='bay'?38:m.tolerance??model.goalRadius;
        const ring=new T.Mesh(new T.RingGeometry(Math.max(1,r-3),r,40),new T.MeshBasicMaterial({
          color:i<progress?0x4effbc:i===progress?0xffbe36:0x8ddfff
        }));
        ring.rotation.x=-Math.PI/2;ring.position.set(x,.5,z);signs.add(ring);
      });
    }
    const buffer=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(3*1600),3);
    buffer.setAttribute('position',points);
    const trailLine=new T.Line(buffer,new T.LineBasicMaterial({color:0x5ffadb}));
    trailLine.frustumCulled=false;scene.add(trailLine);
    return (ctx,w,h,pose,m,trail,progress)=>{
      const dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
      cut.normal.set(dx,0,dy);cut.constant=21-pose.x*dx-pose.y*dy;
      updateRobot(pose);stations(m,progress);
      car.position.set(pose.disc.x,0,pose.disc.y);car.rotation.y=-pose.disc.angle;
      car.visible=(pose.disc.x-pose.x)*dx+(pose.disc.y-pose.y)*dy>=-22;
      for(const wheel of wheels)wheel.rotation.z=-pose.disc.roll;
      beacon.material.color.set(view.beacon(pose));
      gate.visible=!!pose.gates?.length;
      if(gate.visible)gate.position.set(pose.gates[0].x,0,pose.gates[0].y);
      const n=Math.min(points.count,trail.length);
      for(let i=0;i<n;i++){
        const point=trail[trail.length-n+i];points.setXYZ(i,point.x,.85,point.y);
      }
      points.needsUpdate=true;buffer.setDrawRange(0,n);
      camera.position.set(pose.x-98*dx,51,pose.y-98*dy);
      camera.lookAt(pose.x+95*dx,19,pose.y+95*dy);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.5,1200/w,800/h),rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      ctx.drawImage(skyImage(rw,rh,pose.angle),0,0,w,h);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      guide(ctx,w,m,pose,progress);
    };
  }
  let renderer,unavailable=false;
  view.chase=(...args)=>{
    if(unavailable)return false;
    try{
      renderer??=build();renderer(...args);return true;
    }catch(error){
      console.warn(error);unavailable=true;return false;
    }
  };
})();
