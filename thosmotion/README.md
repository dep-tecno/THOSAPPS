# THOSMOTION

Simulador didàctic amb motor ideal, manovella manual, eixos, suports, transmissions i mecanismes de transformació. L’APP i tots els seus recursos són dins `thosmotion/`; `../thosmotion.html` conserva l’entrada pública i carrega `index.html`. No necessita dependències ni servidor per a l’ús local.

## Model

Coordenades del món en mm, X cap a la dreta i Y cap avall. Angles en radians, positius en sentit antihorari. El renderer inverteix l'angle SVG. Radi primitiu = mòdul × dents / 2. Contacte admès dins de 0,6 mm; snap dins de 9 mm. Motors i engranatges poden muntar-se coaxialment sobre un eix; tots els components del mateix eix comparteixen velocitat i sentit. Dos engranatges es connecten per contacte exterior amb mòdul igual.

La manovella manual es connecta a un eix o component rotatiu pel centre. Amb la simulació pausada, arrossegar-ne la nansa modifica l'angle i el propaga pel graf cinemàtic; la posició angular es conserva al projecte.

El suport o punt fix s'ajusta al centre d'un eix o component rotatiu i representa la seva unió al bastidor. La connexió és estructural: es desa i es revalida geomètricament, però no transmet moviment entre components.

Les politges defineixen el diàmetre en mm. La corretja oberta conserva el sentit; la creuada l'inverteix. El solver ideal aplica `n1 × D1 = n2 × D2`, sense lliscament. Les corretges són connexions serialitzades explícites i es poden crear entre dues politges separades: selecciona la primera, activa el tipus de corretja i clica la segona.

Els pinyons de cadena defineixen el nombre de dents i el pas en mm. Una cadena només pot unir dos pinyons del mateix pas que no se superposin. El solver ideal conserva el sentit i aplica `n1 × Z1 = n2 × Z2`. La cadena és una connexió serialitzada explícita que es conserva quan es mouen els pinyons mentre continuïn separats i compatibles.

Les rodes de fricció defineixen el diàmetre en mm i es connecten automàticament per contacte tangent. El solver ideal ignora el lliscament, inverteix el sentit i aplica `n2 = −n1 × D1 / D2`. Separar-les o fer-les interferir elimina el contacte.

El cargol sense fi defineix el nombre d'entrades i el mòdul; la corona defineix les dents i el mateix mòdul. El solver ideal aplica `n_corona = n_cargol × entrades / dents`. La connexió és explícita i es manté mentre les dues peces siguin compatibles i no se superposin.

La cremallera horitzontal es connecta a un engranatge del mateix mòdul quan la seva línia primitiva queda a una distància igual al radi primitiu. El solver transforma la velocitat angular en lineal amb `v = ω × r`; el signe depèn de si la cremallera és damunt o sota el pinyó. El moviment lineal s'expressa en mm/s i s'anima com una translació.

La biela-manovella és un conjunt funcional connectable a motor o eix. El radi de la manovella `R` i la longitud de la biela `L` són editables amb `L > R`. La corredera segueix la geometria ideal `x = R cos θ + √(L² − R² sin² θ)` i la cursa total és `2R`.

La lleva-seguidor utilitza una lleva circular excèntrica connectable a motor o eix. El radi base `R` i l'excentricitat `e` són editables amb `e ≤ R`. El seguidor vertical té un alçament ideal entre `0` i `2e`.

La biblioteca de components ocupa un panell dret plegable, agrupat per famílies. En seleccionar una peça, el mateix panell mostra les propietats contextuals; «← Components» torna al catàleg. En pantalles estretes el panell se superposa al llenç.

La barra superior agrupa els instruments en quatre icones amb submenús: rotació (tacòmetre i comptador de voltes), angle (mesurador angular), moviment lineal (velocitat i desplaçament) i temps (cronòmetre). Cal seleccionar un component compatible abans d’afegir una mesura, excepte el cronòmetre. Les lectures s’actualitzen en targetes compactes superposades al llenç que es poden arrossegar des de qualsevol zona lliure de botons sense moure el mecanisme. Cada família té una forma pròpia: circular per a rotació, falca per a angle, rectangular allargada per a moviment lineal i silueta de cronòmetre per a temps. El projecte lliure conserva les targetes, les posicions i els zeros de mesura.

