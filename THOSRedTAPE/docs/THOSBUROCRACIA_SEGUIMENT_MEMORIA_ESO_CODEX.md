# THOSBUROCRÀCIA — Document 02: Seguiment de les matèries per grup (ESO i Batxillerat)
## Especificació funcional i tècnica per a Codex

**Abast vigent (03/12/2026): un JSON de la Fitxa d’inici, un Excel d’un únic grup amb una sola pestanya i un únic Word. El punt 7 valora aquest grup respecte dels objectius, sense comparacions entre grups ni Global.**

**Font canònica local:** `1202RG021ESO1006_Seguiment_TEC1A.docx` (plantilla facilitada com a `Plantilla_Seguiment_TEC1A.docx`), plantilla institucional **v1.4, revisió 14/07/2023**, de tres pàgines.
**Nom real dins la plantilla:** «Avaluació i seguiment d’assignatura per grup».
**Finalitat:** automatitzar el seguiment i la valoració final de cada **grup i matèria**; és el document que en aquest projecte anomenem informalment «memòria». **No canviar-ne el títol oficial** ni convertir-lo en una memòria anual genèrica.

## 1. Regla de producte

**L’aplicació proposa; el professor accepta o modifica.** Utilitzar el mateix **Smart Guided Wizard** de la Fitxa d’inici: targetes de proposta ja emplenades, accions «Acceptar i continuar», «Modificar», «Restablir proposta» i «Enrere». Els controls detallats només apareixen en editar. Evitar formularis buits i preguntes redundants.

Sense IA, sense backend, sense pujar documents, sense persistència remota. Processament al navegador i descàrrega de Word editable. Reutilitzar dades introduïdes en la Fitxa d’inici **mitjançant el seu JSON carregat localment**; no afirmar que existeix un emmagatzematge automàtic.

**Gràfiques:** exclusives del Word als apartats 4, 6 i 7. Els passos 3 i 6 del web mostren taules i controls, sense gràfiques.

**Vocabulari del Word:** el text generat no ha de contenir la paraula «Excel». Les etiquetes i les notes estadístiques parlen de l’alumnat i les notes finals del grup: «Alumnat total», «Amb nota final vàlida», «Sense nota final», «Nota final no interpretable», «Mitjana de la nota final» i «Mediana de la nota final». Es conserva el mateix càlcul i la distinció entre notes individuals i recomptes revisats.

## 2. Estructura exacta de la plantilla (11 apartats)

**1. Dades del seguiment de la programació.** Departament, curs acadèmic, grup, matèria i professor. És obligatori carregar el **JSON de la Fitxa d’inici** i un **Excel d’un únic grup, amb una sola pestanya**. Proposar departament, curs acadèmic, matèria i professor a partir del JSON i el grup a partir del nom de l’única pestanya. El docent revisa les dades proposades. Es genera un únic Word editable. Rebutjar els Excel amb més d’una pestanya abans de llegir les files; el professor ha de separar els grups en fitxers diferents. No hi ha selecció múltiple ni generació en lot o ZIP.

El mateix document Word i el mateix formulari serveixen per a ESO i Batxillerat; canvia la interpretació de les notes segons l’etapa del JSON de la Fitxa d’inici. Cada Excel representa una matèria i un únic grup, amb una sola pestanya i les mateixes columnes i files de la plantilla comuna.

**2. PI que s’han realitzat.** Enllaç obligatori a la carpeta de Diversitat del grup. El docent introdueix l’enllaç i el Word mostra l’etiqueta «Carpeta de Diversitat del grup» i, a sota, l’adreça completa visible com a hiperenllaç blau i subratllat. Mantenir l’etiqueta amb l’adreça a la mateixa pàgina. Si falta l’enllaç, el Full de seguiment del grup queda pendent i es bloqueja la descàrrega del Word.

**3. Adaptacions metodològiques.** Fer servir un text estàndard comú per a tots els professors i grups d’ESO i Batxillerat, sense emplenar aquest apartat grup per grup.

El Word incorpora els paràgrafs següents:

> Les adaptacions metodològiques tenen com a finalitat facilitar la participació de l’alumnat i l’accés als aprenentatges de la matèria. Segons les necessitats educatives del grup i les orientacions del centre, es poden presentar les instruccions pas a pas, oferir exemples resolts i suports visuals, dividir les tasques complexes en fases i ajustar el temps disponible per fer-les. També es poden facilitar guies, esquemes o materials de consulta que ajudin l’alumnat a organitzar-se i treballar amb més autonomia.
>
> L’organització de l’aula pot combinar el treball individual, per parelles i en grups flexibles, amb moments de suport docent i de treball autònom. Les comprovacions breus de comprensió i el retorn durant les activitats permeten detectar dificultats i ajustar els suports a mesura que l’alumnat progressa. Quan escau, es poden oferir diferents formats perquè l’alumnat mostri el que ha après, d’acord amb els criteris d’avaluació aplicables.

>
> Quan un alumne o alumna té un pla de suport individualitzat (PI) amb mesures curriculars, la planificació de la matèria pren com a referència els aprenentatges prioritzats i els criteris d’avaluació recollits al seu pla. Sempre que sigui possible, es treballa a partir de les mateixes situacions d’aprenentatge que el grup, amb les adaptacions que preveu el PI en les tasques, els materials, els suports o el grau de complexitat. El professorat recull evidències del progrés a través de les activitats i les produccions de l’alumne, les valora segons els criteris establerts al seu PI i comparteix el seguiment amb l’equip docent per ajustar els suports quan calgui.

**4. Temporització.** El títol i l’inici de la taula han d’anar sempre en una pàgina nova del Word. Taula original: `Unitat didàctica | Hores programades | Hores realitzades | Observacions`. La plantilla diu que la informació programada **s’obté de la programació**. Proposar les SA/unitats i les hores previstes disponibles al JSON de la Fitxa d’inici; les hores realitzades han de ser **aportades o confirmades** pel professor, mai inventades. Proposar «igual que programades» com a acció explícita, no com a fet. Calcular diferència i totals, amb avisos.

El pas 1 resumeix la planificació i el pas 3 en mostra les files en l’ordre del JSON. El punt 4 del Word conserva les quatre columnes de la plantilla. La primera cel·la indica SA o UD, número, títol, trimestre i inici previst. En optatives de centre s’indiquen quatre mesos en lloc del trimestre i al punt 1 també consten la matèria mare i les dates disponibles. La planificació del JSON és independent de les columnes de qualificacions del full de notes.

Cada UD inclou només les SA integrades seleccionades, amb el text exportat per la Fitxa. Si hi ha diverses propostes en una UD fusionada es numeren dins de la mateixa cel·la. Cap d’aquestes propostes afegeix hores, files ni barres al gràfic. El canvi del punt 5 es vincula a la mateixa SA o UD per identificador.

**Gràfica del punt 4.** Sota la taula, afegir dues barres horitzontals per unitat o SA: hores programades en gris i hores realitzades en verd fosc, sobre fons blanc. Mostrar les hores al costat de les barres i la diferència per unitat amb signe positiu o negatiu, o «Igual». Les hores que falten s’indiquen com a pendents i no es dibuixen com a zeros. Incloure un resum dels totals programat i realitzat i la diferència total; un total incomplet queda pendent. Fer servir una escala comuna en hores per a totes les unitats del grup. Si hi ha moltes unitats, repartir les figures en blocs de fins a sis files per conservar la mida del text. Mostrar la gràfica només al Word. Al pas 3 del web, conservar la taula, els totals, els camps i la confirmació d’hores; no dibuixar-hi ni actualitzar-hi gràfiques.

**5. Modificacions a la temporització.** Si hi ha canvis, el docent els registra per unitat o situació d’aprenentatge (o com a canvi general) i tria **un únic motiu** de les targetes predefinides o n’escriu un de personalitzat. No demanar una descripció separada del canvi, data de reunió, acord ni referència d’acta. Si no hi ha modificacions, oferir declaració de no modificacions perquè el professor la confirmi.

Motius disponibles per seleccionar-ne un:

- Festius, dies de lliure disposició o canvis en el calendari escolar.
- Sortides, activitats de centre o altres activitats que coincideixen amb les sessions de la matèria.
- Sessions afectades per absències, substitucions o canvis d’horari.
- Indisponibilitat d’espais, materials o equipaments, o incidències tècniques.
- Més temps necessari per consolidar aprenentatges o reforçar continguts previs.
- Reordenació de les unitats o ajust de la durada de les activitats i dels projectes.
- Motiu personalitzat, amb un camp de text que només apareix quan se selecciona aquesta opció.

Una diferència d’hores activa la revisió. El Word recull la unitat (si s’ha indicat) i l’únic motiu que el docent hagi seleccionat o escrit.


**6. Índex d’aprovats.** Començar sempre en una pàgina nova del Word. Taula estadística del grup corresponent a cada Word. Les files dels trimestres i la final es calculen a partir de les columnes D, E, F i G de la pestanya del grup, amb revisió docent. La taula d’ESO té les files `1r Trimestre`, `2n Trimestre`, `3r Trimestre`, `Final`, `Grup després extraordinària` i columnes `Avaluació`, `Total d’alumnat`, `NA`, `AS`, `Destacats AN + AE`, `% Aprovats`, `% Destacats`. El docent pot corregir els recomptes importats. A Batxillerat, classificar les notes numèriques per a cada avaluació com a no assolides si són inferiors a 5, aprovades si són iguals o superiors a 5 i inferiors a 8, i destacades si són iguals o superiors a 8. Calcular els percentatges d’aprovats i destacats amb aquests recomptes, sense aplicar-hi les categories NA, AS, AN i AE pròpies de l’ESO. La taula de Batxillerat mostra el total d’alumnat, no aprovats (<5), aprovats (5 ≤ nota < 8), destacats (nota ≥ 8), % d’aprovats i % de destacats. Càlcul i verificació a ESO:
- `destacats = AN + AE` quan es disposa de desglossament, o valor agregat explícit;
- `aprovats = AS + AN + AE`;
- `% aprovats = 100 * aprovats / total`;
- `% destacats = 100 * destacats / total`;
- `NA + AS + AN + AE = total` si es faciliten totes les categories.
- Tractar total zero com a «sense dades», no divisió per zero.
- Si l’origen de dades distingeix absent/no avaluat/baixes, **no forçar** aquestes categories a NA: cal reconciliació explícita amb el recompte oficial.
- No deduir l’avaluació extraordinària quan no n’hi hagi.

- Afegir sota la taula una gràfica de tendència pròpia del grup. Eix horitzontal: 1r, 2n i 3r trimestre. Eix vertical: percentatge d’alumnat, de 0% a 100%. A ESO, dibuixar dues línies, % aprovats i % destacats, amb línies horitzontals de referència discontínues al 70% i al 30%, respectivament. A Batxillerat, dibuixar les línies d’aprovats (nota igual o superior a 5) i de destacats (nota igual o superior a 8), amb referències discontínues al 70% i al 30%, respectivament.
- Mostrar el resultat de Final de la columna G en un resum separat al costat o sota la gràfica. No unir-lo amb la tendència trimestral ni representar-lo com un quart trimestre. Conservar la taula estadística com a referència dels recomptes exactes.
- Al Word, exportar una versió de la gràfica preparada per a paper: fons blanc explícit, textos foscos, aprovats en verd fosc i destacats en blau, llegenda i etiquetes dels llindars del 70% i del 30%. No reutilitzar els colors clars de la interfície fosca. Incloure un títol abans de la figura i conservar la proporció i una amplada llegible dins dels marges. Si no hi ha dades trimestrals vàlides, indicar-ho a la figura sense inventar punts ni zeros.
- Si falta un resultat trimestral, deixar un buit a la línia. El total zero es mostra com a «sense dades» i no es dibuixa com a 0%.

**7. Nivells d’acceptació i objectius.** Començar sempre en una pàgina nova del Word. Valorar exclusivament el grup del seguiment respecte dels objectius del document: 70% d’aprovats i 30% de destacats, tant a ESO com a Batxillerat. Mostrar una taula amb dues files, «Alumnat aprovat» i «Alumnat destacat», i les columnes `Indicador | Resultat final | Objectiu | Distància a l’objectiu | Valoració`. Calcular la distància en punts percentuals respecte del llindar, amb signe. Indicar «Assolit» o «Cal millorar» segons el percentatge sense arrodonir. Si el resultat està pendent o no hi ha dades, indicar-ho sense zeros ni valoracions inventades. No hi ha comparacions amb altres grups ni fila Global. Quan un indicador queda per sota del seu objectiu, requerir motius confirmats pel docent, valoració i proposta de millora per al curs vinent abans de generar el Word.

