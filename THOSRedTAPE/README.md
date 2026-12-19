# THOSRedTAPE · Fitxa d'inici

La portada és `index.html`; el tràmit Fitxa d'inici és `fitxa-inici.html` i la Programació anual és `programacio.html`. El fitxer `../fitxa-inici.html` només redirigeix a l'entrada de la Fitxa. Els altres `fitxa-*.js` de l'arrel del projecte són prototips històrics i no formen part de la publicació.

## Revisió de la Fitxa i dels tràmits vinculats

Al pas 4, cada targeta mostra el resum que arribarà al Word sota els selectors de sabers i competències. Canviar la selecció actualitza el text. Les propostes d’ESO disposen de títols vinculats a la combinació de sabers. Quan es modifica la tria, es prioritzen els conceptes encara marcats del resum més proper. Els títols desats pel docent es mantenen.

Als passos 4 i 7 el recompte distingeix els sabers triats als continguts, els afegits directament a una SA o UD i els que queden disponibles al catàleg. Cada enunciat es compta una vegada. Per exemple, amb tota la proposta de 1r de Tecnologia i Digitalització s’assignen els 20 sabers triats i en queden 7 disponibles al bloc pluriennal.

- Cada SA o UD necessita sabers i competències actives amb criteris. Si només hi ha un saber, una competència i un criteri, l’assistent indica com ampliar la tria perquè la Programació pugui generar dos objectius. «Desa projecte» continua permetent desar un esborrany.
- Al pas 7, «Vista prèvia del Word» s’obre a demanda. Representa la portada, els apartats i les taules del mateix XML que s’inclou al DOCX. La paginació, les capçaleres, els peus i l’índex automàtic depenen del processador de textos.
- El JSON conserva el format v1. Els tres tràmits reconeixen la versió de la còpia curricular i avisen quan un projecte és anterior a aquest canvi. La Fitxa compara el catàleg instal·lat amb la còpia del projecte i conserva la còpia en recuperar-lo.

### Contrast d’Educació en Valors Cívics i Ètics de 4t

