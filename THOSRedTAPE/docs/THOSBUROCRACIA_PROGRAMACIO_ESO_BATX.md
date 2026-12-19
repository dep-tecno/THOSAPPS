# Programació didàctica ESO/BATX — especificació acordada

Estat: **web i generador Word publicats; revisió visual de la web pública i revisió docent del contingut del Word en curs**. Plantilla de referència: `XXX0000 Prog Programació plantilla v3.0 - ESO-BATX.docx`.

## Dada d'origen

La Fitxa d'inici és el document que defineix la identificació i la planificació comuna. La Programació s'inicia obrint el JSON descarregat de la Fitxa i reutilitza les dades ja decidides: centre, docent, etapa, curs, matèria, competències, criteris, sabers, SA, hores, dates i avaluació. En una optativa pròpia del centre, reutilitza també el nom de l'optativa i la matèria mare; la Fitxa ja ha generat una proposta de quatre mesos amb dates orientatives per a les SA. No es tornen a preguntar aquests camps. El flux actual de la Programació té una única sortida: el Word editable. Els ajustos fets a l'assistent s'apliquen al Word de la sessió actual; no es descarrega un segon JSON ni es conserven en recarregar la pàgina. Vegeu `ESQUEMA-PROJECTE-THOSREDTAPE.md`.

## Lectura del JSON per la Programació

- `planificacio.situacions` fixa l’ordre, la durada i les dates. El nombre d’elements és variable, també després d’una fusió. Les relacions entre objectes es resolen pels identificadors.
- Amb `planificacio.organitzacio === "UD"`, cada element és una unitat didàctica. En projectes antics sense aquesta marca es conserva l’organització desada com a SA. Les optatives pròpies tenen quatre mesos i no s’assignen a trimestres.
- Al pas 4 de la Fitxa, la casella «Incloure la SA a la Programació» decideix què passa al camp `repteIntegrat`. El pas 1 de la Programació mostra el recompte i el pas 3 presenta els reptes dins de la UD. El Word els situa a l’inici de la justificació del punt 9. Sense repte, la UD manté tots els seus apartats.
- Per separar diverses SA en una UD fusionada es consulta `fitxa.state.sa` pel mateix `id`. Només s’utilitzen els límits de les propostes marcades si el text coincideix amb `repteIntegrat`. Si no hi ha targetes antigues o no coincideixen, preval el text compartit. Un salt de línia dins d’una SA no crea una altra SA.
- Les SA opcionals no afegeixen hores ni files de seqüenciació. Els objectius, el criteri de cada objectiu i els nivells AS, AN i AE es generen a partir de les competències, els criteris i els sabers de la UD. No hi ha una rúbrica independent per a cada proposta integrada.
- El punt 3 conserva els enunciats íntegres de `curriculum.sabers`. El punt 9 inclou els `contingutsOrigen` de la fusió i admet l’antic `contingutOrigen` quan falta la llista. Els textos d’avaluació i recuperació provenen de `planificacio.avaluacio`.

## Pàgina 3 — Gestió del document

### Versió actual

- En crear la Programació, proposar el professor de la Fitxa com a responsable d'«Actualització realitzada per» i el càrrec «Professor/a».
- Proposar la data de creació, versió `1.0` i modificació «Creació inicial de la programació».
- Deixar revisió i aprovació sense atribuir a ningú mentre no s'hagin fet. Els càrrecs corresponents de la plantilla es poden editar.

### Distribució

Mostrar les tres opcions de la plantilla acordades: «Web pública», «Web de Qualitat» i «Correu electrònic». Les tres apareixen marcades per defecte i el professor pot desmarcar-ne qualsevol.

### Control de versions

- La primera fila proposa la data de creació, versió `1.0`, resum «Creació inicial de la programació» i el professor de la Fitxa.
- Una acció explícita «Nova versió» afegeix una fila amb la nova versió i la descripció dels canvis. Tornar a descarregar el Word no incrementa la versió.
- L'historial s'actualitza durant la sessió i es trasllada al Word. Per reprendre una altra sessió, cal tornar a obrir el JSON de la Fitxa; els canvis fets només a la Programació no es recuperen automàticament.

## Pàgina 4 — 1. Fitxa de la programació

