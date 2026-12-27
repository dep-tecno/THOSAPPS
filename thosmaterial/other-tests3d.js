import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

export function createImpactMachine(host) {
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio || 1));
  host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-5,5,4,-4,.05,80);
  const orbit=new OrbitControls(camera,renderer.domElement);
  orbit.enablePan=false;orbit.minZoom=.65;orbit.maxZoom=6;
  orbit.minPolarAngle=.08;orbit.maxPolarAngle=Math.PI*.62;
  const draw=()=>renderer.render(scene,camera);
  orbit.addEventListener('change',draw);
  renderer.domElement.addEventListener('thos-captura',draw);
  scene.add(new THREE.HemisphereLight(0xe4f8ff,0x8298ae,1.9));
  for(const [x,y,z,power] of [[4,7,5,2],[-3,2,-4,1.6]]) {
    const light=new THREE.DirectionalLight(0xffffff,power);
    light.position.set(x,y,z);scene.add(light);
  }
  const metal=(color,metalness=.46)=>new THREE.MeshStandardMaterial({color,metalness,roughness:.36,side:THREE.DoubleSide});
  const navy=metal(0x22445a),steel=metal(0xb9cbd4),dark=metal(0x102738),aqua=metal(0x1593a8),gold=metal(0xffaf52);
  const flat=color=>new THREE.MeshBasicMaterial({color});
  const white=flat(0xf4fcff),yellow=flat(0xffc15e),mint=flat(0x6eedcd);
  function group(parent=scene) {const g=new THREE.Group();parent.add(g);return g;}
  function mesh(parent,geo,mat,x=0,y=0,z=0) {
    const part=new THREE.Mesh(geo,mat);part.position.set(x,y,z);parent.add(part);return part;
  }
  const box=(parent,mat,w,h,d,...pos)=>mesh(parent,new THREE.BoxGeometry(w,h,d),mat,...pos);
  function axle(parent,mat,r,len,...pos) {
    const obj=mesh(parent,new THREE.CylinderGeometry(r,r,len,64),mat,...pos);
    obj.rotation.x=Math.PI/2;return obj;
  }
  const line=(color,dashed=false)=>{
    const mat=dashed?new THREE.LineDashedMaterial({color,dashSize:.102,gapSize:.069}):new THREE.LineBasicMaterial({color});
    const l=new THREE.Line(new THREE.BufferGeometry(),mat);l.visible=false;scene.add(l);return l;
  };
  function path(l,points) {
    l.geometry.setFromPoints(points.map(([x,y,z])=>new THREE.Vector3(x,y,z)));
    l.geometry.computeBoundingSphere();
    if(l.material.isLineDashedMaterial) l.computeLineDistances();
  }
  const arc=line(0x7dc7dc,true),startLine=line(0x76e1cc,true),endLine=line(0xffbf67,true),vertical=line(0xb9cfdd,true);
  box(scene,navy,7.56,.42,3.8,0,-1.36,-.24);
  box(scene,dark,7.25,.12,3.65,0,-1.62,-.24);
  box(scene,aqua,7.24,.065,.04,0,-1.36,1.67);
  const support=group();
  for(const side of [-1,1]) {
    const z=side*.84;
    box(support,navy,1.24,.55,.72,.28,0,z);
    box(support,steel,.94,.13,.62,.27,.325,z);
    box(support,dark,.52,.52,.48,.68,.622,z);
    box(support,steel,.12,.43,.48,.48,.617,z);
    box(support,aqua,1.28,.115,.77,.28,-.29,z);
    mesh(support,new THREE.CylinderGeometry(.065,.065,.03,12),dark,-.16,.398,z);
  }
  const tower=box(scene,navy,.56,1,.65,0,0,-1.86);
  const rail=box(scene,aqua,.28,1,.07,0,0,-1.495);
  const hub=group();
  axle(hub,navy,.47,1.65,0,0,-1.04);
  axle(hub,steel,.34,1.38,0,0,-.29);
  axle(hub,dark,.25,.08,0,0,.435);
  axle(hub,aqua,.115,.1,0,0,.49);
  for(let i=-15;i<=15;i++){
    const tick=group(hub);tick.rotation.z=i*Math.PI/18;
    box(tick,i%3?steel:white,.018,i%3?.07:.14,.025,0,-.68,-.68);
  }
  const pivot=group(),arm=box(pivot,steel,.175,1,.19),stripe=box(pivot,dark,.068,1,.02);
  box(pivot,yellow,.034,.45,.04,0,-.465,.32);
  const hammer=group(pivot);
  box(hammer,navy,.61,.64,.59,-.41);
  box(hammer,gold,.52,.51,.63,-.42);
  box(hammer,steel,.095,.34,.48,-.092);
  box(hammer,yellow,.048,.12,.45,-.023);
  axle(hammer,dark,.115,.68,-.4,0,0);
  axle(hammer,steel,.068,.712,-.4,0,0);
  const velocity=group(pivot);
  box(velocity,mint,.8,.046,.048,.4);
  const arrow=mesh(velocity,new THREE.ConeGeometry(.102,.24,16),mint,.91);
  arrow.rotation.z=-Math.PI/2;
  const specimen=group(),material=metal(0xb6cfda,.27);
  const halves=[];
  const rad=Math.PI/180;
  let current=null,viewName='general',radius=3.65;
  function configure(m) {
    current=m;
    radius=2.55+1.1*m.cfg.length;
    hub.position.y=radius;
    tower.scale.y=radius+1.52;tower.position.y=radius/2-.39;
    rail.scale.y=radius+1;rail.position.y=radius/2-.56;
    arm.scale.y=stripe.scale.y=radius;
    arm.position.set(-.175,-radius/2,0);arm.rotation.z=-Math.atan(.35/radius);
    stripe.position.set(-.175,-radius/2,.103);stripe.rotation.z=arm.rotation.z;
    hammer.position.y=-radius;
    velocity.position.set(0,-radius+.55,.43);
    const start=m.cfg.alpha;
    const curve=Array.from({length:141},(_,i)=>{
      const a=(-start+2*start*i/140)*rad;
      return [radius*Math.sin(a),radius*(1-Math.cos(a)),-.37];
    });
    path(arc,curve);path(vertical,[[0,0,-.4],[0,radius,-.4]]);
    path(startLine,[[-4.22,curve[0][1],-.36],[0,curve[0][1],-.36]]);
    const finalH=radius*(1-Math.cos(m.beta*rad));
    path(endLine,[[0,finalH,-.34],[m.rebound?-4.22:4.22,finalH,-.34]]);
    for(const child of halves) child.part.geometry.dispose();
    specimen.clear();halves.length=0;
    const thickness=m.cfg.width*.042,depth=m.cfg.notch*.042;
    support.position.y=-.39-thickness/2;
    material.color.set(m.sample.color);
    for(const side of [-1,1]) {
      // Vista en planta. L'aresta percutora arriba per −x. L'entalla
      // està a la cara oposada, a x = 0,42. Les meitats s'uneixen a z = 0.
      const outline=new THREE.Shape();
      outline.moveTo(0,0);outline.lineTo(.42-depth,0);
      outline.lineTo(.42,side*depth*Math.tan(Math.PI/8));
      outline.lineTo(.42,side*1.155);outline.lineTo(0,side*1.155);outline.closePath();
      const geo=new THREE.ExtrudeGeometry(outline,{depth:thickness,bevelEnabled:false});
      geo.rotateX(Math.PI/2);geo.translate(0,thickness/2,0);
      const part=mesh(specimen,geo,material);
      halves.push({part,side,original:geo.attributes.position.clone()});
    }
    aim();
  }
  function update({model:m,r},layers) {
    if(current!==m) configure(m);
    const q=r.q,frac=m.broken?Math.max(0,(q-.58)/.42):0;
    const bend=m.empty?0:m.rebound?.105*Math.sin(Math.PI*q):.108*Math.min(1,q/.58);
    pivot.position.set(0,radius,0);
    pivot.rotation.z=r.angle*rad+(bend/radius)*(1-frac);
    velocity.visible=layers.arrow && r.speed>.02;
    velocity.rotation.z=m.rebound && q>.5?Math.PI:0;
    velocity.scale.x=.3+Math.min(1,r.speed/7);
    arc.visible=vertical.visible=layers.arc;
    startLine.visible=layers.levels;endLine.visible=layers.levels && r.p>=.52;
    specimen.visible=!m.empty;
    const flight=frac*.35+Math.max(0,r.p-.52)*7;
    for(const {part,side,original} of halves) {
      const pos=part.geometry.attributes.position;
      for(let j=0;j<pos.count;j++) {
        const t=Math.max(0,1-Math.abs(original.getZ(j))/.84);
        pos.setX(j,original.getX(j)+bend*t*t);
      }
      pos.needsUpdate=true;part.geometry.computeVertexNormals();
      if(m.broken) {
        part.rotation.y=-side*Math.min(1.38,flight*2.7);
        part.rotation.z=flight*.64;
        part.position.set(flight*2.85,-1.75*flight**2,side*.26*flight);
        part.visible=flight<.77;
      } else {
        part.rotation.set(0,0,0);part.position.set(0,0,0);part.visible=true;
      }
    }
    draw();
  }
  function aim() {
    const detail=viewName==='detail',front=viewName==='front',side=viewName==='side';
    const center=radius*.69;
    camera.position.set(...(detail?[-2.2,12,4.35]:side?[14,center,0]:front?[0,center,14]:[4,center+3.1,14]));
    orbit.target.set(...(detail?[.25,0,0]:[0,center,0]));
    // Només canviem l'orientació de les guies horitzontals. La trajectòria
    // i la velocitat mantenen la direcció física del moviment del pèndol.
    for(const level of [startLine,endLine]) {
      level.rotation.y=side?Math.PI/2:0;
      level.scale.x=side?.57:1;
    }
    camera.zoom=detail?3.12:1;
    camera.updateProjectionMatrix();orbit.update();
  }
  function view(name){viewName=name;aim();resize();}
  const resize=()=>{
    const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1),half=Math.max(5.85,(viewName==='side'?2.75:5.25)*h/w);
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
