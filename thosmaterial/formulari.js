'use strict';

const labMath=(()=>{
  // Els factors passen la unitat escollida a la unitat de treball de la fórmula.
  const length={mm:1,cm:10,m:1000,'µm':.001},stress={MPa:1,GPa:1000,'N/mm²':1,Pa:1e-6};
  const force={N:1,kN:1000,kgf:9.80665},energy={J:1,kJ:1000},angle={rad:1,'°':Math.PI/180};
  const area={'mm²':1,'cm²':100,'m²':1e6},moment={'N·mm':1,'N·m':1000},inertia={'mm⁴':1,'cm⁴':10000};
  const fields={
    d:['d','Diàmetre',length,10],D:['D','Diàmetre exterior',length,20],bore:['d','Diàmetre interior · 0 si és massís',length,12,true],
    A:['A₀','Secció inicial',area,78.54],F:['F','Força',force,15000,true],s:['σ','Tensió nominal',stress,100,true],
    L:['L','Longitud de referència',length,200],dl:['ΔL','Canvi de longitud en valor absolut',length,.1,true],
    e:['ε','Deformació relativa',{'tant per u':1,'%':.01},.0005,true],E:['E','Mòdul de Young',stress,207000],
    I:['I','Segon moment d’àrea',inertia,490.87385],cr:['Fcr','Força crítica',force,6268],
    sc:['σcr','Tensió crítica',stress,80],b:['b','Amplada',length,10],h:['h','Alçada de la secció',length,10],
    k:['k','Rigidesa de la biga',{'N/mm':1,'N/m':.001},600],def:['δ','Fletxa central',length,.6,true],
    R:['R','Reacció de cada suport',force,180,true],M:['M','Moment màxim',moment,21600,true],
    G:['G','Mòdul de cisallament',stress,79615.384615],nu:['ν','Coeficient de Poisson',{'sense unitat':1},.3,true],
    J:['J','Moment polar d’àrea',inertia,15707.96327],T:['T','Parell aplicat',moment,40000,true],
    theta:['θ','Angle de gir',angle,.01279,true],r:['r','Radi de lectura',length,10,true],
    tau:['τ','Tensió tallant',stress,25,true],gamma:['γ','Deformació angular',{'tant per u':1,'%':.01},.001,true],
    yieldShear:['τₑ','Límit de cisallament',stress,295/Math.sqrt(3)],yieldNormal:['σₑ','Límit elàstic uniaxial',stress,295],
    P:['P','Càrrega nominal',{kgf:1,N:1/9.80665},250],ball:['D','Diàmetre de la bola',length,5],
    d1:['d₁','Primera lectura',length,1.369],d2:['d₂','Segona lectura',length,1.342],
    mean:['d','Mitjana de les lectures',length,1.3555],K:['K','Relació de càrrega',{'kgf/mm²':1},10],
    hb:['HBW','Duresa Brinell',{HBW:1},170],hv:['HV','Duresa Vickers',{HV:1},180],
    start:['h₀','Profunditat sota precàrrega',length,.02,true],finish:['hf','Profunditat final',length,.11,true],
    step:['Δh','Increment de profunditat',length,.09,true],rb:['HRBW','Rockwell B',{HRBW:1},85,true],rc:['HRC','Rockwell C',{HRC:1},52,true],
    deep:['h','Penetració',length,1.5,true],peak:['Fm','Força a 3 mm',force,2550],
    mass:['m','Massa del martell',{kg:1,g:.001},20],height:['h','Alçada sobre el punt més baix',{m:1,cm:.01,mm:.001},1.5,true],
    radius:['L','Radi del pèndol',{m:1,cm:.01,mm:.001},1],alpha:['θ','Angle absolut des de la vertical',angle,2*Math.PI/3,true],
    v:['v','Velocitat',{'m/s':1,'km/h':1/3.6},5.425,true],ep:['Ep','Energia potencial',energy,294.3,true],
    ec:['Ec','Energia cinètica',energy,294.3,true],initial:['Ei','Energia inicial',energy,294.3,true],
    end:['Ef','Energia final del martell',energy,198.3,true],loss:['Epèr','Pèrdues del banc',energy,0,true],
    abs:['Ea','Energia absorbida',energy,96,true],S:['S','Secció neta',area,80],
    width:['b','Gruix de la proveta',length,10],a:['a','Profunditat de l’entalla',length,2,true],
    index:['Kₛ','Energia per secció',{'J/cm²':1,'J/mm²':100},120,true]
  };
  const formulas={};
  function add(id,name,note,equations,example={},guard) {
    formulas[id]={id,name,note,example,guard,solutions:Object.entries(equations).map(([out,[expr,fn]])=>({
      out,expr,fn,inputs:[...new Set([...expr.matchAll(/\{(\w+)\}/g)].map(m=>m[1]))]
    }))};
  }
  const axial='Utilitza la secció original. En compressió treballem amb el valor absolut de la força.';
  const elastic='Només al tram elàstic lineal de càrrega. Divideix la deformació en percentatge per 100.';
  const beam='Biga simplement recolzada amb una força puntual al centre. L és la distància entre suports.';
  const twist='Torsió uniforme al tram elàstic. Utilitza radians i comprova si el parell està en N·m o en N·mm.';
  add('area','Secció circular','El radi és la meitat del diàmetre.',{
    A:['π × {d}² / 4',x=>Math.PI*x.d**2/4],d:['√(4 × {A} / π)',x=>Math.sqrt(4*x.A/Math.PI)]});
  add('stress','Tensió nominal',axial,{
    s:['{F} / {A}',x=>x.F/x.A],F:['{s} × {A}',x=>x.s*x.A],A:['{F} / {s}',x=>x.F/x.s]});
  add('round','Tensió amb el diàmetre',axial,{
    s:['4 × {F} / (π × {d}²)',x=>4*x.F/(Math.PI*x.d**2)],
    F:['{s} × π × {d}² / 4',x=>x.s*Math.PI*x.d**2/4],d:['√(4 × {F} / (π × {s}))',x=>Math.sqrt(4*x.F/(Math.PI*x.s))]});
  add('strain','Deformació i longitud','L representa la longitud inicial. Utilitza la magnitud de l’allargament o l’escurçament.',{
    e:['{dl} / {L}',x=>x.dl/x.L],dl:['{e} × {L}',x=>x.e*x.L],L:['{dl} / {e}',x=>x.dl/x.e]});
  add('young','Llei de Hooke',elastic,{
    E:['{s} / {e}',x=>x.s/x.e],s:['{E} × {e}',x=>x.E*x.e],e:['{s} / {E}',x=>x.s/x.E]},{s:103.5});
  add('circleI','Inèrcia de la barra circular','Per a una secció circular massissa. El diàmetre intervé elevat a quatre.',{
    I:['π × {d}⁴ / 64',x=>Math.PI*x.d**4/64],d:['⁴√(64 × {I} / π)',x=>(64*x.I/Math.PI)**.25]});
  add('euler','Vinclament d’Euler','Barra ideal esvelta, recta, articulada als extrems i en règim elàstic. Si falla el material abans, aquesta càrrega teòrica no s’assoleix.',{
    cr:['π² × {E} × {I} / {L}²',x=>Math.PI**2*x.E*x.I/x.L**2],
    L:['π × √({E} × {I} / {cr})',x=>Math.PI*Math.sqrt(x.E*x.I/x.cr)],
    I:['{cr} × {L}² / (π² × {E})',x=>x.cr*x.L**2/(Math.PI**2*x.E)]},{L:400});
  add('critical','Tensió crítica','La força crítica es reparteix sobre la secció inicial de la barra.',{
    sc:['{cr} / {A}',x=>x.cr/x.A],cr:['{sc} × {A}',x=>x.sc*x.A]});
  add('supports','Reaccions als suports',beam,{
    R:['{F} / 2',x=>x.F/2],F:['2 × {R}',x=>2*x.R]},{F:360});
  add('rectI','Inèrcia del rectangle','L’alçada és la dimensió vertical. Prova d’intercanviar b i h.',{
    I:['{b} × {h}³ / 12',x=>x.b*x.h**3/12],h:['³√(12 × {I} / {b})',x=>Math.cbrt(12*x.I/x.b)],
    b:['12 × {I} / {h}³',x=>12*x.I/x.h**3]},{b:20,I:1666.66667});
  add('stiff','Rigidesa a flexió',beam+' Rigidesa inicial per a petites fletxes.',{
    k:['48 × {E} × {I} / {L}³',x=>48*x.E*x.I/x.L**3],
    I:['{k} × {L}³ / (48 × {E})',x=>x.k*x.L**3/(48*x.E)],
    L:['³√(48 × {E} × {I} / {k})',x=>Math.cbrt(48*x.E*x.I/x.k)]},{I:833.33333,L:240});
  add('deflect','Fletxa al centre',elastic,{
    def:['{F} / {k}',x=>x.F/x.k],F:['{k} × {def}',x=>x.k*x.def],k:['{F} / {def}',x=>x.F/x.def]},{F:360});
  add('moment','Moment flector màxim',beam,{
    M:['{F} × {L} / 4',x=>x.F*x.L/4],F:['4 × {M} / {L}',x=>4*x.M/x.L],L:['4 × {M} / {F}',x=>4*x.M/x.F]},{F:360,L:240});
  add('bend','Tensió exterior al centre',beam+' Secció rectangular. Després del límit elàstic és una tensió nominal.',{
    s:['3 × {F} × {L} / (2 × {b} × {h}²)',x=>3*x.F*x.L/(2*x.b*x.h**2)],
    F:['2 × {s} × {b} × {h}² / (3 × {L})',x=>2*x.s*x.b*x.h**2/(3*x.L)]},{F:360,L:240});
  add('bendStrain','Deformació aparent',beam+' El resultat es refereix a la fibra exterior.',{
    e:['6 × {h} × {def} / {L}²',x=>6*x.h*x.def/x.L**2],def:['{e} × {L}² / (6 × {h})',x=>x.e*x.L**2/(6*x.h)]},{L:240});
  add('polar','Moment polar','Eix circular. Tria d = 0 per obtenir la secció massissa.',{
    J:['π × ({D}⁴ − {bore}⁴) / 32',x=>Math.PI*(x.D**4-x.bore**4)/32],
    D:['⁴√(32 × {J} / π + {bore}⁴)',x=>(32*x.J/Math.PI+x.bore**4)**.25]},
    {},x=>x.D<=x.bore?'El diàmetre interior ha de ser menor que l’exterior.':'');
  add('shear','Mòdul de cisallament','Estimació per a un material elàstic isòtrop. El banc suposa ν = 0,30.',{
    G:['{E} / (2 × (1 + {nu}))',x=>x.E/(2*(1+x.nu))],E:['2 × {G} × (1 + {nu})',x=>2*x.G*(1+x.nu)]},
    {},x=>x.nu>=.5?'En aquest model tria ν entre 0 i 0,5 sense arribar a 0,5.':'');
  add('torque','Parell i gir',twist,{
    T:['{G} × {J} × {theta} / {L}',x=>x.G*x.J*x.theta/x.L],
    theta:['{T} × {L} / ({G} × {J})',x=>x.T*x.L/(x.G*x.J)],
    J:['{T} × {L} / ({G} × {theta})',x=>x.T*x.L/(x.G*x.theta)]},{L:400});
  add('gamma','Deformació angular','r és la distància a l’eix. En un tub, consulta un radi situat a la paret.',{
    gamma:['{r} × {theta} / {L}',x=>x.r*x.theta/x.L],theta:['{gamma} × {L} / {r}',x=>x.gamma*x.L/x.r]},{L:400});
  add('tau','Tensió tallant',twist,{
    tau:['{G} × {gamma}',x=>x.G*x.gamma],gamma:['{tau} / {G}',x=>x.tau/x.G]});
  add('mises','Inici de plastificació','Estimació de von Mises per als metalls. Compara els llindars de plastificació en tracció i en torsió pura.',{
    yieldShear:['{yieldNormal} / √3',x=>x.yieldNormal/Math.sqrt(3)],
    yieldNormal:['{yieldShear} × √3',x=>x.yieldShear*Math.sqrt(3)]});

  add('mean','Mitjana de l’empremta','Brinell utilitza dos diàmetres perpendiculars. Vickers utilitza les dues diagonals.',{
    mean:['({d1} + {d2}) / 2',x=>(x.d1+x.d2)/2]});
  add('brinell','Brinell','Calcula primer la mitjana d. Utilitza la càrrega màxima en kgf. El banc admet 0,24 ≤ d/D ≤ 0,60.',{
    hb:['2 × {P} / (π × {ball} × ({ball} − √({ball}² − {mean}²)))',x=>2*x.P/(Math.PI*x.ball*(x.ball-Math.sqrt(x.ball**2-x.mean**2)))]},
    {},x=>x.mean>=x.ball?'L’empremta ha de ser més petita que la bola.':'');
  add('ratio','Càrrega de Brinell','La relació K permet canviar de bola mantenint P/D².',{
    K:['{P} / {ball}²',x=>x.P/x.ball**2],P:['{K} × {ball}²',x=>x.K*x.ball**2],ball:['√({P} / {K})',x=>Math.sqrt(x.P/x.K)]});
  add('vickers','Vickers','El factor 0,1891 correspon a F en newtons i a la diagonal mitjana en mm.',{
    hv:['0,1891 × {F} / {mean}²',x=>.1891*x.F/x.mean**2],
    mean:['√(0,1891 × {F} / {hv})',x=>Math.sqrt(.1891*x.F/x.hv)]},{F:98.0665,mean:.321});
  add('depth','Increment de profunditat','Compara el punt A i Fi sota la mateixa precàrrega.',{
    step:['{finish} − {start}',x=>x.finish-x.start],finish:['{start} + {step}',x=>x.start+x.step]});
  for(const [key,base,name] of [['rb',130,'Rockwell B'],['rc',100,'Rockwell C']]){
    add(key,name,'Cada 0,002 mm addicionals redueixen un punt l’índex. Utilitza la precàrrega i el penetrador de l’escala seleccionada.',{
      [key]:[base+' − {step} / 0,002',x=>Math.round((base-x.step/.002)*1e9)/1e9],step:['('+base+' − {'+key+'}) × 0,002',x=>(base-x[key])*.002]},
      {step:key==='rb'?.09:.096});
  }
  add('probe','Punta qualitativa','Corba fictícia de 0 a 3 mm. Aquesta força no es pot convertir en un índex de duresa.',{
    F:['{peak} × ({deep} / 3)²',x=>x.peak*(x.deep/3)**2],
    deep:['3 × √({F} / {peak})',x=>3*Math.sqrt(x.F/x.peak)]},{F:637.5},x=>x.deep>3||x.F>x.peak?'La penetració simulada acaba a 3 mm.':'');
  add('height','Alçada del pèndol','L’angle s’expressa respecte de la vertical inferior. Els dos costats tenen la mateixa alçada per a un mateix angle absolut.',{
    height:['{radius} × (1 − cos({alpha}))',x=>x.radius*(1-Math.cos(x.alpha))],
    alpha:['arccos(1 − {height} / {radius})',x=>Math.acos(1-x.height/x.radius)]},{},
    x=>x.alpha>Math.PI+1e-10||x.height>2*x.radius?'L’angle ha de ser de 0° a 180° i l’alçada no pot superar el doble del radi.':'');
  add('potential','Energia potencial','Mesura l’alçada des del punt més baix. Utilitzem g = 9,81 m/s².',{
    ep:['{mass} × 9,81 × {height}',x=>x.mass*9.81*x.height],height:['{ep} / ({mass} × 9,81)',x=>x.ep/(x.mass*9.81)]});
  add('kinetic','Energia cinètica','La velocitat intervé al quadrat. Compara el punt B amb el punt C.',{
    ec:['{mass} × {v}² / 2',x=>x.mass*x.v**2/2],v:['√(2 × {ec} / {mass})',x=>Math.sqrt(2*x.ec/x.mass)]});
  add('balance','Energia absorbida','Compara els dos extrems en repòs i descompta les pèrdues del banc. Sense ruptura el valor correspon només a aquest cop.',{
    abs:['{initial} − {end} − {loss}',x=>x.initial-x.end-x.loss],
    end:['{initial} − {abs} − {loss}',x=>x.initial-x.abs-x.loss],
    loss:['{initial} − {end} − {abs}',x=>x.initial-x.end-x.abs]});
  add('section','Secció neta','La proveta té una alçada inicial de 10 mm. Resta la profunditat de l’entalla.',{
    S:['{width} × (10 − {a})',x=>x.width*(10-x.a)],a:['10 − {S} / {width}',x=>10-x.S/x.width]},
    {},x=>x.a>=10?'L’entalla ha de deixar una secció positiva.':'');
  add('index','Energia per secció','Només amb ruptura. Es divideix l’energia absorbida per la secció en cm². Aquest índex no és la tenacitat a fractura.',{
    index:['100 × {abs} / {S}',x=>100*x.abs/x.S],abs:['{index} × {S} / 100',x=>x.index*x.S/100]});
  const groups={
    traccio:'area stress round strain young',
    compressio:'area stress round strain young circleI euler critical',
    flexio:'rectI stiff deflect moment supports bend bendStrain',
    torsio:'polar shear torque gamma tau mises',
    duresa:'mean brinell ratio vickers depth rb rc probe',
    impacte:'height potential kinetic balance section index'
  };
  return {fields,formulas,groups};
})();
