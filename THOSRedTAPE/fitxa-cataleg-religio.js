'use strict';

// Currículum de Religió catòlica traduït al català a partir dels annexos III i IV
// de la Resolució de 21 de juny de 2022 (BOE-A-2022-10452).
// El catàleg és local i autosuficient; no consulta la font en executar l'app.
const religioCatolicaFont = 'https://www.boe.es/buscar/doc.php?id=BOE-A-2022-10452';
const religioCatolicaNormativa = 'Resolució de 21 de juny de 2022 (BOE-A-2022-10452)';

const religioESOCompetencies = [
  {id:'CE1',text:'Identificar, valorar i expressar els elements clau de la dignitat i la identitat personal mitjançant la interpretació de biografies significatives, per assumir la pròpia dignitat, acceptar la identitat personal, respectar la dels altres i desenvolupar lliurement un projecte de vida amb sentit.',textAlumnat:'Aprendré a reconèixer la meva dignitat i identitat per construir un projecte de vida amb sentit i respectar la dels altres.'},
  {id:'CE2',text:'Valorar la condició relacional de l’ésser humà, desenvolupant habilitats i actituds socials orientades a la justícia i a la millora de la convivència, tenint en compte el magisteri social de l’Església, per aprendre a conviure i contribuir a la fraternitat universal i a la sostenibilitat del planeta.',textAlumnat:'Aprendré a conviure amb els altres amb justícia, respecte i compromís amb la sostenibilitat.'},
  {id:'CE3',text:'Assumir els reptes de la humanitat des d’una perspectiva inclusiva, reconeixent les necessitats individuals i socials i discernint-les amb les claus del Regne de Déu, per implicar-se personalment i professionalment en la transformació social i l’assoliment del bé comú.',textAlumnat:'Participaré en respostes inclusives als reptes socials i en iniciatives pel bé comú.'},
  {id:'CE4',text:'Interpretar i admirar el patrimoni cultural en les seves diverses expressions, reconeixent que transmeten identitat i sentit i valorant com el cristianisme s’ha encarnat en manifestacions diverses, per desenvolupar sentiment de pertinença, participar en la construcció de la convivència i promoure el diàleg intercultural en el marc dels drets humans.',textAlumnat:'Interpretaré el patrimoni cultural i religiós i el seu paper en el diàleg entre cultures.'},
  {id:'CE5',text:'Reconèixer i apreciar la pròpia interioritat i l’experiència espiritual i religiosa, presents en totes les cultures i societats, comprendre l’experiència de personatges rellevants i valorar les possibilitats del fet religiós, per discernir possibles respostes a les preguntes sobre el sentit de la vida i afavorir el respecte entre les diferents tradicions religioses.',textAlumnat:'Reflexionaré sobre la interioritat, l’espiritualitat i les diferents tradicions religioses.'},
  {id:'CE6',text:'Identificar i comprendre els continguts essencials de la teologia cristiana, contemplant i valorant la contribució de la tradició cristiana a la cerca de la veritat, per disposar d’una síntesi del cristianisme que permeti dialogar amb altres tradicions, paradigmes i cosmovisions.',textAlumnat:'Comprendré idees essencials del cristianisme per dialogar amb altres tradicions i visions del món.'}
];

