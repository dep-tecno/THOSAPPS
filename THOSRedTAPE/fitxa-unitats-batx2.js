'use strict';
// Cada fila conté títol, pes relatiu, índexs de sabers, números de CE,
// resum per a l’alumnat i SA opcional. Els índexs parteixen de zero.
// Els catàlegs de cada curs aporten els textos curriculars íntegres.
const unitatsBatx2 = {
  "LLENGUA CATALANA I LITERATURA II": [
    ["Llengua, norma i variació",7,[0,1,2,3,4,5],[1,10],"Varietats del català, usos socials i prejudicis","Analitzeu una conversa i un informatiu i expliqueu quins canvis responen al registre i quins a la varietat."],
    ["Discurs públic",8,[6,7,8,9,10,14],[2,3],"Escolta crítica, intenció i estratègies orals","Modereu un debat sobre l’ús social del català i contrasteu els arguments en una síntesi oral."],
    ["Lectura crítica",9,[7,11,13,14,15,16,17],[4,6],"Tesi, inferències, modalització i fiabilitat de les fonts","Compareu dos editorials sobre un mateix fet i documenteu quines afirmacions es poden comprovar."],
    ["Argumentació escrita",10,[10,11,12,13,14,15,16,17,18,19],[5,6],"Estructura, cohesió, registre i revisió","Escriviu un article d’opinió per al mitjà local i justifiqueu les revisions del primer esborrany."],
    ["Sintaxi i significat",10,[14,15,16,17,18,19,35,36,37,38,39],[9,5],"Funcions, subordinació i ambigüitats","Reescriviu titulars ambigus i expliqueu com un canvi sintàctic altera la interpretació."],
    ["Lèxic i correcció",7,[1,18,35,40,41],[9,1],"Formació de paraules, precisió i consulta de fonts","Construïu una guia raonada de dubtes lingüístics de la revista del centre."],
    ["Lectura autònoma",8,[20,21,22,23,24,25,26],[7,3],"Itinerari lector i recomanacions amb criteri propi","Organitzeu un club de lectura en català i defenseu la tria de l’obra següent."],
    ["Comentari literari",11,[27,28,29,30,31,32,33,34,12],[8,4],"Context, recursos expressius i relacions entre obres","Compareu dos fragments de literatura catalana i argumenteu com construeixen una mateixa idea."]
  ],
  "LLENGUA CASTELLANA I LITERATURA II": [
    ["El castellà i les seves varietats",7,[0,1,2,3,4,5],[1,10],"Norma, diversitat dialectal i prejudicis lingüístics","Compareu mostres de castellà de diferents territoris i desmunteu un estereotip amb exemples."],
    ["Oralitat i persuasió",8,[6,7,8,9,10,14],[2,3],"Intenció, audiència i recursos argumentatius","Enregistreu una rèplica en castellà a una intervenció pública distingint fets i opinions."],
    ["Interpretació de textos",9,[7,11,13,14,15,16,17],[4,6],"Idees implícites, estructura i fonts","Contrasteu dues cròniques d’un esdeveniment i expliqueu com l’elecció del lèxic orienta el lector."],
    ["Assaig i escriptura crítica",10,[10,11,12,13,14,15,16,17,18,19],[5,6],"Tesi, contraarguments i mecanismes de cohesió","Redacteu en castellà un assaig breu per a un certamen i reviseu-lo amb un company."],
    ["Gramàtica de l’oració",10,[14,15,16,17,18,19,35,36,37,38,39],[9,5],"Categories, funcions i relacions sintàctiques","Construïu parells d’oracions en castellà que canviïn de significat en modificar una sola estructura."],
    ["Paraules i usos",7,[1,18,35,40,41],[9,1],"Morfologia, significat i correcció normativa","Editeu un glossari de neologismes en castellà i contrasteu-los amb diccionaris i corpus."],
    ["Converses literàries",8,[20,21,22,23,24,25,26],[7,3],"Lectura personal i argumentació dels gustos","Prepareu una conversa radiofònica sobre dues obres llegides en castellà."],
    ["Interpretació literària",11,[27,28,29,30,31,32,33,34,12],[8,4],"Gèneres, veus i context de la literatura en castellà","Proposeu una lectura escènica d’un fragment i justifiqueu-la amb un comentari de text."]
  ],
  "LLENGUA ESTRANGERA II": [
    ["Comunicació intercultural",7,[0,1,2,3,4,5,32],[1,10],"Convencions socials, registres i estereotips","Prepareu en la llengua estrangera una guia per resoldre malentesos en un intercanvi."],
    ["Actualitat oral",9,[5,6,7,8,9,10,14,17],[2,3],"Comprensió d’entrevistes, pronunciació i debat","Escolteu una entrevista i enregistreu una rèplica que recuperi dues idees de la persona convidada."],
    ["Lectura crítica i fonts",9,[6,8,9,10,11,12,13,16],[4,6],"Inferències, intenció i contrast de dades","Verifiqueu una notícia viral a partir de dues fonts en la llengua estrangera."],
    ["Escriptura formal",10,[6,10,14,15,16,17,18,29],[5,9],"Argumentació, recursos de cohesió i correcció","Redacteu una carta a l’ajuntament d’una ciutat agermanada i reviseu-ne el to."],
    ["Mediació plurilingüe",8,[3,7,10,25,26,27,30],[8,3],"Síntesi i adaptació d’informació a nous destinataris","Expliqueu les bases d’una beca a estudiants que no entenen el document original."],
    ["Literatura i societat",8,[19,20,21,22,23,24],[7,4],"Lectura autònoma i interpretació personal","Graveu una ressenya que relacioni un conflicte literari amb l’actualitat."],
    ["Taller de precisió lingüística",8,[15,16,17,18,25,26,27,28,29,30,31,32],[9,5],"Gramàtica contrastiva, vocabulari i autocorrecció","Prepareu una cartera de textos revisats i expliqueu quines estratègies us han ajudat a millorar."]
  ],
  "HISTÒRIA DE LA FILOSOFIA": [
    ["Del mite al diàleg filosòfic",7,[0,1,2,3,18],[1,4],"Presocràtics, sofistes i Sòcrates","Reconstruïu un diàleg socràtic sobre la diferència entre opinió i coneixement."],
    ["Plató i Aristòtil",10,[4,15,19,28],[2,4],"Realitat, coneixement, virtut i ciutat","Compareu dos fragments i defenseu com organitzaria l’educació cadascun dels autors."],
    ["Hel·lenisme i pensament medieval",7,[5,6,20,21,22],[4,6],"Escoles ètiques, raó, fe i paper de les filòsofes","Prepareu una exposició sobre Hipàtia i Hildegarda de Bingen situant cadascuna en el seu context."],
    ["Racionalisme i empirisme",9,[7,8,29],[1,2],"Revolució científica, experiència i consciència","Contrasteu dues respostes modernes a la pregunta de si els sentits ens enganyen."],
    ["Kant i la Il·lustració",10,[9,16,23,24,30],[3,5],"Límits de la raó, deure, contracte social i exclusió","Escriviu una dissertació sobre qui quedava fora de la ciutadania il·lustrada."],
    ["Crítiques de la modernitat",9,[11,12,13,17,25],[4,5],"Capitalisme, tradició i condició humana","Compareu dues crítiques filosòfiques de la societat industrial a partir de textos."],
    ["Poder i responsabilitat",8,[10,18,26,27],[3,6],"Teoria crítica, totalitarisme i drets humans","Organitzeu un debat sobre obediència i responsabilitat a partir d’un fragment d’Arendt."],
    ["Estètica i experiència",6,[14,31,0],[2,6],"Transformacions de la bellesa i del judici estètic","Defenseu dues lectures filosòfiques oposades d’una mateixa obra contemporània."]
  ],
  "HISTÒRIA": [
    ["Liberalisme i imperi",7,[0,1,2,3,6,10,11,12],[1,2],"Construcció de l’estat liberal i domini colonial","Compareu una constitució i un testimoni colonial per explicar els límits de la ciutadania."],
    ["Industrialització i societat",8,[1,8,13,14,15,30],[4,5],"Canvis demogràfics, treball i desigualtats","Reconstruïu la jornada d’una família obrera de Mataró a partir de padrons i fonts fabrils."],
    ["Restauració i catalanisme",8,[0,16,17,25],[3,2],"Sistema polític, crisi i identitats nacionals","Contrasteu dos textos polítics sobre l’autogovern i situeu-los cronològicament."],
    ["Segona República",8,[9,18,29,31],[2,8],"Reformes, autonomia i drets de les dones","Prepareu la portada d’un diari sobre una reforma republicana amb fonts de posicions diferents."],
    ["Guerra Civil",9,[1,19,20,32],[1,6,9],"Fases, rereguarda i memòria de la població","Elaboreu un mapa comentat del conflicte amb un testimoni local contrastat."],
    ["Dictadura franquista",9,[3,21,22,23,28,35],[5,9],"Repressió, transformacions socials i resistències","Documenteu un espai de memòria i contrasteu els testimonis amb documents d’arxiu."],
    ["Transició i democràcia",8,[7,27,36,37,38,39],[2,3],"Canvi polític, institucions i organització territorial","Construïu una cronologia argumentada dels canvis i les continuïtats de la Transició."],
    ["Catalunya i Espanya a Europa",7,[4,5,6,26,40,41,42,43,44],[4,7],"Migracions, economia i integració europea","Interpreteu una sèrie demogràfica i una d’econòmica i expliqueu-ne el context europeu."],
    ["Ciutadania i igualtat",6,[7,24,28,33,34,45],[5,8],"Moviments socials, drets i participació democràtica","Dissenyeu una mostra digital sobre la història d’una reivindicació local."]
  ],
  "BIOLOGIA": [
    ["Biomolècules",8,[0,1,3,9],[1,6],"Estructura, propietats i funció biològica","Interpreteu models de molècules i justifiqueu la funció que poden tenir dins la cèl·lula."],
    ["Metabolisme cel·lular",10,[2,4,5,6,7,8],[4,6],"Intercanvis d’energia i rutes metabòliques","Compareu balanços energètics de dues rutes a partir de diagrames proporcionats."],
    ["Informació genètica",9,[9,10,11,15,16],[1,6],"ADN, expressió dels gens i regulació","Construïu una infografia que expliqui per què cèl·lules amb el mateix ADN poden tenir funcions diferents."],
    ["Divisió i herència",8,[12,17,18,19],[4,3],"Mitosi, meiosi, cicle cel·lular i problemes de genètica","Interpreteu un arbre genealògic fictici i justifiqueu les probabilitats d’herència."],
    ["Diversitat microbiana",8,[20,21,22,23,24,25,26],[2,5],"Microbiota, diversitat i relació amb la salut","Contrasteu dues afirmacions publicitàries sobre la microbiota amb fonts de divulgació científica."],
    ["Sistema immunitari",9,[27,28,29,30,31,32,33],[1,5],"Defenses, memòria immunitària i alteracions del sistema","Expliqueu amb un gràfic les diferències entre una resposta primària i una de secundària."],
    ["Biotecnologia i societat",6,[34,35,19],[2,5],"Aplicacions, límits i implicacions ètiques","Organitzeu una taula rodona sobre la privacitat de les dades genètiques."],
    ["Evolució i poblacions",8,[13,14,36,37,38],[3,4],"Evidències, variabilitat i selecció natural","Interpreteu sèries de dades de poblacions d’ocells i contrasteu explicacions de la variació observada."]
  ],
  "GEOLOGIA I CIÈNCIES AMBIENTALS": [
    ["Interpretació del territori",7,[0,1,2],[1,2],"Fonts, cartografia i dades geològiques","Reconstruïu el relleu d’un itinerari local amb mapes de diferents escales."],
    ["Dinàmica interna",9,[1,3,4,7],[4,6],"Tectònica, vulcanisme i risc sísmic","Interpreteu un mapa de perillositat sísmica i expliqueu què permet concloure."],
    ["Dinàmica externa",8,[2,5,6,7],[3,6],"Modelatge del relleu, erosió i inundacions","Compareu fotografies aèries d’una riera i delimiteu les zones més exposades."],
    ["Atmosfera i aigua",9,[8,9,10,11],[4,5],"Clima, cicle hidrològic i recursos hídrics","Prepareu un balanç d’aigua municipal en dos escenaris de precipitació."],
    ["Recursos minerals i energia",8,[12,13,14,15,16],[2,5],"Extracció, consum responsable i impacte de les explotacions","Compareu dues alternatives de subministrament de materials per a una obra pública."],
    ["Sòl i gestió ambiental",8,[17,18,19,20,21,0],[3,5],"Degradació, residus, restauració i participació","Dissenyeu un pla de recuperació d’un sòl degradat amb indicadors de seguiment."]
  ],
  "FÍSICA": [
    ["Camp gravitatori",10,[0,1,2,3],[1,3],"Camp, potencial, energia i moviment orbital","Justifiqueu quina velocitat necessita un satèl·lit en dues òrbites circulars."],
    ["Astrofísica",6,[3,4],[4,6],"Moviment planetari i models de l’univers","Prepareu una explicació per a un planetari amb dades d’òrbites reals."],
    ["Camp elèctric",9,[5,6,7],[1,3],"Superposició, potencial i energia de càrregues","Representeu el camp de dues càrregues i localitzeu els punts d’equilibri."],
    ["Magnetisme",8,[5,8,9,10],[2,3],"Força magnètica i trajectòries de partícules","Estudieu amb una simulació com es desvia una càrrega en un camp uniforme."],
    ["Inducció electromagnètica",7,[10,11],[2,5],"Flux, força electromotriu i generació elèctrica","Compareu gràfiques de flux i tensió d’un generador i expliqueu els canvis de signe."],
    ["Oscil·lacions i ones",10,[12,13,14],[1,5],"Moviment harmònic, propagació i interferències","Analitzeu una gravació de dos tons i relacioneu-la amb les ones que se superposen."],
    ["Llum i òptica",9,[15,16,17,18],[2,5],"Propagació de la llum, lents i formació d’imatges","Dissenyeu un sistema de projecció i verifiqueu amb raigs la posició de la imatge."],
    ["Física moderna",9,[19,20,21],[4,6],"Relativitat, efecte fotoelèctric i física nuclear","Interpreteu dades de l’efecte fotoelèctric i expliqueu per què cal un model quàntic."]
  ],
  "QUÍMICA": [
    ["Espectres i model atòmic",9,[0,1,2,3,4,5],[1,2],"Nivells d’energia, orbitals i nombres quàntics","Identifiqueu elements a partir de patrons espectrals i expliqueu l’origen de les línies."],
    ["Periodicitat",7,[6,7,8,9],[1,3],"Configuració electrònica i propietats periòdiques","Ordeneu elements desconeguts a partir de dades d’ionització i justifiqueu la tria."],
    ["Enllaç i estructura",10,[10,11,12,13,14,15],[3,5],"Geometria molecular, polaritat i forces entre partícules","Expliqueu diferències de solubilitat i temperatura d’ebullició amb models moleculars."],
    ["Termodinàmica química",9,[16,17,18,19,20],[1,5],"Entalpia, entropia i energia lliure","Determineu amb dades tabulades en quines condicions és favorable una transformació."],
    ["Cinètica",7,[21,22,23],[2,3],"Velocitat, factors i interpretació de dades","Deduïu una llei de velocitat a partir d’una taula de mesures i contrasteu-la amb un gràfic."],
    ["Equilibri químic",9,[24,25,26],[1,5],"Constants, quocient de reacció i desplaçament de l’equilibri","Predigueu com variarà la composició d’un sistema simulat quan canviï la pressió."],
    ["Àcids i bases",10,[27,28,29,30,31,32],[2,5],"pH, equilibris i valoracions","Interpreteu la corba de valoració d’un vinagre i estimeu-ne l’acidesa."],
    ["Electroquímica",9,[33,34,35,36,37],[3,5],"Reaccions redox, piles i electròlisi","Compareu piles amb dades de potencials i argumenteu quina convé per a un sensor."],
    ["Química orgànica i polímers",8,[38,39,40,41,42,43],[4,6],"Isomeria, reactivitat i propietats dels materials","Recomaneu un polímer per a un envàs i justifiqueu-ne l’ús segons l’estructura i la reciclabilitat."]
  ],
  "MATEMÀTIQUES II": [
    ["Matrius i sistemes",9,[2,5,7,8,9,10,31,35],[1,4],"Operacions, resolució i classificació de sistemes","Modeleu els fluxos d’una xarxa de transport i compareu dues estratègies de resolució."],
    ["Vectors, rectes i plans",8,[11,12,13,14,15,16,32,40],[5,7],"Equacions i posicions relatives a l’espai","Estudieu si dues trajectòries de vol es tallen i representeu-les en tres dimensions."],
    ["Geometria mètrica",9,[12,13,16,17,18,19,41,42],[2,9],"Angles, distàncies, àrees i volums","Calculeu la distància mínima entre dos cables i defenseu el mètode en equip."],
    ["Límits i continuïtat",8,[0,1,3,4,23,33],[3,8],"Comportament local i global de funcions","Ajusteu els paràmetres d’un perfil de carretera perquè els trams s’uneixin sense salts."],
    ["Derivació i optimització",10,[3,4,6,23,24,34,36],[1,6],"Taxes de canvi, extrems i representació gràfica","Minimitzeu el material d’un envàs amb volum fix i comproveu que el resultat és viable."],
    ["Càlcul integral",10,[19,20,21,22,37,38],[2,5],"Primitives, àrees i volums de revolució","Estimeu la capacitat d’un recipient a partir del seu perfil i contrasteu dues aproximacions."],
    ["Probabilitat condicionada",7,[25,26,27,39,43],[6,9],"Independència, probabilitat total i teorema de Bayes","Determineu de quina línia és més probable que provingui una peça defectuosa."],
    ["Distribucions de probabilitat",7,[25,28,29,30,44],[4,7],"Variables aleatòries i models binomial i normal","Simuleu una sèrie de controls de qualitat i compareu les freqüències amb el model teòric."]
  ],
  "MATEMÀTIQUES APLICADES A LES CIÈNCIES SOCIALS II": [
    ["Matrius i sistemes",8,[0,3,6,8,24,28],[1,4],"Taules de dades, operacions i resolució de sistemes","Determineu una combinació de tarifes coherent amb tres factures d’una cooperativa."],
    ["Restriccions i decisions",8,[1,2,3,6,7,25,33],[3,9],"Inequacions, regions factibles i optimització lineal","Planifiqueu la producció de dos articles amb límits de personal i materials."],
    ["Funcions i continuïtat",8,[1,2,4,5,21,26],[5,8],"Models de creixement, límits i interpretació de gràfics","Compareu dos models de demanda i localitzeu els salts d’una tarifa per trams."],
    ["Derivades en economia",10,[4,5,7,21,22,27,29],[1,6],"Cost marginal, variació i benefici màxim","Proposeu un preu de venda que optimitzi el benefici dins les restriccions del mercat."],
    ["Integrals i acumulació",7,[19,20,30,31],[2,5],"Àrea sota una corba i canvi acumulat","Estimeu les vendes totals a partir d’una funció de ritme de vendes."],
    ["Probabilitat i decisions",8,[9,10,23,32],[2,6],"Condicionament i actualització de probabilitats","Interpreteu una enquesta creuada i expliqueu com canvien les conclusions segons el grup de referència."],
    ["Models aleatoris",8,[11,12,13,14,15,34,35],[4,9],"Distribucions binomial i normal i aproximacions","Estimeu quantes reserves pot acceptar un servei i contrasteu la previsió amb una simulació."],
    ["Mostreig i inferència",9,[16,17,18,23,36,37],[7,6],"Representativitat, estimació i incertesa","Auditeu un sondeig municipal i comuniqueu què se’n pot inferir sobre la població."]
  ],
  "CIÈNCIES GENERALS": [
    ["Recerca i evidències",7,[0,1,2,3],[1,5],"Hipòtesis, disseny experimental i fiabilitat de fonts","Dissenyeu una comparació de materials aïllants i expliqueu com evitareu conclusions esbiaixades."],
    ["Matèria i canvi químic",8,[4,5,6,7,8],[2,6],"Propietats, composició i transformacions","Prepareu una fitxa científica que expliqui com es transforma un material durant el reciclatge."],
    ["Energia, forces i moviment",8,[9,25,26,27],[2,4],"Consum energètic, equilibri i trajectòries","Interpreteu el moviment d’una bicicleta i estimeu l’energia necessària per pujar un pendent."],
    ["La Terra i l’univers",7,[10,11,13,14],[2,5],"Sistemes planetaris, geosfera i condicions per a la vida","Compareu la Terra amb un altre planeta i expliqueu les condicions d’habitabilitat."],
    ["Biosfera i sostenibilitat",9,[12,15,16,17,18,19],[3,4],"Biodiversitat, ecosistemes i canvi global","Avalueu l’efecte d’una intervenció urbana en la biodiversitat del barri."],
    ["Herència i salut",8,[2,20,21,22,23,24],[3,6],"Biomolècules, transmissió de caràcters i salut col·lectiva","Redacteu una peça de divulgació que diferenciï factors hereditaris i ambientals."]
  ],
  "TECNOLOGIA I ENGINYERIA II": [
    ["Gestió de projectes d’enginyeria",8,[0,1,2,3,4,5],[1,3],"Planificació, repartiment de tasques i documentació tècnica","Planifiqueu en equip la millora d’una estació de treball i documenteu com resoldríeu un retard del proveïdor."],
    ["Materials i assaigs",9,[6,7,25],[2,6],"Estructura, propietats i interpretació dels resultats d’assaigs","Compareu les corbes de tracció de dues provetes i decidiu quina convé per a un tirant."],
    ["Tractaments dels materials",7,[6,7,8,9],[2,4],"Modificació de les propietats i selecció de tractaments","Proposeu un tractament per a una roda dentada que ha de resistir el desgast i els impactes."],
    ["Estàtica i estructures",11,[10,11,1],[4,1],"Càrregues, reaccions als suports i esforços interns","Calculeu les reaccions d’una passarel·la amb dues càrregues i representeu els esforços."],
    ["Motors i màquines tèrmiques",8,[12,13,26],[4,6],"Treball, calor, potència i rendiment","A partir de les dades de consum i potència útil de dos motors, estimeu les pèrdues i recomaneu-ne un."],
    ["Refrigeració i bomba de calor",7,[12,13,25],[4,6],"Balanç energètic i eficiència de la climatització","Estimeu l’electricitat que necessita una bomba de calor per climatitzar una aula i compareu alternatives."],
    ["Automatismes pneumàtics",8,[14,15,2],[4,3],"Cilindres, vàlvules, forces i seqüències","Dissenyeu i simuleu un circuit que expulsi una peça quan arribi al final d’una cinta."],
    ["Oleohidràulica",7,[14,16],[4,5],"Pressió, cabal, velocitat i treball dels actuadors","Dimensioneu el cilindre d’un elevador de taller i determineu quant trigarà a pujar la càrrega."],
    ["Corrent altern",11,[17,18],[4,3],"Impedància, triangle de potències i factor de potència","Analitzeu les dades elèctriques d’un taller i calculeu l’efecte de compensar la potència reactiva."],
    ["Lògica combinacional",9,[19,20],[5,3],"Taules de veritat, simplificació i portes lògiques","Simuleu un avís de dipòsit ple que combini tres senyals i comproveu totes les entrades."],
    ["Lògica seqüencial",8,[21,22],[5,4],"Memòria, estats i evolució dels senyals","Dissenyeu un comptador d’aforament i comproveu-ne els canvis d’estat amb un cronograma."],
    ["Regulació i control",10,[23,24,0],[5,4],"Diagrames de blocs, realimentació i resposta dels sistemes","Modeleu el control de temperatura d’una cambra i expliqueu què canvia quan s’hi afegeix realimentació."],
    ["Avaluació de solucions tecnològiques",7,[0,1,3,4,5,25,26],[6,1],"Impacte ambiental, cost social i justificació de decisions","Compareu dues propostes d’automatització del centre i defenseu un informe de viabilitat amb dades."]
  ],
  "DIBUIX TÈCNIC II": [
    ["Homologia i afinitat",8,[0,1],[1,2],"Correspondències entre figures i transformacions geomètriques","Reconstruïu la planta d’un mosaic a partir d’una vista deformada i justifiqueu la transformació."],
    ["Potència i tangències",8,[2],[2,3],"Eix radical, centre radical i enllaços","Resoleu el traçat d’una peça amb arcs tangents i marqueu els punts de contacte."],
    ["Corbes còniques",8,[3],[2,1],"Propietats de les còniques i construcció de tangents","Traceu el perfil parabòlic d’un reflector i determineu la tangent en un punt de la corba."],
    ["Operacions en dièdric",10,[4],[3,2],"Abatiments, girs, canvis de pla i veritable magnitud","Determineu la forma real d’una rampa inclinada i comproveu-la amb un canvi de pla."],
    ["Prismes, piràmides i poliedres regulars",10,[4,5,7],[3,2],"Posicions, vistes i visibilitat de les arestes","Representeu un tetraedre recolzat sobre una cara i distingiu les arestes vistes de les ocultes."],
    ["Sòlids de revolució i seccions",10,[5,6,8],[3,2],"Cons, cilindres i veritable magnitud del tall","Prepareu la plantilla de la secció obliqua d’un conducte cilíndric."],
    ["Axonometria",8,[9,12],[3,4],"Volums, corbes i croquis a partir de vistes","Reconstruïu en axonometria una peça amb un forat passant i contrasteu-la amb els alçats."],
    ["Plans acotats",7,[10],[3,2],"Cobertes, pendents i perfils del terreny","Resoleu els aiguavessos d’una coberta i dibuixeu el perfil del terreny que l’envolta."],
    ["Perspectiva cònica i DAO",8,[0,11],[3,1],"Punts de fuga i vistes frontals i obliqües","Representeu un espai expositiu des de dos punts de vista i verifiqueu les fugues amb programari de dibuix."],
    ["Documentació del projecte",9,[12,13,14],[4,1],"Croquis, plànols i revisió de solucions sostenibles","Prepareu els plànols d’un moble desmuntable i reviseu si permeten construir-lo sense aclariments."]
  ],
  "GREC II": [
    ["Morfosintaxi grega",10,[0,1,2,3,10],[1,2],"Flexió, sintaxi oracional i valors de les formes","Justifiqueu amb exemples del text quina funció té cada construcció d’un passatge grec."],
    ["Traducció raonada",12,[1,2,3,4,5,6,7,8,9,14],[1,3],"Anàlisi, diccionari i revisió de versions","Prepareu una edició bilingüe anotada d’un fragment grec per a la biblioteca."],
    ["Etimologia i terminologia",7,[10,11,12,13,14,15,16],[2,1],"Composició, derivació i hel·lenismes","Expliqueu l’origen dels termes grecs d’un article de divulgació i reviseu-ne la traducció."],
    ["Literatura i recepció",9,[6,17,18,19,20,21,22,23,24],[3,5],"Gèneres, crítica textual i pervivència dels relats","Compareu una escena de tragèdia grega amb una adaptació contemporània."],
    ["Política i contactes culturals",8,[25,26,27,28,29,30,31],[4,5],"Institucions, ciutadania i intercanvis mediterranis","Prepareu una audiència pública sobre els límits de la democràcia atenesa."],
    ["Patrimoni hel·lènic",7,[32,33,34,35,36,37],[5,4],"Arqueologia, mites, arquitectura i art","Dissenyeu un itinerari museístic que relacioni un mite amb dues peces gregues."]
  ],
  "LLATÍ II": [
    ["Sintaxi llatina",10,[0,1,2,3,8],[1,2],"Flexió i anàlisi de construccions complexes","Expliqueu com els canvis de cas o de mode modifiquen la lectura d’un fragment."],
    ["Traducció i interpretació",12,[1,2,3,4,5,6,7,8,9,10],[1,3],"Estratègies de traducció, estil i elecció del lèxic","Prepareu una traducció anotada d’un text llatí per a una revista cultural."],
    ["Gèneres i recepció literària",9,[6,11,12,13,14,15,16,17,18],[3,5],"Tradició llatina, crítica i relacions entre obres","Compareu un poema llatí i una recreació moderna i expliqueu què ha canviat."],
    ["Roma i el Mediterrani",8,[19,20,21,22,23,24,29,31],[4,5],"Societat, dret, institucions i contactes culturals","Reconstruïu un conflicte de ciutadania romana a partir de dues fonts."],
    ["Oratòria i poder",7,[6,8,32,33,34],[3,4],"Retòrica, argumentació i discurs públic","Reescriviu una intervenció del fòrum per a un debat actual i justifiqueu els recursos emprats."],
    ["Patrimoni i llegat llatí",8,[4,8,25,26,27,28,30,35,36],[5,2],"Romanització, mites, art i pervivència del llegat llatí","Prepareu una ruta per la ciutat romana amb una selecció d’inscripcions i termes llatins comentats."]
  ],
  "EMPRESA I DISSENY DE MODELS DE NEGOCI": [
    ["Empresa i entorn",7,[0,1,2,3,4,5,6,7],[1,2],"Iniciativa, dimensió, forma jurídica i responsabilitat social","Recomaneu una forma jurídica per a un projecte cooperatiu i argumenteu-ne la localització."],
    ["Estratègia i innovació",7,[8,9,10,11,12,13,31],[2,1],"Entorn econòmic, competència i protecció de la idea","Analitzeu la competència i proposeu com diferenciar una empresa local."],
    ["Clients i proposta de valor",8,[17,18,28,29,30,32],[3,4],"Segmentació, màrqueting i models de negoci","Dissenyeu dos models de servei per a públics diferents i compareu-ne els canals de venda."],
    ["Producció i persones",7,[19,20,21,22],[3,4],"Productivitat, organització i recursos humans","Detecteu un coll d’ampolla al taller i reorganitzeu el treball per resoldre’l."],
    ["Costos i punt mort",8,[19,23,26],[4,5],"Ingressos, estructura de costos i llindar de rendibilitat","Calculeu quantes unitats haurà de vendre una empresa per cobrir costos en dos escenaris."],
    ["Inversió i finançament",8,[24,25,26],[2,5],"Fonts de recursos i valoració de projectes","Compareu dues inversions i justifiqueu com finançaríeu l’alternativa escollida."],
    ["Comptes anuals",10,[16,23,27],[4,5],"Balanç, resultats i diagnosi financera","Analitzeu els comptes d’una empresa fictícia i argumenteu si pot assumir una ampliació."],
    ["Validació del negoci",8,[11,14,15,26,32,33,34],[5,3],"DAFO, prototipatge i comunicació del projecte","Presenteu un prototip a possibles clients i reformuleu la proposta amb les evidències recollides."]
  ],
  "GEOGRAFIA": [
    ["Cartografia i recerca",6,[0,1,2,3,4,5,7],[1,4],"Escales, mapes temàtics i fonts estadístiques","Construïu dos mapes d’un mateix indicador i expliqueu com l’escala modifica la lectura."],
    ["Paisatges i clima",8,[4,6,8,9,10],[2,3],"Relleu, diversitat climàtica i riscos","Interpreteu dos climogrames i relacioneu-los amb paisatges de la península."],
    ["Recursos i sostenibilitat",8,[6,9,10,11,12],[2,6],"Gestió ambiental i desequilibris territorials","Compareu alternatives de gestió de l’aigua en dues comarques."],
    ["Població i ciutats",9,[3,5,13,14,15],[3,4],"Migracions, estructura demogràfica i urbanització","Expliqueu amb piràmides de població com canvien les necessitats d’habitatge."],
    ["Espais productius",8,[2,16,17,18,19],[5,6],"Món rural, indústria, serveis i turisme","Investigueu la transformació d’un municipi turístic a partir de dades d’ocupació i usos del sòl."],
    ["Globalització i Europa",8,[20,21,22,23],[5,1],"Xarxes, desigualtats i integració europea","Cartografieu la cadena de valor d’un producte i situeu-hi Catalunya."],
    ["Organització territorial",7,[7,20,24,25],[7,3],"Administracions, competències i cohesió del territori","Proposeu una millora del transport intermunicipal i identifiqueu quines administracions hi intervenen."]
  ],
  "HISTÒRIA DE L'ART": [
    ["Lectura de l’obra d’art",7,[0,1,2,3,4,5,7,8,9,10],[1,2],"Llenguatges, tècniques, estil i context","Elaboreu una fitxa d’anàlisi d’una obra desconeguda i defenseu-ne l’atribució amb indicis visuals."],
    ["Art antic i poder",8,[13,14,15,16,34],[3,4],"Ritual, representació i espai públic grecoromà","Compareu la funció d’un temple i d’un edifici de representació imperial."],
    ["Art medieval",8,[17,18,25],[4,5],"Espai religiós, imatge i comunitat","Prepareu una visita comentada que expliqui la funció de les imatges en una església medieval."],
    ["De la perspectiva al Barroc",8,[19,21,22,26,35],[4,5],"Espai pictòric, emoció i condició de l’artista","Expliqueu com dos quadres de períodes diferents dirigeixen la mirada de l’espectador."],
    ["Modernitat i imatge",8,[2,11,29,30,33,36],[2,7],"Fotografia, natura i canvis en el mercat artístic","Reconstruïu el diàleg entre una fotografia i una pintura de la modernitat."],
    ["Arquitectura i ciutat",8,[20,37,38,39],[3,8],"Funció, moviment modern i transformació urbana","Compareu un edifici modern amb el seu entorn i valoreu com condiciona la vida quotidiana."],
    ["Art contemporani i identitats",8,[5,23,24,27,31,32,40,41],[7,6],"Avantguardes, gènere, crítica i acció artística","Reviseu el relat d’una sala de museu i proposeu dues obres per ampliar les veus representades."],
    ["Patrimoni i difusió",6,[6,12,28,42,43],[6,8],"Conservació, ús social i mediació cultural","Dissenyeu una ruta d’art local amb criteris de conservació i accessibilitat."]
  ],
  "LITERATURA CATALANA": [
    ["Itinerari de literatura catalana",8,[0,1,2,3,4,5,6],[2,5],"Lectura autònoma i conversa crítica","Organitzeu un aparador de biblioteca que relacioni les lectures de classe amb obres de tria lliure."],
    ["Veus íntimes",9,[7,12,13,14,17],[1,4],"Subjectivitat, forma poètica i context","Prepareu un recital de poesia catalana amb una lectura crítica dels recursos de cada veu."],
    ["Literatura i conflicte social",9,[8,12,13,14,15],[1,3],"Personatges, normes i tensions col·lectives","Confronteu les decisions de dos personatges davant una norma injusta."],
    ["Humor, paròdia i realitat",8,[9,13,16,17],[1,4],"Ironia, narrador i convencions de gènere","Comenteu un fragment satíric i expliqueu quines expectatives del lector transforma."],
    ["Móns possibles i natura",8,[10,11,14,15,18],[3,5],"Paisatge, imaginació i intertextualitat","Creeu un relat breu que transformi un paisatge literari català i comenteu-ne les fonts."]
  ],
  "LITERATURA CASTELLANA": [
    ["Biblioteca de literatura castellana",8,[0,1,2,3,4,5,6],[2,5],"Tria de lectures i recomanació argumentada","Prepareu un pòdcast en castellà amb lectures alternatives a les d’una antologia escolar."],
    ["Escriptures del jo",9,[7,12,13,14,17],[1,4],"Veu, intimitat i context històric","Compareu un poema i un fragment autobiogràfic en castellà i justifiqueu qui hi parla."],
    ["Individu i societat",9,[8,12,13,14,15],[1,3],"Conflictes, valors i construcció de personatges","Organitzeu un judici literari amb proves textuals de dues obres en castellà."],
    ["Sàtira i tradició",8,[9,13,16,17],[1,4],"Paròdia i crítica de les convencions literàries","Prepareu una edició comentada d’un fragment paròdic i identifiqueu el model que imita."],
    ["Ficció i paisatge",8,[10,11,14,15,18],[3,5],"Natura, mons imaginaris i creació literària","Reescriviu una escena en castellà canviant-ne el paisatge i expliqueu com afecta el sentit."]
  ],
  "MOVIMENTS CULTURALS I ARTÍSTICS": [
    ["Art i natura",7,[0,1,2,3],[1,3],"Paisatge, representació i intervenció artística","Documenteu un canvi del paisatge proper amb una sèrie visual comentada."],
    ["Fotografia i cultura visual",8,[4,5,6,7,8],[4,7],"Intercanvis entre llenguatges i creació audiovisual","Convertiu una imatge històrica en una seqüència breu i argumenteu les decisions de muntatge."],
    ["Art, mercat i societat",8,[9,10,11,12,13,14,15,16],[2,6],"Difusió, consum, hibridacions i desigualtats","Investigueu quines veus queden fora d’una programació cultural i proposeu-hi canvis."],
    ["Cos i identitats",8,[17,18,19,20,21],[5,8],"Autorepresentació, gènere i acció col·lectiva","Creeu una acció escènica que qüestioni un estereotip visual."],
    ["Ciutat i espai compartit",7,[22,23,24,25],[3,4],"Arquitectura, vida quotidiana i transformació urbana","Documenteu els usos d’una plaça i imagineu-hi una intervenció cultural accessible."],
    ["Creació digital i autoria",8,[26,27,28,29,30],[7,8],"Nous mitjans, apropiació i drets d’autoria","Produïu una peça audiovisual amb materials propis i fonts reutilitzables acreditades."]
  ],
  "DIBUIX ARTÍSTIC II": [
    ["Dibuix i memòria",7,[0,1,2],[1,2],"Referents contemporanis i retentiva visual","Dibuixeu una escena de memòria i contrasteu-la amb una segona versió del natural."],
    ["Forma i textura",8,[2,3,4],[3,4],"Figura, fons, línia i volum","Resoleu un bodegó treballant primer els buits i després les textures."],
    ["Espai i enquadrament",9,[4,5,6,7],[5,6],"Punt de vista, proporció i geometria natural","Prepareu un quadern de camp amb tres punts de vista d’un mateix espai."],
    ["Llum i taca",8,[5,8,9],[3,7],"Ombrejat, contrast i claus tonals","Representeu un objecte amb dues il·luminacions i expliqueu què en modifica el volum aparent."],
    ["Color i profunditat",9,[9,10,11],[4,8],"Relacions cromàtiques, atmosfera i il·lusió òptica","Transformeu un paisatge variant únicament el color per alterar la profunditat."],
    ["Projecte gràfic personal",9,[1,3,6,11],[7,9],"Experimentació i coherència de la sèrie","Presenteu una sèrie de dibuixos que combini observació i abstracció òptica."]
  ],
  "DIBUIX TÈCNIC APLICAT A LES ARTS PLÀSTIQUES I EL DISSENY II": [
    ["Mòduls i transformacions",8,[0,1,4],[1,2],"Ritme, repetició i il·lusió òptica","Dissenyeu una gelosia modular que canviï de lectura segons el punt de vista."],
    ["Corbes i enllaços",8,[2,5],[1,2],"Còniques, tangències i continuïtat del traç","Construïu el perfil d’una lluminària amb corbes tangents i justifiqueu-ne els enllaços."],
    ["Axonometria i poliedres",9,[3,8,9],[2,3],"Sistemes de representació i estructures volumètriques","Representeu una estructura expositiva formada per mòduls polièdrics."],
    ["Perspectiva i ombres",8,[3,10,11],[2,1],"Cònica frontal i obliqua, llum i volum","Compareu l’ombra d’un aparador en dues perspectives digitals."],
    ["Projecte normalitzat",10,[6,7,8],[3,2],"Plànols, acotació, talls i seccions","Prepareu el dossier de fabricació d’un suport per exposar peces de ceràmica."]
  ],
  "DISSENY": [
    ["Història i cultura del disseny",7,[0,1,2,3],[1,2],"Escoles, funció social i sostenibilitat","Compareu dues versions històriques d’un objecte i relacioneu-les amb les necessitats del moment."],
    ["Disseny de producte",8,[4,5,6,7],[3,4],"Materials, producció i diversitat funcional","Redissenyeu una eina quotidiana perquè es pugui utilitzar amb una sola mà."],
    ["Envasos i prototips",7,[6,7,8,15],[5,6],"Protecció, transport i reducció de material","Proveu dos prototips d’envàs amb el mateix contingut i compareu-ne els residus."],
    ["Disseny d’espais",9,[9,10,11,5],[4,7],"Circulació, ergonomia i accessibilitat","Reorganitzeu una sala de lectura i comproveu els recorreguts sobre el plànol."],
    ["Comunicació gràfica",9,[12,13,14],[3,5],"Tipografia, composició i significat visual","Dissenyeu la senyalització d’una mostra i poseu a prova la llegibilitat."],
    ["Projecte de disseny",10,[1,15,16],[8,9],"Del brífing a la presentació argumentada","Resoleu un encàrrec del centre i documenteu les decisions que separen el primer esbós del prototip."]
  ],
  "FONAMENTS ARTÍSTICS": [
    ["Classicisme i Il·lustració",8,[4,5,6],[1,2],"Estil, proporció i models arquitectònics","Compareu dues façanes i expliqueu com reinterpreten el llenguatge clàssic."],
    ["Romanticisme i escena",8,[7,8,17],[3,4],"Expressió, dansa i espectacle al segle XIX","Prepareu una lectura escènica que relacioni una pintura romàntica amb una peça musical."],
    ["Indústria i arts aplicades",8,[14,15,16,17],[1,3],"Artesania, disseny i reproducció de la imatge","Dissenyeu una pàgina de catàleg que confronti un objecte artesanal i un d’industrial."],
    ["Avantguardes i modernitat",9,[9,10,11],[2,4],"Experimentació formal, música i arquitectura","Traduïu els recursos d’una avantguarda visual a una composició sonora breu."],
    ["Art i ideologia",7,[0,12,13],[3,5],"Propaganda, utopia i crítica social","Compareu dos cartells i expliqueu com busquen implicar l’espectador."],
    ["Pràctiques contemporànies",9,[0,1,2,3],[6,7],"Art digital, sostenibilitat i interdisciplinarietat","Concebeu una instal·lació col·lectiva sobre l’ús de recursos al centre."]
  ],
  "TÈCNIQUES D'EXPRESSIÓ GRAFICOPLÀSTICA": [
    ["Materials i suports",8,[9,10,11],[1,7],"Propietats, impacte i conservació","Prepareu una carta de suports per a una exposició i justifiqueu-ne la selecció."],
    ["Dibuix sec i humit",9,[12,13,14,15,16],[2,3],"Grafit, carbonet, tinta i referents visuals","Interpreteu una mateixa fotografia amb tres tècniques i compareu la qualitat del traç."],
    ["Procediments pictòrics",10,[0,1,2,3,9],[4,8],"Tècniques a l’aigua, pastels, olis i composició","Resoleu un motiu pictòric amb veladures i amb taques opaques i contrasteu els resultats."],
    ["Estampació contemporània",8,[4,5,7],[3,5],"Matriu, repetició i variacions de la imatge","Creeu una sèrie d’estampes i documenteu com canvia cada prova."],
    ["Imatge digital i tècniques mixtes",8,[6,7,8,16],[4,6],"Integració de capes, textures i fonts pròpies","Combineu dibuix i fotografia en una peça digital amb un registre del procés."],
    ["Obra col·lectiva",9,[4,8,10,11],[5,9],"Planificació, muntatge i conservació de la mostra","Organitzeu una exposició amb fitxes tècniques i criteris de conservació per a cada obra."]
  ],
  "ANÀLISI MUSICAL II": [
    ["Formes i escolta analítica",9,[0,1],[1,2],"Estructura, temes i contrast entre períodes","Prepareu una guia d’audició amb marques de temps per reconèixer les seccions d’una obra."],
    ["Variació i desenvolupament",8,[0,1],[2,4],"Transformació de motius i procediments compositius","Creeu dues variacions d’un motiu i expliqueu quins elements n’asseguren la identitat."],
    ["Músiques de tradició oral",7,[1,2],[1,3],"Repertori, transmissió i context cultural","Compareu dues versions d’una melodia tradicional i documenteu-ne les diferències."],
    ["Músiques populars urbanes",8,[2,3],[3,5],"Estil, producció i funció social","Produïu una crítica sonora que relacioni dos temes de dècades diferents."],
    ["Projecte de reinterpretació",7,[0,1,2,3],[4,5],"Anàlisi comparada i creació musical","Elaboreu un arranjament que connecti dos repertoris i defenseu les decisions formals."]
  ],
  "ARTS ESCÈNIQUES II": [
    ["Construcció del personatge",8,[0,1,2,21],[2,3],"Mètodes interpretatius, veu, cos i acció","Assageu una escena amb dues intencions contràries sense modificar el text."],
    ["Crítica i producció cultural",7,[3,4,5,8,9],[1,5],"Tendències escèniques, públics i programació","Elaboreu una crítica d’un espectacle i proposeu com acostar-lo al públic jove."],
    ["Dramatúrgia i espai",8,[6,7,19,20,21,22],[1,2],"Estructures, signes escènics i relació amb el públic","Traslladeu una escena de la sala al pati i expliqueu com en canvia el significat."],
    ["Creació performativa",9,[10,11,12,13,18],[3,4],"Composició, improvisació i llenguatges escènics","Creeu una peça breu que combini moviment, veu i objectes de l’entorn."],
    ["Direcció i assaig",9,[14,15,16,22],[4,5],"Repartiment de funcions i coordinació artística","Organitzeu un pla d’assaigs i reviseu una escena a partir d’una gravació."],
    ["Representació i recepció",9,[3,14,16,17,18],[5,6],"Posada en escena i valoració de l’espectacle","Representeu la peça davant un altre grup i contrasteu la recepció amb la intenció inicial."]
  ],
  "COR I TÈCNICA VOCAL II": [
    ["Tècnica i dicció",8,[9,10,12],[1,3],"Emissió vocal, articulació i fonètica dels textos","Prepareu una versió cantada d’un poema i reviseu la intel·ligibilitat de les paraules."],
    ["Afinació i lectura",9,[1,2,4,11],[2,3],"Lectura a vista, acords i equilibri de veus","Enregistreu una progressió coral i identifiqueu on cal ajustar l’afinació."],
    ["Repertori i estil",8,[0,5,7,12],[1,4],"Agrupacions vocals i criteris interpretatius","Compareu dues versions d’una obra coral i acordeu el fraseig de la vostra."],
    ["Direcció i improvisació",8,[3,6,8],[3,4],"Anacrusi, gest, entrades i variacions","Dirigiu per torns una peça amb canvis de dinàmica i una secció improvisada."],
    ["Projecte coral",9,[0,1,5,6,8],[4,5],"Programa, assaig i interpretació col·lectiva","Prepareu un concert comentat amb una justificació de l’ordre del repertori."]
  ],
  "HISTÒRIA DE LA MÚSICA I DE LA DANSA": [
    ["Dels orígens a l’edat mitjana",7,[0,1,2,3,6,17],[1,2],"Funcions socials, repertoris i espais d’interpretació","Prepareu una audició comparada de música religiosa i profana."],
    ["Renaixement i Barroc",8,[3,7,15,16,18],[2,5],"Partitura, instruments, formes vocals i danses","Reconstruïu el programa musical d’una festa de cort amb fonts de l’època."],
    ["Classicisme i Romanticisme",8,[2,4,6,13,14],[1,3],"Compositors, coreògrafs i transformació de l’espectacle","Compareu dos programes de concert i expliqueu el canvi de públic i estil."],
    ["Escena dels segles XX i XXI",8,[5,8,12],[3,4],"Innovació musical, moviment i pensament escènic","Analitzeu una coreografia contemporània i proposeu una lectura corporal alternativa."],
    ["Patrimoni i tradicions",7,[9,10,11,18],[1,5],"Instruments, transmissió i autoria cultural","Documenteu una dansa de l’entorn amb testimonis i fonts acreditades."],
    ["Mostra historicomusical",9,[5,6,8,19],[4,6],"Interpretació i creació a partir de referents històrics","Presenteu una peça escènica que mostri com canvia un motiu en dues èpoques."]
  ],
  "LITERATURA DRAMÀTICA": [
    ["Text i acció dramàtica",8,[0,1,2,3,7],[1,4],"Estructura, conflicte i personatges","Anoteu una escena i mostreu on canvia l’objectiu de cada personatge."],
    ["De l’obra a l’escenari",8,[4,5,7,8],[1,3],"Espai, signes escènics i recepció","Compareu dues posades en escena del mateix fragment i expliqueu les decisions de direcció."],
    ["Tradició i reescriptura",8,[6,8,9,10,11],[3,5],"Context, intertextualitat i interpretació crítica","Relacioneu una obra clàssica amb una reescriptura actual i defenseu-ne una lectura."],
    ["Laboratori dramatúrgic",8,[6,12,13],[4,5],"Lectura expressiva i creació de diàlegs","Transformeu un monòleg en diàleg i contrasteu-ne l’efecte en una lectura pública."],
    ["Itinerari teatral",7,[14,15,16,17,18,19],[2,5],"Selecció, crítica i recomanació d’obres","Prepareu una cartellera raonada per a un cicle de teatre adreçat a joves."]
  ],
  "SEGONA LLENGUA ESTRANGERA (I i II)": [
    ["Intercanvis i convivència",7,[0,1,2,3,4,5,32],[1,10],"Convencions socials i resolució de malentesos","Prepareu en la segona llengua una reunió d’acollida amb situacions imprevistes."],
    ["Entrevistes i conversa",8,[5,6,7,8,9,10,17],[2,3],"Escolta, preguntes de seguiment i pronunciació","Entrevisteu un estudiant d’intercanvi i sintetitzeu les seves recomanacions."],
    ["Informació per viatjar",8,[6,8,9,10,11,12,13,16],[4,6],"Comparació de fonts i comprensió de textos pràctics","Contrasteu dues ofertes d’estada a l’estranger i expliqueu les condicions menys evidents."],
    ["Escriptura i revisió",9,[10,14,15,16,17,18,29],[5,9],"Correus formals, gramàtica i adequació","Redacteu una candidatura per a una estada i reviseu-la amb una pauta compartida."],
    ["Mediació i contrast lingüístic",8,[3,7,10,25,26,27,28,29,30,31,32],[8,9],"Reformulació, estratègies plurilingües i autoavaluació","Adapteu un reglament per a un grup visitant i expliqueu les decisions de traducció."],
    ["Club de lectura internacional",8,[19,20,21,22,23,24,12],[7,3],"Interpretació i recomanació en la segona llengua","Presenteu una lectura al centre agermanat i modereu una conversa sobre el desenllaç."]
  ],
  "Religió catòlica": [
    ["Vocació i responsabilitat",7,[0,1,2,3,4,5],[1,5],"Decisions personals, llibertat i sentit de la vida","Compareu dos projectes de vida ficticis i argumenteu quins valors orienten les seves decisions."],
    ["Pluralitat i diàleg",7,[6,7,8,9,10],[2,5],"Experiència religiosa, relacions i convivència","Redacteu una proposta de diàleg interreligiós que respecti també les conviccions no religioses."],
    ["Cristianisme i transformació social",8,[11,12,13,14,15],[2,4],"Missatge evangèlic, humanisme i compromís","Relacioneu una iniciativa social contemporània amb un text evangèlic i contrasteu altres motivacions possibles."],
    ["Cultura i transcendència",7,[7,16,17,18],[4,5],"Lectura crítica de símbols i expressions artístiques","Prepareu una exposició virtual amb dues interpretacions d’un símbol cristià."],
    ["Raó i preguntes de sentit",7,[19,20,21],[6,5],"Abast dels mètodes científic i teològic","Prepareu un col·loqui que distingeixi afirmacions contrastables i interpretacions de sentit."],
    ["Justícia i bé comú",9,[22,23,24,25,26,27,28,29],[3,2],"Pensament social cristià i reptes globals","Avalueu dues actuacions davant la desigualtat local i formuleu una proposta de col·laboració."]
  ]
};