Els quatre camps de la plantilla són «Àmbit», «Matèria», «Nivell» i «Codi de la programació». Si el JSON correspon a una optativa pròpia, la taula Word afegeix la matèria mare i la durada de quatre mesos.

- «Matèria» i «Nivell» provenen de la Fitxa d'inici.
- «Àmbit» es proposa segons la matèria i el professor el pot confirmar o modificar.
- «Codi de la programació» es proposa amb el codi del centre. Per a l'Institut Thos i Codina és `08046748`; ha de continuar sent editable si canvia el centre. No s'ha de confondre amb el codi documental de la Fitxa.

## 2. Competències específiques

La plantilla representa les SA en files i les competències específiques en columnes; una creu indica que es treballa aquella competència a la SA. El nombre de SA i de competències és variable.

- Recuperar del JSON de la Fitxa els títols de les SA, les competències seleccionades i `planificacio.situacions[].competenciaIds`. La Fitxa proposa aquesta relació de manera didàctica i el professor la pot ajustar abans de desar el JSON.
- Construir la taula Word amb una fila per SA i una columna per competència seleccionada. Posar les creus segons `competenciaIds`, sense tornar a fer triar al professor el que ja consta al projecte.
- Si la relació es corregeix a la Programació, actualitzar la dada comuna en memòria i reflectir-la al Word generat. Aquesta pàgina no exporta un JSON nou.
- Mostrar la referència curricular que correspongui al catàleg i a la versió del projecte; no deixar fixa la referència ESO de l'exemple en una Programació de BATX.

## 3. Relació de sabers a cada SA

La plantilla presenta un bloc per SA amb número, títol, durada en hores i els sabers treballats. El nombre de blocs i de sabers per bloc és variable.

- Recuperar del JSON de la Fitxa l'ordre, el títol i les hores de cada SA, així com `planificacio.situacions[].saberIds` i els enunciats corresponents de `curriculum.sabers`.
- Generar un bloc per cada SA, amb els sabers seleccionats en el mateix ordre de la planificació. Conservar l'enunciat curricular desat al projecte; mostrar el nom del bloc curricular quan consti a les dades.
- L'apartat es genera a partir del projecte importat. Qualsevol ajust dels sabers o de les SA durant la sessió afecta el Word generat, però no modifica el JSON d'entrada.

## 4. Seqüenciació

Per a les matèries anuals, la plantilla conté una taula amb les columnes «Trim», «Núm», «Títol de la SA» i «Data Inici (aproximat)». En una optativa pròpia del centre, canviar «Trim» per «Durada» i indicar «4 mesos».

- Generar una fila per cada SA del JSON de la Fitxa, en l'ordre desat, amb el trimestre en les matèries anuals, o «4 mesos» en una optativa, a més del número, el títol i la data d'inici aproximada. El nombre de files és variable.
- Reutilitzar les dates i la unitat temporal revisades a la Fitxa. En una optativa, totes les SA pertanyen a una única proposta de quatre mesos i no es reparteixen entre trimestres; mantenir les dates orientatives generades per la Fitxa. Una modificació a la Programació s'aplica al Word de la sessió actual; no es desa en un JSON nou.

## 5. Avaluació, qualificació i recuperació

La plantilla deixa aquest apartat sense contingut d'exemple. L'assistent ha de mostrar una proposta completa construïda amb les dades d'avaluació de la Fitxa d'inici, perquè el professor l'accepti o la modifiqui.

- Recuperar els instruments de qualificació, els percentatges, el text d'avaluació i les mesures de recuperació del JSON de la Fitxa.
- Redactar l'apartat amb fragments predefinits i les dades desades, sense IA. Presentar de manera clara com s'avalua, com es calcula la qualificació i com es recuperen els aprenentatges, amb els instruments i pesos corresponents.
- Permetre revisar la proposta i afegir text propi. Si es canvien els instruments, els pesos o la recuperació compartits amb la Fitxa, aplicar els canvis al Word de la sessió actual. Validar que els pesos dels instruments actius sumin el 100 %.

## 6. Metodologia i organització

