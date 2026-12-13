(() => {
  const view=window.coralView,model=window.robotModel,tau=Math.PI*2;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let render,unavailable=false;

  function guide(c,w,pose,m,progress){
    const points=view.targets(m);
    if(!points.length)return;
    const [x,y,label]=points[Math.min(progress,points.length-1)];
    const distance=Math.hypot(x-pose.x,y-pose.y);
    c.save();c.translate(w/2,24);
    c.beginPath();c.roundRect(-68,-18,136,36,18);c.fillStyle='#032942ee';c.fill();
    c.strokeStyle='#7ededa';c.lineWidth=1.5;c.stroke();
    c.save();c.translate(-49,0);c.scale(.58,.58);
    view.badge(c,label,progress>=points.length,true,m.id==='coral-samples');c.restore();
    c.fillStyle=distance<=(m.tolerance??model.goalRadius)+1e-6?'#72ffc4':'#ffdd72';
    c.font='bold 14px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.fillText(Math.round(distance/model.pixelsPerCm)+' cm',24,0);
    c.translate(-18,0);c.rotate(Math.atan2(y-pose.y,x-pose.x)-pose.angle-Math.PI/2);
    c.beginPath();
    if(distance<1)c.arc(0,0,4,0,tau);
    else{c.moveTo(10,0);c.lineTo(-8,-8);c.lineTo(-4,0);c.lineTo(-8,8);}
    c.fill();c.restore();
  }

  function createRenderer(){
    const T=window.THREE;
    const gl=new T.WebGLRenderer({antialias:true,alpha:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,1,1450);
    const cut=new T.Plane();
    gl.localClippingEnabled=true;
    scene.fog=new T.FogExp2(0x087ca0,.0027);
    scene.add(new T.HemisphereLight(0xdbfffe,0x88aed9,2.1));
    const sun=new T.DirectionalLight(0xfff7ce,2.1);
    sun.position.set(-180,330,210);scene.add(sun);
    const materials=new Map();
    function solid(parent,geo,x,y,z,color){
      if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,flatShading:true}));
      const node=new T.Mesh(geo,materials.get(color));
      node.position.set(x,y,z);parent.add(node);return node;
    }
    const box=(p,x,y,z,w,h,d,color)=>solid(p,new T.BoxGeometry(w,h,d),x,y,z,color);
    const cylinder=(p,x,y,z,r,h,color)=>solid(p,new T.CylinderGeometry(r,r,h,18),x,y,z,color);
    const updateRobot=window.createEdison3D(T,scene,box,cylinder);
    const texture=new T.CanvasTexture(view.sand());texture.colorSpace=T.SRGBColorSpace;
    const floor=new T.Mesh(new T.PlaneGeometry(model.width,model.height),new T.MeshBasicMaterial({map:texture}));
    floor.rotation.x=-Math.PI/2;floor.position.set(320,0,220);scene.add(floor);
    box(scene,320,-6,220,2200,11,2200,0x277c90);

    // Repeated geometry is instanced, including the animated fins and kelp.
    const rock=new T.DodecahedronGeometry(1),rod=new T.CylinderGeometry(1,1,1,8);
    const block=new T.BoxGeometry(),oval=new T.SphereGeometry(1,10,7);
    const up=new T.Vector3(0,1,0),temp=new T.Object3D();
    const batches=new Map();
    function place(geo,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      temp.position.set(x,y,z);temp.scale.set(w,h,d);
      temp.rotation.set(rx,ry,rz);temp.updateMatrix();
      if(!batches.has(geo))batches.set(geo,[]);
      batches.get(geo).push([temp.matrix.clone(),col]);
    }
    function limb(a,b,r,col){
      const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=v.length();
      const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()));
      place(rod,col,a[0]+v.x*h/2,a[1]+v.y*h/2,a[2]+v.z*h/2,r,h,r,rot.x,rot.y,rot.z);
    }
    function assemble(parent=scene){
      for(const [geo,items] of batches){
        const mat=new T.MeshStandardMaterial({flatShading:true,clippingPlanes:[cut]});
        const mesh=new T.InstancedMesh(geo,mat,items.length);
        items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color));});
        parent.add(mesh);
      }
      batches.clear();
    }
    function fan(x,y,z,s,a,color){
      const at=(u,h)=>[x+u*s*Math.cos(a),y+s*h,z+u*s*Math.sin(a)];
      for(const [u,h,v,k,r] of [[0,0,0,20,3.8],[0,20,-2,36,3],[0,9,13,16,3],[13,16,15,28,2.5],
        [13,16,21,21,2.1],[0,18,-13,23,3],[-13,23,-15,33,2.3],[-13,23,-21,25,2],
        [-2,29,6,36,2.4],[6,36,6,42,2]]){
        const tip=at(v,k);limb(at(u,h),tip,s*r,color);
        place(oval,k>=25?0xffba87:color,...tip,r*s,r*s,r*s);
      }
    }
    const blades=[];
    function kelp(x,y,z,s){
      for(let i=0;i<7;i++){
        const a=i*2.39,h=(13+18*(.5+.5*Math.cos(i*4+x)))*s;
        blades.push([x+s*7*Math.cos(a),y,z+s*7*Math.sin(a),s,h,a]);
      }
    }
    function garden(x,y,z,s,purple){
      fan(x,y,z,s,.8,purple?0xc252bf:0xff554b);
      fan(x-10*s,y,z+6*s,s*.72,-.8,0xff9635);
      kelp(x+6*s,y,z-9*s,s);
      for(let i=0;i<6;i++){
        const u=x+(11+Math.cos(i*2.4)*7)*s,v=z+(9+Math.sin(i*2.4)*7)*s,h=(9+2*i)*s;
        place(rod,0xac57be,u,y+h/2,v,3.6*s,h,3.6*s);
        place(rod,0xff94d3,u,y+h,v,4*s,2*s,4*s);
        place(rod,0x522969,u,y+h+s,v,2.8*s,.4*s,2.8*s);
      }
    }
    function ship(x,z){
      const wreck=new T.Group();wreck.position.set(x,8,z);wreck.rotation.set(.16,.56,-.1);scene.add(wreck);
      place(rock,0x703732,0,6,0,46,16,25);
      for(let j=0;j<3;j++){
        place(block,0xb5693f,0,15+j*3,0,68,2.7,33+j*2);
        for(const s of [-1,1])place(block,0xe39c4e,0,25,s*19,67,3,2);
      }
      for(const s of [-1,1])for(let i=-1;i<=1;i++){
        place(oval,0xffb354,18*i,14,21*s,4,4,1.3);
        place(oval,0x1d3b49,18*i,14,22*s,3,3,1);
      }
      place(block,0x743c32,-22,27,0,19,12,24);
      place(block,0x452a31,-22,33,0,22,3,28);
      limb([1,20,0],[12,87,1],2.2,0x703926);limb([9,73,-25],[9,73,25],1.6,0x8c4a31);
      // A torn, curved sail made of strips.
      for(let j=-4;j<=4;j++){
        const height=26+6*Math.cos(j*.8)-(j===2?10:0);
        place(block,0xffe7af,10+4*Math.cos(j*.39),72-height/2,5*j,1.6,height,5.1,0,0,.1);
      }
      assemble(wreck);
    }
    for(const {x,y:z,radius:r,feature} of view.board.walls){
      place(rod,0x255765,x,4,z,r,8,r);
      for(let j=0;j<12;j++){
        const a=j*tau/12,h=8+6*(1+Math.sin(7*j+x));
        if(feature==='cave'&&Math.cos(a)<-.55)continue;
        place(rock,j%2?0x38828a:0x336a80,x+.71*r*Math.cos(a),8,z+.71*r*Math.sin(a),.31*r,h,.3*r,.2,a,.15);
      }
      if(feature==='wreck'){assemble();ship(x,z);kelp(x-24,8,z+20,.8);}
      else if(feature==='cave'){
        place(rock,0x0b2541,x,16,z,32,39,30);
        for(let i=0;i<=10;i++){
          const a=Math.PI*i/10;
          place(rock,i%2?0x427e89:0x356077,x-19,9+48*Math.sin(a),z+33*Math.cos(a),20,17,14,a,0,.23);
        }
        fan(x-20,61,z,.63,1.3,0xec536b);kelp(x-29,3,z-31,1.1);
      }else{
        place(rock,0x397d82,x,12,z,r*.8,17,r*.8);
        garden(x,23,z,r/30,feature==='sponge');
      }
    }
    view.gardens.forEach(([x,z],i)=>{
      place(rock,0x325d77,x,0,z,18,14,16);
      garden(x,9,z,.8,i%2);
    });
    for(let i=0;i<54;i++){
      const a=i*tau/54,r=490+35*Math.sin(13*i);
      const x=320+r*Math.cos(a),z=220+(r-65)*Math.sin(a);
      place(rock,0x1c6082,x,0,z,79,80+55*Math.cos(i*7),75,.1,a,.1);
      if(i%3===0)fan(x,52,z,2.1,a,0x319ea0);
    }
    assemble();
    const grass=new T.InstancedMesh(oval,new T.MeshStandardMaterial({clippingPlanes:[cut]}),blades.length);
    blades.forEach((b,i)=>grass.setColorAt(i,new T.Color([0x18b38d,0x5cce79,0x1f9f80][i%3])));
    grass.frustumCulled=false;scene.add(grass);
    function sway(t){
      blades.forEach(([x,y,z,s,h,a],i)=>{
        const tilt=.38+.2*Math.sin(t*1.6+i*.26);
        temp.rotation.set(0,a,tilt,'YXZ');
        temp.scale.set(2.6*s,h*.54,s);
        temp.position.set(0,h*.5,0).applyQuaternion(temp.quaternion);
        temp.position.x+=x;temp.position.y+=y;temp.position.z+=z;
        temp.updateMatrix();grass.setMatrixAt(i,temp.matrix);
      });
      grass.instanceMatrix.needsUpdate=true;
    }
    // Schools follow closed paths above the robot. Heading follows the tangent.
    const fish=[];
    for(const color of [0xff9931,0x44ccec,0xffd340]){
      const group=new T.Group();
      place(oval,color,0,0,0,10,5.7,3.8);
      for(const x of [-4,3])place(oval,0xfff6d5,x,0,0,1.3,5.75,3.91);
      for(const s of [-1,1]){
        place(oval,0x103246,6,1.8,s*2.85,1.15,1.15,.85);
        place(oval,color,0,-1.7,s*3.4,4,1.8,1,s*.6,0,.4);
      }
      place(oval,color,-2,4,0,5,3,1,0,0,-.3);
      assemble(group);
      const tail=new T.Group();tail.position.x=-8;group.add(tail);
      for(const s of [-1,1])place(oval,color,-3,s*2,0,5,2,.9,0,0,-s*.7);
      assemble(tail);
      fish.push(group);
    }
    const shoal=Array.from({length:12},(_,i)=>{
      const node=fish[Math.floor(i/4)].clone();
      node.scale.setScalar(.8+.15*(i%4));scene.add(node);return node;
    });
    const turtle=new T.Group();scene.add(turtle);
    place(oval,0xd7e884,0,0,0,14,4,11);
    place(oval,0x199069,-1,2,0,13,6,10);
    for(let i=0;i<6;i++)place(rock,0x80c464,7*Math.cos(i*tau/6),6,5*Math.sin(i*tau/6),4,1.8,3);
    place(oval,0x80d18b,14,2,0,6,5,5);
    for(const s of [-1,1]){
      place(oval,0x102e38,17,3,s*3.9,1,1,1);
      place(oval,0x68b98a,-10,0,s*8,6,1.5,3,0,s*.65,0);
    }
    assemble(turtle);
    const flippers=[-1,1].map(s=>solid(turtle,oval,5,0,s*11,0x58c183));
    flippers.forEach(f=>f.scale.set(4,1.5,9));
    const bubbles=new T.InstancedMesh(oval,new T.MeshPhongMaterial({
      color:0xafffff,transparent:true,opacity:.32,depthWrite:false,shininess:85,specular:0xffffff
    }),72);
    bubbles.name='bubbles';bubbles.frustumCulled=false;scene.add(bubbles);
    function animate(t,pose,m,progress){
      sway(t);
      shoal.forEach((node,i)=>{
        const k=Math.floor(i/4),j=i%4,a=t*(.22+k*.04)+k*2.1-.12*j;
        const rx=245-38*k,rz=138+7*k;
        node.position.set(320+rx*Math.cos(a),65+12*k+7*Math.sin(t*1.7+j)+j*3,220+rz*Math.sin(a)+13*Math.cos(j*2.5));
        node.rotation.y=Math.atan2(-rz*Math.cos(a),-rx*Math.sin(a));
        node.children.at(-1).rotation.y=.52*Math.sin(i+t*10);
      });
      turtle.visible=m?.id==='coral-turtle';
      if(turtle.visible){
        turtle.position.set(progress?Math.max(435,Math.min(pose.x+37,570)):424,17+2*Math.sin(t*1.6),progress?185:207);
        flippers.forEach((f,i)=>f.rotation.x=(i?1:-1)*.52*Math.cos(3*t));
      }
      for(let i=0;i<bubbles.count;i++){
        const {x,y}=view.board.walls[i%view.board.walls.length];
        const rise=(i*17+t*(9+i%9))%140;
        temp.position.set(x+38*Math.sin(i*17)+5*Math.sin(rise*.1),rise+10,y+32*Math.cos(i*13)+rise*.1);
        temp.scale.setScalar((1+i%4)*Math.sin(Math.PI*rise/140));
        temp.updateMatrix();bubbles.setMatrixAt(i,temp.matrix);
      }
      bubbles.instanceMatrix.needsUpdate=true;
    }
    const markers=new T.Group();scene.add(markers);
    let lastMission,lastProgress;
    function stations(m,progress,pose){
      if(m===lastMission && progress===lastProgress)return;
      lastMission=m;lastProgress=progress;
      markers.traverse(node=>{
        if(node.isInstancedMesh)node.dispose();
        else if(node.isMesh)node.geometry.dispose();
        node.material?.map?.dispose();node.material?.dispose();
      });
      markers.clear();
      for(const {x,y:z,width,height} of pose.gates??[]){
        const gate=new T.Group(),len=Math.max(width,height);
        gate.position.set(x,0,z);gate.rotation.y=width>height?Math.PI/2:0;markers.add(gate);
        for(const s of [-1,1]){
          place(rod,0x163346,0,19,s*len/2,5,38,5);
          place(oval,0xffb52d,0,40,s*len/2,5,5,5);
        }
        for(let i=0;i<=6;i++){
          place(block,0xff8760,0,17,len*(i/6-.5),2,34,2);
          place(block,0xffd381,0,2+5*i,0,2,2,len);
        }
        assemble(gate);
      }
      view.targets(m).forEach(([x,z,label],i)=>{
        const el=view.canvas(128,128),c=el.getContext('2d');c.translate(64,64);c.scale(2,2);
        view.badge(c,label,i<progress,i===progress,m.id==='coral-samples');
        const image=new T.CanvasTexture(el);image.colorSpace=T.SRGBColorSpace;
        const sign=new T.Sprite(new T.SpriteMaterial({map:image,depthWrite:false,clippingPlanes:[cut]}));
        sign.scale.setScalar(i===progress?39:31);sign.position.set(x,39,z);markers.add(sign);
        const ring=new T.Mesh(new T.RingGeometry(23,27,40),new T.MeshBasicMaterial({
          color:i<progress?0x45ffb3:i===progress?0xffbe36:0x24afb8
        }));
        ring.rotation.x=-Math.PI/2;ring.position.set(x,.5,z);markers.add(ring);
        if(m.tolerance){
          const center=new T.Mesh(new T.CircleGeometry(m.tolerance,24),new T.MeshBasicMaterial({color:0xff9c31}));
          center.rotation.x=-Math.PI/2;center.position.set(x,.6,z);markers.add(center);
        }
      });
    }
    const buffer=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(3*1600),3);
    buffer.setAttribute('position',points);
    const line=new T.Line(buffer,new T.LineBasicMaterial({color:0xa12577}));
    line.frustumCulled=false;scene.add(line);
    return (ctx,w,h,pose,m,trail,progress)=>{
      const t=reduced?.matches?0:performance.now()/1000;
      const dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
      cut.normal.set(dx,0,dy);cut.constant=21-pose.x*dx-pose.y*dy;
      updateRobot(pose);stations(m,progress,pose);animate(t,pose,m,progress);
      const n=Math.min(points.count,trail.length);
      for(let i=0;i<n;i++){
        const point=trail[trail.length-n+i];points.setXYZ(i,point.x,.85,point.y);
      }
      points.needsUpdate=true;buffer.setDrawRange(0,n);
      camera.position.set(pose.x-84*dx,54,pose.y-84*dy);
      camera.lookAt(pose.x+59*dx,12,pose.y+59*dy);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.4,1120/w,740/h),rw=Math.round(w*scale),rh=Math.round(h*scale);
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      const water=ctx.createLinearGradient(0,0,0,h*.31);
      water.addColorStop(0,'#52dedf');water.addColorStop(.4,'#16a4bf');water.addColorStop(1,'#087ca0');
      ctx.fillStyle=water;ctx.fillRect(0,0,w,h);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      ctx.save();
      const glow=ctx.createLinearGradient(0,0,0,h*.79);
      glow.addColorStop(0,'#d7ffff42');glow.addColorStop(1,'#ceffff00');
      ctx.fillStyle=glow;
      for(let i=0;i<9;i++){
        const x=w*(i*.164+.025*Math.sin(t*.5+i));
        ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w*(.009+.03*(i%3)),0);
        ctx.lineTo(x-.23*h,h*.8);ctx.lineTo(x-.35*h,h*.8);ctx.fill();
      }
      ctx.restore();
      guide(ctx,w,pose,m,progress);
    };
  }
  view.chase=(...args)=>{
    if(unavailable)return false;
    try{
      render??=createRenderer();
      render(...args);
      return true;
    }catch(error){
      console.warn(error);unavailable=true;return false;
    }
  };
})();