**Gràfica del punt 7.** Representar dues barres horitzontals amb el percentatge final del grup: aprovats en verd fosc i destacats en blau, sobre fons blanc i amb escala comuna de 0% a 100%. Cada barra té una marca discontínua del seu objectiu (70% o 30%), percentatge, distància i estat. La gràfica usa les mateixes dades revisades de la taula. Mostrar la gràfica només al Word. Al pas 6 del web, conservar les taules d’objectius, cobertura, distribució i els camps de valoració, sense cap gràfica. No dibuixar com a zero els resultats pendents o inexistents. Conservar les proporcions al DOCX.

**Estadístiques complementàries del punt 7.** Mostrar la cobertura de l’Excel: alumnat total importat, notes finals vàlides, notes finals buides, notes finals no interpretables i percentatge de cobertura. Distingir el total avaluat del recompte revisat, que pot haver estat corregit pel docent. Afegir la distribució final del recompte revisat amb nombre i percentatge: NA, AS, AN i AE a ESO; no aprovats (<5), aprovats (5 ≤ nota < 8) i destacats (nota ≥ 8) a Batxillerat. A Batxillerat, afegir mitjana, mediana i nombre de notes vàlides utilitzades, calculades només sobre les notes finals numèriques vàlides (0–10) de l’Excel. Excloure notes buides o no interpretables; les correccions manuals dels recomptes no canvien les notes individuals ni aquestes estadístiques. Si no hi ha notes vàlides, indicar «Sense dades». A ESO no es calculen mitjanes ni medianes i no es converteixen les categories a números.

Motius seleccionables:
- Temps efectiu insuficient per treballar o consolidar els aprenentatges, si les dades de temporització ho avalen.
- Dificultats amb els aprenentatges previs necessaris.
- Diferències importants en els nivells inicials o en els ritmes d’aprenentatge del grup.
- Complexitat dels continguts o de les activitats proposades.
- Interrupcions del calendari o de les sessions lectives.
- Assistència irregular del grup.
- Cal ajustar les estratègies metodològiques, els suports o els recursos disponibles.
- Cal revisar l’alineació entre les activitats, els criteris i els instruments d’avaluació.
- Les dades disponibles no permeten identificar una causa concreta.
- Altres motius, amb un camp de text lliure.

Les opcions són orientatives i el docent les confirma o modifica. Es poden proposar esquelets de redacció basats només en els motius seleccionats i les dades verificades, sempre pendents de revisió docent.

**8. Anotacions pel curs vinent.** Mostrar una llista comuna de propostes que el docent pot seleccionar, editar i confirmar per al Word del grup. Es poden destacar com a suggeriments les opcions relacionades amb diferències de temporització o indicadors constatats, sense presentar-les com a decisions preses.

Opcions seleccionables:
- Revisar la distribució del temps entre les unitats o situacions d’aprenentatge.
- Reservar més temps per a les unitats que han necessitat més hores per consolidar els aprenentatges.
- Ajustar la temporització de les unitats amb diferències entre les hores previstes i les realitzades.
- Revisar l’ordre o la seqüència de les unitats i situacions d’aprenentatge.
- Reforçar aprenentatges previs relacionats amb els resultats observats.
- Incorporar activitats de pràctica guiada, exemples resolts i bastides progressives.
- Preveure comprovacions intermèdies i retorn formatiu durant les unitats.
- Revisar l’alineació entre les activitats, els criteris i els instruments d’avaluació.
- Revisar els materials, els recursos, els espais o els equipaments quan les observacions del curs n’hagin registrat incidències.
- Altres anotacions, amb un camp de text lliure.

Cap opció no queda seleccionada per defecte. Si no hi ha dades contextuals, mostrar les opcions com a suggeriments. Només s’inclouen al Word les propostes seleccionades i confirmades pel docent.

