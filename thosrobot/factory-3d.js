(() => {
  const view=window.factoryView,model=window.robotModel;
  const {board,colors,lanes}=view;
  function compass(c,w,pose,m,progress){
    if(!m)return;
    const [x,y,label]=view.aim(m,progress,pose);
    const dist=Math.hypot(x-pose.x,y-pose.y);
    c.save();c.translate(Math.min(78,w/2),24);c.beginPath();c.roundRect(-68,-18,136,36,18);
    c.fillStyle='#061027eb';c.fill();c.strokeStyle='#89b9df';c.lineWidth=1;c.stroke();
    c.save();c.translate(-49,0);c.scale(.88,.88);view.mark(c,label,false,true);c.restore();
    c.fillStyle=dist<4?'#84ffcd':'#ffce6a';
    c.font='bold 14px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.fillText(Math.round(dist/model.pixelsPerCm)+' cm',24,0);
    c.translate(-18,0);c.rotate(Math.atan2(y-pose.y,x-pose.x)-pose.angle-Math.PI/2);
    c.beginPath();
    if(dist<1)c.arc(0,0,4,0,Math.PI*2);
    else{c.moveTo(10,0);c.lineTo(-8,-8);c.lineTo(-4,0);c.lineTo(-8,8);}
    c.fill();c.restore();
  }

  function build(){
    const T=window.THREE,gl=new T.WebGLRenderer({antialias:true});
    const camera=new T.PerspectiveCamera(59,1,1,1550),scene=new T.Scene(),cut=new T.Plane();
    gl.localClippingEnabled=true;
    scene.background=new T.Color(0x16283f);
    scene.fog=new T.Fog(0x304962,360,1140);
    scene.add(new T.HemisphereLight(0xe4f6ff,0xa0afca,1.85));
    const key=new T.DirectionalLight(0xfff0d7,2.25);key.position.set(-160,340,120);scene.add(key);
    const mats=new Map();
    function solid(parent,geo,x,y,z,color,clip=false){
      const id=color+(clip?16777216:0);
      if(!mats.has(id))mats.set(id,new T.MeshStandardMaterial({color,clippingPlanes:clip?[cut]:null}));
      const mesh=new T.Mesh(geo,mats.get(id));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
    }
    const box=(p,x,y,z,w,h,d,col,clip)=>solid(p,new T.BoxGeometry(w,h,d),x,y,z,col,clip);
    const cyl=(p,x,y,z,r,h,col,clip)=>solid(p,new T.CylinderGeometry(r,r,h,24),x,y,z,col,clip);
    const updateRobot=window.createEdison3D(T,scene,box,cyl);
    function texture(el){
      const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;return map;
    }
    const floor=new T.Mesh(new T.PlaneGeometry(640,440),new T.MeshBasicMaterial({map:texture(view.floor())}));
    floor.rotation.x=-Math.PI/2;floor.position.set(320,0,220);scene.add(floor);
    const navy=0x172b43,steel=0x647d92,orange=0xff831e,white=0xe0f3ff;
    const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,12),dummy=new T.Object3D();
    // Batch the repeated shelves, cartons, beams and rollers into a few draws.
    const groups=new Map();
    function part(x,y,z,w,h,d,col,kind='box',rz=0){
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
      dummy.rotation.set(kind==='roller'?Math.PI/2:0,0,rz);dummy.updateMatrix();
      if(!groups.has(kind))groups.set(kind,[]);
      groups.get(kind).push([dummy.matrix.clone(),col]);
    }
    function assemble(parent=scene){
      for(const [kind,items] of groups){
        const mat=kind==='led'?new T.MeshBasicMaterial({clippingPlanes:[cut]}):
          new T.MeshStandardMaterial({clippingPlanes:[cut],metalness:.18,roughness:.65});
        const mesh=new T.InstancedMesh(kind==='roller'?tube:cube,mat,items.length);
        items.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(col));});
        parent.add(mesh);
      }
      groups.clear();
    }
    part(320,-6,220,1800,10,1400,0x243b51);
    part(320,222,220,1270,5,940,0x13263e);
    for(const z of [-127,567]){
      part(320,108,z,1270,220,8,0x354c65);
      for(let x=-280;x<960;x+=90){
        part(x,110,z,8,220,16,navy);
        part(x+45,133,z,76,44,12,0x68b4d2,'led');
        for(let j=1;j<=3;j++)part(x+22*j,133,z,3,44,15,0x426486);
        part(x+45,133,z,78,3,15,0x426486);
        for(let k=0;k<4;k++){
          part(x+45,12+k*24,z,76,21,75,k%2?0x4c6a82:0x9a634a);
          part(x+45,k*24,z,90,4,85,orange);
        }
      }
    }
    for(let x=-260;x<=930;x+=100){
      part(x,200,220,14,20,920,steel);
      for(const z of [0,220,440]){
        part(x,185,z,14,8,132,navy);
        part(x,180,z,10,3,123,0xd3faff,'led');
      }
    }
    for(const x of [8,620]){
      const s=x===8?1:-1;
      part(x,85,220,14,170,380,navy);
      for(let j=0;j<=9;j++){
        const z=40+40*j;
        part(x,75,z,x===8?16:40,150,4,steel);
        if(j===9)continue;
        for(let k=0;k<4;k++){
          const y=k*36;
          part(x,y,z+20,x===8?16:40,5,39,orange);
          if(x===620){
            part(x,y+17,z+20,32,28,32,(j+k)%4?0xcc884f:0x299eae);
            part(x-16,y+17,z+20,1,28,6,0xffcf8d);
            part(x-17,y+20,z+12,1,7,9,white);
          }else{
            part(x+7,y+16,z+20,1,24,32,0x42627c);
            part(x+8,y+18,z+20,1,3,24,0x73ecff,'led');
          }
        }
      }
      part(x+s*9,158,220,5,5,360,0x8be4ff,'led');
    }
    for(const belt of view.belts){
      part(320,7,belt.y,640,14,40,navy);
      for(let x=5;x<640;x+=10)part(x,15,belt.y,9,34,9,steel,'roller');
      for(const s of [-1,1]){
        part(320,15,belt.y+18*s,640,12,4,0x71899d);
        part(320,13,belt.y+20*s,640,2,1,0x75eeff,'led');
      }
    }
    for(const {x,y:z,width} of view.rails){
      part(x,7,z,width,14,24,navy);part(x,15,z,width,3,24,steel);
      for(const s of [-1,1]){
        for(let i=0;i<22;i++)part(x-133+i*12.7,8,z+12*s,6,11,1,0xffbc28,'box',-.44);
        part(x,16,z+11*s,width,1.3,1.3,0x89faff,'led');
      }
    }
    assemble();
    // One instanced parcel shape translated along each belt.
    const parcels=[];
    for(const belt of view.belts)for(let i=0;i<8;i++){
      const group=new T.Group();scene.add(group);
      part(0,0,0,28,23,26,i%3?0xc68a50:0x2d9eae);
      part(0,0,0,6,23.5,26.5,i%3?0xffdb94:0x94ecfa);
      part(8,3,0,7,6,26.8,white);assemble(group);
      parcels.push({group,i,z:belt.y});
    }
    const arms=[];
    for(const {y:z} of view.rails)for(const x of [270,470]){
      const root=new T.Group();root.position.set(x,25,z);if(x>370)root.rotation.y=Math.PI;scene.add(root);
      cyl(root,0,-4,0,11,10,navy,true);cyl(root,0,2,0,10,6,orange,true);
      const upper=new T.Group(),fore=new T.Group(),hand=new T.Group();
      root.add(upper);upper.add(fore);fore.position.x=42;fore.add(hand);hand.position.x=38;
      for(const [node,len] of [[upper,42],[fore,38]]){
        part(len/2,0,0,len,12,12,orange);
        part(len/2,0,0,len-12,5,12.4,0xbc4b17);
        part(0,0,0,18,16,18,navy,'roller');
        part(0,0,0,10,17,10,steel,'roller');
        assemble(node);
      }
      part(0,0,0,14,12,14,navy,'roller');
      part(0,-8,0,21,6,9,steel);
      for(const s of [-1,1])part(s*9,-16,0,4,12,7,navy);
      assemble(hand);arms.push({upper,fore,hand});
    }
    function animate(t){
      for(const {group,i,z} of parcels){
        const x=(i*88+t*27)%704-32;
        group.position.set(z<200?x:640-x,31,z);
      }
      arms.forEach(({upper,fore,hand},i)=>{
        upper.rotation.z=1.13+.34*Math.sin(t*1.35+i*1.63);
        fore.rotation.z=-1.24+.32*Math.sin(t*1.35+i*1.63+.62);
        hand.rotation.z=-upper.rotation.z-fore.rotation.z;
      });
    }
    const lights=new Map();
    for(const [id,bay] of lanes){
      const el=view.canvas(192,96),c=el.getContext('2d');
      c.fillStyle='#0a1a31';c.fillRect(0,0,192,96);c.fillStyle=colors[id];
      c.fillRect(0,0,192,6);c.fillRect(0,90,192,6);c.font='900 72px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(id,96,46);
      const sign=new T.Mesh(new T.PlaneGeometry(90,45),new T.MeshBasicMaterial({map:texture(el),clippingPlanes:[cut]}));
      sign.rotation.y=-Math.PI/2;sign.position.set(598,74,bay.y);scene.add(sign);
      const lamp=new T.Mesh(new T.BoxGeometry(3,5,84),new T.MeshBasicMaterial({clippingPlanes:[cut]}));
      lamp.position.set(598,46,bay.y);scene.add(lamp);lights.set(id,lamp);
    }
    const pucks=view.board.cargo.map(()=>{
      const body=new T.Group();scene.add(body);
      cyl(body,0,2,0,17,4,navy,true);
      const band=new T.Mesh(new T.CylinderGeometry(17,17,10,36),new T.MeshStandardMaterial({clippingPlanes:[cut]}));
      band.position.y=8;body.add(band);
      const face=new T.Mesh(new T.CircleGeometry(17,36),new T.MeshBasicMaterial({clippingPlanes:[cut]}));
      face.rotation.x=-Math.PI/2;face.position.y=13.1;body.add(face);
      const shadow=new T.Mesh(new T.CircleGeometry(18,30),new T.MeshBasicMaterial({transparent:true,opacity:.43,color:0x061126}));
      shadow.rotation.x=-Math.PI/2;shadow.position.set(2,.35,2);body.add(shadow);
      return {body,band,face};
    });
    const caps=new Map();
    for(const [bay] of lanes){
      const el=view.canvas(144,144),c=el.getContext('2d');c.translate(72,72);c.scale(4,4);
      view.face(c,{bay});caps.set(bay,texture(el));
    }
    const gates=lanes.map(()=>{
      const root=new T.Group();scene.add(root);
      const bar=new T.Group();root.add(bar);
      const signal=new T.MeshBasicMaterial({clippingPlanes:[cut]});
      for(const s of [-1,1]){
        part(0,16,s*41,11,32,8,navy);
        part(0,31,s*41,12,4,9,orange);
        const light=new T.Mesh(new T.SphereGeometry(5,12,8),signal);
        light.position.set(0,37,s*41);root.add(light);
      }
      assemble(root);
      for(let j=0;j<10;j++)part(0,17,j*8-36,9,10,8,j%2?0xff4038:white);
      part(0,10,0,6,3,80,navy);assemble(bar);
      return {root,signal,bar};
    });
    const marks=new T.Group();scene.add(marks);
    let lastMission,lastProgress;
    function stations(m,progress){
      if(m===lastMission && progress===lastProgress)return;
      lastMission=m;lastProgress=progress;
      for(const node of marks.children){
        node.material.map?.dispose();node.material.dispose();
        if(node.isMesh)node.geometry.dispose();
      }
      marks.clear();
      (m?.route??[]).forEach(([x,z,label],i)=>{
        const icon=view.canvas(96,96),c=icon.getContext('2d');c.translate(48,48);c.scale(2.5,2.5);
        view.mark(c,label,i<progress,i===progress);
        const sign=new T.Sprite(new T.SpriteMaterial({map:texture(icon),depthWrite:false,clippingPlanes:[cut]}));
        sign.scale.setScalar(i===progress?35:26);sign.position.set(x,39,z);marks.add(sign);
        const ring=new T.Mesh(new T.RingGeometry(23,27,40),new T.MeshBasicMaterial({
          color:i<progress?0x4effbc:i===progress?0xffbe36:0x8ddfff
        }));
        ring.rotation.x=-Math.PI/2;ring.position.set(x,.5,z);marks.add(ring);
      });
    }
    function updateLoad(pose,m){
      pucks.forEach(({body,band,face},i)=>{
        const d=pose.cargo[i];body.visible=!!d;
        if(!d)return;
        body.position.set(d.x,0,d.y);
        band.material.color.set(colors[d.bay]);
        face.material.map=caps.get(d.bay);
        face.rotation.z=-Math.PI/2-pose.angle;
      });
      for(const [id,lamp] of lights){
        const batch=pose.cargo.filter(d=>d.required&&d.bay===id);
        lamp.material.color.set(batch.length && batch.every(d=>model.inBay(d,board,m))?'#60ffc0':colors[id]);
      }
      gates.forEach(({root,signal,bar},i)=>{
        const gate=m?.gates?.[i];root.visible=!!gate;
        if(!gate)return;
        root.position.set(gate.x,0,gate.y);
        bar.visible=pose.gates.includes(gate);signal.color.set(bar.visible?0xff4038:0x6affae);
      });
    }
    const buffer=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(3*1600),3);
    buffer.setAttribute('position',points);
    const line=new T.Line(buffer,new T.LineBasicMaterial({color:0x65ffdc}));
    line.frustumCulled=false;scene.add(line);
    return (ctx,w,h,pose,m,trail,progress)=>{
      const dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
      cut.normal.set(dx,0,dy);cut.constant=21-pose.x*dx-pose.y*dy;
      animate(view.time());updateRobot(pose);stations(m,progress);updateLoad(pose,m);
      const n=Math.min(points.count,trail.length);
      for(let i=0;i<n;i++){
        const point=trail[trail.length-n+i];points.setXYZ(i,point.x,.85,point.y);
      }
      points.needsUpdate=true;buffer.setDrawRange(0,n);
      camera.position.set(pose.x-92*dx,58,pose.y-92*dy);
      camera.lookAt(pose.x+69*dx,9,pose.y+69*dy);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.4,1120/w,740/h),rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      compass(ctx,w,pose,m,progress);
    };
  }
  let renderer,unavailable=false;
  view.chase=(...args)=>{
    if(unavailable)return false;
    try{
      renderer??=build();
      renderer(...args);return true;
    }catch(error){
      console.warn(error);unavailable=true;return false;
    }
  };
})();
