// Quadern compartit pels sis laboratoris. Les claus de les pràctiques són estables.
(() => {
  'use strict';
  const key = 'THOSMATERIAL-QUADERN';
  const $ = id => document.getElementById(id);
  const names = {traccio:'Tracció',compressio:'Compressió',flexio:'Flexió',torsio:'Torsió',duresa:'Duresa',impacte:'Impacte'};
  const tensile = !!$('strain');
  const current = tensile ? 'traccio' : document.querySelector('[data-test][aria-current]')?.dataset.test || 'compressio';
  const compressive=current==='compressio';
  const bending=current==='flexio';
  const twisting=current==='torsio';
  const hardness=current==='duresa';
  const impact=current==='impacte';
  const lab=compressive?compressionLab:bending?flexionLab:twisting?torsionLab:hardness?hardnessLab:impact?impactLab:null;
  const comparator=tensile?comparison:lab?.comparison;
  const indent=(id,method,point='Fi',diameter=5,load=10)=>[id,null,null,point,method,diameter,load];
  const strike=(id,point='Fi',settings={})=>[id,null,null,point,settings];
  const experiments = [
    {id:'traccio-diametre', lab:'traccio', title:'El doble de diàmetre',
     cases:[['steel',100,10,'D'],['steel',100,20,'D']],
     question:'En duplicar el diàmetre, què passa al punt D?',
     choices:['La força es duplica.','La força es quadruplica i la tensió es manté.','La tensió es quadruplica.'], correct:1},
    {id:'traccio-longitud',lab:'traccio',title:'Quina s’allarga més?',
     cases:[['steel',100,10,'D'],['steel',200,10,'D']],
     question:'Com canvia l’allargament quan dupliquem la longitud inicial?',
     choices:['Es duplica i el percentatge de deformació es manté.','Es manté.','Es redueix a la meitat.'],correct:0},
    {id:'traccio-limits',lab:'traccio',title:'Del límit elàstic al màxim',
     cases:[['steel',100,10,'B'],['steel',100,10,'D']],
     question:'Què ens indica el punt D d’aquest acer?',
     choices:['Comença el tram proporcional.','La proveta ja no transmet força.','La tensió nominal arriba al màxim.'],correct:2},
    {id:'traccio-estriccio',lab:'traccio',title:'Del coll a la ruptura',
     cases:[['steel',100,10,'D'],['steel',100,10,34],['steel',100,10,'E']],
     question:'Què li passa a la proveta entre el màxim D i la ruptura E?',
     choices:['La proveta es trenca a D.','La força augmenta fins a E perquè la proveta s’allarga.','Es forma un coll i la força disminueix. Després de la ruptura deixa de transmetre força.'],correct:2},
    {id:'traccio-recuperacio',lab:'traccio',title:'Què queda quan traiem la força?',
     cases:[['steel',100,10,'B'],['steel',100,10,'B','unloaded'],['steel',100,10,'D'],['steel',100,10,'D','unloaded']],
     question:'Amb la força a zero, quina proveta ha recuperat tota la longitud inicial?',
     choices:['Només la que hem descarregat des de B.','Totes dues, perquè F és zero.','Només la que hem descarregat des de D.'],correct:0},
    {id:'traccio-recarrega',lab:'traccio',title:'El camí de tornada',
     cases:[['steel',100,10,'C'],['steel',100,10,'C','unloaded'],['steel',100,10,'C','reloaded']],
     question:'Què ha passat durant la recàrrega fins a C?',
     choices:['Hem començat a l’origen O.','Hem recuperat la força de C partint d’un allargament permanent.','Hem afegit 4,81 mm més a l’allargament permanent.'],correct:1},
    {id:'traccio-corbes',lab:'traccio',title:'Dues provetes, una sola corba?',compare:'force',
     cases:[['steel',100,10,'D'],['steel',200,20,'D']],
     question:'En quin diagrama coincideixen les corbes d’aquestes dues provetes?',
     choices:['Només a F – ΔL.','Només a σ – ε.','En tots dos diagrames.'],correct:1},
    {id:'traccio-rigidesa',lab:'traccio',title:'Acer o alumini?',compare:'stress',
     cases:[['steel',100,10,.05],['aluminum',100,10,.05]],
     question:'Quin material té més mòdul de Young segons les dues lectures?',
     choices:['L’acer, amb un mòdul tres vegades més gran.','L’alumini, perquè requereix menys força.','Són iguals perquè s’han allargat el mateix.'],correct:0},
    {id:'traccio-ductilitat',lab:'traccio',title:'Més resistent, més dúctil?',compare:'stress',includeRupture:true,
     cases:[['steel',100,10,'D'],['steelhigh',100,10,'D']],
     question:'Què distingeix l’acer alt en carboni de l’acer baix en carboni en aquest model?',
     choices:['Arriba a una tensió més alta i s’allarga més abans de trencar-se.','Tenen la mateixa resistència perquè tenen el mateix mòdul de Young.','Arriba a una tensió més alta, però admet menys deformació abans de trencar-se.'],correct:2},
    {id:'compressio-esveltesa',lab:'compressio',title:'Una barra curta i una de llarga',
     cases:[['steel',120,10,50],['steel',800,10,50]],
     question:'Quina de les dues barres presenta vinclament en aquest model?',
     choices:['La de 120 mm.','La de 800 mm.','Totes dues.'],correct:1},
    {id:'compressio-euler',lab:'compressio',title:'Quan comença el vinclament?',compressionData:true,
     cases:[['steel',400,10,'A'],['steel',800,10,'A']],
     question:'Què passa amb la força crítica quan dupliquem la longitud d’aquestes barres?',
     choices:['Es redueix a la meitat.','Es manté perquè l’acer és el mateix.','Es redueix a una quarta part.'],correct:2},
    {id:'compressio-formigo',lab:'compressio',title:'Després del màxim',compressionData:true,
     cases:[['concrete',120,20,'A'],['concrete',120,20,'B']],
     question:'Per què baixa la força mentre les plaques encara s’acosten?',
     choices:['Les fissures redueixen la capacitat de càrrega de la proveta.','Les plaques s’han separat i el formigó recupera la forma.','La proveta s’ha vinclat com una barra llarga.'],correct:0},
    {id:'compressio-fibres',lab:'compressio',title:'Com s’aixafa la fusta?',compressionData:true,
     cases:[['wood',120,20,'A'],['wood',120,20,'B'],['wood',120,20,84],['wood',120,20,'C']],
     question:'En quin tram augmenta més la tensió per cada mil·límetre addicional d’escurçament?',
     choices:['Entre A i B, quan les fibres s’aixafen.','Entre B i el 84 %, quan les fibres es compacten.','Als dos trams per igual.'],correct:1},
    {id:'compressio-marques',lab:'compressio',title:'Què ens diuen les marques?',compressionData:true,
     view3d:'contour',
     cases:[['steel',120,20,'O'],['steel',120,20,50],['steel',120,20,'Fi']],
     question:'Què ha passat entre la primera i l’última lectura?',
     choices:['Les marques se separen i la proveta s’aprima.','Les marques s’acosten i el centre s’eixampla sense desviar-se de l’eix.','La barra es corba lateralment sense escurçar-se.'],correct:1},
    {id:'compressio-eix',lab:'compressio',title:'Del llindar al col·lapse',compressionData:true,
     view3d:'axis',
     cases:[['steel',800,10,'A'],['steel',800,10,25],['steel',800,10,'B']],
     question:'Com evoluciona la barra després del llindar A en aquesta simulació?',
     choices:['La desviació lateral creix mentre la força disminueix.','La desviació lateral màxima coincideix amb la força màxima a A.','La barra es trenca en dues parts tan bon punt arriba a A.'],correct:0},
    {id:'compressio-dany',lab:'compressio',title:'Els mateixos mil·límetres, el mateix dany?',compressionData:true,
     view3d:'damage',
     cases:[['steel',120,20,60],['brick',120,20,60]],
     question:'Què podem concloure a partir de la mateixa reducció de longitud?',
     choices:['Les dues provetes transmeten la mateixa força.','Les dues provetes estan fracturades.','L’acer s’ha deformat plàsticament i el maó ja s’ha fracturat.'],correct:2},
    {id:'compressio-retorn',lab:'compressio',title:'Recupera els 120 mm?',compressionData:true,view3d:'contour',
     cases:[['steel',120,20,'A'],['steel',120,20,'A','unloaded'],['steel',120,20,50],['steel',120,20,50,'unloaded']],
     question:'En quin cas queda un escurçament permanent quan la força arriba a zero?',
     choices:['Només en descarregar des del 50 % del recorregut.','En tots dos casos, perquè el plat ha baixat.','En cap dels dos casos, perquè la força final és zero.'],correct:0},
    {id:'compressio-recarrega',lab:'compressio',title:'El segon descens del plat',compressionData:true,view3d:'contour',
     cases:[['aluminum',100,20,50],['aluminum',100,20,50,'unloaded'],['aluminum',100,20,50,'reloaded']],
     question:'Quin recorregut fa el plat per recuperar la força de la primera lectura?',
     choices:['Torna a baixar 0,60 mm des de la posició descarregada.','Baixa uns 0,14 mm, la part que havia recuperat la proveta.','Baixa uns 0,46 mm, tota la part permanent.'],correct:1},
    {id:'compressio-metalls',lab:'compressio',title:'Acer i coure sota la premsa',compressionData:true,view3d:'contour',
     cases:[['steel',100,20,10],['steel',100,20,10,'unloaded'],['copper',100,20,10],['copper',100,20,10,'unloaded']],
     question:'Per què, amb el mateix escurçament imposat, només queda més curta la proveta de coure?',
     choices:['Perquè el coure té menys secció.','Perquè l’acer ha rebut menys força.','Perquè el coure ha superat el seu límit elàstic i l’acer encara no.'],correct:2},
    {id:'compressio-columna',lab:'compressio',title:'Una columna el doble de llarga',compressionData:true,compare:'force',view3d:'axis',
     cases:[['steel',300,10,'A'],['steel',600,10,'A']],
     question:'Quan dupliquem només la longitud, com canvien la força crítica i l’escurçament al punt A?',
     choices:['Tots dos es redueixen a la meitat.','La força es redueix a un quart i l’escurçament a la meitat.','La força es redueix a un quart i l’escurçament es duplica.'],correct:1},
    {id:'compressio-proporcions',lab:'compressio',title:'Què pesa més, el diàmetre o la longitud?',compressionData:true,compare:'force',view3d:'axis',
     cases:[['steel',300,10,'A'],['steel',600,20,'A']],
     question:'Si dupliquem alhora la longitud i el diàmetre, què passa al llindar de vinclament?',
     choices:['La força crítica es multiplica per quatre i la tensió crítica es manté.','La força i la tensió crítiques es mantenen.','La força crítica es multiplica per setze i la tensió crítica per quatre.'],correct:0},
    {id:'compressio-rigidesa',lab:'compressio',title:'Acer o alumini, quin suporta més càrrega?',compressionData:true,compare:'force',view3d:'axis',
     cases:[['steel',600,10,'A'],['aluminum',600,10,'A']],
     question:'Quina diferència hi ha entre les barres quan arriben al punt A?',
     choices:['Les dues suporten la mateixa força perquè tenen les mateixes dimensions.','L’acer suporta el triple de força i s’escurça el triple.','L’acer suporta el triple de força amb el mateix escurçament.'],correct:2},
    {id:'flexio-suports',lab:'flexio',title:'La distància entre suports',
     cases:[['steel',120,10,20],['steel',240,10,20]],
     question:'Quina biga té més rigidesa a flexió, mesurada com a F/δ?',
     choices:['La de 120 mm.','La de 240 mm.','Tenen la mateixa rigidesa.'],correct:0},
    {id:'flexio-reaccions',lab:'flexio',title:'Qui sosté la càrrega?',beam:'supports',view3d:'front',
     cases:[['steel',240,10,{force:180}],['steel',240,10,{force:360}]],
     question:'Amb una càrrega central de 360 N, quina força fa cada suport sobre la biga?',
     choices:['360 N cap amunt.','180 N cap amunt.','180 N cap avall.'],correct:1},
    {id:'flexio-moment',lab:'flexio',title:'Del suport al centre',beam:'section',view3d:'front',
     cases:[['steel',240,10,{force:360},null,10,25],['steel',240,10,{force:360},null,10,50]],
     question:'En passar de L/4 al centre, què es duplica?',
     choices:['La fletxa local i la força aplicada.','La fletxa local i el moment.','El moment i la tensió exterior.'],correct:2},
    {id:'flexio-fibres',lab:'flexio',title:'Dues cares i un eix neutre',beam:'stress',view3d:'fibres',
     cases:[['steel',240,10,{force:180}],['steel',240,10,{force:360}]],
     question:'Quan pressionem cap avall, què passa a les fibres del centre?',
     choices:['Les superiors s’escurcen i les inferiors s’allarguen.','Totes s’escurcen igual.','Les superiors s’allarguen i les inferiors s’escurcen.'],correct:0},
    {id:'flexio-recorregut',lab:'flexio',title:'On és el punt A?',beam:'stress',view3d:'front',
     cases:[['pvc',600,10,50],['pvc',600,10,'Fi']],
     question:'Per què aquesta biga de PVC arriba a Fi sense passar per A?',
     choices:['El PVC no té límit elàstic.','El recorregut s’acaba abans d’arribar al límit del model.','El punt Fi sempre indica ruptura.'],correct:1},
    {id:'flexio-retorn',lab:'flexio',title:'Queda doblegada?',beam:'cycle',view3d:'front',
     cases:[['steel',240,10,'A'],['steel',240,10,'A','unloaded'],['steel',240,10,'B'],['steel',240,10,'B','unloaded']],
     question:'En quin cas queda fletxa quan la força torna a zero?',
     choices:['En tots dos casos.','Només en descarregar des d’A.','Només en descarregar des de B.'],correct:2},
    {id:'flexio-recarrega',lab:'flexio',title:'El segon descens del punxó',beam:'cycle',view3d:'front',
     cases:[['steel',240,10,'B'],['steel',240,10,'B','unloaded'],['steel',240,10,'B','reloaded']],
     question:'Quant baixa el punxó en la recàrrega fins a B?',
     choices:['Uns 1,524 mm.','Uns 2,736 mm.','Uns 1,212 mm.'],correct:0},
    {id:'flexio-gir',lab:'flexio',title:'Plana o de cantell?',beam:'stress',compare:'force',
     cases:[['steel',240,10,{force:360},null,20],['steel',240,20,{force:360},null,10]],
     question:'Què passa en girar la peça de 10 a 20 mm d’alçada amb la mateixa força?',
     choices:['La fletxa es redueix a la meitat.','La fletxa es redueix a un quart.','La fletxa no canvia perquè l’àrea és la mateixa.'],correct:1},
    {id:'flexio-materials',lab:'flexio',title:'Acer o alumini sota la mateixa força?',beam:'stress',compare:'stress',
     cases:[['steel',240,10,{force:180}],['aluminum',240,10,{force:180}]],
     question:'A igual geometria i força, què distingeix l’alumini de l’acer?',
     choices:['Té tres vegades més tensió.','Té la mateixa fletxa.','Té la mateixa tensió i tres vegades més fletxa.'],correct:2},
    {id:'flexio-llum',lab:'flexio',title:'El mateix llibre, el doble de llum',beam:'supports',compare:'force',
     cases:[['steel',120,10,{force:360}],['steel',240,10,{force:360}]],
     question:'Què passa quan dupliquem la llum mantenint 360 N al centre?',
     choices:['El moment màxim es duplica i la fletxa es multiplica per vuit.','Tots dos es dupliquen.','La fletxa es multiplica per quatre i el moment no varia.'],correct:0},
    {id:'torsio-diametre',lab:'torsio',title:'El gir d’un eix',view3d:'front',
     cases:[['steel',800,10,{angle:3.75}],['steel',800,20,{angle:3.75}]],
     question:'Per quin factor es multiplica el parell en duplicar el diàmetre?',
     choices:['Per 2.','Per 4.','Per 16.'],correct:2},
    {id:'torsio-angle',lab:'torsio',title:'Del grau al radiant',shaft:'surface',view3d:'end',
     cases:[['steel',400,20,{angle:1}],['steel',400,20,{angle:2}]],
     question:'Quin angle entra a la fórmula T = kθ quan la pantalla indica 2° i k està en N·m/rad?',
     choices:['0,03491 rad.','2 rad.','0,01745 rad.'],correct:0},
    {id:'torsio-radi',lab:'torsio',title:'On és més gran el cisallament?',shaft:'radius',view3d:'end',
     cases:[0,50,100].map(x=>['steel',400,20,{torque:40},null,0,x]),
     question:'Com canvia la tensió quan passes de mig radi a la superfície?',
     choices:['Es manté.','Es duplica.','Es quadruplica.'],correct:1},
    {id:'torsio-plasticitat',lab:'torsio',title:'La primera capa que cedeix',shaft:'surface',view3d:'front',
     cases:[['steel',400,20,'A'],['steel',400,20,'B']],
     question:'Per què T augmenta entre A i B si la tensió exterior es manté?',
     choices:['Perquè augmenta el diàmetre.','Perquè tot l’eix continua sent elàstic.','Perquè les capes interiors encara poden assumir més tensió.'],correct:2},
    {id:'torsio-paret',lab:'torsio',title:'El replà del tub',shaft:'surface',view3d:'end',diagram:'force',
     cases:[['steel',400,20,'B',null,12],['steel',400,20,'Fi',null,12]],
     question:'Què representa el tram horitzontal de T – θ en aquest tub ideal?',
     choices:['Tota la paret ha plastificat i el gir augmenta amb parell constant.','El tub s’ha trencat i T és zero.','El gir queda bloquejat.'],correct:0},
    {id:'torsio-retorn',lab:'torsio',title:'Recupera la marca inicial?',shaft:'cycle',view3d:'end',
     cases:[['steel',400,20,'A'],['steel',400,20,'A','unloaded'],['steel',400,20,'B'],['steel',400,20,'B','unloaded']],
     question:'Quan queda un gir permanent al banc?',
     choices:['Sempre que el parell arriba a zero.','Només en descarregar des de B.','Només en descarregar des d’A.'],correct:1},
    {id:'torsio-residual',lab:'torsio',title:'Parell zero, tensió zero?',shaft:'radius',view3d:'end',diagram:'stress',
     cases:[['steel',400,20,'B','unloaded',0,50],['steel',400,20,'B','unloaded',0,100]],
     question:'Què observes després de retirar el parell des de B?',
     choices:['Totes les tensions són zero.','Totes les tensions tenen el mateix signe.','Hi ha tensions de signe oposat amb parell resultant nul.'],correct:2},
    {id:'torsio-recarrega',lab:'torsio',title:'El segon gir de la mordassa',shaft:'cycle',view3d:'end',
     cases:[['steel',400,20,'B'],['steel',400,20,'B','unloaded'],['steel',400,20,'B','reloaded']],
     question:'Quant gira la mordassa en recarregar fins a B?',
     choices:['Uns 6,33°.','Uns 9,81°.','Uns 3,47°.'],correct:0},
    {id:'torsio-longitud',lab:'torsio',title:'El doble de longitud',shaft:'surface',compare:'force',
     cases:[['steel',400,20,{torque:40}],['steel',800,20,{torque:40}]],
     question:'Què passa si dupliques L i mantens el parell i la secció?',
     choices:['Es dupliquen θ i τ.','Es duplica θ i es manté τ.','θ es redueix a la meitat.'],correct:1},
    {id:'torsio-materials',lab:'torsio',title:'Acer o alumini?',shaft:'surface',compare:'stress',
     cases:[['steel',400,20,{torque:40}],['aluminum',400,20,{torque:40}]],
     question:'Amb el mateix parell, què distingeix l’alumini de l’acer del model?',
     choices:['Té tres vegades més tensió.','Té la mateixa deformació.','Es deforma el triple amb la mateixa tensió exterior.'],correct:2},
    {id:'torsio-buidat',lab:'torsio',title:'Què costa buidar el centre?',shaft:'geometry',compare:'force',
     cases:[['steel',400,20,{angle:2}],['steel',400,20,{angle:2},null,12]],
     question:'Si fem un forat de 12 mm dins un eix de 20 mm, quant disminueix la rigidesa?',
     choices:['Un 12,96 %.','Un 36 %.','Un 60 %.'],correct:0},
    {id:'torsio-massa',lab:'torsio',title:'Mateixa massa, diferent rigidesa',shaft:'geometry',compare:'force',
     cases:[['steel',400,16,{torque:40}],['steel',400,20,{torque:40},null,12]],
     question:'Amb la mateixa quantitat d’acer, quin eix gira menys amb 40 N·m?',
     choices:['El massís de 16 mm.','El tub de 20 mm amb forat de 12 mm.','Tots dos giren igual.'],correct:1},
    {id:'duresa-penetracio',lab:'duresa',title:'La mateixa penetració',
     cases:[['steel',null,null,50],['pvc',null,null,50]],
     question:'Quin material requereix més força segons la simulació?',
     choices:['El PVC.','L’acer.','Tots dos requereixen la mateixa força.'],correct:1},
    {id:'duresa-cicle',lab:'duresa',title:'Què queda quan retirem la bola?',hardData:'cycle',view3d:'cut',diagram:'cycle',
     cases:[indent('steel','hb','B'),indent('steel','hb','C'),indent('steel','hb')],
     question:'Què passa entre la força màxima i la retirada completa de la bola?',
     choices:['La profunditat disminueix i queda una empremta.','Desapareix tota la penetració.','La profunditat es manté sempre al màxim.'],correct:0},
    {id:'duresa-brinell',lab:'duresa',title:'Dues mesures per a una empremta',hardData:'optical',view3d:'detail',
     cases:[indent('steel','hb')],
     question:'Quina longitud fas servir com a d a la fórmula de Brinell?',
     choices:['El diàmetre de la bola.','La profunditat màxima.','La mitjana dels dos diàmetres de l’empremta.'],correct:2},
    {id:'duresa-metalls',lab:'duresa',title:'Acer o alumini sota la mateixa bola?',hardData:'optical',compare:'depth',
     cases:[indent('steel','hb'),indent('aluminum','hb')],
     question:'A igual bola i càrrega, quina mostra té una duresa Brinell més alta?',
     choices:['L’alumini perquè té l’empremta més ampla.','L’acer perquè té l’empremta més petita.','Totes dues perquè reben la mateixa força.'],correct:1},
    {id:'duresa-escala',lab:'duresa',title:'Una bola el doble de gran',hardData:'optical',compare:'depth',
     cases:[indent('steel','hb','Fi',2.5),indent('steel','hb')],
     question:'En duplicar D i mantenir K, què passa amb la força i el diàmetre de l’empremta?',
     choices:['La força es quadruplica i d gairebé es duplica.','La força i d es dupliquen.','La força no varia i d es redueix a la meitat.'],correct:0},
    {id:'duresa-rang',lab:'duresa',title:'Una empremta fora de rang',hardData:'optical',
     cases:[indent('aluminum','hb','Fi',5,30),indent('aluminum','hb')],
     question:'Quina lectura compleix el criteri de mida de l’empremta?',
     choices:['Només la de K = 30.','Les dues, perquè són d’alumini.','Només la de K = 10.'],correct:2},
    {id:'duresa-vickers',lab:'duresa',title:'Els quatre vèrtexs de Vickers',hardData:'optical',view3d:'detail',
     cases:[indent('steel','hv')],
     question:'Si mesures una diagonal massa curta i mantens l’altra correcta, què passa amb HV?',
     choices:['Disminueix.','Augmenta.','No varia.'],correct:1},
    {id:'duresa-carrega',lab:'duresa',title:'De HV 5 a HV 20',hardData:'optical',compare:'depth',
     cases:[indent('steel','hv','Fi',5,5),indent('steel','hv','Fi',5,20)],
     question:'Si la duresa del model es manté i la força es quadruplica, com canvia la diagonal mitjana?',
     choices:['Gairebé es duplica.','Es quadruplica.','Es manté.'],correct:0},
    {id:'duresa-zero',lab:'duresa',title:'Rockwell i el zero de referència',hardData:'cycle',view3d:'cut',diagram:'cycle',
     cases:[indent('steel','rb','A'),indent('steel','rb','B'),indent('steel','rb')],
     question:'Quines profunditats cal restar per obtenir Δh?',
     choices:['La màxima B menys la inicial A.','La final Fi menys la màxima B.','La final Fi menys la inicial A.'],correct:2},
    {id:'duresa-hrbw',lab:'duresa',title:'Quant valen dos micròmetres?',hardData:'cycle',compare:'depth',
     cases:[indent('steel','rb'),indent('copper','rb')],
     question:'En aquesta escala, què implica una diferència de 0,080 mm més de penetració permanent?',
     choices:['40 punts més de duresa.','40 punts menys de duresa.','8 punts menys de duresa.'],correct:1},
    {id:'duresa-hrc',lab:'duresa',title:'Dos acers trempats',hardData:'cycle',compare:'depth',
     cases:[indent('tempered','rc'),indent('toolsteel','rc')],
     question:'Quina mostra té la duresa HRC més alta?',
     choices:['La B, amb un increment de profunditat menor.','La A, amb un increment de profunditat més gran.','Són iguals perquè el penetrador és el mateix.'],correct:0},
    {id:'duresa-metodes',lab:'duresa',title:'Un acer, dues escales',hardData:'optical',compare:'depth',
     cases:[indent('steel','hb'),indent('steel','hv')],
     question:'Com informes dels dos resultats?',
     choices:['En faig la mitjana.','Resto HBW d’HV per saber quant s’ha endurit.','Indico cada índex amb el seu mètode i la càrrega corresponent.'],correct:2},
    {id:'impacte-model',lab:'impacte',title:'Què ens diu el control?',diagram:'energy',
     cases:[strike('steel','Fi',{mode:'control'}),strike('pvc','Fi',{mode:'control'})],
     question:'Quina conclusió permeten les dues lectures iguals?',
     choices:['El control dona una resposta fixa per a les dues mostres.','L’acer i el PVC reals absorbeixen sempre la mateixa energia.','El PVC és més resistent.'],correct:0},
    {id:'impacte-mostres',lab:'impacte',title:'Quin cop deixa pujar més el pèndol?',impactData:'result',compare:'energy',view3d:'front',
     cases:[strike('steel'),strike('pvc')],
     question:'Amb quina mostra arriba més amunt el pèndol després del cop?',
     choices:['Amb l’acer, perquè absorbeix més energia.','Amb el PVC, perquè queda més energia al pèndol.','Amb totes dues arriba al mateix angle.'],correct:1},
    {id:'impacte-descens',lab:'impacte',title:'De l’alçada a la velocitat',impactData:'motion',diagram:'kinetic',view3d:'front',
     cases:[strike('steel','O'),strike('steel','A'),strike('steel','B')],
     question:'Què es manté constant durant la baixada ideal?',
     choices:['La velocitat.','L’energia potencial.','La suma de les energies potencial i cinètica.'],correct:2},
    {id:'impacte-cop',lab:'impacte',title:'Un instant abans i després del cop',impactData:'motion',diagram:'kinetic',view3d:'detail',
     cases:[strike('steel','B'),strike('steel','C')],
     question:'Quanta energia ha rebut la proveta entre B i C?',
     choices:['96 J.','198,30 J.','294,30 J.'],correct:0},
    {id:'impacte-angle',lab:'impacte',title:'Sortir de més amunt',impactData:'result',compare:'angle',view3d:'front',
     cases:[strike('steel','Fi',{alpha:90}),strike('steel')],
     question:'Què canvia en passar de 90° a 120° en aquestes dues ruptures?',
     choices:['Es dupliquen els joules absorbits.','Augmenten l’energia inicial i l’angle final, amb la mateixa absorció.','Disminueix l’angle final.'],correct:1},
    {id:'impacte-massa',lab:'impacte',title:'Un martell el doble de pesant',impactData:'motion',compare:'kinetic',
     cases:[strike('steel','B',{mass:10}),strike('steel','B')],
     question:'En duplicar la massa, què passa just abans del cop?',
     choices:['Es duplica la velocitat.','Es mantenen tant la velocitat com l’energia cinètica.','Es duplica l’energia cinètica i es manté la velocitat.'],correct:2},
    {id:'impacte-buit',lab:'impacte',title:'Mesurem les pèrdues en buit',impactData:'balance',compare:'potential',
     cases:[strike('steel','Fi',{mode:'empty',loss:5}),strike('steel','Fi',{loss:5})],
     question:'Quina energia podem atribuir a la proveta un cop corregides les pèrdues?',
     choices:['110,72 J.','96 J.','14,72 J.'],correct:1},
    {id:'impacte-rebot',lab:'impacte',title:'Quan el pèndol torna enrere',impactData:'result',compare:'angle',view3d:'general',
     cases:[strike('steel','Fi',{mass:5}),strike('steel')],
     question:'Com interpretes la lectura amb el martell de 5 kg?',
     choices:['La mostra absorbeix energia i queda sencera. Cal repetir l’assaig amb energia suficient.','La ruptura requereix exactament 55,18 J.','La mostra no ha rebut energia.'],correct:0},
    {id:'impacte-gruix',lab:'impacte',title:'Joules i joules per centímetre quadrat',impactData:'section',compare:'energy',
     cases:[strike('steel','Fi',{width:5}),strike('steel')],
     question:'Què obtens en dividir els joules per la secció neta?',
     choices:['El doble d’índex amb el gruix més gran.','La meitat d’índex amb el gruix més gran.','120 J/cm² en tots dos casos.'],correct:2},
    {id:'impacte-entalla',lab:'impacte',title:'Què queda sota la V?',impactData:'section',compare:'energy',view3d:'detail',
     cases:[strike('steel'),strike('steel','Fi',{notch:4})],
     question:'Què prediu el model en aprofundir l’entalla de 2 a 4 mm?',
     choices:['L’energia es redueix a la meitat.','La secció neta i l’energia baixen un 25 %.','La secció neta augmenta.'],correct:1},
    {id:'impacte-temperatura',lab:'impacte',title:'Quatre temperatures per a un acer',impactData:'section',diagram:'energy',
     cases:[-40,0,20,60].map(temp=>strike('steel','Fi',{temp})),
     question:'Què pots defensar amb aquestes quatre lectures?',
     choices:['Aquest acer simulat absorbeix més energia a cada temperatura successiva.','Tots els acers reals es comporten igual.','La transició es produeix exactament a 0 °C.'],correct:0},
    {id:'impacte-fred',lab:'impacte',title:'Repte final · una peça en fred',impactData:'section',compare:'energy',
     cases:[strike('steel','Fi',{temp:-40}),strike('aluminum','Fi',{temp:-40})],
     question:'Quina mostra supera el criteri simulat de 30 J a −40 °C?',
     choices:['Només l’acer.','Totes dues.','Només l’alumini.'],correct:2}
  ];
  ampliaQuadern(experiments);
  const byId = id => experiments.find(e=>e.id===id);
  const labels = {steel:'Acer baix en carboni',steelmedium:'Acer mitjà en carboni',steelhigh:'Acer alt en carboni',aluminum:'Alumini',pvc:'PVC',rubber:'Cautxú',
    concrete:'Formigó',brick:'Maó ceràmic',wood:'Fusta paral·lela a la fibra',copper:'Coure'};
  const percent=n=>String(n).replace('.',',');
  const launch = document.createElement('button');
  launch.id='open-book';
  launch.textContent='Quadern';
  launch.setAttribute('aria-haspopup','dialog');
  document.querySelector('.app-header').append(launch);
  const panel=document.createElement('section');
  panel.id='book-guide';
  panel.hidden=true;
  document.querySelector('main').before(panel);
  const modal=document.createElement('dialog');
  modal.id='material-book';
  modal.setAttribute('aria-labelledby','book-title');
  modal.innerHTML=`
    <div class="qb-head"><h2 id="book-title">Quadern de pràctiques</h2><button id="qb-back" aria-label="Torna al laboratori">×</button></div>
    <div class="qb-body">
      <form id="qb-create">
        <p>Explora ${experiments.length} pràctiques en sis laboratoris. A cada assaig faràs cinc pràctiques per nivell i acabaràs amb un repte aplicat. Registra les mesures, justifica la tria i genera l’informe. Desa el quadern per reprendre’l més endavant.</p>
        <div class="qb-row">
          <label>Nom o àlies<input id="qb-owner" maxlength="50" required autocomplete="off"></label>
          <label>Grup (opcional)<input id="qb-group" maxlength="30" autocomplete="off"></label>
        </div>
        <button class="qb-primary">Crea el quadern</button>
      </form>
      <div id="qb-index" hidden>
        <div class="qb-summary">
          <div class="qb-row"><strong id="qb-person"></strong><span id="qb-counter"></span></div>
          <progress id="qb-progress" aria-label="Pràctiques superades"></progress>
          <div class="qb-row"><button id="qb-resume" class="qb-primary">Reprèn l’última pràctica</button><button id="qb-download">Desa el quadern</button><button id="qb-overview">Resum i informe conjunt</button><button id="qb-files">Fitxers i sessió ↓</button></div>
          <small id="qb-storage" role="status"></small>
        </div>
        <section id="qb-dossier" hidden aria-labelledby="qb-dossier-title">
          <div class="qb-row"><h3 id="qb-dossier-title" tabindex="-1">Resum i informe conjunt</h3>
            <button id="qb-return">Torna al catàleg</button></div>
          <p>Obre un assaig i tria les pràctiques iniciades que vols lliurar. Pots combinar assajos. Els punts indiquen el progrés automàtic de cada pràctica.</p>
          <div class="qb-row qb-pick">
            <button id="qb-completed">Tria les superades</button><button id="qb-none">Neteja la selecció</button>
            <span id="qb-total" role="status"></span>
            <button id="qb-build" class="qb-primary" aria-haspopup="dialog">Genera l’informe</button>
          </div>
          <div id="qb-groups"></div>
        </section>
        <div id="qb-browser">
        <div id="qb-labs" role="group" aria-label="Laboratoris"></div>
        <div class="qb-filters">
          <label>Cerca<input type="search" id="qb-search" placeholder="Títol o concepte…"></label>
          <label>Nivell<select id="qb-level"><option value="">Tots els nivells</option><option value="1">Inicial</option><option value="2">Intermedi</option><option value="3">Avançat</option></select></label>
          <label>Tema<select id="qb-topic"><option value="">Tots els temes</option></select></label>
          <label>Estat<select id="qb-status"><option value="">Totes</option><option value="new">Per començar</option><option value="doing">En curs</option><option value="done">Superades</option><option value="star">Preferides</option><option value="review">Per revisar</option></select></label>
        </div>
        <div class="qb-row qb-results"><span id="qb-matches" role="status"></span><button id="qb-clear">Neteja els filtres</button></div>
        <div id="qb-list"></div>
        </div>
      </div>
      <p class="qb-note">El quadern es conserva en aquesta pestanya. Descarrega’l abans de sortir i tanca’l si comparteixes ordinador.</p>
      <div class="qb-row">
        <button id="qb-save" class="qb-primary">Desa el quadern</button>
        <button id="qb-open">Obre un quadern desat</button>
        <button id="qb-exit">Tanca el quadern</button>
      </div>
      <input id="qb-file" type="file" accept=".thosmaterial,application/json" hidden>
      <p id="qb-error" role="alert"></p>
    </div>`;
  document.body.append(modal);
  let book=null, selected=current, active=null, dirty=false, stored=true, switching=false;
  // El lliscador mostra percentatges sencers. En mode guiat, fer coincidir
  // el valor intern amb la lectura abans que l'assaig calculi les magnituds.
  const loadStep=tensile?null:$('load').step;
  const levels=['','Inicial','Intermedi','Avançat'];
  const normal=t=>t.toLocaleLowerCase('ca').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const number=n=>String(n).replace('.',',');
  const parseNumber=s=>{
    const v=s.trim().replace(',','.').replace('−','-');
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?Number(v):NaN;
  };
  const answered=(card,value)=>Math.abs(parseNumber(value||'')-card.value)<=(card.tolerance??0)+1e-10;
  const written=t=>/\p{L}/u.test(t||'');
  function state(exp) {
    return book.parts[exp.id] ||= {rows:[],answer:null,notes:''};
  }
  function passed(exp) {
    const p=book.parts[exp.id];
    return p?.rows.length===exp.cases.length && p.answer===exp.correct &&
      (p.legacy || (p.closed && p.checked && written(p.notes) && answered(workbookCards[exp.id],p.calc)));
  }
  function validate(data) {
    const str=(s,n)=>typeof s==='string' && s.length<=n;
    if(data?.format!==key || ![1,2].includes(data.version) || !str(data.owner,50) || !data.owner.trim() ||
       !str(data.group,30) || (data.last!==null && !byId(data.last)) ||
       !data.parts || Array.isArray(data.parts) || typeof data.parts!=='object') throw Error();
    for(const [id,p] of Object.entries(data.parts)) {
      const exp=byId(id);
      if(!exp || !Array.isArray(p?.rows) || p.rows.length>exp.cases.length ||
        !p.rows.every(r=>str(r,350)) || !str(p.notes,1500) || (p.prediction!==undefined && !str(p.prediction,800)) ||
        !(p.answer===null || (Number.isInteger(p.answer) && p.answer>=0 && p.answer<exp.choices.length))) throw Error();
      if(data.version===1) {
        p.legacy=p.rows.length===exp.cases.length && p.answer===exp.correct;
      }
      for(const field of ['star','review','legacy','closed','checked','designChecked']) {
        if(p[field]!==undefined && typeof p[field]!=='boolean') throw Error();
      }
      for(const field of ['calc','design']) if(p[field]!==undefined && !str(p[field],32)) throw Error();
      if(p.working!==undefined && !str(p.working,1000)) throw Error();
      if(p.records!==undefined && !informeQuadern.valid(p.records,p.rows.length)) throw Error();
      for(const field of ['tries','designTries']) if(p[field]!==undefined && (!Number.isSafeInteger(p[field]) || p[field]<0)) throw Error();
    }
    data.version=2;
    return data;
  }
  function warnExit(e) {
    if(!switching && dirty) {e.preventDefault();e.returnValue=true;}
  }
  function markDirty(value) {
    dirty=!!value;
    if(dirty) window.addEventListener('beforeunload',warnExit);
    else window.removeEventListener('beforeunload',warnExit);
    $('qb-storage').textContent=!stored?'No s’ha pogut actualitzar la còpia temporal. Descarrega el quadern ara.':
      dirty?'Hi ha canvis sense descarregar. Desa el quadern abans de sortir.':
      'Còpia temporal en aquesta pestanya. Conserva el fitxer .thosmaterial per reprendre la feina.';
    $('qb-storage').classList.toggle('pending',dirty||!stored);
    if($('qb-storage-alert')) $('qb-storage-alert').hidden=stored;
  }
  function save(changed=true) {
    const pending=!!book && (changed||dirty);
    try {
      if(book) sessionStorage.setItem(key,JSON.stringify({...book,pending}));
      else sessionStorage.removeItem(key);
      stored=true;
    } catch {
      stored=false;
      if(book) $('qb-error').textContent='Descarrega el quadern abans de canviar de laboratori.';
    }
    markDirty(pending);
    return stored;
  }
  function switchLab() {
    switching=true;
    setTimeout(()=>{switching=false;},1000);
  }
  document.querySelectorAll('.test-nav a').forEach(link=>link.addEventListener('click',e=>{
    if(!book || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || link.target==='_blank') return;
    if(stored) switchLab();
    else if(dirty) {e.preventDefault();launch.click();}
  }));
  window.addEventListener('pageshow',e=>{
    switching=false;
    if(e.persisted && stored) {book=null;restore();display();}
  });
  function display() {
    $('qb-dossier').hidden=true;$('qb-browser').hidden=false;
    $('qb-groups').replaceChildren();$('qb-overview').hidden=false;
    for(const id of ['qb-build','qb-completed','qb-none']) $(id).onclick=null;
    $('qb-create').hidden=!!book;
    for(const id of ['qb-index','qb-exit','qb-save']) $(id).hidden=!book;
    launch.textContent='Quadern';
    if(!book) {
      $('qb-person').textContent='';$('qb-list').replaceChildren();clearFilters();return;
    }
    const count=experiments.filter(passed).length;
    $('qb-person').textContent=[book.owner,book.group].filter(Boolean).join(' · ');
    $('qb-counter').textContent=count+' de '+experiments.length+' pràctiques superades';
    $('qb-progress').max=experiments.length;
    $('qb-progress').value=count;
    $('qb-resume').disabled=!book.last;
    $('qb-labs').replaceChildren();
    for(const [lab,name] of Object.entries({all:'Tots',...names})) {
      const b=document.createElement('button'),items=experiments.filter(e=>lab==='all'||e.lab===lab);
      const n=items.filter(passed).length;
      b.innerHTML=`${name}<span>${n} / ${items.length}</span>`;
      b.style.setProperty('--progress',100*n/items.length+'%');
      b.setAttribute('aria-pressed',lab===selected);
      b.onclick=()=>{selected=lab;display();$('qb-labs').querySelector('[aria-pressed=true]').focus({preventScroll:true});};
      $('qb-labs').append(b);
    }
    listCards();
  }
  function progressOf(exp) {
    const p=book.parts[exp.id];
    return passed(exp)?'done':p?.rows.length || p?.prediction?.trim() || p?.calc?.trim()?'doing':'new';
  }
  function resultData(exp) {
    const part=book.parts[exp.id],card=workbookCards[exp.id];
    return {exp,part,card,calculated:part.checked && answered(card,part.calc)};
  }
  function points(exp) {
    return informeQuadern.score(resultData(exp));
  }
  function reportData(exp) {
    const data=resultData(exp);
    return {...data,book,lesson:materialLessons[exp.id],lab:names[exp.lab],level:levels[data.card.level],
      table:readings(exp,data.part),done:passed(exp)};
  }
  $('qb-return').onclick=()=>{display();$('qb-overview').focus();};
  $('qb-overview').onclick=()=>{
    $('qb-browser').hidden=true;$('qb-overview').hidden=true;$('qb-dossier').hidden=false;
    const groups=$('qb-groups'),options=[];
    groups.replaceChildren();
    function refresh() {
      const n=options.filter(o=>o.box.checked).length;
      $('qb-total').textContent=n+(n===1?' seleccionada':' seleccionades');
      $('qb-build').disabled=!n;$('qb-none').disabled=!n;
      $('qb-completed').disabled=!options.some(o=>o.done);
    }
    for(const [kind,name] of Object.entries(names)) {
      const group=document.createElement('details'),head=document.createElement('summary');
      const list=experiments.filter(exp=>exp.lab===kind);
      const done=list.filter(passed).length,active=list.filter(e=>progressOf(e)==='doing').length;
      head.innerHTML='<strong>'+name+'</strong><span>'+done+' superades · '+active+' en curs · '+(list.length-done-active)+' per començar</span>';
      group.append(head);
      const selection=document.createElement('button');
      selection.textContent='Tria les iniciades de l’assaig';
      selection.disabled=!(done+active);
      selection.onclick=()=>{for(const o of options) if(o.exp.lab===kind) o.box.checked=true;refresh();};
      group.append(selection);
      for(const exp of list) {
        const status=progressOf(exp),row=document.createElement('label'),box=document.createElement('input');
        box.type='checkbox';box.disabled=status==='new';
        const title=document.createElement('span'),score=document.createElement('strong');
        title.textContent=String(exp.position).padStart(2,'0')+' · '+exp.title;
        score.textContent=box.disabled?'Per començar':(status==='done'?'Superada':'En curs')+' · '+points(exp);
        row.append(box,title,score);group.append(row);
        if(!box.disabled) {options.push({exp,box,done:status==='done'});box.onchange=refresh;}
      }
      group.open=kind===current && !!(done+active);
      groups.append(group);
    }
    $('qb-completed').onclick=()=>{for(const o of options) o.box.checked=o.done;refresh();};
    $('qb-none').onclick=()=>{for(const o of options) o.box.checked=false;refresh();};
    $('qb-build').onclick=()=>informeQuadern.open(options.filter(o=>o.box.checked).map(o=>reportData(o.exp)));
    refresh();$('qb-dossier-title').focus();
  };
  function badges(exp) {
    const c=workbookCards[exp.id];
    return `<span class="qb-meta"><span class="qb-level-${c.level}">${levels[c.level]}</span> · ${c.topic} · ≈ ${c.minutes} min${workbookDesign[exp.id]?' · Disseny':''}</span>`;
  }
  function flagButton(exp,flag) {
    const b=document.createElement('button');
    const sync=()=>{
      const on=!!book.parts[exp.id]?.[flag];
      b.textContent=flag==='star'?(on?'★ Preferida':'☆ Preferida'):(on?'✓ Per revisar':'Per revisar');
      b.setAttribute('aria-pressed',on);
      b.setAttribute('aria-label',(flag==='star'?'Preferida':'Per revisar')+' · '+exp.title);
    };
    sync();
    b.onclick=()=>{
      const p=state(exp);p[flag]=!p[flag];save();sync();
      if(modal.open && active===exp && $('qb-guide-flags')) {
        $('qb-guide-flags').replaceChildren(flagButton(exp,'star'),flagButton(exp,'review'));
      }
      if(modal.open && $('qb-status').value===flag) {listCards();$('qb-status').focus({preventScroll:true});}
    };
    return b;
  }
  function listCards() {
    const list=$('qb-list'),level=$('qb-level').value,topic=$('qb-topic').value,status=$('qb-status').value;
    const search=normal($('qb-search').value).trim().split(/\s+/);
    list.replaceChildren();
    for(const exp of experiments) {
      const i=exp.position;
      const p=book.parts[exp.id],c=workbookCards[exp.id],lesson=materialLessons[exp.id];
      const progress=progressOf(exp);
      if(selected!=='all' && exp.lab!==selected || level && +level!==c.level || topic && topic!==c.topic) continue;
      if(status && (['star','review'].includes(status)?!p?.[status]:progress!==status)) continue;
      const words=normal([names[exp.lab],exp.title,lesson.ask,lesson.context,c.goal,c.topic,c.prompt,lesson.formula,lesson.change,lesson.fixed,workbookDesign[exp.id]?'disseny':''].join(' '));
      if(!search.every(w=>words.includes(w))) continue;
      const card=document.createElement('article');
      card.className='qb-entry';
      const b=document.createElement('button');
      b.className='qb-card';
      const label=progress==='done'?'✓ Superada':progress==='doing'?'Continua →':'Comença →';
      b.innerHTML=`<span class="qb-row">${badges(exp)}<strong>${label}${progress!=='new'?' · '+points(exp):''}</strong></span>
        <b>${selected==='all'?names[exp.lab]+' · ':''}${String(i).padStart(2,'0')} · ${exp.title}</b>
        <small>${c.goal}</small>`;
      b.onclick=()=>start(exp);
      const actions=document.createElement('div');actions.className='qb-row qb-flags';
      actions.append(flagButton(exp,'star'),flagButton(exp,'review'));
      card.append(b,actions);list.append(card);
    }
    const n=list.childElementCount;
    $('qb-matches').textContent=(names[selected]||'Tots els laboratoris')+' · '+n+(n===1?' pràctica':' pràctiques');
    if(!n) list.textContent='Cap coincidència. Canvia els filtres o tria «Tots» per cercar als sis laboratoris.';
  }
  const filters=['qb-search','qb-topic','qb-level','qb-status'];
  for(const name of Object.keys(workbookConcepts).sort((a,b)=>a.localeCompare(b,'ca'))) $('qb-topic').add(new Option(name,name));
  for(const id of filters) $(id).oninput=listCards;
  function clearFilters() {for(const id of filters) $(id).value='';}
  $('qb-clear').onclick=()=>{clearFilters();listCards();};
  $('qb-download').onclick=()=>$('qb-save').click();
  $('qb-files').onclick=()=>$('qb-open').focus();
  function start(exp) {
    book.last=exp.id;
    state(exp);
    const saved=save(false);
    if(exp.lab!==current) {
      if(!saved) {if(!modal.open) launch.click();return;}
      const link=exp.lab==='traccio'?'index.html':'other-tests.html?test='+exp.lab;
      switchLab();location.href=link+'#quadern';
      return;
    }
    active=exp;
    if(location.hash!=='#quadern') history.replaceState(null,'','#quadern');
    modal.close();
    showGuide();
    panel.scrollIntoView({block:'nearest'});
  }
  function setup(task) {
    if(hardness || impact) return lab.prepareTask(task);
    const [material,length,size,,,width]=task;
    if(twisting) return lab.prepareShaft(material,length,size,width??0);
    if(bending) {
      flexionLab.prepareBeam(material,length,width??size,size);
      return;
    }
    const set=(id,value,event)=>{
      $(id).value=value;
      $(id).dispatchEvent(new Event(event,{bubbles:true}));
    };
    set('material',material,'change');
    if(length!==null) set('length',length,'input');
    if(size!==null) set(tensile?'diameter':'size',size,'input');
    if(!size && !tensile) set('size',10,'input');
  }
  function trialMode(mode) {
    $('mode').value=mode;
    $('mode').dispatchEvent(new Event('change'));
  }
  function restoreComparison(exp) {
    const task=exp.cases[1];
    setup(task);
    trialMode(exp.compare);
    const target=task[3];
    if(lab) lab.selectPoint(target);
    else if(typeof target==='number') {
      $('strain').value=target;
      $('strain').dispatchEvent(new Event('input'));
    } else {
      [...$('points').children].find(b=>b.textContent===target).click();
    }
  }
  function capture(task) {
    if(hardness || impact) return lab.issue(task)?null:lab.capture(active.hardData ?? active.impactData);
    const [material,length,size,target,phase,width=twisting?0:size,x]=task;
    if($('material').value!==material || (length!==null && +$('length').value!==length) ||
      (size!==null && +$(tensile?'diameter':'size').value!==size)) return null;
    if(tensile) {
      if(!matchesTensileStep(target,phase)) return null;
      return ['forceMetric','stressMetric','strainMetric','extensionMetric'].map(id=>$(id).textContent).join(' · ');
    }
    if(lab) {
      if(!lab.matches(target,phase)) return null;
      if(twisting) {
        if(+$('bore').value!==width || (x!==undefined && +$('tsRadius').value!==x)) return null;
        return shaftFields(active).map(([id])=>$(id).textContent).join(' · ');
      }
      if(bending) {
        if(+$('width').value!==width || (x!==undefined && +$('fxPosition').value!==x)) return null;
        return beamFields(active).map(([id])=>$(id).textContent).join(' · ');
      }
      const fields=active.compressionData?['metric1','cpStress','metric2','metric3','metric4']:['metric1','metric2','metric4'];
      return fields.map(key=>$(key).textContent).join(' · ');
    }
    if(+$('load').value!==target*10) return null;
    return ['metric1','metric2','metric4'].map(id=>$(id).textContent.replace('.',',')).join(' · ');
  }
  function beamFields(exp) {
    const fields=[['metric1','Força F'],['metric2','Fletxa δ']];
    if(exp.beam==='supports') fields.push(['fxReaction','Cada suport'],['fxMoment','M màxim']);
    if(exp.beam==='section') fields.push(['fxLocalM','M(x)'],['fxLocalD','δ(x)'],['fxLocalS','|σ| exterior']);
    if(exp.beam==='cycle') fields.push(['cpPermanent','Permanent'],['cpElastic','Recuperable']);
    if(exp.beam==='stress') fields.push(['fxStress','σ nominal'],['fxStrain','ε aparent']);
    return [...fields,['metric4','Fase']];
  }
  function shaftFields(exp) {
    const fields=[['metric1','Parell T'],['metric2','Angle θ']];
    if(exp.shaft==='surface') fields.push(['tsStress','τ exterior'],['tsStrain','γ exterior']);
    if(exp.shaft==='radius') fields.push(['tsR','Radi r'],['tsTau','τ(r)'],['tsGamma','γ(r)']);
    if(exp.shaft==='cycle') fields.push(['cpPermanent','Permanent'],['cpElastic','Recuperable']);
    if(exp.shaft==='geometry') fields.push(['tsArea','Àrea'],['tsJ','J']);
    return [...fields,['metric4','Fase']];
  }
  function config(task,kind=current) {
    if(kind===current && (hardness || impact)) return lab.config(task);
    // Les versions antigues desaven les lectures sense una descripció del muntatge.
    if(kind==='duresa') {
      const [id,,,point,method='probe',D,load]=task;
      const scale=method==='probe'?'Qualitatiu':hardnessModel({},id,method,D,load).scale;
      return [hardnessSamples[id].name,scale,typeof point==='number'?point+' %':'Punt '+point].join(' · ');
    }
    if(kind==='impacte') {
      const model=impactModel(task[0],task[4]),c=model.cfg;
      const point='Punt '+(task[3]===100?'Fi':task[3]);
      if(model.control) return model.name+' · '+point;
      return [model.name,model.empty?'':c.temp+' °C',model.empty?'':'b = '+percent(c.width)+' mm, a = '+percent(c.notch)+' mm',
        c.mass+' kg, '+percent(c.length)+' m, '+c.alpha+'°','Pèrdues '+c.loss+' %',point].filter(Boolean).join(' · ');
    }
    const twisting=kind==='torsio',bending=kind==='flexio',tensile=kind==='traccio';
    const [mat,length,size,target,phase,width=twisting?0:size,x]=task;
    if(twisting) {
      const action=phase==='unloaded'?'Descàrrega des de ':phase==='reloaded'?'Recàrrega fins a ':'Punt ';
      const goal=typeof target==='object'?(target.angle!==undefined?percent(target.angle)+'°':target.torque+' N·m'):action+target;
      return [labels[mat],'L = '+length+' mm','D = '+size+' mm',width?'d = '+width+' mm':'Massís',goal,x===undefined?'':'r = '+x+' % de R'].filter(Boolean).join(' · ');
    }
    if(bending) {
      const action=phase==='unloaded'?'Descàrrega des de ':phase==='reloaded'?'Recàrrega fins a ':'Punt ';
      const goal=typeof target==='object'?target.force+' N':typeof target==='number'?percent(target)+' %':action+target;
      return [labels[mat],'L = '+length+' mm',width+' × '+size+' mm',goal,x===undefined?'':'x = '+x+' % de L'].filter(Boolean).join(' · ');
    }
    const operation=phase==='unloaded'?'descàrrega des de ':phase==='reloaded'?'recàrrega fins a ':'punt ';
    const progressLabel=phase==='unloaded'?'descàrrega des del ':phase==='reloaded'?'recàrrega fins al ':'progrés ';
    const position=typeof target==='string'?operation+target:
      (tensile?'ε = ':progressLabel)+percent(target)+' %';
    return [labels[mat],length && 'L = '+length+' mm',size && 'Ø '+size+' mm',
      position].filter(Boolean).join(' · ');
  }
  const columns = {
    traccio:['Força F','Tensió σ','Deformació ε','Allargament ΔL'],
    compressio:['Força','Escurçament','Fase'],
    flexio:['Força F','Fletxa δ','Fase'],
    torsio:['Parell T','Angle θ','Fase'],
    duresa:['Força','Penetració','Fase'],
    impacte:['Energia','Angle final','Fase']
  };
  const impactColumns={
    motion:['Alçada h','Velocitat','E potencial','E cinètica','E absorbida'],
    section:['Secció neta','E absorbida','Índex per secció','Estat'],
    balance:['E inicial','Pèrdues','E del pèndol','E absorbida','Estat'],
    result:['E disponible','E absorbida','Angle θ','Estat']
  };
  function readings(exp,part) {
    const table=document.createElement('table');
    table.className='qb-table';
    table.createCaption().textContent='Mesures registrades';
    const dataColumns=exp.lab==='torsio'?shaftFields(exp).map(([,label])=>label):exp.lab==='flexio'?beamFields(exp).map(([,label])=>label):exp.compressionData?['Força F','Tensió σ','Escurçament ΔL','Deformació ε','Fase']:columns[exp.lab];
    const headers=[exp.lab==='impacte'?'Muntatge':'Proveta',...(exp.impactData?impactColumns[exp.impactData]:exp.hardData==='optical'?['F màx.','d₁','d₂','Mitjana','Resultat']:
      exp.hardData==='cycle'?['Força F','Penetració h','Mesura final','Resultat','Fase']:dataColumns)];
    if(exp.includeRupture) headers.push('ε a E');
    const head=table.createTHead().insertRow();
    for(const text of headers) {
      const cell=document.createElement('th');
      cell.scope='col';
      cell.textContent=text;
      head.append(cell);
    }
    const body=table.createTBody();
    part.rows.forEach((value,k)=>{
      const row=body.insertRow(), label=document.createElement('th');
      label.scope='row';
      label.textContent=(k+1)+'. '+(part.records?.[k]?.setup||config(exp.cases[k],exp.lab));
      row.append(label);
      const values=value.split(' · ');
      headers.slice(1).forEach((name,j)=>{
        const cell=row.insertCell();
        cell.dataset.label=name;
        cell.textContent=values[j]||'—';
      });
    });
    return table;
  }
  function bindText(id,part,keyName) {
    const field=$(id);
    field.value=part[keyName]||'';
    field.oninput=()=>{part[keyName]=field.value;save();};
  }
  function help(exp) {
    const g=workbookGuides[exp.lab];
    return `<details class="qb-help"><summary>Esquema, símbols i exemple resolt</summary>
      <div class="qb-resources">
        <figure><svg viewBox="0 0 320 116" role="img" aria-label="${g.caption}">${g.drawing}</svg>
        <figcaption>${g.caption}</figcaption></figure>
        <div><b>Magnituds i unitats</b><p>${g.terms}</p><p>${g.units}</p></div>
        <div><b>Exemple en tres passos</b><ol>${g.example.map(t=>'<li>'+t+'</li>').join('')}</ol>
        <p><b>Error habitual</b> · ${g.trap}</p></div>
      </div></details>`;
  }
  function hint(c,n) {
    if(!Number.isFinite(n)) return 'Escriu només el nombre, sense la unitat ni el separador de milers. Fes servir una sola coma o un sol punt decimal.';
    const near=x=>Math.abs(x-c.value)<=Math.max(c.tolerance||0,Math.abs(c.value)*.0005,1e-10);
    if(c.value && n && Math.sign(n)!==Math.sign(c.value)) return 'Revisa el signe. En una diferència, comprova quin valor restes de quin.';
    const units={
      kN:[1000,'1 kN = 1.000 N'],N:[1000,'1 kN = 1.000 N'],mm:[1000,'1 m = 1.000 mm i 1 mm = 1.000 µm'],
      'µm':[1000,'1 mm = 1.000 µm'],GPa:[1000,'1 GPa = 1.000 MPa'],MPa:[1000,'1 GPa = 1.000 MPa'],
      'N·m':[1000,'1 N·m = 1.000 N·mm'],'cm²':[100,'1 cm² = 100 mm²'],'mm²':[100,'1 cm² = 100 mm²'],
      'J/cm²':[100,'1 cm² = 100 mm². La superfície és al denominador'],
      'J':[1000,'1 kJ = 1.000 J'],'%':[100,'Per passar d’una fracció a un percentatge, multiplica per 100'],
      '°':[180/Math.PI,'Per passar de radians a graus, multiplica per 180/π'],
      rad:[180/Math.PI,'Per passar de graus a radians, multiplica per π/180'],
      kgf:[9.80665,'1 kgf equival aproximadament a 9,81 N']
    };
    if(c.value && n) {
      const pair=units[c.unit];
      if(pair && (near(n/pair[0])||near(n*pair[0]))) return 'Comprova la conversió a '+c.unit+'. '+pair[1]+'.';
      if(['vegades','d/D'].includes(c.unit) && near(1/n)) return 'Sembla que has invertit el quocient. Comprova quina magnitud va al denominador.';
      if([10,100,1000,10000,100000,1000000].some(f=>near(n/f)||near(n*f)))
        return 'Revisa la posició de la coma i les unitats. Converteix les dades abans de substituir-les.';
      if(c.tolerance && Math.abs(n-c.value)<=c.tolerance*5)
        return 'Ets a prop. Conserva més decimals als passos intermedis i arrodoneix només el resultat final.';
    }
    return (n<c.value?'El resultat és massa baix. ':'El resultat és massa alt. ')+
      'Identifica les dades de la fórmula i comprova que el resultat estigui expressat en '+c.unit+'.';
  }
  function calculation(exp,part,design=false) {
    const c=design?workbookDesign[exp.id]:workbookCards[exp.id];
    const field=design?'design':'calc',tries=design?'designTries':'tries',checked=design?'designChecked':'checked';
    const id='qb-'+field;
    const node=document.createElement('section');node.className='qb-calc';
    node.innerHTML=`<b>${design?'Dissenya un assaig · Opcional':c.before?(part.rows.length?'Revisa el càlcul':'Càlcul previ'):'Calcula amb les mesures'}</b>
      <label for="${id}">${design?c.question:c.prompt}</label>
      <form class="qb-row"><input id="${id}" required maxlength="32" autocomplete="off" inputmode="${c.value<0?'text':'decimal'}" aria-describedby="${id}-unit ${id}-info">
      <span id="${id}-unit">${c.unit}</span><button class="qb-primary">Comprova</button></form>
      <small id="${id}-info">${c.tolerance?'Marge admès ±'+number(c.tolerance)+' '+c.unit:'Valor exacte'} · Escriu el nombre sense separador de milers.</small>
      <div role="status"></div>
      <details hidden><summary>Veure el càlcul pas a pas</summary><p>${c.solution}</p></details>`;
    const input=node.querySelector('input'),message=node.querySelector('[role=status]'),form=node.querySelector('form');
    input.value=part[field]||'';
    function update() {
      const ok=part[checked] && answered(c,input.value);
      input.readOnly=!!ok;form.querySelector('button').hidden=!!ok;
      node.querySelector('details').hidden=!ok && !(part[tries]>=2);
      if(!ok) return;
      message.className='qb-success';
      message.textContent='✓ Càlcul correcte. '+(design?'Obre el muntatge i comprova la teva tria.':c.before?'Compara la previsió amb el que observis al laboratori.':'Explica què significa el resultat.');
      if(design) {
        const run=document.createElement('button');run.textContent='Obre aquest muntatge en mode lliure →';
        run.onclick=()=>{
          active=null;showGuide();setup(c.task);
          if(lab) lab.selectPoint(c.task[3]);
          else [...$('points').children].find(b=>b.textContent===c.task[3]).click();
          document.querySelector('main').scrollIntoView({block:'start'});
        };
        node.append(run);
      }
    }
    input.oninput=()=>{part[field]=input.value;part[checked]=false;message.textContent='';$('qb-feedback').textContent='';save();};
    form.onsubmit=e=>{
      e.preventDefault();
      if(input.readOnly) return;
      const n=parseNumber(input.value);
      message.className='qb-retry';
      if(!Number.isFinite(n)) {message.textContent=hint(c,n);return;}
      part[field]=input.value;part[tries]=(part[tries]||0)+1;
      part[checked]=answered(c,input.value);
      if(!part[checked]) {
        message.textContent=hint(c,n)+' '+
          (part[tries]>=2?'Pots consultar els passos a sota.':'Torna-ho a provar.');
      }
      save();update();
    };
    update();return node;
  }
  function intro(exp,part,lesson) {
    const c=workbookCards[exp.id];
    $('qb-task').innerHTML=`
      <div class="qb-split">
        <div>
          <h3>${lesson.ask}</h3>
          <p><b>Objectiu</b> · ${c.goal}</p>
          <p><b>Abans de començar</b> · ${workbookConcepts[c.topic]}</p>
          <p>${lesson.context}</p>
          <p>${lesson.idea}</p>
          <div class="qb-formula">${lesson.formula}</div>
        </div>
        <div class="qb-predict">
          <p><b>Què canvia?</b> ${lesson.change}</p>
          <p><b>Què mantenim?</b> ${lesson.fixed}</p>
          <label for="qb-prediction">${lesson.predict}</label>
          <textarea id="qb-prediction" rows="2" maxlength="800" placeholder="Crec que… perquè…" ${part.rows.length?'readonly':''}></textarea>
          <div id="qb-before"></div>
          <div class="qb-row">
            <small>${part.rows.length?'Predicció inicial':'Escriu què esperes. Pots equivocar-te.'}</small>
            <button id="qb-begin" class="qb-primary">${part.rows.length?'Veure les mesures':'Comença l’assaig'} →</button>
          </div>
        </div>
      </div>${help(exp)}`;
    bindText('qb-prediction',part,'prediction');
    if(part.rows.length && !part.prediction) $('qb-prediction').placeholder='No vas escriure cap predicció.';
    if(c.before && !part.legacy) $('qb-before').append(calculation(exp,part));
    $('qb-begin').onclick=()=>showGuide('measure');
  }

  function measure(exp,part,lesson) {
    const i=part.rows.length, task=exp.cases[i], box=$('qb-task');
    if(!task) {
      box.append(readings(exp,part));
      const next=document.createElement('button');
      next.textContent='Interpreta les dades →';
      next.className='qb-primary';
      next.onclick=()=>showGuide('explain');
      box.append(next);
      return;
    }
    const strainTarget=tensile && typeof task[3]==='number';
    const target=task[3],phase=task[4];
    const forceTarget=bending && typeof target==='object';
    const shaftTarget=twisting && typeof target==='object';
    const shaftInput=shaftTarget?(target.angle!==undefined?percent(target.angle)+' a «Angle θ»':target.torque+' a «Parell T»'):'';
    const progressTarget=lab && typeof target==='number';
    const cycleAction=phase==='unloaded'?'Descarrega':phase==='reloaded'?'Recarrega':null;
    const cycleOrigin=progressTarget?percent(target)+' % de progrés':'punt '+target;
    const repeatRelease=twisting && i>0 && phase==='unloaded' && exp.cases[i-1][4]===phase && exp.cases[i-1][3]===target;
    const opticalEnd=hardness && target==='Fi' && ['hb','hv'].includes(phase);
    const instruction=opticalEnd?'Prem <b>Fi</b> i ajusta les dues guies al microscopi.':
      repeatRelease?'Conserva el parell a zero. Si has reprès la pràctica, prepara i completa la descàrrega.':
      cycleAction?'Prem <b>«'+cycleAction+'»</b> i espera que el moviment s’aturi.':
      shaftTarget?'Escriu <b>'+shaftInput+'</b> i prem Retorn.':
      forceTarget?'Escriu <b>'+target.force+'</b> a «Força central F» i prem Retorn.':
      strainTarget?'Escriu <b>'+percent(target)+'</b> al camp «Deformació» i prem Retorn.':
      progressTarget?'Escriu <b>'+percent(target)+'</b> al camp «Progrés» i prem Retorn.':
      tensile || lab?'Prem <b>'+task[3]+'</b> sota la gràfica.':
      'Mou el lliscador «Intensitat de l’assaig» fins al <b>'+task[3]+' %</b>.';
    const sectionSize=t=>t[5]??(twisting?0:t[2]);
    const sameSample=i>0 && sectionSize(task)===sectionSize(exp.cases[i-1]) && task.slice(0,3).every((v,k)=>v===exp.cases[i-1][k]) &&
      (!impact || JSON.stringify(phase)===JSON.stringify(exp.cases[i-1][4])) &&
      (!hardness || (phase===exp.cases[i-1][4] && task[6]===exp.cases[i-1][6]));
    box.innerHTML=`
      <div class="qb-row"><h3>Mesura ${i+1} de ${exp.cases.length}</h3><span>${config(task)}</span></div>
      <div class="qb-procedure">
        <button id="qb-setup">${impact?(sameSample?'1 · Revisa el muntatge':'1 · Prepara el muntatge'):cycleAction?'1 · Prepara la '+(phase==='unloaded'?'descàrrega':'recàrrega'):sameSample?'1 · Revisa la proveta':'1 · Prepara la proveta'}</button>
        <p class="qb-look"><b>2 · Observa.</b> ${instruction} ${lesson.look[i]}</p>
        <div><button id="qb-record" class="qb-primary">3 · Registra la mesura</button>
          <small>Tria abans la vista 3D per a l’informe.</small></div>
      </div>
      <details><summary>Recorda els conceptes i la fórmula</summary><p>${lesson.idea}</p><div class="qb-formula">${lesson.formula}</div></details>${help(exp)}`;
    if(i) {
      const previous=document.createElement('details');
      previous.innerHTML='<summary>Consulta les mesures anteriors</summary>';
      previous.append(readings(exp,part));
      box.append(previous);
    }
    $('qb-setup').onclick=()=>{
      if(hardness || impact) {
        if(!sameSample || !lab.configured(task)) setup(task);
      } else if(!sameSample || $('material').value!==task[0] || +$('length').value!==task[1] ||
        +$(tensile?'diameter':'size').value!==task[2] || (bending && +$('width').value!==sectionSize(task)) ||
        (twisting && +$('bore').value!==sectionSize(task))) setup(task);
      if(exp.view3d) lab.prepareView(exp.view3d);
      if(exp.diagram) trialMode(exp.diagram);
      if(exp.compare) {
        trialMode(lab?exp.compare:'stress');
        if(i) $('bothTrials').click();
      }
      if(cycleAction) {
        const matches=lab?lab.matches:matchesTensileStep;
        if(matches(target,phase)) {
          $('qb-feedback').textContent=twisting && task[6]!==undefined?'Situa la lectura al '+task[6]+' % del radi.':'Ja pots registrar la lectura.';
          return;
        }
        // Després de reobrir un quadern, refés el punt de sortida del pas.
        const reload=phase==='reloaded';
        if(lab) lab.prepareCycle(target,reload);
        else if(!matches(target,reload?'unloaded':'loading')) {
          [...$('points').children].find(b=>b.textContent===target).click();
          if(reload) $('unload').click();
        }
        $('qb-feedback').textContent=reload?'Quan '+(twisting?'el parell':'la força')+' arribi a zero, prem «Recarrega».':'Ets al '+cycleOrigin+'. Prem «Descarrega».';
        return;
      }
      $('qb-feedback').textContent=impact?'Muntatge preparat. Selecciona el punt '+target+' i registra la lectura.':
        opticalEnd?'Prem Fi. Ajusta les guies horitzontal i vertical abans de registrar.':
        shaftTarget?'Eix preparat. Introdueix '+shaftInput+' i prem Retorn.':
        forceTarget?'Biga preparada. Introdueix '+target.force+' N a «Força central F».':
        strainTarget?'Proveta preparada. Ajusta la deformació al '+percent(target)+' %.':
        progressTarget?'Proveta preparada. Ajusta el progrés al '+target+' %.':
        tensile || lab?'Proveta preparada. Selecciona el punt '+task[3]+' i registra la lectura.':'Proveta preparada. Ajusta la intensitat al '+task[3]+' % i registra la lectura.';
    };
    $('qb-record').onclick=()=>{
      if(lab ? lab.cycleMoving() : cycleAction && cycleInProgress()) {
        $('qb-feedback').textContent='Espera que acabi el moviment. Si està en pausa, reprèn-lo amb el botó ▶.';
        return;
      }
      if($('play').textContent.includes('Pausa')) $('play').click();
      if(!tensile && !lab) $('load').dispatchEvent(new Event('input',{bubbles:true}));
      const value=capture(task);
      if(!value) {
        const [material,length,size,target]=task;
        const feedback=$('qb-feedback');
        if(hardness || impact) {feedback.textContent=lab.issue(task);return;}
        if($('material').value!==material) feedback.textContent='Cal seleccionar '+labels[material]+'. Prem «Prepara la proveta» per configurar-la.';
        else if(length && +$('length').value!==length) feedback.textContent='Revisa '+(bending?'la llum':'la longitud')+'. Per a aquesta lectura ha de ser de '+length+' mm.';
        else if(size && +$(tensile?'diameter':'size').value!==size) feedback.textContent='Revisa '+(bending?'l’alçada':'el diàmetre')+'. Ha de ser de '+size+' mm.';
        else if(bending && +$('width').value!==(task[5]??size)) feedback.textContent='Revisa l’amplada. Ha de ser de '+(task[5]??size)+' mm.';
        else if(twisting && +$('bore').value!==sectionSize(task)) feedback.textContent='El diàmetre interior ha de ser de '+sectionSize(task)+' mm.';
        else if(shaftTarget && !lab.matches(target)) feedback.textContent='Introdueix '+shaftInput+' i prem Retorn.';
        else if(twisting && task[6]!==undefined && +$('tsRadius').value!==task[6]) feedback.textContent='Al tall transversal situa la lectura al '+task[6]+' % del radi.';
        else if(forceTarget && !lab.matches(target)) feedback.textContent='Introdueix '+target.force+' a «Força central F» i prem Retorn.';
        else if(bending && task[6]!==undefined && +$('fxPosition').value!==task[6]) feedback.textContent='Al diagrama de moments, situa la secció al '+task[6]+' % de la llum.';
        else if(cycleAction) feedback.textContent='Cal completar la '+(phase==='unloaded'?'descàrrega des del ':'recàrrega fins al ')+cycleOrigin+'. Prem el botó del pas 1 i després «'+cycleAction+'».';
        else if(strainTarget) feedback.textContent='Introdueix '+percent(target)+' al camp «Deformació» i prem Retorn. Registra la lectura abans de descarregar.';
        else if(progressTarget) feedback.textContent='Introdueix '+target+' al camp «Progrés» i prem Retorn.';
        else feedback.textContent=tensile || lab?'Prem «'+target+'» sota la gràfica abans de registrar la mesura.':'Ajusta la intensitat al '+target+' %. Pots afinar-la amb les fletxes del teclat.';
        return;
      }
      if(exp.compare && i && (!comparator.visible() || $('mode').value!==exp.compare)) {
        const mode=impact?$('mode').querySelector('[value="'+exp.compare+'"]').textContent:
          hardness?'F – h':twisting?(exp.compare==='force'?'T – θ':'τ – γ'):exp.compare==='force'?(bending?'F – δ':'F – ΔL'):'σ – ε';
        $('qb-feedback').textContent='Prem «Compara» i tria '+mode+' per observar les dues corbes abans de registrar aquesta mesura.';
        return;
      }
      part.records??=Array(i).fill(null);
      const record=informeQuadern.record(current,config(task),lab?.snapshot());
      record.photo=informeQuadern.capture3D();
      part.records.push(record);
      part.rows.push(exp.includeRupture?value+' · '+materials[task[0]].elong+' %':value);
      book.last=exp.id;
      save();showGuide();
      if(!record.photo) $('qb-feedback').textContent='Lectura registrada sense imatge. Comprova que la vista 3D estigui disponible.';
    };
  }
  function explain(exp,part,lesson) {
    const box=$('qb-task');
    const prediction=part.prediction?.trim(),card=workbookCards[exp.id];
    box.append(readings(exp,part));
    box.insertAdjacentHTML('beforeend',`
      <div class="qb-split">
        <div>
          <div class="qb-formula">${lesson.formula}</div>
          <div id="qb-after"></div>
          <h3>${exp.question}</h3>
          <p>${lesson.compare}</p>
          <div id="qb-answers" role="group" aria-label="Tria la conclusió"></div>
          <div id="qb-verdict" role="status" tabindex="-1"></div>
        </div>
        <div class="qb-predict">
          <p id="qb-original"></p>
          <label for="qb-working"><b>Procediment i càlculs</b> · Per a la revisió docent</label>
          <textarea id="qb-working" maxlength="1000" rows="3" placeholder="Explica els passos, la substitució i les unitats…"></textarea>
          <label for="qb-notes"><b>La teva conclusió</b> · ${lesson.reflect}</label>
          <textarea id="qb-notes" maxlength="1500" rows="3" placeholder="Les dades mostren que… Ho sé perquè…"></textarea>
          <small>Compara la predicció amb una dada de la taula. La justificació és per a la revisió del professorat.</small>
          <button id="qb-edit-notes" hidden>Revisa la conclusió</button>
          <button id="qb-finish" class="qb-primary">Completa la pràctica</button>
          <div id="qb-extra"></div>
        </div>
      </div>
      ${help(exp)}
      <div class="qb-row qb-end">
        <button id="qb-again">Repeteix les mesures</button>
        <button id="qb-continue" class="qb-primary">Continua →</button>
      </div>`);
    $('qb-original').textContent=prediction?'La teva predicció · «'+prediction+'»':'';
    if(part.legacy) $('qb-after').textContent='Pràctica superada amb la versió anterior. Pots repetir-la amb els nous passos.';
    else if(card.before && part.checked && answered(card,part.calc)) $('qb-after').textContent='✓ Càlcul · '+card.prompt+' → '+part.calc+' '+card.unit;
    else $('qb-after').append(calculation(exp,part));
    bindText('qb-working',part,'working');
    bindText('qb-notes',part,'notes');
    function feedback() {
      const done=passed(exp), result=$('qb-verdict');
      [...$('qb-answers').children].forEach((b,k)=>{
        b.setAttribute('aria-pressed',part.answer===k);
        b.disabled=done;
      });
      $('qb-continue').disabled=!done;
      $('qb-finish').hidden=!!done;
      $('qb-notes').readOnly=!!done && !part.legacy;
      $('qb-edit-notes').hidden=!$('qb-notes').readOnly;
      if(part.answer===null) return;
      result.className=part.answer===exp.correct?'qb-success':'qb-retry';
      if(done) {
        result.innerHTML='<b>✓ Pràctica superada</b><p>'+lesson.why+'</p><p>'+lesson.work+'</p>';
        $('qb-extra').innerHTML='<b>Un pas més</b><p>'+lesson.challenge+'</p><details><summary>Comprova el raonament</summary><p>'+lesson.solution+'</p></details>';
        if(workbookDesign[exp.id]) $('qb-extra').append(calculation(exp,part,true));
      } else if(part.answer===exp.correct) {
        result.textContent='✓ Interpretació correcta. Revisa el càlcul i justifica la resposta amb les mesures.';
      } else {
        result.textContent='Pista · '+lesson.tips[part.answer]+' Torna-ho a provar.';
      }
    }
    $('qb-edit-notes').onclick=()=>{
      part.closed=false;save();$('qb-extra').replaceChildren();feedback();$('qb-notes').focus();
    };
    $('qb-finish').onclick=()=>{
      const f=$('qb-feedback');
      if(!part.checked || !answered(card,part.calc)) {
        f.textContent='Comprova el càlcul abans de completar la pràctica.';
        $('qb-calc')?.focus();return;
      }
      if(part.answer!==exp.correct) {
        f.textContent='Revisa les mesures i tria la interpretació correcta.';
        $('qb-answers').firstElementChild.focus();return;
      }
      if(!written(part.notes)) {
        f.textContent='Escriu la teva conclusió i justifica-la amb una lectura.';
        $('qb-notes').focus();return;
      }
      part.closed=true;save();f.textContent='';feedback();
      $('qb-verdict').focus();
    };
    exp.choices.forEach((choice,k)=>{
      const b=document.createElement('button');
      b.textContent=choice;
      b.onclick=()=>{
        part.answer=k;book.last=exp.id;$('qb-feedback').textContent='';save();feedback();
        $('qb-verdict').focus({preventScroll:true});
        $('qb-verdict').scrollIntoView({block:'nearest'});
      };
      $('qb-answers').append(b);
    });
    feedback();
    const remaining=e=>e.lab===current && e!==exp && !passed(e);
    const next=experiments.find(e=>remaining(e) && e.position>exp.position) || experiments.find(remaining);
    $('qb-continue').textContent=next?'Pràctica següent →':'Torna al quadern';
    $('qb-continue').onclick=()=>next?start(next):launch.click();
    $('qb-again').onclick=()=>{
      if(!confirm('Vols substituir les mesures i la resposta? Es conservaran la predicció i les observacions.'))return;
      part.rows=[];part.answer=null;delete part.records;delete part.working;
      for(const field of ['closed','legacy','calc','checked','tries','design','designChecked','designTries']) delete part[field];
      save();showGuide('intro');
    };
  }
  function showGuide(step) {
    if(active && step==='measure') {
      const p=state(active),c=workbookCards[active.id];
      if(!p.rows.length && !written(p.prediction)) {
        $('qb-feedback').textContent='Escriu primer la teva predicció. La podràs contrastar amb els resultats.';
        $('qb-prediction').focus();return;
      }
      if(!p.rows.length && c.before && (!p.checked || !answered(c,p.calc))) {
        $('qb-feedback').textContent='Resol i comprova el càlcul previ abans de començar.';
        $('qb-calc').focus();return;
      }
    }
    if(!tensile && !lab) $('load').step=active?'10':loadStep;
    if(comparator) {
      const comparing=!!active?.compare;
      const first=comparing && state(active).rows.length ? active.cases[0] : null;
      comparator.guide(comparing,first);
    }
    panel.hidden=!active;
    panel.replaceChildren();
    if(!active) {
      if(location.hash==='#quadern') history.replaceState(null,'',location.href.split('#')[0]);
      return;
    }
    const exp=active, part=state(exp), lesson=materialLessons[exp.id];
    const complete=part.rows.length===exp.cases.length;
    if(exp.compare && complete && !step) restoreComparison(exp);
    const phase=step || (complete?'explain':part.rows.length?'measure':'intro');
    panel.innerHTML=`
      <div class="qb-row qb-top">
        <strong>${names[current]} · ${String(exp.position).padStart(2,'0')} · ${exp.title} ${badges(exp)}</strong>
        <div class="qb-row qb-flags" id="qb-guide-flags"></div>
        <div class="qb-steps" role="group" aria-label="Passos de la pràctica">
          <button data-step="intro">1 · Prediu</button>
          <button data-step="measure">2 · Experimenta</button>
          <button data-step="explain" ${complete?'':'disabled'}>3 · Interpreta</button>
        </div>
        <button id="qb-report" aria-haspopup="dialog">Informe</button>
        <button id="qb-catalog">Pràctiques</button><button id="qb-free">Mode lliure</button>
      </div>
      <div id="qb-storage-alert" role="alert" ${stored?'hidden':''}>La còpia temporal ha fallat. Obre el quadern i descarrega el fitxer abans de sortir.</div>
      <div id="qb-task"></div>
      <p id="qb-feedback" role="status"></p>`;
    for(const b of panel.querySelectorAll('[data-step]')) {
      b.setAttribute('aria-pressed',b.dataset.step===phase);
      b.onclick=()=>showGuide(b.dataset.step);
    }
    $('qb-guide-flags').append(flagButton(exp,'star'),flagButton(exp,'review'));
    $('qb-report').onclick=()=>{
      if($('play').textContent.includes('Pausa')) $('play').click();
      informeQuadern.open(reportData(exp));
    };
    $('qb-catalog').onclick=()=>launch.click();
    $('qb-free').onclick=()=>{active=null;showGuide();};
    if(phase==='intro') intro(exp,part,lesson);
    else if(phase==='measure') measure(exp,part,lesson);
    else explain(exp,part,lesson);
    if(panel.getBoundingClientRect().top<0) panel.scrollIntoView({block:'start'});
  }
  launch.onclick=()=>{
    if($('play').textContent.includes('Pausa')) $('play').click();
    if(selected!=='all') selected=current;
    display();
    modal.showModal();modal.scrollTop=0;
  };
  $('qb-back').onclick=()=>modal.close();
  $('qb-create').onsubmit=e=>{
    e.preventDefault();
    const owner=$('qb-owner').value.trim();
    if(!owner) return $('qb-owner').focus();
    book={format:key,version:2,owner,group:$('qb-group').value.trim(),last:null,parts:{}};
    clearFilters();$('qb-create').reset();
    $('qb-error').textContent='';
    save();display();
  };
  $('qb-resume').onclick=()=>start(byId(book.last));
  $('qb-save').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:'application/json'}));
    a.download='Quadern-'+book.owner.replace(/[^\p{L}\p{N}_ -]/gu,'_')+'.thosmaterial';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    dirty=false;save(false);
    if(stored) $('qb-storage').textContent='Descàrrega sol·licitada. Comprova que tens el fitxer .thosmaterial abans de sortir.';
  };
  $('qb-exit').onclick=()=>{
    if(!confirm(dirty?'Tens canvis sense descarregar. Vols tancar el quadern i perdre’ls?':'Vols tancar el quadern i esborrar la còpia temporal?'))return;
    active=null;book=null;
    $('qb-error').textContent='';
    save();showGuide();display();
  };
  $('qb-open').onclick=()=>$('qb-file').click();
  $('qb-file').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file) return;
    try {
      if(file.size>3*1024*1024) throw Error();
      const next=validate(JSON.parse(await file.text()));
      if(book&&!confirm('Vols substituir el quadern actiu? Desa primer els canvis.'))return;
      book=next;delete book.pending;dirty=false;active=null;clearFilters();
      selected=byId(book.last)?.lab||current;
      $('qb-error').textContent='';
      save(false);showGuide();display();
    } catch { $('qb-error').textContent='No s’ha pogut obrir el quadern. Tria un fitxer .thosmaterial vàlid.'; }
  };
  function restore() {
    try {
      const raw=sessionStorage.getItem(key);
      book=raw?validate(JSON.parse(raw)):null;
      markDirty(book && book.pending!==false);
      if(book) delete book.pending;
      active=null;
      if(location.hash==='#quadern') {
        const exp=byId(book?.last);
        if(exp?.lab===current) active=exp;
        else if(!book) {
          $('qb-error').textContent='Obre el quadern desat per continuar en aquest laboratori.';
          launch.click();
        }
      }
      showGuide();
    } catch { $('qb-error').textContent='No s’ha pogut recuperar la sessió. Obre el fitxer del quadern.'; }
  }
  restore();

})();