**9. Llistat d’alumnes que no assoleixen.** Generar automàticament el llistat a partir de l’única pestanya del grup de l’Excel, sense tornar a introduir manualment els noms. Llegir Nom (columna B), Cognoms (columna C) i nota final (columna G, «Total del curs»). A ESO, incloure com a proposta l’alumnat amb el codi NA només després que el docent hagi confirmat el mapatge de les qualificacions. A Batxillerat, incloure l’alumnat amb nota final inferior a 5. Les cel·les finals buides, absents o amb codis no confirmats queden pendents de revisió i no es classifiquen automàticament com a no assoliment. Presentar els noms en format «Nom Cognoms», permetre revisar i editar el llistat i oferir al docent l’opció d’incloure’l o ometre’l del Word. **Dades personals sensibles en context educatiu:** processar només en memòria al dispositiu; no persistir, enviar a servidors, incorporar a analítica ni posar a URL. Oferir mode sense noms per a la previsualització.

**10. Propostes de modificació.** Conservar la introducció institucional sobre l’ús de les propostes i el seu debat i consens en reunió de Departament. Mostrar els tres subapartats per separat al Word. Cada subapartat té una llista de propostes seleccionables i un camp «Altres» amb text lliure. Les opcions apareixen desmarcades, es poden editar i només s’inclouen al Word després que el docent les confirmi com a propostes per valorar al Departament. Les propostes no es presenten com a decisions acordades. Buidar el text i les dades d’exemple de la plantilla.

**10.1 Modificacions a la programació**
- Ajustar les hores previstes d’unitats o situacions d’aprenentatge segons les diferències de temporització confirmades.
- Revisar l’ordre o la seqüència de les unitats i situacions d’aprenentatge.
- Revisar l’abast i la distribució dels continguts previstos al llarg del curs.
- Reorganitzar o agrupar activitats i situacions d’aprenentatge.
- Revisar l’alineació de la programació amb els criteris i les activitats d’avaluació.
- Altres modificacions a la programació, amb text lliure.

**10.2 Canvis metodològics**
- Incorporar més pràctica guiada i exemples resolts.
- Presentar les instruccions per passos i dividir les tasques complexes en fases.
- Combinar el treball individual, per parelles i en grups flexibles.
- Ajustar els ritmes de treball i preveure més temps per a determinades activitats.
- Incorporar comprovacions intermèdies i retorn formatiu.
- Ampliar els suports visuals, les guies, els esquemes o els materials de consulta.
- Altres canvis metodològics, amb text lliure.

**10.3 Propostes de millora**
- Reforçar aprenentatges previs relacionats amb les dificultats observades.
- Preveure activitats de repàs i consolidació durant el curs.
- Revisar les activitats i els instruments d’avaluació en relació amb els criteris aplicats.
- Fer seguiment periòdic dels indicadors per valorar els ajustos proposats.
- Revisar la disponibilitat de materials, espais o equipaments quan se n’hagin registrat incidències.
- Altres propostes de millora, amb text lliure.

**11. Altres Observacions.** Camp de text lliure perquè el professor escrigui les observacions que consideri oportunes. Deixar-lo en blanc per defecte, sense cap frase preomplerta. El professor pot deixar-lo buit.

## 3. Flux visual proposat (7 passos)

1. **Identificació**: carregar el JSON de la Fitxa d’inici i l’Excel d’un grup amb una sola pestanya; revisar departament, curs, grup, matèria i professor.
2. **Seguiment pedagògic**: enllaç obligatori a la carpeta de Diversitat del grup i visualització del text estàndard d’adaptacions metodològiques.
3. **Temporització**: taula d’unitats/SA, hores previstes, hores reals i diferències.
4. **Canvis de temporització**: unitat afectada i selecció d’un únic motiu de la llista o introducció d’un motiu personalitzat; també es pot confirmar l’absència de canvis.
5. **Resultats trimestrals**: importació o introducció de recomptes, càlcul de percentatges i avisos.
6. **Valoració final**: objectius del grup i distància als llindars 70/30, cobertura de dades, distribució final i estadístiques numèriques de Batxillerat; anotacions, llistat de no assoliment i propostes dels punts 10.1–10.3.
7. **Revisió i Word**: vista prèvia, errors, confirmació i descàrrega.