La plantilla deixa aquest apartat sense contingut d'exemple. L'assistent ha de presentar un text complet que combini una base metodològica general amb propostes concretes segons l'etapa, la matèria i les SA del projecte. El professor el pot acceptar o modificar. El text general següent és una redacció revisada del que ha aportat el professor; no és una cita normativa.

### Text general proposat

L'eix del procés educatiu és el desenvolupament de les competències que l'alumnat necessita per participar en la societat, continuar aprenent i resoldre situacions i problemes al llarg de la vida. Per això, fomentem l'**aprenentatge significatiu**: l'alumnat cerca, selecciona, organitza i interpreta informació, construeix explicacions pròpies i aprèn a comunicar-les. També promovem l'**aprenentatge cooperatiu**, basat en la interacció, la responsabilitat individual i l'ajuda mútua per assolir objectius compartits.

En el marc de l'**avaluació formadora**, les accions d'ensenyament i aprenentatge es contextualitzen segons les necessitats del grup. Es treballen especialment la resolució de problemes, la responsabilitat, el treball en equip, l'autonomia, les relacions interpersonals, la iniciativa, la igualtat i el respecte a la diversitat. L'alumnat que presenti dificultats rebrà orientacions, materials, suport i temps per avançar en els aprenentatges; quan correspongui, s'aplicaran els acords del seu pla individualitzat.

Les **situacions d'aprenentatge** incorporen, sempre que sigui possible, contextos reals i fonts autèntiques —notícies, articles, fotografies, audiovisuals i altres materials— per afavorir una lectura crítica i activa de la informació. L'assistent completa aquest marc general amb activitats i formes d'organització adequades a les SA desades al projecte.

### Organització del treball

Les activitats s'organitzen amb diferents agrupaments —treball individual, per parelles i en equip— segons els objectius de cada situació d'aprenentatge. El treball individual permet preparar idees i assumir responsabilitats; el treball compartit permet contrastar-les, distribuir tasques i construir una resposta conjunta. El professorat presenta els objectius, guia el procés, acompanya els equips i facilita moments de posada en comú i de revisió del treball.

En els equips es procurarà combinar perfils diversos, repartir les responsabilitats i evitar agrupacions discriminatòries. La composició i la durada dels grups es poden ajustar a cada activitat i a les necessitats de l'alumnat. Quan sigui pertinent, es poden incorporar reptes o dinàmiques de competició respectuosa, mantenint la cooperació i l'esforç individual.

La menció del pla individualitzat introdueix el suport metodològic; les mesures universals, addicionals i intensives es desenvolupen amb més detall a l'apartat 7, «Inclusió».

Els espais, els equipaments i els recursos concrets corresponen a l'apartat 8 de la plantilla. Per a aquest apartat, conservar com a proposta revisable del centre l'ús de portàtil personal o facilitat pel centre, el Moodle de la matèria i el fòrum. Incorporar també, quan pertoqui, aula ordinària, tallers de Tecnologia, laboratoris, aules d'informàtica i sala d'actes, segons els espais reals confirmats pel centre i les SA seleccionades. El text aportat pel professor sobre els laboratoris de ciències és material de base específic per a l'apartat 8, no un text general aplicable a totes les matèries.

## 7. Inclusió

Conservar el contingut institucional del punt 7 de la plantilla Word. Millorar-ne només la presentació, sense afegir mesures que no constin a la plantilla ni atribuir al centre actuacions no confirmades.

- **Organització i suport general:** introducció sobre mesures i suports universals, addicionals i intensius; anticipació d'objectius i criteris, guiatge docent, formes flexibles de treball i aclariment del vocabulari específic.
- **Avaluació formativa i formadora:** mantenir els paràgrafs de la plantilla sobre autoregulació, autoavaluació, coavaluació, rúbriques, orientacions i bastides de suport.
- **Disseny Universal per a l'Aprenentatge (DUA):** mantenir els paràgrafs de la plantilla sobre flexibilitat de tasques i materials, diversos formats d'informació i varietat de mètodes d'avaluació.

La «Radiografia de la inclusió del nivell» queda al final amb un camp d'enllaç opcional. Si no hi ha URL, el Word mostra «Radiografia de la inclusió del nivell (afegir l’enllaç)» perquè el professor pugui completar-la directament al document, sense inventar cap adreça.

