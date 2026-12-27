# THOSROBOT

**Estat del projecte · 14 de desembre de 2026**

[Aplicació a Tecno-Apps](https://tecno-apps.cat/thosrobot/) · [Codi de la pàgina](index.html) · [Lones a escala real](#lones-a-escala-real) · [Enviament per USB](#enviament-a-ledison-v3)

THOSROBOT permet a l’alumnat de 1r d’ESO programar amb blocs, simular el recorregut i enviar el programa a un Edison V3. La interfície i els reptes són en català. La pista interactiva s’inspira en VEXcode VR i la seqüència horitzontal de pictogrames, en EdBlocks.

## On som

| Àmbit | Estat actual |
| --- | --- |
| Editor | 31 icones en 5 famílies, projectes desables i execució pas a pas |
| Catàleg | 12 playgrounds i 100 missions fixes i 300 estrelles. La Pista bàsica n’agrupa 12 i els altres 11 taulers en sumen 88. Els laberints generats es compten a part. |
| Taulers ampliats | Laberint de pedra, Expedició a Mart, Castell medieval, Escull de corall, Rescat del rover, Transport de discos, Figures i art, Zona d’obres, Circuit de competició, Ciutat intel·ligent i THOSBOT Stadium. Cadascun té 8 missions progressives, estrelles i càmera 3D pròpia. |
| Robot físic | L’enviament habitual per USB necessita Internet per compilar. S’han provat el LED esquerre i els moviments bàsics amb l’Edison V3. |
| Lones | S’han definit l’escala i les coordenades. Queden pendents els originals d’impremta i la prova física a l’aula. |

**Catàleg complet.** Cada tauler té una sola lona prevista per a totes les seves missions. Queden pendents les proves amb l’Edison sobre la superfície real. La calibració automàtica queda ajornada.

## Informe de pràctica

Prem **Informe** al costat de **Veure pista** o en superar la missió. Fes-ho abans de reiniciar o modificar els blocs. L’informe mostra el programa actual, la vista de la pista, el temps, la distància, les deteccions dels sensors i el resultat d’aquest intent. La distància és la que recorre el centre del robot. Les gràfiques són mostrejos de la simulació.

Afegeix la foto del muntatge i les mesures del robot físic, si en tens. Escriu el procediment, els càlculs, la resposta i les conclusions. Tria **Descarrega HTML** o **Imprimeix / PDF**. El quadern conserva la data i els textos per missió quan el deses. Exporta el document abans de tancar l’informe per conservar també la foto i les dades d’execució. Sense quadern, els textos duren fins que recarreguis o tanquis la pàgina.

## Primera pràctica a l’aula

1. Obre **Missió → Castell medieval → 1 · El primer portal**. El robot surt orientat cap a la dreta.
2. A **Moviment**, afegeix **Avança en cm** i escriu **40**.
3. Prem **Executa**. El robot ha d’arribar a la bandera després de travessar el portal.
4. Prem **Reinicia**, activa **Càmera** i repeteix la prova. En una lona a escala real, els centres de la sortida i la bandera també disten 40 cm.
5. Prem **Desa** per conservar una còpia del programa amb la missió seleccionada.

## Editor i projectes

Les famílies són a la capçalera. La paleta comença tancada i flota sota la família seleccionada sense desplaçar l’editor ni la pista. S’hi poden afegir blocs amb clics successius o arrossegant-los fins al punt d’inserció. Es tanca en arrossegar, tornar a clicar la família, clicar a fora, prémer `Esc` o passar 250 ms fora de la paleta i les famílies.

La seqüència comença a **Inici**, que és fix i queda fora del recompte de blocs. Cada peça permet editar els paràmetres. En passar-hi el ratolí o donar-li el focus apareixen **←**, **→** i **×** per moure-la o eliminar-la. Els bucles i els condicionals admeten grups imbricats.

Els botons **−** i **+** de baix a l’esquerra ajusten la mida dels blocs del programa del 60% al 160% en passos de 10 punts. Clica el percentatge per tornar al 100%. El navegador recorda la mida sense modificar el fitxer del programa, la paleta ni la pista.

Al costat del zoom, **Desfés** (Ctrl+Z) i **Refés** (Ctrl+Y o Ctrl+Maj+Z) permeten recuperar fins a 50 canvis, inclosa una neteja del programa. L’historial es reinicia quan obres un altre projecte o recarregues la pàgina. Per eliminar un bloc, clica la icona i prem **Supr** quan vegis el contorn groc. Si elimines un bucle o un condicional també n’elimines el contingut. Mentre edites un camp, les tecles actuen sobre el camp.

| Família | Blocs | Què permet fer |
| --- | ---: | --- |
| Moviment | 10 | Avançar o recular per temps o distància, girar a esquerra o dreta, pivotar sobre una roda, escollir velocitat, iniciar moviment continu i aturar els motors. |
| Control | 7 | Esperar, repetir un nombre de vegades, decidir entre dues branques, repetir sempre, repetir fins a un obstacle o un botó i finalitzar el programa. |
| Sensors | 11 | Avançar fins a una línia o un obstacle, seguir la línia per temps o fins a un obstacle i esperar un obstacle, negre, blanc, una o dues picades, llum o un botó. |
| Llums | 2 | Encendre o apagar el LED esquerre, el dret o tots dos. |
| So | 1 | Fer un bip. |

### Valors i comportament

- **Temps i moviment.** Avança, Recula i Espera admeten de 0,1 a 10 s. El rellotge identifica els segons i el regle els centímetres. **Avança en cm** i **Recula en cm** comencen amb 10 cm i admeten enters d’1 a 1.000. Pots canviar el sentit al desplegable del bloc. Els girs i els pivots admeten d’1 a 360°. La velocitat de desplaçament pot ser lenta, mitjana o ràpida.
- **Decisions.** «Si… aleshores… si no…» llegeix una vegada la condició triada. Les opcions són obstacle frontal, superfície negra o blanca i llum més intensa a l’esquerra o a la dreta. Per repetir la lectura cal posar el condicional dins un bucle.
- **Repeticions.** «Repeteix» admet d’1 a 20 voltes. El bucle fins a un obstacle comprova el sensor abans de cada volta. «Repeteix sempre» es pot interrompre amb **Atura** al simulador o amb el botó quadrat del robot.
- **Línia i obstacles.** «Avança fins a la línia» i «Avança fins a un obstacle» tenen un límit de 6 s. «Segueix la línia» admet de 0,5 a 1.000 s. «Segueix la línia fins a un obstacle» i «Espera fins a detectar un obstacle» poden esperar indefinidament. L’espera conserva l’estat dels motors.
- **Entrades simulades.** Quan el programa les necessita, apareixen els controls de picades, botó rodó, botó triangular i llum. El focus es pot situar sobre el plànol o amb els controls laterals de llum.

### Desar i reprendre la feina

#### Quadern personal

1. Obre **Quadern** a la capçalera, al costat de **Desa**. Escriu el nom o un àlies i, si vols, el grup. Crea el quadern per començar amb les missions en blanc.
2. Tria una missió. Cada missió conserva el seu propi programa. Al catàleg veuràs el progrés de cada tauler, les estrelles i els intents. Un intent comença quan executes des de l’inici. El pas a pas i les represes d’una mateixa execució compten una sola vegada.
3. Amb la icona del quadern en groc, **Desa** descarrega tot el quadern en un fitxer `.thosrobot`. **Neteja** buida només el programa actual i conserva la millor puntuació. **Carrega** recupera un quadern o permet importar un projecte individual a la seva missió.
4. En acabar la classe, desa el fitxer i tria **Quadern → Tanca el quadern**. Tornaràs al programa que tenies abans. La còpia automàtica del quadern és temporal i es guarda a la sessió de la pestanya. Per canviar d’ordinador o lliurar la feina, utilitza el fitxer descarregat. No cal cap compte.

El fitxer conté l’última versió de cada programa, la millor puntuació aconseguida, els intents, els rècords de circuit i l’última missió oberta. Els laberints aleatoris es recuperen amb el codi i el nivell i queden fora de les 100 missions fixes. Els resultats són dades locals editables. Per avaluar una solució, revisa i executa els blocs. El límit de càrrega d’un quadern és de 16 MiB.

#### Resultats, insígnies i diploma

Prem **Quadern → Última missió superada** per recuperar els resultats i continuar amb **Següent missió**. Consultar el resultat no afegeix intents. El quadern recorda aquesta missió encara que després n’obris una altra. Si encara no n’has superat cap, **Continua la missió** et torna a l’editor. Els quaderns antics permeten revisar la millor puntuació d’una missió superada fins que es registri el primer resultat nou.

Quan superes una missió, veus les estrelles d’aquell intent, els blocs utilitzats i el límit per obtenir tres estrelles, el temps simulat i si has topat. Tanca amb **×** o **Esc** per mirar el recorregut. **Torna-ho a provar** et retorna a la sortida amb els mateixos blocs. Si no superes la missió, pots corregir el programa directament.

Amb el quadern actiu també veus els intents i el progrés acumulat. **Següent missió** busca una missió pendent al mateix tauler, fins i tot si te n’has saltat alguna. Després continua pels altres taulers i recupera els blocs que ja hi tinguis. Una estrella és suficient per avançar. Sense quadern segueixes l’ordre del catàleg i conserves el programa de l’editor.

A **Quadern → Insígnies** pots consultar les 12 insígnies. Cada tauler complet en dona una. Es calculen a partir de les missions superades, també en obrir quaderns anteriors. Quan completes les 100 missions fixes, pots descarregar el diploma en PDF amb el teu nom, el grup i les estrelles obtingudes. El diploma es genera al dispositiu i continua disponible al quadern.

#### Projecte individual sense quadern

El navegador desa automàticament el programa i la pista a l’emmagatzematge local de l’origen actual. Per canviar d’ordinador o navegador, utilitza els controls de la capçalera.

| Control | Efecte |
| --- | --- |
| **Desa** | Descarrega un fitxer `.thosrobot` en JSON amb els blocs, paràmetres, branques, bucles, tauler i missió. |
| **Carrega** | Valida el fitxer abans de substituir el projecte. El format actual és la versió 1. Els límits de lectura són 256 KiB, 500 blocs i 20 nivells d’imbricació. |
| **Neteja** | Demana confirmació, buida el programa i torna el robot a la sortida. |

Al projecte individual, la posició a mitja execució, el rastre i les estrelles queden fora del fitxer. Les millors puntuacions es desen per missió al navegador. Els reptes provisionals del castell, l’escull i el rover es van retirar amb els seus identificadors. Els fitxers vinculats a aquelles missions ja no es poden carregar.

## Pista en portàtils d’11 o 12 polzades

La pista s’obre acoblada a la dreta, en vista superior, amb el rastre activat. El tauler conserva les proporcions i el separador reparteix l’espai amb l’editor. Amb una amplada de fins a 1.100 píxels o una alçada de fins a 700, els blocs i les icones passen a mida compacta.

| Control | Ús |
| --- | --- |
| **Missió** | Primer tria el tauler i després una missió o el mode lliure. Es conserva el programa i es recupera la sortida corresponent. |
| **Desacobla** | Fa flotar la pista dins la pàgina. Es mou des de la capçalera i es redimensiona des de la cantonada. |
| **Càmera** | Alterna el plànol i la vista baixa darrere del robot. Les càmeres de Mart, el laberint, el castell, l’escull, el rover, la fàbrica, el taller de dibuix, la zona d’obres, el circuit, la ciutat i l’estadi utilitzen Three.js i WebGL. Si WebGL falla, es pot continuar en 2D. |
| **Amplia** | Ocupa la finestra. Amb `Esc` es recupera la vista anterior. |
| **Plega** | Allibera espai per editar. **Mostra la pista** recupera el panell. |

**Executa**, **Atura** i **Pas a pas** permeten seguir el bloc actiu i la volta del bucle. Canviar la vista o la mida conserva la simulació. **Reinicia** torna a la sortida, esborra el rastre i restaura les barreres i les fites.

## Catàleg de missions

Les 100 missions tenen passos numerats i una pista pròpia. Prem **Veure pista** al costat de l’enunciat per consultar-la i **Torna als blocs** per continuar. Als reptes amb «Si» i «Obstacle», els colors indiquen quina part del bloc s’executa. A la missió 7 del Laberint de pedra, dos dibuixos mostren què detecta el robot abans i després del gir.

El selector mostra els 12 **Playgrounds** en una graella de tres columnes i quatre files. La primera targeta, **Pista bàsica**, reuneix cinc activitats de recorregut, cinc d’interacció i dos reptes de síntesi. Les variants oberta, amb línia, de seguiment, amb obstacle i amb línia i obstacle s’activen segons la missió.

| Pràctica | Missions bàsiques |
| --- | --- |
| Moviment, línia i obstacles | Arriba a la meta amb un gir · Atura’t a la línia · Segueix la línia · Atura’t davant l’obstacle · Final de línia |
| Picades, superfícies, llum i botons | Sortida de cursa · El codi secret · El pas de vianants · El far de la costa · Alarma de patrulla |
| Reptes de síntesi | Anada i tornada · La balisa de rescat |

Per provar el moviment continu, obre **Atura’t davant l’obstacle** i encadena **Moviment continu → Espera fins a detectar un obstacle → Atura els motors**. Per comparar decisions, prova «Avança 55 cm. Si hi ha un obstacle, encén els dos LED. Si no, recula 5 cm» a la mateixa missió i en mode lliure.

| Playground | Missions fixes | Contingut actual |
| --- | ---: | --- |
| Pista bàsica | 12 | Primers recorreguts, sensors, botons, llums i so. |
| Laberint de pedra | 8 | Navegació, precisió i decisions. També té generador. |
| Figures i art | 8 | Traços guiats, angles, polígons, repeticions i dibuix lliure. |
| Rescat del rover | 8 | Exploració lunar, energia solar i trasllat del rover al taller. |
| Expedició a Mart | 8 | Cràters, minerals, radar i rescat. |
| Escull de corall | 8 | Mostres marines, cova, vaixell enfonsat, rescat i oxigen. |
| Castell medieval | 8 | Reixes, pont llevadís, clau, cofres i corona. |
| Transport de discos | 8 | Entregues per colors, empentes en cadena, control d’accés i comandes. |
| Zona d’obres | 8 | Inspecció, transport de materials, grua, pont mòbil i inauguració. |
| Circuit de competició | 8 | Semàfor, girs, seguiment de línia corba, boxes i curses cronometrades. |
| Ciutat intel·ligent | 8 | Passos de vianants, aparcament, semàfors, repartiment i decisions amb trànsit variable. |
| THOSBOT Stadium | 8 | Xuts, angles, rebots, defenses, porter mòbil i final cronometrada. |

A Figures i art, el simulador comprova tot el recorregut encara que s’amagui el rastre. A Transport de discos el robot pot empènyer diversos discos alhora.

### Regles dels onze taulers ampliats

S’obté **★** per assolir la missió, **★★** per fer-ho sense topar i **★★★** si també es respecta el límit de blocs. Un bucle compta com una peça i els blocs interiors es compten una sola vegada. En un condicional es compten totes dues branques. La brúixola indica la distància en línia recta a la fita pendent, encara que calgui fer una volta. Els límits de temps corresponen a segons de simulació.

### Figures i art

Un sol quadern reuneix les activitats de geometria i dibuix. Cada punt de la quadrícula està separat 5 cm del següent. El regle dona les mesures en centímetres. En mode lliure pots dibuixar sense fites.

1. **El primer angle** combina dos avenços i un gir per dibuixar una L.
2. **El marc de fotos** proposa tancar un quadrat de 60 cm de costat amb un bucle.
3. **Escales al cel** repeteix quatre graons de 20 × 15 cm.
4. **La vela triangular** treballa els girs exteriors d’un triangle equilàter.
5. **La cel·la del rusc** reparteix una volta sencera entre els sis girs d’un hexàgon.
6. **La cabana** combina la base, dues parets i una teulada triangular.
7. **L’espiral quadrada** augmenta cada tram 10 cm i manté el mateix sentit de gir.
8. **L’estrella de cinc puntes** tanca cinc traços amb girs que sumen dues voltes.

Segueix la fletxa fins a la fita groga. El centre del robot ha de mantenir-se a un màxim de 4 cm del segment actiu, visitar els punts en ordre i acabar a l’últim. Si et desvies, el missatge final indica quin tram cal revisar. **Rastre** mostra el dibuix del robot i **Càmera** entra al taller de dibuix.

Els fitxers i les còpies automàtiques dels antics taulers de figures i art s’obren amb el recorregut original. Les missions antigues de triangle, casa i constel·lacions només són accessibles a través d’aquests projectes.

### Laberint de pedra

El tauler fix té 7 × 5 caselles connectades. Les parets visibles coincideixen amb els obstacles del sensor virtual.

1. **El primer revolt**. Combina avanç i gir per aparcar a la bandera.
2. **Fre automàtic**. Acaba a la balisa amb el sensor d’obstacles.
3. **Laberint de nombres**. Passa per les fites en ordre i acaba al 3 sense tocar murs.
4. **El codi CAT**. Visita les tres lletres i acaba a la T amb tots dos LED encesos.
5. **L’escala secreta**. Busca el patró de les quatre fites per arribar a la bandera amb sis blocs o menys.
6. **El passadís de precisió**. Completa els tres trams amb el bloc d’avanç en centímetres. El marge és d’1 cm a cada centre.
7. **El laberint intel·ligent**. Llegeix el sensor davant del mur i després de girar. Cal executar les dues accions dins les branques corresponents del condicional.
8. **La gran fugida**. Un bip a la nota musical i els dos LED al sol desactiven les dues portes làser. Arriba a la bandera en nou segons. Les portes tancades són obstacles del simulador i tornen a aparèixer en reiniciar.

**Generador.** Els laberints aleatoris tenen 8 × 5 caselles de 20 cm. El camí fins a la bandera té de 4 a 6 passos al nivell fàcil, de 9 a 13 al mitjà i de 17 a 24 al difícil. Amb el mateix nivell i un codi d’1 a 999999, tota la classe obté la mateixa pista. Un codi buit genera una pista a l’atzar. El projecte conserva la versió del generador, el nivell i el codi. **Reinicia** manté la pista. Una missió numerada recupera el laberint fix.

### Rescat del rover

A la Lluna, el THOSBOT surt de la base blava. El rover avariat té sis rodes i un llum vermell intermitent. El sensor frontal el detecta. Es pot empènyer per contacte i es queda al seu lloc quan el THOSBOT recula. Quan entra sencer al taller verd, el llum passa a verd. **Reinicia** restaura les posicions dels dos vehicles.

Activa **Càmera** a la primera missió per veure el cel estrellat i la Terra sobre l’horitzó. El cel manté l’orientació respecte del terreny. L’efecte visual del cel és independent del sensor de llum.

1. **Allunatge** demana avançar 40 cm fins a la bandera.
2. **Camp de cràters** proposa passar per dues fites i tornar a la base evitant els cràters.
3. **Senyal de socors** requereix aturar-se davant del rover amb el sensor d’obstacles.
4. **Xarxa de comunicacions** demana fer un bip a cadascuna de les tres antenes.
5. **Energia solar** combina l’espera de llum més intensa a la dreta amb els dos LED. Al simulador es pot utilitzar el control de llum dret.
6. **Acoblament lunar** demana avançar sense desplaçar el rover i recular amb un marge d’1 cm.
7. **Rescat del rover** demana comprovar l’obstacle, emetre un bip a la branca «Aleshores» i empènyer el rover al taller.
8. **Retorn a la base** combina els dos LED, el sensor, el trasllat al taller i la reculada fins a la bandera en 12 segons.

Per a la lona es preveu una maqueta lleugera amb rodes lliures. La zona de reparació té 19 cm de diàmetre. Cal confirmar físicament la detecció del rover, l’adherència i la distància d’empenta.

### Expedició a Mart

1. **Arriba a la base** amb un desplaçament recte.
2. **Evita el cràter** i atura’t a la meta sense tocar-lo.
3. **Inspecciona les plaques** passant per tres fites en ordre.
4. **Recull minerals** amb un bip a cada fita i acaba amb «Avança fins a un obstacle».
5. **Retorn a la base** demana passar per dues fites i arribar en 9 segons.
6. **Acoblament de precisió** combina avanç i reculada en centímetres amb un marge d’1 cm. El plànol incorpora un regle.
7. **El radar de la sonda** demana comprovar el sensor a les dues balises. A la primera cal fer un bip a «Si no» i a la segona encendre els dos LED a «Aleshores».
8. **Rescat a la base** combina un bip i els dos LED per obrir dues barreres i aparcar en 9 segons.

### Castell medieval

El plànol i la càmera comparteixen dos patis, torres, fossat i portes. La miniatura del catàleg es genera a partir del plànol.

1. **El primer portal** introdueix les distàncies en centímetres.
2. **La reixa del sol** s’obre quan s’encenen els dos LED al sol.
3. **El pont llevadís** baixa quan sona un bip a la nota musical.
4. **La clau d’or** obre la segona reixa en passar-hi per sobre.
5. **La gran travessa** demana arribar al pati oriental sense tocar murs ni entrar al fossat.
6. **Els tres cofres** es poden obrir repetint un avanç i un bip.
7. **El passadís secret** demana detectar la reixa i fer el bip a la branca correcta del condicional.
8. **La corona perduda** combina els dos LED, el bip i la clau en un repte de 10 segons.

### Escull de corall

La base és al sud-oest. Els tres esculls, la cova i el vaixell són obstacles fixos. A la càmera submarina, els peixos, les algues i les bombolles es mouen sense activar els sensors ni consumir temps de missió. L’animació decorativa respecta la preferència de moviment reduït.

1. **Primera immersió** introdueix un avanç de 40 cm fins a la boia.
2. **Entre coralls** demana passar per dues fites en ordre i acabar a la boia sense tocar els esculls.
3. **La cova submarina** requereix aturar-se amb el sensor d’obstacles.
4. **Mostres del fons marí** proposa repetir un avanç i un bip per recollir tres mostres.
5. **El far submarí** obre una barrera quan s’encenen els dos LED al far.
6. **El vaixell enfonsat** demana avançar fins al cofre i recular fins a l’àncora amb un marge d’1 cm.
7. **Rescat de la tortuga** requereix detectar la xarxa amb un condicional i fer el bip a la branca «Aleshores» abans d’arribar a la boia.
8. **Oxigen limitat** combina un bip, els dos LED i la recollida d’una bombona. Cal tornar a la base en 9 segons de simulació.

En una lona, les fites són mòbils. Situa les barreres a les marques de la missió i retira-les quan el robot faci el senyal corresponent.

### Transport de discos

La fàbrica té tres passadissos amb un moll al final de cadascun. Els discos s’identifiquen pel color i la lletra. El vermell va a A, els grocs a B i el blau a C. En mode lliure hi ha quatre discos. La missió determina quins es col·loquen a cada repte.

El robot empeny els discos per contacte i els deixa al seu lloc quan recula. Un disc pot empènyer-ne un altre. Si la cadena topa amb un obstacle, es bloqueja. El sensor frontal detecta les peces i les barreres. Les cintes i els braços són elements d’ambientació sobre les zones fixes. Les animacions respecten la preferència de moviment reduït.

Una entrega compta mentre el disc queda sencer dins del moll. La brúixola indica el punt d’acció pendent o la posició del robot per acabar una empenta recta centrada. El comptador de discos s’actualitza durant l’execució.

1. **Primera entrega** introdueix el recorregut recte amb un disc groc.
2. **Aparcament de precisió** demana centrar el disc vermell amb un marge d’1 cm.
3. **Magatzem de colors** demana moure el blau sense desplaçar els altres.
4. **Doble entrega** aprofita l’empenta en cadena per deixar els dos discos grocs dins del mateix moll.
5. **Control d’accés** demana encendre els dos LED a la fita per obrir la barrera.
6. **Cadena de producció** utilitza «Repeteix» amb tres trams de 32 cm i un bip al final de cada tram.
7. **Magatzem intel·ligent** comprova el passadís buit i el que conté un disc. Cal executar el gir a «Si no» i el bip a «Aleshores».
8. **Comanda urgent** demana obrir les tres barreres amb els LED i completar les tres entregues en 22 segons de simulació.

A la lona es preveuen quatre discos lleugers de 8,5 cm de diàmetre i tres molls de 20 cm. Els passadissos estan separats 30 cm entre eixos. Cal comprovar amb l’Edison que el sensor detecta l’alçada del disc i que els discos llisquen rectes sobre la superfície.

### Zona d’obres

La rasa separa la caseta i els materials de l’edifici de l’institut. El pont ja està posat en mode lliure. A les missions, les tanques impedeixen travessar la rasa fins que la grua rep el senyal al comandament. Només cal activar-la a les missions 5 i 8.

1. **Primer dia de feina** demana avançar 60 cm fins a la caseta.
2. **Entre muntanyes de sorra** demana passar entre dos munts sense topar i acabar al comandament.
3. **Inspecció de seguretat** comprova l’aturada amb el sensor davant de la tanca.
4. **Transport de materials** demana empènyer una bobina de cable fins que quedi sencera dins de M.
5. **La gran grua** combina el senyal dels dos LED, una espera d’un segon i la travessa fins a la bandera.
6. **Revisió de fonaments** recorre quatre pilars en un quadrat de 40 cm de costat. Cal fer un bip a cadascun dins d’un bucle.
7. **Carretera tallada** comprova les dues branques d’un condicional. Al primer punt el pas és lliure. Al segon, el robot detecta la tanca.
8. **Inauguració del pont** demana lliurar primer la bobina, tornar pel pas entre els munts, activar la grua i arribar a la bandera en 14 s. Quan s’assoleix el repte apareix l’edifici acabat amb la bandera de l’Institut Thos i Codina.

A l’aula, una persona mou la peça plana del pont quan veu els LED. Cal ampliar l’espera fins que pugui retirar les tanques i posar la peça amb el robot aturat. El temps de la simulació no condiciona aquesta maniobra. Els projectes de l’antic Camp de plataformes conserven els blocs, però els recorreguts s’han d’adaptar a la nova pista.

### Circuit de competició

El traçat uneix dues rectes de 60 cm i dos semicercles de 36 cm de radi. El sensor llegeix la franja negra de 4 cm d’amplada. A la graella de sortida apunta a la dreta, sobre la superfície clara que voreja la línia.

1. **Sortida amb semàfor** demana esperar tres segons abans d’avançar 25 cm.
2. **El primer revolt** combina girs i tres trams rectes de 20 cm per aproximar un quart de circumferència.
3. **Segueix la línia** demana seguir el revolt i aturar-se amb el sensor davant de la barrera.
4. **Entrada a boxes** combina un gir, l’entrada a la plaça i el senyal dels dos LED.
5. **La volta completa** exigeix travessar la meta i aturar-se a prop dels quadres.
6. **Esquiva l’accident** demana detectar el cotxe aturat i passar pel costat interior.
7. **Contrarellotge** posa un límit d’11,5 segons per completar una volta.
8. **Gran Premi THOSROBOT** combina semàfor, dues voltes i un bip per volta dins de «Repeteix». El límit total és de 36 segons.

Les voltes compten en sentit antihorari. Recular desfà el progrés. Sortir de l’asfalt invalida la volta. A les missions 5, 7 i 8 el rècord correspon al temps de simulació fins a l’últim pas per meta d’un programa vàlid, inclosa l’espera inicial si n’hi ha. Es desa per missió al navegador. Els alumnes que comparteixen perfil també comparteixen el rècord.

Els programes de l’antic Camp de discos conserven els blocs, però cal adaptar-los al circuit. A la lona real cal provar el contrast, els revolts i els temps de l’Edison.

### Ciutat intel·ligent

La ciutat nocturna té tres carrers horitzontals i tres de verticals. Entre cruïlles hi ha 60 cm en horitzontal i 40 cm en vertical. Les illes d’edificis, el parc, la rotonda i els vehicles que tallen el carrer són obstacles. El trànsit lateral i el vianant són decoratius.

1. **De casa a l’escola** demana avançar fins a la parada de l’escola.
2. **El pas de vianants** comprova que el robot s’aturi amb el sensor sobre la franja negra.
3. **Aparcament de precisió** demana recular en centímetres fins al centre de la plaça P.
4. **El semàfor** es posa verd quan el robot espera llum a l’esquerra i la rep. Activa el control de llum esquerre o situa la llum al plànol.
5. **Repartiment de paquets** exigeix un bip dins d’un bucle en cadascuna de les tres parades.
6. **Carrer tallat** demana frenar amb el sensor i desviar-se cap a l’estació.
7. **Emergència a l’hospital** combina els dos LED, el pas per l’escola i un bip a l’hospital en nou segons.
8. **El vehicle autònom** exigeix resoldre dues situacions amb el mateix programa i el condicional d’obstacle. Amb el carrer tallat cal pujar primer. Després de superar la primera prova, prem **Executa** una altra vegada. Ara el carrer està lliure i cal continuar recte abans de girar. Canviar el programa reinicia les proves.

El simulador desa les estrelles quan se superen totes dues situacions. La primera prova es manté durant la sessió mentre continuïs a la missió. Els projectes de l’antic Camp de zones conserven els blocs, però cal adaptar-ne els recorreguts.

### THOSBOT Stadium

El THOSBOT impulsa la pilota quan hi entra en contacte. El punt d’impacte i la velocitat influeixen en la direcció i la distància. La pilota continua rodant quan s’acaben els blocs. El marcador només suma un gol quan tota la pilota travessa la línia entre els pals. La porteria groga és la de la dreta i la blava és la pròpia.

1. **Toca la pilota** demana arribar a la pilota i fer-la moure.
2. **El primer gol** proposa un xut recte amb velocitat mitjana.
3. **Llançament de penal** exigeix detectar la pilota amb el bloc d’aturada davant d’un obstacle abans de xutar.
4. **Gol des de la banda** treballa la precisió del gir d’aproximació.
5. **Esquiva els defenses** demana passar per les dues fites en ordre abans de marcar sense topar.
6. **Supera el porter** treballa el moment del xut mitjançant una espera.
7. **Tres gols consecutius** exigeix tres gols dins d’un bucle. Recula per deixar espai i afegeix una espera entre xuts. La pilota reapareix mig segon després de marcar si el punt està lliure.
8. **La final de la Champions THOSBOT** combina defenses, dues fites i porter mòbil. Cal marcar en 10 s.

En mode lliure es poden practicar xuts a les dues porteries. El porter es mou amb el temps de simulació. **Atura** el deixa en pausa i **Reinicia** restableix la pilota i el marcador. Les celebracions i la reposició de la pilota són del simulador. Els projectes de l’antic Camp de cistelles conserven els blocs, però cal adaptar-ne els recorreguts.

## Lones a escala real

**Una lona per playground.** Cada superfície útil fa **160 × 110 cm** en horitzontal. Les 12 lones sumen **21,12 m²**. Al simulador, 640 × 440 unitats equivalen a 4 unitats per centímetre. Cada quadrat de la pista bàsica fa 5 cm. El zoom i la mida del panell només afecten la visualització.

La guia de muntatge indica les sortides, orientacions, fites i obstacles de les 100 missions fixes. El centre de cada element es mesura en centímetres des de l’esquerra i des de dalt. Per exemple, els tres cofres del castell estan a 59, 99 i 139 cm de l’esquerra, tots a 55 cm del marge superior. Això permet repetir tres vegades el mateix avanç de 40 cm des de la sortida situada a 19 cm.

| Part | Preparació |
| --- | --- |
| Base comuna | Imprimir el paisatge, els camins i les referències fixes a escala 1:1. Deixar els marges d’acabat fora de la superfície útil. |
| Elements variables | Preparar marques planes o peces mòbils per a sortides, claus, cofres, balises i metes. Ometre el robot, el rastre i els controls de la pantalla. |
| Sensors i portes | Col·locar peces verticals als obstacles que el robot hagi de detectar. A classe es poden retirar les barreres a mà quan es veu el senyal dels LED o se sent el bip. |
| Laberint | La lona prevista correspon al traçat fix. Per reproduir els laberints aleatoris caldria una base neutra amb murs mòbils. |

**Abans de la tirada.** Preparar originals d’alta resolució a partir de la geometria dels taulers. Provar una mostra de lona mat i plana, mesurar un tram de 40 cm en tots dos eixos i comprovar l’adherència, els girs i les lectures dels sensors amb els robots de l’aula. Les coordenades són nominals. La superfície i cada robot poden alterar el recorregut real.

## Enviament a l’Edison V3

El botó de la capçalera es diu **Envia al THOSBOT**. Obre el diàleg **Envia a l’Edison V3**. L’edició, la simulació i els projectes es processen al navegador. **L’enviament habitual necessita Internet** perquè el codi EdPy generat a partir dels blocs s’envia al compilador d’Edison. El navegador rep el programa compilat i el transfereix per WebUSB. La pista, les fites, les estrelles i les regles de missió romanen al simulador.

1. Connecta l’Edison V3 en mode normal i obre l’app en Chrome o Edge amb WebUSB disponible. Tanca altres pestanyes o aplicacions que puguin tenir reservat el robot.
2. Obre **Envia al THOSBOT**. Si hi ha girs en graus, pots triar **Lenta (1)**, seleccionada inicialment, o **Normal (5)**.
3. Tria **Prova del LED** o **Envia el programa** i selecciona el robot al diàleg USB. **Totes dues opcions substitueixen el programa desat al robot.**
4. Espera la confirmació de desament. Desconnecta l’USB, col·loca el robot a la sortida i prem el triangle. La prova del LED encén l’esquerre durant dos segons i després l’apaga.

Si el navegador troba el robot però no pot reservar la interfície USB, tanca les altres connexions i torna’l a endollar. Per detectar la línia, comença sobre blanc. Per detectar picades, atura abans els motors.

### Què s’ha validat

- **Amb robot.** S’ha confirmat la càrrega habitual del LED i el moviment bàsic. Als dos Edison provats, els girs varien amb la superfície. La velocitat 1 ha donat millor resultat. Es mantenen els ajustaments manuals.
- **Amb programari.** El generador EdPy utilitza `Ed.CM` per a les distàncies. Els desplaçaments per temps activen els motors, esperen i els aturen. El flux habitual limita el programa compilat a 2.048 bytes. En proves anteriors van compilar programes amb bucles imbricats, LED i bip, i seguiment de línia de fins a 1.000 s.
- **Pendent.** Validar al V3 les combinacions de bucles, LED i bip, les distàncies, els condicionals i els sensors sobre les lones. També queda confirmar amb el fabricant les condicions d’integració del servei de compilació.
- **Python i EdBlocks.** L’app genera EdPy internament. La visualització i edició de Python, l’execució de text al simulador i l’exportació `.edblocks` queden fora de la versió actual.

### Prova separada sense Internet

La compilació sense Internet és experimental. La prova del LED està pendent de validació física i queda fora de l’aplicació web.

## Manteniment del projecte

| Fitxer o carpeta | Responsabilitat |
| --- | --- |
| [index.html](index.html), [app.css](app.css) i [app.js](app.js) | Interfície, editor, execució, catàleg, puntuació i controls de la pista. |
| [model.js](model.js) | Blocs, geometria, missions, generador de laberints, sensors, moviment i condicions d’èxit. |
| [project.js](project.js) | Format dels projectes i validació de les dades. |
| [notebook.js](notebook.js) | Pàgines del quadern, validació i recompte del progrés. |
| [rewards.js](rewards.js) i [diploma.js](diploma.js) | Resultats, següent missió, insígnies i diploma en PDF. |
| [playground-art.js](playground-art.js) i [camera.js](camera.js) | Gràfics i perspectiva dels taulers amb representació general. |
| [stadium.js](stadium.js), [stadium-3d.js](stadium-3d.js), [city.js](city.js), [city-3d.js](city-3d.js), [circuit.js](circuit.js), [circuit-3d.js](circuit-3d.js), [site.js](site.js), [site-3d.js](site-3d.js), [drawing.js](drawing.js), [drawing-3d.js](drawing-3d.js), [maze.js](maze.js), [mars.js](mars.js), [castle.js](castle.js), [castle-3d.js](castle-3d.js), [coral.js](coral.js), [coral-3d.js](coral-3d.js), [moon.js](moon.js), [moon-3d.js](moon-3d.js), [factory.js](factory.js) i [factory-3d.js](factory-3d.js) | Plànols, mecanismes i càmeres dels onze taulers ampliats. |
| [edison-3d.js](edison-3d.js) | Model compartit del robot, rodes i LED. |
| [edison.js](edison.js) | Generació d’EdPy, compilació externa i transferència per USB. |

### Quan s’amplia un tauler

1. Definir els elements permanents i les peces mòbils abans de dibuixar. Mantenir l’àrea útil de 160 × 110 cm.
2. Fer coincidir la geometria de les dues vistes, les col·lisions, el sensor virtual i la futura lona. Separar les accions del robot de les que simula la pista.
3. Preparar missions progressives amb sortida, orientació, enunciat, condició d’èxit i pistes per corregir els errors. Els onze taulers ampliats ofereixen un model de vuit reptes.
4. Comprovar una solució amb els blocs disponibles i casos que han de fallar. Revisar **Reinicia**, **Pas a pas**, el mode lliure i el projecte desat.
5. Actualitzar els recomptes, les proves, la guia de muntatge i la documentació del projecte.

### Proves locals

**Resultat del 14 de desembre de 2026.** Les onze proves locals han passat. Cobreixen els blocs, la generació d’EdPy, els projectes, les missions, les escenes 3D sense GPU i la simulació de la càrrega USB del LED. Als portàtils d’aula queda comprovar l’ús del ratolí tàctil, la visibilitat del tauler sencer al costat dels blocs i la fluïdesa de la càmera.

## Referències del projecte

- [VEXcode VR i la pista virtual](https://kb.vex.com/hc/en-us/articles/360041342392-Using-the-Playground-Features-in-VEXcode-VR)
- [Execució pas a pas a VEXcode VR](https://kb.vex.com/hc/en-us/articles/360042389732-Stepping-Through-a-Project-in-VEXcode-VR)
- [EdBlocks V3](https://www.edblocksapp.com/v3/)
- [EdPy i programació d’Edison](https://meetedison.com/robot-programming-software/edpy/)
- [Documentació de les funcions EdPy, inclosos els sensors](https://meetedison.com/teaching-resources/EdPy-app-documentation-guide.pdf)
- [Guia docent EdPy V3 amb l’algorisme de seguiment de línia](https://meetedison.com/teaching-resources/Edison-V3-robot/EdPy-teachers-guide-Edison-V3.pdf)
- [Documentació oficial d’EdBlocks i transferència a Edison](https://meetedison.com/robot-programming-software/edblocks/)
- [Activitats d’EdBlocks per a Edison V3](https://meetedison.com/teaching-resources/Edison-V3-robot/EdBlocks-student-activities-Edison-V3.pdf)
- [Guia dels blocs d’EdBlocks V3](https://meetedison.com/teaching-resources/Edison-V3-robot/EdBlocks-block-guide-Edison-V3.pdf)