«Traça de moviment» registra fins a 800 mostres per recorregut i dibuixa una línia semitransparent darrere del mecanisme. Permet seguir el passador o la corredera de la biela-manovella, un punt de la cremallera i l’extrem del seguidor de la lleva. El menú permet aturar o reprendre el registre, canviar els colors i esborrar totes les traces. El projecte lliure conserva els punts, el color i l’estat del registre.

Els exemples `Traça · biela-manovella` i `Traça · cremallera i lleva` carreguen els mecanismes amb les traces ja activades. Només cal prémer ▶: el primer compara el recorregut circular del passador amb el lineal de la corredera; el segon compara els desplaçaments lineals de la cremallera i del seguidor de la lleva.

«Exporta PNG» genera una imatge a doble resolució de la vista actual del llenç. Inclou el muntatge, les traces, les dades visibles i les formes dels instruments, però omet els botons de zero i tancament perquè la captura quedi neta.

## Noves famílies de components

La biblioteca incorpora vuit conjunts o components, cadascun amb un exemple al selector, al mateix nivell que els exemples anteriors:

| Família | Model i límits |
|---|---|
| Engranatge interior | Corona i engranatge recte del mateix mòdul; distància de centres `rCorona − rPinyó` i relació positiva `n2/n1 = Z1/Z2`. La corona ha de tenir més dents. El perfil és simplificat i no analitza interferències industrials de dentat. |
| Engranatge cònic | Parell amb mòdul igual, un eix a 0° i l’altre a 90°, i relació per dents; connexió per contacte en una projecció didàctica 2D. Els signes representen la convenció angular del model. No és un model geomètric 3D. |
| Quatre barres | Conjunt manovella-biela-balancí amb dos pivots fixos. La intersecció de dues circumferències determina l’articulació de sortida i conserva les quatre longituds. Exigeix volta completa de la manovella sense punts singulars; dimensions impossibles bloquegen només el conjunt connectat. |
| Palanca | Barra rígida amb fulcre, braços d’entrada i sortida editables. Relació de desplaçaments verticals `−braçSortida/braçEntrada` i avantatge mecànic ideal recíproc. L’exemple s’acciona arrossegant la nansa de la manovella manual. |
| Politja fixa | Conjunt amb torn ideal d’entrada i un tram portant: alçament de càrrega igual a la corda recollida, avantatge ideal 1. |
| Politja mòbil | Conjunt amb torn i politja mòbil; dos trams portants: la càrrega recorre la meitat de la corda recollida, avantatge ideal 2. |
| Polispast | Entre dues i quatre parelles de politges: `N = 2 × parelles`, càrrega `s/N`, avantatge ideal `N`. El nombre de politges dibuixades correspon a les parelles. |
| Diferencial simplificat | Entrada i dues sortides internes amb repartiment imposat: `nA = nEntrada × factorA`, `nB = nEntrada × (2 − factorA)`, amb factor entre 0 i 2. Conserva `(nA+nB)/2 = nEntrada`. No resol el repartiment segons càrregues i no permet connectar externament les dues sortides. |

Les politges d’elevació utilitzen corda ideal inextensible i un torn de radi `R` que recull `s = Rθ`. La separació inicial situa la càrrega; és un model de relacions sense topalls de recorregut, pesos, tensions ni col·lisions. Els exemples giren lentament i cal pausar o reiniciar en arribar a l’extrem de la representació. La politja de transmissió ja existent continua disponible a la família «Transmissió».

El menú de rotació afegeix tacòmetres per a les sortides A/B del diferencial i per al balancí de quatre barres; el menú d’angle permet mesurar el balancí respecte de la posició inicial o posar-lo a zero. Els instruments lineals mostren el desplaçament vertical del punt mig de la biela, l’extrem de sortida de la palanca i la càrrega de les politges. La traça permet seguir el punt mig de la biela, l’articulació del balancí, l’extrem de la palanca o la càrrega.