## 8. Espais, equipaments i recursos

La plantilla conté exemples breus sobre disposició de l'aula, portàtil i recursos digitals. L'assistent ha de proposar un apartat complet segons la matèria, les SA i els espais disponibles que el centre hagi confirmat. El professor accepta o modifica la proposta; el Word només esmenta els espais i recursos seleccionats.

### Dades mestres d'espais del centre

Mantenir una llista editable per centre amb nom de l'espai, ús habitual, equipament i condicions d'ús. La llista inicial per revisar a l'Institut Thos i Codina inclou aula ordinària, aula de desdoblament, tallers de Tecnologia, laboratori de física i química, laboratori de biologia i geologia, aules d'informàtica i sala d'actes. L'assistent marca els espais que proposa segons la matèria i les SA; el professor confirma, desmarca o afegeix espais abans de generar la Programació. No cal un inventari exhaustiu del centre per començar.

- **Aula ordinària:** explicacions, debats, planificació, problemes, redacció, dibuix i activitats amb recursos digitals; la disposició de les taules es pot adaptar a cada activitat.
- **Aula de desdoblament:** activitats amb un grup reduït, suport o treball diferenciat, quan la distribució real del grup i la disponibilitat de l'espai ho permetin.
- **Tallers de Tecnologia:** tasques de construcció, muntatge i ús d'eines o materials que requereixen un espai específic. Proposar-los només en SA pertinents.
- **Laboratoris de ciències:** activitats experimentals que requereixen materials, substàncies, instrumental i normes d'ordre i seguretat. Distingir física i química de biologia i geologia. El text de base aportat pel professor descriu aquests dos laboratoris, l'ús de l'aula ordinària per a les activitats teòriques i els armaris tancats per a materials delicats o perillosos; adaptar-lo a la SA i a l'inventari real.
- **Aules d'informàtica:** activitats que necessiten els equips o programes de l'aula, quan el portàtil ordinari no és suficient o no és l'opció triada.
- **Sala d'actes:** presentacions, exposicions i activitats amb públic o amb diversos grups, quan estigui prevista en la SA.

### Recursos transversals

Per a l'Institut Thos i Codina, proposar el portàtil personal o facilitat pel centre i el Moodle de la matèria amb la informació del curs i un fòrum de dubtes. Altres recursos digitals, com Drive, només es mencionen si el professor confirma que els fa servir. Equipament, programari i materials específics es proposen segons la SA i queden editables.

La selecció d'espais i recursos pròpia de la Programació es manté durant la sessió i passa al Word. El Word descriu només els espais i equipaments que el professor ha confirmat per a aquella Programació; la llista inicial del centre no implica que tots s'utilitzin.

## 9. Desenvolupament automàtic de les SA

La plantilla repeteix una taula de desenvolupament per cada SA. Revisar-ne els camps en l'ordre de la taula abans de donar aquest apartat per tancat.

**Regla de tot l'apartat 9:** el professorat no ha de respondre preguntes ni editar les cel·les dins l'assistent. El generador omple automàticament totes les taules amb la matèria, el nivell i les SA del JSON de la Fitxa; els sis vectors són els textos fixos indicats més avall. El professor pot corregir el resultat després en el Word editable. La qualitat del text generat depèn de dades curriculars, correspondències didàctiques i fragments de redacció revisats per matèria i perfil; el generador funciona sense IA. Cal comprovar especialment que competències, criteris i sabers corresponen a la SA i que no s'atribueixen activitats, productes o contextos que no consten a les dades. Les cel·les s'han d'omplir amb el màxim contingut justificat disponible, sense marcadors buits ni textos d'exemple de la plantilla.

El `Document-de-suport_orientacions.docx` orienta la redacció dels objectius i criteris: l'objectiu ha de concretar la CE per a la SA amb **capacitat + saber concret + finalitat**; el criteri ha d'expressar **acció + saber + context**, i el context ha d'indicar condicions observables en què l'alumnat evidenciarà l'aprenentatge. Les CE marcades a la Fitxa han de correspondre a activitats específiques previstes i avaluables: la proposta automàtica de CE és revisable al pas 4 de la Fitxa i no acredita per si sola aquesta correspondència.