S’han contrastat els 44 sabers amb la secció de Valors del [currículum d’ESO de XTEC](https://xtec.gencat.cat/ca/curriculum/eso/curriculum-175-2022/). Els vuit enunciats finals sobre gestió emocional, convivència i igualtat en l’activitat física també apareixen a la [pàgina 11 del document de la matèria](https://xtec.gencat.cat/web/.content/curriculum/eso/curriculum-175-2022/Educacio-en-Valors-Civics-i-Etics.pdf#page=11). Es conserven tot i la coincidència amb Educació Física. Els reptes de Valors els contextualitzen en el respecte i la prevenció de la discriminació.

### Comprovacions abans de publicar

L’[informe intern de cobertura](tests/COBERTURA.md) es genera amb dades de prova locals. Inclou el pla anual i el quadrimestral per a cada combinació de matèria i nivell d’ESO, i les variants de Batxillerat per curs acadèmic. Les correspondències pendents es compten i la confirmació se simula només durant la prova.

Des de l’arrel del repositori, amb Node.js 22 o superior, `node THOSRedTAPE/tests/verificar.cjs` comprova la Fitxa, la versió i recuperació del JSON, els objectius i nivells de la Programació i la temporització del Seguiment. No requereix xarxa, navegador ni dades d’alumnat. Si canvien les propostes, `node THOSRedTAPE/tests/verificar.cjs --informe` regenera l’informe perquè es pugui revisar el canvi.

Per publicar una revisió exclusiva de THOSRedTAPE, `node THOSRedTAPE/tests/publicar.cjs --publica` torna a executar les proves abans d’enviar el commit de main a origin. Sense l’opció `--publica` només verifica la revisió. Un `git push` directe no executa aquest control.

## Dades i funcionament

- `fitxa-cataleg-eso.js` conté els sabers i les competències del buidatge curricular. `fitxa-orientacions-eso.js` conté les propostes per cursos extretes dels nou PDF locals. Les orientacions no substitueixen el currículum oficial.
- `fitxa-cataleg-religio.js` incorpora Religió catòlica a ESO i Batxillerat amb les competències, els criteris i els sabers dels annexos III i IV de la Resolució BOE-A-2022-10452, traduïts al català. Les propostes de continguts s’agrupen pels blocs curriculars oficials; no hi ha orientacions específiques per curs en PDF per a aquesta matèria.
- El manifest `orientacionsESOManifest` inclou la versió de l'estructura, el SHA-256 de cada PDF, i els recomptes de continguts, essencials i subtemes per curs. Les matèries i cursos sense PDF específic conserven el catàleg general; Música de 3r n'és un exemple.
- La Fitxa mostra primer els continguts del curs, agrupats per blocs i subtemes. Es poden consultar altres cursos i afegir continguts propis.
- Les correspondències de Tecnologia i Digitalització estan curades. Per a les altres matèries es calcula una coincidència textual determinista, amb puntuació i estat `textual`, `aproximada` o `sense-coincidencia`. Si no hi ha coincidència suficient, no es marca cap saber automàtic i el professor ha de revisar la SA abans de continuar. Aquestes correspondències encara no equivalen a una revisió didàctica de cada matèria.
- El pas 4 permet fusionar SA sense perdre els continguts d'origen, les competències, els sabers ni les hores. El projecte JSON conserva aquestes dades i la Fitxa es pot recuperar més tard.
- Al pas 4, les SA es poden reordenar arrossegant el botó ⠿ de cada targeta amb ratolí o pantalla tàctil. També es poden moure amb les fletxes del teclat des del mateix botó o amb «Pujar» i «Baixar». Es conserven les seleccions de fusió i els desplegables oberts; l’ordre es desa al JSON i es reutilitza al Word i en la seqüenciació. Les dates fixades manualment continuen requerint la revisió del pas 5.
- A l'ESO, el selector inclou l'optativa pròpia del centre. El docent indica el nom i tria la matèria mare; el curs ja seleccionat identifica l'alumnat. La proposta de quatre mesos lectius (17 setmanes) i les dates orientatives de les SA es generen automàticament. Les dates de cada SA es poden ajustar al pas 5.
- La Programació anual importa el mateix JSON i hi reutilitza la matèria mare, les competències, els sabers, la durada de quatre mesos i les SA amb les seves dates. En una optativa, el Word indica la durada i manté les dates de cada SA sense distribuir-les en trimestres.

Tot el procés d'ús funciona localment al navegador, sense backend ni IA.

## Proposta inicial de SA a l’ESO

En una Fitxa nova, al pas 4, el docent tria continguts o selecciona els del curs amb un botó. Pot concretar els sabers abans de demanar la proposta. L’ESO treballa directament amb SA i conserva un sol conjunt de targetes.

| Tipus de matèria | Proposta inicial | Distribució |
| --- | ---: | --- |
| Anual | 6 SA | 2 al primer trimestre, 2 al segon i 2 al tercer |
| Optativa de centre quadrimestral | 4 SA | Una seqüència de quatre mesos, sense trimestres |

- `fitxa-sa-eso.js` parteix dels subtemes seleccionats, agrupa continguts afins i desglossa els blocs més amplis. Amb una tria molt curta, un mateix saber pot aparèixer en diversos reptes. Les propostes són editables i mantenen els avisos de correspondències pendents.
- Les hores es reparteixen en nombres enters després de restar el marge. Amb 63 h anuals, cada trimestre comença amb una SA d’11 h i una de 10 h. Amb 33 h quadrimestrals, el repartiment inicial és de 9, 8, 8 i 8 h.
- El docent pot editar, reordenar, afegir, eliminar o fusionar SA. Les fusions sumen les hores i conserven els continguts, sabers i competències. Tornar al pas 4 o recuperar el JSON manté la planificació. Si el docent ha editat les SA i canvia la selecció inicial, l’assistent demana confirmació abans de substituir-les.
- Els JSON antics amb SA ja creades conserven el seu pla. Per obtenir la nova proposta inicial es pot començar una Fitxa nova. Batxillerat manté les UD i les SA opcionals.

### Punt 3 de la Fitxa d’ESO · Relació de sabers a cada SA

El Word conserva l’encapçalament de la plantilla i dedica un paràgraf a cada SA. El títol i les hores van en negreta, seguits d’un resum breu per a l’alumnat. Per exemple, a Tecnologia i Digitalització de 1r, quan es treballen els materials i les eines, s’hi llegeix «Propietats dels materials, ús segur de les eines, tècniques de fabricació i impacte ambiental».

- `fitxa-sabers-eso.js` relaciona els enunciats oficials amb conceptes breus i inclou resums redactats per a les seleccions inicials de les matèries anuals i les optatives quadrimestrals. El títol, el número de SA i l’ordre dels sabers no intervenen en la cerca.
- Si la selecció és diferent, el generador combina fins a quatre conceptes dels sabers marcats. En fusionar SA, `summaryGroups` conserva els grups d’índexs d’origen a l’estat de la Fitxa per donar prioritat a un concepte de cadascuna. Els projectes antics funcionen sense aquest camp. Sense sabers seleccionats s’indica «Sabers pendents de concretar».
- Els resums només es fan servir a la Fitxa. El JSON conserva els enunciats curriculars complets per a la Programació i el Seguiment.

## Lectura del JSON per la Programació

- `planificacio.situacions` fixa l’ordre, la durada i les dates. El nombre d’elements és variable, també després d’una fusió. Les relacions entre objectes es resolen pels identificadors.
- Amb `planificacio.organitzacio === "UD"`, cada element és una unitat didàctica. En projectes antics sense aquesta marca es conserva l’organització desada com a SA. Les optatives pròpies tenen quatre mesos i no s’assignen a trimestres.
- Al pas 4 de la Fitxa, la casella «Incloure la SA a la Programació» decideix què passa al camp `repteIntegrat`. El pas 1 de la Programació mostra el recompte i el pas 3 presenta els reptes dins de la UD. El Word els situa a l’inici de la justificació del punt 9. Sense repte, la UD manté tots els seus apartats.
- Per separar diverses SA en una UD fusionada es consulta `fitxa.state.sa` pel mateix `id`. Només s’utilitzen els límits de les propostes marcades si el text coincideix amb `repteIntegrat`. Si no hi ha targetes antigues o no coincideixen, preval el text compartit. Un salt de línia dins d’una SA no crea una altra SA.
- Les SA opcionals no afegeixen hores ni files de seqüenciació. Els objectius, el criteri de cada objectiu i els nivells AS, AN i AE es generen a partir de les competències, els criteris i els sabers de la UD. No hi ha una rúbrica independent per a cada proposta integrada.
- El punt 3 conserva els enunciats íntegres de `curriculum.sabers`. El punt 9 inclou els `contingutsOrigen` de la fusió i admet l’antic `contingutOrigen` quan falta la llista. Els textos d’avaluació i recuperació provenen de `planificacio.avaluacio`.

## Unitats de 1r de Batxillerat

La Fitxa nova ofereix 248 unitats didàctiques per a les 42 matèries de primer. Al pas 4 es poden seleccionar totes les UD d’una matèria o triar-ne una part. Les hores es distribueixen en nombres enters segons el pes de cada unitat. En canviar la selecció o el temps disponible, es conserven les durades manuals i les hores de les unitats fusionades.

Cada UD inclou una proposta de SA editable, desmarcada d’entrada. La Programació desenvolupa totes les unitats i només imprimeix els reptes que s’han seleccionat. El punt 3 de la Fitxa conserva el títol oficial i presenta un resum per a l’alumnat. Si es modifiquen els sabers, el resum es calcula a partir de la selecció. El Seguiment recupera l’ordre, les hores, els identificadors i les referències curriculars del JSON.

Les propostes de `fitxa-unitats-batx1.js` i `fitxa-unitats-tei.js` són decisions didàctiques editables. Els enunciats curriculars provenen dels catàlegs locals de Batxillerat i Religió. Si se’n modifica l’ordre, cal revisar els índexs de sabers de les unitats. Els projectes anteriors es recuperen amb la planificació desada. Per veure les propostes noves, inicia una Fitxa nova.

## Unitats de 2n de Batxillerat

Les 34 matèries del catàleg local de segon tenen propostes a `fitxa-unitats-batx2.js`. En una Fitxa nova, el pas 4 ofereix les UD amb els sabers i les competències vinculats. Com a primer, cada SA és opcional i es pot modificar. Els JSON antics mantenen les seves propostes i seleccions.

- **Curs acadèmic.** El selector aplica la versió curricular que correspon al curs segons els catàlegs instal·lats. El 2026–2027 hi ha 236 UD i 951 entrades de sabers. El 2027–2028 hi ha 235 UD i 943 entrades. La diferència és la unitat addicional de lèxic de Llatí II. Si un canvi de curs implica substituir una planificació per canvi de versió, l’assistent en demana confirmació.
- **Pas 2.** Es proposen 30 setmanes lectives ajustables i 3 hores de marge. La casella «Reservar una setmana final per al repàs o les PAU» està desmarcada d’entrada. Si es marca, les hores d’una setmana s’afegeixen al marge total i es descompten una sola vegada de les hores disponibles.
- **Pas 5.** Els trimestres parteixen d’una proporció orientativa d’11, 11 i 8 setmanes. La reserva de repàs redueix el pes del tercer trimestre. Les dates es poden adaptar al calendari del centre.

## Religió catòlica a la Programació

La Programació admet el JSON de Religió catòlica de 1r–4t d’ESO i 1r–2n de Batxillerat, també quan és la matèria mare d’una optativa d’ESO. Reutilitza les competències, els criteris i els sabers del catàleg `fitxa-cataleg-religio.js`, amb la font BOE conservada al projecte i a la bibliografia del Word. Els tres registres curriculars aporten nou perfils de contingut a `programacio-peces.js`.

Les relacions de Religió entre criteris i sabers es proposen per coincidència textual; no tenen encara redacció editorial revisada. Es genera una proposta editable al Word amb més d’un objectiu per SA, tots els sabers seleccionats coberts i un criteri amb AS, AN i AE per objectiu.

Per regenerar les peces didàctiques de totes les matèries, cal Python i Node.js. `llegir_cataleg_religio.py` avalua el catàleg local de Religió amb Node.js només durant la preparació; la web no necessita aquest procés ni cap servidor:

```powershell
python preparar-peces-didactiques.py
node provar-programacio.cjs
node provar-programacio-ui.cjs
node provar-programacio-religio.cjs
```

## Avaluació i seguiment d’assignatura per grup

El tràmit és `seguiment.html` i s’obre des de la targeta corresponent de `index.html`. Requereix el JSON de la Fitxa d’inici i el full de notes `.xlsx`. L’Excel ha de correspondre a un únic grup i tenir una sola pestanya. Les columnes A–G i les files de dades es conserven. Els fitxers amb més d’una pestanya es rebutgen i es genera un únic Word, sense lot ni ZIP. El JSON determina si les notes s’interpreten com a ESO o Batxillerat.

El pas 1 resumeix la planificació del JSON. El pas 3 conserva l’ordre de les SA o UD, el trimestre, les dates i les hores programades. Per a les optatives de centre indica la matèria mare i els quatre mesos. Les SA integrades seleccionades es poden desplegar dins de cada UD. Al punt 4 del Word, la mateixa fila recull la unitat i els reptes corresponents, sense duplicar hores. El docent introdueix les hores reals o confirma les previstes. Al punt 5, cada canvi queda associat a l’identificador de la SA o UD escollida.

L’Excel es llegeix a la memòria del navegador. La previsualització mostra agregats, no noms ni qualificacions individuals. El docent revisa el mapatge i els recomptes, i decideix si inclou el llistat de no assoliment al punt 9. No s’envien dades personals a cap servidor ni es desen en persistència local.

El punt 7 valora el resultat final del grup respecte dels objectius de 70% d’aprovats i 30% de destacats: taula amb distància en punts percentuals, gràfica amb els objectius marcats, cobertura de les dades i distribució final. A Batxillerat també mostra mitjana, mediana i nombre de notes finals vàlides de l’Excel. A ESO es mantenen les categories sense conversió numèrica. Les gràfiques de temporització, evolució trimestral i objectius es mostren exclusivament al Word; els passos 3 i 6 del web conserven les taules i els camps de revisió.

## Manteniment

Els PDF originals es guarden localment a `../Orientacions curriculras per cursos` i no són necessaris per executar la web. Per regenerar les dades, posa els nou PDF en aquesta carpeta i instal·la Python amb `pypdf` i `scikit-learn`:

```powershell
python -m pip install pypdf scikit-learn
python THOSRedTAPE/preparar-orientacions-eso.py
python THOSRedTAPE/preparar-orientacions-eso.py --check
node proves-json/verificar-orientacions.cjs
```

La regeneració és determinista. `--check` falla si els PDF, l'extractor o el catàleg generat deixen de coincidir. Abans de publicar una actualització, cal revisar els canvis en els subtemes i les correspondències, executar aquestes comprovacions i mantenir els identificadors de projecte JSON compatibles.

## Límit de cobertura

La carpeta de fonts disponible conté orientacions de Tecnologia i Digitalització, Biologia i Geologia, Física i Química, Matemàtiques, Música, Educació Física, Llengües, Llengües Estrangeres i Geografia i Història. Els PDF de Llengües i de Llengües Estrangeres serveixen per a diversos selectors de matèria. Les altres matèries de l'ESO continuen amb el catàleg general fins que tinguin una font per curs revisada.
