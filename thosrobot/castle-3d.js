// The camera uses the same floor, doors and mission markers as the plan.
(() => {
  const view=window.castleView, {goalRadius,pixelsPerCm}=window.robotModel;
  let render,unavailable=false;
  function compass(c,w,pose,mission,progress){
    const points=view.targets(mission);
    if(!points.length)return;
    const [x,y,label]=points[Math.min(progress,points.length-1)];
    const distance=Math.hypot(x-pose.x,y-pose.y);
    c.save();c.translate(w/2,24);c.beginPath();c.roundRect(-68,-18,136,36,18);
    c.fillStyle='#261d35f5';c.fill();c.strokeStyle='#edb85e';c.stroke();
    c.save();c.translate(-49,0);c.scale(.58,.58);
    view.token(c,label,progress>=points.length,true,mission.id==='castle-chests');c.restore();
    c.fillStyle=distance<=goalRadius?'#70ffc2':'#ffe38b';c.font='bold 14px system-ui';
    c.textAlign='center';c.textBaseline='middle';c.fillText(Math.round(distance/pixelsPerCm)+' cm',24,0);
    c.translate(-18,0);c.rotate(Math.atan2(y-pose.y,x-pose.x)-pose.angle-Math.PI/2);
    c.beginPath();
    if(distance<1)c.arc(0,0,4,0,2*Math.PI);
    else{c.moveTo(10,0);c.lineTo(-8,-8);c.lineTo(-4,0);c.lineTo(-8,8);}
    c.fill();c.restore();
  }

  function createRenderer(){
    const T=window.THREE;
    const gl=new T.WebGLRenderer({antialias:true,alpha:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,1,1900);
    scene.fog=new T.FogExp2(0xffdfb8,.00145);
    scene.add(new T.HemisphereLight(0xfff5e1,0xaaa2c8,1.95));
    const sun=new T.DirectionalLight(0xffe6c6,2.1);
    sun.position.set(-170,360,240);scene.add(sun);
    const cut=new T.Plane();
    gl.localClippingEnabled=true;
    const materials=new Map();
    function solid(parent,geometry,x,y,z,color,clipped=false){
      const id=color+(clipped?0x1000000:0);
      if(!materials.has(id))materials.set(id,new T.MeshStandardMaterial({color,flatShading:true,clippingPlanes:clipped?[cut]:null}));
      const node=new T.Mesh(geometry,materials.get(id));
      node.position.set(x,y,z);parent.add(node);return node;
    }
    const box=(p,x,y,z,w,h,d,color,clip)=>solid(p,new T.BoxGeometry(w,h,d),x,y,z,color,clip);
    const cylinder=(p,x,y,z,r,h,color)=>solid(p,new T.CylinderGeometry(r,r,h,24),x,y,z,color);
    const updateRobot=window.createEdison3D(T,scene,box,cylinder);
    const floorTexture=new T.CanvasTexture(view.paving());
    floorTexture.colorSpace=T.SRGBColorSpace;
    const floor=new T.Mesh(new T.PlaneGeometry(640,440),new T.MeshBasicMaterial({map:floorTexture}));
    floor.rotation.x=-Math.PI/2;floor.position.set(320,0,220);scene.add(floor);
    box(scene,320,-5,220,2400,9,2400,0x698044);

    // Batch the masonry, flags, trees and bridge boards to keep draw calls low.
    const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(.5,1,8);
    const pieces=[];
    function part(x,y,z,w,h,d,color){
      pieces.push([new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color]);
    }
    function assemble(parent=scene,geometry=cube,clip=true){
      const batch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({
        flatShading:true,clippingPlanes:clip?[cut]:null
      }),pieces.length);
      pieces.forEach(([matrix,color],i)=>{
        batch.setMatrixAt(i,matrix);batch.setColorAt(i,new T.Color(color));
      });
      pieces.length=0;parent.add(batch);
    }
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30,r=760+110*Math.cos(i*17),h=135+105*Math.sin(i*3.4);
      part(320+r*Math.cos(a),h*.42,220+r*Math.sin(a),430,h,430,i%2?0x737496:0x788296);
      const x=320+510*Math.cos(a),z=220+480*Math.sin(a);
      part(x,28,z,84,110+30*Math.cos(i),84,0x36554c);
      part(x,55,z,56,95+25*Math.cos(i),56,0x467354);
    }
    assemble(scene,cone,false);
    const stones=[0xbba998,0xcdbca6,0xc2b1a3,0xae9e99,0xd4c0aa];
    function wall({x,y:z,width:w,height:d,tower}){
      const high=tower?80:40,alongX=w>d,len=Math.max(w,d);
      part(x,high/2,z,w-1,high,d-1,0x655e6a);
      for(let j=0;j<high/8;j++){
        for(let i=j%2?-8:0;i<len;i+=16){
          const a=Math.max(0,i),b=Math.min(len,i+16),u=(a+b-len)/2;
          const color=stones[Math.abs(i/8+j*3)%stones.length];
          part(x+(alongX?u:0),4+j*8,z+(alongX?0:u),alongX?b-a-.6:w,7.5,alongX?d:b-a-.6,color);
        }
      }
      part(x,high-1,z,w+2,4,d+2,0xe6cfac);
      part(x,3,z,w+1,6,d+1,0x887978);
      if(tower){
        for(const s of [-1,1]){
          for(let t=-1;t<=1;t++){
            part(x+s*(w/2-3),high+5,z+t*(d/2-3),8,10,8,0xe9dab7);
          }
          part(x,high+5,z+s*(d/2-3),9,10,8,0xe9dab7);
          part(x,57,z+s*(d/2+.3),4,14,1,0x392e3c);
          part(x+s*(w/2+.4),51,z,1,28,16,0xa11b43);
          part(x+s*(w/2+1),42,z,.6,2,16,0xf5ae43);
          part(x+s*(w/2+1),53,z,.6,8,5,0xffcb61);
          part(x+s*(w/2+1),53,z,.6,4,10,0xffcb61);
        }
      }else{
        for(let i=6;i<len;i+=20){
          const u=i-len/2;
          part(x+(alongX?u:0),high+5,z+(alongX?0:u),alongX?10:w,10,alongX?d:10,0xe4cfac);
        }
      }
    }
    for(const w of view.board.walls)if(!w.water)wall(w);
    for(const [x,z] of view.flags){
      const bottom=x===24||x===616?122:81;
      part(x,bottom+15,z,2,36,2,0x7d442f);
      part(x,bottom+34,z,4,4,4,0xffb842);
      for(let i=0;i<12;i++){
        const dy=Math.sin(i*.72),tail=Math.max(0,i-8);
        part(x+1.5+2*i,bottom+23+dy,z+dy*2,2.2,14-tail*3,2,0xb41f43);
        if(i>2&&i<8)part(x+1.5+2*i,bottom+23+dy,z+dy*2,2,8-3*Math.abs(5-i),2.6,0xffc362);
      }
    }
    for(const x of [164,436]){
      part(x,65,220,20,10,96,0x725556);
      part(x,71,220,22,3,96,0xf2d6a4);
      for(const s of [-1,1]){
        part(x,33,220+s*46,18,66,6,0x8e756a);
        for(let i=0;i<4;i++)part(x,58-i*4,220+s*(31+i*4),18,5,96-2*(31+i*4),0xc7ab8f);
      }
    }
    assemble();
    for(const {tower,x,y,width} of view.board.walls){
      if(tower&&width===44)part(x,107,y,70,53,70,0xb03647);
    }
    assemble(scene,cone);
    const secret=new T.Group();scene.add(secret);
    wall({x:436,y:88,width:22,height:80});assemble(secret);
    const gates=[164,436].map(x=>{
      const bars=new T.Group();scene.add(bars);
      for(let j=-40;j<=40;j+=10)part(x,30,220+j,5,60,4,0x422c39);
      for(const y of [10,32,55]){
        part(x,y,220,7,5,88,0x803e32);
        for(let j=-40;j<=40;j+=10)part(x,y,220+j,9,2,2,0xfac156);
      }
      part(x,31,220,9,17,15,0xffb635);part(x,31,220,10,8,4,0x332332);
      assemble(bars);return bars;
    });
    const deck=new T.Group();scene.add(deck);deck.position.set(356,0,220);
    for(let i=0;i<8;i++)part(-4.5-9*i,0,0,8.7,2,88,i%2?0xa35a2e:0xdc8d48);
    for(const s of [-1,1]){
      part(-36,1,s*42,72,3,4,0x572f2c);
      part(-36,0,s*32,72,3,2,0x47333a);
      for(let j=0;j<8;j++)part(-4.5-9*j,1,s*32,2,2,2,0xffc16a);
    }
    assemble(deck);

    const signs=new T.Group();scene.add(signs);
    let lastMission,lastProgress;
    function stations(mission,progress){
      if(mission===lastMission && progress===lastProgress)return;
      lastMission=mission;lastProgress=progress;
      for(const o of signs.children){
        o.material.map?.dispose();o.material.dispose();
        if(o.isMesh)o.geometry.dispose();
      }
      signs.clear();
      view.targets(mission).forEach(([x,z,label],i)=>{
        const icon=view.canvas(128,128),c=icon.getContext('2d');
        c.translate(64,64);c.scale(2,2);
        view.token(c,label,i<progress,i===progress,mission.id==='castle-chests');
        const image=new T.CanvasTexture(icon);image.colorSpace=T.SRGBColorSpace;
        const sign=new T.Sprite(new T.SpriteMaterial({map:image,depthWrite:false,clippingPlanes:[cut]}));
        sign.scale.setScalar(i===progress?39:32);sign.position.set(x,36,z);signs.add(sign);
        const ring=new T.Mesh(new T.RingGeometry(goalRadius-4,goalRadius,40),
          new T.MeshBasicMaterial({color:i<progress?0x66ffc9:i===progress?0xffd24f:0xfff0bf}));
        ring.rotation.x=-Math.PI/2;ring.position.set(x,.5,z);signs.add(ring);
      });
    }
    const buffer=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(3*1600),3);
    buffer.setAttribute('position',points);
    const line=new T.Line(buffer,new T.LineBasicMaterial({color:0x732767}));
    line.frustumCulled=false;scene.add(line);
    return (ctx,w,h,pose,mission,trail,progress)=>{
      const dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
      cut.normal.set(dx,0,dy);cut.constant=21-pose.x*dx-pose.y*dy;
      updateRobot(pose);stations(mission,progress);
      const f=view.opening(pose,'bridge');
      deck.rotation.z=-(1-f)*Math.PI/2;
      secret.position.y=-52*view.opening(pose,'secret');
      gates[0].position.y=60*view.opening(pose,'entrance');
      gates[1].position.y=60*view.opening(pose,'keep');
      for(const gate of gates)gate.visible=gate.position.y<60;
      const n=Math.min(points.count,trail.length);
      for(let i=0;i<n;i++){
        const point=trail[trail.length-n+i];points.setXYZ(i,point.x,2.1,point.y);
      }
      points.needsUpdate=true;buffer.setDrawRange(0,n);
      camera.position.set(pose.x-84*dx,58,pose.y-84*dy);
      camera.lookAt(pose.x+55*dx,7,pose.y+55*dy);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.5,1200/w,800/h),rw=Math.round(w*scale),rh=Math.round(h*scale);
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      const sky=ctx.createLinearGradient(0,0,0,h*.23);
      sky.addColorStop(0,'#8ebbe0');sky.addColorStop(.52,'#f3c7ac');sky.addColorStop(1,'#ffe5b6');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      compass(ctx,w,pose,mission,progress);
    };
  }
  view.chase=(...args)=>{
    if(unavailable)return false;
    try{
      render??=createRenderer();
      render(...args);
      return true;
    }catch(error){
      unavailable=true;console.warn(error);return false;
    }
  };
})();
