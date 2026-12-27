import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

export function createTorsionMachine(host) {
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio || 1));
  host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-5,5,3,-3,.05,60);
  const orbit=new OrbitControls(camera,renderer.domElement);
  orbit.enablePan=false;orbit.minZoom=.65;orbit.maxZoom=4.5;
  const draw=()=>renderer.render(scene,camera);
  orbit.addEventListener('change',draw);
  renderer.domElement.addEventListener('thos-captura',draw);
  scene.add(new THREE.HemisphereLight(0xe4f8ff,0x8298ae,1.9));
  for(const [x,y,z,power] of [[5,7,5,2],[-3,2,-4,1.6]]) {
    const light=new THREE.DirectionalLight(0xffffff,power);
    light.position.set(x,y,z);scene.add(light);
  }
  const metal=(color,metalness=.46)=>new THREE.MeshStandardMaterial({color,metalness,roughness:.36,side:THREE.DoubleSide});
  const navy=metal(0x24465f),steel=metal(0xb9cbd4),dark=metal(0x0d293e),aqua=metal(0x1593a8),gold=metal(0xffad48);
  const plain=color=>new THREE.MeshBasicMaterial({color});
  const white=plain(0xf4fcff),yellow=plain(0xffbf54),cyan=plain(0x5ae2e9),purple=plain(0xe1b4ff);
  function group(parent=scene) {const g=new THREE.Group();parent.add(g);return g;}
  function mesh(parent,geo,mat,x=0,y=0,z=0) {
    const part=new THREE.Mesh(geo,mat);part.position.set(x,y,z);parent.add(part);return part;
  }
  const box=(parent,mat,w,h,d,...pos)=>mesh(parent,new THREE.BoxGeometry(w,h,d),mat,...pos);
  const tube=(parent,mat,r,len,x=0,open=false)=>{
    const part=mesh(parent,new THREE.CylinderGeometry(r,r,len,64,1,open),mat,x);
    part.rotation.z=-Math.PI/2;return part;
  };
  function face(parent,mat,r,inside,x) {
    const rim=mesh(parent,new THREE.RingGeometry(inside,r,80),mat,x);
    rim.rotation.y=Math.PI/2;return rim;
  }
  function ring(parent,mat,r,inside,len,x) {
    tube(parent,mat,r,len,x,true);
    tube(parent,dark,inside,len,x,true);
    for(const side of [-1,1]) face(parent,mat,r,inside,x+side*len/2);
  }
  const frame=group();
  box(frame,navy,8.85,.45,2.1,0,-1.92);
  box(frame,dark,8.54,.18,1.85,0,-2.2);
  box(frame,aqua,8.56,.075,.04,0,-1.95,1.06);
  for(const z of [-.59,.59]) box(frame,steel,8.52,.14,.3,0,-1.63,z);
  for(let i=-38;i<=38;i++) box(frame,steel,.016,i%5===0?.12:.055,.015,i*.11,-1.79,1.06);
  function torqueArrow(parent,side) {
    const g=group(parent),mat=side>0?yellow:cyan;
    const points=[];
    for(let i=0;i<=60;i++) {
      const a=side*(-1.25+2.55*i/60);
      points.push(new THREE.Vector3(0,1.32*Math.cos(a),1.32*Math.sin(a)));
    }
    const arc=new THREE.CatmullRomCurve3(points);
    mesh(g,new THREE.TubeGeometry(arc,60,.04,10,false),mat);
    const head=mesh(g,new THREE.ConeGeometry(.135,.34,20),mat);
    head.position.copy(arc.getPoint(1));
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),arc.getTangent(1));
    return g;
  }
  const ends=[-1,1].map(side=>{
    const stand=group(),rotor=group(stand),accent=side>0?gold:aqua;
    box(stand,navy,1.23,.22,1.86,0,-1.44);
    box(stand,steel,.9,.09,1.54,0,-1.28);
    box(stand,navy,.72,.68,1.22,0,-.96);
    box(stand,accent,.75,.1,1.24,0,-1.14);
    ring(stand,navy,1.05,.866,.5,0);
    ring(stand,steel,1.07,.875,.085,side*.26);
    ring(rotor,dark,.862,.68,.84,0);
    ring(rotor,accent,.85,.66,.085,-side*.445);
    ring(rotor,steel,.86,.66,.085,side*.445);
    const jaws=[];
    for(let i=0;i<6;i++) {
      const chuck=group(rotor);chuck.rotation.x=i*Math.PI/3;
      jaws.push(box(chuck,steel,1,.1,.218,0,.6));
      const bolt=tube(chuck,dark,.05,.04,side*.5);bolt.position.y=.767;
    }
    const index=group(rotor);
    box(index,side>0?yellow:cyan,.064,.47,.074,side*.54,.76);
    const initial=group(stand);
    box(initial,white,.035,.23,.035,side*.57,1.11);
    const peak=group(stand);
    box(peak,purple,.046,.33,.06,side*.56,1.12);
    for(let i=0;i<36;i++) {
      const tick=group(stand);tick.rotation.x=i*Math.PI/18;
      box(tick,white,.033,i%3===0?.125:.065,.018,side*.317,.979);
    }
    const arrow=torqueArrow(stand,side);arrow.position.x=-side*.56;
    return {side,stand,rotor,jaws,initial,peak,arrow};
  });
  const shell=group(),body=metal(0xb4c9d6),interior=metal(0x39556b);
  const guides=group();
  const stripes=[0,1,2,3].map(i=>{
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(81*3),3));
    const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:i?0x305b74:0xffffff}));
    line.frustumCulled=false;guides.add(line);return line;
  });
  const dots=Array.from({length:13},()=>mesh(guides,new THREE.SphereGeometry(.041,12,10),white));
  const bands=Array.from({length:5},()=>mesh(guides,new THREE.TorusGeometry(1,.018,8,56),dark));
  const datum=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineDashedMaterial({color:0xffcf80,dashSize:.14,gapSize:.085}));
  datum.visible=false;scene.add(datum);
  let current=null,span=0,radius=0,viewName='general';
  function configure(m) {
    current=m;
    span=2.85+3.46*Math.sqrt((m.L-40)/760);
    radius=.145+m.D*.0095;
    const inner=m.d/m.D*radius;
    for(const part of shell.children) part.geometry.dispose();
    shell.clear();
    body.color.set(({steel:0x91b8cb,aluminum:0xd9e3eb,copper:0xd58d5d,pvc:0x42b1a1})[m.id]);
    const length=span+2.22;
    tube(shell,body,radius,length,0,true);
    if(inner) tube(shell,interior,inner,length,0,true);
    for(const side of [-1,1]) face(shell,body,radius,inner,side*length/2);
    for(const {side,stand,jaws} of ends) {
      stand.position.x=side*(span/2+.51);
      for(const jaw of jaws) {jaw.scale.y=(.795-radius)*10;jaw.position.y=(.795+radius)/2;}
    }
    bands.forEach((v,i)=>{v.rotation.y=Math.PI/2;v.scale.setScalar(radius+.005);v.position.x=span*(i-2)/4;});
    datum.geometry.setFromPoints([-1,1].map(s=>new THREE.Vector3(s*span/2,radius+.06,0)));
    datum.geometry.computeBoundingSphere();datum.computeLineDistances();
    if(viewName==='end') aim();
  }
  function aim() {
    const axial=viewName==='end',cx=axial?span/2+.5:0;
    orbit.target.set(cx,axial?0:-.32,0);
    // Lateral inclou la bancada. Axial amplia la mordassa mòbil i el seu índex.
    camera.position.set(...(axial?[12,0,0]:viewName==='side'?[12,-.32,0]:
      viewName==='front'?[0,-.32,12]:[6,4.2,12]));
    camera.zoom=axial?2.05:1;
    camera.updateProjectionMatrix();orbit.update();
  }
  function view(name) {viewName=name;aim();resize();}
  function update({model:m,r,cycle},layers) {
    if(current!==m) configure(m);
    const maxTurn=(layers.zoom?135:m.maxAngle)*Math.PI/180;
    const angle=r.p*maxTurn;
    for(const {side,rotor,arrow,initial,peak} of ends) {
      rotor.rotation.x=side>0?angle:0;
      arrow.visible=layers.arrows && r.T>0 && (side>0 || (viewName!=='end' && viewName!=='side'));
      initial.visible=layers.initial;
      peak.visible=!!cycle && side>0;
      if(cycle) peak.rotation.x=cycle.start*maxTurn;
    }
    guides.visible=layers.marks;datum.visible=layers.initial;
    if(guides.visible) {
      stripes.forEach((line,i)=>{
        const positions=line.geometry.attributes.position;
        for(let j=0;j<=80;j++) {
          const t=j/80,a=t*angle+i*Math.PI/2;
          positions.setXYZ(j,(t-.5)*span,(radius+.008)*Math.cos(a),(radius+.008)*Math.sin(a));
        }
        positions.needsUpdate=true;
      });
      dots.forEach((dot,j)=>{
        const t=j/(dots.length-1);
        dot.position.set((t-.5)*span,radius*Math.cos(t*angle),radius*Math.sin(t*angle));
      });
    }
    draw();
  }
  const resize=()=>{
    const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);
    const width=viewName==='side'?2.25:viewName==='end'?3.2:4.98;
    const half=Math.max(2.85,width*h/w);
    Object.assign(camera,{top:half,bottom:-half,left:-half*w/h,right:half*w/h});
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
  };
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  window.addEventListener('pagehide',event=>{
    if(event.persisted) return;
    observer.disconnect();orbit.dispose();
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});renderer.dispose();
  });
  return {view,update};
}
