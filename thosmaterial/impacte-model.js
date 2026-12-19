'use strict';

// Energies sintètiques (J) per a la secció de referència de 80 mm².
// Són escenaris d'aula, no valors de disseny ni dades de catàleg.
const impactSamples={
  steel:{name:'Acer',values:[24,60,96,120],color:0xb6cfda},
  aluminum:{name:'Alumini',values:[36,38,40,42],color:0xe1e7eb},
  copper:{name:'Coure',values:[56,60,64,68],color:0xde9464},
  pvc:{name:'PVC',values:[3,5,8,12],color:0x48c8b7},
  castiron:{name:'Fosa grisa',values:[3,4,4,5],color:0x72829a}
};
const impactTemperatures=[-40,0,20,60];
const impactDefaults={mode:'sample',mass:20,length:1,alpha:120,width:10,notch:2,temp:20,loss:0};
const impactRad=Math.PI/180;
const impactG=9.81;
const impactClamp=t=>Math.max(0,Math.min(1,t));
const impactPoints=[
  {p:0,key:'O',label:'Alliberament'},
  {p:.24,key:'A',label:'Descens'},
  {p:.48,key:'B',label:'Abans del cop'},
  {p:.52,key:'C',label:'Després del cop'},
  {p:1,key:'Fi',label:'Alçada final'}
];

// Integra el moviment d'un pèndol simple des del repòs fins a la
// vertical. La substitució sin(θ/2)=sin(α/2)·cos(u) evita la singularitat
// inicial. Les consultes posteriors només interpolen la taula.
function impactArc(amplitude) {
  const scale=Math.sin(amplitude*impactRad/2),n=180;
  const times=[0],angles=[amplitude];
  for(let i=1;i<=n;i++) {
    const mid=(i-.5)*Math.PI/(2*n);
    times.push(times[i-1]+Math.PI/(2*n*Math.sqrt(1-(scale*Math.cos(mid))**2)));
    angles.push(2*Math.asin(scale*Math.cos(i*Math.PI/(2*n)))/impactRad);
  }
  angles[n]=0;
  return fraction=>{
    const goal=impactClamp(fraction)*times[n];
    let lo=0,hi=n;
    while(hi-lo>1) {
      const j=(lo+hi)>>1;
      if(times[j]<goal) lo=j;else hi=j;
    }
    const t=(goal-times[lo])/(times[hi]-times[lo]);
    return angles[lo]+t*(angles[hi]-angles[lo]);
  };
}

function impactModel(id,options={}) {
  const cfg={...impactDefaults,...options};
  const empty=cfg.mode==='empty',control=cfg.mode==='control';
  // Reprodueix les lectures de la primera activitat antiga, aïllades
  // de les mostres del banc. La massa equivalent ajusta el balanç.
  if(control) Object.assign(cfg,impactDefaults,{mode:'control',alpha:65,
    mass:80/(impactG*(Math.cos(48*impactRad)-Math.cos(65*impactRad)))});
  const {mass,length,alpha,width,notch,temp,loss}=cfg;
  const sample=impactSamples[id];
  const name=empty?'En buit':(control?'Control · ':'')+sample.name;
  const area=width*(10-notch);
  const height=a=>length*(1-Math.cos(a*impactRad));
  const h0=height(alpha),initial=mass*impactG*h0;
  // Les pèrdues prescrites s'acumulen en la baixada, a raó constant
  // per unitat de desnivell. El vol posterior es considera ideal.
  const lost=initial*loss/100,available=initial-lost;
  const reference=sample.values[impactTemperatures.indexOf(temp)];
  const demand=empty?0:control?80:reference*area/80;
  const broken=!empty && available>=demand;
  const rebound=!empty && !broken;
  const absorbed=rebound?.75*available:demand;
  const remaining=Math.max(0,available-absorbed);
  const h1=remaining/(mass*impactG);
  const beta=Math.acos(Math.max(-1,Math.min(1,1-h1/length)))/impactRad;
  const index=broken && !control?100*absorbed/area:null;
  const result=empty?'En buit':control?'Control fix':broken?'Ruptura':'Sense ruptura';
  const down=impactArc(alpha),up=impactArc(beta);
  const target=t=>typeof t==='number'?t/100:impactPoints.find(v=>v.key===t)?.p;
  function reading(p) {
    const q=impactClamp((p-.48)/.04);
    const transfer=q*q*(3-2*q);
    const angle=p<.48?-down(p/.48):p>.52?(rebound?-1:1)*up((1-p)/.48):0;
    const h=height(angle);
    const potential=mass*impactG*h;
    const losses=lost*impactClamp(1-(p<.48?h/h0:0));
    const energy=absorbed*transfer;
    // Durant el rebot, part de l'energia es desa elàsticament fins
    // a l'instant d'aturada i torna al pèndol en separar-se.
    const balance=Math.max(0,initial-potential-losses-energy);
    const stored=rebound?balance*Math.sin(Math.PI*q)**2:0;
    const kinetic=p===0 || p===1?0:Math.max(0,balance-stored);
    const speed=Math.sqrt(2*kinetic/mass);
    const key=impactPoints.find(v=>v.p===p)?.key;
    const phase=p===0?'Alliberament':p<.48?'Descens':p===.48?(empty?'Entrada al centre':'Abans del cop'):
      p<.52?(empty?'Pas en buit':'Contacte'):p===.52?result:p===1?result:rebound?'Rebot':remaining>0?'Ascens':'Aturada';
    return {p,q,angle,h,potential,losses,energy,kinetic,stored,speed,key,phase,
      index:p>=.52?index:null};
  }
  return {cfg,id,name,sample,empty,control,area,h0,h1,initial,lost,available,reference,demand,
    broken,rebound,absorbed,remaining,beta,index,result,reading,target};
}