Abans de redactar cada fila, valorar la coherència entre la CE, el criteri seleccionat i els sabers de la SA per escollir la millor proposta possible. Un vincle del buidatge ajuda a proposar la correspondència, però no la garanteix. Les relacions dubtoses **no bloquegen el Word**: el generador omple les cel·les amb la millor aproximació i conserva internament la traça de la proposta. El professor, si vol, corregirà objectius, criteris i nivells directament al Word editable. L'assistent no introdueix un pas de validació de correspondències ni canvia d'amagat les CE, els criteris o els sabers seleccionats a la Fitxa.

Les seccions «Desenvolupament de la situació d'aprenentatge» i «Activitats d'aprenentatge i d'avaluació» del document d'orientació queden expressament fora d'aquesta fase per decisió del professor; es tractaran més endavant. La regla acordada per a la cel·la «Activitats d'ensenyament i aprenentatge» de la plantilla actual continua sent l'enllaç al Moodle del curs.

### Primera cel·la: «Situació d'Aprenentatge 1: (Títol):» — acordada

Omplir automàticament el número segons l'ordre i el títol de cada SA desada al JSON de la Fitxa d'inici. Repetir la taula per a totes les SA, sense un nombre fix.

### Segona cel·la: «Justificació:» — acordada

Generar directament al Word una justificació desenvolupada de diversos paràgrafs per a cada SA, aprofitant tota la informació fiable de la Fitxa: títol, contingut d'origen, sabers i competències relacionades, etapa i matèria. Fer servir regles i textos didàctics revisats, sense IA. Explicar el sentit de la SA, els aprenentatges que articula i la seva aplicació quan aquesta consti a les dades. No inventar un context, un producte final o una activitat concreta que el professor no hagi seleccionat o que el perfil revisat no documenti. El professor podrà modificar la redacció al Word editable.

### Estructura del bloc de competències — observada a la plantilla

Per cada competència específica vinculada a una SA, la taula inclou l'enunciat de la competència i un subbloc amb «Objectius d'aprenentatge» (capacitat + saber + finalitat), «Criteris d'avaluació» (acció + saber + context) i tres columnes de nivell: «Assoliment satisfactori», «Assoliment notable» i «Assoliment excel·lent». No n'hi ha prou d'inserir el codi i l'enunciat de les CE: cal omplir també aquest subbloc per a cadascuna. La manera de generar-ne els continguts es revisa cel·la per cel·la.

### «Objectius d'aprenentatge» — acordada

Cada SA ha de tenir **més d'un objectiu d'aprenentatge**. Cada CE seleccionada per a la SA aporta almenys un objectiu; generar-ne tants com calgui perquè **tots els sabers seleccionats de la SA quedin coberts**, sense repeticions artificials. Cada objectiu respon «Què volem que aprengui l'alumnat i per a què?» i és una frase completa amb l'estructura **CAPACITAT + SABER + FINALITAT**. Basar-los en l'enunciat de la competència i els sabers realment vinculats a la SA. Han de concretar què aprendrà a fer l'alumnat i per a què, sense limitar-se a copiar l'enunciat curricular. Quan una correspondència és feble, redactar una proposta aproximada traçable; el professor només la corregeix, si vol, al Word. La manca de sabers, CE o criteris seleccionats és una dada incompleta que l'assistent ha d'indicar abans de generar el document.

**Generació automàtica sense IA:** preparar per a cada matèria i CE peces de redacció revisades que identifiquin capacitats i finalitats a partir del currículum. Agrupar els sabers vinculats a la SA per aprenentatges diferents i disposar d'etiquetes de saber adequades per a una frase d'objectiu. Combinar les peces amb regles gramaticals revisades, comprovar que cada objectiu té capacitat, saber i finalitat, i eliminar duplicats. La relació SA–CE–sabers prové del JSON de la Fitxa; una SA pròpia segueix el mateix procés amb els sabers i les CE que hi consten. Abans de donar cobertura per completa, revisar mostres de totes les matèries i nivells. La simple concatenació dels enunciats curriculars no és suficient.

### «Criteris d'avaluació» i nivells — correspondència acordada

