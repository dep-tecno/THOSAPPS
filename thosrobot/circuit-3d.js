(() => {
  const view=window.circuitView,{board}=view;
  function build(){
    const T=window.THREE,gl=new T.WebGLRenderer({antialias:true}),scene=new T.Scene();
    const camera=new T.PerspectiveCamera(60,1,1,1850),cut=new T.Plane();
    gl.localClippingEnabled=true;
    scene.background=new T.Color(0x86cfff);scene.fog=new T.Fog(0xceeaff,440,1480);
    scene.add(new T.HemisphereLight(0xfffaff,0xe0ba92,1.8));
    const key=new T.DirectionalLight(0xffe6bc,2.1);key.position.set(-260,440,160);scene.add(key);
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
    box(fixed,320,-7,220,2000,12,2000,0x46934b);
    const {left,right,cy,r}=board.track;
    const palette=[0xff503e,0x0d73bf,0xffcf34,0xfef5de,0x00b895];
    // Tyre stacks outside the bends and stepped grandstands down both straights.
    for(const s of [-1,1]){
      for(let j=0;j<=32;j++){
        const a=Math.PI*j/32,d=r+62;
        const x=(s>0?right:left)+s*Math.sin(a)*d,z=cy+Math.cos(a)*d;
        for(let l=0;l<3;l++)cyl(fixed,x,4+l*8,z,10,8,(j>>2)%2?red:cream);
      }
      for(let j=0;j<6;j++){
        const x=127+j*77,z=cy+s*215;
        box(fixed,x,11,z,76,22,10,j%2?navy:red);
        for(let row=0;row<5;row++){
          const h=13*row+23,d=z+s*(row*14+12);
          box(fixed,x,h/2,d,76,h,15,gray);
          for(let k=0;k<6;k++){
            const px=x-31+k*12;
            box(fixed,px,h+6,d,9,13,9,palette[(row*7+j+k*3)%5]);
            cyl(fixed,px,h+16,d,4,8,[0xe9aa74,0x874934,0xffcca0][(row+k+j)%3]);
            cyl(fixed,px,h+20,d,4.5,2,navy);
          }
        }
        box(fixed,x-37,62,z+s*84,4,124,5,navy);
        box(fixed,x,124,z+s*55,77,5,76,j%2?0x13547d:navy);
        box(fixed,x,124,z+s*15,77,6,3,cream);
      }
      for(const x of [70,570]){
        const z=cy+s*237;
        cyl(fixed,x,90,z,3,180,gray);
        box(fixed,x,181,z,60,27,6,navy);
        for(let i=-2;i<=2;i++)for(let y of [175,187])box(fixed,x+i*11,y,z-s*4,9,9,3,cream);
      }
    }
    const sign=view.canvas(768,114),p=sign.getContext('2d');
    p.fillStyle='#132940';p.fillRect(0,0,768,114);p.fillStyle='#ff493f';p.fillRect(0,0,768,10);
    p.fillStyle='white';p.font='italic 900 68px system-ui';p.textAlign='center';p.fillText('THOSBOT RACING',384,88);
    const label=new T.CanvasTexture(sign);label.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map:label,clippingPlanes:[cut]});
    function billboard(x,y,z,angle,width){
      const mesh=new T.Mesh(new T.PlaneGeometry(width,width*.1484),mat);
      mesh.position.set(x,y,z);mesh.rotation.y=angle;scene.add(mesh);
    }
    box(fixed,320,31,175,180,62,56,cream);
    for(let i=-2;i<=2;i++){
      box(fixed,320+35*i,19,203,31,38,2,i===0?red:navy);
      box(fixed,320+35*i,49,175,32,14,57,glass);
    }
    box(fixed,320,74,175,186,26,60,navy);
    billboard(320,74,206,0,174);billboard(320,74,144,Math.PI,174);
    // Keep the pit entrance clear by placing the gantry away from the access lane.
    for(const z of [312,416])box(fixed,368,43,z,6,86,6,navy);
    box(fixed,368,82,364,8,18,112,navy);billboard(363,82,364,-Math.PI/2,112);
    const lights=[];
    for(const z of [351,364,377]){
      const lamp=cyl(scene,364,66,z,5,8,red);
      lamp.rotation.z=Math.PI/2;
      lamp.material=new T.MeshBasicMaterial({clippingPlanes:[cut]});lights.push(lamp);
    }
    batch(fixed);
    const barrier=group(scene,240,0,68),car=group(scene,444,0,373);
    for(let j=-2;j<=2;j++)box(barrier,0,16,j*10,20,20,10,j%2?cream:red);
    for(const s of [-1,1]){
      box(barrier,0,6,s*17,20,12,6,navy);
      for(const u of [-12,12])cyl(car,s*8,6,u,6,5,navy).rotation.z=Math.PI/2;
    }
    box(car,0,8,0,14,10,40,red);box(car,0,15,0,12,7,18,glass);
    box(car,0,16,19,20,4,5,yellow);batch(car);batch(barrier);
    const points=new T.BufferAttribute(new Float32Array(6000*3),3),geo=new T.BufferGeometry();
    geo.setAttribute('position',points);
    const trace=new T.Line(geo,new T.LineBasicMaterial({color:0x55ffd5}));trace.frustumCulled=false;scene.add(trace);
    let last;
    return (ctx,w,h,pose,m,trail)=>{
      if(!last||last.m!==m){
        view.paint(c,m);tex.needsUpdate=true;last={m};
        barrier.visible=m?.id==='spin-follow';car.visible=m?.id==='spin-rescue';
      }
      const dx=Math.cos(pose.angle),dz=Math.sin(pose.angle);
      cut.normal.set(dx,0,dz);cut.constant=21-pose.x*dx-pose.y*dz;
      updateRobot(pose);
      lights.forEach((v,i)=>v.material.color.setHex((pose.seconds??0)>=pose.race.green-1e-7?0x20ff85:(pose.seconds??0)>=i+1?0x351811:0xff2a11));
      const n=Math.min(points.count,trail.length);
      for(let i=0;i<n;i++)points.setXYZ(i,trail[i].x,.7,trail[i].y);
      points.needsUpdate=true;geo.setDrawRange(0,n);
      camera.position.set(pose.x-88*dx,54,pose.y-88*dz);camera.lookAt(pose.x+55*dx,10,pose.y+55*dz);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.4,1120/w,740/h),rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);view.hud(ctx,w,h,m,pose);
    };
  }
  let renderer,unavailable=false;
  view.chase=(...args)=>{
    if(unavailable)return false;
    try{renderer??=build();renderer(...args);return true;}
    catch(error){console.warn(error);unavailable=true;return false;}
  };
})();