const religioESOCriteris12 = [
  ['1.1 Descriure i acceptar els trets i les dimensions fonamentals de la identitat personal, analitzant relats bíblics de vocació i missió i altres biografies significatives.','1.2 Identificar les característiques de la visió bíblica de l’ésser humà, relacionant-les amb la dignitat personal i reconeixent-les en els altres.'],
  ['2.1 Adquirir habilitats i actituds de relació amb els altres, posant en pràctica estratègies efectives de reflexió i comunicació, ajuda mútua, participació i inclusió, orientades a millorar la convivència a la família i a l’escola com a expressió de la fraternitat universal.','2.2 Desenvolupar empatia i reconèixer la diversitat personal i social, inspirant-se en l’ésser relacional de Déu, manifestat en la història de la salvació.'],
  ['3.1 Generar actituds de justícia i solidaritat, respectant la diversitat i prenent consciència de la responsabilitat compartida i la pertinença comuna, en l’horitzó del Regne de Déu.','3.2 Analitzar les necessitats socials, identificar les situacions d’injustícia, violència i discriminació i les seves causes, discernir-les segons el projecte del Regne de Déu i implicar-se en propostes de transformació social.'],
  ['4.1 Situar i interpretar les expressions culturals i els seus llenguatges en els contextos històrics, valorar-ne la contribució a la identitat personal i social i als drets humans, i facilitar la convivència i el diàleg intercultural.','4.2 Raonar com la fe cristiana s’ha fet cultura en el present i al llarg de la història, interpretant el patrimoni literari, artístic i cultural i valorant-lo com a expressió de l’encarnació del missatge cristià en llenguatges diversos.'],
  ['5.1 Valorar l’experiència espiritual i religiosa com a dimensió humana i social pròpia de tots els pobles i cultures, coneixent l’especificitat de l’espiritualitat judeocristiana i d’altres religions.','5.2 Respectar les diverses esglésies i tradicions religioses, coneixent i valorant les seves creences, ritus, símbols i principis, i disposant d’elements de judici personal que afavoreixin el diàleg interreligiós.'],
  ['6.1 Identificar Jesucrist com a nucli essencial del cristianisme i la Bíblia com a llibre del Poble de Déu, valorant-ne les aportacions a la vida de les persones i les societats.','6.2 Elaborar una primera síntesi de la fe cristiana, destacant-ne la capacitat de diàleg entre la fe i la raó i entre la fe i la cultura, mantenint les conviccions pròpies amb ple respecte per les dels altres.']
];

const religioESOSabers12 = [
  'Trets i dimensions fonamentals de la vida humana en relació amb la visió cristiana de la persona.',
  'Relacions fonamentals de la persona: amb si mateixa, amb els altres, amb la natura i amb Déu.',
  'Relats bíblics i biografies sobre vocació i missió.',
  'Habilitats i actituds d’escolta, empatia i expressió assertiva per a la comunicació interpersonal.',
  'L’espiritualitat i l’experiència religiosa com a realització humana i social. La seva relació amb els sagraments.',
  'Valoració de la pregària i la contemplació en la tradició judeocristiana i en altres religions com a trobada amb la bondat, la veritat i la bellesa, i com a possibilitat de diàleg intercultural i interreligiós.',
  'La Bíblia, Paraula de Déu en paraules humanes, que narra la relació entre Déu i el seu poble, la seva composició i els gèneres literaris.',
  'Les claus bíbliques d’aliança, poble i història per comprendre la dimensió creatural i relacional de la persona i les seves conseqüències.',
  'Jesucrist, revelació plena de Déu, esdeveniment i salvació per a la humanitat.',
  'La proposta ètica i religiosa del Regne de Déu en societats plurals.',
  'Maria, mare de Jesús i mare de l’Església, testimoni de la fe.',
  'L’experiència i les creences cristianes expressades en el Credo de l’Església catòlica.',
  'Comprensió dels símbols i les celebracions de la litúrgia cristiana, dels sagraments i de la seva teologia.',
  'Estratègies d’anàlisi d’obres de contingut religiós en llenguatges diversos, valorant la contribució del cristianisme a la cultura.',
  'Jesucrist i la seva relació amb els grups socials i religiosos de la seva època, i la seva opció preferent per les persones més desfavorides.',
  'Dinàmiques personals i socials que dificulten o impedeixen construir el bé comú, a la llum de l’Evangeli i de la tradició cristiana.',
  'Les diverses esglésies i comunitats cristianes i les seves propostes ètiques per a la vida en societat.',
  'Valoració positiva de l’Església envers la diversitat religiosa i les seves expressions.',
  'Situacions properes d’injustícia i exclusió analitzades críticament des del magisteri social de l’Església.',
  'Projectes socials de l’Església al llarg de la història i la seva contribució a la inclusió social i a l’ecologia integral.'
];