Dins del bloc de **cada competència específica** de la SA, generar **exactament un criteri d'avaluació per cada objectiu d'aprenentatge**. La SA conté diversos objectius, però cap objectiu no acumula diversos criteris. Redactar el criteri com una conducta observable amb l'estructura **ACCIÓ + SABER + CONTEXT**, vinculada a aquell objectiu i traçable als criteris curriculars de la CE. Les cel·les **Assoliment satisfactori (AS), Assoliment notable (AN) i Assoliment excel·lent (AE)** pertanyen al mateix bloc de competència i objectiu: han de quedar alineades amb la parella objectiu–criteri corresponent. Repetir l'estructura per cada objectiu de cada CE, sense una taula global de nivells. La redacció concreta dels descriptors es revisa a continuació.

### Cel·les AS, AN i AE — acordades

Cada bloc de criteri repeteix les capçaleres «Objectius d’aprenentatge», «Assoliment satisfactori», «Assoliment notable» i «Assoliment excel·lent» just abans de la fila de descriptors. Les capçaleres no continuen cap fusió vertical d’un bloc anterior i es mantenen unides a la fila següent en els salts de pàgina. Es conserva la lletra de 9 punts i l’estil blau equilibrat acordat.

Redactar per a cada parella objectiu–criteri tres descriptors d'un **mateix aprenentatge**, amb una progressió observable: **AS** acredita l'acció essencial, si escau amb suport o en un context conegut; **AN** mostra més autonomia, precisió i justificació; **AE** mostra rigor, transferència a situacions noves o de més complexitat i valoració del resultat, quan això és pertinent al criteri. Adaptar les dimensions a l'acció i al saber concrets: no copiar aquestes fórmules genèriques al Word, no afegir aprenentatges aliens a l'objectiu i no presentar els descriptors generats com si fossin text curricular oficial. Generar-los sense IA a partir de patrons de progressió revisats per tipus de criteri i matèria.

### «Vectors» — acordats

Inserir **automàticament i sense adaptacions** aquests sis textos fixos a cada SA. No fer preguntes ni reescriure'ls segons la matèria o el contingut. El professor només els modificarà, si vol, al Word editable.

**1-VECTOR D’APRENENTATGES COMPETENCIALS:** Introdueixo els aprenentatges a partir d’un context concret, una realitat actual, passada o previsible en el futur, en forma de pregunta o problema, que cal comprendre i a la qual cal donar resposta o sobre la qual s’ha d’intervenir. Proposo aprenentatges transferibles que es puguin utilitzar en situacions i contextos diferents. Promoc aprenentatges significatius, que perduren i no s’obliden en el temps o que es recuperen fàcilment. Plantejo reptes i activitats d’aprenentatge i avaluació que faciliten els aprenentatges productius i que no són exclusivament reproductius o repetitius.

**2-VECTOR PERSPECTIVA DE GÈNERE:** Em preocupo que el tracte de noies i nois sigui igualitari. Modulo les intervencions de l’alumnat a l’aula per garantir que tothom participi en igualtat de condicions. Em dirigeixo a l’alumnat amb termes lingüístics lliures d’estereotips i prejudicis pel que fa al gènere. Dono com a vàlides les diverses expressions de gènere i la diversitat afectivosexual que hi ha entre l’alumnat del meu centre.

**3-VECTOR DE LA UNIVERSALITAT DEL CURRÍCULUM:** Reconec la diversitat de tot l’alumnat de l’aula i n’identifico les fortaleses, les capacitats i les habilitats, i dono valor als seus progressos. En la meva gestió d’aula modulo les intervencions per afavorir la participació de tot l’alumnat. Incloc la capacitat de decisió de l’alumnat en el seu itinerari educatiu. Implemento experiències d’aprenentatge significatives per a l’alumnat.

**4-VECTOR QUALITAT DE LES LLENGÜES:** Tinc present, quan planifico les activitats d’aula, que cal treballar totes les destreses de la competència en comunicació lingüística i de la competència plurilingüe. Quan imparteixo una àrea o matèria d’un àmbit curricular no lingüístic, tinc consciència de la dimensió lingüística que implica i propicio oportunitats per tal que l’alumnat en posin en pràctica el llenguatge acadèmic específic, oralment o per escrit.

