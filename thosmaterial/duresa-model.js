'use strict';

// Casos sintètics independents per a cada mètode. No són conversions de
// duresa, resultats de laboratori ni fitxes certificades de materials.
const hardnessSamples={
  steel:{name:'Acer baix en carboni',hb:170,hv:180,rb:85},
  aluminum:{name:'Alumini',hb:65,hv:70,rb:35},
  copper:{name:'Coure',hb:75,hv:80,rb:45},
  tempered:{name:'Acer trempat A',hv:550,rc:52},
  toolsteel:{name:'Acer trempat B',hv:700,rc:60},
  pvc:{name:'PVC'}
};
const hardnessMethods={
  hb:{name:'Brinell · HBW',tip:'Bola de carbur de tungstè',materials:['steel','aluminum','copper']},
  hv:{name:'Vickers · HV',tip:'Piràmide de diamant de 136°',materials:['steel','aluminum','copper','tempered','toolsteel']},
  rb:{name:'Rockwell B · HRBW',tip:'Bola de carbur de tungstè de 1,5875 mm',materials:['steel','aluminum','copper']},
  rc:{name:'Rockwell C · HRC',tip:'Con de diamant de 120° amb punta arrodonida',materials:['tempered','toolsteel']},
  probe:{name:'Penetració qualitativa',tip:'Punta didàctica',materials:['steel','aluminum','copper','pvc']}
};

function hardnessModel(models,id,method,D=5,load=10) {
  const sample=hardnessSamples[id],spec=hardnessMethods[method];
  const hb=method==='hb',hv=method==='hv',optical=hb||hv,probe=method==='probe';
  const rock=method==='rb'||method==='rc',rb=method==='rb';
  const g=9.80665,ref=sample[method],base=rb?130:100;
  const kg=hb?load*D*D:hv?load:rb?100:150;
  const Fmax=probe?models[id].probeForce:kg*g,F0=rock?10*g:0;
  const local=v=>String(v).replace('.',',');
  const scale=hb?'HBW '+local(D)+'/'+local(kg):hv?'HV '+kg:rb?'HRBW':rock?'HRC':'Qualitatiu';
  const h0=rock?.020:0;
  // La petjada òptica es genera invertint la fórmula a partir de la
  // mostra. El càlcul que veu l'alumne parteix de les dues lectures.
  const cap=hb?kg/(Math.PI*D*ref):0;
  const mean=hb?2*Math.sqrt(cap*(D-cap)):hv?Math.sqrt(.1891*Fmax/ref):0;
  const dimensions=optical?[1.01,.99].map(k=>Math.round(mean*k*1000)/1000):[];
  const residual=hb?cap:hv?mean/(2*Math.SQRT2*Math.tan(68*Math.PI/180)):
    rock?h0+(base-ref)*.002:3;
  const peak=probe?3:rock?residual+.025:residual*1.16;
  const marks=probe?[[0,'O','Contacte'],[.25,'A','25 %'],[.5,'B','50 %'],[.75,'C','75 %'],[1,'Fi','Penetració màxima']]:
    [[0,'O','Contacte'],[.2,'A',rock?'Precàrrega i zero':'Càrrega parcial'],[.6,'B','Força màxima'],
      [.72,'C','Fi del manteniment'],[1,'Fi',rock?'Lectura amb precàrrega':'Empremta residual']];
  const points=marks.map(([p,key,label])=>({p,key,label}));
  const target=t=>typeof t==='number'?t/100:points.find(a=>a.key===t)?.p;
  function calculate(pair=dimensions) {
    if(probe) return null;
    if(rock) return {value:Math.round(base-(residual-h0)/.002),valid:true,depth:residual-h0};
    const d=(pair[0]+pair[1])/2;
    const provisional=pair.some((v,i)=>Math.abs(v-dimensions[i])>1e-7);
    if(!(d>0) || (hb && d>=D)) return {d,valid:false,provisional,value:null};
    const value=hb?2*kg/(Math.PI*D*(D-Math.sqrt(D*D-d*d))):.1891*Fmax/(d*d);
    return {d,value,provisional,valid:!hb || (d/D>=.24 && d/D<=.60)};
  }
  function reading(p,pair) {
    let F,h,phase;
    if(probe) {
      h=3*p;F=Fmax*p*p;phase=p===0?'Contacte':p===1?'Final del recorregut':'Penetració';
    } else if(p<=.6) {
      const t=rock?(p<=.2?p/.2:(p-.2)/.4):p/.6;
      const preload=rock && p<=.2;
      F=preload?F0*t*t:F0+(Fmax-F0)*t*t;
      h=preload?h0*t:h0+(peak-h0)*t;
      phase=p===0?'Contacte':preload?(p===.2?'Zero de referència':'Precàrrega'):p===.6?'Força màxima':'Càrrega';
    } else if(p<=.72) {
      F=Fmax;h=peak;phase='Manteniment';
    } else {
      const t=Math.max(0,(1-p)/.28);
      F=F0+(Fmax-F0)*t*t;h=residual+(peak-residual)*t;
      phase=p<1?'Descàrrega':rock?'Lectura amb precàrrega':'Empremta residual';
    }
    const key=points.find(a=>a.p===p)?.key;
    return {F,h,phase,p,key,result:p===1 && (rock || pair)?calculate(pair):null};
  }
  return {id,sample,method,spec,D,load,hb,hv,probe,optical,rock,rb,scale,F0,Fmax,kg,base,
    peak,h0,residual,dimensions,points,target,reading,calculate};
}