Cada pas mostra la **proposta automàtica** i permet modificar-la; les propostes són deterministes, no generació amb IA.

## 4. Importació de notes i integració amb altres documents


Per preparar el Full de seguiment cal carregar localment el JSON de la Fitxa d’inici i un Excel de notes (.xlsx) d’un únic grup i una sola pestanya. Les columnes A–G i l’estructura de files no canvien. El docent pot revisar i corregir els recomptes agregats.

### Plantilla Excel comuna

Cada Excel correspon a **una matèria i un únic grup**, amb **una sola pestanya** que identifica el grup. L’assistent prepara un únic Word editable. El JSON aporta les dades comunes i les hores programades. El docent aporta o confirma les hores realitzades, l’enllaç de Diversitat, els motius, les observacions i les valoracions del grup.

| Columna | Capçalera |
|---|---|
| A | Número |
| B | Nom |
| C | Cognoms |
| D | 1R TRIMESTRE |
| E | 2N TRIMESTRE |
| F | 3R TRIMESTRE |
| G | Total del curs |

Tots els professors fan servir les mateixes columnes i el mateix ordre a l’única pestanya de cada Excel. El generador reconeix les capçaleres i tolera els espais sobrants. El docent revisa les columnes detectades i la previsualització dels agregats abans de confirmar la importació. Si hi ha cel·les buides o codis no classificats, els percentatges queden pendents fins que el docent reconcilia i confirma els recomptes oficials. Els valors buits, desconeguts, d’absència o de baixa es mostren separadament perquè es puguin reconciliar amb el recompte oficial. L’avaluació extraordinària es pot introduir manualment.

### Còmput segons l’etapa

- **ESO.** L’Excel d’exemple conté NA, AS, AN i AE. El generador proposa associar aquests codis amb les categories homònimes i requereix confirmació abans de comptar-los. Són aprovats AS, AN i AE. Són destacats AN i AE.
- **Batxillerat.** Una nota numèrica igual o superior a 5 compta com a aprovada i una nota igual o superior a 8 com a destacada. S’hi apliquen els llindars del document de 70% d’aprovats i 30% de destacats. El Word institucional és compartit. Les etiquetes i els indicadors de les dues taules s’adapten a l’etapa.

La **Fitxa d’inici és l’únic origen del JSON**. Pot aportar identificació, SA i hores previstes. La resta de dades les aporta o confirma el docent. L’Excel es processa exclusivament en memòria i les dades personals queden al dispositiu.

## 5. Motor de propostes sense IA

Els noms i les notes individuals de l’Excel no apareixen al xat ni als registres de diagnòstic. El fitxer i les dades d’alumnat es processen localment a la memòria del navegador i només passen al Word local si el professor decideix incloure el llistat del punt 9.

Tres fonts:
1. **Plantilla institucional**: apartats, taules i llindars.
2. **Dades verificades**: identificació, planificació, recomptes i hores reals.
3. **Biblioteca de textos curats**: formulacions condicionals, sempre revisables.

Exemples de regles:
- Si `horesRealitzades < horesProgramades`, proposar «La unitat X ha disposat de Y hores menys de les previstes», **sense inventar el motiu**.
- Si `%Aprovats < 70`, destacar «Per sota del nivell d’acceptació (70%)» i obrir camp de justificació.
- Si `%Destacats < 30`, destacar «Per sota del nivell d’acceptació (30%)» i obrir camp de proposta de millora.
- Si `horesRealitzades == horesProgramades`, proposar «S’ha respectat la temporització prevista», pendent de confirmació.
- Si falten dades, mostrar «Pendent de completar», no valors 0 ni frases afirmatives falses.

## 6. Generació Word