// El selector ja ha resolt la versió curricular. Cinc dels set registres
// tenen els mateixos temes en les mateixes posicions. A Empresa canvia
// l’ordre dels blocs. A Llatí el 171/2022 té vuit entrades més de lèxic.
function perfilsBatx2(sheet){
  const name=sheet.names[0];
  const rows=unitatsBatx2[name];
  if(!rows)return;
  if(sheet.normativa!=='Decret 171/2022')return perfilsUnitatsBatx(rows);
  if(name==='EMPRESA I DISSENY DE MODELS DE NEGOCI'){
    const index171=i=>i<11?i:i<17?i+18:i-6;
    return perfilsUnitatsBatx(rows.map(([title,w,sab,...rest])=>
      [title,w,sab.map(index171).sort((a,b)=>a-b),...rest]));
  }
  if(name==='LLATÍ II'){
    const classics=rows.map(([title,w,sab,...rest])=>
      [title,w,sab.map(i=>i<11?i:i+8),...rest]);
    classics.splice(2,0,['Del llatí a les llengües actuals',8,[11,12,13,14,15,16,17,18],[2,1],
      'Evolució fonètica, formació de paraules i llatinismes',
      'Construïu un glossari que expliqui com han evolucionat els mots d’un text llatí en dues llengües romàniques.']);
    return perfilsUnitatsBatx(classics);
  }
  return perfilsUnitatsBatx(rows);
}
