import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const pi=Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));

// Coordenades exclusivament visuals. El model de compressió fixa tant la
// lectura de força com el moment de cada canvi de fase.
function visualShape(m,p,reading) {
  const h0=2.52*(m.L/120)**.32;
  const r0=.285*(m.d/10)**.57*(m.L/120)**(-.18);
  const q=reading.strain/m.maxStrain;
  const damage=clamp((p-m.threshold)/Math.max(.001,m.failure-m.threshold));
  const split=m.brittle?clamp((damage-.3)/.7):m.buckles&&m.wood&&p>=m.failure?1:0;
  const amplification=m.buckles ? .17 : m.brittle ? .12 : m.wood ? .27 : .24;
  const shortening=amplification*q;
  const h=h0*(1-shortening),low=-h0/2,high=low+h;
  const bow=m.buckles?Math.min(1.42-r0,.245*h0)*Math.sqrt(damage)*(m.wood ? .62 : 1):0;
  const crush=m.mode==='wood'?clamp((p-.2)/.48):0;
  const compact=m.mode==='wood'?clamp((p-.68)/.25):0;
  const bulge=m.mode==='axial' ? .16*q : m.mode==='wood' ? .08*crush+.1*compact : .02*q;
  const swell=m.mode==='axial'?1/Math.sqrt(1-shortening):1+.04*q;

  // La mateixa parametrització mou la superfície, les marques i les fissures.
  // Les dues cares planes romanen en contacte amb els plats.
  function ring(t) {
    const s=Math.sin(pi*t);
    const z=t+(.055*crush+.03*compact)*Math.sin(2*pi*t);
    const r=r0*swell*(1+bulge*(s*s-.34));
    const angle=Math.atan(bow*pi*Math.cos(pi*t)/h)*Math.min(1,6*t,6*(1-t));
    return {x:bow*s,y:low+h*z,r,sin:Math.sin(angle),cos:Math.cos(angle)};
  }
  const loadedTop=reading.cycleStart===undefined ? null : low+h0*(1-amplification*reading.cycleStart);
  return {h0,r0,low,high,h,bow,ring,damage,split,compact,loadedTop,ratio:clamp(reading.stress/m.maxStress)};
}