`families.js` registra les definicions, propietats, geometries i dibuixos de les noves famílies. Els projectes JSON anteriors continuen sent vàlids; les noves connexions interiors i còniques es revaliden amb les mateixes regles de contacte que el solver.

Referències de les relacions ideals: [engranatges interiors, KHK](https://khkgears.net/pdf/internal-tech.pdf) i [cinemàtica de quatre barres, Mechanical Reference](https://www.mechref.org/dyn/four_bar_linkages_applications/). El solver comprova les longituds geomètriques del conjunt concret, a més de les relacions de transmissió.

## Cargol-femella, trinquet, creu de Malta i tren planetari

Els quatre conjunts de `drives.js` admeten un motor, un eix o una manovella al centre de l’entrada. La sortida es pot mesurar i traçar dins del conjunt. No té connector extern. El selector conserva els 24 exemples anteriors i incorpora quatre muntatges amb una targeta de mesura inicial.

| Mecanisme | Què es pot observar |
|---|---|
| Cargol-femella | L’avanç per volta és el pas multiplicat pel nombre d’entrades. Amb un pas de 4 mm, una entrada i 60 rpm, la femella avança 4 mm/s. El gir invers canvia el signe. La guia no té topalls. |
| Trinquet | Una manovella i una guia ranurada fan oscil·lar la palanca. La roda suma només el recorregut d’avanç i queda retinguda durant el retorn. Una volta completa en qualsevol sentit fa avançar una dent. Amb 12 dents el pas és de 30°. El model ideal ignora el joc de les ungles. |
| Creu de Malta | El passador entra i surt de les ranures amb velocitat angular de sortida nul·la als extrems. Una volta produeix un pas de signe contrari de 360° dividits pel nombre de ranures. Entre passos la creu queda quieta. |
| Tren planetari | El solar és l’entrada i el portasatèl·lits és la sortida. Amb corona fixa, Zc = Zs + 2 Zp i nSortida = nSolar × Zs / (Zs + Zc). El dibuix ajusta l’escala i utilitza tres satèl·lits equidistants si Zs + Zc és múltiple de tres, o dos en cas contrari. |

El tacòmetre i el mesurador angular generals indiquen l’entrada. Tria «Velocitat de sortida» o «Angle de sortida» per mesurar la roda del trinquet, la creu o el portasatèl·lits. Per a la femella fes servir els instruments lineals. Les traces d’aquests conjunts es dibuixen per sobre de les peces. L’angle de la roda del trinquet accionada manualment es desa a `rotation` del trinquet. L’avanç durant la simulació amb motor és temporal i es descarta en reiniciar.

## Feedback, instruments i avisos

Durant l’arrossegament, el feedback ressalta les dues peces implicades i indica contacte correcte, ajust possible, interferència o mòdul incompatible. Les toleràncies són les mateixes que al snap. En preparar una corretja, cadena o connexió cargol-corona, passar el ratolí sobre la segona peça mostra si es pot connectar i què cal corregir.

El botó ⇄ activa les fletxes de rotació i moviment lineal instantani. Les fletxes de la corredera i del seguidor canvien de sentit amb el moviment alternatiu i desapareixen en els punts de velocitat zero. Un conjunt bloquejat no mostra fletxes de moviment. Les propietats i el hover identifiquen conductor o conduït respecte de la font, inclosa la manovella manual.

Els avisos del panell dret expliquen els conjunts sense font activa, motors desactivats i conflictes. Un petit símbol ! o × identifica les peces afectades. Clicar repetidament un avís selecciona les peces del seu conjunt. Els altres conjunts poden continuar funcionant. Les ajudes són temporals i no canvien el JSON del projecte; les fletxes visibles s’inclouen al PNG.

`education.js` concentra la lògica de feedback, rols i sentits de les ajudes, separada del solver. Executa `node --test thosmotion/solver.test.cjs thosmotion/education.test.cjs` per comprovar els dos blocs.

`model.js`: biblioteca, unitats i validació; `connections.js`: geometria, snap i revalidació; `solver.js`: graf, propagació i conflictes; `renderer.js`: SVG i fases de les dents; `app.js`: interacció, historial, persistència i animació.

El solver es recalcula en editar; l'animació només integra les velocitats amb requestAnimationFrame. Cada conjunt amb conflicte queda aturat; els altres poden funcionar. Les dents tenen perfil simplificat i fase inicial de contacte coherent; no són perfils industrials.

Desa/Obre utilitza JSON versionat local. La recuperació automàtica conserva una còpia local després de cada edició; restaurar-la requereix prémer Recupera. L'historial manté com a màxim 80 snapshots per a projectes limitats a 200 components. La simulació es pausa abans d'editar. Reinicia restaura les fases inicials.

## Laboratori de gràfiques

Obre el laboratori des de la barra superior. Tria una magnitud i una o dues sèries compatibles. La gràfica representa la posició (mm), la velocitat lineal (mm/s), l’angle (°), la velocitat angular (rad/s) o el règim de gir (rpm) en funció del temps de simulació. Passa el ratolí per la gràfica per llegir els valors de cada mostra.

Per comparar una entrada i una sortida, carrega el reductor 2:1, tria les rpm del motor i de la roda de 40 dents i inicia la simulació. El signe de les dues lectures indica que les rodes giren en sentits oposats.

La finestra de 2, 5, 10 o 30 segons només canvia la vista. El CSV inclou fins a les 6.000 mostres més recents, amb coma decimal i camps separats per punt i coma. Exporta les dades abans de canviar les sèries, modificar el muntatge, reiniciar la simulació o tornar a obrir el laboratori. La gràfica és temporal i queda fora del JSON i del PNG del llenç.

## Edició de muntatges

Amb **Maj** o **Ctrl** premut, clica diverses peces. També pots activar **Selecció múltiple** al menú d’edició i desactivar-la abans d’arrossegar el conjunt. La llista de peces del menú permet triar components superposats.

- **Ctrl+A** selecciona el muntatge. Mou la selecció amb el ratolí o les fletxes.
- **Ctrl+C**, **Ctrl+V** i **Ctrl+D** permeten copiar, enganxar i duplicar. La còpia conserva les connexions internes i les cotes entre peces copiades.
- **Ctrl+G** agrupa les peces i **Ctrl+Maj+G** desfà el grup. El bloqueig protegeix la posició i impedeix suprimir la peça.
- Amb dues peces seleccionades, **Cota entre dos centres** indica la distància en mil·límetres. En un motor desplaçat visualment, es mesura des del centre de l’eix.

En mode lliure, **Desa** conserva al JSON els grups, els bloquejos i les cotes. Si hi ha instruments o traces, també en conserva la configuració, els punts traçats i l’instant de la simulació. El projecte es recupera en pausa. Es poden obrir els JSON anteriors.

## Quadern de 100 pràctiques

1. Obre el llibre de la barra superior. Pots escriure el nom o un àlies i el grup. Tria un bloc, consulta el model i prem **Comença la pràctica**.
2. Modifica el muntatge inicial. A l’esquerra pots consultar el model, demanar dues pistes i seleccionar peces superposades. Per enllaçar dues peces, selecciona la primera, activa la connexió a les propietats i tria la segona al llenç o al desplegable. La fletxa lateral plega l’enunciat.
3. Simula el mecanisme i escriu la resposta numèrica amb el signe indicat i sense unitats. S’admeten coma i punt decimal. Arrodoneix a dos decimals si cal. **Comprova** concedeix dues estrelles al muntatge i una a la resposta. Les pistes no resten punts. **Següent** busca la propera pràctica pendent i torna al principi si cal.
4. **Desa** descarrega un fitxer local `.thosmotion` amb el darrer muntatge, les respostes, els intents, les pistes consultades, el millor intent i l’informe de cada pràctica. **Obre un quadern** restaura el fitxer i torna a calcular els punts del millor intent. Els instruments i les traces del llenç de pràctiques són temporals. La còpia de l’informe es conserva. El progrés es guarda a la pestanya amb `sessionStorage`. Desa el fitxer abans de tancar-la o canviar de dispositiu.
5. **Mode lliure** recupera el projecte anterior en pausa. El quadern no substitueix la còpia de recuperació del mode lliure ni el seu historial. En un ordinador compartit, després de desar el fitxer, tria **Tanca el quadern** i confirma per esborrar la còpia temporal. El projecte lliure continua utilitzant fitxers JSON.

| Pràctiques | Contingut |
|---|---|
| 01–10 | Motors, eixos, suports i manovella |
| 11–20 | Engranatges, velocitat i sentit |
| 21–30 | Trens simples i compostos |
| 31–40 | Politges i corretges |
| 41–50 | Pinyons, cadenes i fricció |
| 51–60 | Cargol sense fi, engranatges interiors, cònics i planetaris |
| 61–70 | Cremallera, cargol-femella, biela-manovella i lleva |
| 71–80 | Palanques, politges d’elevació i polispastos |
| 81–90 | Quatre barres, diferencial, trinquet i creu de Malta |
| 91–100 | Disseny de transmissions combinades |

`practices.js` defineix el catàleg i comprova les propietats, les connexions revalidades i els objectius de cada muntatge. La comparació admet canvis de posició, d’identificador i d’ordre de les peces. Les pràctiques 19 i 20 accepten parelles de rodes alternatives amb la mateixa relació. `notebook.js` gestiona el progrés, la correcció, les miniatures SVG i els fitxers del quadern. La puntuació local és una ajuda per a l’autoavaluació.

## Informes de pràctiques

1. Obre una pràctica. Fes el muntatge, escriu la resposta i prem **Comprova** per registrar l’intent. Pots crear l’informe abans de resoldre el repte.
2. Col·loca els instruments que t’interessin. Si vols incloure una gràfica, obre el laboratori, tria una o dues sèries i simula fins a veure el tram que vols estudiar.
3. Prem **Informe**. La primera vegada es pausa la simulació i es captura la pràctica. Si no has col·locat cap instrument, es mostren els valors instantanis que calcula el simulador. La millor puntuació fins a la captura pot correspondre a un intent anterior. Crear un informe no puntua.
4. Escriu el procediment, els càlculs i les conclusions. El nom o àlies i el grup són opcionals i comuns al quadern. **Actualitza la captura** permet substituir les dades d’una pràctica sense perdre els textos. Si continues experimentant sense actualitzar-la, l’informe no canvia.
5. **Desa** conserva les dades i els textos dins del quadern editable. **Descarrega HTML** crea un document autònom per lliurar. Amb **Imprimeix / PDF** es pot triar l’opció de desar com a PDF del navegador. A la portada del quadern, **Informes** permet triar diverses pràctiques per obtenir un sol document.

El procés és local. L’HTML inclou els dibuixos i les gràfiques en format SVG i no necessita connexió. Cada pràctica admet una captura. La gràfica resumeix l’interval visible amb un màxim de 360 mostres i preserva els extrems de cada sèrie. Les traces també se simplifiquen. Exporta el CSV del laboratori per conservar les mostres originals.

## Verificació

Executa `node --test thosmotion/*.test.cjs` des de la carpeta del repositori. Les proves cobreixen els mecanismes, la resolució de les 100 pràctiques, les respostes incorrectes, els muntatges incomplets, la recuperació del progrés i la captura i importació d’informes.

Comprovació manual: carrega el reductor, simula, observa 120 i −60 rpm; pausa; separa Z40 (0 rpm); desfés; canvia les dents; desa i torna a obrir. Roda per fer zoom, arrossega el fons per fer pan i prem Ajusta. Navega als components amb Tab i usa fletxes o Supr.

## Abast pendent

El model és cinemàtic. No hi ha càlcul dinàmic de forces, parell ni inèrcia.

Verificació tècnica: tests del model, solver i ajudes educatives, més comprovació de sintaxi dels fitxers JavaScript. El motor coaxial es representa desplaçat amb una línia discontínua fins al centre compartit per evitar superposicions.