**Adaptació documentada de la plantilla:** la plantilla visible conté una taula d’indicadors. L’especificació funcional en demana dues: es conserva la taula del punt 6 per al grup i s’incorpora al punt 7 una taula dels resultats finals del grup respecte dels objectius, amb la seva gràfica i les estadístiques complementàries. La plantilla mostra llindars 90%/40%; el formulari i els Word generats han d’aplicar els llindars acordats en aquesta especificació, 70%/30%, tant a ESO com a Batxillerat. La taula del punt 6 adapta les categories a l’etapa i afegeix la gràfica trimestral; la nota Final queda en una fila de la taula i en un resum separat, mai com un quart trimestre de la gràfica. S’eliminen tots els textos i les dades d’exemple, però es conserven la identitat gràfica, les capçaleres, els peus i els camps de paginació dinàmics. El peu conserva el codi, la versió i la data; l’etapa s’hi mostra com a ESO o Batx segons el JSON.

Conservar el **DOCX institucional original** com a plantilla canònica: títol, numeració, ordre 1–11, subapartats 10.1–10.3, les dues taules d’indicadors, les tres pàgines de referència i el peu `plantilla 1202RG021… ESO v1.4 revisió: 14/07/2023`. No inventar una portada ni substituir la identitat gràfica.

Requisits:
- Word editable i taules dinàmiques per grups/unitats/avaluacions.
- Conservar estils, marges, capçalera/peu i paginació tant com sigui possible.
- Evitar títols orfes, files tallades, taules solapades i pàgines en blanc.
- Si el contingut creix, **acceptar més de tres pàgines**: el `1/3`, `2/3`, `3/3` original no s’ha de mantenir com a numeració falsa. Utilitzar camps de pàgina dinàmics o un sistema coherent.
- Aplicar un salt de pàgina abans del títol del punt 4, «Temporització», en tots els documents. Mantenir el títol amb l’inici de la taula.
- Aplicar també un salt de pàgina abans dels títols dels punts 6, «Índex d’aprovats», i 7, «Nivells d’acceptació i objectius», en tots els documents.
- No reutilitzar mecànicament els salts de pàgina de la Fitxa d’inici: són documents diferents.

**Maquetació del generador (revisió del 02/12/2026).** Conservar el format A4 vertical, els marges, la capçalera institucional, els logotips, el peu i la numeració dinàmica de la plantilla. Aplicar Arial 11 al cos, títols jerarquitzats i alineació esquerra, sense els sagnats ni la justificació heretats. Les taules ocupen exactament l’amplada útil de la pàgina: a temporització es prioritzen la unitat i les observacions; a resultats es reserva espai per a les etiquetes de l’etapa. Capçaleres repetides a cada pàgina, nombres centrats, dades sense negreta heretada de la capçalera i files de total diferenciades. Evitar alçades de fila fixes; permetre la continuació dels textos llargs. Mantenir cada títol amb el contingut següent i aplicar sempre pàgina nova als apartats 4, 6 i 7. La gràfica respecta l’amplada útil i conserva la proporció. Les correccions al generador encara requereixen revisió visual en Word: l’entorn actual no inclou el LibreOffice necessari per renderitzar-les localment.
- Validar primer un prototip que editi la plantilla real; comprovar llicències del motor DOCX i mòduls de taules.
- Descarregar `.docx` localment.

## 7. Model de dades orientatiu

**Ajust moderat d’espais (02/12/2026).** Marge superior del cos d’uns 3,2 cm i posició de la capçalera a uns 1,5 cm de la vora superior. Espai abans dels apartats principals de 18 punts i dels subapartats de 12 punts; després dels títols, 9 punts. Conservar els salts de pàgina dels apartats 4, 6 i 7. No afegir paràgrafs buits per separar blocs.

**Presentació del Word.** Mostrar les dades d’identificació en una taula compacta de camp i valor, amb etiquetes diferenciades. Separar visualment els apartats principals amb un filet discret i espais regulars. Aplicar files alternes suaus a les taules llargues i reservar un tractament propi per a les capçaleres i els totals. Acompanyar la gràfica del punt 6 amb un títol i el resum de la nota final a sota. Aquest ajust de presentació conserva la capçalera institucional, l’ordre dels apartats i els salts obligatoris dels punts 4, 6 i 7.

