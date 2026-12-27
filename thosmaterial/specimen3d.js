'use strict';

// Transformació exclusivament visual. Cap dimensió d'escena intervé en els càlculs.
function specimenShape({length0,diameter,strain,peakStrain,neckStart,maxStrain,kind,broken}) {
  const initialHalf=1.27*Math.pow(length0/100,.49);
  const initialRadius=.213*Math.pow(diameter/10,.73);
  const amplified=1.8*strain;
  const extension=amplified<=.7 ? amplified : .7+.36*Math.log1p((amplified-.7)/.36);
  const neckProgress=kind==='elastomer'?0:Math.min(1,Math.max(0,
    (peakStrain-neckStart)/(maxStrain-neckStart)));
  const neck=(kind==='polymer' ? .48:.64)*neckProgress**1.25;
  const half=initialHalf*(1+extension);
  const radius=initialRadius/Math.sqrt(1+extension);
  const gripRadius=initialRadius*1.35+.026;
  const gap=broken ? (kind==='elastomer' ? .32:.155) : 0;
  // t mesura la distància material al centre. Durant l'estricció,
  // les marques properes al centre se separen més que les dels extrems.
  const yAt=t=>gap+half*t+neck*(half-initialHalf)*.52*(Math.tanh(5*t)/Math.tanh(5)-t);
  const rAt=t=>radius*(1-neck*Math.exp(-((t/(kind==='metal' ? .17:.28))**2)));
  return {initialHalf,initialRadius,half,radius,gripRadius,gap,neck,rAt,yAt};
}