const religioESOCriteris34 = [
  ['1.1 Reconèixer els trets essencials de l’antropologia cristiana, relacionant-los amb els drets fonamentals i la defensa de la dignitat humana, i contrastant-los amb situacions globals.','1.2 Formular un projecte personal de vida amb sentit que respongui a valors de cura pròpia, de les altres persones i de la natura, respectant els dels altres i prenent Jesucrist com a referència, amb capacitat d’ajustar aquestes opcions a situacions vitals complexes.'],
  ['2.1 Assumir valors i actituds de cura personal, de les altres persones, de la natura i dels espais comuns, afavorint el respecte, la gratuïtat, la reconciliació, la inclusió social i la sostenibilitat.','2.2 Cooperar en la construcció de societats justes i democràtiques, enfortint els vincles socials i intergeneracionals i les relacions d’interdependència, analitzant la realitat a partir dels principis i valors del magisteri social de l’Església i promovent el desenvolupament humà integral.'],
  ['3.1 Cooperar activament en projectes de cura i responsabilitat envers el bé comú, inspirats en la perspectiva cristiana, participant en accions de millora de l’entorn i en la reflexió sobre les opcions professionals.','3.2 Contribuir a la fraternitat universal, contrastant críticament el paradigma cientificotecnològic vigent i els relats de progrés amb l’antropologia, la moral i l’escatologia cristianes, i responent amb sensibilitat i implicació a les situacions d’empobriment i vulnerabilitat.'],
  ['4.1 Participar críticament en la promoció de la diversitat cultural, expressant i aportant creativament les experiències pròpies i respectant les diferències entre persones i comunitats.','4.2 Desenvolupar el sentiment de pertinença a una tradició cultural, amb expressions socials, artístiques, ètiques i estètiques, valorant-ne la contribució en el seu moment històric, relacionant-la amb contextos actuals i promovent-ne la memòria com a llegat viu.'],
  ['5.1 Formular possibles respostes a les preguntes sobre el sentit, coneixent i valorant les aportacions de les tradicions religioses, especialment la proposta de sentit de la vida de Jesucrist, i elaborant respostes pròpies a partir d’una anàlisi crítica i de la seva adaptació a la situació personal.','5.2 Afavorir la convivència social en contextos plurals, respectant les opcions personals i generant espais de diàleg i trobada.'],
  ['6.1 Reconèixer l’Església, comunitat dels deixebles de Jesucrist, i el seu compromís amb l’amistat social com a nuclis essencials del cristianisme, valorant críticament la seva contribució cultural i històrica.','6.2 Posar en diàleg el saber religiós amb altres disciplines, tradicions culturals, paradigmes científics i tecnològics i altres cosmovisions, tenint en compte els mètodes propis de cada disciplina i respectant el pluralisme.']
];

const religioESOSabers34 = [
  'Trets essencials de l’antropologia cristiana en diàleg amb la dignitat humana.',
  'Situacions vitals i preguntes existencials relacionades amb la construcció del projecte personal.',
  'Jesucrist com a referència per reconèixer i valorar positivament la dignitat humana i la solidaritat.',
  'L’Evangeli com a resposta a la cerca de sentit.',
  'Estratègies de comunicació de les pròpies idees, creences i experiències en llenguatges diversos i en contextos interculturals.',
  'Raonabilitat de la fe, desenvolupament integral de la persona i foment del bé comú.',
  'La transformació social com a vocació personal i projecte professional.',
  'L’Església com a comunitat dels deixebles de Jesucrist.',
  'Principis i valors de l’ensenyament social de l’Església i la seva aplicació en societats democràtiques.',
  'La Bíblia com a font de coneixement per comprendre la història i la identitat d’Occident i el diàleg intercultural.',
  'La vida de l’Església com a generadora d’identitat i cultura al llarg de la història: anàlisi de les seves contribucions a la construcció social, política i cultural.',
  'Respecte per la bellesa de les diverses manifestacions culturals i religioses com a element de pertinença i tradició cultural.',
  'Valor de les pràctiques espirituals del monaquisme, la mística i la devoció popular.',
  'Valoració de la relació del missatge cristià amb la ciència i la cultura com a mitjà d’enriquiment del conjunt dels sabers.',
  'Figures històriques i eclesials compromeses amb el bé comú.',
  'Els drets humans i els objectius de desenvolupament sostenible en relació amb el pensament social cristià.',
  'Projectes eclesials que treballen l’amistat social, la solidaritat intergeneracional i la sostenibilitat del planeta.',
  'Propostes de l’ètica social de l’Església aplicades als reptes del món actual i al paradigma tecnocràtic.',
  'Actituds i habilitats de diàleg ecumènic i interreligiós amb ple respecte per les conviccions pròpies i les dels altres.',
  'El compromís de les religions en la construcció de la pau i la superació de la violència i els fonamentalismes.',
  'L’esperança cristiana i la santedat.'
];