**5-VECTOR DE LA CIUTADANIA DEMOCRÀTICA, CRÍTICA I COMPROMESA I AMB CONSCIÈNCIA GLOBAL:** Organitzo la gestió d’aula de forma que l’alumnat tingui un paper rellevant en la presa de decisions i que afavoreixi la participació de tothom en la vida de l’aula i del centre. Treballo temàtiques en què hi hagi una progressió de la mirada local cap a la global, o a la inversa, a partir de situacions que exigeixen un abordatge integral.

**6-VECTOR BENESTAR EMOCIONAL:** Pel que fa al clima i la gestió del grup, faig ús d’estratègies comunicatives no violentes que permeten que el missatge arribi a tothom. Creo espais d’expressió grupal en què l’alumnat pot compartir opinions i emocions amb els companys i companyes.

### «Activitats d'ensenyament i aprenentatge» — acordades

En aquest camp de cada SA, inserir un **enllaç clicable al Moodle del curs**. L'adreça del Moodle es configura una sola vegada entre les dades generals de la Programació i es reutilitza automàticament en totes les SA; no es pregunta ni es modifica dins del punt 9. No inventar un enllaç ni generar una llista d'activitats que el professor no ha proporcionat. Si no s'ha indicat cap URL, el Word mostra «Enllaç al Moodle del curs (afegir l’enllaç)» perquè el professor la pugui completar allí.

## 10. Bibliografia web i documentació de referència

Conservar les referències pertinents que ja hi ha a la plantilla: currículum, situacions d'aprenentatge, DUA, mesures i suports i sis vectors. Afegir les referències desades al JSON de la Fitxa i les fonts addicionals que s'hagin utilitzat efectivament per generar la Programació, si hi falten. Mostrar títols i enllaços clicables quan constin, eliminar duplicats i no inventar fonts.

Adaptar les referències curriculars a l'etapa i la versió del projecte: en una Programació de BATX no mantenir la referència d'ESO de la plantilla. No incloure «Buidatge Currículum Ed. Bàsica – ESO (Jordi Roura Canet i Marissa Mitjà Farrerós)» a la bibliografia final, segons la correcció ja acordada per a la Fitxa d'inici.

## Estat de la implementació

Les regles dels apartats 1–10 estan definides. L'exportació/importació del JSON compartit està implementada a la Fitxa i validada visualment pel professor. Les peces estructurals del catàleg didàctic s'han preparat per a totes les matèries a `THOSRedTAPE/programacio-peces.json`; les reparacions editorials de les fonts truncades queden identificades a `AUDITORIA-PECES-DIDACTIQUES.md` sense alterar els enunciats originals.

La **fase 2, de preparació de propostes didàctiques sense IA, queda completada amb el criteri acordat de correcció posterior al Word**. El motor de referència `programacio-motor-didactic.py` genera més d'un objectiu per SA, cobreix els sabers seleccionats i associa un criteri amb AS, AN i AE a cada objectiu. Les proves estructurals i els casos artificials amb dades insuficients consten a `REVISIO-COBERTURA-DIDACTICA.md`. Les correspondències aproximades no es presenten com a oficials ni com a redaccions revisades una per una. `THOSRedTAPE/programacio-relacions-curades.json` conserva preferències editorials i redaccions revisades per millorar propostes concretes.

La web `THOSRedTAPE/programacio.html` importa el JSON de la Fitxa i, al pas final, descarrega només un DOCX editable. `THOSRedTAPE/programacio-motor.js` aplica les peces i les relacions curades al navegador. `THOSRedTAPE/programacio-word.js` genera els deu apartats amb la portada, l'índex amb enllaços interns, els recursos i el peu de la plantilla local. Els punts 6 i 7 comencen en pàgina nova; el punt 9 és horitzontal, usa lletra de 9 punts a les taules i separa cada SA i els seus vectors en pàgines noves; el punt 10 torna a vertical. `node provar-programacio.cjs` comprova els 725 perfils ESO/BATX i `node provar-programacio-ui.cjs` comprova la descàrrega i l'estructura del Word amb dues SA. S'ha revisat una mostra generada amb Microsoft Word. La revisió visual de la web pública i la revisió docent del contingut del Word continuen a càrrec del professor.
