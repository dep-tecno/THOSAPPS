(() => {
  const view=window.siteView,{board,pivot,span,byType}=view;
  function build(){
    const T=window.THREE,gl=new T.WebGLRenderer({antialias:true}),scene=new T.Scene();
    const camera=new T.PerspectiveCamera(60,1,1,1850),cut=new T.Plane();
    gl.localClippingEnabled=true;
    scene.background=new T.Color(0x86cfff);scene.fog=new T.Fog(0xfde9c9,440,1480);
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
    box(fixed,320,-6,220,2200,10,2200,0xcc9c63);
    const clouds=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({color:0xfff9ec}),48);
    const dummy=new T.Object3D();
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24,h=65+(i*83)%173,x=320+815*Math.sin(a),z=220+815*Math.cos(a);
      box(fixed,x,h/2,z,88,h,82,[0x65819a,0x9ca5b2,0x7f909f][i%3]);
      for(let j=25;j<h;j+=27){
        box(fixed,x,j,z,90,8,84,0x46647d);
      }
      const b=Math.floor(i/4)*Math.PI/6;
      dummy.position.set(320+650*Math.sin(b)+i%4*36,220+Math.sin(b*5)*45+(i%2)*14,220+650*Math.cos(b)+i%4*22);
      dummy.scale.set(65,i%2?34:20,60);dummy.updateMatrix();clouds.setMatrixAt(i,dummy.matrix);
    }
    scene.add(clouds);
    for(const wall of board.walls.filter(w=>w.feature==='sand')){
      const {x,y:z,radius:r}=wall;
      solid(fixed,new T.ConeGeometry(1,1,10),x,r*.58,z,r,r*1.16,r,0xe39732);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        solid(fixed,new T.DodecahedronGeometry(1),x+Math.cos(a)*r*.58,r*.22,z+Math.sin(a)*r*.58,r*.39,r*.42,r*.39,i%2?0xf9b645:0xee9b36);
      }
    }
    for(const z of [88,352])for(const x of [396,464]){
      box(fixed,x,14,z,5,5,176,yellow);box(fixed,x,29,z,5,4,176,yellow);
      for(let i=-2;i<=2;i++)box(fixed,x,16,z+i*41,6,32,6,navy);
    }
    for(let i=0;i<4;i++)cyl(fixed,52+12*i,6,404,5,37,gray).rotation.x=Math.PI/2;
    const office=byType('office');
    box(fixed,office.x,29,office.y,100,58,44,0x317294);
    box(fixed,office.x,60,office.y,106,5,48,cream);
    box(fixed,338,23,387,19,46,2,navy);
    for(const x of [278,304])box(fixed,x,34,387,21,19,2,0x9addfa);
    const truck=byType('truck'),digger=byType('digger');
    for(const s of [-1,1]){
      for(const x of [-34,11,34]){
        cyl(fixed,truck.x+x,10,truck.y+s*22,10,9,navy).rotation.x=Math.PI/2;
        cyl(fixed,truck.x+x,10,truck.y+s*27,5,2,gray).rotation.x=Math.PI/2;
      }
      box(fixed,digger.x,9,digger.y+s*24,76,18,14,navy);
      for(let i=0;i<10;i++)box(fixed,digger.x-34+i*7.5,10,digger.y+s*31,3,14,2,gray);
    }
    box(fixed,310,17,50,96,10,38,navy);
    box(fixed,277,31,50,29,36,43,yellow);box(fixed,276,39,50,30,14,44,glass);
    box(fixed,326,33,50,63,26,50,0xe27612);
    for(let i=-2;i<=2;i++){
      box(fixed,326+i*12,32,50,3,26,53,yellow);
      solid(fixed,new T.DodecahedronGeometry(1),326+i*11,45,50,10,11,22,0xe4ac51);
    }
    box(fixed,550,27,348,74,21,55,yellow);
    box(fixed,528,45,348,26,27,37,glass);box(fixed,528,60,348,29,4,40,yellow);
    const arm=group(scene,557,38,348);arm.rotation.y=.72;
    box(arm,17,0,0,42,10,12,yellow);
    const boom=group(arm,36,0,0);box(boom,15,0,0,40,9,10,yellow);
    box(boom,34,-5,0,12,17,31,navy);box(boom,39,-13,0,15,3,31,gray);
    const home=byType('building'),frame=group(scene,home.x,0,home.y),school=group(scene,home.x,0,home.y);
    for(let i=0;i<4;i++){
      box(frame,0,4+i*31,0,124,5,128,gray);
      for(const x of [-56,0,56])for(const z of [-58,0,58])box(frame,x,20+i*31,z,6,31,6,navy);
      for(const s of [-1,1]){
        box(frame,0,18+i*31,s*62,122,3,3,yellow);
        for(const x of [-28,28])box(frame,x,18+i*31,s*62,62,3,3,red).rotation.z=s*.48;
      }
      box(school,0,16+i*31,0,122,30,126,cream);
      box(school,0,31+i*31,0,124,5,128,0x247990);
      for(const s of [-1,1])for(let n=-2;n<=2;n++){
        box(school,n*23,17+i*31,63*s,18,19,2,glass);
        box(school,61*s,17+i*31,n*23,2,19,18,glass);
      }
    }
    box(school,0,21,64,30,42,3,navy);cyl(school,-42,158,24,2,75,navy);
    const flag=view.canvas(512,184),fc=flag.getContext('2d');
    fc.fillStyle='#073b64';fc.fillRect(0,0,512,184);fc.fillStyle='#20ddae';fc.fillRect(0,0,512,13);
    fc.font='bold 42px system-ui';fc.textAlign='center';fc.fillText('INSTITUT',256,73);
    fc.fillStyle='white';fc.font='900 55px system-ui';fc.fillText('THOS I CODINA',256,145);
    const fabric=new T.CanvasTexture(flag);fabric.colorSpace=T.SRGBColorSpace;
    const banner=new T.Mesh(new T.PlaneGeometry(112,40),new T.MeshBasicMaterial({map:fabric,side:T.DoubleSide}));
    banner.position.set(14,174,24);school.add(banner);
    batch(frame);batch(school);
    const tower=group(scene,pivot.x,0,pivot.y);
    cyl(tower,0,6,0,28,12,navy);
    for(const x of [-10,10])for(const z of [-10,10])box(tower,x,100,z,4,200,4,yellow);
    for(let i=0;i<9;i++)for(const s of [-1,1]){
      box(tower,0,11+i*22,10*s,30,3,3,yellow).rotation.z=i%2?.83:-.83;
      box(tower,10*s,11+i*22,0,3,3,30,yellow).rotation.x=i%2?.83:-.83;
    }
    batch(tower);
    const jib=group(scene,pivot.x,198,pivot.y);
    for(const y of [0,14])box(jib,39,y,0,210,4,12,yellow);
    for(let i=0;i<14;i++)box(jib,-58+i*15,7,0,20,3,3,yellow).rotation.z=i%2?.8:-.8;
    box(jib,-51,-9,0,27,20,25,gray);box(jib,15,-9,0,23,21,22,glass);
    batch(jib);
    const rope=cyl(jib,115,0,0,1,1,navy);
    const deck=group(scene,span.x,0,span.y),fences=group(scene,430,0,220);
    for(let i=-3;i<=3;i++)box(deck,i*12,0,0,11.8,3,87,gray);
    for(const s of [-1,1]){
      box(deck,0,9,s*42,84,5,4,yellow);
      for(const x of [-38,0,38])box(deck,x,5,s*42,3,10,3,navy);
      for(let j=-4;j<=4;j++)box(fences,s*34,20,j*9,6,14,9,j%2?red:cream);
      for(const z of [-39,39])box(fences,s*34,15,z,5,30,5,navy);
    }
    batch(deck);batch(fences);
    const lamp=new T.MeshBasicMaterial({color:red,clippingPlanes:[cut]});
    for(const s of [-1,1])for(const z of [-39,39])cyl(fences,s*34,33,z,5,8,red).material=lamp;
    const spool=group(scene,0,0,0);
    cyl(spool,0,13,0,15,24,red);
    for(const y of [2,25])cyl(spool,0,y,0,17,4,navy);
    cyl(spool,0,28,0,11,2,yellow);cyl(spool,0,29,0,5,2,navy);batch(spool);
    batch(fixed);
    const points=new T.BufferAttribute(new Float32Array(6000*3),3),geo=new T.BufferGeometry();
    geo.setAttribute('position',points);
    const trace=new T.Line(geo,new T.LineBasicMaterial({color:0x00735e}));trace.frustumCulled=false;scene.add(trace);
    let last;
    return (ctx,w,h,pose,m,trail,progress)=>{
      const {angle,lift,ready,reach,t,tilt}=view.motion(pose);
      if(!last||last.m!==m||last.progress!==progress){
        c.drawImage(view.floor(),0,0,640,440);view.marks(c,m,progress);
        tex.needsUpdate=true;last={m,progress};
      }
      const dx=Math.cos(pose.angle),dz=Math.sin(pose.angle);
      cut.normal.set(dx,0,dz);cut.constant=pose.inaugurated?2000:22-pose.x*dx-pose.y*dz;
      updateRobot(pose);
      frame.visible=!pose.inaugurated;school.visible=!!pose.inaugurated;
      arm.rotation.z=.51+.26*Math.sin(t*1.7);boom.rotation.z=-1.52+.22*Math.sin(t*1.7);
      jib.rotation.y=-angle;
      const height=lift*152;
      rope.position.set(reach,-(198-height)/2,0);rope.scale.y=198-height;rope.visible=!ready;
      deck.position.set(pivot.x+reach*Math.cos(angle),height,pivot.y+reach*Math.sin(angle));
      fences.visible=!ready;lamp.color.setHex(Math.cos(t*5)>0?0xff391e:0xffdd38);
      spool.visible=!!pose.cargo;
      if(spool.visible)spool.position.set(pose.cargo[0].x,0,pose.cargo[0].y);
      const n=Math.min(points.count,trail.length);
      for(let i=0;i<n;i++)points.setXYZ(i,trail[i].x,2,trail[i].y);
      points.needsUpdate=true;geo.setDrawRange(0,n);
      if(pose.inaugurated){
        const dist=Math.max(335,360*h/w);
        camera.position.set(497,174,145+dist);camera.lookAt(546,84,145);
      }else{
        camera.position.set(pose.x-92*dx,60,pose.y-92*dz);
        camera.lookAt(pose.x+75*dx,10+75*tilt,pose.y+75*dz);
      }
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.4,1120/w,740/h),rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      if(m&&!pose.inaugurated){
        const [x,y]=view.aim(m,progress),d=Math.round(Math.hypot(x-pose.x,y-pose.y)/window.robotModel.pixelsPerCm);
        ctx.save();ctx.translate(70,24);ctx.fillStyle='#15253aeb';ctx.beginPath();ctx.roundRect(-58,-17,116,34,17);ctx.fill();
        ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(d+' cm',14,0);
        ctx.translate(-34,0);ctx.rotate(Math.atan2(y-pose.y,x-pose.x)-pose.angle-Math.PI/2);
        ctx.fillStyle='#ffc824';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-8,-8);ctx.lineTo(-4,0);ctx.lineTo(-8,8);ctx.fill();ctx.restore();
      }
    };
  }
  let renderer,unavailable=false;
  view.chase=(...args)=>{
    if(unavailable)return false;
    try{renderer??=build();renderer(...args);return true;}
    catch(error){console.warn(error);unavailable=true;return false;}
  };
})();