const religioBATXCompetencies = [
  {id:'CE1',text:'Comprendre i assumir el projecte vital personal, reconèixer les pròpies idees i creences i contrastar-les amb l’antropologia cristiana i altres cosmovisions, per incorporar-se a la vida adulta i al món professional.',textAlumnat:'Comprendré el meu projecte vital i contrastaré les meves idees i creences amb l’antropologia cristiana i altres cosmovisions.'},
  {id:'CE2',text:'Reconèixer i desplegar el caràcter relacional de l’ésser humà com a fonament dels deures i les llibertats, desenvolupant actituds cíviques i democràtiques i contrastant l’Evangeli amb altres humanismes i ideologies contemporànies, per aprendre a conviure i contribuir a construir una societat inclusiva.',textAlumnat:'Analitzaré les relacions, els drets i les responsabilitats que ajuden a construir una societat inclusiva.'},
  {id:'CE3',text:'Interpretar els reptes democràtics, socioeconòmics i ecològics, analitzar-ne les causes i les conseqüències des de la moral social de l’Església i discernir les propostes sociopolítiques de les religions i els moviments socials, per assumir l’ecologia integral i la responsabilitat personal i social en la cura de la vida i del planeta.',textAlumnat:'Analitzaré reptes socials i ambientals i proposaré respostes responsables per tenir cura de la vida i del planeta.'},
  {id:'CE4',text:'Comprendre i admirar el patrimoni cultural, interpretar-ne el significat i les expressions amb els mètodes d’anàlisi propis de cada disciplina i valorar críticament les aportacions del cristianisme al desenvolupament dels pobles, per intervenir amb criteri propi en el diàleg intercultural, la creació artística i la construcció social del pensament.',textAlumnat:'Interpretaré el patrimoni cultural i les aportacions del cristianisme per participar en el diàleg intercultural amb criteri propi.'},
  {id:'CE5',text:'Valorar la dimensió espiritual com a font de sentit i d’aprenentatges vitals, mitjançant l’anàlisi de les experiències personals, el coneixement de les tradicions espirituals i el diàleg interdisciplinari amb altres visions de la vida i del món, per descobrir les oportunitats personals, socials i culturals de l’experiència espiritual com a proposta de plenitud de la vida personal i comunitària.',textAlumnat:'Exploraré com les experiències espirituals i les tradicions religioses poden aportar sentit a la vida personal i comunitària.'},
  {id:'CE6',text:'Conèixer el mètode propi de la teologia i les seves especialitats, analitzar-ne el lloc entre els sabers i les disciplines i establir un diàleg transdisciplinari amb les altres ciències, per afrontar críticament els reptes ètics i la transformació social.',textAlumnat:'Comprendré el mètode teològic i el posaré en diàleg amb altres disciplines davant els reptes ètics i socials.'}
];

