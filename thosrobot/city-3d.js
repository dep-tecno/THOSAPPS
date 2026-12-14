(() => {
  const view=window.cityView,{board}=view;
  function build(){
    const T=window.THREE,gl=new T.WebGLRenderer({antialias:true}),scene=new T.Scene();
    const camera=new T.PerspectiveCamera(60,1,1,1850),cut=new T.Plane();
    gl.localClippingEnabled=true;
    scene.background=new T.Color(0x101530);scene.fog=new T.Fog(0x252044,200,970);
    scene.add(new T.HemisphereLight(0xb6cbff,0xa686b3,1.4));
    const key=new T.DirectionalLight(0xb9c7ff,1.6);key.position.set(-260,440,160);scene.add(key);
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
        const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({clippingPlanes:[cut]}),list.length);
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
    box(fixed,320,-7,220,2200,12,2200,0x151e34);
    const stars=[];
    for(let i=0;i<480;i++){
      const a=i*2.39;stars.push(320+740*Math.cos(a),100+((i*149)%576),220+740*Math.sin(a));
    }
    const sky=new T.BufferGeometry();sky.setAttribute('position',new T.Float32BufferAttribute(stars,3));
    scene.add(new T.Points(sky,new T.PointsMaterial({color:0xb8deff,size:1.6,sizeAttenuation:false,fog:false})));
    const moon=new T.Mesh(new T.SphereGeometry(30,24,16),new T.MeshBasicMaterial({color:0xfff1cc,fog:false}));
    moon.position.set(975,224,310);scene.add(moon);
    const lit=[0xffd26e,0x80eaff,0x9caaff,0xff8576];
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18,x=320+510*Math.sin(a),z=220+510*Math.cos(a),h=72+(i*73)%235;
      box(fixed,x,h/2,z,68,h,68,[0x0d1832,0x1e2f57,0x183154][i%3]);
      for(let j=22;j<h-10;j+=20)box(fixed,x,j,z,69,4,69,(i+j)%3?0x36557b:lit[i%4]);
      box(fixed,x,h,z,71,4,71,lit[i%4]);
    }
    function sign(b,h){
      const label=view.canvas(512,104),p=label.getContext('2d');
      p.fillStyle='#0a1c36';p.fillRect(0,0,512,104);p.fillStyle=view.colors[b.feature];
      p.fillRect(0,0,512,7);p.font='900 67px system-ui';p.textAlign='center';p.fillText(view.names[b.feature],256,78);
      const tex=new T.CanvasTexture(label);tex.colorSpace=T.SRGBColorSpace;
      const mat=new T.MeshBasicMaterial({map:tex,clippingPlanes:[cut]});
      for(const side of [-1,1]){
        const face=new T.Mesh(new T.PlaneGeometry(127,26),mat);
        face.position.set(b.x,h,b.y+side*42);face.rotation.y=side===1?0:Math.PI;scene.add(face);
        const end=new T.Mesh(new T.PlaneGeometry(76,16),mat);
        end.position.set(b.x+side*76,h,b.y);end.rotation.y=side*Math.PI/2;scene.add(end);
      }
    }
    const crown=new T.DodecahedronGeometry(1);
    for(const b of view.blocks){
      const {x,y:z,feature:f}=b;
      for(const s of [-1,1])for(const q of [-1,1]){
        cyl(fixed,x+s*71,24,z+37*q,1.6,48,0x243650);
        cyl(fixed,x+s*71,50,z+37*q,4,9,0xffdd8a);
      }
      if(f==='park'){
        box(fixed,x,4,z,150,8,83,0x135353);
        for(let i=0;i<8;i++){
          const tx=x-56+i*16,tz=z+(i%2?18:-18);
          cyl(fixed,tx,20,tz,4,32,0x5b3931);
          solid(fixed,crown,tx,42+i%3*8,tz,18,26,18,i%2?0x0d846a:0x179178);
        }
        sign(b,17);continue;
      }
      const floors=f==='hospital'?5:f==='school'?2:3,h=45+floors*26;
      box(fixed,x,h/2,z,150,h,80,f==='hospital'?0x375380:0x273c68);
      for(let j=0;j<floors;j++){
        const y=59+j*26;
        for(const s of [-1,1]){
          for(let k=-3;k<=3;k++)box(fixed,x+k*20,y,z+s*40,13,15,2,(k+j)%3?lit[(j+2)%3]:0x142444);
          for(let k=-1;k<=1;k++)box(fixed,x+s*75,y,z+k*20,2,15,14,(k+j)%2?lit[j%3]:0x0d1836);
        }
      }
      box(fixed,x,h,z,152,5,84,Number.parseInt(view.colors[f].slice(1),16));
      box(fixed,x,13,z,36,26,83,0x41b6de);sign(b,34);
      if(f==='hospital'){
        box(fixed,x,h+22,z,38,12,9,0xff3d6c);box(fixed,x,h+22,z,12,38,9,0xff3d6c);
      }
    }
    cyl(fixed,80,5,220,26,10,0x267d98);cyl(fixed,80,11,220,20,3,0x5cffff);
    cyl(fixed,80,21,220,4,20,0xa4eafa);
    const redLight=new T.MeshBasicMaterial({clippingPlanes:[cut]}),greenLight=redLight.clone();
    for(const z of [340,420]){
      cyl(fixed,261,23,z,2,46,navy);box(fixed,261,49,z,11,29,14,navy);
      for(const [y,mat] of [[55,redLight],[43,greenLight]]){
        const lamp=cyl(scene,261,y,z,5,13,red);lamp.rotation.z=Math.PI/2;lamp.material=mat;
      }
    }
    batch(fixed);
    function car(x,length,col){
      const body=group(scene,x,0,0);
      box(body,9,11,0,1,6,length-6,col);
      box(body,0,10,0,18,12,length,col);
      box(body,0,20,0,17,11,length*.63,0x2d4d69);
      box(body,0,26,0,18,3,length*.64,col);
      for(const s of [-1,1]){
        for(const q of [-1,1])cyl(body,s*9,6,q*length*.34,5,4,0x101429).rotation.z=Math.PI/2;
        box(body,s*6,12,-length/2,4,4,2,0xfff9bf);
        box(body,s*6,12,length/2,4,4,2,0xff315c);
      }
      batch(body);return body;
    }
    const van=car(0,70,0xed4656),cars=[];
    for(const s of [-1,1])for(const j of [0,1])cars.push({s,j,body:car(320+s*304,33,j?0xff627c:0x2f8fea)});
    const walker=group(scene,230,0,0),legs=[];
    for(const s of [-1,1]){
      const leg=group(walker,3*s,13,0);box(leg,0,-6,0,4,12,4,navy);legs.push(leg);
      box(walker,7*s,18,0,3,12,4,yellow);
    }
    box(walker,0,19,0,11,14,8,yellow);cyl(walker,0,31,0,5,10,0xf5ae7f);cyl(walker,0,36,0,5.5,4,0x51382f);
    batch(walker);
    const points=new T.BufferAttribute(new Float32Array(6000*3),3),geo=new T.BufferGeometry();
    geo.setAttribute('position',points);
    const trace=new T.Line(geo,new T.LineBasicMaterial({color:0x55ffd5}));trace.frustumCulled=false;scene.add(trace);
    let last;
    return (ctx,w,h,pose,m,trail,progress)=>{
      const blocked=!!pose.gates?.length,wait=blocked&&m?.id==='slapshot-light',t=view.time();
      if(!last||last.m!==m||last.progress!==progress||last.blocked!==blocked){
        c.drawImage(view.floor(),0,0,640,440);view.marks(c,m,progress,pose);
        tex.needsUpdate=true;last={m,progress,blocked};
      }
      van.visible=blocked&&!wait;
      if(van.visible)van.position.set(pose.gates[0].x,0,pose.gates[0].y);
      redLight.color.setHex(wait?0xff3049:0x502632);greenLight.color.setHex(wait?0x124b41:0x00ff99);
      walker.position.z=wait?380+28*Math.sin(t*1.4):422;
      for(const [i,leg] of legs.entries())leg.rotation.x=wait?Math.sin(t*7+i*Math.PI)*.52:0;
      cars.forEach(({body,s,j})=>{
        const z=((t*43+150+s*58)%500+250*j)%500-30;
        body.position.z=z;body.rotation.y=s===1?Math.PI:0;
      });
      const dx=Math.cos(pose.angle),dz=Math.sin(pose.angle);
      cut.normal.set(dx,0,dz);cut.constant=21-pose.x*dx-pose.y*dz;
      updateRobot(pose);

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
