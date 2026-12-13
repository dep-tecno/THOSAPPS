(() => {
  const view=window.drawingView;
  function build(){
    const T=window.THREE,gl=new T.WebGLRenderer({antialias:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,1,1900);
    scene.background=new T.Color('#dceafa');
    scene.fog=new T.Fog('#f4e3d5',480,1480);
    scene.add(new T.HemisphereLight(0xfffaf4,0xc0c6d9,1.95));
    const key=new T.DirectionalLight(0xffedd7,2.1);
    key.position.set(-260,440,120);scene.add(key);
    const mats=new Map(),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,24);
    function solid(parent,geo,x,y,z,w,h,d,color){
      if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}));
      const mesh=new T.Mesh(geo,mats.get(color));
      mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
    }
    const box=(p,x,y,z,w,h,d,col)=>solid(p,cube,x,y,z,w,h,d,col);
    const cyl=(p,x,y,z,r,h,col)=>solid(p,tube,x,y,z,r*2,h,r*2,col);
    const updateRobot=window.createEdison3D(T,scene,box,cyl);
    // The paper is shared with the plan. Repaint only when a mark or the actual trail changes.
    const paper=view.canvas(960,660),c=paper.getContext('2d');c.scale(1.5,1.5);
    const texture=new T.CanvasTexture(paper);texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=Math.min(4,gl.capabilities?.getMaxAnisotropy()??1);
    const floor=new T.Mesh(new T.PlaneGeometry(640,440),new T.MeshBasicMaterial({map:texture}));
    floor.rotation.x=-Math.PI/2;floor.position.set(320,0,220);scene.add(floor);
    box(scene,320,-14,220,1280,26,1060,0xd39863);
    for(let i=0;i<11;i++)box(scene,320,-1.2,i*96-250,1278,.8,2,0xa36e45);
    const palette=view.colors;
    const cone=new T.ConeGeometry(1,1,6);
    // Props sit beyond the usable mat and outside the camera's travel.
    for(let i=0;i<4;i++){
      const side=new T.Group();scene.add(side);side.position.set(320,0,220);side.rotation.y=i*Math.PI/2;
      const back=i%2?-595:-495;
      box(side,0,186,back,1200,410,12,i%2?0xaaceda:0xf9dfc5);
      box(side,0,12,back+7,1200,26,5,0x446182);
      const at=back+87;
      for(let j=0;j<3;j++){
        const x=-130+j*130;
        box(side,x,117,back+10,105,141,7,0x304364);
        box(side,x,117,back+15,95,131,5,0xfffff5);
        cyl(side,x-9,137,back+19,30,3,palette[(i+j)%6]).rotation.x=Math.PI/2;
        box(side,x+8,100,back+22,50,50,2,palette[(i+j+3)%6]).rotation.z=Math.PI/4;
        box(side,x,72,back+24,78,6,2,0x243958);
      }
      const x=-247;
      cyl(side,x,39,at,43,78,0x274665);cyl(side,x,79,at,45,7,0x57aeae);
      palette.forEach((col,j)=>{
        const pen=new T.Group();side.add(pen);
        pen.position.set(x+(j-2.5)*10,60,at+(j%2?12:-12));pen.rotation.z=(2.5-j)*.135;
        const h=82+j%3*15;
        cyl(pen,0,h/2,0,8,h,col);
        solid(pen,cone,0,h+10,0,8,21,8,0xffd294);
        solid(pen,cone,0,h+20,0,3.8,10,3.8,col);
      });
      for(let j=0;j<3;j++){
        const px=198+56*j,h=j===1?73:46;
        cyl(side,px,h/2,at,26,h,palette[(i+j)%6]);
        cyl(side,px,h+3,at,27,6,0xfffaf4);
        cyl(side,px,h+7,at,23,3,palette[(i+j)%6]);
      }
    }
    let previous;
    return (ctx,w,h,pose,m,trail,progress)=>{
      const last=trail.at(-1);
      if(!previous||previous.m!==m||previous.progress!==progress||previous.last!==last){
        view.top(c,view.board,m,progress);
        view.ink(c,trail,pose);
        texture.needsUpdate=true;
        previous={m,progress,last};
      }
      updateRobot(pose);
      const dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
      camera.position.set(pose.x-95*dx,64,pose.y-95*dy);
      camera.lookAt(pose.x+55*dx,6,pose.y+55*dy);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      const scale=Math.min(1.4,1120/w,740/h);
      const rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
      if(gl.domElement.width!==rw||gl.domElement.height!==rh)gl.setSize(rw,rh,false);
      gl.render(scene,camera);ctx.drawImage(gl.domElement,0,0,w,h);
      if(m && progress<m.route.length){
        const [x,y,n]=m.route[progress],distance=Math.round(Math.hypot(x-pose.x,y-pose.y)/window.robotModel.pixelsPerCm);
        ctx.save();ctx.translate(84,26);ctx.beginPath();ctx.roundRect(-74,-18,148,36,18);
        ctx.fillStyle='#192e4eeb';ctx.fill();ctx.font='bold 14px system-ui';ctx.textBaseline='middle';
        ctx.fillStyle='white';ctx.fillText('Punt '+n+' · '+distance+' cm',-60,1);
        ctx.translate(54,0);ctx.rotate(Math.atan2(y-pose.y,x-pose.x)-pose.angle-Math.PI/2);
        ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-8,-8);ctx.lineTo(-4,0);ctx.lineTo(-8,8);
        ctx.fillStyle='#ffcb32';ctx.fill();ctx.restore();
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