async function initSpecimen3D() {
  const [T,{OrbitControls}]=await Promise.all([
    import('three'),import('three/addons/controls/OrbitControls.js')
  ]);
  const el=id=>document.getElementById(id);
  const host=el('specimen3d');
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-3,3,3,-3,.1,80);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.domElement.setAttribute('aria-label','Màquina de tracció amb dues mordasses i una proveta central');
  host.appendChild(renderer.domElement);
  const orbit=new OrbitControls(camera,renderer.domElement);
  orbit.enablePan=false;
  orbit.minZoom=.72;
  orbit.maxZoom=5;
  orbit.minPolarAngle=.23;
  orbit.maxPolarAngle=Math.PI-.23;

  const metal=(color,shine=45,specular=0x465362)=>new T.MeshPhongMaterial({color,shininess:shine,specular});
  const dark=metal(0x1b2b39), casing=metal(0x456376), bright=metal(0xb7c9d1,66),
    steel=metal(0x849eac,60), turquoise=metal(0x069eb0,36), inset=metal(0x0b1c29,17,0x151b20);
  const sample=metal(0xc0ced9), fracture=metal(0x748797,12,0x253139);
  sample.side=fracture.side=T.DoubleSide;
  const markInk=new T.MeshBasicMaterial({color:0x183541});
  const endInk=new T.MeshBasicMaterial({color:0x0096a8});
  const arrowInk=new T.MeshBasicMaterial({color:0xffbb4e});
  // Gra fi de tornejat per als metalls, amb un acabat més mat per als polímers.
  function grain(turned) {
    const n=128, pixels=new Uint8Array(n*n*4);
    for(let i=0;i<n*n;i++) {
      const y=Math.floor(i/n);
      const v=turned ? 240+8*Math.sin(y*17)+6*Math.cos(i*31) : 248+6*Math.cos(i*19+y*3);
      pixels.set([v,v,v,255],i*4);
    }
    const map=new T.DataTexture(pixels,n,n);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.generateMipmaps=true;
    map.minFilter=T.LinearMipmapLinearFilter;
    map.magFilter=T.LinearFilter;
    map.needsUpdate=true;
    return map;
  }
  const turnedMetal=grain(true),matte=grain(false);
  scene.add(new T.HemisphereLight(0xe4f6ff,0x48677f,1.14));
  for (const [pos,color,strength] of [
    [[-4,5,6],0xffffff,1.85],[[4,-1,2],0xb0deff,.74],[[1,4,-4],0xe8faff,2.1]
  ]) {
    const light=new T.DirectionalLight(color,strength);
    light.position.set(...pos);
    scene.add(light);
  }

  const group=parent=>{const g=new T.Group(); parent.add(g);return g;};
  function mesh(parent,geometry,mat,x=0,y=0,z=0) {
    const obj=new T.Mesh(geometry,mat);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  function cyl(parent,r,h,mat,y,x=0,z=0,sides=48) {
    return mesh(parent,new T.CylinderGeometry(r,r,h,sides),mat,x,y,z);
  }
  // Peces prismàtiques amb les arestes bisellades.
  function block(parent,w,h,d,mat,x,y,z,bevel=.026) {
    const face=new T.Shape();
    const a=w/2-bevel,b=h/2-bevel;
    face.moveTo(-a,-b);face.lineTo(a,-b);face.lineTo(a,b);face.lineTo(-a,b);face.closePath();
    const geo=new T.ExtrudeGeometry(face,{depth:d-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
    geo.center();
    return mesh(parent,geo,mat,x,y,z);
  }
  function bolt(parent,x,y,z) {
    cyl(parent,.068,.025,dark,y,x,z).rotation.x=Math.PI/2;
    cyl(parent,.05,.034,bright,y,x,z+.01).rotation.x=Math.PI/2;
    cyl(parent,.027,.039,inset,y,x,z+.011,6).rotation.x=Math.PI/2;
  }
  const rails=[-1,1].map(side=>cyl(scene,.079,1,steel,0,side*1.37,-.34));
  const crossheads=[-1,1].map(side=>{
    const g=group(scene);
    // El conjunt superior i l'inferior són simètrics, amb la cara útil cap al centre.
    if(side<0) g.rotation.z=Math.PI;
    block(g,3.18,.34,.86,casing,0,.92,-.27,.048);
    block(g,3.09,.042,.032,turquoise,0,.835,.174,.008);
    block(g,1.02,.16,.04,dark,0,.961,.176,.02);
    for(const x of [-1.37,1.37]) {
      cyl(g,.17,.12,dark,.72,x,-.34);
      cyl(g,.153,.064,bright,.665,x,-.34);
      cyl(g,.14,.064,steel,1.105,x,-.34);
      bolt(g,x,.956,.18);
    }
    for(const x of [-.35,-.21,-.07,.07,.21,.35]) block(g,.062,.07,.021,steel,x,.96,.2,.008);
    cyl(g,.31,.34,steel,.68);
    cyl(g,.36,.065,dark,.728);
    cyl(g,.41,.068,bright,.58);
    cyl(g,.57,.40,casing,.35);
    cyl(g,.605,.085,steel,.515);
    cyl(g,.61,.038,turquoise,.454);
    cyl(g,.60,.061,bright,.205);
    cyl(g,.564,.052,dark,.153);
    for(let i=0;i<24;i++) {
      const t=i*Math.PI/12;
      block(g,.028,.14,.024,dark,.572*Math.sin(t),.332,.572*Math.cos(t),.004).rotation.y=t;
    }
    const jaws=[];
    for(const sign of [-1,1]) {
      const jaw=group(g);
      block(jaw,.24,.30,.66,steel,0,.03,0);
      block(jaw,.044,.30,.57,dark,-sign*.102,.03,0,.009);
      for(const y of [-.072,0,.072]) block(jaw,.15,.015,.022,casing,sign*.015,y,.334,.004);
      jaws.push({sign,jaw});
    }
    return {side,g,jaws};
  });

  // Les referències giren al voltant de l'eix de tracció amb la càmera.
  // Així la silueta i les fletxes es mantenen al costat de la proveta de perfil.
  const guides=group(scene);
  function paint() {
    guides.rotation.y=orbit.getAzimuthalAngle();
    // De perfil els dos muntants coincideixen. Deixem visible el del fons
    // perquè el de davant no amagui el contorn de les provetes gruixudes.
    for(const rail of rails) {
      const profile=Math.abs(camera.position.z)<.01;
      rail.visible=!profile || rail.position.x*camera.position.x<0;
    }
    renderer.render(scene,camera);
  }
  orbit.addEventListener('change',paint);
  renderer.domElement.addEventListener('thos-captura',paint);
  // Dues fletxes axials de signe oposat. La longitud representa F/Fmàx.
  const arrows=[-1,1].map(side=>{
    const g=group(guides);
    if(side<0) g.rotation.z=Math.PI;
    const stem=cyl(g,.032,1,arrowInk,0);
    const tip=mesh(g,new T.ConeGeometry(.11,.205,32),arrowInk);
    return {side,g,stem,tip};
  });

  const finish={
    steel:[0xaec6d6,62],steelmedium:[0x98b1c4,70],steelhigh:[0x889bae,82],
    lightalloy:[0xc3dce0,42],aluminum:[0xced8db,33],bronze:[0xc38346,45],
    copper:[0xd2774f,58],iron:[0x858f97,31],castiron:[0x687683,14],
    brass:[0xd3a44d,65],nickel:[0xbfbeb6,68],silver:[0xe2ebec,92],
    titanium:[0x9593a1,47],nylon:[0xede2bf,22],polyethylene:[0xe4efed,18],
    polypropylene:[0x31a5bb,28],pvc:[0x76adce,38],rubber:[0x303a44,8]
  };
  function setFinish(material,kind) {
    const [color,shine]=finish[material];
    sample.color.setHex(color);
    sample.map=kind==='metal'?turnedMetal:matte;
    sample.shininess=shine;
    sample.specular.setHex(kind==='metal'?0x65727a:kind==='polymer'?0x31383e:0x151c24);
    fracture.color.copy(sample.color).multiplyScalar(.62);
    const darkBody=material==='rubber'||material==='castiron';
    markInk.color.setHex(darkBody?0xd4e7ed:0x183746);
    endInk.color.setHex(darkBody?0x5de9f0:0x008197);
  }

  // Cada meitat manté la mateixa malla durant l'animació. Els anells
  // transversals, les espatlles i la secció de ruptura es mouen amb la barra.
  const sides=48, gauge=56, transition=12, final=gauge+transition+1;
  const smooth=t=>t*t*(3-2*t);
  function surface(parent,rows,side,mat) {
    const geo=new T.BufferGeometry();
    const positions=new T.BufferAttribute(new Float32Array(rows*sides*3),3).setUsage(T.DynamicDrawUsage);
    const uv=new T.BufferAttribute(new Float32Array(rows*sides*2),2);
    for(let i=0;i<rows;i++) for(let j=0;j<sides;j++) uv.setXY(i*sides+j,j/sides,i/(rows-1));
    geo.setAttribute('uv',uv);
    const indices=[];
    for(let i=0;i<rows-1;i++) for(let j=0;j<sides;j++) {
      const a=i*sides+j,b=i*sides+(j+1)%sides;
      if(side>0) indices.push(a,b,a+sides,b,b+sides,a+sides);
      else indices.push(a,a+sides,b,b,a+sides,b+sides);
    }
    geo.setIndex(indices);
    geo.setAttribute('position',positions);
    const object=mesh(parent,geo,mat);
    object.frustumCulled=false;
    return {
      object,
      ring(i,r,y,jitter=0,slant=0) {
        for(let j=0;j<sides;j++) {
          const angle=2*Math.PI*j/sides;
          const wave=jitter*(.65*Math.sin(5*angle)+.35*Math.cos(13*angle))+slant*Math.sin(angle);
          positions.setXYZ(i*sides+j,r*Math.sin(angle),side*y+wave,r*Math.cos(angle));
        }
      },
      finish() {
        positions.needsUpdate=true;
        geo.computeVertexNormals();
      }
    };
  }
  const rings=new T.CylinderGeometry(1,1,1,sides,1,true);
  const centreMark=mesh(scene,rings,markInk);
  const halves=[-1,1].map(side=>({
    side,shaft:surface(scene,final+1,side,sample),cap:surface(scene,9,-side,fracture),
    marks:[.2,.4,.6,.8,1].map(t=>({t,band:mesh(scene,rings,t===1?endInk:markInk)}))
  }));
  function renderHalf({shaft,cap,marks,side},s,params) {
    const {broken,kind}=params;
    const jitter=broken ? (kind==='polymer' ? .026:.012) : 0;
    const slant=broken && kind!=='metal' ? s.rAt(0)*.24 : 0;
    for(let i=0;i<=gauge;i++) {
      const t=i/gauge,edge=Math.max(0,1-t*15);
      shaft.ring(i,s.rAt(t),s.yAt(t),jitter*edge,slant*edge);
    }
    const y=s.yAt(1);
    for(let i=1;i<=transition;i++) {
      const u=i/transition;
      shaft.ring(gauge+i,s.radius+(s.gripRadius-s.radius)*smooth(u),y+u*.36);
    }
    shaft.ring(final,s.gripRadius,y+.695);
    shaft.finish();
    cap.object.visible=broken;
    if(broken) {
      // Superfícies complementàries de ruptura, esquemàtiques segons la família.
      const r=s.rAt(0);
      for(let i=0;i<=8;i++) {
        const f=i/8;
        const cup=kind==='metal' ? r*.63*(1-f*f) : 0;
        cap.ring(i,r*f,-s.gap+side*cup,jitter*f,slant*f);
      }
      cap.finish();
    }
    for(const {band,t} of marks) {
      const r=s.rAt(t)+.003;
      band.position.y=side*s.yAt(t);
      band.scale.set(r,t===1 ? .051:.029,r);
      band.visible=marksOn;
    }
  }

  const original=group(guides);
  const reference=new T.LineDashedMaterial({color:0x75f4ff,dashSize:.083,gapSize:.05,
    transparent:true,opacity:.93,depthTest:false,depthWrite:false});
  function addReference(points) {
    const line=new T.Line(new T.BufferGeometry().setFromPoints(points),reference);
    line.computeLineDistances();
    line.renderOrder=5;
    original.add(line);
  }
  function outline(s) {
    for(const child of original.children) child.geometry.dispose();
    original.clear();
    const r=s.initialRadius+.013,h=s.initialHalf;
    for(const sign of [-1,1]) {
      const perimeter=[];
      for(let j=0;j<=sides;j++) {
        const angle=2*Math.PI*j/sides;
        perimeter.push(new T.Vector3(r*Math.cos(angle),sign*h,r*Math.sin(angle)));
      }
      addReference(perimeter);
      const points=[];
      for(let j=-transition;j<=transition;j++) {
        const t=Math.abs(j)/transition;
        const width=r+(s.gripRadius-s.initialRadius)*smooth(t);
        if(j) points.push(new T.Vector3(sign*width,Math.sign(j)*(h+.36*t),0));
        else points.push(new T.Vector3(sign*r,0,0));
      }
      addReference(points);
    }
  }

  let state,shape,detail=false,marksOn=true,forcesOn=true,outlineOn=false;
  // En vista general es conserva la mateixa escala durant el primer tram.
  // Només s'obre l'enquadrament quan les mordasses arriben al marge.
  function frame() {
    if(!shape) return;
    const aspect=Math.max(.1,host.clientWidth/Math.max(1,host.clientHeight));
    const h=detail ? Math.max(.74,shape.initialRadius*3.7) :
      Math.max(3.43,shape.yAt(1)+1.98,1.88/aspect);
    camera.top=h;camera.bottom=-h;camera.left=-h*aspect;camera.right=h*aspect;
    camera.updateProjectionMatrix();
  }
  function draw() {
    if(!state) return;
    const y=shape.yAt(1);
    frame();
    const midRadius=shape.rAt(0)+.003;
    centreMark.visible=marksOn&&!state.broken;
    centreMark.scale.set(midRadius,.029,midRadius);
    for(const rail of rails) rail.scale.y=2*(y+1.68);
    for(const {g,side,jaws} of crossheads) {
      g.position.y=side*(y+.54);
      for(const {jaw,sign} of jaws) jaw.position.x=sign*(shape.gripRadius+.117);
    }
    for(const h of halves) renderHalf(h,shape,state);
    for(const {side,g,stem,tip} of arrows) {
      g.visible=forcesOn && !state.broken && state.forceRatio>0;
      const len=.21+.59*state.forceRatio;
      const scale=detail ? camera.top*.48 : 1;
      g.scale.setScalar(scale);
      g.position.set(detail ? Math.min(camera.right*.74,camera.top*.76) : .84,
        side*(detail ? camera.top*.19 : Math.min(.44*y,.48)),.04);
      stem.scale.y=len;
      stem.position.y=len/2;
      tip.position.y=len+.10;
    }
    original.visible=outlineOn;
    paint();
  }

  const views={whole:[2.5,2.2,12],front:[0,0,12],side:[12,0,0],detail:[0,0,12]};
  function view(key) {
    detail=key==='detail';
    camera.position.set(...views[key]);
    camera.zoom=1;
    orbit.target.set(0,0,0);
    for(const id of Object.keys(views)) el(id).setAttribute('aria-pressed',id===key);
    orbit.update();
    draw();
  }
  for(const key of Object.keys(views)) {
    el(key).onclick=()=>view(key);
    el(key).disabled=false;
  }
  for(const [id,set] of [
    ['marks3d',v=>marksOn=v],['outline3d',v=>outlineOn=v],['forces3d',v=>forcesOn=v]
  ]) {
    const button=el(id);
    button.onclick=()=>{
      const visible=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',visible);
      set(visible);
      draw();
    };
  }
  window.updateThosSpecimen3D=next=>{
    const changed=!state || next.material!==state.material;
    const resize=!state || next.length0!==state.length0 || next.diameter!==state.diameter;
    state=next;
    shape=specimenShape(next);
    if(changed) setFinish(next.material,next.kind);
    if(resize) outline(shape);
    draw();
  };
  const observer=new ResizeObserver(()=>{
    renderer.setSize(Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),false);
    draw();
  });
  observer.observe(host);
  view('whole');
  window.addEventListener('pagehide',e=>{
    if(e.persisted) return;
    observer.disconnect();
    orbit.dispose();
    const resources=new Set();
    scene.traverse(o=>{if(o.geometry) resources.add(o.geometry);if(o.material) resources.add(o.material);});
    resources.forEach(o=>o.dispose());
    turnedMetal.dispose();matte.dispose();
    renderer.dispose();
  });
}
