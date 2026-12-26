(function(root){
 'use strict';
 const {model:M,connections:C,solver:S}=root.ThosMotion;
 const blocks=[
  ['Primers muntatges','Connecta fonts, eixos i suports.'],
  ['Engranatges','Relaciona dents, velocitat i sentit.'],
  ['Trens d’engranatges','Combina rodes intermèdies i eixos comuns.'],
  ['Politges i corretges','Canvia diàmetres i creua corretges.'],
  ['Cadenes i fricció','Compara transmissions per contacte i per cadena.'],
  ['Engranatges especials','Explora cargols, corones i planetaris.'],
  ['Transformació del moviment','Converteix el gir en desplaçament.'],
  ['Palanques i elevació','Compara braços, corda i recorregut.'],
  ['Articulacions i repartiment','Investiga pauses, balancins i diferencials.'],
  ['Reptes de disseny','Resol transmissions combinades.']
 ];
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('ca',{maximumFractionDigits:2});
 const near=(a,b)=>Math.abs(a-b)<1e-6;
 const items=[];
 const label=c=>M.library[c.type].label;
 const labels={rpm:'Velocitat',active:'Motor actiu',teeth:'Dents',diameter:'Diàmetre',module:'Mòdul',pitch:'Pas',
  radius:'Radi',starts:'Entrades',crankRadius:'Radi de manovella',rodLength:'Longitud de biela',baseRadius:'Radi base',
  eccentricity:'Excentricitat',sun:'Dents del solar',planet:'Dents del satèl·lit',slots:'Ranures',pairs:'Parelles',
  crank:'Manovella',ground:'Bastidor',coupler:'Biela',rocker:'Balancí',split:'Factor A',inputArm:'Braç d’entrada',outputArm:'Braç de sortida',axis:'Eix'};
 const part=(type,x=0,properties={},y=0)=>({type,x,y,properties});
 const motor=rpm=>part('motor',0,{rpm}), gear=(teeth,x=0,m=2)=>part('gear',x,{teeth,module:m});
 const pulley=(diameter,x=0)=>part('pulley',x,{diameter});
 const chain=(teeth,x=0,pitch=10)=>part('sprocket',x,{teeth,pitch});
 const link=(type,a,b,crossed=false)=>({type,a,b,...(type==='belt'?{crossed}:{})});
 const belt=(a,b,crossed)=>link('belt',a,b,crossed);
 const speed=(i,rpm)=>({i,rpm});
 // The reference is used for the illustration and the graph constraints only.
 // A draft is constructed separately, then passed through the normal editor validator.
 function build(parts,links){
  const p=M.empty();
  for(const d of parts){
   const c=M.create(d.type,d.x,d.y);
   Object.assign(c.properties,d.properties);
   p.components.push(c);
  }
  for(const c of p.components)C.snap(p,c);
  for(const e of links)p.connections.push({...e,id:crypto.randomUUID(),a:p.components[e.a].id,b:p.components[e.b].id});
  return M.validate(p);
 }
 const change=(i,properties)=>({i,properties});
 const move=(i,x,y=0)=>({i,x,y});
 function add(title,task,parts,edits,question,answer,unit,hints,opts={}){
  const id=items.length+1,block=Math.floor((id-1)/10),links=opts.links||[];
  const reference=build(parts,links),draft=structuredClone(parts);
  for(const {i,x,y,properties} of edits){
   const d=draft[i];
   if(x!==undefined){d.x=x;d.y=y;}
   Object.assign(d.properties,properties);
  }
  const starter=build(draft,opts.missing?[]:links);
  const target=opts.target,loose=opts.loose||{};
  const conditions=reference.components.map((c,i)=>{
   const keys=Object.keys(parts[i].properties).filter(k=>!loose[i]?.includes(k));
   return {type:c.type,properties:Object.fromEntries(keys.map(k=>[k,c.properties[k]]))};
  });
  if(target?.angle)reference.components[target.i].rotation=target.angle*Math.PI/180;
  const practice={id,block,title,task,question,answer,unit,hints,starter,reference,conditions,target,focus:opts.focus??edits[0]?.i??1};
  items.push(practice);
 }
 const at=(i,t)=>change(i,{teeth:t});
 const rpm=(i,n)=>change(i,{rpm:n});
 const mount='Arrossega el centre de la peça fins al centre del motor. Deixa-la anar quan aparegui el senyal verd.';
 const measure='Selecciona la sortida i afegeix un tacòmetre des del menú de rotació.';
 const snap='Ajusta primer les propietats. Després apropa les vores fins que el contacte es marqui en verd.';
 const wheelHint='En dues rodes exteriors el sentit canvia. Multiplica les rpm d’entrada per les dents conductores i divideix per les conduïdes.';
 const turns='Quantes voltes completes fa la sortida en un minut, sense tenir en compte el sentit?';
 const sign='Escriu les rpm amb signe. El sentit horari és negatiu.';
 const support=()=>part('support'),shaft=x=>part('shaft',x);
 // 01 · Sources and coaxial mounts
 add('Engega el primer motor','Canvia la velocitat del motor a 60 rpm. Prem ▶ i observa la marca blanca.',
  [motor(60)],[rpm(0,120)],'Quantes voltes fa en 10 segons?',10,'voltes',
  ['Les rpm són voltes per minut. Un minut té 60 segons.','Divideix les rpm per 60 i multiplica pels segons.']);
 add('Gira en sentit horari','Configura el motor perquè giri en sentit horari a 90 rpm.',
  [motor(-90)],[rpm(0,90)],'Quina velocitat angular té, amb signe, en rad/s?',-3*Math.PI,'rad/s',
  ['El signe menys indica gir horari.','Multiplica les rpm amb signe per π i divideix per 30.']);
 add('Un eix solidari','Munta l’eix al motor de 120 rpm. Observa que el motor es dibuixa desplaçat quan queda unit.',
  [motor(120),shaft(0)],[move(1,90)],'Quantes voltes fa l’eix en 5 segons?',10,'voltes',[mount,'Motor i eix units comparteixen les rpm. Divideix per 12 per passar d’un minut a 5 segons.']);
 add('Motor desactivat','Recupera el gir de l’eix sense canviar les 45 rpm del motor.',
  [motor(45),shaft(0)],[change(0,{active:false})],'A quantes rpm gira l’eix després de la reparació?',45,'rpm',
  ['Revisa l’avís de la dreta i selecciona el motor.','Marca «Motor actiu» i mesura la velocitat de l’eix.']);
 add('Un punt fix','Arrossega el suport fins a l’eix del motor de 30 rpm. El suport ha de quedar fix.',
  [motor(30),shaft(0),support()],[move(2,80)],'Quantes voltes fa el suport en un minut?',0,'voltes',
  ['Busca el centre de l’eix, no el cercle desplaçat del motor.','El suport fixa la posició de l’eix al bastidor i no transmet gir.']);
 add('La manovella','Munta la manovella sobre l’eix. Amb la simulació en pausa, arrossega la nansa fins a fer mig gir antihorari.',
  [part('manualCrank'),shaft(0)],[move(0,95)],'Quants graus té mitja volta?',180,'°',
  ['Primer mou la manovella agafant-la pel centre. Després mou només la nansa taronja.','Mira l’angle de la manovella. Una volta completa són 360°.'],{target:{i:0,angle:180}});
 add('Una roda al motor','Munta l’engranatge de 20 dents al motor de 60 rpm. Observa una volta.',
  [motor(60),gear(20)],[move(1,95)],'Quantes dents passen per un punt fix en 3 segons?',60,'dents',
  [mount,'Calcula les voltes en 3 segons i multiplica-les per les dents de la roda.']);
 add('Canvia la nansa','Amb la manovella de l’eix recolzat al suport, ajusta el radi perquè el diàmetre de gir sigui de 80 mm.',
  [part('manualCrank',0,{radius:40}),shaft(0),support()],[change(0,{radius:20})],'Quin radi has triat?',40,'mm',
  ['La nansa dibuixa una circumferència amb centre a l’eix.','El diàmetre és el doble del radi.']);
 add('Un gir cada dos segons','Ajusta el motor que acciona la politja de 60 mm perquè faci una volta antihorària cada 2 segons.',
  [motor(30),pulley(60)],[rpm(0,75)],'Quantes voltes fa en 20 segons?',10,'voltes',
  ['Calcula quants períodes de 2 segons caben en un minut.','La politja està sobre el mateix eix. No hi ha canvi de velocitat.']);
 add('El ventilador invers','Munta la roda de 30 dents al centre de l’eix. Ajusta el motor per fer 3 voltes per segon en sentit horari.',
  [motor(-180),shaft(0),gear(30)],[rpm(0,60),move(2,112)],'Quantes rpm marca el tacòmetre de la roda, amb signe?',-180,'rpm',
  ['Primer ajusta el motor. Busca després el centre real de l’eix.','Multiplica per 60 i fes servir el signe del gir horari.']);
 // 02 · Gear pairs
 function pair(title,n,a,b,task,question,answer,unit,edits,hint,m=2,free=false){
  const out=-n*a/b;
  add(title,task,[motor(n),gear(a,0,m),gear(b,(a+b)*m/2,m)],edits,question,answer,unit,[hint,snap+' '+wheelHint],
   {target:speed(2,out),loose:free?{1:['teeth'],2:['teeth']}:{}});
 }
 pair('Primer contacte',60,20,20,'Uneix les dues rodes de 20 dents per contacte exterior. Conserva les 60 rpm del motor.',sign,-60,'rpm',[move(2,99)],snap);
 pair('Reductor de bicicleta',120,20,40,'Connecta el pinyó de 20 dents a la roda de 40. Mantén les 120 rpm del motor.',turns,60,'voltes',[move(2,120)],measure);
 pair('Multiplica per dos',45,40,20,'El motor de 45 rpm mou 40 dents. Tria les dents de sortida per duplicar la velocitat i torna a engranar.',sign,-90,'rpm',[at(2,30),move(2,112)],'Per girar més de pressa la roda conduïda ha de ser més petita.');
 pair('El reductor 3 a 1',120,20,60,'Amb un motor de 120 rpm i un conductor de 20 dents, aconsegueix 40 rpm en sentit contrari.','Quantes dents té la roda conduïda?',60,'dents',[at(2,25),move(2,130)],'Volem una volta de sortida per cada tres d’entrada.');
 pair('Dents incompatibles',80,18,36,'Iguala els mòduls a 2 mm. Engrana les rodes de 18 i 36 dents amb el motor a 80 rpm.',sign,-40,'rpm',[change(2,{module:3}),move(2,110)],'Consulta l’avís de compatibilitat quan apropis les rodes.');
 pair('Inverteix dues vegades',-90,24,36,'Connecta les rodes de 24 i 36 dents. Inverteix el motor de 90 rpm perquè la sortida sigui antihorària.',sign,60,'rpm',[rpm(0,90),move(2,115)],'El contacte exterior inverteix el sentit imposat pel motor.');
 pair('Distància entre centres',60,24,48,'Fes engranar les rodes de 24 i 48 dents amb mòdul 1,5 mm i entrada de 60 rpm.','Quina distància hi ha entre els centres?',54,'mm',[change(1,{module:2}),move(2,120)],'Suma els dos radis primitius. Cada radi és el mòdul multiplicat per les dents i dividit per dos.');
 pair('Troba la conductora',75,30,50,'La roda de 50 dents ha de girar a −45 rpm. Canvia les dents de la conductora i mantén el motor a 75 rpm.','Quantes dents necessita la conductora?',30,'dents',[at(1,22),move(2,128)],'Aïlla les dents de la conductora a la igualtat de velocitats perifèriques.');
 pair('Disseny lliure 2 a 1',100,16,32,'Tria dues rodes de mòdul 2 mm per obtenir −50 rpm a partir de 100 rpm. S’admet qualsevol parella compatible.','Quantes voltes de motor calen per fer una volta de sortida?',2,'voltes',[at(1,20),at(2,20),move(2,117)],'Escull primer una conductora que permeti duplicar el nombre de dents.',2,true);
 pair('Cinc voltes per tres',72,25,15,'A partir de 72 rpm aconsegueix −120 rpm canviant les dues rodes de mòdul 2 mm.','Quantes voltes fa la sortida en 15 segons?',30,'voltes',[at(1,20),at(2,35),move(2,120)],'Busca una proporció de 5 dents conductores per cada 3 de conduïdes.',2,true);
 // 03 · Intermediate shafts and compound trains
 function train(title,n,z,compound,index,task,question,answer,unit,hint){
  const [a,b,c,d]=z,x=a+b;
  const parts=[motor(n),gear(a),gear(b,x)];
  if(compound)parts.push(shaft(x),gear(c,x),gear(d,x+c+d));
  else parts.push(gear(c,x+b+c));
  const last=parts.length-1, out=n*a/b*(compound?c/d:b/c);
  const edits=[move(last,parts[last].x+90)];
  if(index===2)edits.push(move(2,x,95));
  if(index)edits.push(index===-1?rpm(0,-n):at(index,parts[index].properties.teeth+10));
  add(title,task,parts,edits,question,answer,unit,
   [hint,compound?'Al centre hi ha dues rodes solidàries. Multiplica les dues relacions parcials. '+snap:
    'La roda intermèdia inverteix el gir dues vegades. Les seves dents es cancel·len al càlcul final. '+snap],
   {target:speed(last,out),focus:index>0?index:last});
 }
 train('La roda boja',90,[20,24,40],false,0,'Completa el tren de 20, 24 i 40 dents. Mantén el motor a 90 rpm.',sign,45,'rpm',measure);
 train('Allunya dos eixos',60,[20,40,20],false,2,'Amb dues rodes extremes de 20 dents, col·loca una intermèdia de 40. Entrada de 60 rpm.','Quantes rpm té la roda intermèdia amb signe?',-30,'rpm','Calcula només la primera transmissió.');
 train('Tres girs per volta',40,[45,30,15],false,3,'Amb 40 rpm d’entrada i rodes de 45 i 30 dents, triplica la velocitat final.','Quantes dents calen a la sortida?',15,'dents','La roda de sortida gira més ràpid que la primera.');
 train('Sentit de la cinta',-100,[18,22,36],false,-1,'Connecta el tren de 18, 22 i 36 dents. Ajusta el signe del motor de 100 rpm per obtenir una sortida horària.',sign,-50,'rpm','Compta els contactes abans de triar el signe.');
 train('Un eix doble',120,[20,40,12,24],true,0,'Completa les etapes 20 → 40 i 12 → 24. L’entrada és de 120 rpm.','Quantes rpm té l’eix compartit amb signe?',-60,'rpm','Mesura l’eix entre les dues etapes.');
 train('El torn de taller',120,[20,40,10,50],true,5,'Amb 120 rpm, completa 20 → 40 i 10 → ? per reduir a 12 rpm.','Quantes dents ha de tenir la darrera roda?',50,'dents','Després de la primera etapa queden 60 rpm en valor absolut.');
 train('Recupera el ritme',60,[15,45,36,12],true,0,'Amb el motor a 60 rpm, acobla la sortida del tren 15 → 45 i 36 → 12.',sign,60,'rpm','La primera etapa redueix i la segona multiplica.');
 train('La nòria lenta',96,[16,64,15,45],true,5,'Parteix de 96 rpm. Combina 16 → 64 i 15 → ? perquè la nòria faci 8 rpm.','Quantes voltes d’entrada calen per cada volta final?',12,'voltes','Divideix les rpm d’entrada per les desitjades.');
 train('Dues acceleracions',24,[32,16,40,10],true,5,'Amb 24 rpm, completa les etapes 32 → 16 i 40 → ? per assolir 192 rpm.','Quantes voltes fa la sortida en 5 segons?',16,'voltes','La primera etapa ja duplica les rpm. Busca el factor que falta.');
 train('Transmissió reversible',-180,[20,60,15,30],true,-1,'Completa 20 → 60 i 15 → 30. Ajusta el signe del motor de 180 rpm per tenir sortida horària.','Quina velocitat té l’eix intermedi amb signe?',60,'rpm','El signe de la roda intermèdia és contrari al del motor.');
 // 04–05 · Flexible drives and friction
 const beltHint='Selecciona una politja, prem «Corretja oberta» o «Corretja creuada» i clica l’altra politja.';
 const chainHint='Iguala el pas dels pinyons. Selecciona el primer, prem «Cadena» i clica el segon.';
 function wheels(title,kind,n,a,b,task,question,answer,unit,modify=0,pitch=10){
  const toothed=kind==='chain',friction=kind==='friction',cross=kind==='cross';
  const make=(v,x)=>toothed?chain(v,x,pitch):friction?part('frictionWheel',x,{diameter:v}):pulley(v,x);
  const parts=[motor(n),make(a,0),make(b,friction?(a+b)/2:180)];
  const edits=friction?[move(2,175)]:[];
  if(modify===-1)edits.push(rpm(0,-n));
  if(modify===3)edits.push(change(2,{pitch:pitch+2}));
  if(modify===1||modify===2)edits.push(change(modify,{[toothed?'teeth':'diameter']:modify===1?a+8:b+8}));
  const links=friction?[]:[toothed?link('chain',1,2):belt(1,2,cross)];
  add(title,task,parts,edits,question,answer,unit,[toothed?chainHint:friction?snap:beltHint,
    (toothed?'La cadena conserva el sentit. Usa les dents':friction?'El contacte exterior inverteix el gir. Usa els diàmetres':'La corretja creuada inverteix el gir i l’oberta el conserva. Usa els diàmetres')+
    ' per calcular la relació entre entrada i sortida. '+measure],
   {links,missing:true,target:speed(2,n*a/b*(friction||cross?-1:1)),focus:modify===1?1:2});
 }
 wheels('La corretja oberta','open',60,40,40,'Uneix les politges de 40 mm amb corretja oberta. Conserva les 60 rpm.',sign,60,'rpm');
 wheels('El gir oposat','cross',60,40,40,'Amb dues politges de 40 mm i motor a 60 rpm, inverteix el gir sense canviar-ne el valor absolut.',sign,-60,'rpm');
 wheels('Un ventilador ràpid','open',90,80,40,'Connecta les politges de 80 i 40 mm mantenint el sentit de les 90 rpm d’entrada.',turns,180,'voltes');
 wheels('El tambor lent','open',120,30,90,'El motor de 120 rpm mou una politja de 30 mm. Tria el diàmetre conduït per obtenir 40 rpm.','Quin diàmetre té la politja conduïda?',90,'mm',2);
 wheels('Bobina inversa','cross',80,75,50,'Munta la transmissió de 75 a 50 mm per invertir el sentit de les 80 rpm.',sign,-120,'rpm');
 wheels('Dissenya l’entrada','open',100,36,60,'Amb la conduïda de 60 mm, troba el diàmetre conductor que transforma 100 rpm en 60 rpm.','Quin diàmetre té la conductora?',36,'mm',1);
 wheels('Canvia el sentit del motor','cross',-120,40,80,'Amb una corretja creuada de 40 a 80 mm, ajusta el signe del motor de 120 rpm per obtenir gir antihorari.',sign,60,'rpm',-1);
 wheels('La cinta transportadora','open',75,48,120,'El motor de 75 rpm mou 48 mm de diàmetre. Redueix fins a 30 rpm conservant el sentit.','Quantes voltes fa la conduïda en 12 segons?',6,'voltes',2);
 wheels('Temps de bobinatge','cross',50,90,30,'Amb entrada de 50 rpm i politja de 90 mm, aconsegueix −150 rpm.','Quants segons necessita la sortida per fer 25 voltes?',10,'s',2);
 wheels('La broca de banc','open',180,100,60,'Amb sortida de 60 mm, adapta el diàmetre conductor per passar de 180 a 300 rpm sense invertir el gir.','Quantes voltes per segon fa la broca?',5,'voltes/s',1);
 wheels('La cadena del taller','chain',60,16,32,'Enllaça els pinyons de 16 i 32 dents amb pas de 10 mm i entrada de 60 rpm.',sign,30,'rpm');
 wheels('El pas incorrecte','chain',90,20,30,'Corregeix el pas a 12 mm als dos pinyons de 20 i 30 dents i connecta la cadena. Mantén 90 rpm.',sign,60,'rpm',3,12);
 wheels('Puja la pendent','chain',80,18,36,'El plat de 18 dents gira a 80 rpm. Ajusta el pinyó per reduir a la meitat el gir amb cadena.','Quantes dents necessita el pinyó?',36,'dents',2);
 wheels('Esprint final','chain',70,42,14,'Amb plat de 42 dents i entrada de 70 rpm, triplica la velocitat amb cadena.','Quantes voltes fa la roda en 6 segons?',21,'voltes',2);
 wheels('Pedala enrere','chain',-60,36,24,'Amb els pinyons de 36 i 24 dents, canvia el signe del motor de 60 rpm per avançar en sentit horari.',sign,-90,'rpm',-1);
 wheels('Rodes sense dents','friction',100,50,50,'Posa en contacte les rodes de fricció de 50 mm amb motor a 100 rpm.',sign,-100,'rpm');
 wheels('El rodet de paper','friction',120,30,90,'Fes tangent la roda de 30 mm a la de 90 mm. Entrada de 120 rpm.','Quina distància separa els centres?',60,'mm');
 wheels('Duplicador per contacte','friction',90,80,40,'Amb roda conductora de 80 mm a 90 rpm, duplica la velocitat per fricció.',sign,-180,'rpm',2);
 wheels('La roda motriu','friction',75,32,80,'Troba el diàmetre conductor per moure la roda de 80 mm a −30 rpm amb entrada de 75 rpm.','Quin diàmetre té la conductora?',32,'mm',1);
 wheels('Cinta de retorn','friction',-150,48,120,'Amb roda de 48 mm a −150 rpm, obtén 60 rpm mitjançant fricció ideal.','Quantes voltes fa la conduïda en 45 segons?',45,'voltes',2);
 // 06 · Special transmissions
 function worm(title,n,k,z,task,question,answer,unit,edit){
  add(title,task,[motor(n),part('worm',0,{starts:k,module:2}),part('wormWheel',130,{teeth:z,module:2})],
   edit?[edit]:[],question,answer,unit,['Selecciona el cargol, prem «Engrana» i clica la corona. Mantén les dues peces separades.',
    'Multiplica les rpm del cargol per les entrades i divideix per les dents de la corona.'],
   {links:[link('worm',1,2)],missing:true,target:speed(2,n*k/z),focus:edit?.i??1});
 }
 worm('El cargol reductor',120,1,30,'Enllaça un cargol d’una entrada a 120 rpm i una corona de 30 dents.',sign,4,'rpm');
 worm('Dues entrades',150,2,30,'Amb corona de 30 dents i motor a 150 rpm, ajusta les entrades del cargol per obtenir 10 rpm.','Quantes entrades has necessitat?',2,'entrades',change(1,{starts:1}));
 worm('La taula giratòria',180,1,60,'El cargol d’una entrada gira a 180 rpm. Tria la corona per completar una volta cada 20 segons.','Quantes dents necessita la corona?',60,'dents',at(2,30));
 worm('Mòduls en conflicte',240,3,48,'Repara el mòdul de la corona a 2 mm. Uneix 3 entrades i 48 dents amb el motor a 240 rpm.',sign,15,'rpm',change(2,{module:3}));
 for(const [title,internal,n,a,b,task,q,res,u] of [
  ['Dents cap endins',true,90,20,60,'Engrana el pinyó de 20 dins la corona de 60 dents amb entrada de 90 rpm.',sign,30,'rpm'],
  ['Una corona compacta',true,120,24,72,'Dins la corona, fes que el pinyó de 24 dents a 120 rpm produeixi 40 rpm. Ajusta la corona de mòdul 2.','Quina distància separa els centres?',48,'mm'],
  ['Canvi de pla',false,80,20,40,'Gira l’eix del segon cònic a 90° i engrana 20 amb 40 dents. Mantén l’entrada a 80 rpm.',sign,-40,'rpm'],
  ['Un trepant angular',false,60,30,15,'Amb un cònic de 30 dents i motor de 60 rpm, ajusta la segona roda a 90° per duplicar les rpm.',sign,-120,'rpm']
 ]){
  const first=internal?gear(a):part('bevelGear',0,{teeth:a,axis:0,module:2});
  const second=internal?part('internalGear',b-a,{teeth:b,module:2}):part('bevelGear',a+b,{teeth:b,module:2,axis:90});
  add(title,task,[motor(n),first,second],[move(2,150),...(b===72||b===15?[at(2,b+10)]:[]),...(!internal?[change(2,{axis:0})]:[])],q,res,u,
   [internal?'Col·loca el pinyó dins la corona. La distància és la diferència dels radis.':'Els dos eixos han de ser perpendiculars. Calcula la relació amb les dents.',
    internal?'El gir interior manté el signe. El radi primitiu és mòdul × dents / 2.':wheelHint+' '+snap],{target:speed(2,n*a/b*(internal?1:-1)),focus:2});
 }
 function unitDrive(title,type,n,props,wrong,task,q,res,u,tip,second){
  add(title,task,[motor(n),part(type,0,props)],[change(1,wrong)],q,res,u,[tip,second],{focus:1});
 }
 const planetHint='La corona fixa té les dents del solar més el doble de les d’un satèl·lit.';
 const ratioHint='Divideix les rpm d’entrada per 1 + dents de la corona / dents del solar.';
 unitDrive('El portasatèl·lits','planetary',60,{sun:18,planet:18},{planet:12},'Amb 60 rpm i solar de 18 dents, aconsegueix una corona fixa de 54 dents.','Quantes rpm té el portasatèl·lits?',15,'rpm',planetHint,ratioHint);
 unitDrive('Reducció orbital','planetary',100,{sun:16,planet:24},{planet:16},'Amb solar de 16 dents i entrada de 100 rpm, ajusta els satèl·lits per obtenir 20 rpm.','Quantes dents té la corona resultant?',64,'dents',ratioHint,planetHint);
 // 07 · Linear mechanisms
 function rack(title,n,z,side,task,q,res,u){
  add(title,task,[motor(n),gear(z),part('rack',0,{module:2},side*z)],[move(2,0,-side*80)],q,res,u,
   ['Mou la cremallera verticalment fins que el dentat quedi en contacte. El mòdul ha de coincidir.',
    'Una volta recorre 2πr. Multiplica pels girs per segon. A sota, un gir positiu produeix moviment a la dreta.'],
   {target:{i:2,linear:side*n*z*Math.PI/30}});
 }
 rack('La porta corredissa',60,20,1,'Posa la cremallera sota el pinyó de 20 dents i mòdul 2. Entrada de 60 rpm.','Quina velocitat lineal té cap a la dreta?',40*Math.PI,'mm/s');
 rack('La guia superior',30,30,-1,'Connecta la cremallera damunt del pinyó de 30 dents i mòdul 2. Entrada de 30 rpm.','Quina velocitat lineal indica, amb signe?',-30*Math.PI,'mm/s');
 rack('Desplaçament de la taula',-45,24,1,'Connecta la cremallera sota el pinyó de 24 dents i mòdul 2 a −45 rpm.','Quina distància absoluta recorre en 2 segons?',72*Math.PI,'mm');
 const screwHint='Multiplica el pas pel nombre d’entrades per trobar l’avanç per volta.';
 const sliderHint='La cursa de la corredera és el doble del radi de la manovella.';
 const camHint='L’alçament màxim és el doble de l’excentricitat.';
 unitDrive('Una volta del cargol','leadScrew',60,{pitch:5,starts:1},{pitch:2},'Ajusta el pas d’un cargol d’una entrada per avançar 5 mm per volta a 60 rpm.','Quants mil·límetres avança en 8 segons?',40,'mm',screwHint,'Amb 60 rpm es fa una volta cada segon.');
 unitDrive('La premsa ràpida','leadScrew',90,{pitch:4,starts:3},{starts:1},'Amb pas de 4 mm a 90 rpm, tria les entrades per avançar 18 mm/s.','Quin és l’avanç per volta?',12,'mm',screwHint,'Divideix 18 mm/s per les voltes per segon.');
 unitDrive('La taula retrocedeix','leadScrew',-120,{pitch:2.5,starts:2},{pitch:4},'Una femella de dues entrades ha de retrocedir 10 mm/s a −120 rpm. Ajusta el pas.','Quin pas necessita el cargol?',2.5,'mm',screwHint,'Utilitza el valor absolut de les rpm per calcular el pas.');
 unitDrive('El pistó','crankSlider',30,{crankRadius:30,rodLength:90},{crankRadius:15},'Amb biela de 90 mm a 30 rpm, ajusta la cursa del pistó a 60 mm.','Quin radi té la manovella?',30,'mm',sliderHint,'Activa la traça de la corredera i compara els dos extrems.');
 unitDrive('La bomba alternativa','crankSlider',90,{crankRadius:20,rodLength:100},{crankRadius:12,rodLength:80},'Ajusta la cursa a 40 mm i la biela a cinc vegades el radi. Mantén les 90 rpm.','Quina distància total recorre el pistó en una volta completa?',80,'mm',sliderHint,'Suma l’anada i la tornada.');
 unitDrive('Una vàlvula','camFollower',60,{baseRadius:24,eccentricity:7},{eccentricity:4},'Amb radi base de 24 mm a 60 rpm, aconsegueix un alçament de 14 mm.','Quina excentricitat té la lleva?',7,'mm',camHint,'Segueix l’extrem superior amb una traça.');
 unitDrive('El dosificador','camFollower',120,{baseRadius:30,eccentricity:10},{baseRadius:24,eccentricity:4},'Dissenya una lleva de radi base 30 mm amb 20 mm d’alçament a 120 rpm.','Quantes pujades completes fa en 15 segons?',30,'pujades',camHint,'Cada volta produeix una pujada. Un quart de minut són 15 segons.');
 // 08 · Levers and pulleys
 for(const [title,a,b,task,q,res,u] of [
  ['La palanca doble',60,30,'Amb braç d’entrada de 60 mm, ajusta el braç de sortida per tenir avantatge ideal 2.','Quants mm es mou la sortida si l’entrada es mou 12 mm en vertical, en valor absolut?',6,'mm'],
  ['Guanya recorregut',30,90,'Amb braç d’entrada de 30 mm, triplica el desplaçament a la sortida.','Quina distància es mou la sortida si l’entrada es mou 8 mm?',24,'mm'],
  ['La balança',50,50,'Iguala els recorreguts de la palanca amb un braç d’entrada de 50 mm.','Quin és l’avantatge mecànic ideal?',1,'vegades'],
  ['Una eina de mà',120,30,'Amb 120 mm d’entrada, redueix el recorregut de sortida a una quarta part.','Quantes vegades es multiplica la força en el model ideal?',4,'vegades']
 ])add(title,task+' Prova-la amb la nansa.',[part('manualCrank',0,{radius:45}),part('lever',0,{inputArm:a,outputArm:b})],
  [change(1,{outputArm:40})],q,res,u,['Arrossega la nansa amb la simulació en pausa. Els braços es mouen en sentits oposats.',
   'L’avantatge ideal és entrada / sortida. Per als desplaçaments, inverteix aquest quocient.']);
 const ropeHint='Compta els trams de corda que sostenen la càrrega.';
 const liftHint='Divideix la corda recollida pel nombre de trams. En una volta el torn recull 2πr.';
 unitDrive('Politja fixa','fixedPulley',5,{radius:20},{radius:14},'Ajusta el torn de la politja fixa a 40 mm de diàmetre i 5 rpm.','Quants mm puja la càrrega si reculls 80 mm de corda?',80,'mm',ropeHint,liftHint);
 unitDrive('Politja mòbil','movablePulley',5,{radius:20},{radius:12},'Posa un torn de 40 mm de diàmetre a la politja mòbil de 5 rpm.','Quants mm puja la càrrega si reculls 80 mm de corda?',40,'mm',ropeHint,liftHint);
 unitDrive('Una volta de torn','movablePulley',6,{radius:16},{radius:12},'Amb dues branques portants i 6 rpm, configura un torn de 32 mm de diàmetre.','Quants mm puja la càrrega en una volta?',16*Math.PI,'mm',ropeHint,liftHint);
 unitDrive('Quatre trams','hoist',5,{radius:14,pairs:2},{pairs:3},'Configura el polispast de radi 14 mm i 5 rpm perquè tingui quatre trams portants.','Quants mm de corda cal recollir per pujar 25 mm?',100,'mm',ropeHint,liftHint);
 unitDrive('Sis trams','hoist',5,{radius:18,pairs:3},{pairs:2,radius:14},'Amb un torn de 36 mm de diàmetre a 5 rpm, obtén avantatge ideal 6.','Quants mm puja la càrrega per volta?',6*Math.PI,'mm',ropeHint,liftHint);
 unitDrive('L’elevador de vuit trams','hoist',12,{radius:20,pairs:4},{pairs:2,radius:12},'Munta vuit trams amb un torn de 40 mm de diàmetre a 12 rpm.','Quina és la velocitat d’elevació en valor absolut?',Math.PI,'mm/s',liftHint,'Multiplica el recorregut per volta per les rpm i divideix per 60.');
 // 09 · Linkages, indexing and differential
 const barHint='La manovella ha de poder completar la volta. Observa l’avís de geometria.';
 const barTest='La suma de la biela i el balancí ha de superar la suma del bastidor i la manovella.';
 unitDrive('Desbloqueja el balancí','fourBar',30,{ground:100,crank:25,coupler:90,rocker:60},{crank:80},'Amb bastidor de 100, biela de 90 i balancí de 60 mm, repara el bloqueig amb una manovella d’un quart del bastidor. Mantén les 30 rpm.','Quantes oscil·lacions completes fa en 20 segons?',10,'cicles',barHint,barTest+' Cada volta produeix un cicle.');
 unitDrive('Allarga la biela','fourBar',60,{ground:100,crank:30,coupler:100,rocker:50},{coupler:60},'Amb 60 rpm, bastidor de 100, manovella de 30 i balancí de 50 mm, fes la biela igual al bastidor.','Quin marge queda entre la suma de les dues barres mòbils de sortida i la distància màxima entre els seus extrems lliures?',20,'mm',barHint,'Resta bastidor i manovella a la suma de biela i balancí.');
 unitDrive('La traça del balancí','fourBar',20,{ground:120,crank:20,coupler:110,rocker:65},{crank:35,rocker:40},'Amb bastidor de 120, biela de 110 mm i 20 rpm, fes una manovella d’un sisè del bastidor i un balancí de 65 mm. Observa la traça de l’articulació.','Quin radi té l’arc del balancí?',65,'mm',barHint,'L’extrem de sortida gira al voltant del pivot fix de la dreta.');
 const diffHint='La mitjana de les dues sortides coincideix amb l’entrada.';
 const diffTip='El factor A és la velocitat A dividida per la velocitat d’entrada.';
 unitDrive('La corba suau','differential',40,{split:.5},{split:1},'Amb 40 rpm d’entrada, ajusta el diferencial perquè la sortida A giri a 20 rpm.','Quantes rpm té la sortida B?',60,'rpm',diffTip,diffHint);
 unitDrive('Una roda quieta','differential',30,{split:2},{split:1},'A 30 rpm d’entrada, ajusta el factor per aturar la sortida B.','Quantes rpm té la sortida A?',60,'rpm',diffHint,diffTip);
 unitDrive('Marxa enrere','differential',-50,{split:1.4},{split:.5},'Amb −50 rpm a l’entrada, ajusta la sortida A a −70 rpm.','Quines rpm té B, amb signe?',-30,'rpm',diffTip,diffHint);
 const ratchetHint='Cada volta de la manovella fa avançar una dent, sense retrocés.';
 const stepHint='Divideix 360° pel nombre de dents o de ranures.';
 unitDrive('La clau de trinquet','ratchet',30,{teeth:12},{teeth:18},'Ajusta el trinquet a passos de 30° amb un motor de 30 rpm.','Quantes voltes fa la roda en 2 minuts?',5,'voltes',stepHint,ratchetHint);
 unitDrive('El comptador mecànic','ratchet',60,{teeth:24},{teeth:12},'Amb un motor a 60 rpm, aconsegueix un avanç de 15° per volta.','Quants segons necessita la roda per completar una volta?',24,'s',stepHint,ratchetHint);
 unitDrive('L’indexador de sis posicions','geneva',20,{slots:6},{slots:4},'A 20 rpm, ajusta la creu de Malta perquè cada pas sigui de 60°.','Quants segons necessita per completar una volta de sortida?',18,'s',stepHint,'Multiplica les ranures pels segons que tarda el motor a fer una volta.');
 unitDrive('El carrusel de mostres','geneva',40,{slots:8},{slots:5},'Amb 40 rpm d’entrada, ajusta la creu a passos de 45°. Mesura la diferència entre gir i pausa.','Quina és la velocitat mitjana de sortida amb signe?',-5,'rpm',stepHint,'La creu gira en sentit contrari. Divideix les rpm d’entrada pel nombre de ranures i canvia el signe.');
 // 10 · Mixed stages. Each shaft couples the ends of two different drives.
 const mid='Les dues peces del centre comparteixen eix. Calcula la velocitat intermèdia abans de resoldre la segona etapa.';
 function mix(title,task,parts,edits,links,n,q,res,u,tip){
  add(title,task,parts,edits,q,res,u,[mid,tip],{links,missing:true,target:speed(parts.length-1,n),focus:edits[0]?.i??1});
 }
 mix('La cinta d’embalatge','Combina engranatges 20 → 40 i politges de 40 → 80 mm amb corretja oberta. Entrada de 120 rpm.',
  [motor(120),gear(20),gear(40,60),shaft(60),pulley(40,60),pulley(80,230)],[],[belt(4,5,false)],-30,sign,-30,'rpm',beltHint);
 mix('Una talladora','Amb 90 rpm, completa la corretja creuada de 60 → 30 mm i el parell de 20 → 40 dents.',
  [motor(90),pulley(60),pulley(30,170),shaft(170),gear(20,170),gear(40,230)],[move(5,315)],[belt(1,2,true)],90,sign,90,'rpm',beltHint+' '+snap);
 mix('La politja del molí','Una cadena de 16 → 32 dents rep 120 rpm. Tria el diàmetre final per aconseguir 20 rpm amb una corretja oberta de conductora de 30 mm.',
  [motor(120),chain(16),chain(32,170),shaft(170),pulley(30,170),pulley(90,360)],[change(5,{diameter:60})],[link('chain',1,2),belt(4,5,false)],20,'Quin diàmetre final has triat?',90,'mm',chainHint+' '+beltHint);
 mix('El transportador invers','Amb 80 rpm, munta una corretja creuada de 40 → 80 mm i una cadena de 30 → 15 dents.',
  [motor(80),pulley(40),pulley(80,170),shaft(170),chain(30,170),chain(15,360)],[],[belt(1,2,true),link('chain',4,5)],-80,sign,-80,'rpm',beltHint+' '+chainHint);
 mix('La porta del garatge','Enllaça un cargol de dues entrades i una corona de 40 dents. Amb 200 rpm, ajusta la politja final per obtenir 5 rpm amb corretja oberta des de 30 mm.',
  [motor(200),part('worm',0,{starts:2}),part('wormWheel',130,{teeth:40}),shaft(130),pulley(30,130),pulley(60,300)],[change(5,{diameter:90})],[link('worm',1,2),belt(4,5,false)],5,'Quantes rpm té la corona?',10,'rpm','Prem «Engrana» al cargol i tria la corona. '+beltHint);
 mix('Doble inversió','Connecta les rodes de fricció de 40 → 80 mm i els engranatges de 20 → 40 dents. Amb 120 rpm, busca el gir final.',
  [motor(120),part('frictionWheel',0,{diameter:40}),part('frictionWheel',60,{diameter:80}),shaft(60),gear(20,60),gear(40,120)],[move(5,210)],[],30,sign,30,'rpm','Cada contacte exterior inverteix el signe. '+snap);
 mix('El canvi de pla','Després dels cònics de 20 → 40 dents a 90°, munta una corretja oberta. Ajusta la politja final per recuperar les 75 rpm en sentit contrari amb una conductora de 60 mm.',
  [motor(75),part('bevelGear',0,{teeth:20,axis:0}),part('bevelGear',60,{teeth:40,axis:90}),shaft(60),pulley(60,60),pulley(30,240)],[change(5,{diameter:50})],[belt(4,5,false)],-75,'Quin diàmetre té la politja final?',30,'mm','La corretja ha de duplicar la velocitat que rep del segon cònic. '+beltHint);
 mix('La premsa de precisió','Amb 120 rpm, completa la corretja oberta de 30 → 90 mm. Configura el cargol de dues entrades per avançar 6 mm per volta.',
  [motor(120),pulley(30),pulley(90,180),shaft(180),part('leadScrew',180,{starts:2,pitch:3})],[change(4,{pitch:5})],[belt(1,2,false)],40,'Quina velocitat lineal té la femella?',4,'mm/s',beltHint+' '+screwHint);
 mix('La plataforma intermitent','Amb 120 rpm i cadena de 12 → 36 dents, configura una creu de Malta de pas 60°.',
  [motor(120),chain(12),chain(36,190),shaft(190),part('geneva',190,{slots:6})],[change(4,{slots:4})],[link('chain',1,2)],40,'Quants segons passen entre dos inicis d’avanç?',1.5,'s',chainHint+' Cada volta del pinyó conduït produeix un pas.');
 mix('El reductor final','Amb 180 rpm, connecta la corretja oberta de 30 → 90 mm. Ajusta els satèl·lits del planetari de solar 18 per obtenir 15 rpm al portasatèl·lits.',
  [motor(180),pulley(30),pulley(90,200),shaft(200),part('planetary',200,{sun:18,planet:18})],[change(4,{planet:12})],[belt(1,2,false)],60,'Quantes voltes de motor calen per cada volta del portasatèl·lits?',12,'voltes',beltHint+' '+ratioHint);
 // Match the labelled graph, never coordinates, array order, ids or the drawing scale.
 function check(item,raw){
  let p;
  try{p=M.validate(raw);}catch{return 'Revisa les propietats de les peces. Hi ha un valor fora dels límits.';}
  C.revalidate(p);
  const sol=S.solve(p),ref=item.reference;
  const counts=parts=>parts.reduce((m,c)=>m.set(c.type,(m.get(c.type)||0)+1),new Map());
  const required=counts(ref.components),present=counts(p.components);
  for(const [type,n]of required)if((present.get(type)||0)<n)return 'Falten peces de tipus «'+M.library[type].label+'». En calen '+n+'.';
  if(p.components.length!==ref.components.length)return 'Hi ha peces de més. Compara el muntatge amb la llista de material.';
  if(p.components.some(c=>c.type==='motor'&&!c.properties.active))return 'El motor està desactivat. Revisa les propietats.';
  const conflict=sol.diagnostics.find(d=>d.kind==='CONFLICT');
  if(conflict)return conflict.message;
  const candidates=item.conditions.map(r=>p.components.filter(c=>c.type===r.type&&Object.entries(r.properties).every(([k,v])=>near(c.properties[k],v))));
  for(let i=0;i<candidates.length;i++)if(!candidates[i].length){
   const r=item.conditions[i],parts=p.components.filter(c=>c.type===r.type);
   const key=Object.keys(r.properties).find(k=>!parts.some(c=>near(c.properties[k],r.properties[k])));
   return 'Revisa '+(key?'«'+labels[key]+'»':'les propietats')+' de la peça «'+M.library[r.type].label+'».';
  }
  const pos=new Map(ref.components.map((c,i)=>[c.id,i]));
  const edges=ref.connections.map(e=>({...e,a:pos.get(e.a),b:pos.get(e.b)}));
  const map=[],used=new Set();
  const linked=e=>p.connections.some(x=>x.type===e.type&&x.crossed===e.crossed&&
    ((x.a===map[e.a].id&&x.b===map[e.b].id)||(x.a===map[e.b].id&&x.b===map[e.a].id)));
  function match(i){
   if(i===candidates.length)return true;
   for(const c of candidates[i]){
    if(used.has(c.id))continue;
    map[i]=c;used.add(c.id);
    if(edges.every(e=>e.a>i||e.b>i||linked(e))&&match(i+1))return true;
    used.delete(c.id);
   }
   return false;
  }
  if(!match(0)){
   for(const e of edges){
    if(p.connections.some(x=>x.type===e.type&&x.crossed===e.crossed))continue;
    if(e.type==='belt')return 'Cal una corretja '+(e.crossed?'creuada.':'oberta.');
    if(e.type==='chain')return chainHint;
    if(e.type==='worm')return 'Selecciona el cargol, prem «Engrana» i clica la corona.';
    if(e.type==='shaft'||e.type==='support')return 'Apropa els centres de les peces que comparteixen eix.';
    return snap;
   }
   return 'Revisa l’ordre de les peces i les unions de cada etapa. Després de canviar dimensions torna a apropar les rodes.';
  }
  const t=item.target;
  if(t){
   const c=map[t.i],s=sol.states.get(c.id);
   if(t.rpm!==undefined&&!near(s.rpm,t.rpm))return 'La sortida gira a '+fmt(s.rpm)+' rpm. Revisa la relació i el sentit de gir.';
   if(t.linear!==undefined&&!near(s.linearSpeed,t.linear))return 'Revisa si la cremallera és a sobre o a sota del pinyó.';
   if(t.angle!==undefined&&Math.abs(c.rotation*180/Math.PI-t.angle)>5)return 'Arrossega la nansa fins als 180° antihoraris. Tens un marge de 5°.';
  }
  return '';
 }
 function grade(item,p,answer){
  const issue=check(item,p),str=String(answer??'').trim().replace(',','.');
  const valid=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(str);
  const correct=valid&&Math.abs(Number(str)-item.answer)<.005001;
  return {issue,valid,correct,points:(issue?0:2)+(correct?1:0)};
 }
 const api={items,blocks,check,grade,fmt,label};
 root.ThosMotion.practices=api;
 if(typeof module!=='undefined')module.exports=api;
})(globalThis);