export function createCompressionMachine(host) {
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,80);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  const orbit=new OrbitControls(camera,renderer.domElement);
  orbit.enablePan=false;
  orbit.minPolarAngle=.25;
  orbit.maxPolarAngle=pi-.25;
  orbit.minZoom=.72;
  orbit.maxZoom=5;
  function paint() {
    // De perfil els dos muntants se superposen. El de davant taparia la proveta.
    for(const rod of guides) {
      rod.visible=Math.abs(camera.position.z-orbit.target.z)>.01 || rod.position.x*camera.position.x<0;
    }
    renderer.render(scene,camera);
  }
  const $=key=>document.getElementById(key);
  const metal=(color,shininess=48)=>new T.MeshPhongMaterial({color,shininess,specular:0x54616c});
  const ink=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
  const dark=metal(0x192f3e),body=metal(0x4c697a),silver=metal(0xb7c9d1,76),
    steel=metal(0x7d99a9),aqua=metal(0x039eae),black=metal(0x0d1d27,15),
    arrow=ink(0xffbe51),band=ink(0x133546),crack=ink(0x392c28);
  const sample=metal(0xadbfcc),core=metal(0x6a7881,8);
  sample.side=core.side=T.DoubleSide;
  scene.add(new T.HemisphereLight(0xe4f6ff,0x55738b,1.14));
  for(const [x,y,z,color,intensity] of [[-5,6,6,0xffffff,1.9],[5,-2,3,0xbddeff,.74],[1,4,-4,0xe8faff,2.1]]) {
    const light=new T.DirectionalLight(color,intensity);
    light.position.set(x,y,z);
    scene.add(light);
  }

  const group=(parent=scene)=>{
    const g=new T.Group();
    parent.add(g);
    return g;
  };
  function mesh(parent,geo,mat,x=0,y=0,z=0) {
    const obj=new T.Mesh(geo,mat);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const cylinder=new T.CylinderGeometry(1,1,1,56),hex=new T.CylinderGeometry(1,1,1,6);
  function cyl(parent,r,h,mat,y,x=0,z=0,geo=cylinder) {
    const c=mesh(parent,geo,mat,x,y,z);
    c.scale.set(r,h,r);
    return c;
  }
  function block(parent,w,h,d,mat,x,y,z,b=.02) {
    const shape=new T.Shape(),u=w/2-b,v=h/2-b;
    shape.moveTo(-u,-v);shape.lineTo(u,-v);shape.lineTo(u,v);shape.lineTo(-u,v);shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:d-b*2,bevelSize:b,bevelThickness:b,bevelSegments:2});
    geo.center();
    return mesh(parent,geo,mat,x,y,z);
  }
  function bolt(parent,x,y,z) {
    cyl(parent,.077,.022,dark,y,x,z).rotation.x=pi/2;
    cyl(parent,.054,.032,silver,y,x,z+.01).rotation.x=pi/2;
    cyl(parent,.029,.036,black,y,x,z+.013,hex).rotation.x=pi/2;
  }

  // Bastidor rígid, plat inferior fix i èmbol telescòpic al capçal superior.
  const base=group(),head=group(),ram=group(),guides=[];
  for(const g of [base,head]) {
    const sign=g===head?-1:1;
    block(g,3.8,.46,1.54,body,0,0,-.17,.055);
    block(g,3.68,.046,.026,aqua,0,sign*.134,.607,.009);
    block(g,1.12,.16,.038,dark,0,-sign*.04,.612,.018);
    for(let i=-3;i<=3;i++) block(g,.07,.08,.019,steel,.134*i,-sign*.04,.64,.005);
    for(const x of [-1.57,1.57]) {
      bolt(g,x,0,.61);
      cyl(g,.21,.122,dark,sign*.26,x,-.32);
      cyl(g,.183,.076,silver,sign*.35,x,-.32);
      cyl(g,.15,.09,steel,-sign*.25,x,-.32,hex);
    }
  }
  for(const x of [-1.57,1.57]) {
    guides.push(cyl(scene,.11,1,silver,0,x,-.32));
    block(base,.58,.15,1.32,dark,x,-.28,-.16,.038);
  }
  cyl(base,.83,.21,dark,.31);
  cyl(base,.78,.12,steel,.43);
  cyl(head,.53,.27,steel,-.35);
  cyl(head,.58,.07,dark,-.43);
  cyl(head,.55,.06,aqua,-.48);
  cyl(head,.48,.12,body,-.56);
  cyl(head,.42,.045,black,-.615);
  const piston=cyl(scene,.32,1,silver,0);
  cyl(ram,.52,.16,dark,.30);
  cyl(ram,.44,.12,steel,.39);
  const bottom=group();
  for(const g of [bottom,ram]) {
    const sign=g===ram?1:-1;
    cyl(g,1.07,.145,body,sign*.153);
    cyl(g,1.09,.046,dark,sign*.09);
    cyl(g,1.085,.024,aqua,sign*.068);
    cyl(g,1.065,.058,silver,sign*.029);
    for(const x of [-.54,0,.54]) {
      const z=Math.sqrt(1.07**2-x*x);
      cyl(g,.034,.018,black,sign*.157,x,z).rotation.x=pi/2;
    }
  }

  // Textures deterministes en coordenades de la proveta. El gra de la fusta
  // segueix la fibra, mentre que el formigó i la pedra tenen gra irregular.
  const finishes={
    steel:[0xb6cedd,62],aluminum:[0xdee6e6,50],copper:[0xda8158,60],pvc:[0x7ebddb,23],
    brick:[0xca6743,6],castiron:[0x7e8890,18],concrete:[0xbebbb0,5],
    stone:[0xd9c699,7],wood:[0xe2af68,12]
  };
  const texSize=256;
  const pixels=new Uint8Array(texSize*texSize*4);
  const texture=new T.DataTexture(pixels,texSize,texSize);
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.wrapS=T.RepeatWrapping;
  sample.map=texture;
  function setFinish(m) {
    const [color,shine]=finishes[m.material];
    sample.color.setHex(color);
    sample.shininess=shine;
    sample.specular.setHex(shine<20?0x171516:0x59636a);
    core.color.copy(sample.color).multiplyScalar(.49);
    band.color.setHex(m.material==='castiron'?0xe0f3ff:0x133546);
    let seed=73;
    for(let j=0;j<texSize;j++) for(let i=0;i<texSize;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/4294967296;
      const grain=i+.9*Math.sin(j/31+i/12)+.5*Math.sin(j/13);
      const value=m.wood ? 207+24*Math.sin(grain*.72)+15*Math.sin(grain*2.7)+9*noise :
        m.brittle ? 163+92*noise : 241+7*Math.sin(j*2.3)+6*noise;
      pixels.set([value,value,value,255],4*(j*texSize+i));
    }
    texture.needsUpdate=true;
  }

  // Malles persistents. Les dues meitats comparteixen una junta obliqua
  // fins a la fractura. Els cercles de mesura segueixen la curvatura local.
  const sides=56,rows=32;
  function surface(n,m,mat) {
    const geo=new T.BufferGeometry(),indices=[];
    const pos=new T.BufferAttribute(new Float32Array(n*m*3),3).setUsage(T.DynamicDrawUsage);
    const uv=new T.BufferAttribute(new Float32Array(n*m*2),2);
    for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
      const k=i*m+j;
      uv.setXY(k,j/(m-1),i/(n-1));
      if(i<n-1 && j<m-1) indices.push(k,k+1,k+m,k+1,k+m+1,k+m);
    }
    geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('uv',uv);
    const obj=mesh(scene,geo,mat);
    obj.frustumCulled=false;
    function finish() {
      pos.needsUpdate=true;
      if(!mat.isMeshBasicMaterial) geo.computeVertexNormals();
    }
    return {obj,pos,uv,finish};
  }
  const halves=[-1,1].map(side=>{
    const skin=surface(rows+1,sides+1,sample);
    for(let i=0;i<=rows;i++) for(let j=0;j<=sides;j++)
      skin.uv.setY(i*(sides+1)+j,(side>0 ? .5 : 0)+i/(2*rows));
    return {side,skin,face:surface(2,sides+1,core)};
  });
  const bands=[.125,.25,.375,.625,.75,.875].map(t=>({t,strip:surface(2,sides+1,band)}));
  const cracks=Array.from({length:10},()=>surface(13,2,crack));
  const point=new T.Vector3();
  function onSurface(r,t,angle,side,radial=1) {
    const offset=Math.max(0,1-2*Math.abs(t-.5));
    const shift=side*shape.split*offset;
    const dist=r.r*radial;
    const u=dist*Math.sin(angle),v=dist*Math.cos(angle);
    const jag=.28*Math.sin(angle)+.067*Math.sin(7*angle)+.04*Math.cos(17*angle);
    const seam=shape.damage*offset**2*Math.min(r.r,.32*shape.h)*radial*jag*(model.brittle||model.wood&&model.buckles?1:0);
    point.set(r.x+u*r.cos+shift*shape.r0*.33,
      r.y-u*r.sin+seam+shift*Math.min(.10,shape.r0*.21),v);
    return point;
  }
  function drawSpecimen() {
    const s=shape;
    for(const {side,skin,face} of halves) {
      for(let i=0;i<=rows;i++) {
        const t=(side>0 ? .5 : 0)+i/(2*rows),r=s.ring(t);
        for(let j=0;j<=sides;j++) {
          const a=j*2*pi/sides;
          const v=onSurface(r,t,a,side);
          skin.pos.setXYZ(i*(sides+1)+j,v.x,v.y,v.z);
          if(t===.5 && s.split>0) {
            face.pos.setXYZ(j,v.x,v.y,v.z);
            const center=onSurface(r,t,a,side,0);
            face.pos.setXYZ(sides+1+j,center.x,center.y,center.z);
          }
        }
      }
      skin.finish();
      face.obj.visible=s.split>0;
      if(s.split>0) face.finish();
    }
    for(const {t,strip} of bands) {
      for(let i=0;i<2;i++) {
        const u=t+(i-.5)*.032/s.h0,r=s.ring(u);
        for(let j=0;j<=sides;j++) {
          const v=onSurface(r,u,j*2*pi/sides,t<.5?-1:1,1.009);
          strip.pos.setXYZ(i*(sides+1)+j,v.x,v.y,v.z);
        }
      }
      strip.finish();
    }
    const damage=model.brittle?s.damage:model.mode==='wood'?s.compact:model.buckles&&model.wood?s.damage**3:0;
    cracks.forEach((g,k)=>{
      g.obj.visible=damage>0;
      if(!g.obj.visible) return;
      const side=k%2?1:-1;
      for(let i=0;i<=12;i++) {
        const f=i/12,t=.5+side*f*damage*(.19+.062*(k%4));
        const r=s.ring(t);
        const a=k*2*pi/10+.08*Math.sin(i*4.3+k)+side*f*(model.wood ? .07 : .54);
        for(let j=0;j<2;j++) {
          const v=onSurface(r,t,a+(j-.5)*.077*(1-f)*damage,side,1.014);
          g.pos.setXYZ(i*2+j,v.x,v.y,v.z);
        }
      }
      g.finish();
    });
  }

  const references=group(),outline=group(references),axis=group();
  function dashed(points,parent,color) {
    const mat=new T.LineDashedMaterial({color,dashSize:.083,gapSize:.055,transparent:true,
      opacity:.9,depthWrite:false,depthTest:false});
    const line=new T.Line(new T.BufferGeometry().setFromPoints(points),mat);
    line.computeLineDistances();
    line.renderOrder=5;
    parent.add(line);
    return line;
  }
  const vertical=(x,parent,color)=>dashed([new T.Vector3(x,0,0),new T.Vector3(x,1,0)],parent,color);
  const outlines=[-1,1].map(side=>vertical(side,outline,0x68f3ff));
  const centre=vertical(0,axis,0xffe69b);
  // Pla de contacte en començar la descàrrega. Queda fix mentre puja el plat.
  const loadMark=dashed([new T.Vector3(-1.07,0,0),new T.Vector3(1.07,0,0)],references,0xd3a8ff);
  loadMark.renderOrder=6;
  for(const sign of [-1,1]) dashed(Array.from({length:65},(_,j)=>
    new T.Vector3(Math.sin(j*pi/32),sign*.5,Math.cos(j*pi/32))),outline,0x68f3ff);
  const arrows=[-1,1].map(sign=>{
    const g=group(references);
    if(sign>0) g.rotation.z=pi;
    const stem=cyl(g,.032,1,arrow,0);
    const tip=mesh(g,new T.ConeGeometry(.105,.18,24),arrow);
    return {sign,g,stem,tip};
  });
  let shape,model,view='cpWhole',width=1,height=1;
  const options={cpBands:true,cpOutline:false,cpAxis:false,cpForces:true};
  function positionMachine() {
    const {h0,low,high}=shape;
    base.position.y=low-.70;
    head.position.y=h0/2+1.28;
    bottom.position.y=low;
    ram.position.y=high;
    loadMark.visible=shape.loadedTop!==null;
    if(loadMark.visible) loadMark.position.y=shape.loadedTop;
    const a=high+.44,b=head.position.y-.59;
    piston.position.y=(a+b)/2;
    piston.scale.y=b-a;
    for(const rod of guides) {
      rod.position.y=(base.position.y+head.position.y)/2;
      rod.scale.y=head.position.y-base.position.y;
    }
    outline.scale.set(shape.r0,h0,shape.r0);
    for(const edge of outlines) edge.position.y=-.5;
    centre.position.y=low;
    centre.scale.y=h0;
  }
  function frame() {
    if(!shape) return;
    const {h0,h,r0,bow,low,high,ratio}=shape;
    const close=view==='cpDetail',aspect=width/height;
    const half=close ? Math.max(.62,.34*h,1.43*r0,(r0*1.65+bow*.65)/aspect) :
      Math.max(h0/2+1.7,(view==='cpSide'?1.55:2.25)/aspect);
    const mid=(low+high)/2;
    const target=new T.Vector3(close?bow*.45:0,close?mid:.28,0);
    camera.position.add(target).sub(orbit.target);
    orbit.target.copy(target);
    camera.top=half;camera.bottom=-half;camera.right=half*aspect;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    // Les dues forces es dirigeixen cap al centre. Només la longitud
    // de la tija varia amb la força, la punta continua sent identificable.
    for(const {sign,g,stem,tip} of arrows) {
      g.visible=options.cpForces&&ratio>0;
      const length=.68*ratio;
      const k=close?Math.min(half*.56,camera.right*.6,h*.41):Math.min(1,h*.46);
      g.scale.setScalar(k);
      g.position.set(close ? target.x-camera.right*.76 : -1.18,mid+sign*(close?Math.min(half*.78,h*.44):h*.44),r0+.12);
      stem.scale.y=length;
      stem.position.y=length/2;
      tip.position.y=length+.09;
    }
    outline.visible=options.cpOutline;
    axis.visible=options.cpAxis;
    for(const {strip} of bands) strip.obj.visible=options.cpBands;
    orbit.update();
    paint();
  }
  const views=['cpWhole','cpFront','cpSide','cpDetail'];
  function selectView(key) {
    view=key;
    camera.zoom=1;
    orbit.target.set(0,0,0);
    const side=key==='cpSide';
    references.rotation.y=side?pi/2:0;
    camera.position.set(...(side?[13,0,0]:key==='cpWhole'?[3,2.15,13]:[0,0,13]));
    for(const id of views) $(id).setAttribute('aria-pressed',id===view);
    frame();
  }
  function prepareView(name) {
    options.cpBands=name!=='damage';
    options.cpOutline=name==='contour';
    options.cpAxis=name==='axis';
    options.cpForces=true;
    for(const key of Object.keys(options)) $(key).setAttribute('aria-pressed',options[key]);
    selectView(name==='damage'?'cpDetail':name==='side'?'cpSide':'cpFront');
  }
  function resize() {
    width=Math.max(1,host.clientWidth);
    height=Math.max(1,host.clientHeight);
    renderer.setSize(width,height,false);
    frame();
  }
  let lastProgress=-1,lastStart,lastStress,lastPhase;
  function update(next,p,reading) {
    if(model===next && p===lastProgress && reading.cycleStart===lastStart &&
        reading.stress===lastStress && reading.phase===lastPhase) return;
    if(model?.material!==next.material) setFinish(next);
    lastProgress=p;
    lastStart=reading.cycleStart;
    lastStress=reading.stress;
    lastPhase=reading.phase;
    model=next;
    shape=visualShape(model,p,reading);
    positionMachine();
    drawSpecimen();
    frame();
    host.setAttribute('aria-label','Premsa de compressió · '+model.m.name+' · '+reading.phase);
  }
  for(const key of views) {
    $(key).disabled=false;
    $(key).onclick=()=>selectView(key);
  }
  for(const key of Object.keys(options)) {
    $(key).disabled=false;
    $(key).onclick=()=>{
      options[key]=!options[key];
      $(key).setAttribute('aria-pressed',options[key]);
      frame();
    };
  }
  host.appendChild(renderer.domElement);
  orbit.addEventListener('change',paint);
  renderer.domElement.addEventListener('thos-captura',paint);
  const observer=new ResizeObserver(resize);
  observer.observe(host);
  selectView(view);
  resize();
  window.addEventListener('pagehide',event=>{
    if(event.persisted) return;
    observer.disconnect();
    orbit.dispose();
    const resources=new Set([texture]);
    scene.traverse(obj=>{
      if(obj.geometry) resources.add(obj.geometry);
      if(obj.material) resources.add(obj.material);
    });
    resources.forEach(item=>item.dispose());
    renderer.dispose();
  });
  return {update,prepareView};
}
