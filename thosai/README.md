# THOSAI · Intel·ligència artificial

[Obre el laboratori](https://tecno-apps.cat/thosai/) · [Tecno-Apps](https://tecno-apps.cat/)

Set laboratoris en català per experimentar amb l’aprenentatge automàtic sense programar. Tots set s’obren en mode **Aprèn**. El mode **Experimenta** ofereix en conjunt 30 passos amb preguntes i respostes raonades. El mode **Avançat** permet modificar més paràmetres.

## Aprèn · Poma o pera?

Proposta de 14 passos amb dades fictícies. La balança i el regle permeten descobrir per què dues fruites que pesen 160 g poden ser diferents. L’alumnat posa nom a un exemple i situa les mesures al gràfic abans de veure el conjunt de dades.

El model de regressió logística s’entrena amb 12 exemples i classifica una fruita misteriosa. L’alumnat contrasta les prediccions amb cinc fruites reservades per a la prova. Les fruites de l’examen no intervenen en l’entrenament.

Per veure l’efecte d’una etiqueta incorrecta, l’activitat altera tres etiquetes de l’entrenament i repeteix la prova. Per què el model pot reconèixer una pera que abans confonia i alhora obtenir menys encerts en total? La taula compara les respostes una per una.

La pista es pot consultar en qualsevol moment. El disquet permet desar el progrés en un fitxer JSON independent del mapa lliure. Es pot passar d’**Aprèn** a **Experimenta** i tornar al mateix pas durant la sessió.

## Aprèn · Dins la xarxa neuronal

Selecciona **Xarxes neuronals** o afegeix `#neurones` a l’adreça de l’aplicació. Els 21 passos estan agrupats en cinc blocs que es poden obrir per separat.

1. **La neurona**. Entra a la caixa de la fruiteria i descobreix com funciona un llindar.
2. **Els pesos**. Calcula aportacions positives i negatives i comprova com canvien la suma.
3. **La xarxa**. Connecta les capes i segueix les mesures de la pera. Al pas 12 pots desplegar el càlcul de les dues neurones.
4. **Com aprèn**. Corregeix una predicció, observa l’error al llarg de les èpoques i compara ritmes d’aprenentatge.
5. **El repte**. Contrasta resultats d’entrenament i validació. Construeix dues xarxes canviant un paràmetre i escriu què has observat.

Les animacions il·lustren el sentit del càlcul. El primer exercici presenta una neurona amb llindar. La xarxa posterior utilitza activacions tanh i sortides softmax. Es divideix la massa per 300 i l’alçada per 15. La llavor inicial fixa permet reproduir els resultats. Després de la correcció amb una sola pera, l’experiment amb les dotze fruites es torna a iniciar amb els pesos originals.

El disquet desa el progrés, els paràmetres, les sis darreres proves i la reflexió en un projecte JSON. Els resultats es recalculen localment quan es recupera el projecte.

## Aprèn · Com veu una màquina?

Tria **Reconeixement d’imatges** o afegeix `#imatges` a l’adreça. Pots fer els 21 passos sense càmera.

1. **Els píxels**. Comença amb una poma. Toca un quadradet, barreja els tres canals de color i descobreix per què fan falta 192 nombres per representar 8 × 8 píxels RGB.
2. **Els patrons**. Classifica 16 fotos en dues cistelles. El model calcula els colors mitjans de cada zona i els compara amb una foto reservada. Mira al mapa on es concentren les diferències.
3. **Els errors**. Prediu què passarà amb un cercle taronja si tots els cercles d’entrenament eren blaus. Varia els colors, el fons i la posició. Decideix quan convindria respondre «No ho sé».
4. **Els gestos**. Tria les mostres sintètiques o captura les teves. Revisa-les, entrena el classificador, fes deu proves i juga a pedra, paper i tisores. Les mostres incloses reserven 12 imatges de cada gest per a les proves. Els resultats amb mans reals poden variar.
5. **El repte**. Prepara tres classes amb fotos pròpies o tria la fruiteria de mostra. A la taula, busca la fila de la classe real i la columna de la predicció. Els encerts són a la diagonal. Acaba amb quatre preguntes sobre errors i responsabilitat.

MobileNet extreu 256 característiques per imatge. L’entrenament ajusta una capa nova i conserva els pesos de MobileNet. En reobrir un projecte, prem **Recupera el model** si vols tornar a fer prediccions. Consulta els [recursos i les llicències](vision/CREDITS.md).

## Aprèn · Podem predir el futur?

Tria **Predicció i regressió** o afegeix `#regressio` a l’adreça. Si divendres fa 12 °C, quanta energia necessitarà la calefacció de l’institut? Els 21 passos parteixen de mesures simulades. La il·lustració inicial mostra com varia la intensitat dels radiadors en un moment concret. La taula mostra l’energia consumida al llarg de cada dia.

1. **Predir**. Compara dies freds i càlids. Fes una primera predicció i distingeix entre una categoria i una quantitat.
2. **Dibuixar**. Col·loca les unitats als eixos i transforma cada fila en un punt. Pots fer servir els controls o tocar el gràfic.
3. **Entrenar**. Arrossega els extrems de la teva recta. Observa els errors, intenta reduir-los i compara la teva recta amb la que minimitza l’error quadràtic mitjà. L’animació il·lustra rectes candidates. El simulador calcula directament els coeficients per mínims quadrats.
4. **Comprovar**. Desplega **Per què?** per seguir el càlcul. Compara les prediccions amb una mesura reservada i prova què passa si fa molta més calor que durant l’entrenament.
5. **Confiar-hi?** Canvia una lectura del sensor i compara tres models amb dades noves. Al repte final, escull un dels sis contextos, interpreta les dades, tria un model i escriu quan et refiaries de les seves prediccions.

## Aprèn · Pot aprendre tot sol?

Tria **Aprenentatge per reforç** o afegeix `#reforc` a l’adreça. Els 21 passos plantegen una pregunta. Si premiem un robot amb punts, aprendrà a arribar a la bandera?

1. **Tu jugues**. Mou el robot amb les fletxes o els botons. Compara el recorregut amb el mapa visible i amb boira. Intenta millorar el rècord personal.
2. **El robot**. Identifica l’agent, l’entorn, l’estat, l’acció i la recompensa. Observa com el robot explora i investiga què passa quan xoca.
3. **La memòria**. Consulta els quatre valors de cada casella. Reprodueix els càlculs del primer xoc i del primer premi. En aquesta demostració guiem el robot pel mateix camí 14 vegades per veure com el premi influeix en les decisions anteriors.
4. **Entrenem**. Comença amb un robot nou. Observa els punts per intent, compara tres graus d’exploració i posa a prova la ruta sense modificar la memòria.
5. **Els reptes**. Canvia els premis, bloqueja un camí après i crea un laberint amb les teves regles. El repte permet explicar tant una arribada com un intent fallit.

Obre **Què està pensant el robot?** per veure els valors que tenia abans de decidir, el motiu de la tria i la conseqüència. El robot treballa amb una taula Q. Actualitza un 35 % de la diferència entre el valor actual i la recompensa més el 93 % del millor valor futur. A la meta el valor futur és zero.

Cada intent dura com a màxim 100 moviments. En entrenament, si hi ha empat entre les millors opcions, el robot en tria una a l’atzar. En una prova sense exploració, els empats es resolen sempre en l’ordre dreta, avall, esquerra i amunt. Si una posició es repeteix, el simulador completa el bucle fins al límit sense animar cada repetició. La cursa utilitza una seqüència pseudoaleatòria reproduïble que canvia en cada ronda.

## IA generativa

Selecciona **IA generativa** o afegeix `#generativa`. Els 21 passos parteixen d’una frase quotidiana. L’alumnat compta continuacions, explora una ruleta, investiga cada token generat, prova el context i la temperatura, revisa sis casos i crea un petit model. El taller demana dos intents, una revisió de les dades i una reflexió.

Aprèn i Experimenta comparteixen el model local de recompte. El taller de prompts i el Transformer són exemples il·lustratius preparats. No es fan consultes a cap servei d’IA.

## Models del món · JEPA

Tria el setè laboratori o obre `#jepa`. Els 21 passos d’Aprèn exploren el moviment, la informació oculta, els codis, els errors i la planificació. Experimenta i Avançat comparteixen un predictor lineal didàctic amb dos pesos. La representació de posició i velocitat està definida a mà. Les escenes inicials són animacions programades. No es carreguen pesos de V-JEPA ni vídeos.

A cada instant el terra multiplica la velocitat anterior per 1 o 0,5. El món hi suma l’impuls només al primer instant i actualitza la posició. L’entrenament ajusta els dos pesos amb quatre combinacions de velocitat i impuls de ±1. Amb una sola foto el predictor desconeix la velocitat. La comprovació mostra l’error absolut de posició al final. El gràfic mostra l’error quadràtic mitjà de velocitat dels exemples abans de cada ajust.

## Història de la IA

Obre el rellotge de la capçalera o `#historia`. Hi ha 13 capítols amb quatre escenes cadascun. Els recursos gràfics són locals. Els enllaços de cada capítol amplien la informació i necessiten connexió. Prem **Escolta** per activar la narració catalana a partir de l’escena actual. Els àudios inclouen el pròleg, quatre escenes i una explicació després de cada resposta encertada per capítol. La reproducció continua quan l’alumne canvia d’escena, sense avançar automàticament. Pausa, velocitat, barra de posició i repetició controlen la veu i les animacions. **Desactiva la veu** recupera el mode de lectura. El navegador reprodueix els MP3 de [veu](veu/CREDITS.md) sense necessitar cap veu del sistema. El fitxer `narracio.js` conserva els subtítols i els temps de cada frase. Els HTML portables inclouen tots els àudios. La visita guiada demana resoldre els exercicis. L’exploració lliure deixa avançar sense marcar-los com a superats.

El viatge lliure es pot desar en JSON. Per registrar H1–H6, entra a Història de la IA des del quadern, completa l’experiment i la pregunta i escriu la reflexió dels capítols 1, 4, 6, 10, 11 i 13. L’última activitat inclou un projecte imaginari del 2050. Les respostes obertes s’han de comentar amb el docent. El fitxer .thosai conserva el progrés, les reflexions i el projecte.

## Quadern de pràctiques

Quan se superen els set recorreguts Aprèn dins del quadern, s’obre un final especial amb set insígnies i quatre preguntes. Les respostes es desen i s’imprimeixen amb el quadern. El botó **Final especial** permet tornar-hi.

Obre **Quadern** o afegeix `#quadern` a l’adreça. Escriu un nom o àlies i, opcionalment, el grup. Hi ha 55 pràctiques en total. Els set laboratoris comencen amb una targeta **Aprèn** i tots set tenen sis experiments independents. Pots obrir un quadern anterior de 36, 39, 40, 41 o 42 pràctiques i conservar els resultats i les notes. Si ja havies desbloquejat el final amb sis insígnies, el conservaràs i podràs obtenir la setena completant JEPA.

Prem **Aprèn** per seguir el recorregut guiat del laboratori. La targeta mostra quants passos has completat. Si has saltat un bloc, prem **Comprova** per trobar el primer pas pendent. Quan hagis completat tots els passos, el quadern marcarà la pràctica com a superada. El progrés del quadern és independent del que fas fora del quadern.

Abans de fer una prova, prem **Anota** i escriu què creus que passarà. Després, prem **Comprova**, interpreta el resultat i explica si coincideix amb la teva predicció. La comprovació revisa l’experiment. Les respostes obertes es comenten a classe.

La pestanya conserva una còpia del quadern. Per continuar un altre dia, prem **Desa el quadern** i guarda el fitxer `.thosai`. En un ordinador compartit, prem **Tanca el quadern** en acabar. Per recuperar-lo, tria **Obre un quadern desat**. Pots imprimir les pràctiques en blanc o amb les anotacions.

El quadern exclou les fotos pròpies. Per conservar-les cal desar el projecte d’imatges amb el disquet abans de sortir de la pràctica.

## Experimenta · Classificació de dades

1. Obre **Experimenta**. L’exemple de les llunes ja està entrenat. Tria un lloc del mapa i prediu el color abans de tocar-lo.
2. Compara els punts plens, que han servit per entrenar, amb els cercles buits, que serveixen per avaluar. Al tercer pas, una creu assenyala els errors de validació.
3. Anota els encerts. Augmenta les etiquetes equivocades al 30 % i prem **Entrena**. Com han canviat els dos percentatges?
4. Prem **Ho he entès?** a cada pas per comprovar el raonament.

## Laboratoris

| Laboratori | Experiment | Mètode |
| --- | --- | --- |
| Classificació de dades | Separar punts de colors | Regressió logística, veïns més propers i xarxa neuronal |
| Xarxes neuronals | Canviar capes, neurones i pesos | Retropropagació i descens del gradient amb moment |
| Reconeixement d’imatges | Comparar formes i colors, reconèixer gestos | Patrons de color per zones i aprenentatge per transferència amb MobileNet |
| Predicció i regressió | Estimar el consum de calefacció | Mínims quadrats amb recta o paràbola |
| Aprenentatge per reforç | Guiar un robot fins a la bandera | Q-learning tabular |
| IA generativa | Explorar com influeixen el context i la temperatura | Model de n-grames amb recompte de continuacions |
| Models del món · JEPA | Predir conseqüències i triar accions | Predictor lineal de moviment en un espai de característiques definit a mà |

## Ús i privacitat

Cada laboratori conserva el seu estat mentre la pàgina està oberta. El disquet desa el laboratori actiu en un fitxer JSON. La carpeta permet recuperar-lo. Desa la feina abans de recarregar o sortir.

Els càlculs es fan al navegador. No calen comptes ni claus d’API. La càmera és opcional i requereix permís del navegador. El fitxer desat pot contenir les imatges reduïdes. Evita fotografiar persones i revisa el contingut abans de compartir-lo.

## Integració

Aplicació estàtica sense compilació. El punt d’entrada és `thosai/index.html`. La portada del lloc utilitza `thosai/thosai-card.svg` i el favicon compartit és a l’arrel.
