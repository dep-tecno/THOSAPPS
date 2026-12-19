'use strict';
// Propostes didàctiques de primer. Cada fila conté títol, pes relatiu,
// índexs de sabers del catàleg, números de CE, resum i situació opcional.
// Els índexs són locals al registre de cada matèria, no codis curriculars oficials.
const unitatsBatx1 = {
  "LLENGUA CATALANA I LITERATURA I": [
    ["Diversitat lingüística",8,[0,1,2,3,4,5,6,7],[1,10],"Varietats, usos socials i prejudicis lingüístics","Elaboreu un mapa de les llengües del centre i contrasteu dos estereotips amb testimonis."],
    ["Context i registre",7,[8,9],[2,3],"Intenció, destinatari i convencions de cada gènere","Transformeu un avís de direcció en un missatge radiofònic per a les famílies."],
    ["Debat i argumentació",9,[10,11,12,13,14,15],[2,3,10],"Escolta activa, torns de paraula i arguments","Modereu un debat sobre l’ús de mòbils i sintetitzeu les posicions en una acta."],
    ["Escriptura i fonts",11,[10,11,12,13,14,15,16,17,18,19,20,21],[4,5,6],"Contrast de fonts, estructura i cohesió del text","Redacteu un reportatge sobre el barri i justifiqueu la fiabilitat de les fonts."],
    ["Gramàtica en context",10,[16,17,18,19,20,21,38,39,40,41,42,43],[5,9],"Sintaxi, connectors, puntuació i revisió","Prepareu una guia de correcció a partir de textos anònims de la revista escolar."],
    ["Itinerari lector",8,[22,23,24,25,26,27,28],[7,3],"Tria de lectures i recomanacions argumentades","Enregistreu una recomanació per al club de lectura amb dos fragments comentats."],
    ["Obres i context històric",12,[29,30,31,32,33,34,35,36,37],[8,4],"Veus literàries, gèneres i context de les obres","Situeu dues obres en el seu temps i expliqueu com representen un mateix conflicte."],
    ["Diàlegs entre textos",9,[22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37],[8,7],"Motius literaris i interpretació comparada","Prepareu una antologia comentada que relacioni una lectura de classe i una de pròpia."]
  ],
  "LLENGUA CASTELLANA I LITERATURA I": [
    ["Diversitat lingüística",8,[0,1,2,3,4,5,6,7],[1,10],"Varietats, usos socials i prejudicis lingüístics","Compareu dos pòdcasts en varietats diferents del castellà i expliqueu quins prejudicis poden despertar."],
    ["Context i registre",7,[8,9],[2,3],"Intenció, destinatari i convencions de cada gènere","Adapteu en castellà una notícia cultural per a la ràdio escolar i per al web del centre."],
    ["Debat i argumentació",9,[10,11,12,13,14,15],[2,3,10],"Escolta activa, torns de paraula i arguments","Organitzeu una taula rodona sobre la lectura obligatòria i recolliu els arguments de cada posició."],
    ["Escriptura i fonts",11,[10,11,12,13,14,15,16,17,18,19,20,21],[4,5,6],"Contrast de fonts, estructura i cohesió del text","Investigueu com circula un rumor a les xarxes i redacteu en castellà una verificació amb fonts contrastades."],
    ["Gramàtica en context",10,[16,17,18,19,20,21,38,39,40,41,42,43],[5,9],"Sintaxi, connectors, puntuació i revisió","Editeu un relat breu en castellà i justifiqueu tres canvis de puntuació, sintaxi o cohesió."],
    ["Itinerari lector",8,[22,23,24,25,26,27,28],[7,3],"Tria de lectures i recomanacions argumentades","Proposeu una lectura en castellà per a la biblioteca i defenseu-la amb dos fragments comentats."],
    ["Obres i context històric",12,[29,30,31,32,33,34,35,36,37],[8,4],"Veus literàries, gèneres i context de les obres","Prepareu una lectura dramatitzada d’un clàssic en castellà i expliqueu què ens diu sobre la seva època."],
    ["Diàlegs entre textos",9,[22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37],[8,7],"Motius literaris i interpretació comparada","Compareu un poema en castellà amb una cançó actual i expliqueu les semblances i les diferències de to."]
  ],
  "LLENGUA ESTRANGERA I": [
    ["Llengua i cultures",7,[0,1,2,3,4],[1,10],"Diversitat cultural i comunicació respectuosa","Creeu una guia d’acollida en la llengua estrangera per a un intercanvi."],
    ["Converses i registres",8,[5,6],[2,3],"Comprensió oral, fórmules de cortesia i registre","Simuleu una reserva i resoleu un malentès amb la persona que us atén."],
    ["Interacció i mediació",10,[7,8,9,10,11,12,13],[3,8],"Negociació, reformulació i síntesi oral","Acordeu una ruta amb un grup visitant i expliqueu les decisions als qui no hi eren."],
    ["Informació i opinió",11,[7,8,9,10,11,12,13,14,15,16,17,18],[4,5,6],"Lectura crítica, fonts i redacció argumentada","Contrasteu dues notícies i escriviu una carta al director en la llengua estudiada."],
    ["Precisió lingüística",9,[14,15,16,17,18,25,26,27,28,29,30,31,32],[5,9],"Lèxic, estructures, pronunciació i autocorrecció","Reviseu el guió d’un pòdcast i graveu dues versions per valorar les millores."],
    ["Literatura i identitat",10,[19,20,21,22,23,24],[7,8],"Lectura, interpretació i recomanació d’obres","Presenteu un personatge a un club lector internacional i defenseu la vostra interpretació."],
    ["Estratègies plurilingües",7,[7,8,9,10,11,12,13,25,26,27,28,29,30,31,32],[9,10],"Comparació de llengües i recursos d’aprenentatge","Construïu un glossari de falsos amics amb exemples de conversa real."]
  ],
  "EDUCACIÓ FÍSICA": [
    ["Pla personal d’activitat",9,[0,6],[1,4],"Objectius, càrrega i seguiment de l’entrenament","Dissenyeu un pla de quatre setmanes i ajusteu-lo segons les sensacions d’esforç."],
    ["Salut i recuperació",7,[1,2,3,20],[1,4],"Descans, alimentació i regulació emocional","Analitzeu la rutina d’un esportista fictici i proposeu canvis realistes."],
    ["Seguretat i primers auxilis",5,[4,5],[1,3],"Prevenció de riscos i resposta a accidents","Prepareu un simulacre de resposta a una incidència al gimnàs."],
    ["Tàctica i joc inclusiu",11,[7,8,9,21,22,23],[2,4],"Decisions motrius, cooperació i adaptació de normes","Adapteu un esport d’equip perquè tothom intervingui en el joc i avalueu el resultat."],
    ["Cos i expressió",8,[10,11,16,17],[2,3],"Ritme, moviment i creació col·lectiva","Creeu i representeu una composició corporal sobre la pressió social."],
    ["Organització esportiva",10,[12,13,14,15,18,19],[3,4],"Dinamització, recursos i professions de l’esport","Organitzeu una jornada activa per a primer d’ESO amb rols i recursos repartits."]
  ],
  "FILOSOFIA": [
    ["La pregunta filosòfica",6,[0,1,2],[1,2],"Problemes, mètodes i sentit de la filosofia","Convertiu una inquietud del grup en una pregunta filosòfica i defenseu dues respostes."],
    ["Coneixement i veritat",9,[3,4],[1,3],"Proves, raonaments i fal·làcies","Analitzeu una afirmació viral i expliqueu quines proves permetrien acceptar-la."],
    ["Natura i cultura",8,[11,12,13,14],[2,4],"Concepcions de la persona i identitat humana","Compareu dues concepcions de la naturalesa humana a partir d’un cas de convivència."],
    ["Ment i consciència",7,[15,16],[4,5],"Identitat, consciència i experiència personal","Organitzeu un diàleg sobre si conservar els records equival a conservar la identitat."],
    ["Ètica i llibertat",9,[5,6],[1,5],"Dilemes, responsabilitat i criteris morals","Redacteu un dictamen sobre un dilema de privacitat des de dues perspectives ètiques."],
    ["Justícia i convivència",10,[7,8,9,10],[3,5],"Drets, poder i deliberació democràtica","Negocieu unes normes de convivència i justifiqueu què les fa justes."],
    ["Art i experiència estètica",6,[0,1,2,3,4,17],[6,2],"Bellesa, interpretació i valor de l’art","Decidiu quina obra exposar al centre i defenseu els criteris estètics de la tria."]
  ],
  "BIOLOGIA, GEOLOGIA I CIÈNCIES AMBIENTALS": [
    ["Recerca científica",8,[0,1,2,3,4,5],[1,2,3],"Hipòtesis, fonts, experiments i dades","Investigueu una pregunta sobre el pati amb una mostra i comuniqueu els límits de l’estudi."],
    ["Roques i minerals",7,[3,6],[6,3],"Formació i transformació dels materials geològics","Identifiqueu mostres locals i reconstruïu com es van formar."],
    ["Estructura terrestre",9,[10,11],[6,1],"Atmosfera, capes de la Terra i interaccions","Construïu un model de la Terra i expliqueu quines dades sostenen cada capa."],
    ["Relleu, sòls i riscos",11,[12,13,14,15],[4,6],"Dinàmica interna i externa, erosió i riscos naturals","Cartografieu riscos d’un vessant i decidiu on seria prudent traçar un camí."],
    ["Història de la Terra i de la vida",10,[16,17,18,19],[6,2],"Temps geològic, estrats, fòssils i evolució","Ordeneu una sèrie d’estrats i reconstruïu els canvis ambientals a partir de fòssils."],
    ["Ecosistemes",8,[4,7,8],[3,5],"Fluxos d’energia i dependència dels recursos","Modeleu una xarxa tròfica i preveieu què passaria si desaparegués una espècie."],
    ["Clima i sostenibilitat",8,[1,2,7,9],[5,1],"Canvi climàtic i impacte de les activitats humanes","Compareu sèries de temperatura i proposeu mesures per reduir l’impacte de la calor al centre."]
  ],
  "FÍSICA I QUÍMICA": [
    ["Àtom i taula periòdica",8,[0,1],[1,2],"Estructura electrònica i propietats periòdiques","Predigueu les propietats d’un element desconegut a partir de la seva posició."],
    ["Enllaç i formulació",9,[2,3],[1,3],"Estabilitat, enllaços i nomenclatura","Relacioneu les propietats de materials quotidians amb el tipus d’enllaç."],
    ["Quantitat de matèria",9,[4,5,6],[2,3],"Mol, concentració i lleis químiques","Calculeu quina massa de sal cal per preparar dissolucions de concentració coneguda."],
    ["Reaccions i estequiometria",10,[5,7],[1,5],"Ajust d’equacions i proporcions de reactius i productes","Determineu quin reactiu limita una reacció a partir de les dades d’un assaig."],
    ["Química del carboni",7,[17,18],[3,6],"Grups funcionals, noms i propietats","Classifiqueu compostos d’etiquetes de productes domèstics segons el grup funcional."],
    ["Cinemàtica",12,[8,9,10],[1,4],"Posició, velocitat, acceleració i gràfiques","Analitzeu en vídeo el moviment d’una bicicleta i representeu-ne la velocitat."],
    ["Forces i equilibri",12,[11,12,13],[1,2],"Vectors, equilibri i lleis de Newton","Calculeu les tensions dels cables que sostenen un rètol i contrasteu-les amb una simulació."],
    ["Energia i calor",11,[14,15,16],[1,6],"Treball, potència, energia mecànica i termodinàmica","Estimeu l’energia necessària per pujar una càrrega i expliqueu les pèrdues."]
  ],
  "MATEMÀTIQUES I": [
    ["Nombres i equacions",9,[0,5,34,35,36,37,38],[1,8],"Nombres complexos, inequacions i sistemes","Resoleu un conjunt d’equacions i expliqueu quan cal ampliar els nombres reals."],
    ["Patrons i algorismes",8,[1,2,9,10],[3,4],"Successions, conjectures i automatització","Programeu el recompte de peces d’un mosaic que creix per etapes."],
    ["Models i funcions",12,[3,4,6,7,8,11],[1,5],"Matrius, expressions i gràfiques de funcions","Compareu models de creixement i escolliu el que explica millor una sèrie de dades."],
    ["Geometria analítica",10,[12,13,14,15],[5,7],"Coordenades, vectors i rectes al pla","Calculeu el punt de trobada de dues rutes sobre un plànol."],
    ["Mesura i modelització geomètrica",11,[16,17,18,19,22,23,25],[2,6],"Angles, distàncies i representació del moviment","Estimeu l’altura d’un edifici amb dues mesures angulars i comproveu l’error."],
    ["Límits i derivades",12,[20,21],[1,3],"Tendències i ritmes de canvi","Estimeu la velocitat instantània d’un corredor a partir de dades de posició."],
    ["Comptatge i probabilitat",8,[24,30,31,39,40,41,42],[2,9],"Casos possibles i presa de decisions","Compareu dues regles de sorteig i decidiu en equip quina és més equitativa."],
    ["Estadística i inferència",10,[26,27,28,29,32,33,43,44,45,46,47],[7,9],"Distribucions, mostres i conclusions","Dissenyeu una enquesta inclusiva de mobilitat i expliqueu a qui representen els resultats."]
  ],
  "MATEMÀTIQUES APLICADES A LES CIÈNCIES SOCIALS I": [
    ["Matemàtica financera",9,[0,1,2],[1,6],"Interessos, estalvi i patrons de creixement","Compareu dues opcions d’estalvi fictícies amb un full de càlcul."],
    ["Àlgebra i decisions",11,[3,4,5,31,32,33,34,35],[1,8],"Sistemes, desigualtats i models","Calculeu combinacions de preus i places per cobrir el cost d’una sortida."],
    ["Funcions i simulació",11,[6,7,8,25,26],[4,5],"Representació de relacions entre variables","Simuleu com canvien els ingressos d’un festival quan varia el preu."],
    ["Canvi i derivada",10,[27,28],[3,6],"Límits i taxes de variació","Compareu els ritmes de creixement de dues poblacions."],
    ["Estadística descriptiva",12,[9,10,11,12,13,14,15,16,36,37,38,39],[2,7],"Taules, gràfics i relacions entre dades","Auditeu els gràfics d’una notícia i publiqueu una versió que eviti confusions."],
    ["Atzar i comptatge",8,[17,18,29,30],[1,2],"Probabilitat i recompte de casos","Dissenyeu un joc de fira i justifiqueu la probabilitat de premi."],
    ["Distribucions i mostreig",11,[19,20,21,22,23,24,40,41,42,43,44],[7,9],"Models de probabilitat i inferència","Estimeu l’ús del transport públic amb una mostra i expliqueu-ne els biaixos."]
  ],
  "MATEMÀTIQUES GENERALS": [
    ["Nombres i finances",9,[0,1,2,3],[1,6],"Operacions, percentatges i decisions quotidianes","Compareu el cost anual de tres tarifes amb descomptes diferents."],
    ["Models algebraics",9,[4,5,24,25,26,27,28],[1,8],"Equacions i restriccions","Planifiqueu un pressupost de viatge que compleixi diversos límits."],
    ["Funcions i eines digitals",10,[6,7,8],[4,5],"Gràfics i simulació de relacions","Construïu un simulador del consum d’aigua del centre."],
    ["Espai i canvi",9,[17,18,19,20,21],[3,6],"Models geomètrics i variació de magnituds","Investigueu com canvia la capacitat d’un envàs quan en modifiqueu les dimensions."],
    ["Dades i representació",10,[9,10,11,12,13,33,34,35,36,37],[7,9],"Gràfics, comparacions i lectura crítica","Prepareu una infografia accessible sobre els desplaçaments al centre."],
    ["Probabilitat",8,[14,22,23],[1,2],"Comptatge i mesura de la incertesa","Calculeu les opcions de guanyar en dos jocs i valideu-les per simulació."],
    ["Mostres i prediccions",9,[15,16,29,30,31,32],[2,7],"Distribucions i interpretació de resultats","Avalueu si un sondeig escolar permet anticipar els resultats d’una votació."]
  ],
  "DIBUIX TÈCNIC I": [
    ["Traçats i llocs geomètrics",7,[0,1],[1,2],"Construccions bàsiques amb regla i compàs","Localitzeu una font equidistant de tres accessos al pati."],
    ["Polígons",8,[2,3],[1,2],"Triangles, polígons regulars i composicions","Reconstruïu el patró d’un paviment a partir d’una fotografia."],
    ["Tangències i enllaços",9,[1,4],[2,4],"Unions suaus entre rectes i arcs","Traceu el perfil d’una clau amb enllaços tangents i verifiqueu els punts de contacte."],
    ["Sistema dièdric",13,[5,6,7],[3,2],"Projeccions i posicions relatives a l’espai","Obteniu les projeccions d’una peça que un altre grup haurà de reconstruir."],
    ["Axonometria",10,[8,9],[3,4],"Eixos i representació de volums","Dibuixeu una vista de muntatge a partir de les vistes d’una peça."],
    ["Plans acotats",6,[10,12],[3,2],"Cotes, escales i relleu","Representeu un terreny i determineu el pendent d’un camí."],
    ["Perspectiva cònica",8,[5,11],[3,1],"Punt de vista, horitzó i punts de fuga","Reconstruïu la perspectiva del passadís de l’institut."],
    ["Normalització",10,[12,13,14,15,16],[4,3],"Croquis, escales, vistes i acotació","Documenteu un suport perquè el taller pugui fabricar-lo sense consultar-vos."],
    ["Dibuix assistit per ordinador",9,[13,16,17],[4,2],"Capes, precisió i edició de plànols","Digitalitzeu el croquis del suport i lliureu un plànol a escala."]
  ],
  "GREC I": [
    ["Arrels gregues i alfabet",8,[9,10,11,12,13,14,15,16],[2,1],"Etimologia i pervivència del lèxic clàssic","Prepareu un petit diccionari de termes científics amb les arrels escrites en alfabet grec i la transliteració."],
    ["Formes i funcions",12,[0,1,2,3,4],[1,2],"Flexió nominal, verbal i estructura de l’oració","Anoteu les formes d’una faula grega i expliqueu com els casos permeten identificar qui fa cada acció."],
    ["Traducció de textos grecs",14,[0,1,2,3,4,5,6,7,8],[1,3],"Anàlisi sintàctica, vocabulari i revisió","Compareu dues traduccions d’un passatge grec i justifiqueu la vostra versió amb el text original."],
    ["La polis grega",10,[21,22,23,24,25,26],[4,5],"Institucions, vida quotidiana i organització social","Recreeu una assemblea atenesa i expliqueu quines persones podien intervenir-hi i quines en quedaven excloses."],
    ["Mites i literatura grega",10,[17,18,19,20],[3,4],"Lectura literària, context i recepció","Adapteu un mite grec a un guió actual i comenteu els canvis en els personatges i el conflicte."],
    ["Empremtes gregues",11,[27,28,29,30,31],[5,2],"Empremtes culturals i lingüístiques de l’antiguitat","Prepareu una audioguia per a una visita al sector grec d’Empúries a partir de les restes conservades."]
  ],
  "LLATÍ I": [
    ["Del llatí a les llengües romàniques",8,[10,11,12,13,14,15,16],[2,1],"Etimologia i pervivència del lèxic clàssic","Traceu el camí de cinc paraules llatines fins al català i altres llengües romàniques en un mapa comentat."],
    ["Formes i funcions",12,[0,1,2,3,4],[1,2],"Flexió nominal, verbal i estructura de l’oració","Identifiqueu els casos i les formes verbals d’un text llatí breu i expliqueu com es relacionen els personatges."],
    ["Traducció de textos llatins",14,[0,1,2,3,4,5,6,7,8,9],[1,3],"Anàlisi sintàctica, vocabulari i revisió","Traduïu un passatge llatí per a una exposició escolar i justifiqueu dues decisions amb el diccionari."],
    ["La ciutat romana",10,[21,22,23,24,25,26],[4,5],"Institucions, vida quotidiana i organització social","Dissenyeu una ruta per Tàrraco que expliqui la funció dels edificis i qui en feia ús."],
    ["Gèneres de la literatura llatina",10,[17,18,19,20],[3,4],"Lectura literària, context i recepció","Convertiu un episodi de la literatura llatina en una escena teatral i expliqueu què heu conservat de l’original."],
    ["Patrimoni romà",11,[27,28,29,30,31,32,33,34,35,36,37,38],[5,2],"Empremtes culturals i lingüístiques de l’antiguitat","Documenteu una inscripció llatina del vostre entorn o d’un museu i redacteu-ne la cartel·la."]
  ],
  "ECONOMIA": [
    ["Escassetat i elecció",7,[0,1,2,3],[1,2],"Cost d’oportunitat i sistemes econòmics","Distribuïu un pressupost municipal limitat i expliqueu a què renuncieu."],
    ["Finances personals",8,[4,5,6],[4,1],"Pressupost, estalvi i gestió del risc","Compareu les despeses i els imprevistos de dues llars fictícies."],
    ["Mercats i preus",10,[7,8],[2,1],"Oferta, demanda i fallades del mercat","Simuleu una mala collita i expliqueu l’efecte sobre preus i consum."],
    ["Renda i ocupació",10,[9,10,11],[3,6],"Agents, indicadors i mercat de treball","Compareu ocupació i renda de dos territoris i exposeu els límits dels indicadors."],
    ["Economia internacional",9,[12,13,14,15],[3,4],"Comerç, integració i sistema financer","Resseguiu la cadena internacional d’un telèfon i identifiqueu els fluxos econòmics."],
    ["Polítiques econòmiques",10,[16,17,18,19],[4,5],"Inflació, fiscalitat i política monetària","Debateu dues mesures per afrontar una pujada del cost de la vida."],
    ["Economia i sostenibilitat",9,[20,21,22,23,24],[5,6],"Creixement, desigualtat i reptes globals","Proposeu indicadors per mesurar el benestar del municipi més enllà de la renda."]
  ],
  "ECONOMIA, EMPRENEDORIA I ACTIVITAT EMPRESARIAL": [
    ["Recursos i necessitats",8,[0,1,2,3,4,5],[1,2],"Escassetat i alternatives de producció","Decidiu quins serveis prioritzar en una cooperativa escolar amb recursos limitats."],
    ["Decisions econòmiques",8,[0,10,11,12,13,14,15],[2,1],"Incentius, riscos i comportament","Dissenyeu una prova per observar com canvia una decisió quan varia la informació disponible."],
    ["Mercats i incentius",7,[3,16],[2,3],"Preus i decisions de consum","Compareu dues polítiques de preus per reduir el malbaratament al menjador."],
    ["Economia i societat",7,[17,18,19,20],[1,3],"Relacions amb altres disciplines i sostenibilitat","Investigueu els efectes socials i ambientals de la moda ràpida."],
    ["Organització empresarial",10,[6,7,8,9],[5,6],"Models de negoci i transformació digital","Compareu una botiga local i una plataforma digital des del punt de vista del client."],
    ["Projecte emprenedor",12,[21,22,23,24,25,26,27],[4,5,6],"Creativitat, iniciativa i validació d’idees","Presenteu un prototip de servei a usuaris reals i reviseu la proposta amb les seves opinions."]
  ],
  "HISTÒRIA DEL MÓN CONTEMPORANI": [
    ["Fonts i mètode històric",6,[0,1,2,3,4],[1,2],"Cronologia, evidències i interpretacions","Verifiqueu una fotografia d’arxiu amb dues fonts independents."],
    ["Revolucions liberals i nacions",9,[5,6,7,9],[2,7],"Crisi de l’Antic Règim i nous estats","Compareu constitucions per identificar qui obtenia drets polítics."],
    ["Industrialització i canvi social",11,[8,14,15,16,17,18],[4,6],"Fàbriques, migracions, urbanització i moviment obrer","Reconstruïu la transformació d’un barri industrial amb mapes i testimonis."],
    ["Imperialisme i colonialisme",8,[10,16,38,39],[3,5],"Dominació, resistències i diversitat cultural","Contraposeu un mapa colonial amb el relat de les poblacions afectades."],
    ["Guerra i revolució",10,[11,12,20],[2,3],"Aliances, Primera Guerra Mundial i revolucions del segle XX","Prepareu una cronologia comentada que connecti el front i la rereguarda."],
    ["Dictadures i guerra mundial",12,[11,21,22,23,32],[7,1],"Feixismes, Segona Guerra Mundial i memòria democràtica","Documenteu l’experiència de l’exili en una exposició de fonts contrastades."],
    ["Drets i igualtat",7,[19,21,36,37],[8,4],"Sufragisme, feminismes i lluites civils","Compareu campanyes pels drets civils i expliqueu les estratègies emprades."],
    ["Blocs i cooperació internacional",10,[12,13,23,24,31,35],[3,7],"Guerra Freda, construcció europea i institucions de pau","Simuleu una negociació internacional amb els interessos de cada bloc."],
    ["Reptes contemporanis",9,[25,26,27,28,29,30,33,34],[5,6],"Democràcia, models econòmics i emergència ambiental","Elaboreu un dossier sobre les arrels històriques d’un conflicte ambiental."]
  ],
  "LITERATURA UNIVERSAL": [
    ["Biblioteca personal",9,[0,1,2,3,4,5,6],[2,5],"Criteris de tria i conversa literària","Organitzeu un club lector amb recomanacions justificades per a públics diferents."],
    ["Veus del jo",8,[7,11,12],[1,2],"Identitat, veu poètica i punt de vista","Prepareu un recital que mostri dues maneres d’expressar la solitud."],
    ["Diàleg i conflicte",9,[8,13,14],[3,4],"Relacions entre obres, èpoques i personatges","Feu dialogar dos personatges de tradicions literàries diferents."],
    ["Móns imaginaris",10,[9,15,16],[4,5],"Ficció, societat i cànon literari","Compareu dues societats imaginàries i escriviu una crítica dels seus valors."],
    ["Humanitat i natura",9,[10,17,18],[1,3],"Lectura expressiva i creació literària","Reescriviu una escena des d’una veu no humana i expliqueu-ne l’efecte."]
  ],
  "DIBUIX ARTÍSTIC I": [
    ["El dibuix al llarg del temps",6,[0,1,2],[1,2],"Funcions i referents del dibuix","Organitzeu una mostra de dibuixos amb funcions diferents i argumenteu-ne la tria."],
    ["Gest, línia i textura",10,[3,4,5,6,7],[3,4],"Traç, eines i suports","Representeu un mateix objecte amb tres tècniques i compareu-ne l’expressivitat."],
    ["Percepció i composició",11,[8,9,10,11,12],[5,6],"Proporció, espai i equilibri visual","Reorganitzeu una natura morta per canviar el centre d’atenció."],
    ["Llum i color",12,[13,14,15,16],[4,7],"Valors tonals, clarobscur i contrasts","Dibuixeu un rostre sota dues il·luminacions i expliqueu els canvis de volum."],
    ["Taller digital",8,[17,18,19],[7,8],"Eines digitals i tractament de la imatge","Convertiu un apunt de camp en una il·lustració digital."],
    ["Projecte gràfic",10,[3,4,5,6,7,17,18,19],[8,9],"Esbossos i producció d’una sèrie personal","Creeu una sèrie il·lustrada del barri combinant traç manual i digital."]
  ],
  "CULTURA AUDIOVISUAL": [
    ["Història de la mirada",7,[11,12,13,14,15],[1,2],"Fotografia, cinema i context social","Recreeu un enquadrament històric i expliqueu com canvia el seu significat avui."],
    ["Llenguatge visual",9,[0,1,2,3],[3,4],"Composició, llum i lectura d’imatges","Fotografieu una escena amb dues intencions oposades sense alterar-ne els elements."],
    ["Guió i preproducció",8,[4,5,6,7],[5,6],"Narració, planificació i equips","Prepareu el guió tècnic d’un curt sobre una decisió difícil."],
    ["Imatge i so",10,[16,17,18,19,20],[7,8],"Captació, muntatge i recursos expressius","Munteu dues versions d’una escena canviant només el so i compareu les reaccions."],
    ["Producció i estrena",12,[4,5,6,7,8,9,10,16,17,18,19,20],[9,10],"Realització, edició i difusió responsable","Produïu un curt per a la mostra del centre i defenseu les decisions de muntatge."]
  ],
  "DIBUIX TÈCNIC APLICAT A LES ARTS PLÀSTIQUES I EL DISSENY I": [
    ["Geometria en l’art",10,[0,1,2,3,4,5],[1,2],"Construccions geomètriques, patrons i proporció","Reconstruïu la geometria d’un vitrall i proposeu una variació modular."],
    ["Representació de l’espai",12,[6,7,8,9],[2,3],"Vistes i perspectives d’objectes","Representeu una cadira en dos sistemes i compareu quina informació ofereixen."],
    ["Plànols per al disseny",9,[10,11,12,13],[2,3],"Normalització i documentació gràfica","Dibuixeu les peces d’un expositor perquè el pugui construir un altre equip."],
    ["Projecte de disseny",10,[0,1,2,3,4,5,10,11,12,13],[1,3],"Del motiu geomètric al projecte digital","Dissenyeu una làmpada modular i lliureu els plànols i la presentació visual."]
  ],
  "PROJECTES ARTÍSTICS": [
    ["Patrimoni i públics",7,[0,1,2],[1,2,3],"Referents, funció social i lectura de l’entorn","Investigueu una obra pública i recolliu com la percep el veïnat."],
    ["Ideació compartida",8,[3,4],[4,5],"Experimentació i expressió d’idees","Convertiu una preocupació del grup en tres esbossos d’intervenció."],
    ["Planificació artística",10,[5,6,7,8],[6,7],"Espais, materials, calendari i pressupost","Justifiqueu la viabilitat d’una intervenció al vestíbul."],
    ["Producció i mediació",12,[3,4,5,6,7,8],[5,8,9],"Creació col·lectiva i presentació pública","Realitzeu la intervenció i adapteu-ne la presentació al públic visitant."]
  ],
  "VOLUM": [
    ["Lectura de l’escultura",7,[0,1,2],[1,2,3],"Forma, volum i context cultural","Compareu dues escultures públiques des de diversos punts de vista."],
    ["Materials i tècniques",11,[3,4,5,6,7,8],[4,5],"Modelatge, construcció i eines","Resoleu un mateix volum amb dos materials i compareu estabilitat i textura."],
    ["Espai i estructura",9,[9,10,11,12],[6,7],"Masses, buits i equilibri","Construïu una estructura autoportant on el buit tingui protagonisme."],
    ["Projecte tridimensional",12,[13,14,15,16],[8,9],"Maquetes, proves i disseny final","Proposeu una escultura per al pati i presenteu una maqueta a escala."]
  ],
  "ANÀLISI MUSICAL I": [
    ["Forma i motiu",9,[0,1,2,3],[1,2],"Frases, repeticions i contrastos","Traceu un mapa d’escolta que permeti seguir una peça sense partitura."],
    ["Escolta comparada",8,[4,5,6,7],[1,3],"Interpretació i crítica argumentada","Compareu dues versions d’una obra i redacteu una crítica per a la ràdio escolar."],
    ["Transformació musical",10,[0,1,2,3,4,5,6,7],[2,4],"Variacions i procediments compositius","Transformeu un motiu mantenint-ne algun tret recognoscible."],
    ["Producció sonora",8,[0,1,2,3,4,5,6,7],[3,5],"Anàlisi i comunicació musical","Enregistreu una guia d’audició amb fragments que il·lustrin la forma de l’obra."]
  ],
  "ARTS ESCÈNIQUES I": [
    ["Patrimoni escènic",8,[9,10,11,12,13],[1,2],"Tradició, context i formes de representació","Compareu dues posades en escena d’un clàssic i expliqueu-ne les diferències."],
    ["Veu i comunicació",10,[0,1,2,3,4],[2,3],"Dicció, intenció i construcció del personatge","Interpreteu el mateix diàleg canviant la relació entre els personatges."],
    ["Cos i moviment",9,[5,6,7,8],[3,4],"Gest, ritme i espai escènic","Expliqueu un conflicte sense paraules en una escena breu."],
    ["Dramatúrgia i muntatge",11,[14,15,16,17,18,19,20],[4,5],"Creació, equips i assaig","Dissenyeu una peça curta per a un espai no teatral de l’institut."],
    ["Representació pública",12,[0,1,2,3,4,14,15,16,17,18,19,20],[5,6],"Coordinació escènica i relació amb el públic","Estreneu la peça i reviseu-la després d’un col·loqui amb els espectadors."]
  ],
  "COR I TÈCNICA VOCAL I": [
    ["La veu com a instrument",8,[0,1,2,3,4],[1,3],"Respiració, emissió i cura de la veu","Prepareu una rutina d’escalfament per a l’assaig coral."],
    ["Afinació i escolta",10,[0,1,2,3,4,5,6,7,8,9,10,11],[2,3],"Entonació, empastament i equilibri","Enregistreu un cànon i identifiqueu on es perd l’afinació del grup."],
    ["Repertori coral",11,[5,6,7,8,9,10,11],[2,4],"Fraseig i interpretació a diverses veus","Compareu dos estils i adapteu la interpretació a cada peça."],
    ["Concert coral",10,[0,1,2,3,4,5,6,7,8,9,10,11],[4,5],"Assaig, expressió i actuació en públic","Prepareu un concert per al centre amb un programa comentat."]
  ],
  "LLENGUATGE I PRÀCTICA MUSICAL": [
    ["Escolta i notació",8,[0,1,2,3,5],[1,2],"Timbre, grafies i lectura de partitures","Transcriviu un paisatge sonor amb signes que un altre grup pugui interpretar."],
    ["Ritme, melodia i harmonia",10,[6,7,8,13],[2,4],"Intervals, pulsació i acords","Construïu un acompanyament per a una melodia i proveu-lo amb instruments."],
    ["Músiques i contextos",8,[4,9,10,11,12],[1,3],"Estils, danses i crítica musical","Prepareu una tertúlia radiofònica sobre dues danses de contextos diferents."],
    ["Interpretació i improvisació",9,[14,15,16,17],[4,5],"Recursos vocals, instrumentals i improvisació","Improviseu respostes musicals sobre una base rítmica compartida."],
    ["Creació i tecnologia",11,[18,19,20,21],[4,5],"Composició digital i posada en escena","Produïu una peça original i coordineu-ne la interpretació en directe."]
  ],
  "BIOMEDICINA": [
    ["La sang",7,[0,1],[1,2],"Components sanguinis i alteracions hematològiques","Interpreteu amb una llegenda un hemograma fictici i expliqueu què indica cada paràmetre."],
    ["Sistema nerviós i moviment",7,[2,3],[1,2],"Estímuls, resposta i alteracions neuromusculars","Construïu una infografia del recorregut d’un senyal des de l’estímul fins al múscul."],
    ["Immunitat",7,[4,8],[2,3],"Defenses de l’organisme i memòria immunitària","Prepareu una explicació visual de la resposta immunitària per a alumnat d’ESO."],
    ["Desenvolupament i diversitat",6,[5,7],[1,2],"Genètica i variacions del desenvolupament","Reviseu una notícia sobre diversitat biològica i corregiu-ne les simplificacions."],
    ["Càncer i recerca",7,[6,9],[2,3],"Alteracions cel·lulars, detecció i tractaments","Compareu un titular sobre recerca oncològica amb les conclusions de l’estudi original."],
    ["Teràpies i bioètica",8,[7,8,9,10],[1,3],"Avenços mèdics, riscos i equitat","Simuleu un comitè de bioètica que debat l’accés a una nova teràpia."]
  ],
  "CREACIÓ FOTOGRÀFICA I CINEMA": [
    ["Referents i territori",6,[0,1,2],[1,2],"Patrimoni i mirada fotogràfica","Creeu un mapa de localitzacions cinematogràfiques del barri amb fotografies pròpies."],
    ["Narració visual",7,[2,6,7],[1,2],"Enquadrament, punt de vista i seqüència","Expliqueu un canvi al barri amb cinc imatges sense peu de foto."],
    ["Del guió al rodatge",10,[3,4,5],[2,3],"Ideació, planificació i producció","Rodeu un retrat breu d’un espai cultural proper amb un pla de treball compartit."],
    ["Edició i difusió",7,[6,7,8],[2,3],"Formats, muntatge i públics","Adapteu el projecte a una projecció i a una galeria fotogràfica i compareu-ne la recepció."]
  ],
  "FORMACIÓ I ORIENTACIÓ PERSONAL I PROFESSIONAL": [
    ["Autoconeixement",7,[0,1,2],[1,2],"Interessos, fortaleses i gestió emocional","Construïu un portafolis amb evidències de tres capacitats que voleu desenvolupar."],
    ["Identitat i entorn",6,[3,4,5],[2,3],"Igualtat, relacions i influència social","Detecteu estereotips en anuncis de feina i proposeu una redacció inclusiva."],
    ["Estudis i professions",8,[6,9,10,11],[3,4],"Itineraris formatius i competències professionals","Compareu dos camins per arribar a una professió i entrevisteu una persona del sector."],
    ["Projecte personal",9,[7,8],[1,4],"Cerca d’informació i presa de decisions","Prepareu un itinerari amb terminis i una alternativa si canvien les vostres prioritats."]
  ],
  "FUNCIONAMENT DE L'EMPRESA": [
    ["L’empresa i el seu entorn",6,[0,1,2],[1,3],"Recursos, responsabilitat i impacte social","Compareu com dues empreses locals creen valor per al municipi."],
    ["Organització i persones",6,[0,6],[1,3],"Departaments, funcions i equips","Dissenyeu un organigrama per a una petita empresa de reparacions."],
    ["Producció i planificació",9,[3,4,5],[2,3],"Processos, eficiència i innovació","Planifiqueu una comanda amb recursos limitats i identifiqueu el coll d’ampolla."],
    ["Mercat i comercialització",8,[7,8],[2,3],"Necessitats dels clients i coordinació entre àrees","Prepareu el llançament d’un producte i coordineu les previsions de vendes i producció."]
  ],
  "LLENGUATGES ARTÍSTICS CONTEMPORANIS": [
    ["Art i societat",6,[0,1,2],[1,2],"Debats socials en la creació contemporània","Trieu una obra que qüestioni un problema del barri i organitzeu una conversa pública."],
    ["Referents contemporanis",7,[3,4,5],[1,2],"Artistes, contextos i diversitat de llenguatges","Creeu una galeria comentada d’obres que tractin la identitat amb mitjans diferents."],
    ["Laboratori de creació",10,[6,7,8],[2,3],"Experimentació amb materials i eines digitals","Transformeu un objecte quotidià en una peça interactiva i documenteu-ne les proves."],
    ["Intervenció artística",7,[0,1,2,6,7,8],[1,3],"Relació entre missatge, espai i públic","Instal·leu una peça efímera al centre i recolliu les interpretacions dels visitants."]
  ],
  "MÓN CLÀSSIC": [
    ["Paraules amb història",7,[0,1],[1,3],"Etimologia i lèxic grecollatí","Prepareu un itinerari d’arrels clàssiques pels noms dels comerços del barri."],
    ["Gènere i ciutadania",7,[2,3,4],[2,3],"Drets i desigualtats en el món antic","Compareu qui podia intervenir en la vida pública d’una ciutat antiga i de l’actual."],
    ["Poder i justícia",7,[3,4],[2,3],"Conflictes i institucions polítiques","Recreeu una assemblea antiga i debateu com resoldre un conflicte entre ciutats."],
    ["Patrimoni clàssic",9,[5,6,7],[1,3],"Restes, mites i usos actuals del llegat antic","Creeu una ruta patrimonial amb textos explicatius per a visitants joves."]
  ],
  "PROGRAMACIÓ": [
    ["Pensament computacional",7,[0,1],[1,3],"Descomposició, algorismes i funcions","Representeu amb un diagrama com s’assignen els torns d’una pista esportiva."],
    ["Llenguatges i entorns",6,[0,2],[1,3],"Tria de llenguatge i pas de l’algorisme al codi","Compareu dues maneres de programar un comptador de places i justifiqueu la tria."],
    ["Prototipatge d’interfícies",8,[3,4],[1,2],"Pantalles, navegació i experiència d’ús","Dissenyeu una maqueta de reserves i observeu com la fa servir un altre grup."],
    ["Desenvolupament d’aplicacions",12,[5,6,7],[2,3],"Implementació, proves i depuració en equip","Construïu l’aplicació de reserves i comproveu que evita les dobles assignacions."]
  ],
  "PROJECTE DE COMISSARIAT D'EXPOSICIONS": [
    ["Discurs expositiu",6,[0,1],[1,2],"Recerca, públic i fil conductor","Formuleu una pregunta que doni sentit a una exposició sobre la memòria del barri."],
    ["Selecció de peces",8,[2,3],[1,2],"Criteris curatorials i viabilitat","Trieu cinc peces i argumenteu quines es poden exposar amb els recursos disponibles."],
    ["Museografia",9,[4,5],[2,3],"Recorregut, espai i disposició de les obres","Dissenyeu un recorregut accessible per a una sala de dimensions limitades."],
    ["Gestió i obertura",8,[6,7,8],[3,4],"Referents museístics i producció de l’exposició","Prepareu el calendari de muntatge i presenteu una visita comentada al públic."]
  ],
  "PSICOLOGIA": [
    ["Models psicològics",7,[0,1],[1,4],"Perspectives i explicacions de la conducta","Compareu com dos corrents expliquen una mateixa situació d’aprenentatge."],
    ["Recerca en psicologia",8,[2,8,9],[1,3],"Hipòtesis, observació i límits de les dades","Reviseu una afirmació sobre memòria i dissenyeu una observació anònima per contrastar-la."],
    ["Conducta i entorn",9,[3,4,5],[2,3],"Factors personals i socials del comportament","Analitzeu un cas fictici de pressió de grup i defenseu dues interpretacions possibles."],
    ["Psicologia aplicada",7,[6,7],[2,4],"Àmbits professionals i intervenció","Prepareu una guia sobre les funcions dels professionals de la psicologia en diferents entorns."]
  ],
  "SEGONA LLENGUA ESTRANGERA (I i II)": [
    ["Primer contacte intercultural",7,[0,1,2,3,4,32],[1,10],"Costums, cortesia i respecte lingüístic","Prepareu una benvinguda en la segona llengua per a un centre agermanat."],
    ["Situacions quotidianes",8,[5,6,7,8,9],[2,3],"Escolta i conversa en diferents registres","Demaneu indicacions i expliqueu com arribar a un equipament del municipi."],
    ["Textos pràctics",9,[6,7,8,9,10,11,12,13,14,15,16,17,18],[4,5],"Comprensió i redacció de missatges","Interpreteu un programa cultural i escriviu un missatge per acordar una sortida."],
    ["Mediació i interacció",9,[5,6,7,8,9,10,11,12,13,14,15,16,17,18],[3,8],"Reformulació, pronunciació i diàleg","Ajudeu dos visitants amb necessitats diferents a acordar una activitat."],
    ["Fonts i comunicació digital",7,[7,8,9,10,11,12],[5,6],"Cerca, autoria i ús de recursos","Editeu una guia digital de la ciutat amb fonts citades."],
    ["Lectura compartida",8,[19,20,21,22,23,24],[7,8],"Estratègies de lectura i expressió de gustos","Expliqueu un relat breu a un grup que encara no l’ha llegit."],
    ["Comparació entre llengües",7,[25,26,27,28,29,30,31,32],[9,10],"Gramàtica, vocabulari i estratègies de millora","Elaboreu una guia d’errors freqüents amb exemples corregits i comentats."]
  ],
  "AMPLIACIÓ DE BIOLOGIA": [
    ["Origen de la vida",6,[0,1,2,5,6,7],[1,2],"Evidències, hipòtesis i història de la ciència","Prepareu una línia del temps que distingeixi hipòtesis i proves sobre els primers éssers vius."],
    ["Bioquímica i nutrició",8,[3,4,8,13],[2,3],"Biomolècules i interpretació de dades nutricionals","Compareu la composició declarada de diversos aliments i reviseu els reclams publicitaris."],
    ["Biologia cel·lular",9,[9,10,11,12],[3,4],"Estructures i funcions de la cèl·lula","Interpreteu micrografies d’un atles i relacioneu les estructures visibles amb la seva funció."],
    ["Teixits i fisiologia",8,[14,15,16,17],[1,4],"Relació entre estructura i funció en animals i plantes","Creeu un atles comparatiu de teixits a partir d’imatges de referència."],
    ["Ecologia aplicada",8,[13,18,19,20],[3,5],"Indicadors ambientals i sostenibilitat","Avalueu la biodiversitat del pati amb observacions i proposeu una millora mesurable."]
  ],
  "AMPLIACIÓ DE FÍSICA": [
    ["Mesura i incertesa",6,[8,9,10,11,12,13,23],[2,3],"Disseny experimental, error i comunicació","Compareu mesures de temps de diferents equips i expliqueu la dispersió."],
    ["Anàlisi del moviment",9,[0,1,2,3,14],[1,2],"Trajectòries, velocitat i acceleració","Estudieu el moviment d’una pilota amb un vídeo i contrasteu-lo amb un model."],
    ["Forces i moviment",10,[4,5,6,7,14,15,16],[1,3],"Equilibri, fregament i lleis de Newton","Investigueu com canvia l’acceleració d’un carretó en modificar la càrrega."],
    ["Treball i energia mecànica",8,[12,17,18,19,20],[1,2],"Potència i transformacions de l’energia","Estimeu les pèrdues d’energia en una rampa a partir de mesures de velocitat."],
    ["Termodinàmica",7,[13,21,22,23],[2,3],"Variables tèrmiques i interpretació de resultats","Compareu corbes de refredament de recipients i defenseu quin aïlla millor."]
  ],
  "AMPLIACIÓ DE GEOLOGIA I CIÈNCIES AMBIENTALS": [
    ["Recerca geològica",7,[0,1,2,3,4,6,7],[1,2,3],"Fonts, cartografia i interpretació de dades","Dissenyeu un itinerari de camp amb punts d’observació justificats."],
    ["Materials i paisatge",8,[5,8,9,10,16,17],[3,6],"Identificació i origen de materials geològics","Elaboreu una guia de les roques emprades als edificis del barri."],
    ["Geodinàmica interna",9,[11,12,13,14,15],[4,6],"Processos interns i evidències tectòniques","Interpreteu un mapa de sismes per delimitar possibles fronteres de plaques."],
    ["Atmosfera, aigua i clima",8,[18,19,20,21],[2,5],"Capes fluides i canvi climàtic","Compareu dades de pluja i temperatura per explicar un període de sequera."],
    ["Temps geològic",7,[22,23,24],[1,6],"Datació i reconstrucció de la història terrestre","Ordeneu els episodis geològics d’un tall i justifiqueu-ne la cronologia."],
    ["Geodinàmica externa",8,[25,26,27],[4,5],"Erosió, transport i transformació del relleu","Compareu fotografies de la costa i proposeu com seguir-ne el retrocés."]
  ],
  "AMPLIACIÓ DE QUÍMICA": [
    ["Seguretat al laboratori",6,[19,20,21,22,23,24],[3,4,5],"Material, etiquetatge, riscos i residus","Auditeu un plànol de laboratori i redacteu propostes de millora de la seguretat."],
    ["Mètode experimental",7,[5,6,7,8,9,10],[2,3],"Hipòtesis, precisió i interpretació de resultats","Compareu mesures de diversos equips i expliqueu com reduir la incertesa."],
    ["Estructura i propietats",9,[0,1,2,3,4],[1,2],"Periodicitat, enllaç i polaritat","Interpreteu dades de solubilitat i conductivitat per proposar el tipus d’enllaç."],
    ["Reaccions químiques",10,[11,12,13,14,25,26],[1,4],"Transformacions, proporcions i àcids i bases","Analitzeu una sèrie de dades de pH i justifiqueu les diferències entre mostres."],
    ["Estructura orgànica",8,[15,16,17,18],[1,3],"Geometria molecular i propietats dels compostos","Construïu models moleculars i relacioneu-ne la forma amb les propietats observades."],
    ["Química sostenible",7,[19,27,28,29,30],[2,5],"Impacte ambiental i reducció de residus","Compareu les dades de consum i residus de dos processos i defenseu el més sostenible."]
  ],
  "Religió catòlica": [
    ["Identitat i vocació",7,[0,1,2,3,4,5],[1,5],"Projecte vital, dignitat i llibertat","Compareu dues trajectòries de compromís social i expliqueu com hi intervenen els valors."],
    ["Comunitat i sentit",7,[6,7,8,9,10],[2,5],"Pertinença, experiència espiritual i diversitat","Prepareu un diàleg entre visions de la vida sense demanar a ningú que exposi les seves creences."],
    ["Missatge cristià i societat",8,[11,12,13,14],[2,5],"Relats bíblics i humanisme cristià","Compareu dues interpretacions d’una paràbola i relacioneu-les amb un dilema actual."],
    ["Art i espiritualitat",7,[15,16,17,18],[4,5],"Patrimoni, símbols i tradicions","Creeu una audioguia que expliqui els símbols d’una obra d’art religiós."],
    ["Ciència, raó i fe",7,[19,20,21],[6,1],"Mètodes de coneixement i diàleg interdisciplinari","Modereu un debat sobre quines preguntes poden abordar la ciència i la teologia."],
    ["Ètica i compromís social",9,[22,23,24,25,26,27,28,29],[3,2],"Justícia, sostenibilitat i diàleg entre cultures","Analitzeu una iniciativa local d’inclusió des de la doctrina social cristiana i altres humanismes."]
  ]
};

function perfilsBatx1(name){
  if(name==='TECNOLOGIA I ENGINYERIA I')return unitatsTEI;
  return perfilsUnitatsBatx(unitatsBatx1[name]);
}

function perfilsUnitatsBatx(rows){
  return rows?.map(([title,hours,sab,ce,summary,challenge])=>
    [title,title,sab,null,null,null,null,null,null,{hours,ce:ce.map(n=>'CE'+n),summary,challenge}]);
}
