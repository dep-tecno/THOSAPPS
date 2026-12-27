import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

export function createHardnessMachine(host) {
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio || 1));
  host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-4,4,3,-3,.05,60);
  const orbit=new OrbitControls(camera,renderer.domElement);
  orbit.enablePan=false;orbit.minZoom=.65;orbit.maxZoom=4.5;
  orbit.minPolarAngle=.1;orbit.maxPolarAngle=Math.PI*.7;
  const draw=()=>renderer.render(scene,camera);
  orbit.addEventListener('change',draw);
  renderer.domElement.addEventListener('thos-captura',draw);
  scene.add(new THREE.HemisphereLight(0xe4f8ff,0x8298ae,1.9));
  for(const [x,y,z,power] of [[4,7,5,2],[-3,2,-4,1.6]]) {
    const light=new THREE.DirectionalLight(0xffffff,power);
    light.position.set(x,y,z);scene.add(light);
  }
  const metal=(color,metalness=.46)=>new THREE.MeshStandardMaterial({color,metalness,roughness:.36,side:THREE.DoubleSide});
  const navy=metal(0x22445a),steel=metal(0xb9cbd4),dark=metal(0x0f293c),aqua=metal(0x1593a8),gold=metal(0xffaf52);
  const flat=color=>new THREE.MeshBasicMaterial({color});
  function group(parent=scene) {const g=new THREE.Group();parent.add(g);return g;}
  function mesh(parent,geo,mat,x=0,y=0,z=0) {
    const part=new THREE.Mesh(geo,mat);part.position.set(x,y,z);parent.add(part);return part;
  }
  const box=(parent,mat,w,h,d,...pos)=>mesh(parent,new THREE.BoxGeometry(w,h,d),mat,...pos);
  const cylinder=(parent,mat,r,len,...pos)=>mesh(parent,new THREE.CylinderGeometry(r,r,len,64),mat,...pos);
  const frame=group();
  box(frame,navy,5.55,.48,3.55,0,-1.92,-.38);
  box(frame,aqua,5.38,.07,.03,0,-1.92,1.41);
  for(const x of [-2.25,2.25]) for(const z of [-1.6,.95]) cylinder(frame,dark,.24,.14,x,-2.23,z);
  box(frame,navy,2.86,4.95,.73,0,.68,-1.95);
  box(frame,aqua,2.6,4.6,.06,0,.65,-1.55);
  for(const s of [-1,1]) {
    cylinder(frame,steel,.14,4.6,2.3*s,.55,-1.42);
    cylinder(frame,aqua,.23,.45,2.3*s,-1.45,-1.42);
  }
  box(frame,navy,5.44,.55,3.42,0,2.97,-.38);
  box(frame,aqua,5.22,.065,.035,0,2.92,1.34);
  cylinder(frame,dark,.62,.34,0,2.57);
  cylinder(frame,steel,.51,.1,0,2.38);
  cylinder(frame,steel,1.08,.54,0,-1.44);
  for(let i=0;i<5;i++) cylinder(frame,dark,1.10,.038,0,-1.61+i*.09);
  cylinder(frame,navy,1.99,.23,0,-1.07);
  cylinder(frame,steel,2.02,.105,0,-.8975);
  const head=group(),rod=cylinder(scene,steel,.335,1);
  const tipRadius=.68;
  const ball=mesh(head,new THREE.SphereGeometry(tipRadius,64,40),metal(0xe8ecf5,.75),0,tipRadius);
  const diamond=mesh(head,new THREE.ConeGeometry(.68,.68/(Math.SQRT2*Math.tan(68*Math.PI/180)),4),metal(0x96def5,.22));
  diamond.rotation.x=Math.PI;diamond.position.y=.68/(2*Math.SQRT2*Math.tan(68*Math.PI/180));
  const cone=mesh(head,new THREE.ConeGeometry(.55,.55/Math.sqrt(3),64),metal(0xb0e3fa,.24));
  cone.rotation.x=Math.PI;cone.position.y=.55/(2*Math.sqrt(3));
  const probe=mesh(head,new THREE.ConeGeometry(.42,.82,32),gold);
  probe.rotation.x=Math.PI;probe.position.y=.41;
  const mount=group(head);
  cylinder(mount,gold,.52,.16,0,.08);
  cylinder(mount,navy,.56,.27,0,.295);
  cylinder(mount,steel,.45,.15,0,.50);
  const references=group(),arrow=group(references);
  const amber=flat(0xffb453);
  cylinder(arrow,amber,.038,.72,0,.65);
  const arrowhead=mesh(arrow,new THREE.ConeGeometry(.13,.3,18),amber,0,.15);
  arrowhead.rotation.x=Math.PI;
  const datum=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.92,0,0),new THREE.Vector3(1.92,0,0)]),
    new THREE.LineDashedMaterial({color:0xffe6aa,dashSize:.14,gapSize:.07,depthTest:false}));
  datum.computeLineDistances();datum.renderOrder=5;
  const level=box(references,flat(0xffb659),.68,.016,.02,0,0,1.24);
  const zero=box(references,flat(0xd5a3ff),1,.018,.02,0,0,1.25);
  references.add(datum);
  // Malla de la placa. El primer tram descriu la cavitat i el segon
  // uneix la seva vora amb el perímetre rectangular. El tall tanca la cara.
  const plate=group(),surface=metal(0xb3cad5,.35),inside=metal(0x7895a4,.25);
  const n=96,steps=14,cols=steps+3;
  function sheet(count,indices,mat) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3));
    geo.setIndex(indices);const part=mesh(plate,geo,mat);part.frustumCulled=false;return part;
  }
  function strip(rows,cols) {
    const indices=[];
    for(let i=0;i<rows-1;i++) for(let j=0;j<cols-1;j++){
      const a=i*cols+j,b=a+cols;indices.push(a,b,a+1,b,b+1,a+1);
    }
    return indices;
  }
  const top=sheet((n+1)*cols,strip(n+1,cols),surface);
  const face=sheet(4*cols,strip(2*cols,2),inside);
  function shape(m,h,cut) {
    const positions=top.geometry.attributes.position,front=face.geometry.attributes.position;
    const round=m.hb||m.rb;
    const extent=round?Math.sqrt(Math.max(0,2*tipRadius*h-h*h)):
      h*(m.hv?Math.SQRT2*Math.tan(68*Math.PI/180):m.probe?.42/.82:Math.sqrt(3));
    for(let i=0;i<=n;i++) {
      const angle=-Math.PI*i/n*(cut?1:2),co=Math.cos(angle),si=Math.sin(angle);
      const f=m.hv?1/(Math.abs(co)+Math.abs(si)):1;
      const edge=1.76/Math.max(Math.abs(co),Math.abs(si));
      for(let j=0;j<cols;j++){
        const t=Math.min(1,j/steps),rad=j>steps?edge:extent*t*f;
        const y=j===cols-1?-.845:j>=steps?0:round?tipRadius-h-Math.sqrt(Math.max(0,tipRadius**2-rad**2)):h*(t-1);
        positions.setXYZ(i*cols+j,rad*co,y,rad*si);
      }
    }
    positions.needsUpdate=true;top.geometry.computeVertexNormals();
    face.visible=cut;
    if(cut) {
      // Una tira per sota de tot el perfil, d'esquerra a dreta.
      for(let i=0;i<2*cols;i++){
        const src=i<cols?n*cols+cols-1-i:i-cols;
        const x=positions.getX(src),y=positions.getY(src);
        front.setXYZ(i*2,x,y,0);front.setXYZ(i*2+1,x,-.845,0);
      }
      front.needsUpdate=true;face.geometry.computeVertexNormals();
    }
  }
  let current=null,side=false;
  function update({model:m,r},layers) {
    if(current!==m) {
      current=m;
      const color=({steel:0x9db5c4,aluminum:0xd9e1e6,copper:0xd58d5d,pvc:0x49b29e,tempered:0x7294b1,toolsteel:0x667488})[m.id];
      surface.color.set(color);inside.color.set(color).multiplyScalar(.66);
      ball.visible=m.hb||m.rb;diamond.visible=m.hv;cone.visible=m.method==='rc';probe.visible=m.probe;
      mount.position.y=ball.visible?.98:m.hv?2*diamond.position.y:m.probe?.82:2*cone.position.y;
    }
    const max=m.probe?.54:m.hb?Math.min(.55,4*m.peak/m.D):m.hv?Math.min(.178,.065+.65*m.peak):m.rb?.48:.29;
    const h=max*r.h/m.peak;
    shape(m,h,layers.cut);
    head.position.y=-h+(m.optical && r.p===1?.58:0);
    const start=head.position.y+mount.position.y+.54;
    rod.position.y=(start+2.42)/2;rod.scale.y=2.42-start;
    datum.visible=level.visible=layers.datum;level.position.y=-h;
    zero.visible=m.rock&&r.p>=.2&&layers.datum;zero.position.y=-max*m.h0/m.peak;
    arrow.visible=layers.force && r.F>0;
    arrow.position.set(0,head.position.y+.15,.89);arrow.scale.y=.35+1.12*r.F/m.Fmax;
    draw();
  }
  function view(name) {
    const detail=name==='detail',front=name==='front';
    side=name==='side';
    // El pla de tall ha de passar pel penetrador i mirar cap a la càmera.
    plate.rotation.y=references.rotation.y=side?Math.PI/2:0;
    camera.position.set(...(side?[12,.42,0]:front?[0,.42,12]:detail?[3,3.4,11]:[5,4.45,12]));
    orbit.target.set(0,detail?.1:.42,0);camera.zoom=detail?2:1;
    orbit.update();resize();
  }
  const resize=()=>{
    const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1),half=Math.max(3.58,(side?2.58:3.64)*h/w);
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