```ts
type Categoria = { na: number; as: number; an: number; ae: number };
type Resultat = {
  grup: string; avaluacio: "T1"|"T2"|"T3"|"FINAL"|"EXTRA";
  total: number; categories: Categoria | null;
  destacatsAgregats?: number; aprovatsAgregats?: number;
};
type Temporitzacio = {
  id: string; unitat: string; horesProgramades: number;
  horesRealitzades?: number; observacions: string;
};
type SeguimentESO = {
  departament: string; cursAcademic: string; grup: string;
  materia: string; professor: string;
  carpetaDiversitatUrl: string;
  temporitzacio: Temporitzacio[];
  modificacions: {unitat?:string; motiu:string}[];
  resultats: Resultat[];
  anotacionsCursVinent: string;
  alumnesNoAssolits: string[];
  modificacionsProgramacio: string;
  canvisMetodologics: string;
  propostesMillora: string;
  altresObservacions: string;
};
```

Separar **dades introduïdes**, **valors calculats**, **propostes** i **text confirmat**. No calcular percentatges amb cadenes ni arrodonir abans de fer comparacions.

## 8. Validacions i proves

**Integritat de notes:** cap recompte negatiu; recomptes enters; suma de categories compatible amb el total; percentatges 0–100; evitar divisió per zero; gestió de dades absents; objectius individuals del grup, distàncies en punts percentuals i estadístiques numèriques basades en notes vàlides.

**Integritat temporal:** hores no negatives, diferències calculades, cap dada real inventada; avisos de discrepàncies.

**Enllaç de Diversitat.** Requerir l’enllaç de cada grup abans de generar-ne el Word. L’assistent tracta l’enllaç com una referència al Word.

**Integritat pedagògica:** no afirmar PI, adaptacions, acords, causes o millores com a fets si només són suggeriments. No substituir la confirmació humana per un botó de «generar» automàtic.

**Proves mínimes:**
- 20 alumnes: NA=4, AS=8, AN=6, AE=2 → 80% aprovats i 40% destacats.
- 20 alumnes: NA=8, AS=8, AN=3, AE=1 → 60% aprovats i 20% destacats; dos avisos i petició de valoració.
- Grup amb 50% d’aprovats: distància a l’objectiu de 70% = −20 punts percentuals; valoració «Cal millorar».
- Excel amb dues pestanyes: rebutjat abans d’importar les files.
- Batxillerat, notes finals 2, 5, 8 i 10: mitjana 6,25 i mediana 6,5. Les notes buides o fora de 0–10 no entren en el càlcul.
- 0 alumnes → percentatge «sense dades».
- Hores 9 previstes / 7 reals → diferència -2; no inventar motiu.
- Diverses unitats, un grup, textos llargs i llista d’alumnes → DOCX sense retallades.
- Fitxer generat obre a Word i conserva tots els apartats.
- Sense peticions de xarxa amb dades de l’usuari.

## 9. Implementació per fases per a Codex

1. Inspeccionar el repositori real i **la plantilla original**; mapar tots els camps, taules i peus.
2. Fer prova de generació DOCX fidel a la plantilla, amb una fila de temporització i una d’indicadors.
3. Reutilitzar components del Wizard i motor documental de la Fitxa d’inici.
4. Construir model de dades, càlculs d’indicadors i validacions.
5. Implementar els 7 passos guiats amb propostes editables i dades en memòria.
6. Exportar Word i provar casos límit i regressió visual.
7. Documentar decisions, limitacions i proves locals.

**Regla permanent:** Codex **no** ha d’obrir navegador ni verificar GitHub Pages ni `tecno-apps.cat`; la verificació pública la fa exclusivament l’usuari. Implementar i informar breument.

## 10. Criteris d’acceptació

El professor pot crear el seguiment d’un grup amb dades ja conegudes, importar o introduir resultats, obtenir percentatges i avisos automàtics, revisar propostes de valoració, editar-les i descarregar un Word institucional fidel. No s’inventen dades de seguiment, acords ni conclusions. Tot funciona sense IA ni backend.

**Fitxers que Codex necessita:** aquesta especificació, `1202RG021ESO1006_Seguiment_TEC1A.docx` i `Plantilla notes exemple.xlsx`. El Word institucional és la font de veritat per a estructura i format; l’Excel fixa les capçaleres i l’ordre de les columnes d’alumnat i notes.
