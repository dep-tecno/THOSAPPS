'use strict';

// Biga simplement recolzada amb càrrega puntual centrada. N, mm i MPa.
// p és la fracció de fletxa imposada, independent del temps i del zoom.
function flexionModel(id,m,L,b,h) {
  const I=b*h**3/12, k=48*m.E*I/L**3;
  const Fy=2*m.yield*b*h*h/(3*L), dy=Fy/k;
  const maxD=Math.min(.08*L,4*dy), limit=dy/maxD;
  const maxStrain=6*h*maxD/L**2;
  const marks=[{p:0,key:'O',name:'Origen'}];
  if(limit<1) marks.push({p:limit,key:'A',name:'Límit elàstic'});
  if(limit<.45) marks.push({p:.5,key:'B',name:'Flexió postelàstica'});
  marks.push({p:1,key:'Fi',name:limit===1?'Límit elàstic':'Final del recorregut'});
  // Prolongació qualitativa del prototip. Pendent inferior a k fins i tot
  // si el recorregut acaba poc després del límit elàstic.
  function forceAt(p) {
    if(p<=limit) return p===limit?Fy:k*maxD*p;
    return Fy*(1+.18*(1-Math.exp(1-p/limit)));
  }
  const maxF=forceAt(1);
  function atForce(F) {
    if(F===maxF) return 1;
    if(F===Fy) return limit;
    return F<=Fy?F/(k*maxD):limit*(1-Math.log1p(-(F/Fy-1)/.18));
  }
  const target=t=>typeof t==='number'?t/100:
    typeof t==='object'?atForce(t.force):marks.find(a=>a.key===t)?.p;
  const nominal=F=>3*F*L/(2*b*h*h);
  const cycleLimit=id==='pvc'?'El PVC té una resposta dependent del temps. El model no en simula la recuperació.':'';
  function startCycle(start) {
    if(cycleLimit || !(start>0 && start<=1)) return null;
    const peak=forceAt(start),residual=start<=limit?0:Math.max(0,start-peak/(k*maxD));
    return {start,peak,residual,fraction:1,phase:'unloading'};
  }
  function reading(p,c=null) {
    const F=c?c.peak*c.fraction:forceAt(p),delta=p*maxD;
    const mark=marks.find(a=>a.p===p);
    const phase=c?({unloading:'Descàrrega',unloaded:c.residual?'Fletxa permanent':'Recuperació completa',
      reloading:'Recàrrega',reloaded:'Recàrrega completada'})[c.phase]:
      !p?'Inici':p===limit?'Límit elàstic':p<limit?'Zona elàstica':'Tram postelàstic';
    return {p,F,delta,stress:nominal(F),strain:maxStrain*p,M:F*L/4000,R:F/2,phase,
      key:!c || c.phase==='reloaded'?mark?.key:null};
  }
  // t = x/L, u és la distància relativa al suport més proper.
  function section(r,t) {
    const u=Math.min(t,1-t);
    return {x:t*L,M:r.M*2*u,stress:r.stress*2*u,delta:r.delta*u*(3-4*u*u)};
  }
  return {id,m,L,b,h,I,k,Fy,dy,maxD,maxF,maxStrain,limit,marks,forceAt,atForce,target,
    nominal,cycleLimit,startCycle,reading,section};
}

// Cada posició de pantalla es correspon amb un únic valor físic, fins i
// tot quan les dues bigues tenen límits elàstics i recorreguts diferents.
function flexionScale(models,forceMode,linear) {
  const extent=m=>forceMode?m.maxD:100*m.maxStrain;
  const ordinate=(m,F)=>forceMode?F:m.nominal(F);
  const xmax=Math.max(...models.map(extent));
  const ymax=1.12*Math.max(...models.map(m=>ordinate(m,m.maxF)));
  const knots=[...new Set(models.flatMap(m=>m.marks.map(a=>a.p*extent(m))))].sort((a,b)=>a-b);
  function project(v) {
    if(linear) return v/xmax;
    return models.reduce((sum,m)=>{
      const p=Math.min(1,v/extent(m)),a=m.limit;
      if(a>=1) return sum+p;
      const split=Math.max(.4,Math.min(.7,a));
      return sum+(p<=a?split*p/a:split+(1-split)*(p-a)/(1-a));
    },0)/models.length;
  }
  const stops=knots.map(project);
  function inverse(t) {
    if(t<=0) return 0;
    if(t>=1) return xmax;
    const j=stops.findIndex(v=>v>=t);
    return knots[j-1]+(knots[j]-knots[j-1])*(t-stops[j-1])/(stops[j]-stops[j-1]);
  }
  const breaks=(m,a,b)=>[a,...knots.map(v=>v/extent(m)).filter(q=>q>a+1e-10 && q<b-1e-10),b];
  return {extent,ordinate,project,inverse,breaks,ymax};
}