const religioBATXCriteris = [
  ['1.1 Identificar i interpretar les idees i creences que configuren la identitat personal, contrastant-les amb categories fonamentals de l’antropologia cristiana (creació, imatge de Déu, llibertat, pecat i finitud, entre d’altres) i d’altres cosmovisions.','1.2 Reconèixer els elements essencials d’un projecte vital en clau vocacional i professional, des de l’autonomia, la llibertat i la responsabilitat social, amb una actitud sincera de cerca de la veritat i tenint en compte la proposta cristiana i els valors socials.'],
  ['2.1 Valorar, en el desenvolupament de la identitat personal, la pertinença a múltiples esferes socials, promovent compromisos de respecte a la diversitat i d’inclusió en societats democràtiques.','2.2 Distingir els principis fonamentals del missatge social cristià, contrastant-los amb altres humanismes i ideologies contemporànies i aplicant-los a situacions socials diverses.'],
  ['3.1 Descriure els reptes polítics i econòmics en entorns locals i globals, analitzar-ne les causes i proposar possibles solucions a la llum de la proposta moral del Regne de Déu i d’altres cosmovisions.','3.2 Dissenyar projectes personals i comunitaris que promoguin la plenitud humana i la transformació social, cultivant la responsabilitat individual, la justícia social i l’ecologia integral.'],
  ['4.1 Valorar i admirar les diverses expressions històriques del patrimoni comú de la humanitat, analitzant com el cristianisme s’ha integrat en la història, amb llums i ombres, i ha impregnat la cultura.','4.2 Participar activament en la creació cultural amb sentit crític, desenvolupant sentiment de pertinença a la tradició pròpia i construint la diversitat cultural des de criteris humanitzadors de l’Evangeli.'],
  ['5.1 Identificar la dimensió espiritual de la persona i la diversitat del fet religiós, valorant-les com una realitat present en les cultures que s’expressa de maneres diverses en societats plurals.','5.2 Valorar l’experiència cristiana manifestada en Jesucrist i en nombrosos testimonis al llarg de la història com a resposta plena a les qüestions vitals i de sentit, en diàleg interdisciplinari amb diverses propostes filosòfiques.'],
  ['6.1 Reconèixer les característiques pròpies del saber teològic —mètode, fonts i contingut—, identificar-ne les semblances i diferències amb altres sabers, especialment amb la ciència, i valorar-ne les aportacions ètiques.','6.2 Discernir els reptes de la civilització actual, establint les aportacions que la ciència i la teologia poden fer a la transformació social mitjançant una col·laboració mútua.']
];

const religioBATXSabers = [
  'Objectius vitals, desenvolupament de la vocació personal i projecte professional.',
  'L’experiència de la trobada amb Déu al llarg de la història com a font de desenvolupament ple de la persona.',
  'Habilitats i destreses per descobrir, analitzar i valorar críticament les diverses pertinences com a mitjà d’enriquiment personal.',
  'Visió integral de la persona en la seva dignitat i llibertat segons l’antropologia cristiana.',
  'Concepció de l’ésser humà en altres cosmovisions filosòfiques i religioses, en diàleg amb la teologia cristiana de les religions.',
  'Projectes personals i professionals, en la vida eclesial i social, desenvolupats en clau vocacional.',
  'La vida en societat com a condició necessària del desenvolupament vital de la persona.',
  'Sentit artístic i creativitat en el diàleg entre fe i cultura.',
  'Aportacions de l’experiència religiosa cristiana a una vida amb sentit, en diàleg amb altres paradigmes.',
  'Estratègies per al diàleg transdisciplinari i la síntesi personal com a aprenentatge al llarg de la vida.',
  'Fenomenologia de l’experiència religiosa: elements propis i diferències del cristianisme respecte d’altres tradicions filosòfiques i religioses.',
  'Síntesi de la història de la salvació en clau relacional i trinitària.',
  'L’anunci del Regne de Déu i les seves implicacions personals, sociopolítiques i escatològiques.',
  'Humanisme cristià: Jesucrist, salvació i model d’humanitat plena.',
  'Manifestacions socials i culturals com a expressió dels valors i les creences que configuren la identitat dels pobles.',
  'El cristianisme i la seva expressió artística en la música, la literatura i les arts.',
  'Habilitats per analitzar i contemplar obres d’art sobre relats bíblics, història de la salvació i vida de Jesucrist.',
  'Experiència espiritual i religiosa en figures històriques de diverses tradicions religioses i culturals.',
  'Reconeixement crític de les manifestacions de la dimensió espiritual de la persona en l’entorn social i cultural.',
  'Mètode teològic i mètode científic: continguts i enfocaments propis de cada disciplina.',
  'Relacions entre ciència i fe al llarg de la història i en l’actualitat.',
  'Diàleg entre fe i raó en la història de la ciència, la filosofia i la teologia.',
  'Valors socials, pensament crític i projecte personal i professional.',
  'Principis fonamentals de la doctrina social de l’Església (DSI).',
  'Estratègies per analitzar els principals problemes socials, polítics, econòmics i ecològics del món actual, a la llum de la doctrina social de l’Església i d’altres humanismes.',
  'Relacions de l’Església amb l’organització política i democràtica en els àmbits local, estatal i global, en la dimensió històrica i actual.',
  'Coneixement i valoració de les iniciatives mundials que impulsen projectes de futur sostenible, especialment els objectius de desenvolupament sostenible (ODS).',
  'Projectes socials i de promoció humana de l’Església, històrics i actuals, i la seva contribució a la inclusió social i al bé comú.',
  'Actituds de diàleg i col·laboració amb altres religions i cultures que afavoreixin una convivència pacífica i tolerant entre les diverses tradicions.',
  'Principals reptes de la humanitat i les seves implicacions ètiques: valor de la vida, justícia, ecologia, transhumanisme i intel·ligència artificial, entre d’altres.'
];

