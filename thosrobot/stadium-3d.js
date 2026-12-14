(() => {
  const view=window.stadiumView,{board}=view;
  function build(){
    const T=window.THREE,gl=new T.WebGLRenderer({antialias:true}),scene=new T.Scene();
    const camera=new T.PerspectiveCamera(60,1,1,1850),cut=new T.Plane();
    gl.localClippingEnabled=true;
    scene.background=new T.Color(0x10213e);scene.fog=new T.Fog(0x19345b,570,1490);
    scene.add(new T.HemisphereLight(0xfffaff,0xe0ba92,1.8));
    const key=new T.DirectionalLight(0xfff9ef,2.1);key.position.set(-260,440,160);scene.add(key);
    const navy=0x293548,red=0xe54820,yellow=0xffb400,cream=0xfff8d7,glass=0x2889af,gray=0x7d8c99;
    const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,16),mats=new Map();
    function solid(p,geo,x,y,z,w,h,d,col,clip=true){
      const id=col+(clip?16777216:0);
      if(!mats.has(id))mats.set(id,new T.MeshStandardMaterial({color:col,clippingPlanes:clip?[cut]:null}));
      const mesh=new T.Mesh(geo,mats.get(id));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);p.add(mesh);return mesh;
    }
    const box=(p,x,y,z,w,h,d,col,clip=true)=>solid(p,cube,x,y,z,w,h,d,col,clip);
    const cyl=(p,x,y,z,r,h,col,clip=true)=>solid(p,tube,x,y,z,r*2,h,r*2,col,clip);
    const updateRobot=window.createEdison3D(T,scene,(...a)=>box(...a,false),(...a)=>cyl(...a,false));
    function group(p,x,y,z){
      const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
    }
    // Merge repeated rigid parts under each stationary or articulated parent.
    function batch(p){
      const pieces=p.children.filter(n=>n.geometry===cube||n.geometry===tube);
      for(const geo of [cube,tube]){
        const list=pieces.filter(n=>n.geometry===geo);
        if(!list.length)continue;
        const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({clippingPlanes:[cut]}),list.length);
        list.forEach((item,i)=>{item.updateMatrix();mesh.setMatrixAt(i,item.matrix);mesh.setColorAt(i,item.material.color);p.remove(item);});
        p.add(mesh);
      }
    }
    const fixed=group(scene,0,0,0);
    const el=view.canvas(960,660),c=el.getContext('2d');c.scale(1.5,1.5);
    const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=Math.min(4,gl.capabilities?.getMaxAnisotropy()??1);
    const ground=new T.Mesh(new T.PlaneGeometry(640,440),new T.MeshBasicMaterial({map:tex}));
    ground.position.set(320,0,220);ground.rotation.x=-Math.PI/2;scene.add(ground);
    box(fixed,320,-7,220,2000,12,2000,0x106247);
    const pitch=board.pitch;
    const palette=[0xff503e,0x0d73bf,0xffcf34,0xfef5de,0x00b895];
    const label=view.canvas(768,96),pen=label.getContext('2d');
    pen.fillStyle='#13233c';pen.fillRect(0,0,768,96);
    pen.fillStyle='#4cf8cf';pen.fillRect(0,0,768,6);
    pen.fillStyle='#fff';pen.font='italic 900 60px system-ui';pen.textAlign='center';pen.fillText('THOSBOT STADIUM',384,70);
    const bannerTex=new T.CanvasTexture(label);bannerTex.colorSpace=T.SRGBColorSpace;
    const bannerMaterial=new T.MeshBasicMaterial({map:bannerTex,clippingPlanes:[cut]});
    for(let i=0;i<4;i++){
      const side=group(scene,320,0,220);side.rotation.y=i*Math.PI/2;
      const count=i%2?7:10,edge=i%2?354:243;
      for(let j=0;j<count;j++){
        const x=(j-(count-1)/2)*74;
        box(side,x,13,-edge,74,26,8,j%2?navy:0x10669c);
        if(j%2===1){
          const ad=new T.Mesh(new T.PlaneGeometry(144,18),bannerMaterial);
          ad.position.set(x-37,14,-edge+5);side.add(ad);
        }
        for(let row=0;row<6;row++){
          const y=13*row+26,z=-edge-16-row*14;
          box(side,x,y/2,z,74,y,15,0x354c6c);
          for(let k=0;k<6;k++){
            const px=x-30+k*12;
            box(side,px,y+6,z,10,12,9,palette[(row*7+j+k*3)%5]);
            cyl(side,px,y+16,z,4.2,9,[0xf4bc8e,0x995630,0xf7cc92][(k+j+row)%3]);
            cyl(side,px,y+21,z,4.8,2,navy);
          }
        }
        box(side,x-35,65,-edge-102,4,130,5,navy);
        box(side,x,133,-edge-70,75,7,88,0x293f69);
        box(side,x,133,-edge-25,75,5,4,cream);
      }
      for(const x of [-185,185]){
        cyl(side,x,105,-edge-45,3,210,gray);
        box(side,x,205,-edge-45,72,34,7,navy);
        for(let k=-2;k<=2;k++)for(let r=-1;r<=1;r++)
          box(side,x+k*13,205+r*10,-edge-40,11,8,4,0xffffff);
      }
      batch(side);
    }
    for(const s of [-1,1]){
      const x=s>0?pitch.right:pitch.left,col=s>0?yellow:0x2688fa;
      for(const z of [pitch.low,pitch.high]){
        cyl(fixed,x,34,z,4,68,col);
        box(fixed,x+14*s,68,z,30,3,3,col);
        for(let i=1;i<=4;i++)box(fixed,x+i*7*s,34,z,.8,68,.8,cream);
        for(let i=0;i<=8;i++)box(fixed,x+14*s,4+i*8,z,28,.8,.8,cream);
      }
      box(fixed,x,68,220,7,7,144,col);
      for(let i=-8;i<=8;i++){
        box(fixed,x+s*28,34,220+i*8,.8,68,.8,cream);
        box(fixed,x+s*14,68,220+i*8,28,.8,.8,cream);
      }
      for(let h=4;h<=68;h+=8)box(fixed,x+s*28,h,220,.8,.8,136,cream);
      for(const z of [32,408]){
        cyl(fixed,x,17,z,1.3,34,cream);box(fixed,x+s*7,30,z,14,9,1,red);
      }
    }
    batch(fixed);
    const players=[false,false,true].map(keeper=>{
      const g=group(scene,0,0,0),r=keeper?18:22,col=keeper?yellow:red;
      cyl(g,0,3,0,r,6,navy);cyl(g,0,7,0,r-2,3,col);
      cyl(g,0,25,0,r*.67,34,col);
      cyl(g,0,18,0,r*.69,6,navy);
      cyl(g,0,47,0,11,11,navy);
      box(g,-9,48,0,6,6,17,0x46edff);
      for(const s of [-1,1])box(g,0,33,s*(r-3),10,16,6,cream);
      batch(g);return g;
    });
    const radius=pitch.radius,ball=group(scene,0,0,0);
    solid(ball,new T.SphereGeometry(radius,24,16),0,0,0,1,1,1,cream,false);
    const patch=new T.CircleGeometry(radius*.33,5);
    const golden=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<12;i++){
      const y=1-(2*i+1)/12,r=Math.sqrt(1-y*y),v=new T.Vector3(r*Math.cos(i*golden),y,r*Math.sin(i*golden));
      const badge=solid(ball,patch,v.x*radius,v.y*radius,v.z*radius,1,1,1,navy,false);
      badge.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v);
    }
    const ballShadow=new T.Mesh(new T.CircleGeometry(11,24),new T.MeshBasicMaterial({color:0x06182e,transparent:true,opacity:.38}));
    ballShadow.rotation.x=-Math.PI/2;scene.add(ballShadow);
    const points=new T.BufferAttribute(new Float32Array(6000*3),3),geo=new T.BufferGeometry();
    geo.setAttribute('position',points);
    const trace=new T.Line(geo,new T.LineBasicMaterial({color:0x55ffd5}));trace.frustumCulled=false;scene.add(trace);
    let last;
    return (ctx,w,h,pose,m,trail,progress)=>{
      if(!last||last.m!==m||last.progress!==progress){
        view.paint(c,m,progress);tex.needsUpdate=true;last={m,progress};
      }
      const f=pose.match,b=f.ball;
      ball.position.set(b.x,b.radius,b.y);
      ball.rotation.z=-b.roll;
      ball.rotation.y=-Math.atan2(b.vy,b.vx);
      ballShadow.position.set(b.x+2,.5,b.y+2);
      for(const [i,d] of players.entries()){
        const pos=i===2?f.keeper:pose.gates?.[i];
        d.visible=!!pos;if(pos)d.position.set(pos.x,0,pos.y);
      }
      const dx=Math.cos(pose.angle),dz=Math.sin(pose.angle);
      cut.normal.set(dx,0,dz);cut.constant=21-pose.x*dx-pose.y*dz;
      updateRobot(pose);

      const n=Math.min(points.count,trail.length);
      for(let i=0;i<n;i++)points.setXYZ(i,trail[i].x,.7,trail[i].y);
      points.needsUpdate=true;geo.setDrawRange(0,n);
      camera.position.set(pose.x-95*dx,54,pose.y-95*dz);
      camera.lookAt(pose.x+75*dx,9,pose.y+75*dz);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.4,1120/w,740/h),rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);view.hud(ctx,w,h,pose,m);
    };
  }
  let renderer,unavailable=false;
  view.chase=(...args)=>{
    if(unavailable)return false;
    try{renderer??=build();renderer(...args);return true;}
    catch(error){console.warn(error);unavailable=true;return false;}
  };
})();
