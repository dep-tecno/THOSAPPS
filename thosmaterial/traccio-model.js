'use strict';
// Valors de referència: taula «Característiques mecàniques d’alguns materials» (pàgina 3) de TEC_1BAT_U6_presentacio.pdf.
// E en GPa, límit elàstic i resistència en MPa, allargament en %. Els punts
// intermedis de les corbes són reconstruccions DIDÀCTIQUES, no dades experimentals.
const materialTable=[["steel","Acers","Acer baix en carboni",207,295,395,37],["steelmedium","Acers","Acer mitjà en carboni",207,350,520,30],["steelhigh","Acers","Acer alt en carboni",207,380,615,25],["lightalloy","Metalls i aliatges","Aliatge lleuger",72,97,186,18],["aluminum","Metalls i aliatges","Alumini",69,85,100,25],["bronze","Metalls i aliatges","Bronze",110,152,380,70],["copper","Metalls i aliatges","Coure",110,69,220,45],["iron","Metalls i aliatges","Ferro",207,130,260,45],["castiron","Metalls i aliatges","Fosa esferoidal",165,275,415,18],["brass","Metalls i aliatges","Llautó",110,75,303,68],["nickel","Metalls i aliatges","Níquel",207,138,483,40],["silver","Metalls i aliatges","Plata",76,55,125,48],["titanium","Metalls i aliatges","Titani",107,240,330,30],["nylon","Polímers","Niló",2.7,null,85,100],["polyethylene","Polímers","Polietilè",1.08,null,26,150],["polypropylene","Polímers","Polipropilè",1.35,null,36,150],["pvc","Polímers","PVC",3.3,null,47,60],["rubber","Elastòmers","Cautxú",null,null,28,650]];
const materials={};
for(const [id,family,name,Eg,yieldMPa,ultimate,elong] of materialTable){
 // El cautxú es representa amb una corba no lineal sense un E únic.
 const E=Eg==null?null:Eg*1000,end=elong/100;
 let points,zones;
 if(id==='rubber'){
  points=[[0,0],[end*.12,ultimate*.08],[end*.45,ultimate*.37],[end*.75,ultimate*.72],[end,ultimate]];
  zones=[end*.12,end*.45,end*.75,end*.90,end];
 }else if(yieldMPa===null){
  const e0=Math.min(end*.08,ultimate*.18/E);
  points=[[0,0],[e0,E*e0],[end*.18,ultimate*.5],[end*.55,ultimate*.88],[end*.8,ultimate],[end,ultimate*.82]];
  zones=[e0,end*.18,end*.55,end*.8,end];
 }else{
  const eYield=yieldMPa/E,peak=end*.7;
  // A és un límit de proporcionalitat estimat; B és el límit elàstic de referència.
  // Les corbes no són mesures experimentals: són esquemes continus de l'assaig.
  const a=eYield*.78,b=eYield,c=Math.max(b*1.7,end*.13);
  points=[[0,0],[a,E*a],[b,yieldMPa],[c,yieldMPa+(ultimate-yieldMPa)*.35],[peak,ultimate],[end,ultimate*.82]];
  zones=[a,b,c,peak,end];
 }
 materials[id]={id,family,name,E,end,points,zones,kind:id==='rubber'?'elastomer':yieldMPa===null?'polymer':'metal',Eg,yieldMPa,ultimate,elong};
}
// Interpolació cúbica de Hermite que preserva la forma de les dades (PCHIP).
// Evita oscil·lacions i màxims artificials entre punts experimentals idealitzats.
function slopes(points){
 const n=points.length,h=[],delta=[],d=new Array(n).fill(0);
 for(let i=0;i<n-1;i++){h[i]=points[i+1][0]-points[i][0];delta[i]=(points[i+1][1]-points[i][1])/h[i];}
 if(n===2)return [delta[0],delta[0]];
 const edge=(h0,h1,a,b)=>{let v=((2*h0+h1)*a-h0*b)/(h0+h1);if(Math.sign(v)!==Math.sign(a))return 0;if(Math.sign(a)!==Math.sign(b)&&Math.abs(v)>3*Math.abs(a))return 3*a;return v;};
 d[0]=edge(h[0],h[1],delta[0],delta[1]);
 d[n-1]=edge(h[n-2],h[n-3],delta[n-2],delta[n-3]);
 for(let i=1;i<n-1;i++){
  if(delta[i-1]===0||delta[i]===0||Math.sign(delta[i-1])!==Math.sign(delta[i])){d[i]=0;continue;}
  const w1=2*h[i]+h[i-1],w2=h[i]+2*h[i-1];
  d[i]=(w1+w2)/(w1/delta[i-1]+w2/delta[i]);
 }
 return d;
}
function curveAt(points,x){
 if(x<=points[0][0])return points[0][1];
 const n=points.length;if(x>=points[n-1][0])return points[n-1][1];
 const d=slopes(points);
 for(let i=0;i<n-1;i++){
  const a=points[i],b=points[i+1];
  if(x<=b[0]){
   const h=b[0]-a[0],t=(x-a[0])/h,t2=t*t,t3=t2*t;
   return (2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*d[i]+(-2*t3+3*t2)*b[1]+(t3-t2)*h*d[i+1];
  }
 }
 return points[n-1][1];
}

// L'escala didàctica original també regeix el temps de l'animació.
const visual = [0, .18, .30, .47, .77, 1];
function project(x, from, to) {
  if (x <= 0) return 0;
  for (let i=1; i<from.length; i++) {
    if (x === from[i]) return to[i];
    if (x < from[i]) {
      const t = (x-from[i-1])/(from[i]-from[i-1]);
      return to[i-1]+t*(to[i]-to[i-1]);
    }
  }
  return to[to.length-1];
}

function pointInfo(material) {
  const metal = material.kind === 'metal';
  const rubber = material.kind === 'elastomer';
  const steel = material.id.startsWith('steel');
  const start = ['Origen','La proveta encara no està sotmesa a tracció.'];
  const end = ['Ruptura','La proveta s’ha fracturat. La força transmesa cau a zero.'];
  const max = ['Resistència màxima','La tensió nominal assoleix el màxim de la corba.'];
  if (metal) return [
    start,
    ['Límit de proporcionalitat','Fins a A, la tensió és proporcional a la deformació. La posició d’A és estimada.'],
    ['Límit elàstic','B indica el límit elàstic de referència. Si el superem, la deformació ja no serà del tot reversible.'],
    steel ? ['Fi de la fluència esquemàtica','La corba exagera la fluència per mostrar la transició cap a l’enduriment.']
          : ['Deformació plàstica','C és una referència didàctica dins la zona plàstica. No s’hi pressuposa un altiplà de fluència.'],
    [max[0],max[1]+' A partir de D comença l’estricció.'],
    end
  ];
  if (rubber) return [
    start,
    ['Estirament inicial','El cautxú s’allarga amb una tensió petita. A és una referència visual.'],
    ['Gran deformació','El model representa una resposta elastomèrica no lineal. B no indica un límit elàstic.'],
    ['Estirament avançat','La tensió necessària per continuar estirant el cautxú augmenta.'],
    ['Abans de la ruptura','El cautxú encara admet més allargament. El màxim d’aquesta corba es troba a E.'],
    end
  ];
  return [
    start,
    ['Fi del tram inicial','A és una referència del model. No es disposa d’un límit elàstic especificat.'],
    ['Transició','La relació entre tensió i deformació canvia de pendent.'],
    ['Deformació del polímer','La resposta real també depèn de la temperatura i la velocitat de deformació.'],
    max, end
  ];
}

function stages(material) {
  if (material.kind === 'elastomer') return [
    ['Inici','El cautxú comença a estirar-se.'],
    ['Estirament','L’allargament creix amb una tensió reduïda.'],
    ['Deformació','La relació entre tensió i deformació és no lineal.'],
    ['Tensió creixent','Cal augmentar la tensió per continuar estirant.'],
    ['Tram final','La tensió continua creixent fins a la ruptura.']
  ];
  if (material.kind === 'polymer') return [
    ['Inici','El polímer comença a deformar-se.'],
    ['Transició','La corba canvia de pendent de manera gradual.'],
    ['Deformació','El polímer s’allarga a mesura que creix la tensió.'],
    ['Resistència','La tensió nominal s’apropa al màxim.'],
    ['Tram final','Disminueix la tensió nominal abans de la ruptura.']
  ];
  return [
    ['Proporcional','La tensió i la deformació són proporcionals. El pendent σ/ε en unitats coherents és el mòdul de Young.'],
    ['Elàstica','La resposta deixa de ser estrictament lineal, però encara és reversible.'],
    material.id.startsWith('steel')
      ? ['Fluència','La deformació plàstica creix. La fluència s’ha accentuat en aquesta representació didàctica.']
      : ['Plàstica','La proveta conservarà un allargament permanent si es retira la força.'],
    ['Enduriment','Cal augmentar la tensió per continuar deformant la proveta.'],
    ['Estricció','La secció es redueix localment i baixa la tensió nominal.']
  ];
}

for (const material of Object.values(materials)) {
  material.anchors = [0,...material.zones];
  material.labels = pointInfo(material);
  material.stages = stages(material);
}

// Cicle idealitzat sense histèresi. Fins a B es ressegueix la corba
// reversible (inclòs el tram A–B). Després de B s'aproxima la recuperació
// amb el pendent E. Després de D és només una estimació global.
function recoveryCycle(material,start) {
  if (material.kind!=='metal' || !(start>0 && start<material.end)) return null;
  const stress=curveAt(material.points,start);
  const elastic=start<=material.anchors[2];
  const residual=elastic ? 0 : Math.max(0,start-stress/material.E);
  function at(fraction) {
    if (fraction<=0) return {strain:residual,stress:0};
    if (fraction>=1) return {strain:start,stress};
    const strain=residual+(start-residual)*fraction;
    return {strain,stress:elastic ? curveAt(material.points,strain) : stress*fraction};
  }
  return {start,stress,residual,elastic,at};
}
