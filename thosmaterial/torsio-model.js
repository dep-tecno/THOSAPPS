'use strict';

// N·m, mm, MPa. S'utilitzen radians dins de les expressions mecàniques.
function torsionModel(id,m,L,D,d) {
  const R=D/2,ri=d/2,rad=Math.PI/180;
  const J=Math.PI*(D**4-d**4)/32,area=Math.PI*(D**2-d**2)/4;
  const G=m.E/2.6,k=G*J/L/1000; // N·m/rad
  const metal=id!=='pvc',yieldTau=metal?m.yield/Math.sqrt(3):Infinity;
  const thetaY=yieldTau*L/(G*R),Ty=k*thetaY;
  const end=Math.min(75*rad,metal?4*thetaY:.01*L/R);
  const maxAngle=end/rad,maxStrain=end*R/L,limit=thetaY/end;
  const marks=[{p:0,key:'O',name:'Origen'}];
  if(limit<1) marks.push({p:limit,key:'A',name:'Inici de plastificació exterior'});
  if(2*limit<1) marks.push({p:2*limit,key:'B',name:'Doble de l’angle a A'});
  marks.push({p:1,key:'Fi',name:limit===1?'Inici de plastificació':'Final del recorregut'});
  // Integració de 2π τ(r) r² dr. En un tub, el nucli elàstic pot
  // desaparèixer quan el front de plastificació arriba al forat.
  const fullAt=ri?limit*R/ri:Infinity;
  function torque(p) {
    if(p<=limit) return k*end*p;
    const c=Math.max(ri,R*limit/p);
    return 2*Math.PI/1000*(G*end*p/L*(c**4-ri**4)/4+yieldTau*(R**3-c**3)/3);
  }
  const maxT=torque(1);
  function atTorque(T) {
    if(T<=Ty) return T===Ty?limit:T/(k*end);
    // Al replà, el parell tot sol no determina el gir. Triem el primer angle.
    let lo=limit,hi=Math.min(1,fullAt);
    if(T>=maxT) return hi;
    for(let i=0;i<48;i++) {
      const mid=(lo+hi)/2;
      if(torque(mid)<T) lo=mid;else hi=mid;
    }
    return hi;
  }
  const target=t=>typeof t==='number'?t/100:
    typeof t==='object'?(t.angle!==undefined?t.angle/maxAngle:atTorque(t.torque)):marks.find(a=>a.key===t)?.p;
  const cycleLimit=metal?'':'La recuperació del PVC depèn del temps. Aquest model només en mostra la càrrega lineal.';
  function startCycle(start) {
    if(!metal || !(start>0 && start<=1)) return null;
    const peak=torque(start);
    const residual=start<=limit?0:Math.max(0,start-peak/(k*end));
    return {start,residual,peak,fraction:1,phase:'unloading'};
  }
  function shear(p,r=R,cycle=null) {
    const start=cycle?cycle.start:p;
    const tau=Math.min(yieldTau,G*end*start*r/L)-G*end*(start-p)*r/L;
    return Math.abs(tau)<1e-10?0:tau;
  }
  function reading(p,c=null) {
    const T=c?c.peak*c.fraction:torque(p),angle=p*maxAngle;
    const mark=marks.find(a=>a.p===p);
    const phase=c?({unloading:'Descàrrega',unloaded:c.residual?'Gir permanent':'Recuperació completa',
      reloading:'Recàrrega',reloaded:'Recàrrega completada'})[c.phase]:
      !p?'Inici':p===limit?'Límit elàstic':p<limit?'Zona elàstica':p>=fullAt?'Paret plastificada':'Plastificació parcial';
    return {p,T,angle,stress:shear(p,R,c),strain:p*maxStrain,phase,
      key:!c || c.phase==='reloaded'?mark?.key:null};
  }
  return {id,m,L,D,d,R,ri,J,area,G,k,metal,yieldTau,Ty,thetaY,maxAngle,maxStrain,limit,marks,
    fullAt,maxT,torque,atTorque,target,cycleLimit,startCycle,shear,reading};
}
