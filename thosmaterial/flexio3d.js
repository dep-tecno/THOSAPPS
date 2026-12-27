import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

export function createBendingMachine(host) {
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio || 1));
  host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-4,4,3,-3,.05,60);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false;controls.minZoom=.65;controls.maxZoom=3.5;
  controls.minPolarAngle=.16;controls.maxPolarAngle=Math.PI-.16;
  const draw=()=>renderer.render(scene,camera);
  controls.addEventListener('change',draw);
  renderer.domElement.addEventListener('thos-captura',draw);
  scene.add(new THREE.HemisphereLight(0xe4f8ff,0x8298ae,1.9));
  for(const [x,y,z,power] of [[4,7,5,2],[-3,2,-4,1.6]]) {
    const light=new THREE.DirectionalLight(0xffffff,power);
    light.position.set(x,y,z);scene.add(light);
  }
  const metal=(color,metalness=.46)=>new THREE.MeshStandardMaterial({color,metalness,roughness:.36});
  const navy=metal(0x22445a),steel=metal(0xb9cbd4),dark=metal(0x122d40),aqua=metal(0x1593a8),gold=metal(0xffb159);
  function group(parent=scene) {const g=new THREE.Group();parent.add(g);return g;}
  function mesh(geo,mat,parent,x=0,y=0,z=0) {
    const part=new THREE.Mesh(geo,mat);part.position.set(x,y,z);parent.add(part);return part;
  }
  const box=(parent,mat,w,h,d,...pos)=>mesh(new THREE.BoxGeometry(w,h,d),mat,parent,...pos);
  const cylinder=(parent,mat,r,len,...pos)=>mesh(new THREE.CylinderGeometry(r,r,len,36),mat,parent,...pos);
  function roller(parent,mat,r,len,x,y,z) {
    const obj=cylinder(parent,mat,r,len,x,y,z);obj.rotation.x=Math.PI/2;return obj;
  }
  // Bastidor, rail graduat i carros dels dos recolzaments.
  const frame=group();
  box(frame,navy,8.35,.46,1.82,0,-1.47,0);
  box(frame,dark,8.1,.12,1.62,0,-1.74,0);
  box(frame,steel,7.84,.12,1.26,0,-1.18,0);
  box(frame,aqua,7.96,.07,.04,0,-1.5,.92);
  for(let i=-38;i<=38;i++) box(frame,steel,.016,i%5===0?.12:.055,.015,i*.1,-1.33,.92);
  for(const side of [-1,1]) {
    cylinder(frame,steel,.105,4.55,side*3.82,.82,-.54);
    for(const y of [-.98,2.77]) cylinder(frame,aqua,.22,.35,side*3.82,y,-.54);
    for(const z of [-.52,.52]) cylinder(frame,dark,.19,.18,side*3.58,-1.84,z);
  }
  box(frame,navy,8.32,.42,1.54,0,3,-.24);
  box(frame,aqua,8,.055,.05,0,2.92,.55);
  cylinder(frame,dark,.37,.45,0,2.62,0);
  cylinder(frame,steel,.27,.15,0,2.36,0);
  const supports=[-1,1].map(side=>{
    const g=group();
    box(g,navy,1.05,.22,1.48,0,-1.01,0);
    box(g,steel,.76,.12,1.23,0,-.84,0);
    box(g,aqua,.48,.56,1.08,0,-.51,0);
    roller(g,steel,.2,1.55,0,0,0);
    for(const z of [-.79,.79]){
      roller(g,dark,.135,.05,0,0,z);roller(g,aqua,.075,.07,0,0,z);
    }
    box(g,navy,.56,.14,1.18,0,-.25,0);
    return {side,g};
  });
  const nose=group();
  roller(nose,gold,.19,1.52,0,.19,0);
  roller(nose,dark,.093,.05,0,.19,.77);
  box(nose,navy,.58,.2,1.24,0,.45,0);
  const rod=cylinder(scene,steel,.17,1);
  function arrow(color,down=false) {
    const g=group(),mat=new THREE.MeshBasicMaterial({color});
    cylinder(g,mat,.035,.71,0,-.625,0);
    mesh(new THREE.ConeGeometry(.12,.29,20),mat,g,0,-.145,0);
    if(down) g.rotation.z=Math.PI;
    return g;
  }
  const load=arrow(0xffb459,true),reactions=[arrow(0x78edeb),arrow(0x78edeb)];
  function guide(color,count,dashed=false) {
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3));
    const mat=dashed?new THREE.LineDashedMaterial({color,dashSize:.101,gapSize:.064}):new THREE.LineBasicMaterial({color});
    const line=new THREE.Line(geom,mat);line.frustumCulled=false;scene.add(line);
    return line;
  }
  const axis=guide(0xfff3bb,97,true),outline=guide(0xe1fafc,5,true),from=guide(0xd7acff,2,true);
  const cursor=box(scene,new THREE.MeshBasicMaterial({color:0xffdd70}),.042,1,.026);
  function setLine(line,pts) {
    const a=line.geometry.attributes.position;
    pts.forEach((v,i)=>a.setXYZ(i,...v));a.needsUpdate=true;
    if(line.material.isLineDashedMaterial) line.computeLineDistances();
  }
  const geom=new THREE.BoxGeometry(1,1,1,96,10,1);
  const {position}=geom.attributes;
  const original=position.clone(),colors=new THREE.BufferAttribute(new Float32Array(position.count*3),3);
  geom.setAttribute('color',colors);
  const beam=mesh(geom,new THREE.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.47}),scene);
  beam.frustumCulled=false;
  const neutral=new THREE.Color(0xe2ebe6),upper=new THREE.Color(0xe45232),lower=new THREE.Color(0x168eda);
  const pigment=new THREE.Color();
  let selected='general',lastState=null;
  function view(name) {
    selected=name;
    camera.position.set(...(name==='general'?[4.4,4.5,12]:name==='detail'?[2,1.25,12]:
      name==='side'?[12,.62,0]:[0,.62,12]));
    controls.target.set(0,name==='detail'?.25:.62,0);
    camera.zoom=name==='detail'?1.68:1;controls.update();resize();
    if(lastState) update(...lastState);
    draw();
  }
  function update(data,layers,t) {
    lastState=[data,layers,t];
    const {model:m,r,cycle}=data;
    const span=3.5+3.12*Math.sqrt((m.L-40)/760);
    const zScale=.017+.15/Math.max(m.b,m.h),b=m.b*zScale,h=m.h*zScale;
    const sag=1.04*r.p,base=.2+h/2;
    const slope=3*sag/span;
    const y0=base*Math.sqrt(1+slope*slope);
    // Perfil elàstic simètric de tres punts, amb prolongació tangent
    // als voladissos. Després d'A només representa la forma qualitativa.
    function profile(u) {
      const q=Math.min(u,1-u),side=u<.5?-1:1;
      const f=q<0?3*q:q*(3-4*q*q);
      const a=Math.atan(side*slope*(1-4*Math.max(q,0)**2));
      return [(u-.5)*span,y0-sag*f,a];
    }
    const extra=.36/span;
    const baseColor=new THREE.Color(({steel:0xb8cdda,aluminum:0xe4e7e9,copper:0xd38758,pvc:0x58b89e})[m.id]);
    for(let i=0;i<position.count;i++) {
      const u=.5+original.getX(i)*(1+2*extra),v=original.getY(i);
      const [x,y,a]=profile(u);
      position.setXYZ(i,x-h*v*Math.sin(a),y+h*v*Math.cos(a),b*original.getZ(i));
      const intensity=Math.max(0,1-Math.abs(2*u-1))*Math.min(1,r.F/m.Fy);
      pigment.copy(baseColor);
      if(layers.fibres && intensity>0) pigment.lerp(neutral,.48).lerp(v>0?upper:lower,Math.min(1,2*Math.abs(v)*Math.sqrt(intensity)));
      colors.setXYZ(i,pigment.r,pigment.g,pigment.b);
    }
    colors.needsUpdate=position.needsUpdate=true;geom.computeVertexNormals();
    const z=b/2+.02,edge=span/2+.36;
    axis.visible=layers.axis;
    if(axis.visible) setLine(axis,Array.from({length:97},(_,i)=>{const [x,y]=profile(i/96);return [x,y,z];}));
    outline.visible=layers.outline;
    if(outline.visible) setLine(outline,[[-edge,.2,z],[edge,.2,z],[edge,.2+h,z],[-edge,.2+h,z],[-edge,.2,z]]);
    from.visible=!!cycle;
    if(cycle) {
      const y=base+h/2-1.04*cycle.start+base*(Math.sqrt(1+(3*1.04*cycle.start/span)**2)-1);
      setLine(from,[[-.9,y,.84],[.9,y,.84]]);
    }
    const [sx,sy,angle]=profile(t);
    cursor.position.set(sx,sy,z+.02);cursor.rotation.z=angle;cursor.scale.y=h+.15;
    nose.position.y=y0-sag+h/2;
    const end=nose.position.y+.54;
    rod.position.y=(end+2.36)/2;rod.scale.y=2.36-end;
    const amplitude=r.F/m.maxF;
    load.visible=layers.forces && r.F>0;
    // De perfil les dues reaccions coincideixen. Separem la càrrega de la seva projecció.
    load.position.set(0,nose.position.y+.1,selected==='side'?-1.07:.93);load.scale.y=.35+.95*amplitude;
    supports.forEach(({side,g},i)=>{
      const x=side*span/2;
      g.position.x=x;const arrow=reactions[i];arrow.visible=load.visible;
      arrow.position.set(x,.16,.92);arrow.scale.y=.175+.475*amplitude;
    });
    frame.visible=selected!=='detail';
    draw();
  }
  const resize=()=>{
    const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);
    const half=Math.max(3.14,(selected==='side'?1.55:4.75)*h/w);
    Object.assign(camera,{top:half,bottom:-half,left:-half*w/h,right:half*w/h});
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
  };
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  window.addEventListener('pagehide',event=>{
    if(event.persisted) return;
    observer.disconnect();controls.dispose();
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});renderer.dispose();
  },{once:true});
  return {view,update};
}