function religioMakeProfiles(sections) {
  let start=0;
  return sections.map(([title,description,count])=>{
    const indices=Array.from({length:count},(_,i)=>start+i);
    start+=count;
    return [title,description,indices];
  });
}
function religioMakeEntry(stage,years,sheet,competencies,criteria,sabers,sections,annex) {
  return {
    names:['Religió catòlica'],years,stage,sheet,
    source:`Resolució de 21 de juny de 2022 (BOE-A-2022-10452), annex ${annex}`,
    normativa:stage==='ESO'?'Decret 175/2022':'Decret 171/2022',
    font:religioCatolicaFont,expectedCE:6,
    ces:competencies.map((ce,i)=>({...ce,criteria:criteria[i]})),
    sab:sabers,profiles:religioMakeProfiles(sections)
  };
}

const catalegReligioESO = [
  religioMakeEntry('ESO',['1','2'],'RELIGIÓ CATÒLICA 1r–2n ESO',religioESOCompetencies,religioESOCriteris12,religioESOSabers12,[
    ['Dignitat i projecte personal','Identitat, relacions i experiència espiritual en la visió cristiana.',6],
    ['Cosmovisió, identitat cristiana i expressió cultural','Bíblia, creences, celebracions i expressions culturals cristianes.',8],
    ['Cura de les persones i del planeta','Justícia, diversitat, inclusió i responsabilitat social i ambiental.',6]
  ],'III'),
  religioMakeEntry('ESO',['3','4'],'RELIGIÓ CATÒLICA 3r–4t ESO',religioESOCompetencies,religioESOCriteris34,religioESOSabers34,[
    ['Dignitat i projecte personal','Projecte vital, sentit, dignitat humana i desenvolupament personal.',7],
    ['Cosmovisió, identitat cristiana i expressió cultural','Església, història, patrimoni, espiritualitat i diàleg entre sabers.',8],
    ['Cura de les persones i del planeta','Drets humans, sostenibilitat, pau, diàleg i compromís amb el bé comú.',6]
  ],'III')
];

const catalegReligioBATX = [
  religioMakeEntry('BATX',['1','2'],'RELIGIÓ CATÒLICA BATXILLERAT',religioBATXCompetencies,religioBATXCriteris,religioBATXSabers,[
    ['Vocació i projecte vital','Projecte personal i professional en diàleg amb l’humanisme cristià.',10],
    ['Diàleg entre fe, raó i cultura','Experiència religiosa, història de la salvació, ciència i patrimoni cultural.',12],
    ['Compromís crític en la societat','Doctrina social, reptes actuals, sostenibilitat i transformació social.',8]
  ],'IV')
];
