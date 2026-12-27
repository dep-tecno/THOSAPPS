'use strict';

// S'afegeixen al catàleg per clau. Els fitxers desats no depenen del número d'ordre.
function ampliaQuadern(experiments) {
  function add(exp,card,lesson) {
    experiments.push(exp);
    workbookCards[exp.id]=card;
    materialLessons[exp.id]={ask:exp.question,work:card.solution,...lesson};
  }
  const labOrder=['traccio','compressio','flexio','torsio','duresa','impacte'];
  const levels={'compressio-dany':1,'flexio-suports':1,'flexio-gir':3,'flexio-materials':3,'duresa-hrc':3};
  for(const [id,level] of Object.entries(levels)) workbookCards[id].level=level;
  experiments.find(e=>e.id==='impacte-fred').title='Una peça en fred';
  add({
    id:"traccio-regle",
    lab:"traccio",
    title:"Calibra el regle òptic",
    cases:[["steel",100,10,0],["steel",100,10,0.05],["steel",100,10,0.1]],
    question:"Quin pas de lectura permet distingir els tres estats?",
    choices:["1 mm","0,01 mm","0,1 mm"],
    correct:1
  },{
    level:1,
    minutes:10,
    topic:"Mesura",
    goal:"Llegir centèsimes de mil·límetre en un extensòmetre.",
    prompt:"Quina distància separa les dues últimes lectures de ΔL?",
    unit:"mm",
    value:0.05,
    tolerance:0.001,
    solution:"ΔL passa de 0,05 a 0,10 mm. El pas és 0,10 − 0,05 = 0,05 mm.",
    before:false
  },{
    context:"El taller vol saber si un regle graduat cada mil·límetre serveix per seguir les primeres deformacions d’un fil.",
    idea:"L’extensòmetre mesura la separació de dues marques. Compara el pas de l’instrument amb el canvi més petit que vols distingir.",
    formula:"ΔL = L₀ · ε(%) / 100",
    fixed:"Acer, L₀ = 100 mm i Ø 10 mm.",
    change:"La deformació puja en passos de 0,05 %.",
    predict:"El regle permetrà distingir els tres punts?",
    look:["Anota la separació inicial i l’allargament.","Compara la lectura amb el gruix d’una divisió del regle.","Resta els dos últims allargaments."],
    compare:"Compta les divisions que ocupa un increment.",
    tips:["Una divisió és més gran que el desplaçament total.",null,"El primer increment és només mitja divisió."],
    why:"Amb un pas de 0,01 mm hi ha cinc divisions entre lectures consecutives.",
    reflect:"Justifica la resolució triada amb un increment mesurat.",
    challenge:"Amb L₀ = 200 mm, quin seria el pas entre lectures?",
    solution:"0,0005 × 200 = 0,10 mm. La deformació relativa es manté."
  });
  add({
    id:"traccio-bobina",
    lab:"traccio",
    title:"La marca d’una bobina",
    cases:[["pvc",150,10,2],["pvc",150,10,4]],
    question:"En quina lectura s’ha assolit el llindar de l’alarma?",
    choices:["En totes dues.","En cap.","Només al 4 %."],
    correct:2
  },{
    level:1,
    minutes:10,
    topic:"Deformació",
    goal:"Distingir la longitud total de l’increment que indica la màquina.",
    prompt:"Quina separació final llegeix el sensor al 4 %?",
    unit:"mm",
    value:156,
    tolerance:0.01,
    solution:"ΔL = 0,04 × 150 = 6 mm. Les marques queden a 150 + 6 = 156 mm.",
    before:false
  },{
    context:"Una bobinadora estira un cordó de PVC. Un sensor dispara una alarma quan dues marques inicialment separades 150 mm arriben a 155 mm.",
    idea:"La pantalla mostra l’increment respecte de l’inici. El sensor llegeix tota la distància entre marques.",
    formula:"L = L₀ + ΔL",
    fixed:"PVC, 150 mm i Ø 10 mm.",
    change:"Deformació del 2 % al 4 %.",
    predict:"Quan esperes sentir l’alarma?",
    look:["Suma a 150 mm els mil·límetres guanyats.","Compara la nova separació amb els 155 mm."],
    compare:"Compara les dues longituds totals amb el llindar.",
    tips:["Revisa si 153 arriba a 155.","L’alarma utilitza la distància total.",null],
    why:"Al 2 % la separació és de 153 mm. Al 4 % ja supera el límit en 1 mm.",
    reflect:"Escriu què ha de mostrar el sensor i què mostra el simulador.",
    challenge:"A quin percentatge exacte s’activa?",
    solution:"(155 − 150) / 150 × 100 ≈ 3,33 %."
  });
  add({
    id:"traccio-cable",
    lab:"traccio",
    title:"Un fil per al tensador",
    compare:"stress",
    cases:[["steel",100,8,0.05],["steel",100,12,0.05]],
    question:"Quin fil pot assajar el tensador fins al desplaçament demanat?",
    choices:["Només el de 8 mm.","Tots dos.","Només el de 12 mm."],
    correct:0
  },{
    level:2,
    minutes:14,
    topic:"Resistència",
    goal:"Relacionar la secció amb la força necessària per imposar el mateix estirament.",
    prompt:"Quants kN demana el fil de 12 mm?",
    unit:"kN",
    value:11.71,
    tolerance:0.02,
    solution:"A₀ = π × 12² / 4 ≈ 113,10 mm². F = 103,5 × 113,10 / 1.000 ≈ 11,71 kN.",
    before:false
  },{
    context:"Un tensador de laboratori admet 10 kN. Cal allargar 0,05 mm un fil de 100 mm. Tens dos diàmetres disponibles.",
    idea:"En règim proporcional, una mateixa deformació del mateix acer dona la mateixa tensió. La màquina ha de carregar tota la secció.",
    formula:"F (kN) = σ · πd² / 4.000",
    fixed:"Mateix acer, longitud i deformació del 0,05 %.",
    change:"Diàmetres de 8 i 12 mm.",
    predict:"Quin fil exigirà més força?",
    look:["Registra la força amb el fil prim.","Mira si les corbes σ – ε coincideixen i compara els kN."],
    compare:"Contrasta cada força amb 10 kN.",
    tips:[null,"Les corbes de tensió coincideixen, però les forces canvien.","El límit correspon a la màquina."],
    why:"El fil de 8 mm exigeix 5,20 kN. El de 12 mm supera la capacitat simulada.",
    reflect:"Explica què amagaria mirar només la gràfica σ – ε.",
    challenge:"Quin diàmetre esgotaria exactament els 10 kN?",
    solution:"d = √(4 × 10.000 / (π × 103,5)) ≈ 11,09 mm."
  });
  add({
    id:"traccio-junta",
    lab:"traccio",
    title:"Una junta extensible",
    cases:[["pvc",100,10,40],["rubber",100,10,40]],
    question:"Quina mostra arriba a 140 mm dins del límit de força?",
    choices:["El PVC.","El cautxú.","Totes dues."],
    correct:1
  },{
    level:3,
    minutes:18,
    topic:"Materials",
    goal:"Escollir una mostra per recorregut i força al mateix punt de treball.",
    prompt:"Quina tensió nominal pot generar l’actuador de 500 N?",
    unit:"MPa",
    value:6.37,
    tolerance:0.02,
    solution:"A₀ = 78,54 mm². El màxim del muntatge és 500 / 78,54 ≈ 6,37 MPa.",
    before:false
  },{
    context:"La maqueta d’una junta ha de passar de 100 a 140 mm. L’actuador admet 0,5 kN. Compara el primer estirament de dues mostres.",
    idea:"Una proveta pot arribar a la longitud requerida i, alhora, exigir massa força. En una corba no lineal cal llegir el punt de treball.",
    formula:"σ admissible del muntatge = F disponible / A₀",
    fixed:"L₀ = 100 mm, Ø 10 mm, ε = 40 %.",
    change:"PVC i cautxú.",
    predict:"És suficient consultar l’allargament a ruptura de cada material?",
    look:["Llegeix F sense confondre el 40 % amb el punt de ruptura.","Observa el canvi d’escala i compara els kN de les dues files."],
    compare:"Contrasta la força llegida amb 0,5 kN i la tensió amb el límit calculat.",
    tips:["Compara la seva tensió amb 6,37 MPa.",null,"Arribar al 40 % a la pantalla no garanteix que l’actuador pugui fer-ho."],
    why:"La tensió del cautxú queda per sota del límit. La del PVC el supera. Per saber si la junta recupera la forma caldria un assaig de retorn.",
    reflect:"Defensa la tria amb les forces i indica una dada que encara falta.",
    challenge:"Si dupliques el diàmetre, quina tensió podrà generar el mateix actuador?",
    solution:"La secció es quadruplica. La tensió disponible baixa fins a 1,59 MPa."
  });
  add({
    id:"traccio-lot",
    lab:"traccio",
    title:"Acceptació d’un lot de filferro",
    includeRupture:true,
    cases:[["steel",100,10,"D"],["steelmedium",100,10,"D"],["steelhigh",100,10,"D"]],
    question:"Quin lot passa els dos controls?",
    choices:["El de baix carboni.","El d’alt carboni.","El de carboni mitjà."],
    correct:2
  },{
    level:3,
    minutes:22,
    topic:"Materials",
    goal:"Aplicar dos requisits simultanis a tres acers.",
    prompt:"Quin marge de resistència té l’acer mitjà per sobre dels 500 MPa?",
    unit:"MPa",
    value:20,
    tolerance:0.1,
    solution:"L’acer mitjà arriba a 520 MPa. El marge és 520 − 500 = 20 MPa.",
    before:false
  },{
    context:"El taller de filferro demana una resistència màxima de 500 MPa com a mínim i un allargament a ruptura del 28 % o més per poder conformar la peça.",
    idea:"La tensió màxima es llegeix a D. La ductilitat es compara amb l’allargament a E de la fitxa.",
    formula:"σD ≥ 500 MPa   i   εE ≥ 28 %",
    fixed:"L₀ = 100 mm, Ø 10 mm, punt D.",
    change:"Acers de baix, mitjà i alt contingut en carboni.",
    predict:"El fil més resistent superarà tots dos requisits?",
    look:["Anota la resistència i consulta ε a E.","Comprova si arriba als dos mínims.","Mira especialment la columna ε a E."],
    compare:"Marca cada requisit com a assolit o pendent per a cada acer.",
    tips:["Comprova els 500 MPa.","Comprova el 28 % a E.",null],
    why:"L’acer mitjà combina 520 MPa i 30 %. El de baix carboni queda a 395 MPa i el d’alt carboni es trenca al 25 %.",
    reflect:"Justifica cada descart i indica el marge de ductilitat del lot escollit.",
    challenge:"I si es demana arribar al 32 % mantenint els 500 MPa?",
    solution:"Cap dels tres compleix les dues condicions. Caldria estudiar altres mostres."
  });
  add({
    id:"traccio-tirant",
    lab:"traccio",
    title:"Repte · Alineació d’un sensor",
    cases:[["steel",200,8,0.04],["steel",200,10,0.04],["steel",200,12,0.04]],
    question:"Quin és el menor diàmetre dels assajats que compleix?",
    choices:["8 mm","10 mm","12 mm"],
    correct:1
  },{
    level:3,
    minutes:22,
    topic:"Rigidesa",
    goal:"Triar el tirant més prim que limita el desplaçament del sensor.",
    prompt:"Quin allargament tindrà el tirant de 10 mm amb 6 kN?",
    unit:"mm",
    value:0.0738,
    tolerance:0.001,
    solution:"A 0,08 mm la força és 6,50 kN. Per proporcionalitat, ΔL ≈ 0,08 × 6 / 6,50 = 0,0738 mm.",
    before:false
  },{
    context:"Un sensor perd l’alineació si el tirant de 200 mm s’allarga més de 0,08 mm. El banc exerceix 6 kN. Cal escollir el menor diàmetre compatible dels tres.",
    idea:"Assaja cada tirant al desplaçament límit. Si en aquell punt suporta més de 6 kN, amb 6 kN s’allargarà menys. Comprova que el punt és proporcional.",
    formula:"ε = 0,08 / 200   ·   k = F / ΔL   ·   ΔL de servei = 6 / k",
    fixed:"Acer baix en carboni i ε = 0,04 %.",
    change:"Diàmetres de 8, 10 i 12 mm.",
    predict:"Com es pot decidir sense imposar directament els 6 kN?",
    look:["Compara F a 0,08 mm amb la càrrega de servei.","Calcula la rigidesa en kN/mm.","Valora si necessites el diàmetre més gran."],
    compare:"Ordena les tres forces al mateix allargament.",
    tips:["A 0,08 mm encara no transmet 6 kN.",null,"Busca si una opció més prima ja supera els 6 kN."],
    why:"Les forces al desplaçament límit són 4,16, 6,50 i 9,36 kN. Amb 10 mm i 6 kN queden aproximadament 0,0062 mm de marge. Al tram proporcional, el quocient entre força i allargament és constant.",
    reflect:"Recomana una mida, quantifica el marge de desplaçament i explica la hipòtesi de proporcionalitat.",
    challenge:"Què passaria si la força augmentés a 7 kN?",
    solution:"A 7 kN només la mostra de 12 mm mantindria l’allargament dins del límit."
  });
  add({
    id:"compressio-rajola",
    lab:"compressio",
    title:"Dos peus de suport",
    compressionData:true,
    view3d:"side",
    cases:[["concrete",100,10,"A"],["concrete",100,20,"A"]],
    question:"Què explica el canvi de força?",
    choices:["Hi ha quatre vegades més secció.","El formigó s’ha fet més resistent.","La longitud és el doble."],
    correct:0
  },{
    level:1,
    minutes:10,
    topic:"Resistència",
    goal:"Relacionar la superfície de suport amb la càrrega al màxim.",
    prompt:"Divideix la força del peu gran per la del petit.",
    unit:"vegades",
    value:4,
    tolerance:0.03,
    solution:"Aproximadament 9,42 / 2,36 ≈ 4. La relació exacta de seccions és (20/10)² = 4.",
    before:false
  },{
    context:"En una maqueta es comparen dos peus circulars de formigó sota una placa. Cal explicar per què s’aixafen amb forces diferents.",
    idea:"Al punt A de la proveta fràgil s’assoleix la resistència màxima a compressió. Cada mil·límetre quadrat contribueix a la força total.",
    formula:"F = σ · A₀   ·   A₀ = πd² / 4",
    fixed:"Formigó de 100 mm al màxim A.",
    change:"Diàmetres de 10 i 20 mm.",
    predict:"Es duplicarà la força o creixerà més?",
    look:["Observa el contacte amb el plat i registra σ.","Compara σ i F abans de seguir fins a la fractura."],
    compare:"Busca quina magnitud es manté a 30 MPa.",
    tips:[null,"Les tensions màximes són iguals.","Revisa L a les dues files."],
    why:"El peu gran transmet més força perquè reparteix la mateixa tensió en més superfície.",
    reflect:"Justifica la diferència amb la secció i la tensió.",
    challenge:"Quina força correspondria a 15 mm?",
    solution:"30 × π × 15² / 4 ≈ 5.301 N, uns 5,30 kN."
  });
  add({
    id:"compressio-bastidor",
    lab:"compressio",
    title:"Repte · Muntant d’un expositor",
    compressionData:true,
    view3d:"axis",
    cases:[["steel",600,10,"A"],["steel",600,12,"A"],["steel",600,14,"A"]],
    question:"Quina opció compleix amb menys material?",
    choices:["10 mm","12 mm","14 mm"],
    correct:2
  },{
    level:3,
    minutes:22,
    topic:"Vinclament",
    goal:"Seleccionar un muntant lleuger amb un marge de vinclament imposat.",
    prompt:"Quin quocient Fcr / F de servei dona el muntant de 14 mm?",
    unit:"vegades",
    value:3.57,
    tolerance:0.02,
    solution:"Fcr ≈ 10,70 kN. El quocient és 10,70 / 3 ≈ 3,57.",
    before:false
  },{
    context:"La maqueta d’un expositor carrega cada muntant amb 3 kN. El plec de l’exercici exigeix una càrrega crítica mínima igual al doble de la càrrega prevista.",
    idea:"La càrrega crítica indica l’inici de la inestabilitat d’una barra ideal articulada. Per al mateix acer i longitud, el muntant més prim és el de menys massa.",
    formula:"Fcr = π²EI / L²   ·   I = πd⁴ / 64   ·   marge = Fcr / 3 kN",
    fixed:"Acer, longitud de 600 mm, extrems articulats.",
    change:"Barres massisses de 10, 12 i 14 mm.",
    predict:"Quina diferència esperes entre afegir dos mil·límetres al diàmetre i duplicar la força?",
    look:["Identifica el llindar A abans de la desviació.","Compara la càrrega crítica amb 6 kN sense arrodonir a enters.","Calcula el marge respecte dels 3 kN."],
    compare:"Descarta primer els muntants amb menys de 6 kN.",
    tips:["La càrrega crítica ni tan sols arriba a 3 kN.","5,78 kN queda per sota del mínim.",null],
    why:"Els llindars són aproximadament 2,79, 5,78 i 10,70 kN. Només el tercer passa el criteri de la maqueta.",
    reflect:"Redacta el dictamen i indica què podria canviar si els extrems fossin diferents.",
    challenge:"Amb un travesser ideal que redueixi la longitud lliure a 300 mm, què passaria amb la barra de 10 mm?",
    solution:"Euler multiplica Fcr per quatre. Resultarien uns 11,14 kN en aquest model."
  });
  add({
    id:"flexio-mostradors",
    lab:"flexio",
    title:"El comparador del taller",
    beam:"stress",
    view3d:"front",
    cases:[["steel",240,10,{"force":120},null,10],["steel",240,10,{"force":240},null,10]],
    question:"Què ha passat amb la fletxa?",
    choices:["Ha baixat a la meitat.","Ha crescut mil vegades.","S’ha duplicat."],
    correct:2
  },{
    level:1,
    minutes:10,
    topic:"Mesura",
    goal:"Llegir la fletxa en mil·límetres i en micròmetres.",
    prompt:"Quants micròmetres marca el comparador amb 240 N?",
    unit:"µm",
    value:400.7,
    tolerance:1,
    solution:"0,40070 mm × 1.000 = 400,70 µm. A 120 N eren uns 200,35 µm.",
    before:false
  },{
    context:"Una bancada té un comparador en µm. El simulador dona la fletxa en mm. Cal fer coincidir les dues lectures.",
    idea:"La fletxa és el descens del centre respecte dels suports. Un mil·límetre conté mil micròmetres.",
    formula:"δ (µm) = 1.000 · δ (mm)",
    fixed:"Acer, llum 240 mm, secció 10 × 10 mm.",
    change:"Força central de 120 a 240 N.",
    predict:"Si dupliques la força al tram elàstic, com variarà la lectura?",
    look:["Anota δ i identifica el centre.","Converteix la fletxa de la segona fila a micròmetres."],
    compare:"Divideix les lectures de δ en mm.",
    tips:["Compara el segon desplaçament amb el primer.","Fes la comparació en la mateixa unitat.",null],
    why:"La rigidesa es manté. Duplicar la càrrega duplica el descens.",
    reflect:"Escriu les dues lectures en la mateixa unitat i explica el quocient.",
    challenge:"Què marcaria amb 60 N?",
    solution:"La meitat de la primera lectura, uns 100,17 µm."
  });
  add({
    id:"flexio-travesser",
    lab:"flexio",
    title:"El pes d’una làmpada",
    beam:"supports",
    view3d:"front",
    cases:[["steel",400,10,{"force":100},null,10],["steel",600,10,{"force":100},null,10]],
    question:"Quina magnitud es manté?",
    choices:["La reacció de cada suport.","El moment central.","La fletxa."],
    correct:0
  },{
    level:1,
    minutes:10,
    topic:"Equilibri",
    goal:"Localitzar el moment màxim i distingir-lo de la reacció.",
    prompt:"Quin moment màxim llegeixes amb la llum de 600 mm?",
    unit:"N·m",
    value:15,
    tolerance:0.01,
    solution:"La meitat de 600 mm és 0,30 m. El moment és 50 N × 0,30 m = 15 N·m.",
    before:false
  },{
    context:"Una làmpada de maqueta exerceix 100 N al centre d’un travesser. Dos muntatges deixen distàncies diferents entre suports.",
    idea:"Cada suport rep la meitat de la força. Fins al centre, el moment creix amb la distància al suport.",
    formula:"R = F / 2   ·   M centre = R · L / 2",
    fixed:"Acer de 10 × 10 mm i càrrega centrada de 100 N.",
    change:"Llum de 400 a 600 mm.",
    predict:"Què canviarà en allunyar els suports?",
    look:["Llegeix la reacció d’un sol suport.","Observa el moment al centre i la unitat N·m."],
    compare:"Separa les columnes de força i de moment.",
    tips:[null,"Ha canviat el braç de palanca.","Compara els descensos."],
    why:"Les reaccions són de 50 N en tots dos muntatges. El moment passa de 10 a 15 N·m.",
    reflect:"Explica per què canvia el moment encara que cada suport rebi la mateixa força.",
    challenge:"I amb 500 mm de llum?",
    solution:"M = 50 × 0,25 = 12,5 N·m."
  });
  add({
    id:"flexio-amplada",
    lab:"flexio",
    title:"Eixamplar una guia",
    beam:"stress",
    compare:"force",
    view3d:"side",
    cases:[["steel",240,10,{"force":120},null,10],["steel",240,10,{"force":120},null,20]],
    question:"Què ha passat amb la rigidesa?",
    choices:["És vuit vegades més gran.","S’ha duplicat.","No ha variat."],
    correct:1
  },{
    level:2,
    minutes:14,
    topic:"Geometria",
    goal:"Mesurar l’efecte de l’amplada mantenint l’alçada.",
    prompt:"Quin percentatge de la primera fletxa conserva la segona guia?",
    unit:"%",
    value:50,
    tolerance:0.1,
    solution:"100 × 0,10017 / 0,20035 ≈ 50 %.",
    before:false
  },{
    context:"Una guia de calaix només pot fer 10 mm d’alt. Hi ha espai per duplicar-ne l’amplada.",
    idea:"La inèrcia de la secció rectangular depèn linealment de l’amplada i del cub de l’alçada. Identifica les dues dimensions mirant el perfil.",
    formula:"I = bh³ / 12   ·   δ = FL³ / (48EI)",
    fixed:"Acer, h = 10 mm, L = 240 mm i F = 120 N.",
    change:"Amplada de 10 a 20 mm.",
    predict:"Es reduirà la fletxa a la meitat o a una vuitena part?",
    look:["Localitza la cara estreta i llegeix δ.","Comprova el canvi d’amplada de perfil i compara les dues fletxes."],
    compare:"Divideix la mateixa força per cada fletxa.",
    tips:["S’ha modificat b i s’ha mantingut h.",null,"Compara F/δ."],
    why:"Duplicar b duplica I i k. Amb la mateixa càrrega la fletxa es redueix a la meitat.",
    reflect:"Compara aquesta solució amb augmentar l’alçada.",
    challenge:"Quina fletxa esperaries amb b = 30 mm?",
    solution:"Un terç de la primera, uns 0,0668 mm."
  });
  add({
    id:"flexio-carro",
    lab:"flexio",
    title:"La guia d’un carro òptic",
    beam:"stress",
    compare:"stress",
    cases:[["steel",400,10,{"force":300},null,20],["steel",400,15,{"force":300},null,20]],
    question:"Quina guia passa tots dos controls?",
    choices:["Les dues.","Cap.","Només la de 15 mm."],
    correct:2
  },{
    level:3,
    minutes:18,
    topic:"Resistència",
    goal:"Contrastar un límit de tensió i un de fletxa al mateix temps.",
    prompt:"Quants mm queden fins al límit de fletxa amb h = 15 mm?",
    unit:"mm",
    value:0.15647,
    tolerance:0.002,
    solution:"La segona guia baixa 0,34353 mm. Li queden 0,50 − 0,34353 = 0,15647 mm.",
    before:false
  },{
    context:"Un carro òptic aplica 300 N al centre. L’exercici limita la tensió a 100 MPa i la fletxa a 0,50 mm perquè el feix es mantingui alineat.",
    idea:"La tensió informa de la sol·licitació de les fibres exteriors. La fletxa determina si es conserva l’alineació. Cal superar tots dos controls.",
    formula:"σ = 3FL / (2bh²)   ·   marge de fletxa = 0,50 − δ",
    fixed:"Acer, llum 400 mm, amplada 20 mm, força de 300 N.",
    change:"Alçada de 10 a 15 mm.",
    predict:"Una guia que compleix el límit de tensió mantindrà sempre l’alineació?",
    look:["Contrasta 90 MPa amb el límit i revisa la fletxa.","Compara les dues magnituds amb els requisits."],
    compare:"Anota un sí o un no per a cada variable de cada guia.",
    tips:["Revisa el desplaçament de la guia baixa.","40 MPa i 0,344 mm són inferiors als dos límits.",null],
    why:"Les tensions són 90 i 40 MPa. La primera guia baixa 1,159 mm, massa per a l’òptica.",
    reflect:"Explica quin requisit descarta la primera mostra.",
    challenge:"Fins a quina força arribaria la segona guia amb 0,50 mm?",
    solution:"Per proporcionalitat, 300 × 0,50 / 0,34353 ≈ 437 N. La tensió seria d’uns 58 MPa."
  });
  add({
    id:"flexio-prestatge",
    lab:"flexio",
    title:"Repte · El prestatge del museu",
    beam:"supports",
    view3d:"front",
    cases:[["steel",600,15,{"force":200},null,20],["steel",600,20,{"force":200},null,20],["steel",600,25,{"force":200},null,20]],
    question:"Quin és el perfil més lleuger que compleix?",
    choices:["20 mm","15 mm","25 mm"],
    correct:0
  },{
    level:3,
    minutes:22,
    topic:"Rigidesa",
    goal:"Minimitzar la quantitat de material amb una fletxa màxima.",
    prompt:"Quin percentatge de material estalvies passant de 25 a 20 mm?",
    unit:"%",
    value:20,
    tolerance:0.01,
    solution:"El volum és proporcional a h. Estalvi = 100 × (1 − 20/25) = 20 %.",
    before:false
  },{
    context:"Una peça de 200 N descansa al centre d’un perfil de vitrina. S’admet una fletxa màxima de 0,40 mm. El taller cobra segons el volum d’acer.",
    idea:"Amb longitud i amplada constants, la massa varia com l’alçada. La rigidesa, en canvi, creix amb el cub de l’alçada.",
    formula:"δ ≤ 0,40 mm   ·   estalvi (%) = 100 · (1 − h triada / h major)",
    fixed:"Acer, amplada de 20 mm, llum de 600 mm i càrrega de 200 N.",
    change:"Alçades de 15, 20 i 25 mm.",
    predict:"Cal comprar sempre el perfil més alt?",
    look:["Compara la fletxa amb la tolerància.","Revisa el descens i la reacció de cada suport.","Quantifica què guanyes en rigidesa amb el perfil més alt."],
    compare:"Compara el volum només entre les opcions que compleixen.",
    tips:[null,"La fletxa supera 0,40 mm.","Comprova si un perfil més lleuger ja compleix."],
    why:"Les tres fletxes són 0,773, 0,326 i 0,167 mm. El perfil intermedi és el més prim dels dos acceptables.",
    reflect:"Redacta una recomanació al museu amb dues dades i una limitació del model.",
    challenge:"Quina opció triaries si la tolerància fos de 0,20 mm?",
    solution:"Només la de 25 mm hi queda per sota. El model considera una força puntual i omet el pes del perfil."
  });
  add({
    id:"torsio-clau",
    lab:"torsio",
    title:"El mànec de la clau",
    shaft:"surface",
    view3d:"side",
    cases:[["steel",400,20,{"torque":20},null,0],["steel",400,20,{"torque":40},null,0]],
    question:"Què fa el mànec llarg amb la mateixa força?",
    choices:["Redueix el parell a la meitat.","Duplica el parell i el gir elàstic.","No altera el gir."],
    correct:1
  },{
    level:1,
    minutes:10,
    topic:"Equilibri",
    goal:"Relacionar una força perpendicular amb el parell transmès.",
    prompt:"Quina força perpendicular genera 40 N·m amb un mànec de 0,20 m?",
    unit:"N",
    value:200,
    tolerance:0,
    solution:"F = T / braç = 40 / 0,20 = 200 N.",
    before:false
  },{
    context:"En una maqueta de taller fas una força de 100 N perpendicular al mànec. Pots agafar la clau a 20 o 40 cm del centre.",
    idea:"El banc rep un parell. Per calcular-lo, mesura el braç des del centre fins al punt on fas força.",
    formula:"T = F · braç (m)",
    fixed:"Eix massís d’acer, Ø 20 mm, L = 400 mm. Força de 100 N.",
    change:"Braç de 0,20 i 0,40 m, equivalent a 20 i 40 N·m.",
    predict:"On hauràs de posar la mà per aconseguir més gir?",
    look:["Observa la marca de la mordassa mòbil.","Compara θ amb el primer gir."],
    compare:"Relaciona les dues longituds del mànec amb els parells introduïts.",
    tips:["Multiplica la força pel braç.",null,"Compara les lectures angulars."],
    why:"A igual força, el doble de braç transmet el doble de parell. Amb aquest eix el gir també es duplica.",
    reflect:"Distingeix el braç de la clau de la longitud de l’eix.",
    challenge:"Amb un mànec de 25 cm i 100 N, quin valor introdueixes?",
    solution:"100 × 0,25 = 25 N·m."
  });
  add({
    id:"torsio-casquet",
    lab:"torsio",
    title:"Inspecció d’un casquet",
    shaft:"geometry",
    view3d:"end",
    cases:[["steel",400,20,{"torque":20},null,8],["steel",400,20,{"torque":20},null,14]],
    question:"Quina peça coincideix amb el plànol?",
    choices:["La de forat de 14 mm.","La de forat de 8 mm.","Totes dues."],
    correct:0
  },{
    level:1,
    minutes:10,
    topic:"Geometria",
    goal:"Obtenir el gruix radial d’una paret a partir de dos diàmetres.",
    prompt:"Quant fa la paret del primer casquet?",
    unit:"mm",
    value:6,
    tolerance:0,
    solution:"El diàmetre exterior és 20 mm. La paret fa (20 − 8) / 2 = 6 mm.",
    before:false
  },{
    context:"Dos casquets de la mateixa mida exterior han perdut l’etiqueta. El plànol demana una paret de 3 mm.",
    idea:"Una línia que travessa el centre passa dues vegades per la paret. La diferència de diàmetres correspon als dos gruixos.",
    formula:"e = (D − d) / 2",
    fixed:"Acer, Ø exterior 20 mm, L = 400 mm i T = 20 N·m.",
    change:"Forats de 8 i 14 mm.",
    predict:"Quin casquet tindrà menys àrea de metall?",
    look:["Identifica el forat i llegeix l’àrea.","Observa el gruix de paret i el gir."],
    compare:"Comprova la suma de dues parets i el forat.",
    tips:[null,"Calcula també la segona paret.","L’exterior és igual però els forats canvien."],
    why:"Amb 14 mm de forat queden 6 mm entre les dues parets. El metall ocupa menys àrea i el gir augmenta.",
    reflect:"Justifica la identificació amb una cota i l’àrea registrada.",
    challenge:"Quin forat deixaria 4 mm de paret?",
    solution:"20 − 2 × 4 = 12 mm."
  });
  add({
    id:"torsio-robot",
    lab:"torsio",
    title:"Repte · La transmissió del robot",
    shaft:"geometry",
    view3d:"end",
    cases:[["steel",400,20,{"torque":50},null,0],["steel",400,20,{"torque":50},null,12],["steel",400,20,{"torque":50},null,16]],
    question:"Quina peça recomanes?",
    choices:["El tub de 16 mm interiors.","L’eix massís.","El tub de 12 mm interiors."],
    correct:2
  },{
    level:3,
    minutes:22,
    topic:"Rigidesa",
    goal:"Alleugerir una transmissió amb un límit de gir.",
    prompt:"Quin percentatge de massa estalvia el forat de 12 mm respecte de l’eix massís?",
    unit:"%",
    value:36,
    tolerance:0.1,
    solution:"Amb la mateixa densitat i llargada, 100 × (314,16 − 201,06) / 314,16 ≈ 36 %.",
    before:false
  },{
    context:"L’eix d’un robot de maqueta ha de transmetre 50 N·m amb un gir màxim d’1,20°. Entre les peces compatibles tria la de menys massa.",
    idea:"L’àrea determina la massa per unitat de longitud. El moment polar J determina la rigidesa torsional. Treure material a prop del centre els afecta de manera diferent.",
    formula:"J = π(D⁴ − d⁴) / 32   ·   θ = TL / (GJ) en radians",
    fixed:"L = 400 mm, D = 20 mm, acer i parell de 50 N·m.",
    change:"Forat de 0, 12 i 16 mm.",
    predict:"Quin tub eliminarà més massa sense perdre la precisió demanada?",
    look:["Guarda l’àrea de referència i θ.","Comprova θ i calcula l’àrea eliminada.","Revisa el límit abans de triar la peça més lleugera."],
    compare:"Filtra primer pels graus i després per l’àrea.",
    tips:["Compara 1,55° amb el límit.","Hi ha una peça més lleugera que també compleix.",null],
    why:"Els girs són 0,916°, 1,053° i 1,552°. El tub intermedi redueix la massa i manté el gir per sota d’1,20°.",
    reflect:"Defensa la tria amb l’estalvi i el marge angular.",
    challenge:"Si el límit baixés a 1°, quina opció quedaria?",
    solution:"Només l’eix massís, amb uns 0,916°."
  });
  add({
    id:"duresa-micres",
    lab:"duresa",
    title:"El rellotge del duròmetre",
    hardData:"cycle",
    view3d:"side",
    cases:[["aluminum",null,null,"Fi","rb",5,10],["copper",null,null,"Fi","rb",5,10]],
    question:"Quina mostra conserva l’increment més petit?",
    choices:["L’alumini.","El coure.","Fan el mateix."],
    correct:1
  },{
    level:1,
    minutes:10,
    topic:"Mesura",
    goal:"Convertir l’increment de profunditat Rockwell a micròmetres.",
    prompt:"Quants µm representa l’increment de l’alumini?",
    unit:"µm",
    value:190,
    tolerance:0.1,
    solution:"La mesura final és 0,190 mm. Multiplica per 1.000 per obtenir 190 µm.",
    before:false
  },{
    context:"Has de traslladar les lectures de dos retalls al full de taller, que demana profunditats en µm.",
    idea:"El zero es fixa sota precàrrega. Al final es torna a la mateixa precàrrega i es mesura la diferència de profunditat.",
    formula:"Δh (µm) = Δh (mm) × 1.000",
    fixed:"Mateixa escala Rockwell B i lectura a Fi.",
    change:"Alumini i coure.",
    predict:"Quina mostra produirà l’increment més gran?",
    look:["Busca «Mesura final» i distingeix-la de la penetració total.","Compara la mateixa columna i els índexs HRBW."],
    compare:"Relaciona la profunditat menor amb l’índex major.",
    tips:["Compara els increments sota la mateixa precàrrega.",null,"Les lectures difereixen en 0,020 mm."],
    why:"El coure registra 170 µm i l’alumini 190 µm. La menor penetració dona un índex més alt en aquesta escala.",
    reflect:"Anota la diferència i explica des de quin zero es mesura.",
    challenge:"Quants punts HRBW separen les dues mostres?",
    solution:"Cada punt són 2 µm. La diferència de 20 µm equival a 10 punts."
  });
  add({
    id:"duresa-lot",
    lab:"duresa",
    title:"El segell de qualitat",
    hardData:"cycle",
    view3d:"cut",
    cases:[["steel",null,null,"Fi","rb",5,10],["copper",null,null,"Fi","rb",5,10],["aluminum",null,null,"Fi","rb",5,10]],
    question:"Quina mostra passa el control?",
    choices:["Només el coure.","Només l’acer.","Només l’alumini."],
    correct:0
  },{
    level:3,
    minutes:22,
    topic:"Mesura",
    goal:"Traduir una tolerància HRBW a un interval de profunditats.",
    prompt:"Quin és l’increment màxim admès en mm?",
    unit:"mm",
    value:0.18,
    tolerance:0.0001,
    solution:"La duresa mínima correspon a la fondària màxima. (130 − 40) × 0,002 = 0,180 mm.",
    before:false
  },{
    context:"La fitxa d’una sèrie de plaques simulades admet de 40 a 50 HRBW, inclosos els extrems. El comparador del taller treballa en mm.",
    idea:"La lectura Rockwell B disminueix quan augmenta la penetració residual. En convertir un interval, els extrems canvien d’ordre.",
    formula:"Δh = (130 − HRBW) · 0,002 mm",
    fixed:"Mateixa escala B, bola i cicle complet.",
    change:"Mostres d’acer, coure i alumini.",
    predict:"El límit superior de duresa correspondrà a més o menys profunditat?",
    look:["Llegeix l’índex i l’increment.","Compara amb els dos extrems.","Comprova quin costat de la tolerància s’ha superat."],
    compare:"Ordena les mesures finals i compara-les amb 0,160 i 0,180 mm.",
    tips:[null,"També hi ha un màxim de duresa.","35 HRBW queda fora de l’interval."],
    why:"El coure té 45 HRBW i Δh = 0,170 mm. L’acer supera 50 HRBW i l’alumini queda per sota de 40.",
    reflect:"Escriu el criteri en mm i classifica els tres retalls.",
    challenge:"Una lectura de 0,162 mm entraria al lot?",
    solution:"130 − 0,162 / 0,002 = 49 HRBW. Sí."
  });
  add({
    id:"duresa-matriu",
    lab:"duresa",
    title:"Repte · Desgast d’una matriu",
    hardData:"optical",
    view3d:"detail",
    cases:[["tempered",null,null,"Fi","hv",5,10],["toolsteel",null,null,"Fi","hv",5,10]],
    question:"Quina mostra compleix tots dos criteris?",
    choices:["La mostra A.","Totes dues.","La mostra B."],
    correct:2
  },{
    level:3,
    minutes:18,
    topic:"Materials",
    goal:"Decidir l’acceptació d’una mostra amb dos criteris Vickers.",
    prompt:"Quina diagonal mitjana màxima admet el límit de 600 HV 10?",
    unit:"mm",
    value:0.1758,
    tolerance:0.0006,
    solution:"d màx. = √(0,1891 × 98,07 / 600) ≈ 0,1758 mm.",
    before:false
  },{
    context:"El taller accepta una matriu simulada amb almenys 600 HV 10 i una diferència màxima de 0,005 mm entre diagonals.",
    idea:"Amb la mateixa força, una empremta menor dona més duresa. Revisa primer les dues diagonals per detectar una lectura poc regular.",
    formula:"d = (d₁ + d₂) / 2   ·   HV = 0,1891 F / d²",
    fixed:"Vickers, 10 kgf, força aproximada de 98,07 N.",
    change:"Acers trempats A i B.",
    predict:"Quina empremta esperes que sigui més petita?",
    look:["Ajusta les guies i resta les diagonals en valor absolut.","Repeteix el control abans de comparar HV."],
    compare:"Comprova la regularitat i després la mitjana màxima.",
    tips:["La seva empremta supera la diagonal límit.","Revisa el mínim de 600 HV.",null],
    why:"Les dues diferències són dins de la tolerància. Només B té una mitjana inferior al límit, prop de 0,163 mm.",
    reflect:"Justifica l’acceptació citant les diagonals i l’índex amb la càrrega.",
    challenge:"Què faries si les diagonals fossin 0,158 i 0,168 mm?",
    solution:"La diferència és 0,010 mm. Caldria revisar la lectura encara que la mitjana semblés correcta."
  });
  add({
    id:"impacte-altura",
    lab:"impacte",
    title:"El pèndol en buit",
    impactData:"balance",
    view3d:"front",
    cases:[["steel",null,null,"Fi",{"mode":"empty","alpha":60}],["steel",null,null,"Fi",{"mode":"empty","alpha":90}]],
    question:"Què passa amb l’energia inicial?",
    choices:["Augmenta un 50 %.","Es duplica.","Es manté."],
    correct:1
  },{
    level:1,
    minutes:10,
    topic:"Energia",
    goal:"Relacionar l’alçada de sortida amb l’energia inicial.",
    prompt:"En quants joules augmenta l’energia inicial?",
    unit:"J",
    value:98.1,
    tolerance:0.02,
    solution:"A 60° el desnivell és 0,5 m i a 90° és 1 m. La diferència és 196,2 − 98,1 = 98,1 J.",
    before:false
  },{
    context:"Abans de col·locar la proveta fas dues oscil·lacions en buit per preparar una demostració.",
    idea:"A l’extrem superior el martell està en repòs. El desnivell respecte del fons determina l’energia potencial.",
    formula:"h = L(1 − cos α)   ·   E = mgh",
    fixed:"Massa 20 kg, radi 1 m, sense proveta ni pèrdues.",
    change:"Angles de 60° i 90°.",
    predict:"Si l’angle augmenta un 50 %, passarà el mateix amb l’energia?",
    look:["Compara l’energia inicial amb la final.","Revisa l’alçada de sortida quan el braç queda horitzontal."],
    compare:"Compara el quocient entre energies amb el quocient entre alçades.",
    tips:["Calcula el desnivell amb el cosinus.",null,"Compara la primera columna de les dues files."],
    why:"En duplicar el desnivell es duplica l’energia. En buit i sense pèrdues el martell recupera tota l’energia inicial.",
    reflect:"Explica què comprova l’assaig en buit.",
    challenge:"A 120°, quin desnivell tindries?",
    solution:"Amb cos 120° = −0,5 resulta h = 1,5 m."
  });
  add({
    id:"impacte-cambra",
    lab:"impacte",
    title:"El pressupost d’energia",
    impactData:"result",
    view3d:"front",
    cases:[["steel",null,null,"Fi",{"mass":10,"alpha":90,"loss":0}],["steel",null,null,"Fi",{"mass":10,"alpha":90,"loss":5}]],
    question:"En quin muntatge hi ha ruptura?",
    choices:["Només sense pèrdues.","En tots dos.","En cap."],
    correct:0
  },{
    level:3,
    minutes:18,
    topic:"Energia",
    goal:"Determinar si les pèrdues canvien el resultat d’un cop.",
    prompt:"Quina energia falta per arribar a 96 J amb pèrdues del 5 %?",
    unit:"J",
    value:2.805,
    tolerance:0.015,
    solution:"E disponible = 98,1 × 0,95 = 93,195 J. Falten 96 − 93,195 = 2,805 J.",
    before:false
  },{
    context:"En una demostració cal trencar una mostra d’acer del model que demana 96 J. El martell té poca energia de reserva.",
    idea:"Les pèrdues del banc redueixen l’energia abans del contacte. En cas de rebot, l’energia absorbida pel cop no dona l’energia de ruptura.",
    formula:"E disponible = mgh · (1 − pèrdues / 100)",
    fixed:"Acer, 20 °C, 80 mm², 10 kg, 1 m i 90°.",
    change:"Pèrdues del 0 % i del 5 %.",
    predict:"Els dos muntatges arribaran als 96 J?",
    look:["Calcula la reserva sobre 96 J.","Observa el signe de l’angle final i comprova l’estat."],
    compare:"Utilitza la columna d’energia disponible abans del cop.",
    tips:[null,"El segon cop disposa de menys de 96 J.","Compara el primer valor amb els 96 J."],
    why:"La reserva ideal de 2,1 J és menor que les pèrdues de 4,905 J. El segon martell rebota.",
    reflect:"Explica per què cal calibrar el banc abans de comparar materials.",
    challenge:"Quin percentatge màxim de pèrdues permetria la ruptura?",
    solution:"100 × (1 − 96/98,1) ≈ 2,14 % en el model."
  });
  add({
    id:"impacte-protector",
    lab:"impacte",
    title:"Repte · Protector de transport",
    impactData:"section",
    view3d:"detail",
    cases:[["steel",null,null,"Fi",{"temp":-40,"width":10}],["aluminum",null,null,"Fi",{"temp":-40,"width":5}],["copper",null,null,"Fi",{"temp":-40,"width":7.5}]],
    question:"Quina opció compleix les dues condicions simulades?",
    choices:["Acer.","Coure.","Alumini."],
    correct:1
  },{
    level:3,
    minutes:22,
    topic:"Materials",
    goal:"Comparar mostres de seccions diferents sota dos requisits.",
    prompt:"Quin índex obtens per al coure?",
    unit:"J/cm²",
    value:70,
    tolerance:0.1,
    solution:"La secció és 7,5 × 8 = 60 mm² = 0,60 cm². L’índex és 42 / 0,60 = 70 J/cm².",
    before:false
  },{
    context:"Una maqueta d’embalatge per a transport en fred demana absorbir almenys 20 J i assolir 40 J/cm² o més. El taller disposa de tres provetes entallades.",
    idea:"Els joules descriuen tota la proveta. Per comparar el resultat per unitat de secció cal dividir per l’àrea neta, només quan hi ha ruptura.",
    formula:"S = b(10 − a)   ·   K = 100 E / S amb S en mm²",
    fixed:"Entalla de 2 mm, −40 °C, martell de 20 kg, radi 1 m i 120°.",
    change:"Acer de 10 mm, alumini de 5 mm i coure de 7,5 mm.",
    predict:"Podria una mostra passar només un dels dos controls?",
    look:["Verifica la ruptura i anota l’índex.","Compara els joules amb els de l’acer i després els índexs.","Calcula l’àrea en cm² i comprova els dos mínims."],
    compare:"Construeix una taula amb dos criteris i comprova cada fila.",
    tips:["L’índex queda en 30 J/cm².",null,"L’índex és suficient, però revisa els joules totals."],
    why:"L’acer absorbeix 24 J però dona 30 J/cm². L’alumini arriba a 45 J/cm² però només absorbeix 18 J. El coure supera els dos mínims.",
    reflect:"Defensa la tria i explica per què una mostra de laboratori no descriu tota la peça.",
    challenge:"I si es pogués provar alumini de 7,5 mm?",
    solution:"Amb la proporcionalitat del model, 45 × 0,60 = 27 J. Aquest nou gruix sí que passaria."
  });
  experiments.sort((a,b)=>labOrder.indexOf(a.lab)-labOrder.indexOf(b.lab) ||
    workbookCards[a.id].level-workbookCards[b.id].level);
  const counts={};
  for(const e of experiments) e.position=counts[e.lab]=(counts[e.lab]||0)+1;
}
