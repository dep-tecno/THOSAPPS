// El fitxer local també es pot obrir directament sense servidor de mòduls.
async function initSpecimen3D(){
const [THREE,{OrbitControls}]=await Promise.all([
 import('three'),import('three/addons/controls/OrbitControls.js')
]);

const host=document.getElementById('specimen3d');
if(!host)throw new Error('No hi ha contenidor 3D');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x17384a);
const camera=new THREE.PerspectiveCamera(38,1,.1,100);
camera.position.set(5,3.3,7.8);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);
const orbit=new OrbitControls(camera,renderer.domElement);
orbit.enableDamping=true;orbit.minDistance=3.3;orbit.maxDistance=13;orbit.target.set(0,0,0);
scene.add(new THREE.HemisphereLight(0xffffff,0x446579,2.5));
const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(3,7,6);scene.add(light);
const steel=new THREE.MeshStandardMaterial({color:0x54c7d6,metalness:.65,roughness:.32,side:THREE.DoubleSide});
const jaws=new THREE.MeshStandardMaterial({color:0x8ca4b1,metalness:.75,roughness:.32});
const detail=new THREE.MeshStandardMaterial({color:0x344f60,metalness:.65,roughness:.4});
function cylinder(r,h,mat){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,40),mat);return o;}
const upper=new THREE.Group(),lower=new THREE.Group();scene.add(upper,lower);
for(const g of [upper,lower]){
 const clamp=new THREE.Mesh(new THREE.BoxGeometry(1.5,.38,1.1),jaws);g.add(clamp);
 for(const x of [-.42,.42]){const jaw=new THREE.Mesh(new THREE.BoxGeometry(.30,.5,.83),detail);jaw.position.set(x,0,0);g.add(jaw);}
}
const body=new THREE.Group();scene.add(body);
let meshes=[];
function clearBody(){for(const mesh of meshes){body.remove(mesh);mesh.geometry.dispose();}meshes=[];}
function profileMesh(start,end,length,radius,neck,fracture,topPiece){
 const points=[],N=42;
 for(let i=0;i<=N;i++){
  const t=i/N,y=start+(end-start)*t;
  const waist=Math.exp(-Math.pow(y/(.19*length),2));
  let r=radius*(1-(1-neck)*waist);
  // Collars at the two ends of the calibrated section.
  const collar=Math.max(0,(Math.abs(y)-length*.39)/(length*.11));
  r*=1+.33*Math.min(1,collar);
  if(fracture){const distance=Math.abs(y);if(distance<.045)r*=.83+.17*Math.min(1,distance/.045);}
  points.push(new THREE.Vector2(Math.max(.018,r),y));
 }
 const mesh=new THREE.Mesh(new THREE.LatheGeometry(points,48),steel);
 mesh.castShadow=true;body.add(mesh);meshes.push(mesh);
}
let current={strain:0,maxStrain:.28,diameter:10,broken:false,neckStart:.17,fragile:false,unloading:false,plastic:0};
function renderSpecimen(){
 const {strain,maxStrain,diameter,broken,neckStart,fragile,unloading,plastic}=current;
 // Escala visual amplificada: els càlculs i el diagrama conserven la deformació real.
 const visualFactor=fragile?12:1.8;
 // Conservar l'ampliació de l'acer. Comprimir només els grans allargaments
 // visuals perquè les mordasses continuïn sent visibles, sense alterar ε.
 const amplified=strain*visualFactor;
 const visualStrain=amplified<=.7?amplified:.7+.36*Math.log1p((amplified-.7)/.36);
 const length=2.65*(1+visualStrain);
 camera.zoom=Math.min(1,4.8/length);
 camera.updateProjectionMatrix();
 // Aproximació de conservació del volum durant la deformació plàstica.
 const radius=.19*diameter/10/Math.sqrt(1+Math.max(0,fragile?strain:visualStrain));
 const retainedNeckStrain=unloading?current.unloadStart:strain;
 const neck=fragile?1:Math.max(.30,1-.7*Math.max(0,(retainedNeckStrain-neckStart)/(maxStrain-neckStart||1)));
 upper.position.y=length/2+.18;lower.position.y=-length/2-.18;
 clearBody();
 if(broken){
  profileMesh(.055,length/2,length,radius,neck,true,true);
  profileMesh(-length/2,-.055,length,radius,neck,true,false);
  upper.position.y+=.13;lower.position.y-=.13;
 }else profileMesh(-length/2,length/2,length,radius,neck,false,false);
 const status=document.getElementById('specimenStatus');
 if(status)status.textContent=broken?'Proveta fracturada':unloading?(Math.abs(strain-plastic)<1e-6?'Deformació permanent: '+(plastic*100).toFixed(2)+' %':'Recuperació elàstica…'):fragile?'Comportament fràgil · deformació visual ×12':strain>neckStart?'Estricció localitzada':strain>0?'Allargament axial':'Proveta inicial';
}
window.updateThosSpecimen3D=state=>{current={...current,...state};renderSpecimen();};
renderSpecimen();
const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
new ResizeObserver(resize).observe(host);resize();
function animate(){requestAnimationFrame(animate);orbit.update();renderer.render(scene,camera);}animate();
window.addEventListener('pagehide',e=>{if(!e.persisted){orbit.dispose();renderer.dispose();}});
}
