# THOSDRUINO · LABS I, LABS II, LABS III, LABS IV, LABS V, LABS VI i LABS VII

Obriu [l’entrada](../thosdruino.html) o [l’aplicació directa](index.html) en Chrome d’escriptori, per HTTPS o amb un servidor estàtic a localhost. Els mòduls i els Workers necessiten aquest origen. Per provar-ho des de l’arrel del repositori podeu usar `python -m http.server 8742 --bind 127.0.0.1` i obrir http://127.0.0.1:8742/thosdruino.html. No hi ha cap servei de compilació.

## Informe de pràctiques

Obriu **Quadern → Informe** després de superar una activitat. El filtre permet seleccionar un LABS sencer i les caselles permeten triar activitats concretes. Desplegueu els títols per afegir el procediment, els càlculs, la resposta i les conclusions. Deseu el quadern per conservar aquests textos. **Previsualitza** obre una pestanya i **Descarrega el PDF** genera el llibre localment amb pdf-lib 1.17.1 (MIT, `lab/pdf-lib.LICENSE`).

La data de portada correspon a l’exportació. Quan se supera una activitat es conserva la data, el codi de les plaques, el muntatge i, si escau, la predicció, els períodes i les últimes 20 línies del monitor sèrie simulat (fins a 1.200 caràcters). Amb tres lectures numèriques o més, una per línia, s’hi afegeix una gràfica. En quaderns anteriors es mostra la versió desada i s’ometen les dades que falten. El resultat és «Superada», sense qualificació numèrica. El PDF és una còpia del quadern de l’alumne i no certifica l’autoria.

Prova local des de THOSAPPS amb Chrome i AVR_TGZ configurat: `node thosdruino/tests/report.cjs`. Definiu REPORT_OUTPUT amb un prefix de fitxer fora del repositori per inspeccionar els PDF de prova.

## Estat del projecte

El quadern té **59 targetes actives i 439 activitats**. LABS I–V utilitzen **Arduino Uno R3** i LABS VI i VII treballen amb **ESP32** en simulació. El mode lliure permet simular i carregar per USB a **Uno R3, Nano clàssic ATmega328P i Mega 2560**. Les altres plaques del catàleg es poden utilitzar per dibuixar.

| Família | Targetes actives | Parts guiades | Reptes | Total |
| --- | ---: | ---: | ---: | ---: |
| LABS I · Llums, sons i polsadors | 3 | 23 | 6 | 29 |
| LABS II · Sensors i comunicació | 11 | 66 | 22 | 88 |
| LABS III · Motors i moviment | 12 | 72 | 24 | 96 |
| LABS IV · Projectes guiats | 10 | 60 | 20 | 80 |
| LABS V · Circuits integrats | 10 | 48 | 20 | 68 |
| LABS VI · ESP32 | 8 | 32 | 16 | 48 |
| LABS VII · Projectes IoT | 5 | 20 | 10 | 30 |
| **Total** | **59** | **321** | **118** | **439** |

A LABS I, cada variant del polsador compta com una part.

- [Ús a l’aula](#a-laula) i [monitor sèrie](#monitor-sèrie)
- [Funcionament dels reptes](#reptes-finals) i [índex dels 118 reptes](#índex-dels-118-reptes)
- [Revisió local](#revisió-local) i [proves reproduïbles](#proves-reproduïbles)

### LABS V · Circuits integrats

#### 01 · Les portes lògiques

Quatre activitats guiades i dos reptes fan servir el mateix model de circuits integrats que el mode lliure. El muntatge ve preparat. L’alumnat escriu el programa amb l’ajuda dels comentaris de l’exemple.

| Activitat | Xip | Què cal observar |
| --- | --- | --- |
| AND · Dues claus | 74HC08 | El verd de D5 segueix la sortida Y de la porta. |
| OR · Dos timbres | 74HC32 | Una condició decideix quan s’encén el verd. |
| NOT · El senyal invers | 74HC04 | El xip inverteix el senyal del polsador abans que l’Uno el llegeixi. |
| AND i NOT · Accés bloquejat | 74HC08 i 74HC04 | La sortida del primer xip va al segon. El vermell de D6 indica bloqueig i el verd de D5 indica accés. |

1. A **Predicció Y**, trieu 0 o 1 per a cada combinació. A i B identifiquen els polsadors. Un 1 indica que el polsador està premut.
2. Escriviu el codi i premeu **Simula**. A la taula premeu els botons de les combinacions o toqueu els polsadors al circuit. Cada toc canvia l’estat del polsador fins al toc següent. També podeu ampliar el muntatge o arrossegar-lo.
3. **Y del xip** compara el valor obtingut del circuit amb la predicció. **Programa** comprova la resposta dels LED al programa compilat. Corregiu una predicció i torneu a observar el resultat. Cal completar totes les columnes en una simulació per superar l’activitat.
4. Els quatre resultats desbloquegen **Doble autorització** i **Avís de porta oberta**. Cada repte té l’editor buit i tres pistes progressives. El segon comprova també el temps de parpelleig en cicles de l’AVR.

Cada polsador del muntatge connecta una entrada del xip a 5 V quan es prem. Una resistència de 10 kΩ la manté a GND en repòs. La sortida Y del darrer xip arriba a D4. Cada LED té una resistència de 330 Ω. La prova física dels muntatges resta pendent.

Els quaderns de 285 activitats conserven els índexs, els esborranys i les activitats superades. El fitxer també desa les prediccions. Les mesures de la simulació es tornen a prendre en cada execució.

Executeu `node thosdruino/tests/gates.cjs` amb `AVR_TGZ` configurat per provar els quatre exemples, la migració, les prediccions i els errors. Per provar els dos reptes, `GATE_SOLUTIONS` pot apuntar a la carpeta dels programes docents descomprimits. El solucionari de LABS V es conserva fora del repositori.

#### 02 · Lògica combinacional

La segona targeta introdueix tres portes i les combina en un semisumador. Abans de simular, predigueu cada sortida per a totes les combinacions de polsadors. Escriviu l’exemple línia a línia a l’editor. Amb la simulació en marxa, canvieu de columna o toqueu els polsadors del muntatge.

| Activitat | Xip | Què cal observar |
| --- | --- | --- |
| NAND · Dues claus, un xip | 74HC00 | Compareu la taula amb l’AND seguida de NOT de la targeta 01. El LED vermell indica que falta alguna clau. |
| NOR · Sala lliure | 74HC02 | El verd indica que cap dels dos seients està ocupat. La primera porta té la sortida al pin 1 i les entrades als pins 2 i 3. |
| XOR · Vots diferents | 74HC86 | Compareu els casos de desacord amb els de coincidència. Quina diferència hi ha entre OR i XOR? |
| Semisumador · 1 + 1 | 74HC86 i 74HC08 | Els dos xips reben A i B. La XOR calcula la suma Y i l’AND, el transport Z. L’Uno llegeix Y a D4 i Z a D7. |

Al **semisumador**, el vermell de l’esquerra (D6) val dues unitats i el verd de la dreta (D5) en val una. A la taula, llegiu els bits en l’ordre ZY. Amb els dos polsadors premuts veureu `1 + 1 = 10₂`. La xifra de la taula es calcula amb les sortides dels xips. El programa de l’alumne ha de reproduir-les amb els LED. Una predicció incorrecta i un error de programació reben indicacions separades.

En superar les quatre parts, es desbloquegen **Inversor amb NAND** i **Comparador d’un bit**. Cada repte té tres pistes i comença amb l’editor buit. Al primer es comprova el temps d’encesa i d’apagada del pilot. Al segon, els LED han de distingir els dos sentits de la comparació i l’empat. Els programes docents i el solucionari són externs a l’aplicació.

Els quaderns de 291 activitats conserven els índexs de les activitats, els programes, el progrés i les prediccions anteriors. Les sis noves activitats s’afegeixen al final. Executeu `node thosdruino/tests/gates.cjs --combination` per provar la targeta amb `AVR_TGZ`. Si definiu `GATE_SOLUTIONS`, feu-lo apuntar a la carpeta dels dos programes docents de la targeta 02. La prova física resta pendent.

#### 03 · Dibuixem xifres

Les cinc parts guiades fan servir un **5161AS de càtode comú** amb els dos terminals K a GND. D2–D8 controlen A–G, en aquest ordre, i D9 controla el punt decimal (DP). Cada LED té una resistència d’1 kΩ en sèrie.

Abans de simular, feu clic a les lletres del panell **Explora**. Si activeu B i C, veureu un 1 i el patró `0b00000110 = 6`. El valor 6 indica quins bits estan actius. En prémer **Simula**, el panell passa a **Uno en directe** i mostra els segments que encén el programa a través del circuit. El corrector mesura el temps a partir dels cicles de l’Uno virtual.

| Part | Què cal programar |
| --- | --- |
| El primer 1 | Deixeu B i C encesos. |
| De l’1 al 7 | Canvieu només A cada 500 ms. |
| Un 8 amb punt | Enceneu A–G i feu canviar el punt cada 500 ms. |
| Una xifra en un byte | Alterneu el 2 i el 5 cada segon amb dos patrons binaris i `bitRead`. |
| Comptem del 0 al 9 | Recorreu els deu patrons de la taula a mig segon per xifra. |

Els dos reptes comencen amb l’editor buit i ofereixen tres pistes cadascun.

- **Dau electrònic.** Amb D10 configurat com a `INPUT_PULLUP`, manteniu premut el polsador del circuit o el botó del panell. També podeu enfocar el botó i mantenir premuda la barra espaiadora. El dau comença a l’1, avança cada 100 ms i torna a l’1 després del 6. Feu una volta sencera, deixeu anar el botó i comproveu que es manté l’última cara. El resultat depèn de quan deixeu anar el polsador.
- **Compte enrere.** Mostreu del 5 al 0 un segon per xifra. Només el zero porta el punt. El corrector espera que torni el 5 per comprovar la durada del zero.

Els quaderns de 297 activitats conserven els esborranys, el progrés i les prediccions. Les set activitats noves s’afegeixen al final. Executeu `node thosdruino/tests/digits.cjs` amb `AVR_TGZ` configurat. Per provar també els reptes, definiu `DIGIT_SOLUTIONS` amb la carpeta externa que conté `DauElectronic` i `CompteEnrere`. La prova física resta pendent.

#### 04 · Codifiquem i descodifiquem

Els muntatges utilitzen dos xips que ja es poden programar en mode lliure. La primera meitat de la targeta treballa les entrades actives a nivell baix i la prioritat. La segona passa del codi binari decimal (BCD) a la xifra visible.

| Part | Què cal programar |
| --- | --- |
| Hi ha algú? | Llegiu /GS a D5. Enceneu el verd de D6 si alguna entrada del 74HC148 està activa. |
| Qui té prioritat? | Invertiu /A0, /A1 i /A2 (D2–D4). Mostreu el número de l’entrada guanyadora en binari amb els LED de D6, D7 i D8, de pesos 1, 2 i 4. |
| Quatre bits, set segments | Amb LE baix, alterneu el 3 i el 6 cada segon al CD4511. Compareu els quatre bits amb els segments encesos. |
| Del 0 al 9 en BCD | Envieu les deu xifres a les entrades A–D amb `bitRead`, mig segon per xifra. |
| La memòria del CD4511 | Mostreu un 3, pugeu LE i envieu un 7. El 3 queda retingut fins que torneu a abaixar LE. Cada pas dura un segon. |

**74HC148.** El muntatge utilitza I1, I3 i I6 d’esquerra a dreta. Cada polsador porta l’entrada a GND i una resistència de 10 kΩ la manté a 5 V en repòs. Les altres entrades es mantenen a 5 V i /EI a GND. En simular, trieu una de les vuit combinacions del panell o toqueu els polsadors del dibuix per activar-los i desactivar-los. La comprovació de cada combinació requereix una resposta estable dels LED.

**CD4511.** D2–D5 controlen A–D i D6 controla LE. /LT i /BI es mantenen a 5 V. El 5161AS té els càtodes a GND, una resistència d’1 kΩ per segment i el punt decimal lliure. El panell compara el BCD de l’Uno amb els segments reals del circuit virtual. El corrector comprova la configuració de les sortides, la seqüència, LE i la durada de cada pas.

Els reptes **Indicador de prioritat** i **Dígit congelat** es desbloquegen en superar les cinc parts. Tenen tres pistes cadascun. Al primer, només s’encén el LED de la petició guanyadora. Al segon, l’Uno envia 4, 5, 6 i 7, però el visualitzador mostra 4, 4, 4 i 7.

Els quaderns de 304 activitats mantenen els índexs, els programes, el progrés i les prediccions. Executeu `node thosdruino/tests/coding.cjs` amb `AVR_TGZ` configurat per comprovar-ho. Amb `CODING_SOLUTIONS` apuntant a la carpeta externa que conté `IndicadorPrioritat` i `DigitCongelat`, la prova també executa les solucions dels reptes i variants incorrectes. Queda pendent la prova física.

#### 05 · Més pins amb menys cables

Amb el 74HC595, tres pins de l’Uno controlen vuit LED. Amb el 74HC165, tres pins més permeten llegir vuit polsadors. El repte final combina els dos muntatges en dues protoboards amb alimentació comuna.

| Part | Què cal programar |
| --- | --- |
| Tres pins, vuit LED | Envieu `00000101` amb `shiftOut` i MSBFIRST per encendre QA i QC. |
| Dos patrons alterns | Alterneu `10101010` i `01010101` cada 500 ms. |
| Preparem el canvi | Manteniu `00001111` als LED mentre el registre ja conté `11110000`. Al cap d’un segon, actualitzeu els LED. Espereu un segon més i repetiu. |
| El primer bit és H | Captureu les entrades amb /PL. Llegiu QH abans del primer pols de CLK i copieu H al LED de D8. |
| Una clau de vuit bits | Reconstruïu el byte de H a A. El verd s’encén només amb H, C i A premuts, és a dir, `10000101`. |

**Sortides.** D2 envia les dades a SER, D3 marca els polsos de SRCLK i D4 controla RCLK. /OE va a GND i /SRCLR a 5 V. Cada LED té una resistència d’1 kΩ. El panell mostra els bits de H a A. La fila **Dins** representa el registre de desplaçament i la fila **LED**, les sortides de QH a QA després del flanc de pujada de RCLK.

**Entrades.** D5 governa /PL, D6 controla CLK i D7 rep QH. INH i SER van a GND. Cada polsador porta l’entrada a 5 V i una resistència de 10 kΩ la manté a GND en repòs. Llegiu QH abans de cada flanc ascendent de CLK. Les lletres del panell i els polsadors del dibuix es poden activar i desactivar individualment. El botó **Prova** aplica la següent combinació pendent. El programa de l’alumne ha de llegir-la i governar les sortides.

Els dos reptes comencen amb l’editor buit i ofereixen tres pistes cadascun.

- **Llum viatgera.** Desplaceu un únic LED encès de QA fins a QH a intervals de 250 ms. La verificació inclou la tornada a QA.
- **Copiar vuit entrades a vuit LED.** Connecteu els dos registres mitjançant el programa. El corrector prova el repòs, cada entrada per separat, `10100101` i tots els polsadors alhora. Compareu els dos rengles del panell.

Els quaderns de 311 activitats conserven els índexs, els esborranys, les prediccions i el progrés. Executeu `node thosdruino/tests/shift.cjs` amb `AVR_TGZ` configurat per provar els muntatges i els exemples. Amb `SHIFT_SOLUTIONS` apuntant a la carpeta externa que conté `LlumViatgera` i `CopiarEntrades`, també s’executen les solucions dels reptes i variants incorrectes. Queda pendent la prova física.

#### 06 · El rellotge del circuit

El NE555 en mode astable genera el senyal que l’Uno rep a D2. D6 governa RST. El panell dibuixa els canvis d’OUT observats durant l’últim segon de simulació. Per mesurar temps feu servir les lectures de l’Uno, ja que la gràfica està limitada per la freqüència d’actualització de la pantalla.

| Part | Què cal programar |
| --- | --- |
| El pols del NE555 | Activeu RST i copieu D2 al LED verd de D3 a cada volta, sense esperes. |
| Quant dura el HIGH? | Mesureu el temps alt amb `pulseInLong`. Envieu només els mil·lisegons amb `Serial.println` a 9600 bauds. El LED està connectat a OUT. |
| Resistència, condensador i període | Sumeu els temps alt i baix abans de dividir per 1000. Atureu la simulació per canviar RB o C i mesureu les tres combinacions amb el mateix programa. |
| Aturem el rellotge | Amb el polsador de D7 premut, abaixeu RST. OUT i el LED han de quedar apagats. Deixeu anar D7 per reprendre els polsos. |
| De Q0 a Q9 | Inicialitzeu el CD4017 a Q0 i copieu el rellotge de D2 a D3. Observeu una volta de deu passos fins que es torni a encendre el LED verd. |

**Mesures.** RA és de 10 kΩ. A les parts 6.2 i 6.3 el panell llegeix la sortida sèrie del programa i espera dues mesures correctes seguides. Amb RB de 10 kΩ i C de 10 µF, el temps alt mesurat és de 138 ms. El programa de la part 6.3 ha donat aquests períodes a l’Uno virtual amb divisió entera.

| RB | C | Període mesurat |
| --- | --- | ---: |
| 10 kΩ | 10 µF | 207 ms |
| 22 kΩ | 10 µF | 374 ms |
| 22 kΩ | 22 µF | 823 ms |

El quadern desa les mesures i la parella seleccionada. Si editeu el codi, s’esborren les mesures de la comparació. Les dades anteriors corresponen al model ideal. Al muntatge físic, els temps poden variar amb els components.

**Comptador.** Els muntatges amb dues protoboards comparteixen els 5 V i GND. D3 envia CLK, D4 governa RESET i D5 controla INH. Q0 és el LED verd i Q1–Q9 són vermells. Cada LED té una resistència d’1 kΩ. El polsador de D7 va a GND i es llegeix amb `INPUT_PULLUP`. Toqueu el botó del panell o el polsador del dibuix una vegada per prémer i una altra per deixar anar.

En els dos reptes, el NE555 continua actiu i CLK segueix OUT. A **Seqüència amb pausa**, INH conserva la posició mentre es prem D7. A **Comptador amb reinici**, RESET torna a Q0 i el manté fins que es deixa anar D7. El corrector observa el funcionament abans, durant i després de prémer. Cada repte té tres pistes i comença amb l’editor buit.

Els quaderns de 318 activitats mantenen els índexs, els programes, les prediccions i el progrés. Executeu `node thosdruino/tests/clock.cjs` amb `AVR_TGZ` configurat per verificar la targeta. Per incloure els dos reptes, definiu `CLOCK_SOLUTIONS` amb la carpeta externa que conté `SequenciaPausa` i `ComptadorReinici`. La prova física resta pendent.

#### 07 · De volts a bits i de bits a volts

Cinc parts guiades i dos reptes. L’alumnat escriu el programa i observa el que fan els xips del circuit amb les dades enviades per SPI. Els dos convertidors comparteixen D11 (DIN) i D13 (CLK). D10 selecciona l’MCP3008 i D9 l’MCP4921. D12 rep les dades de l’A/D. A0 mesura la tensió que genera el D/A.

| Part | Muntatge | Comprovació |
| --- | --- | --- |
| El potenciòmetre en 10 bits | Potenciòmetre i MCP3008 | Lectura de CH0 de 0 a 1023 a cinc posicions. |
| Dels bits als mil·livolts | MCP3008 | Estimació entera de 0 a 5000 mV, amb una multiplicació de 32 bits. |
| Mitja tensió | MCP4921 | El codi 2048 genera 2,50 V. L’Uno llegeix 512. |
| Dues tensions | MCP4921 | 1,25 V i 3,75 V durant un segon cadascuna, amb lectura a cada esglaó. |
| Del potenciòmetre a la sortida | Tots dos xips | Conversió de 10 a 12 bits i retorn a A0. |

El panell mostra els codis dels convertidors, la tensió generada i el nombre que envia el programa a 9600 bauds. Les posicions del potenciòmetre es poden provar en qualsevol ordre. El model fa servir una referència ideal de 5 V. El codi màxim del D/A produeix 5 × 4095 / 4096 V. La tensió real i la lectura de retorn poden variar.

Els dos reptes tenen l’editor buit i tres pistes cadascun. **Escala de quatre tensions** demana una seqüència periòdica de quatre esglaons. **Regulador invertit** relaciona els extrems oposats de les dues escales. El corrector comprova les transferències SPI, les lectures del convertidor intern de l’Uno i les línies del port sèrie. Els temps es mesuren amb els cicles de l’Uno virtual.

Els quaderns de 325 activitats conserven els índexs, els programes i el progrés. Executeu `node thosdruino/tests/conversion.cjs` amb `AVR_TGZ` configurat. Per provar els dos reptes, definiu `CONVERSION_SOLUTIONS` amb la carpeta externa que conté `EscalaTensions` i `ReguladorInvertit`. Queda pendent comprovar els muntatges amb els xips físics.

#### 08 · Un bit de memòria

Cinc parts guiades i dos reptes per descobrir quan un biestable D desa una dada. El 74HC74 de la paleta i el del quadern comparteixen el mateix model. Els muntatges inclouen un LED verd i un de vermell, cadascun amb una resistència d’1 kΩ. La gràfica sota el circuit mostra quatre senyals. Cada divisió horitzontal correspon a mig segon simulat.

| Part | Acció | Què cal observar |
| --- | --- | --- |
| Encén, recorda i esborra | Activeu /PRE i /CLR per separat amb CLK a 0. | Q conserva l’estat en deixar els dos controls a 1. |
| El moment de desar | Canvieu D mentre CLK és alt. | La baixada conserva el bit. La pujada següent desa la nova dada. |
| Escriu un bit a mà | Toqueu D7 per a la dada i D8 per al rellotge. | Deseu primer un 1 i després un 0. |
| Dos bits en cadena | Connecteu Q1 a la dada del segon biestable i compartiu CLK. | El verd s’encén una pujada abans que el vermell. El vermell ara indica Q2. |
| Un botó que commuta | Amb /Q unida a D, premeu D7 dues vegades. | Cada pulsació inverteix Q. Deixar anar el botó conserva el bit. |

Durant la simulació, els polsadors es poden accionar al muntatge o amb els botons de sota la gràfica. Un toc prem i el següent deixa anar. Els polsadors de l’Uno fan servir `INPUT_PULLUP`. La simulació ideal no reprodueix els rebots d’un contacte físic.

**Avís memoritzat** demana desar un avís de D7, conservar-lo, esborrar-lo amb D8 i registrar-ne un altre. **Divisor per dos** demana un rellotge d’1 Hz a D3 i una sortida de 0,5 Hz. La comprovació mesura vuit semiperíodes consecutius de 500 ms amb una tolerància de 25 ms i comprova Q a les pujades i les baixades. Els reptes tenen l’editor buit i tres pistes cadascun.

Els quaderns de 332 activitats conserven índexs, programes i progrés. Executeu `node thosdruino/tests/memory.cjs` amb `AVR_TGZ` configurat. Per provar els dos reptes, definiu `MEMORY_SOLUTIONS` amb la carpeta externa que conté `AvisMemoritzat` i `DivisorPerDos`. El fitxer `tests/free.cjs` també comprova els dos biestables amb els mateixos flancs i la lectura de les sortides des de l’Uno. Queda pendent la prova física.

#### 09 · Triem una entrada

El 74HC151 permet llegir un dels vuit polsadors. E0–E7 corresponen a D0–D7 del xip. Els polsadors connecten amb 5 V i cadascun té una resistència de 10 kΩ a GND. L’Uno selecciona el canal amb D2 (A, pes 1), D3 (B, pes 2) i D4 (C, pes 4). D5 activa el multiplexor a nivell baix. D6 llegeix Y, D7 llegeix W i D8 controla el LED verd amb una resistència d’1 kΩ.

| Part | Acció | Què cal observar |
| --- | --- | --- |
| Una entrada entre vuit | Trieu E0 amb CBA = 000. | El verd respon a E0 encara que canviï E1. |
| Tres bits per triar | Trieu E5 amb CBA = 101. | E2 no altera la lectura. |
| Habilitem i bloquegem | Manteniu E3 premut i alterneu /G cada segon. | W és la inversa de Y. Quan /G val 1, W queda a 1. |
| Una volta pels vuit canals | Seleccioneu E0–E7 amb `bitRead`, mig segon per canal. | El contorn groc avança una volta cada quatre segons. |
| Quants polsadors hi ha premuts? | Sumeu les vuit lectures i envieu el resultat per sèrie. | El comptador torna a zero al principi de cada exploració. |

Durant la simulació, toqueu els polsadors del muntatge o els botons del panell. El verd indica quins estan premuts i el contorn groc assenyala el canal seleccionat. El botó **Prova** aplica la combinació proposada. Els patrons binaris del panell es llegeixen d’E7 a E0. En els recorreguts ràpids, el simulador registra els canals visitats entre actualitzacions de pantalla.

**Selector de zones** demana recórrer E1, E4 i E7 durant un segon cadascuna amb dos patrons d’entrada. **Explorador d’entrades** demana enviar el número més baix entre els polsadors premuts, o −1 quan no n’hi ha cap. El corrector prova els vuit canals individuals, cap entrada i tres casos de prioritat. Els dos reptes comencen en blanc i tenen tres pistes.

Els quaderns de 339 activitats mantenen els índexs, els esborranys i el progrés. Executeu `node thosdruino/tests/mux.cjs` amb `AVR_TGZ` configurat. Per incloure els dos reptes, definiu `MUX_SOLUTIONS` amb la carpeta externa que conté `SelectorZones` i `ExploradorEntrades`. La prova del 74HC151 a `tests/free.cjs` comprova Y i W amb 128 combinacions de senyal, canal i habilitació. La prova física resta pendent.

#### 10 · Quan se supera el llindar

Amb aquesta targeta es tanca LABS V amb 10 targetes, 48 parts guiades i 20 reptes. L’LM393 compara la tensió que produeix un divisor amb LDR i resistència de 10 kΩ amb dos límits. Una segona resistència de 10 kΩ i el potenciòmetre de 10 kΩ en sèrie entre 5 V i GND donen una referència de 2,50 V. El cursor permet triar el límit inferior entre 0 i 2,50 V.

- **D2** rep OUT1. Val 1 quan la tensió de la LDR supera la del cursor.
- **D3** rep OUT2. Val 1 quan la tensió de la LDR queda per sota de 2,50 V.
- **D4 i D5** governen el LED verd i el vermell, cadascun amb una resistència d’1 kΩ.
- Cada sortida del comparador té una resistència de polarització de 10 kΩ a 5 V.

| Part | Acció | Què cal observar |
| --- | --- | --- |
| Falta llum? | Copieu OUT2 al vermell. | El vermell s’apaga en arribar a 2,50 V. |
| Un llindar ajustable | Copieu OUT1 al verd. | Amb la mateixa llum, moure el cursor pot invertir el resultat. |
| Dos comparadors en un xip | Mostreu els dos senyals alhora. | Dins de la finestra s’encenen tots dos LED. |
| Tres zones de llum | Envieu 0, 1 o 2 al monitor sèrie. | Diferencieu la zona baixa, la intermèdia i l’alta. |
| Un fanal que recorda | Enceneu el verd per sota del límit inferior i apagueu-lo per sobre del superior. | A la zona intermèdia l’estat depèn del recorregut anterior. |

A sota del circuit, la marca groga mostra la tensió de la LDR. La franja entre el llindar del cursor i els 2,50 V representa la finestra. Els percentatges de llum simulen la variació de la resistència de la LDR, sense calibratge en lux. El botó **Prova** aplica els valors de cada pas en ordre. També es poden moure els dos controls a mà.

**Alarma de llum** demana fer parpellejar el vermell 250 ms encès i 250 ms apagat si se supera el llindar ajustable. En repòs només s’encén el verd. **Detector de finestra** demana encendre el verd dins del rang o el vermell a fora i enviar −1, 0 o 1 a 9600 bauds. Els dos reptes comencen en blanc i tenen tres pistes.

Els quaderns de 346 activitats mantenen els índexs, els esborranys i el progrés. Executeu `node thosdruino/tests/comparator.cjs` amb `AVR_TGZ` configurat. Per incloure els dos reptes, definiu `COMPARATOR_SOLUTIONS` amb la carpeta externa que conté `AlarmaLlum` i `DetectorFinestra`. La prova de l’LM393 a `tests/free.cjs` fa servir altres pins, una referència fixa independent i errors de connexió. Queda pendent la prova amb el material de l’aula.

#### Possibles ampliacions

El transistor, el díode i la càrrega i descàrrega RC es reserven per a electrònica analògica. Un projecte posterior podria combinar el comparador, la memòria i un indicador.

### LABS VI · ESP32

**01 · Del pin de l’Uno al GPIO.** Trieu la placa sota el circuit. El quadern conserva el model i el codi. La targeta comença amb un LED encès, continua amb un parpelleig de 500 ms per nivell i introdueix el polsador amb INPUT_PULLUP. A la quarta part, cada pulsació commuta el LED una sola vegada. Als dos reptes cal escriure des de zero la llum de repòs i un interruptor que compta parelles de pulsacions.

- [ESP32-DevKitC V4 de 38 pins](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html) o [DOIT DevKit V1 de 30 pins](https://www.circuitstate.com/wp-content/uploads/2022/12/ESP32-DevKit-V1-Pinout-r0.1-CIRCUITSTATE-Electronics.pdf). Comproveu la serigrafia de la placa real. Utilitzeu la numeració GPIO, independentment de la posició del connector.
- GPIO18 → 330 Ω → ànode del LED vermell, càtode → GND. GPIO19 → polsador → GND. [INPUT_PULLUP](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html) dona HIGH en repòs i LOW en prémer. Feu servir lògica de 3,3 V i eviteu aplicar 5 V als GPIO.
- Premeu el polsador al circuit o al panell i seguiu els avisos. El corrector observa els canvis de sortida entre fotogrames i comprova també el manteniment i l’alliberament.
- **Abast del simulador.** El Worker compila el codi Arduino portable sense modificar-lo amb AVR-GCC per a una Mega virtual. AVR8js executa la lògica digital dels pins 18 i 19 sobre el muntatge. No emula el processador Xtensa, els rebots físics, la ràdio ni les biblioteques específiques d’ESP32. L’artefacte AVR és intern. El botó .ino descarrega el codi font actual. Per provar-lo a la placa cal compilar-lo per al model ESP32 amb eines externes. THOSDRUINO no ofereix ni HEX ni càrrega USB per a aquesta activitat.
- [Prova local](tests/gpio.cjs) amb Chrome i AVR_TGZ. GPIO_SOLUTIONS pot apuntar a la carpeta privada dels dos programes docents.

**02 · Llum a mida.** Muntatge guiat amb el cursor d’un potenciòmetre de 10 kΩ al GPIO34 i els extrems a GND i 3,3 V. El GPIO4 alimenta el LED vermell a través d’una resistència de 330 Ω. El càtode va a GND. Es pot triar la DevKitC V4 de 38 pins o la DevKit V1 de 30 pins sense perdre l’esborrany.

1. Llegiu el potenciòmetre al monitor sèrie a 9600 bauds. El simulador utilitza una escala ideal de 12 bits. Al mínim, al centre i al màxim mostra 0, 2048 i 4095. A la placa els extrems poden saturar i la lectura pot fluctuar.
2. Enceneu el LED a partir de 2048 i comproveu què passa a 2047.
3. Proveu un valor PWM constant de 64 i comproveu que no depèn del cursor.
4. Dividiu la lectura per 16. Amb divisió entera, els tres punts de referència donen 0, 128 i 255.

El control lliscant admet 4096 posicions. Les cinc dreceres i el botó «Ves a» permeten comparar valors exactes. Els reptes demanen invertir el regulador i programar tres zones amb límits a 1024 i 3072. Consulteu les API d’Espressif per a [analogRead](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html) i [analogWrite](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ledc.html).

**Simulació.** En aquesta pràctica i al controlador de LABS VII · 02, una pestanya interna del compilador dirigeix la lectura del GPIO34 al canal A0 de la Mega virtual. El model hi lliura la mostra de 12 bits i el temporitzador genera els polsos del pin 4. El panell mostra el valor PWM programat i la brillantor segueix el temps realment actiu al simulador. La temporització de l’ESP32 físic i la seva resposta analògica queden fora del model. El fitxer .ino és el text de l’editor, sense l’adaptador ni el binari AVR. Per a la placa física cal compilar-lo externament amb Arduino-ESP32.

[Prova local](tests/dimmer.cjs) amb Chrome i AVR_TGZ. DIMMER_SOLUTIONS permet comprovar també els dos programes docents externs. Els quaderns de 359 activitats mantenen els índexs i el progrés.

**03 · Estació de sobretaula.** Les dues plaques utilitzen el mateix programa. El circuit porta un mòdul DHT11 de tres pins amb DATA al GPIO4 i una OLED SSD1306 de 128 × 64 a l’adreça 0x3C. Tots dos mòduls tenen GND comú i alimentació de 3,3 V. Seguiu la serigrafia de cada mòdul físic i comproveu-ne la compatibilitat amb 3,3 V. El bus [I²C de l’ESP32](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/i2c.html) utilitza SDA al GPIO21 i SCL al GPIO22.

1. Escriviu HOLA a (0, 0) en lletra de mida 2 i envieu el búfer a la pantalla.
2. Actualitzeu la temperatura sense decimals cada dos segons.
3. Afegiu la humitat a (0, 24) i varieu les dues magnituds per separat.
4. Si el DHT11 deixa de respondre, esborreu els valors anteriors i mostreu ERROR. En tornar el senyal, recupereu les dues files sense reiniciar el programa.

El panell permet variar la temperatura i la humitat, desconnectar virtualment el DHT11 i preparar la prova següent. El corrector comprova la lectura del sensor i la imatge completa que el programa envia a la RAM de l’OLED. Utilitzeu la mida, les majúscules, els espais i les coordenades indicades. Els reptes proven els límits de temperatura i humitat, la desconnexió i la recuperació. Els llindars són criteris de programació per a la pràctica.

**Abast i biblioteques.** La simulació local amb AVR8js utilitza la Mega virtual per executar el codi Arduino. El circuit associa SDA i SCL al bus I²C de l’emulador. El DHT11 respon amb polsos temporitzats o deixa de respondre per simular una avaria. L’OLED rep ordres i píxels per Wire. El botó .ino descarrega el codi de l’alumne. Per provar-lo en una ESP32 real, cal compilar-lo externament amb Arduino-ESP32, DHT sensor library i Adafruit SSD1306 amb les seves dependències. Queden pendents les proves físiques.

El compilador carrega els fitxers DHT.h i DHT.cpp de [DHT sensor library 1.4.7](https://downloads.arduino.cc/libraries/github.com/adafruit/DHT_sensor_library-1.4.7.zip) d’Adafruit, amb [llicència MIT](lab/DHT_sensor_library-1.4.7/license.txt). SHA-256 de l’arxiu ZIP original `5c5d3881b49840c7be98cc0848a48930bbac364fadc7edb7965fe98f9bb1463f`. La pràctica fa servir l’API directa de DHT.h i les biblioteques locals Adafruit SSD1306 2.5.15 i GFX 1.12.4. Les targetes antigues conserven THOSDHT.h.

[Prova local](tests/desktop-station.cjs) amb Chrome i AVR_TGZ. DESKTOP_SOLUTIONS permet comprovar els dos programes docents externs. Els quaderns de 365 activitats conserven els índexs, els esborranys i el progrés.

**04 · Un registre de mesures.** Les dues ESP32 tenen un DHT11 de tres pins muntat a 3,3 V, DATA al GPIO4 i retorn a GND. El monitor sèrie del simulador s’obre a 9600 bauds. El sensor varia automàticament després de cada mostra. Desmarqueu **Automàtic** per ajustar manualment la lectura següent.

1. Feu servir `millis()` per escriure cada dos segons el temps des de l’arrencada i la temperatura entera.
2. Actualitzeu el mínim i el màxim de totes les mostres vàlides.
3. Manteniu un vector amb les tres últimes lectures en ordre cronològic. Les posicions buides valen −1.
4. Després de la quarta mostra, envieu **R**. Comproveu la resposta i la lectura periòdica següent.

El corrector contrasta les línies del monitor amb les lectures del DHT11 i el temps de l’emulador. Calen quatre mostres amb una pujada i una baixada. En les consultes també cal rebre l’ordre, respondre dins de 600 ms simulats i continuar mesurant. Els dos reptes demanen l’amplitud tèrmica i la consulta **H** de les tres últimes humitats amb la mitjana entera.

El quadern conserva el codi, el model i el progrés. El registre de mostres es guarda a la RAM del programa i torna a començar en reiniciar-lo. La simulació utilitza la Mega virtual i la mateixa biblioteca DHT de la targeta 03. Per provar una ESP32 física, descarregueu el fitxer .ino i compileu-lo externament amb Arduino-ESP32 i DHT sensor library. Queden pendents les proves a l’aula.

[Prova local](tests/logger.cjs) amb Chrome i AVR_TGZ. LOGGER_SOLUTIONS permet incloure les dues solucions docents externes. La prova recupera també un quadern anterior de 371 activitats.

**05 · Dues plaques es parlen.** Cada activitat té dos programes. Les pestanyes **A · Comandament** i **B · LED** canvien l’exemple i l’editor alhora. El selector aplica el model de 30 o de 38 pins a totes dues plaques. El monitor sèrie correspon a A, a 9600 bauds i sense final de línia. B porta un LED extern amb resistència de 330 Ω al GPIO18. Les plaques no tenen cables entre elles.

1. Envieu el caràcter 1 cada segon des d’A. B ha de rebre’l i encendre el LED.
2. Envieu 1 i 0 des del monitor d’A per controlar B.
3. Feu que B confirmi cada canvi. A ha d’imprimir el caràcter que rep.
4. Enceneu el LED, talleu l’enllaç, envieu 0 i espereu l’avís SENSE RESPOSTA. Restabliu l’enllaç i repetiu l’ordre.

Els reptes **Un sol botó** i **Llum de pas** comencen amb les dues pestanyes buides. El corrector observa els bytes del monitor, els dos sentits del trànsit, la sortida real del programa virtual de B i els temps. El quadern conserva les dues fonts i la pestanya activa. Si un programa falla en compilar, s’obre la pestanya corresponent. Durant la simulació, la pausa afecta les dues plaques i el seguiment de línies correspon a la pestanya visible.

**Abast de la simulació.** AVR-GCC genera dos binaris locals. Un Worker executa dues Mega virtuals independents amb AVR8js sobre el mateix rellotge. Un adaptador didàctic propi reprodueix el subconjunt de WiFi.h i ESP32_NOW_Serial.h dels exemples. El transport intern per USART3 verifica les adreces de destinació, el mode estació i el canal 1. El botó **Talla l’enllaç** interromp l’intercanvi en ambdós sentits sense apagar ni reiniciar les plaques. El model no emula la ràdio física, les interferències, la seguretat ni la pila completa de l’ESP32. No es fan connexions Wi-Fi ni calen credencials.

**Per a l’aula.** El botó **MAC?** sota el selector de model mostra com identificar les dues plaques amb un programa auxiliar. Descarregueu cada .ino amb la seva pestanya seleccionada i compileu-lo externament per a la placa corresponent. Les MAC decimals de pràctica són 2,0,0,0,0,1 per a A i 2,0,0,0,0,2 per a B. Substituïu `desti` d’A pels sis bytes de la MAC Wi-Fi en mode estació de B i a la inversa. Si els bytes són hexadecimals, poseu el prefix `0x` davant de cadascun. Utilitzeu la mateixa configuració de canal. Referències de l’API Arduino-ESP32 3.3.7 d’Espressif [ESP_NOW_Serial_Class](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/ESP_NOW/src/ESP32_NOW_Serial.h) i [exemple d’enllaç unicast](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/ESP_NOW/examples/ESP_NOW_Serial/ESP_NOW_Serial.ino). Queden pendents la compilació nativa i la prova de ràdio amb dues plaques físiques.

[Prova local](tests/pair.cjs) amb Chrome i AVR_TGZ. PAIR_SOLUTIONS permet executar els dos reptes a partir dels quatre programes privats. La prova recupera un quadern de 377 activitats.

**06 · Un comandament de proximitat.** Una ESP32 de 30 o 38 pins controla un LED extern amb resistència de 330 Ω al GPIO18. La placa és el servidor BLE. El mòbil virtual sota el circuit fa de client. **Guia BLE** mostra els identificadors i com fer la prova amb material físic. Cada part comença amb el muntatge preparat i un exemple comentat per escriure amb el teclat.

1. Descobriu THOS-LED, connecteu el mòbil i llegiu 0 a ESTAT.
2. Escriviu 1 i 0 a ORDRE i observeu el LED. Aquesta part només ofereix escriptura.
3. Demaneu la lectura d’ESTAT després de cada ordre. La pantalla del mòbil conserva l’última lectura fins a la consulta següent.
4. Enceneu el LED, desconnecteu el mòbil i espereu un nou anunci. Torneu a connectar i llegiu 1 sense reenviar cap ordre. Després apagueu i llegiu 0.

A les tres primeres parts, reinicieu el programa si desconnecteu abans d’acabar. La quarta introdueix la detecció d’una desconnexió i la represa dels anuncis. Els reptes **Filtra les ordres** i **Apagada per desconnexió** demanen, respectivament, comunicar un error conservant el LED i recuperar la connexió amb la llum apagada. Cada repte té tres pistes.

**Abast de la simulació.** El Worker compila el codi amb AVR-GCC per a una Mega virtual. Un adaptador didàctic propi implementa el subconjunt de BLEDevice.h dels exemples. El model local admet un client, un servei i dues característiques de text d’un caràcter. El mòbil comprova l’anunci, els UUID i els permisos de lectura i escriptura. El corrector observa els canvis del GPIO18 i la resposta llegida durant la seqüència. El navegador no accedeix al Bluetooth físic. Queden fora del model la distància, la cobertura, l’aparellament, les notificacions i la seguretat del protocol.

**Per a l’aula.** Descarregueu el .ino, assigneu un nom curt diferent per grup i compileu-lo externament per a la placa corresponent amb Arduino-ESP32. Feu servir un client BLE de mòbil que permeti escriure i llegir en UTF-8. Els identificadors comparteixen el sufix `-2a14-4b79-860b-54484f534c45`. El servei comença per `b1000001`, ORDRE per `b1000002` i ESTAT per `b1000003`. Escriviu text sense salt de línia. Els exemples són per a una pràctica de LED sense dades personals. Referències de l’API Arduino-ESP32 3.3.7 d’Espressif [servidor BLE](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/BLE/examples/Server/Server.ino), [característiques](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/BLE/src/BLECharacteristic.h) i [represa dels anuncis](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/BLE/examples/Notify/Notify.ino). Queden pendents la compilació nativa i les proves físiques.

[Prova local](tests/ble.cjs) amb Chrome i AVR_TGZ. BLE_SOLUTIONS permet executar els dos programes docents externs. La prova recupera un quadern de 383 activitats.

**07 · Xarxa local de pràctiques.** A la pestanya **A · Xarxa**, la placa crea el punt d’accés i envia el resultat al monitor de 9600 bauds. A **B · DHT11**, la segona placa es connecta a A i llegeix el sensor de 3,3 V del GPIO4. El selector aplica el model de 30 o de 38 pins a totes dues plaques. El botó **Guia Wi-Fi** explica les adreces, el port i com preparar el material físic.

1. Feu que A escrigui CONNECTAT quan detecti un client. El nom i la clau de prova han de coincidir a les dues plaques.
2. Envieu la temperatura entera cada dos segons a l’adreça de la passarel·la de B, port UDP 4210. Després de la primera mostra, moveu el lliscador.
3. Afegiu al principi del paquet un byte amb el número de mostra, començant per 1. **Duplica** injecta a A una còpia del darrer paquet. Si el número coincideix amb l’anterior, escriviu REPETIT. La temperatura es pot repetir encara que la mostra sigui nova.
4. Premeu **Talla Wi-Fi**, canvieu la temperatura i premeu **Restableix Wi-Fi** quan s’activi. La cobertura torna, però és el programa de B qui ha de recuperar la connexió i continuar la numeració.

**Màxim d’humitat** combina el filtre de còpies amb un màxim acumulat. **Avís de pèrdua** demana un sol avís després de quatre segons sense mesures i recuperar el registre. Els reptes comencen amb les dues pestanyes buides i tenen tres pistes cadascun.

**Abast de la simulació.** El Worker de dues plaques executa dos binaris AVR independents sobre el mateix rellotge virtual. El DHT11 respon al programa de B amb polsos temporitzats. L’adaptador local de WiFi.h i WiFiUdp.h simula el punt d’accés, una estació i l’enviament de B cap a A. Admet els paquets petits de la pràctica, amb un màxim de 16 bytes. El filtre proposat només identifica còpies consecutives. El comptador d’un byte torna a 0 després del 255. No es modelitzen la ràdio física, el xifratge, la pila IP completa ni Internet. El control de cobertura actua dins de la simulació.

**Per a l’aula.** THOS-LAB i thos2026 són dades de prova visibles al codi i al quadern. No hi escriviu credencials personals ni del centre. Per a les plaques físiques, descarregueu cada .ino, feu servir un nom i una clau de pràctiques diferents per a cada grup i poseu-los iguals als dos programes. Compileu-los externament amb Arduino-ESP32. B també necessita DHT sensor library. Inicieu primer A i després B. Referències de l’API Arduino-ESP32 3.3.7 d’Espressif [punt d’accés](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/WiFi/src/WiFiAP.h), [estació](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/WiFi/src/WiFiSTA.h) i [UDP](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/Network/src/NetworkUdp.h). Queden pendents la compilació nativa i les proves físiques de cobertura i reconnexió.

[Prova local](tests/wifi.cjs) amb Chrome i AVR_TGZ. WIFI_SOLUTIONS permet executar els dos reptes a partir dels quatre programes privats. La prova recupera un quadern de 389 activitats.

**08 · Mesurar i dormir.** L’ESP32 de 30 o 38 pins té un DHT11 alimentat a 3,3 V amb dades al GPIO4. El monitor funciona a 9600 bauds. El repòs lleuger conserva el comptador i permet continuar el programa en despertar. Consulteu els [modes de repòs d’Espressif](https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/sleep_modes.html).

1. Programeu el temporitzador en microsegons i escriviu DESPERT després de cada repòs de dos segons.
2. Llegiu la temperatura en despertar. Podeu desmarcar Automàtic i canviar el sensor durant el repòs.
3. Compteu les lectures vàlides després de cada repòs de quatre segons.
4. Compareu quatre intervals de dos segons amb dos intervals de quatre. Cada bloc suma vuit segons de repòs. Llegir el sensor i transmetre les dades requereix temps addicional.

**Reptes.** A «El rècord d’humitat» cal conservar el màxim entre despertars. A «Repòs a mida» la temperatura determina la durada del repòs següent. El corrector observa els intervals, les lectures del DHT11 i les línies del monitor. Un `delay()` no activa el temporitzador de repòs.

**Abast.** El Worker de la Mega virtual suspèn l’execució durant el repòs i avança el rellotge virtual amb una acceleració nominal de ×4. Pausa congela el temps i Pas a pas completa el repòs en curs. L’adaptador local d’`esp_sleep.h` admet `esp_sleep_enable_timer_wakeup()` i `esp_light_sleep_start()` entre 1 ms i 60 s. No modelitza el consum elèctric, el repòs profund ni altres fonts de despertar. Descarregueu el .ino per compilar-lo externament amb Arduino-ESP32 i les biblioteques del DHT11. Queden pendents les proves a les plaques físiques. El binari AVR és intern i la càrrega USB per a ESP32 queda desactivada.

[Prova local](tests/sleep.cjs) amb Chrome i AVR_TGZ. SLEEP_SOLUTIONS pot apuntar als dos programes docents privats. La prova recupera un quadern de 395 activitats.

### LABS VII · Projectes IoT

**01 · Estacions d’aula.** El projecte té tres muntatges preparats i tres programes independents. Les pestanyes A, B i C canvien l’exemple, l’editor, el seguiment de línies i el fitxer .ino que es descarrega. Els botons **Tots**, **A**, **B** i **C** sota el circuit enquadren els muntatges sense canviar el codi. El selector aplica el model de 30 o 38 pins a totes les plaques. El quadern conserva les tres pestanyes, l’última seleccionada i el progrés.

| Placa | Muntatge a 3,3 V | Funció |
| --- | --- | --- |
| A · Central | OLED SSD1306 de 128 × 64 a 0x3C, SDA al GPIO21 i SCL al GPIO22 | Crea el punt d’accés i escolta al port UDP 4210. |
| B · Finestra | DHT11 al GPIO4 | Envia l’identificador 1 i els graus enters. |
| C · Porta | DHT11 al GPIO4 | Envia l’identificador 2 i els graus enters. |

1. Connecteu B i C a la xarxa d’A. L’OLED indica N 2 quan hi ha dos clients.
2. Envieu només l’identificador cada dos segons a l’adreça de la passarel·la. La central reconeix les dues estacions per separat.
3. Afegiu al paquet la temperatura en un segon byte. Compareu els dos lliscadors amb les files B i C de l’OLED. **Prova següent** modifica les condicions per comprovar cada zona.
4. Afegiu a la tercera fila la mitjana entera de les dues temperatures. Observeu què passa quan la suma és senar.

**Reptes.** A «L’estació absent» interrompeu els paquets de B i després els de C. La central ha d’indicar ABSENT després de cinc segons sense dades de la zona afectada i recuperar-ne la temperatura quan torni a rebre paquets. A «El contrast entre zones» comproveu la diferència absoluta amb temperatures intercanviades, iguals i separades per més de deu graus. Els reptes tenen tres pistes i les tres pestanyes buides.

**Simulació.** El Worker executa tres programes compilats localment amb AVR-GCC sobre tres Mega virtuals d’AVR8js. Les dues línies de dades dels DHT11 són independents. L’adaptador de Wi-Fi i UDP de LABS VI admet aquí dues estacions i una cua de vuit paquets per a la central. La prova d’absència interromp la recepció de paquets, mantenint la connexió. El corrector observa els enviaments, les lectures del sensor i la memòria de píxels de l’OLED. No hi ha connexió a cap xarxa física, servei de missatgeria ni servidor extern.

**Per a l’aula.** Els noms i les claus dels exemples són de prova i queden visibles al quadern. No hi poseu credencials personals ni del centre. Utilitzeu un nom i una clau diferents per grup i iguals a les tres plaques. Descarregueu cada .ino i compileu-lo externament amb Arduino-ESP32. A necessita Adafruit SSD1306 i Adafruit GFX. B i C necessiten DHT sensor library. Inicieu primer A i després B i C. La compilació nativa, la ràdio i les proves físiques queden pendents. THOSDRUINO manté desactivada la càrrega USB per a ESP32. Referències d’Espressif per a Arduino-ESP32 3.3.7 sobre el [punt d’accés](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/WiFi/src/WiFiAP.h) i els [paquets UDP](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/Network/src/NetworkUdp.h).

[Prova local](tests/classroom.cjs) amb Chrome i AVR_TGZ. CLASSROOM_SOLUTIONS pot apuntar a la carpeta privada dels sis programes docents. La prova recupera un quadern de 401 activitats.

**02 · Hivernacle autònom.** La placa A crea la xarxa i mostra la informació al monitor sèrie a 9600 bauds. La placa B llegeix la humitat del sòl i decideix localment si cal regar. Trieu el model de 30 o de 38 pins i escriviu el codi de les dues pestanyes. El botó **Guia del reg** sota el circuit explica la connexió i el calibratge.

| Connexió de B | Funció |
| --- | --- |
| YL-69 compatible amb 3,3 V · VCC a 3,3 V, GND a massa, AO al GPIO34 i DO lliure | Lectura analògica de la humitat del sòl. |
| GPIO18 → 330 Ω → ànode del LED verd · càtode a GND | Representació de l’ordre de reg. El projecte no acciona cap bomba. |

1. Convertiu la lectura del GPIO34 en un percentatge orientatiu d’humitat del sòl amb `map()` i limiteu el resultat de 0 a 100 amb `constrain()`. Envieu un byte cada segon a la passarel·la pel port UDP 4210.
2. Enceneu el LED al 35 % o menys. A mostra només l’estat del reg. Compareu el 35 % i el 36 %.
3. Envieu dos bytes, primer la humitat i després l’estat del pin. Comproveu la línia del monitor amb terra seca i humida.
4. Premeu **Talla Wi-Fi**. A ha d’escriure SENSE DADES una sola vegada al cap de tres segons sense paquets. Restabliu la cobertura perquè B pugui reconnectar-se.

**Reptes.** A «Reg sense oscil·lacions» el reg comença al 30 % o menys i s’atura al 60 % o més. Entre llindars conserva l’estat. Al 45 % compareu les dues trajectòries. A «Reg sense cobertura» repetiu el control amb la xarxa tallada i recupereu la lectura actual en reconnectar. Tots dos reptes comencen amb les dues pestanyes buides i disposen de tres pistes.

**Abast.** El simulador comparteix l’adaptador de 12 bits de LABS VI · 02 i la xarxa local de LABS VI · 07. El corrector observa les conversions, la sortida del GPIO18, els paquets rebuts, els temps i les línies del monitor. Tallar la cobertura només afecta la xarxa virtual. Els programes s’executen sobre dues Mega virtuals. Els .ino es descarreguen per separat i cal compilar-los externament per a ESP32. No hi ha càrrega USB d’ESP32.

**A l’aula.** Les referències 3400 en sec i 1000 en humit són valors didàctics del simulador. Mesureu els dos extrems amb la sonda real per calibrar-la. Consulteu la [lectura analògica d’Arduino-ESP32](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html). Feu servir un nom i una clau de prova diferents per grup i iguals a A i B. No deseu credencials reals al quadern. Inicieu A abans de B. Queden pendents la compilació nativa, el calibratge i les proves físiques de xarxa.

[Prova local](tests/grow.cjs) amb Chrome i AVR_TGZ. GROW_SOLUTIONS pot apuntar a la carpeta privada dels quatre programes docents. La prova recupera un quadern de 407 activitats.

**03 · Bústia d’avisos.** Dues ESP32 de 30 o de 38 pins es comuniquen per ESP-NOW al canal 1. La placa B detecta el pas d’una persona i la placa A registra l’avís al monitor sèrie a 9600 bauds. Escriviu els programes de les dues pestanyes i premeu **Simula**.

| Connexió de B | Funció |
| --- | --- |
| HC-SR501 · VCC a la font externa de 5 V, GND comú amb B i OUT al GPIO19 | **Simula moviment** activa l’entrada durant tres segons de simulació. Espereu que torni al repòs per activar-la de nou. |
| GPIO18 → 330 Ω → ànode del LED vermell · càtode a GND | Al principi indica moviment. A partir de la tercera part indica que falta una confirmació. |

| Part | Què cal observar |
| --- | --- |
| Algú ha passat! | Un sol canvi de baix a alt envia una M. El monitor mostra MOVIMENT una vegada. |
| Un número per avís | Dos moviments separats generen AVIS 1 i AVIS 2. |
| Rebut i confirmat | A retorna el número al cap de mig segon. El LED s’apaga mentre el PIR encara està actiu. |
| Una confirmació perduda | Premeu **Perd la confirmació** abans del moviment. Al cap d’un segon B torna a enviar el mateix byte. A escriu dues vegades AVIS 1. |

**Reptes.** A «Un avís, una línia», A ha de confirmar també les còpies i escriure cada avís una sola vegada. A «Dos avisos pendents», talleu l’enllaç, simuleu dos moviments i restabliu-lo. B ha de mantenir el LED encès fins que hagi lliurat tots dos avisos en ordre. La prova treballa amb una cua de dos avisos en memòria i sense reinicis. Cada repte té tres pistes i les dues pestanyes buides.

**Simulació.** Dos programes compilats amb AVR-GCC s’executen sobre dues Mega virtuals. El simulador controla l’entrada del PIR i el lliurament de bytes. El codi de l’alumnat decideix quan enviar, confirmar i repetir. El corrector observa els bytes, el temps virtual, el LED i les línies del monitor. No hi ha trànsit de ràdio real.

**A l’aula.** Comproveu el pinatge i el temps de repòs del [PIR HC-SR501](https://joy-it.net/files/files/Produkte/SEN-HC-SR501/SEN-HC-SR501_Manual_2024-04-16.pdf). Els 5 V alimenten només el sensor. Comproveu que OUT sigui compatible amb 3,3 V abans de connectar-lo. Al botó **MAC?** trobareu com consultar les adreces. Descarregueu cada .ino, substituïu la MAC de destinació per la de l’altra placa i compileu externament amb [ESP32_NOW_Serial d’Arduino-ESP32](https://github.com/espressif/arduino-esp32/blob/3.3.7/libraries/ESP_NOW/src/ESP32_NOW_Serial.h). Queden pendents la compilació nativa i la prova física.

[Prova local](tests/inbox.cjs) amb Chrome i AVR_TGZ. INBOX_SOLUTIONS pot apuntar a la carpeta privada dels quatre programes docents. La prova recupera un quadern de 413 activitats.

**04 · Edifici connectat.** Dues ESP32 de 30 o de 38 pins comparteixen l’ocupació de diverses sales. La placa B publica un missatge per sala cada segon. La central A se subscriu als temes que vol escoltar i presenta les lectures al monitor sèrie a 9600 bauds. **Guia MQTT** explica com es reparteixen els missatges.

| Polsador de B | GPIO amb INPUT_PULLUP | Tema |
| --- | --- | --- |
| Aula · esquerra | 19 | `edifici/aula` |
| Taller · centre | 18 | `edifici/taller` |
| Laboratori · dreta | 4 | `edifici/lab` |

Cada polsador uneix el GPIO amb GND en prémer-lo. Un clic al circuit o al botó de la sala manté el contacte tancat fins al clic següent. El valor LOW representa una sala ocupada. B publica el caràcter 1 si està ocupada i 0 si està lliure.

| Part | Què cal observar |
| --- | --- |
| El primer missatge | B envia un 1 fix cada segon. A rep dues vegades `edifici/aula 1`. |
| Una sala ocupada | En prémer i deixar anar Aula, el valor passa de 0 a 1 i torna a 0. |
| Escoltem només l’aula | B publica dos temes. El monitor d’A mostra només l’aula encara que canviï el taller. |
| Totes les sales | El filtre `edifici/+` accepta els dos temes. El signe + substitueix un nivell. |

**Reptes.** A «Una sala més» s’incorpora el laboratori al mateix filtre. A «Una dada antiga», **Silencia Aula** interromp només el lliurament del tema de l’aula. El taller continua enviant lectures. A ha d’escriure AULA ANTIGA una sola vegada quan faci tres segons que falta la dada. Es fan dos talls per comprovar que la vigilància es reactiva. Cada repte té tres pistes i les dues pestanyes buides.

**Simulació.** Dos programes compilats amb AVR-GCC s’executen sobre dues Mega virtuals. Un intermediari local al Worker distribueix els missatges publicats a les subscripcions actives. El model cobreix els temes exactes, el comodí +, missatges de text curts sense retenció i lliurament QoS 0. El corrector observa els GPIO, els temes, els valors, la recepció, les línies del monitor i el temps virtual. La xarxa THOS-LAB, la clau practica i el servidor 192.168.4.2 al port 1883 són de simulació. No s’obren connexions externes per comunicar les plaques.

**A l’aula.** El docent prepara una xarxa aïllada i un intermediari MQTT de pràctiques. Si diversos grups comparteixen servidor, assigneu identificadors de client únics i un prefix de temes per grup tant al publicador com al subscriptor. Adapteu la xarxa i el servidor a les còpies .ino i compileu externament amb Arduino-ESP32 i [PubSubClient 2.8](https://github.com/knolleary/pubsubclient/tree/v2.8) ([llicència MIT](https://github.com/knolleary/pubsubclient/blob/v2.8/LICENSE.txt)). L’app implementa un subconjunt educatiu de l’API sense incorporar la biblioteca. Utilitzeu només dades de prova i deixeu les credencials de l’institut fora del quadern. Queden pendents la compilació nativa i la prova de xarxa física.

[Prova local](tests/mqtt.cjs) amb Chrome i AVR_TGZ. MQTT_SOLUTIONS pot apuntar a la carpeta privada dels quatre programes docents. La prova recupera un quadern de 419 activitats.

**05 · Vehicle amb comandament.** Dues ESP32 de 30 o de 38 pins es comuniquen per ESP-NOW al canal 1. La placa A rep les ordres del monitor sèrie a 9600 bauds, sense final de línia. Envieu **F** per avançar i **P** per parar. A comença en P i repeteix l’ordre cada 200 ms. B controla les dues rodes en línia recta i respon a cada ordre.

| Muntatge de B | Funció |
| --- | --- |
| GPIO18 → ENA i ENB · resistència de 10 kΩ entre aquesta unió i GND | Habilita els dos canals del L298N alhora. La resistència manté l’entrada baixa durant l’arrencada. |
| IN1 i IN3 a 5 V · IN2 i IN4 a GND | Sentit fix. OUT1 i OUT2 al motor esquerre i OUT3 i OUT4 al dret. Comproveu la polaritat segons l’orientació física de les rodes. |
| Font externa virtual de 5 V · GND comú amb B | Alimenta VS i la lògica del L298N i el sensor. El model representa els ponts ENA, ENB i 5V-EN retirats. |
| HC-SR04 · TRIG al GPIO4 · ECHO → 1 kΩ → GPIO19 → 2 kΩ → GND | El divisor redueix la tensió d’ECHO. No connecteu la sortida de 5 V directament a l’ESP32. |

| Part | Què cal observar |
| --- | --- |
| Del teclat al vehicle | B retorna la lletra rebuda. Les dues rodes queden aturades. |
| Les dues rodes | El senyal del GPIO18 activa o desactiva els dos motors amb F o P. |
| A quina distància? | Amb els motors aturats, B mesura després de cada ordre. El monitor passa de 80 a 35 cm i a 0 quan falta l’eco. |
| Conducció amb telemetria | Amb F les rodes continuen girant quan l’obstacle passa a 25 cm. El conductor ha d’enviar P. |

**Reptes.** A «Aturada davant d’un obstacle» cal una ordre F i més de 20 cm per activar els motors. Comproveu el límit exacte i què passa sense eco. A «Si es perd el comandament» s’afegeix una aturada quan passen 600 ms sense rebre ordres. Durant el tall, envieu P abans de restablir l’enllaç. Cada repte té tres pistes i les dues pestanyes buides.

**Simulació.** Dos programes compilats amb AVR-GCC s’executen sobre dues Mega virtuals. El simulador comprova els bytes en tots dos sentits, els impulsos del sensor, el temps virtual, el GPIO18 i el monitor. La distància la canvia l’alumnat amb el botó sota el circuit. Les rodes mostren si els canals estan habilitats. El model no calcula el desplaçament del vehicle, la frenada, la inèrcia ni la cobertura real. La distància es comunica amb un byte, amb 0 per a una mesura sense eco i 255 com a màxim.

**A l’aula.** Consulteu [el mòdul L298N](https://docs.sunfounder.com/projects/sf-components/en/latest/component_l298n_module.html) i [el divisor per a ECHO de l’HC-SR04](https://esp32.implrust.com/ultrasonic/circuit.html). El docent ha de verificar la font externa, la caiguda de tensió del controlador, el corrent dels motors, els ponts i les masses. Manteniu les rodes aixecades i el tall de l’alimentació dels motors a l’abast. Si es manté F, la maqueta pot reprendre la marxa quan desapareix l’obstacle o torna el senyal. Canvieu les adreces MAC a les còpies .ino i compileu externament amb Arduino-ESP32. Queden pendents la compilació nativa i les proves físiques. Els exemples són didàctics i no constitueixen un sistema de seguretat.

[Prova local](tests/vehicle.cjs) amb Chrome i AVR_TGZ. VEHICLE_SOLUTIONS pot apuntar a la carpeta privada dels quatre programes docents. La prova recupera un quadern de 425 activitats.

### Pla de continuïtat de LABS VI i VII

Les vuit targetes de LABS VI i els cinc projectes de LABS VII estan disponibles. Abans de provar ràdio o sensors caldrà validar els muntatges i el comportament amb el material de l’aula.

Totes les targetes, també els projectes, tenen el circuit preparat, exemples comentats línia per línia per escriure amb el teclat i dos reptes finals amb tres pistes. La proposta prioritza pràctiques sense comptes ni serveis al núvol. Les dades de prova seran locals i els quaderns no hauran de contenir credencials de la xarxa del centre.

#### LABS VI · De la placa al missatge

| Targeta | Activitat de classe | Com sabrem que funciona |
| --- | --- | --- |
| 01 · Del pin de l’Uno al GPIO | Fer servir un polsador i un LED amb l’ESP32. | Cada pulsació canvia una sola vegada l’estat del LED. |
| 02 · Llum a mida | Llegir un potenciòmetre i regular un LED amb PWM. | Comparar el mínim, el centre i el màxim. |
| 03 · Estació de sobretaula | Mostrar temperatura i humitat del DHT11 en una pantalla OLED per I²C. | Indicar quan falta una lectura vàlida. |
| 04 · Un registre de mesures | Prendre mostres amb marca de temps i calcular mínims i màxims. | Recuperar les darreres mostres sense aturar la lectura. |
| 05 · Dues plaques es parlen | Enviar una ordre amb ESP-NOW entre dues ESP32 per parelles. | Confirmar cada ordre i detectar si falta el receptor. |
| 06 · Un comandament de proximitat | Intercanviar una consigna i l’estat d’un LED per Bluetooth LE. | Llegir l’estat després d’una desconnexió. |
| 07 · Xarxa local de pràctiques | Crear una xarxa de prova i enviar mesures entre dues plaques per Wi-Fi. | Reconèixer missatges repetits i recuperar la connexió. |
| 08 · Mesurar i dormir | Alternar períodes de mesura i repòs. | Comparar quantes mostres s’obtenen amb dos intervals. |

#### LABS VII · Projectes IoT guiats

| Projecte | Què construeix l’alumnat | Reptes finals |
| --- | --- | --- |
| 01 · Estacions d’aula | Dos nodes envien mesures identificades a una central amb pantalla. | L’estació absent · El contrast entre zones |
| 02 · Hivernacle autònom | Un sensor d’humitat governa un indicador de reg amb control local. | Reg sense oscil·lacions · Reg sense cobertura |
| 03 · Bústia d’avisos | Un sensor de moviment envia avisos a un receptor amb confirmació. | Un avís, una línia · Dos avisos pendents |
| 04 · Edifici connectat | Compartir l’estat de diverses sales amb un intermediari MQTT local preparat pel docent. | Una sala més · Una dada antiga |
| 05 · Vehicle amb comandament | Enviar ordres a un robot i rebre la distància mesurada. | Aturada davant d’un obstacle · Si es perd el comandament |

**Panell d’Estacions d’aula** · A les parts 1.3 i 1.4 i als dos reptes, inicia la simulació i prem **Panell** al costat dels botons de muntatge. Hi veuràs les lectures que rep la central de la finestra i la porta, l’evolució de les temperatures i els talls de comunicació. Tot funciona localment amb les tres plaques simulades.

Per tancar el recorregut, cada equip podrà escollir un problema propi per al projecte final o el treball de recerca.

### Revisió local

| Comprovació | Resultat i abast |
| --- | --- |
| Muntatges | 439 activitats obertes. Extrems de cable vàlids, components de la pràctica reconeguts i cap conflicte d’alimentació detectat pel model. |
| Exemples | 353 programes de 321 parts guiades compilats amb AVR-GCC al Worker. S’ha llegit el HEX de cadascun. Aquesta comprovació no executa totes les seqüències interactives guiades. |
| Reptes | 118 de 118 superats en les revisions acumulades al simulador amb almenys una solució per repte. S’ha comprovat el registre de cada resultat al quadern de prova. |
| Catàleg | 94 definicions de components i 11 de plaques dibuixades. Inclou variants i referències antigues que es mantenen per poder recuperar muntatges. |
| Desament i USB | Recuperació de codi i circuit en JSON, migració del quadern, monitor sèrie, càrrega a port simulat i errors de connexió o verificació. |

Per comprovar els reptes s’han utilitzat quaderns de prova amb els requisits previs superats o s’han completat les parts guiades en la mateixa sessió. Cada solució s’ha compilat i executat a Chrome amb AVR8js, accionant els controls de la pràctica. Les proves han contrastat els identificadors desats amb els 118 reptes del catàleg. Les solucions de prova es mantenen fora de l’aplicació. Que una solució sigui acceptada demostra que el repte es pot completar, però no garanteix que el corrector reconegui totes les alternatives.

**Pendent a l’aula.** Comproveu la correspondència entre les etiquetes virtuals i els mòduls disponibles, la polaritat i els llindars dels sensors, l’alimentació dels actuadors i la calibració dels desplaçaments i girs. La revisió actual s’ha fet en local, sense provar una placa física.

### Dibuix i connexions

S’ha corregit el dibuix dels borns del relé KY-019, que podia interrompre el renderitzat. També s’han ajustat els límits dels símbols KY-016, KY-024 i KY-035, la continuïtat visual dels LED amb la base, la polaritat del brunzidor passiu i el contrast de les marques del díode. El KY-027 mostra el contacte d’inclinació i el LED. El KY-016 incorpora el terminal comú i el KY-019 incorpora NC, COM i NO.

Els noms impresos al costat dels terminals ajuden a identificar el cablejat. Per exemple, l’HC-SR04 mostra VCC, TRIG, ECHO i GND. En passar el cursor per sobre d’un pin es veu l’etiqueta corresponent. S’han comparat les 87 definicions amb la versió anterior. Les dimensions, els identificadors interns i les coordenades dels terminals es mantenen per conservar els muntatges desats.

## Codi del muntatge lliure

**Components** permet moure les peces i plaques. Només **Cable** permet traçar connexions i seleccionar cables. Canvieu de mode amb W. Feu servir Supr o el menú del botó dret per eliminar el cable seleccionat i Ctrl+Z per desfer.

**Codi** obre o tanca el panell integrat sense sortir del llenç. Mentre escriviu, podeu continuar col·locant peces i connectant cables. També podeu enganxar text. Quan el circuit i el codi apareixen de costat, arrossegueu el separador o enfoqueu-lo i premeu les fletxes esquerra i dreta. El navegador recorda l’amplada. Feu doble clic al separador per recuperar l’amplada inicial. Els panells que es pleguen automàticament tornen a obrir-se quan hi ha prou espai. La icona de document nou demana confirmació per buidar el codi i conserva el muntatge. El disquet descarrega `circuit.json` amb les plaques, els components, els cables, els textos i el codi, fins i tot si és incomplet. La carpeta permet recuperar el conjunt. Els fitxers antics sense codi continuen sent vàlids. El muntatge lliure no avalua cap pràctica.

### Placa del muntatge lliure

Col·loqueu **una sola placa de control** al llenç. Obriu **Codi → Simula**. THOSDRUINO llegeix el model del muntatge i compila per a aquella placa. El botó de càrrega indica **Nano** o **Mega** quan correspon. Premeu-lo i seleccioneu el port USB. Si canvieu la placa, el circuit o el programa, torneu a simular. El monitor USB ha d’estar desconnectat durant la càrrega.

| Model de 16 MHz | Pins digitals | Entrades analògiques | SDA / SCL | SPI MOSI / MISO / SCK | Programa / SRAM |
| --- | --- | --- | --- | --- | --- |
| Uno R3 · ATmega328P | D0–D13 i A0–A5 | A0–A5 | A4 / A5 | 11 / 12 / 13 | 32.256 / 2.048 bytes |
| [Nano clàssic](https://docs.arduino.cc/hardware/nano/) · ATmega328P | D0–D13 i A0–A5 | A0–A7 | A4 / A5 | 11 / 12 / 13 | 30.720 / 2.048 bytes |
| [Mega 2560](https://docs.arduino.cc/hardware/mega-2560/) · ATmega2560 | D0–D53 i A0–A15 | A0–A15 | 20 / 21 | 51 / 50 / 52 | 253.952 / 8.192 bytes |

- Al Nano, A6 i A7 només admeten lectura analògica. El perfil correspon al Nano clàssic amb ATmega328P. Nano Every, Nano 33, Nano ESP32 i ATmega168 queden fora de l’abast.
- Al Mega, les etiquetes RX0/TX0 corresponen a D0/D1. RX1/TX1, RX2/TX2 i RX3/TX3 corresponen respectivament a D19/D18, D17/D16 i D15/D14. El monitor segueix `Serial`. El terminal HC-05 admet també `Serial1`, `Serial2` i `Serial3` als parells indicats. Les sortides PWM del Mega són D2–D13 i D44–D46.
- Proveu primer el [LED integrat](#prova-sense-components-externs) amb `LED_BUILTIN`. Les tres plaques utilitzen D13. Quan canvieu de model, reviseu els pins del circuit i les biblioteques encara que el codi font sigui el mateix.

### Paleta de components

A l’esquerra, **Components del projecte** mostra les peces que ja heu col·locat. Premeu-ne una per seleccionar-la al llenç. Més avall, desplegueu una de les 13 categories i premeu una peça per afegir-la al muntatge.

- Per començar, trobareu les resistències a **Bàsics i alimentació**, el semàfor a **LEDs i làser** i el polsador i el potenciòmetre a **Controls**.
- A **So** hi ha els micròfons i els brunzidors. A **Motors i relés** hi ha també els controladors. **Pantalles** agrupa el visualitzador de set segments, la LCD i l’OLED.
- Els sensors s’agrupen a **Medi ambient**, **Llum i distància**, **Cos i moviment** i **Magnetisme**. Els emissors i receptors IR i el Bluetooth són a **Comunicació**.
- **Circuits integrats** conté 17 xips amb funció simulada. Al final, **Encapsulats genèrics** conté 12 DIP marcats amb **Només dibuix**. La categoria comença plegada.

Amb **Ctrl+F**, cerqueu per nom, referència o funció. Per exemple, `semafor`, `KY037`, `KY-037` o `porta logica`. El número al costat de cada categoria indica les coincidències. Esborreu la cerca amb **Esc** o **×** per recuperar les categories que teníeu obertes.

### Verifica el circuit amb la lupa

Al muntatge lliure, premeu **🔍 Verifica el circuit** al costat de **Codi**. Si la barra no hi cap sencera, desplaceu-la horitzontalment. Podeu revisar el cablejat abans de programar i sense connectar cap placa per USB.

- **Error** en vermell. Corregiu els curtcircuits, les tensions incompatibles, les polaritats invertides o els senyals en conflicte. Si hi ha un curtcircuit d’alimentació, corregiu-lo primer i torneu a passar la lupa. La unió de dos carrils pot alterar la resta de lectures.
- **Avís** en taronja. Reviseu les connexions que falten, els pins triats i les resistències en sèrie. El semàfor virtual ja incorpora la limitació de corrent. Els canals de color que no utilitzeu poden quedar lliures.
- **Verificació superada** en verd. El model no ha detectat incidències. Comproveu el programa amb **Simula** i reviseu el muntatge físic a part.

**Mostra l’error** o **Mostra l’avís** tanca el resultat, centra el llenç i ressalta les peces o els cables afectats. Premeu **Esc** per treure el ressaltat o torneu a prémer la lupa per revisar la llista. Els canvis del circuit invaliden el resultat anterior.

La verificació detallada comparteix amb el simulador de les tres plaques les connexions internes de la protoboard i del polsador, els camins dels LED i les regles dels components simulats. També comprova si prémer un polsador uniria dues alimentacions incompatibles. Les altres plaques mantenen la verificació bàsica. La lupa no analitza el codi, no calcula intensitats ni garanteix la correcció dels valors de les resistències.

Des de la carpeta THOSAPPS, `node thosdruino/tests/verify.cjs` prova els diagnòstics i la localització. `node thosdruino/tests/catalog.cjs` revisa també els 439 muntatges del quadern.

### Tria dels pins al muntatge lliure

A **Codi**, el pin el determina el cable que va fins a la placa, també si passa per una protoboard. Quan premeu **Simula**, sota l’editor apareixen els controls de les peces connectades amb el nom dels pins detectats. Podeu desplaçar aquesta zona si hi ha molts sensors. Per canviar un pin, moveu el cable i actualitzeu el número al programa. Els muntatges desats es recuperen amb les connexions originals. El quadern conserva les assignacions de cada pràctica.

| Component | Connexions i funcionament del model |
| --- | --- |
| LED i semàfor | LED discret amb polaritat correcta i resistència en sèrie. Semàfor de GND comú amb limitació integrada. Cada color segueix la seva sortida. |
| Polsador | Entre un pin i GND amb `INPUT_PULLUP`, o amb resistència a GND i polsador a 5 V en mode `INPUT`. Premeu el dibuix del polsador o el botó del panell. |
| PIR, KY-032, KY-033, KY-020, KY-002 i KY-026 | Entrada digital. Feu servir `INPUT_PULLUP` per al KY-020 i el KY-002. En el KY-026 se simula DO. |
| Potenciòmetre, LDR, YL-69, pluja i MQ-2 | Cursor, divisor amb resistència o sortida AO a A0–A5. Cada peça té el seu control independent. |
| Micròfon KY-037 | AO analògic, DO digital o tots dos en pins diferents. El senyal és sintètic. |
| DHT11 | DATA a un pin digital. Indiqueu el mateix pin a `THOSDHT` amb `#include "THOSDHT.h"`. Es poden canviar la temperatura i la humitat i simular una avaria. |
| HC-SR04 | TRIG i ECHO en dos pins digitals diferents. Ajusteu els centímetres o retireu l’obstacle. |
| Brunzidor passiu | Connecteu + al pin de `tone()` i − a GND. Es mesura la freqüència del senyal. La reproducció de so és monofònica. |
| Servo SG90 | Senyal al pin de `attach()`, alimentació de la font externa de 5 V i massa comuna. Cada servo llegeix els seus impulsos. |
| Motor DC i L298N | A **Motors i relés** hi ha les versions d’un canal i de dos. Connecteu el motor a les dues sortides del seu canal. Calen alimentació externa, 5 V de lògica, GND comú i les tres línies de control per canal. El simulador representa el sentit i la potència, sense calcular les revolucions reals. |

A l’Uno i al Nano podeu utilitzar D0–D13 i A0–A5 com a pins digitals. Reserveu D0 i D1 si utilitzeu `Serial`. Per regular amb PWM en aquestes dues plaques feu servir D3, D5, D6, D9, D10 o D11. Les biblioteques que comparteixen temporitzadors poden interferir entre si. Si dos sensors envien senyals al mateix pin, el panell avisa i desactiva les entrades en conflicte. La resistència i la font externa intervenen en el reconeixement del circuit. El simulador no calcula tensions i corrents arbitraris.

**Prova amb dos pins diferents.** Connecteu el cursor del potenciòmetre a A2, els extrems a 5 V i GND i el groc del semàfor a D6 amb GND comú. Escriviu aquest programa i moveu el control del potenciòmetre.

```cpp
void setup() {                         // Prepara l’Uno.
  pinMode(6, OUTPUT);                  // El groc està connectat a D6.
}                                      // Fi de la configuració.
void loop() {                          // Repeteix la lectura.
  int lectura = analogRead(A2);        // Llegeix la roda de 0 a 1023.
  analogWrite(6, lectura / 4);         // Regula el groc de 0 a 255.
}                                      // Torna a començar.
```


### Llums, brunzidor actiu i relé en mode lliure

Els models següents utilitzen els pins del dibuix i el programa que s’executa a l’Uno virtual. Són models didàctics. El pinatge i les resistències dels mòduls de l’aula poden variar. Les referències enllaçades descriuen els mòduls de partida.

| Mòdul | Com provar-lo a la simulació |
| --- | --- |
| [KY-009](https://sensorkit.joy-it.net/en/sensors/ky-009) i [KY-016](https://sensorkit.joy-it.net/en/sensors/ky-016) | Connecteu − a GND i una resistència en sèrie a cada canal utilitzat. Proveu R, G i B amb tres sortides PWM. El panell mostra els tres nivells de 0 a 255 i la lent barreja els colors. En muntatges antics del KY-016 cal afegir el cable del nou terminal −. |
| [KY-011](https://sensorkit.joy-it.net/en/sensors/ky-011) | Mateix muntatge amb R i G. Barregeu els dos canals per obtenir groc. |
| [KY-027](https://sensorkit.joy-it.net/en/sensors/ky-027) | Connecteu G i V, S a una entrada i L a una sortida amb resistència. «Inclina» posa S a HIGH i «Posa dret» el torna a LOW. El programa decideix quan encén L. |
| [KY-034](https://sensorkit.joy-it.net/en/sensors/ky-034) | Connecteu − a GND i + a una sortida amb resistència. Amb HIGH, el model recorre set colors a intervals didàctics de mig segon. Amb LOW s’apaga. |
| [KY-008](https://arduinomodules.info/ky-008-laser-transmitter-module/) | A la simulació, S a HIGH mostra el feix i LOW l’apaga. El model només representa l’emissió visual. |
| [KY-012](https://sensorkit.joy-it.net/en/sensors/ky-012) | Connecteu S a la sortida i − a GND. Deixeu NC lliure. HIGH activa el so fix de 2.500 Hz i LOW el talla. |
| [KY-019](https://sensorkit.joy-it.net/en/sensors/ky-019) | Connecteu VCC, GND i IN. Amb LOW es tanca COM–NC i amb HIGH, COM–NO. Proveu COM a 5 V de l’Uno virtual i un LED amb resistència a cada contacte fins a GND. Només se simula la commutació de LED discrets i del semàfor. |

### Sensors en mode lliure · Fase 3

Amb l’Uno R3, connecteu **+ a 5 V** i **− a GND**. Seguiu les lletres impreses al mòdul físic perquè l’ordre dels terminals varia segons la versió. Trieu el pin de senyal amb el cable i escriviu el mateix pin al programa. Per llegir **A** o **AO** empreu `analogRead` a A0–A5. Per a **DO** o els sensors digitals amb **S**, empreu `digitalRead` en una entrada. El KY-039 dona un senyal analògic a S i el KY-001 fa servir un protocol propi.

Premeu **Codi → Simula**. Sota l’editor trobareu els controls i les lectures de cada sensor. Als mòduls amb AO i DO podeu connectar una sola sortida o totes dues a pins diferents. Els KY-024, KY-025, KY-028 i KY-036 conserven els cables antics i ara tenen tots dos senyals. En obrir un KY-038 antic cal connectar el nou terminal **+**. Les polaritats i els llindars següents descriuen el model virtual. Comproveu-los al monitor sèrie amb les peces de l’aula.

| Mòdul i referència | Prova al simulador |
| --- | --- |
| [KY-003](https://sensorkit.joy-it.net/en/sensors/ky-003) i [KY-021](https://sensorkit.joy-it.net/en/sensors/ky-021) | Acosteu l’imant. El Hall digital i el contacte reed passen de HIGH a LOW. |
| [KY-010](https://sensorkit.joy-it.net/en/sensors/ky-010) i [KY-017](https://sensorkit.joy-it.net/en/sensors/ky-017) | Talleu el feix o inclineu el mòdul per passar de LOW a HIGH. |
| [KY-031](https://sensorkit.joy-it.net/en/sensors/ky-031) | Un cop genera un LOW de 120 ms. Un programa que espera massa entre lectures pot perdre l’impuls. |
| [KY-013](https://sensorkit.joy-it.net/en/sensors/ky-013) i [KY-028](https://sensorkit.joy-it.net/en/sensors/ky-028) | Divisor NTC de 10 kΩ a 25 °C i beta 3950. En augmentar la temperatura, la lectura baixa. Al KY-028, DO passa a HIGH en arribar al llindar, inicialment 30 °C. |
| [KY-024](https://sensorkit.joy-it.net/en/sensors/ky-024) i [KY-035](https://sensorkit.joy-it.net/en/sensors/ky-035) | Sense camp, la lectura és 512. Canvieu el signe per simular els dos pols. Al KY-024, DO passa a HIGH a partir del llindar, inicialment +40 %. |
| [KY-025](https://sensorkit.joy-it.net/en/sensors/ky-025) | En acostar l’imant es tanca el contacte, AO baixa de 1023 a 0 i DO passa a HIGH. |
| [KY-036](https://sensorkit.joy-it.net/en/sensors/ky-036) | Augmenteu el contacte del 0 al 100 %. AO va de 0 a 1023 i DO passa a HIGH a partir del llindar, inicialment 50 %. |
| [KY-038](https://sensorkit.joy-it.net/en/sensors/ky-038) | Trieu silenci, veu, soroll fort o picada. AO oscil·la al voltant de 512. DO s’activa amb soroll fort o una picada. El so és sintètic i no s’utilitza el micròfon de l’ordinador. |
| [KY-039](https://sensorkit.joy-it.net/en/sensors/ky-039) | Premeu **Posa el dit** i varieu el ritme. S genera impulsos analògics de 80 ms. El programa pot comptar els flancs per calcular les pulsacions per minut. És un senyal sintètic per aprendre a programar. |

#### Termòmetre [KY-001](https://sensorkit.joy-it.net/en/sensors/ky-001) amb DS18B20

Connecteu **S a A4** per provar aquest exemple. La capçalera local `THOSDS18B20.h` controla un únic sensor per pin amb alimentació externa i resistència de pull-up al mòdul. El [protocol del DS18B20](https://www.analog.com/media/en/technical-documentation/data-sheets/ds18b20.pdf) se simula a 12 bits amb presència, Skip ROM, conversió, lectura i comprovació CRC. No s’hi inclouen les biblioteques DallasTemperature ni OneWire, ni la cerca de múltiples dispositius al mateix fil.

```cpp
#include "THOSDS18B20.h"        // Biblioteca de THOSDRUINO
THOSDS18B20 sonda(A4);          // Pin on hem connectat S

void setup() {                  // Preparem el monitor
  Serial.begin(9600);           // Velocitat del port sèrie
}                               // Fi de la preparació

void loop() {                   // Repetim la mesura
  if (sonda.llegir()) {         // Esperem la conversió i comprovem les dades
    Serial.println(sonda.temperatura()); // Escrivim els graus Celsius
  } else {                      // Si la sonda no respon
    Serial.println("Error");    // Avisem sense repetir l’última lectura
  }                             // Fi de la comprovació
  delay(20);                    // Pausa entre intents
}                               // Tornem a començar
```

Canvieu la temperatura a −12 °C, premeu **Simula avaria** i després **Reconnecta**. Al monitor sèrie hauríeu de veure `-12.00`, després `Error` i finalment `-12.00` de nou.

### Controls interactius en mode lliure · Fase 4

A **Controls**, trieu el joystick o l’encoder. Connecteu + a 5 V i − o GND a GND. Seguiu les etiquetes dels terminals de la vostra peça, que poden tenir un ordre diferent. Els dos polsadors **SW** són opcionals. Si els connecteu, feu servir `INPUT_PULLUP`. En repòs llegireu HIGH i mentre mantingueu **Prem SW** llegireu LOW.

#### Joystick KY-023

Connecteu **VRx a A3**, **VRy a A1** i **SW a D7**. Podeu utilitzar només un dels eixos o canviar els pins al circuit i al programa. Amb **Codi → Simula**, arrossegueu la palanca al circuit o al requadre sota l’editor. També podeu enfocar el requadre amb el tabulador i prémer les fletxes. Quan el deixeu anar torna al centre. El [KY-023](https://sensorkit.joy-it.net/en/sensors/ky-023) té un potenciòmetre per eix. En el model virtual, X augmenta cap a la dreta i Y cap amunt. El centre ideal és 512 i pot variar en una peça real.

```cpp
void setup() {                 // Preparem les connexions
  Serial.begin(9600);          // Obrim el monitor sèrie
  pinMode(7, INPUT_PULLUP);    // Activem la resistència interna de SW
}                              // Fi de la preparació

void loop() {                  // Llegim els dos eixos i el polsador
  Serial.print(analogRead(A3)); // Posició horitzontal de 0 a 1023
  Serial.print(",");            // Separem els valors
  Serial.print(analogRead(A1)); // Posició vertical de 0 a 1023
  Serial.print(",");            // Separem els valors
  Serial.println(digitalRead(7)); // 0 si premem la palanca
  delay(50);                    // Esperem 50 ms
}                               // Tornem a llegir
```

#### Encoder KY-040

Connecteu **CLK a D8**, **DT a A2** com a entrada digital i **SW a D4**. En muntatges antics del KY-040 cal afegir el cable del nou terminal **+**. A **Simula**, cada clic a **Dreta** o **Esquerra** mou la roda un pas. El [KY-040](https://sensorkit.joy-it.net/en/sensors/ky-040) indica el sentit segons quin dels dos senyals canvia primer. Al simulador, en girar a la dreta baixa primer CLK, amb 8 ms entre canvis. A l’esquerra baixa primer DT. El model no introdueix rebots.

El panell compta els passos de la roda des de l’inici. El programa següent manté el seu propi comptador i el posa a zero amb SW. Observeu el monitor sèrie i eviteu esperes llargues dins de `loop()`, que podrien fer perdre passos.

```cpp
int passos = 0;                    // Comptador del programa
int anterior = HIGH;               // Estat de repòs de CLK

void setup() {                     // Configurem les entrades
  Serial.begin(9600);              // Obrim el monitor sèrie
  pinMode(8, INPUT_PULLUP);        // CLK
  pinMode(A2, INPUT_PULLUP);       // DT
  pinMode(4, INPUT_PULLUP);        // SW
  anterior = digitalRead(8);       // Llegim la posició inicial
}                                  // Fi de la preparació

void loop() {                      // Comprovem la roda contínuament
  int actual = digitalRead(8);     // Llegim CLK
  if (anterior == HIGH && actual == LOW) { // Detectem una baixada
    if (digitalRead(A2) == HIGH) passos++; // Dreta
    else passos--;                 // Esquerra
    Serial.println(passos);        // Mostrem el nou recompte
  }                                // Fi de la detecció
  anterior = actual;               // Recordem CLK per a la volta següent
  if (digitalRead(4) == LOW && passos != 0) { // Hem premut SW
    passos = 0;                    // Tornem a zero
    Serial.println(passos);        // Ho mostrem al monitor
  }                                // Fi del reinici
}                                  // Tornem a comprovar
```

### Pantalles en mode lliure · Fase 5

Amb una Uno R3, trieu la pantalla del catàleg i connecteu-la abans de prémer **Codi → Simula**. La pantalla del circuit i la vista ampliada de sota el codi mostren les mateixes dades. La lupa revisa els cables. Si espereu dades i no n’arriben, compareu els pins del panell amb els del programa. Les biblioteques següents ja són locals.

#### LCD 16×2

El model és un [HD44780](https://cdn.sparkfun.com/assets/9/5/f/7/b/HD44780.pdf) paral·lel. Per a aquest exemple de quatre bits, feu les connexions següents. Les etiquetes de l’esquerra corresponen al mòdul.

| LCD | Uno R3 o component |
| --- | --- |
| VSS, RW | GND |
| VDD | 5 V |
| V0 | Al simulador, GND o cursor del potenciòmetre entre 5 V i GND. Si el feu servir, ajusteu **Contrast LCD**. |
| RS, E | D12, D11 |
| D4, D5, D6, D7 | D5, D4, D3, D2, en aquest ordre |
| D0, D1, D2, D3 | Lliures en mode de quatre bits |
| A i K | Il·luminació opcional. En el model, A a 5 V a través d’una resistència i K a GND. |

```cpp
#include <LiquidCrystal.h>           // Control de la pantalla LCD
LiquidCrystal lcd(12, 11, 5, 4, 3, 2); // RS, E, D4, D5, D6 i D7

void setup() {                        // Preparem la pantalla
  lcd.begin(16, 2);                   // 16 columnes i dues files
  lcd.print("THOSDRUINO");            // Escrivim a la primera fila
}                                     // Fi de la preparació

void loop() {                         // Actualitzem el comptador
  lcd.setCursor(0, 1);                // Primera columna de la segona fila
  lcd.print(millis() / 1000);         // Segons des de l’inici
  lcd.print(" s");                    // Unitat de temps
  delay(100);                         // Esperem una dècima de segon
}                                     // Tornem a començar
```

Per canviar els pins, canvieu també l’ordre dels arguments del constructor. El simulador llegeix les escriptures en baixar E, admet bus de quatre o vuit bits, posició del cursor, desplaçament del text i caràcters personalitzats. La tipografia, el contrast i la llum de fons són aproximacions visuals. No es llegeix l’estat intern del controlador amb RW. Per al muntatge físic consulteu [l’exemple de connexió d’Arduino](https://docs.arduino.cc/learn/electronics/lcd-displays/) i la fitxa de la vostra peça.

#### OLED SSD1306

La pantalla [SSD1306](https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf) té **128 × 64 píxels**, bus **I²C** i adreça **0x3C** al simulador. Connecteu GND a GND, VCC a 3V3, SDA a A4 i SCL a A5. També podeu utilitzar la parella SDA i SCL de l’Uno. El model virtual admet VCC a 5 V per representar mòduls compatibles. Abans de muntar la peça real, comproveu-ne la tensió d’alimentació, els nivells lògics i l’adreça.

```cpp
#include <Wire.h>                      // Comunicació I²C
#include <Adafruit_GFX.h>              // Text i formes
#include <Adafruit_SSD1306.h>          // Control de l’OLED
Adafruit_SSD1306 oled(128, 64, &Wire, -1); // Amplada, alçada, bus i sense pin de reinici

void setup() {                          // Preparem la pantalla
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { // Reservem el búfer
    while (true) {}                     // Ens aturem si falta memòria
  }                                     // Fi de la comprovació
  oled.setTextColor(SSD1306_WHITE);     // Dibuixem amb píxels clars
  oled.setTextSize(2);                  // Lletra doble
}                                       // Fi de la preparació

void loop() {                           // Dibuixem un fotograma
  oled.clearDisplay();                  // Buidem el búfer
  oled.setCursor(4, 8);                 // Posició del text en píxels
  oled.print("THOSDRUINO");             // Títol
  int x = (millis() / 20) % 120;        // Posició horitzontal
  oled.fillRect(x, 44, 8, 8, SSD1306_WHITE); // Quadrat mòbil
  oled.display();                       // Enviem el búfer a la pantalla
  delay(40);                            // Pausa entre fotogrames
}                                       // Repetim el moviment
```

Proveu de treure `oled.display()`. El dibuix es queda al búfer de l’Uno fins que l’envieu. La versió actual emula les escriptures per I²C, la memòria gràfica, l’orientació, la inversió i l’encesa. Admet una OLED per bus. Queden fora d’aquest model l’ús per SPI, el desplaçament automàtic per maquinari i els altres controladors de pantalla.

### Comunicació en mode lliure · Fase 6

Els quatre mòduls funcionen amb l’Uno R3. Els exemples fan servir el monitor sèrie a **9600 bauds**. Obriu el circuit, premeu **Codi → Simula** i després **Monitor sèrie**. Les accions de sota el codi afecten el senyal que llegeix el programa. L’app no connecta el Bluetooth de l’ordinador ni captura infraroigs reals.

#### Infraroigs KY-005 i KY-022

Al [KY-005](https://sensorkit.joy-it.net/en/sensors/ky-005) virtual, connecteu **S a D3 amb una resistència en sèrie**, − a GND i deixeu lliure el terminal central NC. L’exemple utilitza 330 Ω. Al [KY-022](https://sensorkit.joy-it.net/en/sensors/ky-022), connecteu **S a D2**, + a 5 V i − a GND. Seguiu les etiquetes de les vostres peces, ja que hi ha variants de l’emissor amb resistència integrada.

```cpp
#define DECODE_NEC                      // Seleccionem el protocol NEC
#include <IRremote.hpp>                 // Biblioteca d’infraroigs

void setup() {                          // Preparem els dos mòduls
  Serial.begin(9600);                   // Obrim el monitor sèrie
  IrReceiver.begin(2, DISABLE_LED_FEEDBACK); // Rebem a D2
  IrSender.begin(3);                    // Emetem a D3
  delay(20);                            // Deixem un silenci abans de la primera trama
}                                       // Fi de la preparació

void loop() {                           // Enviem i comprovem una ordre
  IrSender.sendNEC(0, 0x45, 0);         // Adreça 0, ordre 45 hexadecimal
  delay(90);                            // Deixem acabar la recepció
  if (IrReceiver.decode()) {            // Ha arribat una trama?
    Serial.println(IrReceiver.decodedIRData.command, HEX); // Mostrem l’ordre
    IrReceiver.resume();                // Preparem la següent recepció
  }                                     // Fi de la comprovació
  delay(400);                           // Separem les trames
}                                       // Repetim
```

El monitor ha de mostrar **45**. Canvieu `0x45` per `0x47`. Si comenteu la línia `IrSender.sendNEC(...)`, podeu provar els tres botons del comandament virtual del KY-022. La simulació identifica ràfegues d’una portadora pròxima a 38 kHz i posa a LOW la sortida del receptor. Un HIGH continu no genera una trama. Tots els receptors virtuals comparteixen el mateix espai. No es calcula l’abast, l’orientació òptica ni la llum ambiental.

#### MPU6050 per I²C

Connecteu **SDA a A4**, **SCL a A5**, VCC a 3V3 i GND a GND en el muntatge virtual. L’exemple fa servir l’adreça **0x68** amb AD0 lliure o a GND. Amb AD0 a 3V3, canvieu l’adreça a **0x69**. Podeu compartir el bus amb una OLED a 0x3C. El simulador també accepta VCC a 5 V per representar mòduls amb regulador. Comproveu el model i els nivells lògics abans de muntar la peça real.

```cpp
#include <Wire.h>                        // Bus I²C
const byte adreca = 0x68;                // Adreça del sensor

void setup() {                           // Despertem el sensor
  Serial.begin(9600);                    // Obrim el monitor sèrie
  Wire.begin();                          // Iniciem el bus
  Wire.beginTransmission(adreca);        // Seleccionem el dispositiu
  Wire.write(0x6B);                      // Registre de gestió d’energia
  Wire.write(0);                         // Sortim del repòs
  Wire.endTransmission();                // Enviem la configuració
}                                        // Fi de la preparació

void loop() {                            // Llegim les dades
  Wire.beginTransmission(adreca);        // Seleccionem el sensor
  Wire.write(0x3B);                      // Primer byte de l’acceleració X
  Wire.endTransmission(false);           // Mantenim el bus per llegir
  if (Wire.requestFrom(adreca, byte(14)) == 14) { // Set parelles de bytes
    for (byte i = 0; i < 7; i++) {       // Acceleració, temperatura i gir
      byte alt = Wire.read();            // Byte de més pes
      byte baix = Wire.read();           // Byte de menys pes
      int16_t valor = word(alt, baix);   // Reconstruïm el valor amb signe
      if (i > 0) Serial.print(",");       // Separem les columnes
      Serial.print(valor);               // Escrivim la lectura
    }                                    // Fi de les set lectures
    Serial.println();                    // Acabem la fila
  } else Serial.println("Error I2C");     // Revisem adreça i connexions
  delay(200);                            // Esperem entre mesures
}                                        // Repetim
```

Les set columnes són Ax, Ay, Az, temperatura, Gx, Gy i Gz en unitats del sensor. Amb la configuració inicial, en pla veureu **0,0,16384** a les tres primeres columnes. Poseu la inclinació X a 90° i observeu **0,16384,0**. El model projecta la gravetat i permet variar de manera independent les tres velocitats de gir i la temperatura. Implementa identificació, repòs, escales i lectura consecutiva segons el [mapa de registres de l’MPU6050](https://cdn.sparkfun.com/datasheets/Sensors/Accelerometers/RM-MPU-6000A.pdf). No inclou DMP, FIFO, interrupcions ni el bus auxiliar XDA/XCL.

#### HC-05 amb terminal virtual

El model correspon a una placa adaptadora amb alimentació de 5 V i entrada RX de 3,3 V. En aquest exemple, **TX del mòdul va a D10**. Per al sentit contrari, connecteu **D11 → resistència d’1 kΩ → RX del mòdul** i una segona resistència de **2 kΩ entre RX i GND**. Connecteu VCC a 5 V i GND a GND. Deixeu EN i ST lliures. La lupa comprova el divisor a partir dels valors seleccionats. Consulteu l’[esquema de referència de l’HC-05](https://www.martyncurrey.com/arduino-with-hc-05-bluetooth-module-in-slave-mode/) i verifiqueu la vostra variant abans de cablejar-la.

```cpp
#include <SoftwareSerial.h>              // Segon port sèrie
SoftwareSerial radio(10, 11);            // D10 rep i D11 transmet

void setup() {                           // Preparem les connexions
  Serial.begin(9600);                    // Monitor sèrie de l’Uno
  radio.begin(9600);                     // Enllaç amb el mòdul
  radio.println("Hola!");                // Salutació al terminal virtual
}                                        // Fi de la preparació

void loop() {                            // Escoltem les dues bandes
  if (radio.available()) {               // Ha arribat algun caràcter?
    char lletra = radio.read();          // Llegim un byte
    Serial.write(lletra);                // L’enviem al monitor de l’Uno
  }                                      // Fi de la recepció
  if (Serial.available()) {              // El monitor ens ha enviat text?
    radio.write(Serial.read());          // El passem al terminal virtual
  }                                      // Fi de la transmissió
}                                        // Tornem a escoltar
```

Al terminal del component apareix **Hola!**. Escriviu **ABC** i premeu **Envia**. El monitor sèrie rep les tres lletres. Envieu text des del monitor i apareixerà al terminal del component. Feu servir caràcters ASCII a 9600 bauds, 8N1. El terminal envia el text sense afegir salts de línia. Si feu servir D0 i D1 amb `Serial`, aquests pins comparteixen la UART del monitor. El model simula l’intercanvi de dades amb un interlocutor ja connectat. No fa aparellament, ordres AT ni comunicació per ràdio.

### Circuits integrats en mode lliure · Fase 7

Trieu **Circuits integrats** a la paleta. En seleccionar un CI, **Propietats** mostra les potes numerades mirant el xip des de dalt, amb l’osca a dalt. El número correspon al terminal físic encara que es giri el xip. En mode cable, passeu per damunt d’una pota per consultar-ne la funció. Les peces **DIP** genèriques continuen servint per dibuixar. El visualitzador de set segments és a **Pantalles**.

En aquests models l’alimentació és de 5 V amb GND comú. La barra `/` marca una entrada o una sortida activa a nivell baix. Per als polsadors d’entrada d’un CI feu servir una resistència de polarització, per exemple 10 kΩ a GND i polsador a 5 V. El model permet unir sortides amb entrades d’altres CI, llegir-les des de l’Uno i alimentar LEDs amb resistència en sèrie. No deixeu entrades CMOS a l’aire al muntatge físic. La lupa del simulador ignora les portes completament desconnectades. Reviseu el full del model concret abans de cablejar-lo.

| Encapsulat i full de dades | Simulació i connexions |
| --- | --- |
| [74HC08 AND](https://www.ti.com/lit/ds/symlink/sn74hc08.pdf), [74HC32 OR](https://www.ti.com/lit/ds/symlink/sn74hc32.pdf), [74HC00 NAND](https://www.ti.com/lit/ds/symlink/sn74hc00.pdf), [74HC86 XOR](https://www.ti.com/lit/ds/symlink/sn74hc86.pdf) | Quatre portes independents. VCC 14, GND 7. A i B de la primera porta són 1 i 2. Y és 3. |
| [74HC02 NOR](https://www.ti.com/lit/ds/symlink/sn74hc02.pdf) i [74HC04 NOT](https://www.ti.com/lit/ds/symlink/sn74hc04.pdf) | Quatre NOR amb primera sortida a 1 i entrades a 2 i 3. Sis inversors amb primera entrada a 1 i sortida a 2. El panell mostra els nivells de cada porta connectada. |
| [74HC148](https://www.ti.com/lit/ds/symlink/sn74hc148.pdf) | Codificador de prioritat de vuit entrades actives a LOW. Amb /EI baix prioritza I7 sobre I0. Sortides binàries invertides, /GS i /EO. |
| [CD4511](https://www.ti.com/lit/ds/symlink/cd4511b.pdf) | Descodificador BCD per a càtode comú. /LT i /BI a 5 V, LE a GND per seguir les entrades. LE alt reté el dígit. De 10 a 15 s’apaga. |
| [5161AS](https://www.mantech.co.za/Datasheets/Products/5161AS-200910A.pdf) | Càtodes comuns 3 i 8. A, B, C, D, E, F, G i DP corresponen a 7, 6, 4, 2, 1, 9, 10 i 5. Una resistència per segment. La llum depèn del cablejat i de la sortida que condueix cada segment. |
| [74HC74](https://www.ti.com/lit/ds/symlink/sn74hc74.pdf) | Dos biestables D independents. VCC 14, GND 7. El primer té /CLR, D, CLK, /PRE, Q i /Q a les potes 1–6. El segon té les mateixes funcions a les potes 13–8. Connecteu també les entrades de la meitat que no feu servir. La pujada de CLK captura D. /PRE i /CLR són asíncrons i actius a LOW. Si tots dos estan a LOW, les dues sortides valen 1. En alliberar-los alhora el model deixa el bit indeterminat fins que rep una ordre vàlida. |
| [LM393](https://www.ti.com/lit/ds/symlink/lm393.pdf) | Comparador doble de col·lector obert. VCC 8, GND 4. OUT, IN− i IN+ corresponen a 1, 2 i 3 per al primer i a 7, 6 i 5 per al segon. Cada sortida utilitzada requereix una resistència externa a 5 V. El simulador admet nivells fixos, divisors resistius, potenciòmetres i divisors amb LDR. Amb 5 V d’alimentació, marca fora de rang si les dues entrades d’un comparador superen 3 V. Quan les dues tensions coincideixen el model ideal pren LOW. El xip real pot commutar una mica abans o després. |
| [74HC151](https://www.ti.com/lit/ds/symlink/sn74hc151.pdf) | Multiplexor 8 a 1. VCC 16, GND 8. D0–D7 a les potes 4, 3, 2, 1, 15, 14, 13 i 12. CBA (9, 10 i 11) tria el canal. Amb /G (7) baix, Y (5) en copia el nivell i W (6) l’inverteix. Amb /G alt, Y val 0 i W val 1. |
| [74HC595](https://www.ti.com/lit/ds/symlink/sn74hc595.pdf) | Entrada SER, desplaçament al flanc ascendent de SRCLK i còpia a les sortides al flanc ascendent de RCLK. /SRCLR esborra el registre de desplaçament. /OE alt desconnecta les sortides paral·leles. QH′ permet encadenar registres. |
| [74HC165](https://www.ti.com/lit/ds/symlink/sn74hc165.pdf) | /PL baix carrega A–H. Amb /PL alt i INH baix llegiu QH abans de cada flanc ascendent de CLK. Inclou SER i la sortida complementària. |
| [NE555](https://www.ti.com/lit/ds/symlink/ne555.pdf) | Mode astable. RA entre VCC i DIS, RB entre DIS i la unió TR–THR, condensador d’aquest punt a GND, RST a 5 V o a una sortida. Durades ideals en segons amb Ω i F. HIGH ≈ 0,693 × (RA + RB) × C i LOW ≈ 0,693 × RB × C. Mínim de 10 µs per nivell. |
| [CD4017](https://www.ti.com/lit/ds/symlink/cd4017b.pdf) | Amb RESET i INH a GND, cada pujada del rellotge activa la següent sortida de Q0 a Q9. RESET alt torna a Q0. CO alt de Q0 a Q4. |
| [MCP3008](https://ww1.microchip.com/downloads/en/DeviceDoc/21295d.pdf) | A/D de 10 bits. CH0–CH7 en mode individual amb potenciòmetre, alimentació o sortida del D/A. AGND i DGND a GND, VREF i VDD a 5 V. |
| [MCP4921](https://ww1.microchip.com/downloads/en/DeviceDoc/22248a.pdf) | D/A de 12 bits. VREF i VDD a 5 V, VSS a GND, /LDAC a GND per actualitzar en tancar la trama. Guany ×1 o ×2 amb saturació ideal a 5 V. Connecteu VOUT a A0–A5 per llegir-lo. |

A l’Uno i al Nano, per a SPI feu servir **mode 0**, D13 com a rellotge, D11 per enviar dades i D12 per rebre-les, amb un /CS independent per xip. També es poden generar els flancs per programari amb GPIO. El perifèric [SPI](lab/spi.js) prové d’AVR8js 0.21.1 i conserva la [llicència MIT](lab/avr8js.LICENSE). Les proves de [mode lliure](tests/free.cjs) compilen amb l’AVR-GCC local, simulen el programa i comproven els resultats.

**Límits.** Lògica ideal, sense corrents, toleràncies, temps de propagació ni model analògic general. El NE555 comença amb la durada periòdica ideal. Les lectures dels convertidors no modelitzen soroll ni impedàncies. La simulació de SPI per maquinari aplica els vuit flancs en bloc i respecta el temps global de transferència del byte. Els exemples són per provar en local abans de la validació amb el material de l’aula.


### Fase 9 · Transistor, díode i circuits RC

Per començar amb el circuit muntat i el programa comentat, descarregueu el fitxer JSON de [l’interruptor amb BC547 i 1N4007](examples/THOSDRUINO-BC547-1N4007.json) o del [circuit RC](examples/THOSDRUINO-RC.json). A THOSDRUINO, premeu **Obre**, seleccioneu el fitxer i aneu a **Codi → Simula**.

De les **88 peces de la paleta**, sense comptar les plaques, **76** participen en almenys un muntatge simulat. Aquesta xifra inclou peces passives, alimentació i components amb models limitats. Els **12 DIP genèrics** representen encapsulats sense funció assignada. Les 94 definicions internes també inclouen sis variants antigues per recuperar fitxers. Per simular els sensors antics de flama, so i línia, trieu els mòduls actuals de la paleta i reviseu-ne els terminals.

En mode lliure, proveu aquests muntatges amb l’Uno R3, el Nano clàssic o el Mega 2560. Podeu canviar D5 per una altra sortida i A0 per una altra entrada analògica si també adapteu el programa.

| Peça | Muntatge i prova |
| --- | --- |
| [BC547](https://www.onsemi.com/pdf/datasheet/bc550-d.pdf) | De 5 V al LED amb 330 Ω en sèrie. C al càtode del LED, E a GND i B a D5 amb una segona resistència de 4,7 kΩ. Configureu D5 com a sortida. Amb `digitalWrite(5, HIGH)` el transistor condueix. Amb `LOW` queda en tall. Proveu també `analogWrite(5, 128)` en un pin PWM. |
| [1N4007](https://www.vishay.com/docs/88503/1n4001.pdf) | D5 → 330 Ω → díode → LED → GND. La banda del díode identifica el càtode K. Si l’invertiu, el LED no s’encén i el verificador avisa. També funciona en sèrie amb el LED del circuit anterior. |
| Electrolític o ceràmic | D5 → 10 kΩ → A0. Entre A0 i GND, poseu un condensador de 100 µF amb el negatiu a GND. Si feu servir un ceràmic, les dues orientacions són vàlides. Canvieu el valor de R o C a les propietats de la peça abans de tornar a simular. |

**Experiment RC.** El panell mostra la tensió i la constant de temps τ = R × C. Amb 10 kΩ i 100 µF, τ és un segon. Al monitor sèrie, a 9600 bauds, la lectura puja des de prop de zero fins a uns 647 al cap d’un segon. Quan la sortida baixa, la tensió decreix. Amb 100 kΩ el procés triga deu vegades més.

```cpp
void setup() {                         // Preparem la placa
  pinMode(5, OUTPUT);                  // D5 controla la càrrega
  Serial.begin(9600);                  // Obrim el monitor sèrie
}                                      // Fi de la preparació

void loop() {                          // Repetim el cicle cada deu segons
  bool carrega = millis() % 10000 < 5000; // Cinc segons per fase
  digitalWrite(5, carrega);            // HIGH carrega i LOW descarrega
  Serial.println(analogRead(A0));      // Mesurem la unió entre R i C
  delay(100);                          // Esperem una dècima de segon
}                                      // Tornem a mesurar
```

**Límits del model.** El BC547 és un interruptor ideal per al retorn del LED a massa. El díode només comprova el sentit de conducció en aquesta classe de circuits en sèrie. El simulador no calcula guany, corrents, caigudes de tensió ni protecció de càrregues inductives. El circuit RC suposa una sola resistència, un condensador inicialment descarregat i una sortida ideal de 0 o 5 V. Amb la sortida en alta impedància es conserva la càrrega, sense fuites ni resistència interna de pull-up. El càlcul utilitza els cicles de l’AVR en cada canvi de sortida i lectura de l’ADC. El NE555 conserva el seu propi model astable.

### Prova sense components externs

Afegiu un Uno R3, un Nano clàssic o un Mega 2560 al muntatge lliure i obriu **Codi**. El LED groc **L** de la placa virtual i l’indicador de la barra inferior segueixen la sortida D13. Aquest exemple fa dues pampallugues ràpides i una pausa llarga.

```cpp
#define led 13            // També podeu escriure LED_BUILTIN en lloc de 13
void setup() {            // S’executa una vegada
  pinMode(led, OUTPUT);   // Configura el LED integrat
}                         // Fi de la configuració
void loop() {             // Repeteix la seqüència
  digitalWrite(led, HIGH); // Encén el LED
  delay(200);              // Espera 200 ms
  digitalWrite(led, LOW);  // Apaga el LED
  delay(200);              // Espera 200 ms
  digitalWrite(led, HIGH); // Segona pampalluga
  delay(200);              // Espera 200 ms
  digitalWrite(led, LOW);  // Apaga el LED
  delay(1500);             // Espera un segon i mig
}                          // Torna a començar
```

## A l’aula

1. A **Quadern**, creeu un quadern amb nom o àlies i grup opcional, o obriu un fitxer `.thosdruino`. Trieu la família, la targeta i una part. En obrir un quadern anterior es conserva el progrés compatible i s’incorporen les activitats pendents.
2. El quadern mostra el circuit de cada activitat preparat i bloquejat. Arrossegueu per desplaçar el circuit, useu la roda, dos dits o els botons + i − per canviar el zoom i premeu **Enquadra** per centrar-lo. **Amplia** dona tota la pantalla al circuit. Torneu amb **Torna al codi** o Esc. Amb el focus al circuit, també funcionen les fletxes, +, − i 0. El mòdul de semàfor del laboratori incorpora limitació de corrent i té massa comuna. Reproduïu físicament les connexions GND, R a D2, Y a D3 i G a D4. Al mode lliure es poden continuar dibuixant circuits i fent servir un LED discret amb resistència.
3. Escriviu el codi a **CODI**. Cada línia de l’exemple inclou una explicació amb `//`. Els comentaris són opcionals. En mode guiat s’impedeixen la còpia directa de l’exemple i l’enganxat a l’editor. El quadern admet el desament de codi incomplet. **Simula** inicia o reprèn l’execució. Mentre el programa funciona, el mateix botó es converteix en **Pausa**. **Pas** atura l’Uno abans de la línia marcada i avança fins a la següent. També podeu fer pausa, continuar, reiniciar i aturar. L’últim botó de la barra amplia el codi. Torneu a prémer-lo o feu servir Esc per recuperar la vista anterior. El botó ⓘ obre els detalls de la compilació, el circuit i l’USB. La primera part fa parpellejar el LED vermell, la segona alterna el vermell i el verd, la tercera encén i apaga alhora els tres LED, la quarta regula el semàfor i la cinquena coordina cotxes i vianants. Les parts 1 i 3 accepten parpelleigs amb fases de 100 a 3.000 ms. La 2 demana alternança cada segon i la 4 demana vermell, verd i groc durant 3, 3 i 1 segons, amb un marge del 10 %. Es comprova un cicle complet al mòdul connectat als pins indicats. Un cop superada la part, es mostra una prova extra opcional sense puntuació. És un registre de pràctica editable, sense autenticació.
4. Si el programa s’ha simulat, **Arduino** obre el selector. Trieu només l’Uno R3 del laboratori. La càrrega substitueix el programa anterior de la placa. Cap comprovació de programari certifica el muntatge físic. Una edició invalida el binari. Si falta Web Serial podeu descarregar el HEX.
5. Cada part guiada nova comença amb les funcions `setup()` i `loop()` preparades. Els reptes finals comencen en blanc. El quadern conserva el codi de cada part i comparteix el muntatge guiat entre les quatre primeres parts. A la cinquena s’afegeix el segon mòdul. Els circuits antics es conserven al fitxer del quadern. **Desa el quadern** descarrega totes les parts i el progrés. La còpia automàtica del quadern dura la sessió de la pestanya. Tanqueu el quadern en ordinadors compartits. En mode lliure es mantenen el JSON de circuit, el desament local original i el codi local per part. Els fitxers no desen cap binari ni autorització de port.

## 5 · Semàfor doble (cotxes i vianants)

A LABS I, obriu la targeta El semàfor i trieu la cinquena part. Els dos mòduls comparteixen GND. A la dreta, connecteu R, Y i G dels cotxes a D2, D3 i D4. A l’esquerra, connecteu R i G dels vianants a D6 i D7 i deixeu lliure Y. La V final dels noms vermellV i verdV significa vianants.

| Temps | Cotxes | Vianants |
|---|---|---|
| 3 s | Vermell | Verd |
| 3 s | Verd | Vermell |
| 1 s | Groc | Vermell |

El quadern admet fitxers anteriors amb quatre parts i hi afegeix la cinquena pendent.

## Correcció del codi

Els exemples associen noms als pins amb `#define vermell 2` sense punt i coma. El verd indica que una instrucció coincideix amb una de l’exemple, ignorant els comentaris de línia i les diferències habituals d’espaiat. Es poden escriure alternatives vàlides. El blau indica l’execució. El vermell destaca un possible error. Premeu la pista per seleccionar la línia que cal revisar. Les pistes no modifiquen el text i no substitueixen la compilació ni l’avaluació de la seqüència.

En obrir un quadern antic es conserva el codi de la tercera part i queda indicat si s’havia superat la versió només amb el groc. El nou objectiu dels tres LEDs es comprova per separat.

## Sons i melodies

El brunzidor piezoelèctric passiu té polaritat. El muntatge preparat connecta el terminal + a D3 i el − a GND. Escriviu `tone(brunzidor, 440);` per fer sonar un La i `noTone(brunzidor);` per aturar-lo. Amb `delay()` decidiu quant dura cada so o silenci. El valor d’`analogWrite()` regula el cicle de treball del senyal PWM i no indica la freqüència en Hz.

Comenceu amb **El primer so** i **Sons greus i aguts**. A **La sirena** repetiu dues notes amb un bucle. A **L’escala musical** doneu nom a les freqüències amb `#define`. Després toqueu **Una petita melodia** i modifiqueu l’exemple de **La meva cançó** per crear una frase pròpia.

El simulador mesura els cicles entre polsos del pin D3 de l’Uno virtual i reprodueix el resultat amb Web Audio. A totes les pràctiques del quadern, ajusteu el volum amb els controls de l’ordinador. La comprovació de la frase es fa quan torna a començar després del silenci. El timbre i el volum del brunzidor físic poden ser diferents.

## El polsador

Cadascuna de les sis parts guiades té dues variants. L’objectiu es manté i canvien el muntatge i la lectura de l’entrada. Podeu fer les sis A, les sis B o comparar-les per parelles. Cada variant desa el seu propi codi i compta per separat entre les 23 parts de LABS I.

| Variant | Muntatge de cada entrada | Configuració | En repòs | En prémer |
|---|---|---|---|---|
| A | Polsador a 5 V i resistència de 10 kΩ entre entrada i GND | `INPUT` | `LOW` | `HIGH` |
| B | Polsador a GND | `INPUT_PULLUP` | `HIGH` | `LOW` |

Premeu **Simula** i manteniu premut el polsador sobre la protoboard o el botó **Prem D8**. Amb el focus al botó també podeu mantenir premuda la barra espaiadora. La lectura del registre de l’Uno apareix al costat del pin. Seguiu les indicacions del circuit virtual per deixar anar, repetir o prémer D9.

Els reptes treballen la lectura directa, la decisió amb `if` i `else`, dos controls independents, el timbre, la memòria d’estat i el semàfor a demanda. La comprovació avalua les entrades i la resposta de les sortides. Dues solucions amb el mateix comportament poden superar la prova encara que utilitzin instruccions diferents. El model del polsador és digital i ideal, sense rebots físics ni càlcul de tensions.

## LABS II · Ens comuniquem amb l’Arduino

El monitor s’obre a **Simulador**, a 9600 bauds. Les quatre primeres parts només necessiten l’Uno i el cable USB a l’aula. Practiqueu la salutació des de `setup()`, la diferència entre `print` i `println`, el comptador d’un segon i el retorn de les lletres A i B des del teclat.

Les dues últimes parts fan servir el mòdul del semàfor amb GND i el terminal R a D2. Envieu primer `1` i després `0` amb el final de línia **Cap**. A l’última part, el monitor selecciona **LF** per enviar les paraules `on` i `off`. La comanda acaba amb un salt de línia. L’Uno respon ON o OFF i canvia l’estat del LED.

El quadern comprova les dades del port sèrie virtual, els temps del comptador i la resposta del pin connectat segons l’activitat. Les lectures de la placa física no puntuen. La sisena part adapta la pràctica original 2.8 de control d’un LED des del PC.

## Monitor sèrie

Obriu **>_** al costat del zoom per desplegar el monitor sota el circuit. Arrossegueu el separador horitzontal per ajustar-ne l’alçada o feu-hi doble clic per recuperar la mida inicial. El navegador recorda la mida. **Neteja** buida les lectures i **×** tanca el monitor.

- **Simulador** mostra les dades de la UART de l’Uno emulat. Trieu la mateixa velocitat que a `Serial.begin(9600)`. El monitor conserva un historial limitat de les darreres lectures, inclosa la sortida de `setup()` si obriu el monitor després de simular.
- **Arduino USB** llegeix la placa física. Seleccioneu els bauds, premeu **Connecta** i trieu el port. Això pot reiniciar la placa. Desconnecteu el monitor abans de carregar un programa. El monitor no carrega cap codi ni es connecta automàticament.
- Escriviu l’ordre, seleccioneu el final de línia (cap, LF, CR o CRLF) i premeu **Envia** o Retorn. Només s’envia a l’origen seleccionat. Les lectures no es desen al projecte.

## Implementació i proves

El Worker de compilació rep el text de l’únic .ino i compila al navegador. El primer cop descarrega el paquet fixat de 9,8 MB des de registry.npmjs.org amb un GET sense credencials, referent ni dades del programa. Verifica SHA-256 i el desa a Cache Storage quan està disponible. Si es buida la memòria cau, cal tornar a tenir accés al registre. El HEX validat genera una sola imatge de memòria. El Worker d’AVR8js en rep una còpia i mostra les sortides a 16 MHz, amb mostreig visual aproximat de 4 ms. L’emulació pot alentir-se en ordinadors poc potents. El model comprova unions de protoboard, polaritat, una resistència per al LED discret i GND. No calcula intensitats. Es mantenen les altres plaques per dibuixar.

El controlador de compilació incorpora una opció de depuració per al quadern. El Worker extreu les adreces de les línies del fitxer ELF amb DWARF 2, abans de descartar-lo. AVR8js relaciona el comptador de programa amb les línies de l’alumne. Amb l’optimització del compilador, diverses línies poden compartir adreça o no generar instruccions. Les biblioteques no es recorren pas a pas. El temps que mostra el seguiment correspon als cicles virtuals.

Web Serial obre el selector només quan l’usuari prem el botó. Es carrega la mateixa imatge que s’ha simulat. Segons la [configuració oficial](https://github.com/arduino/ArduinoCore-avr/blob/1.8.8/boards.txt), l’Uno i el Nano utilitzen STK500v1 a 115200 bauds i pàgines de 128 bytes. Si falla la sincronització inicial del Nano, l’aplicació torna a obrir el mateix port a 57600 bauds per al carregador antic. No reintenta cap escriptura. El Mega utilitza [STK500v2](https://github.com/arduino/ArduinoCore-avr/blob/1.8.8/bootloaders/stk500v2/stk500boot.c) a 115200 bauds, pàgines de 256 bytes i adreces ampliades. Tots tres perfils comproven la signatura del microcontrolador abans d’escriure, rellegeixen les pàgines i només confirmen la càrrega després de verificar-les i sortir del carregador. L’Uno i el Nano comparteixen signatura. Assegureu-vos que la placa física coincideix amb el model del llenç.

### Proves reproduïbles

Des de l’arrel del repositori, amb Node.js, Chrome i `playwright-core` disponibles, executeu `node thosdruino/tests/palette.cjs` per comprovar la paleta, el cercador i la recuperació de fitxers antics. Per revisar el quadern, executeu `node thosdruino/tests/catalog.cjs`. Aquesta prova obre el catàleg, comprova els dibuixos, els pins, les connexions dels muntatges, els requisits de desbloqueig i els editors buits dels reptes. Les peticions de la prova es resolen amb fitxers locals.

Per compilar els exemples, feu servir el paquet `@silinx/avr-gcc@0.1.0` de la versió fixada. Si cal obtenir-lo, executeu `npm pack --ignore-scripts @silinx/avr-gcc@0.1.0` en una carpeta temporal i definiu `AVR_TGZ` amb la ruta absoluta del fitxer `.tgz`. Des de l’arrel del repositori podeu executar aquestes proves.

| Ordre | Què comprova |
| --- | --- |
| `node thosdruino/tests/free.cjs` | Pins del mode lliure, controls independents, entrades, PWM, dos servos, motors, llums, relé, brunzidor actiu, pausa, reinici i connexions incorrectes. |
| `node thosdruino/tests/catalog.cjs --compile` | Revisió del catàleg i compilació dels exemples guiats amb lectura del HEX. |
| `node thosdruino/tests/challenges.cjs` | Bloqueig dels reptes, esborranys, migració i una simulació negativa. |
| `node thosdruino/tests/lab.cjs` | Circuit, errors de compilació, invalidació del binari, càrrega simulada i desament. |
| `node thosdruino/tests/serial.cjs` | Monitor sèrie virtual, port USB simulat i absència de Web Serial. |
| `node thosdruino/tests/uno-sync.cjs` | Sincronització tardana, primera petició perduda, signatura incorrecta i port sense resposta. |
| `node thosdruino/tests/ldr.cjs` | Dibuix i connexions de la fotoresistència als muntatges que la fan servir. |

A [tests](tests/) també hi ha proves específiques de les targetes. En el cas de `robots.cjs` executeu-lo una vegada sense opcions i una altra amb `--sonar`. La comprovació de les solucions dels 118 reptes s’ha fet per separat amb proves locals externes al repositori.

**Antecedents de la prova física.** La prova física de comunicació amb un Uno amb CH340 a Windows va obtenir la signatura 1E 95 0F a 115200 bauds i la primera resposta uns 445 ms després del reinici per DTR. Aquesta prova no va escriure la memòria de programa. El docent ha confirmat la càrrega USB del programa de dues pampallugues a l’Uno original i a l’AZ-Delivery amb CH340. La prova del simulador comprova els intervals de 200, 200, 200 i 1500 ms. No s’han mesurat instrumentalment els temps de les plaques físiques.

## Dependències locals i redistribució

- [avr8js 0.21.1](https://github.com/wokwi/avr8js) · MIT. [Llicència](lab/avr8js.LICENSE). Paquet ESM agrupat amb esbuild a partir de CPU, avrInstruction, AVRIOPort, PinState, portBConfig, portDConfig, AVRTimer i timer0/1/2Config. El convertidor analògic de `lab/adc.js` agrupa AVRADC i adcConfig de la mateixa versió. El mòdul ESM `lab/usart.js` prové de `dist/esm/peripherals/usart.js` del mateix paquet i conserva la llicència MIT.
- [@silinx/avr-gcc 0.1.0](https://www.npmjs.com/package/@silinx/avr-gcc/v/0.1.0) amb el controlador i els avisos a lab/gcc. El controlador JS i el Worker de compilació estan sota [AGPL-3.0-only](lab/AGPL-3.0.txt). AVR-GCC 7.3.0 i binutils 2.26 sota GPL, libgcc amb excepció d’execució, avr-libc 2.0.0 sota BSD i Arduino AVR Core 1.8.8 sota LGPL. Inclou el [manifest de fonts i llicències](lab/gcc/dist/LICENSES/SOURCES.md) i les sumes SHA-256 del paquet. Sense LTO. El controlador local indica a l’enllaçador que utilitzi `__vectors` com a punt d’entrada de l’Uno. Així una variable global anomenada `start` no altera el HEX.
- El repositori no distribueix els binaris de la cadena de compilació. El [Worker independent](lab/compiler.js) i el [controlador](lab/gcc/src/index.js) es distribueixen en codi font amb la llicència AGPL indicada. Les llicències específiques d’aquests fitxers i de les dependències prevalen sobre l’avís general del repositori.

Referències de disseny consultades · [Arduino Web](https://github.com/Shubin123/arduino-web), [Arduino Web Uploader](https://github.com/dbuezas/arduino-web-uploader), [Web Serial](https://developer.chrome.com/docs/capabilities/serial/).

### Suplement per a l’ATmega2560

[mega.bin](lab/gcc/mega.bin) és un JSON comprimit amb gzip que es llegeix localment només per al Mega. Afegeix la variant [mega](https://github.com/arduino/ArduinoCore-avr/blob/1.8.8/variants/mega/pins_arduino.h), els fitxers d’arrencada, les biblioteques i l’script de l’enllaçador d’AVR6. El controlador de compilació modificat selecciona l’arquitectura, les macros i la memòria de dades a 0x800200 per a l’ATmega2560. L’Uno i el Nano conserven AVR5.

Per reproduir-lo, executeu `node thosdruino/tests/build-mega.mjs silinx.tgz tools.tar.bz2 core.tar.bz2` amb els fitxers originals de [Silinx 0.1.0](https://registry.npmjs.org/@silinx/avr-gcc/-/avr-gcc-0.1.0.tgz), [AVR-GCC 7.3.0 Arduino 7](https://downloads.arduino.cc/tools/avr-gcc-7.3.0-atmel3.6.1-arduino7-x86_64-pc-linux-gnu.tar.bz2) i [ArduinoCore-avr 1.8.8](https://downloads.arduino.cc/cores/staging/avr-1.8.8.tar.bz2). L’[script](tests/build-mega.mjs) comprova les sumes SHA-256, compila el nucli, Wire i SPI amb les eines WebAssembly i enllaça un exemple abans d’escriure el fitxer. Es mantenen les [llicències i les fonts](lab/gcc/dist/LICENSES/SOURCES.md) de la cadena existent, incloses LGPL 2.1 o posterior del nucli, BSD d’avr-libc i GPL amb l’excepció d’execució de GCC per a libgcc.

Les proves de [mode lliure](tests/free.cjs) inclouen els dos models, els límits de la memòria, un programa de més de 128 KiB i la [càrrega a ports simulats](tests/board-usb.cjs). Els perfils reprodueixen els perifèrics utilitzats per l’aplicació. No modelitzen totes les funcions del microcontrolador, les toleràncies elèctriques ni el controlador USB del sistema operatiu. **Queda pendent la prova física amb Nano i Mega.**

### Biblioteques de les pantalles

S’han comprovat les versions i les sumes SHA-256 dels quatre ZIP amb l’[índex oficial d’Arduino](https://downloads.arduino.cc/libraries/library_index.json.gz). L’aplicació incorpora els fitxers font necessaris, les metadades i els avisos originals. S’ha normalitzat l’espai final de línia i s’han situat els fitxers de LiquidCrystal directament a la seva carpeta. El Worker només carrega fitxers locals d’una llista fixa segons els `#include`. Wire i SPI formen part del paquet AVR-GCC existent.

| Paquet original | Fitxers i llicència locals | SHA-256 del ZIP original |
| --- | --- | --- |
| [LiquidCrystal 1.0.7](https://downloads.arduino.cc/libraries/github.com/arduino-libraries/LiquidCrystal-1.0.7.zip) | [Arduino](lab/displays/LiquidCrystal-1.0.7/README.adoc) · [LGPL-2.1 o posterior](lab/displays/LiquidCrystal-1.0.7/LGPL-2.1.txt) | `f7b14c42afbbdcfbe66073e6ef1e4cbaa03f5d11f52f9ab91c916b6ccac38434` |
| [Adafruit SSD1306 2.5.15](https://downloads.arduino.cc/libraries/github.com/adafruit/Adafruit_SSD1306-2.5.15.zip) | [Controlador i imatge inicial](lab/displays/Adafruit_SSD1306-2.5.15/README.md) · [BSD](lab/displays/Adafruit_SSD1306-2.5.15/license.txt) | `baae7579d6818dd7d6458f9eb130d2a56234c837047a10d09e7900ad59a68708` |
| [Adafruit GFX 1.12.4](https://downloads.arduino.cc/libraries/github.com/adafruit/Adafruit_GFX_Library-1.12.4.zip) | [Gràfics i font bàsica](lab/displays/Adafruit_GFX_Library-1.12.4/README.md) · [BSD](lab/displays/Adafruit_GFX_Library-1.12.4/license.txt) | `4709ba79b911013829a321c583a441cbc6cc06c0aac549df5679fb27e8913a41` |
| [Adafruit BusIO 1.17.4](https://downloads.arduino.cc/libraries/github.com/adafruit/Adafruit_BusIO-1.17.4.zip) | [Capçaleres necessàries per a GFX](lab/displays/Adafruit_BusIO-1.17.4/README.md) · [MIT](lab/displays/Adafruit_BusIO-1.17.4/LICENSE) | `c7bab1b6c6eee64b50964c8e149b795719a01f1d9dfcdcef170b35daa696349b` |

El perifèric [TWI](lab/twi.js) prové del mateix AVR8js 0.21.1, sota [llicència MIT](lab/avr8js.LICENSE). Els models dels controladors són a [displays.js](lab/displays.js) i la representació del contingut a [display-view.js](lab/display-view.js). Les proves de [mode lliure](tests/free.cjs) compilen els dos exemples anteriors.

### Biblioteques de comunicació

El compilador carrega els fitxers locals de [communications](lab/communications/) segons els `#include`. S’han comprovat les sumes SHA-256 dels paquets originals amb els índexs oficials de [biblioteques](https://downloads.arduino.cc/libraries/library_index.json.gz) i [plaques](https://downloads.arduino.cc/packages/package_index.json.gz) d’Arduino. S’han conservat les capçaleres originals i normalitzat els espais finals i els salts de línia.

| Paquet original | Fitxers i llicències locals | SHA-256 de l’arxiu original |
| --- | --- | --- |
| [IRremote 4.6.1](https://downloads.arduino.cc/libraries/github.com/z3t0/IRremote-4.6.1.zip) | [MIT](lab/communications/IRremote-4.6.1/LICENSE). Algunes capçaleres inclouen avisos propis, com [GPL-3.0 o posterior](lab/communications/IRremote-4.6.1/GPL-3.0.txt) i BSD de tres clàusules a `digitalWriteFast.h`. | `b24123f3c90cd8bc3c6e84f0b7d0da4a005c5506c55413d9204d0ff721bb9c6f` |
| [SoftwareSerial 1.0, d’ArduinoCore-avr 1.8.8](https://downloads.arduino.cc/cores/staging/avr-1.8.8.tar.bz2) | [LGPL-2.1 o posterior](lab/communications/SoftwareSerial-1.0/LGPL-2.1.txt) | `a234c2a43dcd01ce54be665806f183b8e6ec4e966d2e3e0c3358b63023d6390c` |

Les [proves de mode lliure](tests/free.cjs) compilen els tres exemples amb aquestes biblioteques i amb Wire. Els models locals dels mòduls són a [communications.js](lab/communications.js) i [motion-i2c.js](lab/motion-i2c.js).


## Reptes finals

Sota l’enunciat de cada repte, **💡 Necessito ajuda** mostra tres pistes d’una en una. La primera orienta el plantejament, la segona suggereix eines d’Arduino i la tercera ajuda a ordenar el programa. Després de la tercera es poden amagar totes. Les pistes es tanquen en canviar d’activitat i consultar-les no altera el codi ni la puntuació. El solucionari docent es conserva fora de l’aplicació.

Cada targeta activa acaba amb dos reptes. Per obrir-los cal superar totes les parts de la targeta, incloses les dues variants de cada activitat del polsador. Es poden resoldre en qualsevol ordre. El circuit està muntat i l’editor comença totalment buit. Cal escriure també `setup()` i `loop()`. No hi ha exemple per copiar. La simulació comprova el comportament del programa i admet solucions diferents.

El quadern compta per separat les 321 parts guiades i els 118 reptes. Cada repte conserva el seu propi esborrany. Els quaderns anteriors mantenen els índexs de les parts i incorporen els reptes pendents. Descarregueu el quadern per continuar en una altra sessió.

## LABS II · Polsació i moviment

La segona targeta treballa la lectura digital, les decisions i el recompte de pulsacions amb D8 i la resistència interna. Les tres parts següents utilitzen el PIR HC-SR501 a D9, el vermell del semàfor a D2 i el brunzidor passiu a D3. El monitor funciona a 9600 bauds.

Durant la simulació, **Simula moviment** activa D9 durant tres segons de temps virtual. Una nova detecció allarga el senyal. El model simplificat no reprodueix l’estabilització inicial ni els ajustos del mòdul físic. Comproveu la serigrafia VCC, OUT i GND del mòdul de l’aula. El primer repte compta deteccions i avisa cada cinc. El segon activa i desactiva la vigilància amb D8.

## LABS II · Llum i regulació

La tercera targeta utilitza el cursor del potenciòmetre o un divisor format per una LDR (fotoresistència de dues potes) cap a 5 V i una resistència de 10 kΩ cap a GND. L’entrada és A0. La llum és relativa i la resistència simulada varia logarítmicament entre 100 kΩ i 1 kΩ. En un mòdul comercial cal comprovar la disposició del divisor i els pins. Si el divisor està invertit, també s’inverteix el sentit de les lectures.

En simular, moveu el control sota el codi seguint els percentatges que es demanen. El monitor treballa a 9600 bauds. El LED groc del semàfor va a D3. El simulador mesura la fracció de temps que D3 està a HIGH en finestres de 50 ms de temps virtual per representar la brillantor.

## LABS II · Temperatura i humitat

El muntatge utilitza el mòdul DHT11 de tres pins. Comproveu la serigrafia del mòdul físic abans de connectar VCC a 5 V, GND a GND i DATA a D8. En les activitats amb avís, connecteu el vermell del semàfor a D2 i la massa comuna a GND.

THOSDRUINO inclou la capçalera pròpia `"THOSDHT.h"` al compilador local. `THOSDHT sensor(8);` selecciona D8. Espereu dos segons abans de cada `sensor.llegir()`. Si retorna cert, `sensor.temperatura()` i `sensor.humitat()` donen la part entera de cada mesura. Si no hi ha resposta o la suma de comprovació falla, la lectura retorna fals. El monitor funciona a 9600 bauds.

Els controls sota el codi modifiquen la pròxima lectura virtual. El model genera la resposta digital de 40 bits a D8 segons el [manual del DHT11](https://media.digikey.com/pdf/Data%20Sheets/Adafruit%20PDFs/DHT11_ProdManual.pdf). No modelitza la inèrcia tèrmica ni els errors de calibratge. Els reptes comproven les lectures, els missatges i l’estat del LED als llindars indicats. La gestió d’errors del programa de l’alumne s’ha de revisar a part.

## LABS II · Distància

El sensor HC-SR04 utilitza VCC a 5 V, GND, TRIG a D8 i ECHO a D9. El semàfor utilitza el vermell a D2 i el brunzidor passiu va a D3. Els exemples mostren les lectures al monitor a 9600 bauds. El control sota el codi permet moure l’obstacle entre 2 i 400 cm o escriure’n la distància. Amb «Retira l’obstacle», el programa ha de gestionar el temps d’espera sense eco.

Seguint la [fitxa tècnica del sensor](https://cdn.sparkfun.com/assets/6/7/a/d/1/Ultrasonic_Ranging_Module_HC-SR04-R__SEN-28798.pdf), el model respon a un impuls de 10 µs o més, amb 58 µs d’eco per centímetre i un interval mínim de 60 ms entre mesures acceptades. Els exemples utilitzen `pulseInLong` amb un límit de 30 ms i deixen 200 ms entre lectures. El model és ideal i no té en compte la inclinació, el material de l’objecte ni la temperatura.

## LABS II · L’hort intel·ligent

La sonda YL-69 i la placa de pluja es representen cadascuna amb el seu mòdul de lectura. Comproveu la serigrafia abans de connectar-los. Al muntatge virtual, VCC va a 5 V, GND a la massa comuna, AO del sòl a A0 i AO de la pluja a A1. DO queda lliure. El semàfor indica la recomanació de reg amb el verd a D4 i els avisos amb el vermell a D2. No es controla cap bomba.

En simular, els controls indiquen la humitat relativa del model de sòl i la quantitat d’aigua sobre la placa. Són escales didàctiques de 0 a 100, sense unitats físiques. El model lineal del sòl dona 900 en sec i 300 en humit. El de pluja dona 950 en sec i 150 en mullat. Els exemples consideren terra seca A0 > 600 i pluja A1 < 550. Abans de fer les proves físiques, mesureu els extrems amb els sensors de l’aula i ajusteu el sentit, els llindars i el calibratge. Els criteris automàtics de la pràctica corresponen al simulador.

## LABS II · El món dels sons

El [KY-037](https://www.sensorkit.joy-it.net/en/sensors/ky-037) de quatre pins té una sortida digital DO i una d’analògica AO. Comproveu la serigrafia del mòdul abans de connectar + a 5 V i − a GND. Les parts digitals utilitzen DO a D8. Les parts analògiques utilitzen AO a A0. El semàfor utilitza el vermell a D2 i el brunzidor passiu va a D3. Els dibuixos antics de tres pins es mantenen per recuperar muntatges desats.

El micròfon virtual no accedeix al micròfon de l’ordinador. El simulador genera un senyal idealitzat a 250 Hz amb tres nivells i simula cada picada amb un impuls de 100 ms. La sortida digital és HIGH en detectar so fort. L’amplitud de pic a pic es mesura en unitats del convertidor d’A0 i no equival a decibels. El simulador no reintrodueix el so del brunzidor al micròfon.

A l’aula, ajusteu el llindar amb el cargol i comproveu el nivell de repòs de DO amb la primera part. Si el mòdul activa la sortida a LOW, adapteu la comparació dels exemples. Comproveu que el brunzidor no generi picades addicionals i separeu-lo del micròfon si cal.

## LABS II · Moviment i equilibri

El [KY-020](https://www.sensorkit.joy-it.net/en/sensors/ky-020) d’inclinació va a D8 i el [KY-002](https://www.sensorkit.joy-it.net/en/sensors/ky-002) de vibració va a D9. Comproveu la serigrafia de cada placa. S és el senyal, + va a 5 V i − a GND. Les entrades utilitzen INPUT_PULLUP i el contacte tancat dona LOW. Les sortides són el vermell del semàfor a D2 o el brunzidor passiu a D3.

En simular, «Inclina» manté el contacte tancat fins a prémer «Posa dret». «Simula un cop» el tanca durant 120 ms de temps virtual. Espereu la indicació del simulador abans de fer el següent pas. Els contactes ideals no reprodueixen els rebots físics. A classe, comproveu l’orientació del KY-020 amb la primera part i ajusteu el temps entre cops si cal.

## LABS II · Obstacles i línies

La targeta combina el [lector de línia KY-033](https://www.sensorkit.joy-it.net/en/sensors/ky-033) i un [detector frontal KY-032](https://sensorkit.joy-it.net/en/sensors/ky-032) de referència. Confirmeu el model del detector frontal i la serigrafia dels pins al material de l’aula. El simulador assumeix que el pont EN del KY-032 està posat. No cal connectar EN a l’Uno. Amb OUT a D8, LOW indica obstacle i HIGH indica pas lliure. La sortida S del KY-033 va a D9, amb HIGH sobre la línia negra i LOW sobre el fons blanc. Comproveu aquestes polaritats amb les parts 9.1 i 9.4 i ajusteu la sensibilitat dels sensors físics.

El model digital respon als controls de pas i superfície. No calcula la reflexió de materials ni la distància. Un sol lector detecta si és sobre la franja, però no pot indicar a quin costat queda quan la perd. El semàfor representa les decisions de moviment. Al segon repte D3 controla el brunzidor i el groc queda sense connectar. El lector doble antic es conserva per als muntatges desats.

## LABS II · 10 · Detecció ambiental

Les tres primeres parts treballen la lectura analògica de l’MQ-2, un llindar i un semàfor de tres nivells. La quarta i la cinquena introdueixen el senyal digital del KY-026 i el recompte de canvis de 0 a 1. La sisena combina tots dos sensors. Els reptes demanen programar des de zero un avís amb memòria i un brunzidor amb dos tons. Els quaderns de 101 activitats mantenen els índexs, els esborranys i el progrés.

En prémer **Simula**, moveu el regulador o escriviu el valor d’A0 i premeu Retorn. «Activa el senyal» i «Retira el senyal» canvien D8. Seguiu les indicacions sota l’editor i mireu el monitor a 9600 bauds. El simulador aplica aquests senyals a l’Uno virtual i comprova les línies del monitor, els LED i, al segon repte, la freqüència del brunzidor.

**Feu les proves de detecció amb els controls virtuals. No genereu gas, fum ni flames a classe.** L’escala 0–1023 correspon a la lectura del convertidor d’A0. No representa ppm. Els llindars serveixen per practicar la programació. El muntatge no és un sistema de seguretat.

- El mòdul [MQ-2](https://www.winsen-sensor.com/d/files/PDF/Semiconductor%20Gas%20Sensor/MQ-2%20%28Ver1.4%29%20-%20Manual.pdf) porta AO a A0. Abans d’alimentar el mòdul físic, comproveu l’alimentació de 5 V, el consum de l’escalfador i les condicions de preescalfament del fabricant. La simulació omet l’escalfament i el calibratge.
- El [KY-026 de quatre pins](https://www.sensorkit.joy-it.net/en/sensors/ky-026) porta DO a D8. La simulació utilitza HIGH per indicar detecció. Comproveu el nivell de repòs i la polaritat del mòdul de classe abans de comparar-lo amb la simulació.
- Seguiu les marques impreses de cada mòdul per a 5 V i GND, perquè l’ordre físic dels pins pot variar. Al semàfor, R va a D2, Y a D3 i G a D4. Al segon repte només es connecta el vermell i D3 queda per al brunzidor passiu.

## LABS II · 11 · Comandament a distància

Connecteu **S del KY-022 a D2**, + a 5 V i − a GND. El mòdul de semàfor comparteix GND i té R a D4, Y a D5 i G a D6. El circuit està preparat en les vuit activitats. Escriviu l’exemple línia per línia i premeu **Simula**. Sota el monitor sèrie trobareu el comandament virtual. Cada tecla transmet una trama NEC d’adreça 0.

| Part | Què cal observar |
| --- | --- |
| 11.1 · Quin codi té cada tecla? | A, B i C envien 0x45, 0x46 i 0x47. Al monitor a 9600 bauds apareixen 45, 46 i 47 en hexadecimal. |
| 11.2 · Del codi a la lletra | El programa tradueix cada ordre en una lletra. |
| 11.3 · Encén i apaga el vermell | A encén el vermell, B l’apaga i C conserva l’estat. |
| 11.4 · Un color per tecla | Cada tecla selecciona un color i apaga els altres dos. |
| 11.5 · Tres interruptors | Cada tecla inverteix el seu llum sense modificar els altres. |
| 11.6 · Un pas per pulsació | A avança un color, B torna al vermell i C manté el color. **Mantén A** simula una pulsació llarga que ha de comptar una sola vegada. |

**Reptes.** A «El semàfor reversible» les tecles permeten avançar, retrocedir i tornar al vermell. A «La clau de tres tecles» un pany de llum comprova una combinació, rebutja errors i permet tornar-ho a provar. Tots dos reptes comencen amb l’editor buit i disposen de tres pistes.

**Simulació.** El comandament genera els polsos que lliuraria el receptor a l’Uno. Una pulsació llarga incorpora dues trames curtes de repetició, separades 110 ms. El programa compilat amb IRremote 4.6.1 descodifica el senyal. El corrector observa les línies del monitor i les sortides reals de l’Uno virtual. En aquesta pràctica la càrrega USB utilitza el mateix HEX de la simulació.

**A l’aula.** Comproveu les marques del [KY-022](https://sensorkit.joy-it.net/en/sensors/ky-022) abans de cablejar-lo. Utilitzeu un comandament NEC. La primera part permet descobrir els codis del comandament físic, que poden diferir dels de la simulació. Si cal, adapteu els valors del programa i torneu a simular abans de carregar. Queden pendents les proves amb el material de classe.

[Prova local](tests/remote.cjs) amb Chrome i AVR_TGZ. REMOTE_SOLUTIONS pot apuntar a la carpeta privada dels dos programes docents. Les vuit activitats s’afegeixen al final del fitxer del quadern per preservar els índexs de les 431 activitats anteriors.

## LABS III · 01 · El servomotor

La primera targeta de **Motors i moviment** utilitza un SG90 de posició de 180°. La seqüència guiada treballa una posició fixa, dos extrems, el pas pel centre, els bucles de moviment gradual, el control proporcional amb potenciòmetre i una barrera amb semàfor. Als dos reptes cal programar un pèndol amb pauses diferents i un comandament invers. Els quaderns anteriors de 109 activitats conserven els esborranys i el progrés.

**Muntatge.** El senyal S del servo va a D9. Alimenteu el servo amb una font externa regulada de 5 V adequada al consum del vostre model. Connecteu G a la massa comuna de la font i de l’Uno. Mantingueu separats els dos positius de 5 V. Comproveu el marcatge dels cables i el recorregut sense càrrega abans de muntar-hi un mecanisme. Consulteu la [guia d’alimentació d’Arduino](https://docs.arduino.cc/learn/electronics/servo-motors/). El potenciòmetre de 10 kΩ utilitza els 5 V de l’Uno, GND i el cursor a A0. La barrera té el vermell a D2 i el verd a D4.

**Simulació.** Al quadern i en mode lliure s’admet un SG90 connectat com a la pràctica. L’emulador mesura els impulsos de D9, amb el període de 20 ms i l’escala per defecte de Servo (544–2400 µs). L’indicador mostra l’ordre detectada i la posició estimada del braç, amb una velocitat didàctica de fins a 500°/s. El model omet el parell, la càrrega, la inèrcia i els límits mecànics reals. L’angle mostrat pel monitor prové del programa, sense realimentació de la posició física.

**Biblioteca.** La compilació local incorpora [Servo 1.3.0 de Michael Margolis i Arduino](https://github.com/arduino-libraries/Servo/tree/1.3.0) quan l’esbós inclou <code>#include &lt;Servo.h&gt;</code>. El [codi font AVR](lab/servo-1.3.0/) es distribueix sense modificacions amb la [llicència LGPL 2.1 o posterior](lab/servo-1.3.0/LGPL-2.1.txt). El controlador d’AVR-GCC incorpora la carpeta de treball virtual a les rutes de capçaleres. Podeu recompilar l’esbós amb la biblioteca modificada substituint els fitxers locals i tornant a simular.

## LABS III · 02 · El motor de corrent continu

Aquesta targeta es pot completar íntegrament al simulador. Les sis parts guiades treballen el gir, l’aturada, el canvi de sentit amb pausa, la modulació per amplada de polsos (PWM), el polsador i el regulador manual. Els reptes demanen una arrencada en tres passos i el control d’un trepant virtual. Els quaderns anteriors de 117 activitats conserven els esborranys i el progrés.

**Model virtual.** S’utilitza el canal A d’un [mòdul L298N](https://docs.sunfounder.com/projects/sf-components/en/latest/component_l298n_module.html) amb els ponts ENA i 5V-EN retirats. ENA rep el PWM de D3. IN1 i IN2 van a D6 i D7. OUT1 i OUT2 arriben al motor. La font externa virtual alimenta VS i comparteix massa amb l’Uno. Els 5 V de l’Uno alimenten la lògica. El polsador utilitza D8 amb INPUT_PULLUP i el cursor del potenciòmetre va a A0.

L’emulador integra els intervals actius de D3 i el sentit que marquen les entrades del pont. La fletxa del rotor representa el sentit i la proporció de temps actiu. La velocitat visual és il·lustrativa. No es calculen les revolucions reals, la inèrcia, el corrent, la caiguda de tensió ni la càrrega mecànica. El monitor mostra el valor que envia el programa, de 0 a 255. Per completar les proves amb un ratolí, ajusteu primer el potenciòmetre i després manteniu premut D8 quan ho demani el simulador.

**A l’aula, manteniu aquesta pràctica en simulació mentre no es confirmi el material.** No connecteu el motor directament als pins de l’Uno. Abans d’un muntatge real cal verificar el controlador, els ponts, la font i les característiques del motor. Consulteu la [guia de control de motors d’Arduino](https://docs.arduino.cc/learn/electronics/transistor-motor-control/) i el [full tècnic del L298](https://www.st.com/resource/en/datasheet/l298.pdf).

## LABS III · 03 · L’aparcament automàtic

La maqueta combina el sensor d’ultrasons de LABS II amb l’SG90 i el semàfor. Les parts guiades passen de detectar el cotxe a obrir la barrera, treballar amb dos llindars, indicar l’estat amb colors, comptar arribades i gestionar dues places. Als reptes, programeu des de zero una zona d’aproximació i un comptador de passos complets. Els quaderns de 125 activitats conserven els esborranys i el progrés.

**Muntatge.** El sensor manté TRIG a D8 i ECHO a D9. El senyal del servo passa a D10 perquè D9 ja rep l’eco. El servo utilitza la font externa de 5 V i la massa comuna de la primera targeta. El semàfor porta R a D2, Y a D3 i G a D4. En mode lliure s’admet un servo a D9 o D10. Eviteu compartir el pin de senyal amb l’eco.

**Prova.** Moveu el cotxe amb el regulador o escriviu la distància i premeu Retorn. «Retira el cotxe» simula una mesura sense eco. La barrera de la maqueta segueix els impulsos del servo i el semàfor mostra les sortides de l’Uno. El gràfic és esquemàtic. Als exercicis de recompte, allunyar el cotxe representa que ha passat. Amb un sol sensor no es pot distingir un pas real d’una retirada.

A partir de la tercera part, compareu dues lectures a 40 cm. La barrera continua tancada si veníeu de 80 cm i oberta si veníeu de 20 cm. A la sisena part, la segona entrada deixa zero places lliures. La barrera es manté oberta fins que el cotxe s’allunya i ja no s’obre per al tercer. Premeu Reinicia per recuperar les dues places. La maqueta és un exercici de programació i no controla un accés real.

## LABS III · 04 · El tendal automàtic

La maqueta d’una terrassa combina la llum, la pluja, un servo de posició i un polsador. L’alumnat comença distingint sol i ombra. Després programa dues posicions, una obertura proporcional, la prioritat de la pluja, dos llindars de llum i la recollida manual. Els reptes demanen programar tres posicions i recordar el bloqueig del tendal entre pulsacions. Els quaderns anteriors de 133 activitats conserven els esborranys i el progrés.

**Muntatge.** La LDR va de 5 V a A0 amb una resistència de 10 kΩ d’A0 a GND. La placa de pluja utilitza AO a A1. El servo SG90 rep el senyal a D9, amb la font externa i la massa comuna de la primera targeta. El polsador connecta D8 a GND amb INPUT_PULLUP. Es pot prémer al circuit o amb el botó «Prem D8».

**Prova.** Compara la llum al 49 % i al 50 %. Amb la llum al màxim, canvia el control de la placa de pluja del 50 % al 51 %. A1 passa de 550 a 542 i el programa de la quarta part recull el tendal. A la cinquena part, arriba al 50 % de llum primer des de la foscor i després des del sol intens. El tendal manté dues posicions diferents amb la mateixa lectura.

El sol i les gotes representen els controls virtuals. El desplegament del tendal segueix la posició simulada del servo segons els impulsos reals del programa. Les escales dels sensors són relatives. Abans d’aplicar els llindars a la maqueta de classe, mesureu les lectures dels vostres sensors i comproveu el recorregut del servo sense càrrega.

## LABS III · 05 · La porta temporitzada

La primera part introdueix «millis()» amb un LED que canvia d’estat cada mig segon. Les següents fan obrir una porta de maqueta amb un polsador, afegeixen dos segons d’espera i substitueixen el polsador per un detector de moviment. Les dues darreres incorporen l’avís de tancament i la renovació del temps amb dues entrades. Els reptes demanen ajustar l’espera segons l’entrada i fer un avís intermitent. S’obren en superar les sis parts. En obrir un quadern de 141 activitats es conserven els esborranys i el progrés.

**Muntatge.** El semàfor té el vermell a D2, el groc a D3 quan cal avisar i el verd a D4. El polsador connecta D8 a GND amb INPUT_PULLUP. El PIR HC-SR501 rep 5 V de l’Uno i envia el senyal a D9. El servo SG90 rep els impulsos per D10 i s’alimenta amb la font externa de 5 V. Tots comparteixen GND. Les dues fulles de la porta representen l’angle del servo, de 45° a 135°.

**Prova de la sisena part.** Prem «Simula moviment». El PIR virtual manté D9 a HIGH durant tres segons. Quan torna a LOW, el comptador mostra el temps sense senyal. Als dos segons s’encén el groc. Mantén premut D8 i comprova que torna al verd. Quan el deixis anar, han de passar tres segons més abans de tancar. El comptador utilitza els cicles de l’Uno virtual i s’atura amb la simulació.

A l’aula, comproveu el temps que el vostre PIR manté la sortida activa i el recorregut del servo sense càrrega. La temporització del programa comença quan desapareix el senyal. L’activitat és per a una maqueta didàctica.

## LABS III · 06 · L’escàner d’ultrasons

Primer escriviu una funció que retorna la distància. Afegiu-hi un paràmetre per triar l’angle, exploreu tres direccions amb un bucle i compareu els ecos per orientar el servo cap a l’obstacle més proper. Els dos reptes demanen comptar els obstacles propers i apuntar al més llunyà. Els quaderns de 149 activitats conserven el progrés i els esborranys.

**Muntatge.** A la maqueta, fixeu l’HC-SR04 al suport giratori de l’SG90. Al llenç es representen separats perquè se’n vegin les connexions. El sensor rep 5 V de l’Uno, amb TRIG a D8 i ECHO a D9. El servo rep el senyal a D10 i s’alimenta amb la font externa de 5 V, amb massa comuna. Comproveu el centre, el sentit de gir i el recorregut dels cables abans de provar l’escombratge.

**Prova.** A «Explorem tres direccions», mireu el monitor a 9600 bauds. Per començar, a 45° hi ha un obstacle a 60 cm, a 90° un a 40 cm i a 135° un a 80 cm. Escriviu una distància de 2 a 120 cm i premeu Retorn. Escriviu 0 per retirar l’obstacle. Després de cada canvi, el quadern espera un nou escombratge complet.

**Model virtual.** Quan acaba l’impuls TRIG, el simulador pren l’angle del braç calculat a partir dels impulsos de D10. Dins de ±5° de cada direcció, genera l’eco de l’obstacle corresponent si hi és. Entre direccions no hi ha eco. Els 350 ms de pausa de l’exemple donen temps al braç per arribar a lloc. A l’aula cal comprovar aquest temps amb la càrrega real. Les tres direccions són una simplificació didàctica del camp de detecció.

## LABS III · 07 · El braç amb memòria

Comenceu llegint un angle d’una llista de tres elements. Els índexs són 0, 1 i 2. Recorreu la llista en els dos sentits i després avanceu una posició per pulsació. Finalment, graveu primer un angle i després tres angles triats amb el potenciòmetre. Els reptes proposen coordinar dues llistes d’angles i durades i reproduir la gravació en ordre invers.

**Muntatge.** El servo SG90 rep el senyal a D9, amb la font externa de 5 V i la massa comuna de la primera targeta. El polsador uneix D8 amb GND i el programa activa INPUT_PULLUP. El potenciòmetre de 10 kΩ té els extrems a GND i als 5 V de l’Uno i el cursor a A0. La pinça del dibuix indica la direcció del braç. Només cal un servo de posició.

**Prova de la sisena part.** Poseu la roda al 25 %, al 100 % i al 50 %. A cada pas espereu que el braç arribi a lloc, premeu D8 i deixeu-lo anar. El monitor a 9600 bauds ha de mostrar 60, 150 i 90, una sola línia per pulsació. En deixar anar el botó per tercer cop el braç reprodueix els angles amb 800 ms entre ordres. Quan torni al control manual, moveu la roda com demana la comprovació. També podeu triar tres angles propis amb una separació mínima de 15° entre ells per distingir els passos.

**Què es desa?** El quadern conserva el codi i el progrés, inclosos els dels quaderns anteriors de 157 activitats. Els angles es graven a la RAM del programa. Cada recorregut nou substitueix l’anterior i les posicions es perden en reiniciar l’Uno. El gràfic segueix els impulsos de D9. A les parts amb monitor, els valors de la llista provenen del port sèrie del programa. La correcció avalua el comportament observable. Per comprovar si s’han utilitzat dues llistes al primer repte cal llegir el codi.

## LABS III · 08 · La caixa amb combinació

A les dues primeres parts, dividiu la lectura del potenciòmetre en quatre zones de 256 valors i confirmeu una xifra amb cada pulsació. Després obriu el pestell amb una sola xifra. A la quarta part, feu servir «switch», «case» i «break» per recordar si ja heu encertat la primera xifra. A les dues darreres parts, compareu les xifres amb una llista i indiqueu el progrés amb el semàfor.

**Muntatge.** El potenciòmetre de 10 kΩ va als 5 V de l’Uno i a GND, amb el cursor a A0. El polsador uneix D8 amb GND i el programa utilitza INPUT_PULLUP. El servo SG90 rep el senyal a D9, amb la font externa de 5 V i la massa comuna de la primera targeta. El mòdul de semàfor té el vermell a D2, el groc a D3 i el verd a D4. Abans de fixar el pestell a la maqueta, comproveu el recorregut del servo entre 45° i 135° sense càrrega.

**Prova de la sisena part.** Gireu la roda fins a la xifra 1 i premeu D8. Repetiu amb el 3. El groc indica que falten xifres. Confirmeu un 0 per provocar un error i tornar al vermell. Ara confirmeu 1, 3 i 2. El pestell es retira i s’encén el verd. Una nova pulsació tanca la caixa. La roda mostra la xifra triada i el monitor a 9600 bauds indica quantes xifres s’han encertat. El pestell segueix l’angle que simulen els impulsos de D9.

**Reptes.** El primer fa servir la xifra 3 per esborrar un pas. El segon demana tancar automàticament al cap de tres segons amb «millis()». La correcció observa la seqüència, els temps, el monitor i les sortides. Per comprovar quines instruccions ha utilitzat l’alumne cal llegir el codi. Els quaderns anteriors de 165 activitats conserven els esborranys i el progrés.

## LABS III · 09 · El reg automàtic

La sonda YL-69 mesura la humitat del sòl a A0. A la primera part, calculeu quants punts falten per arribar al 60 %. A les tres següents, feu servir el regulador d’humitat per provar un únic llindar, un cabal proporcional i dos llindars. En aquest últim cas, obriu al 30 % o menys i tanqueu al 60 % o més. Compareu el comportament al 45 % quan hi arribeu des del 30 % i des del 60 %.

**Muntatge.** Connecteu AO de la sonda a A0 i, quan calgui, AO de la placa de pluja a A1. Els sensors reben 5 V i GND de l’Uno. El SG90 rep el senyal de D9 i s’alimenta amb la font externa de 5 V amb massa comuna. A l’aula, representeu la vàlvula amb el braç del servo sense càrrega. La maqueta es pot provar sense aigua. Mesureu els valors de la sonda en terra seca i humida i ajusteu els extrems de map(). El simulador utilitza 900 i 300 com a referències relatives. Comproveu també el llindar de pluja de 550 amb el vostre mòdul.

**Realimentació.** A les parts 5 i 6, la terra comença al 20 %. L’angle del braç simulat determina el cabal entre 45° (tancat) i 135° (obert). A cabal màxim la humitat augmenta 12 punts per segon de l’Uno virtual. La lectura d’A0 canvia amb el reg. Mireu el monitor a 9600 bauds i observeu el petit retard fins al tancament. La placa de pluja només modifica A1. A la part 6, assequeu la placa, torneu-la a mullar a mig reg i observeu com respon el programa. Quan el simulador ho indiqui, premeu «Asseca el sòl» per tornar al 20 %.

**Reptes.** «Un final suau» demana reduir el cabal a la meitat a partir del 40 %. «Després de la pluja» demana esperar dos segons seguits sense pluja amb millis() i continuar llegint la sonda. La correcció observa la posició del servo, l’evolució d’A0, els temps i les dades del monitor. Cal llegir el programa per comprovar les instruccions que ha fet servir l’alumne. Els quaderns de 173 activitats conserven el progrés i els esborranys en passar a 181.

## LABS III · 10 · El classificador de peces

**Muntatge.** El KY-033 rep 5 V i GND de l’Uno i envia el senyal S a D9. A partir de la segona part, el desviador és un SG90 connectat a D10, amb alimentació externa de 5 V i massa comuna. A partir de la tercera, el polsador uneix D8 amb GND i el programa fa servir INPUT_PULLUP.

**A l’aula.** Col·loqueu una cartolina blanca i una de negra a la mateixa distància del lector. El KY-033 compara la llum reflectida amb un llindar. Ajusteu-ne la sensibilitat i observeu el monitor a 9600 bauds. Al simulador la blanca dona LOW i la negra, HIGH. Si el mòdul de classe dona les lectures inverses, canvieu la comparació del programa. Podeu representar les dues caixes amb marques a banda i banda del braç del servo.

**Del sensor al lot.** Amb «Peça blanca» i «Peça negra» canvieu l’entrada del lector. Primer observeu la lectura i el moviment continu del servo. Després compareu què passa quan deixeu anar D8 a les parts 3 i 4. A les dues darreres parts comproveu que el programa només compta una vegada cada pulsació. A la sisena, classifiqueu quatre peces i proveu de confirmar-ne una cinquena. El braç ha de quedar al centre i el monitor ha d’indicar PLE. El dibuix del desviador segueix els impulsos de D10.

**Reptes.** A «Una de cada color» cal recordar quin color toca després d’un rebuig. A «Dues a cada caixa» cal controlar dos límits independents. La correcció observa la posició del braç i les línies del monitor durant cada pulsació i després de deixar anar el botó. Els quaderns de 181 activitats mantenen el progrés i els esborranys en passar a 189.

## LABS III · 11 · El mesurador de reflexos

**Muntatge.** El polsador uneix D8 amb GND i el programa fa servir INPUT_PULLUP. A partir de la segona part hi ha un mòdul de semàfor amb R a D2, G a D4 i massa comuna. A la quarta s’hi afegeix Y a D3. A les dues darreres parts i als reptes, el servo SG90 rep el senyal de D9 i s’alimenta amb 5 V externs i massa comuna amb l’Uno. A l’aula podeu dibuixar una escala de cartolina amb les marques de 0, 500 i 1.000 ms a 30°, 90° i 150° respectivament.

**Com es juga.** Primer mesureu quant temps manteniu premut D8. A continuació, premeu el botó i deixeu-lo anar per iniciar cada ronda. El vermell indica que cal esperar. A la tercera part, torneu a prémer quan aparegui el verd i compareu el temps del monitor amb la durada de la pulsació de la primera part. Des de la quarta part, l’espera varia entre 1.200 i 2.500 ms. Proveu de prémer en vermell per provocar una sortida falsa. El groc i el missatge FALS indiquen que cal iniciar una altra ronda.

**Marcador.** A la cinquena part, feu una ronda per sota d’un segon i una altra per sobre. L’agulla s’atura a 150° encara que el temps sigui superior. A la sisena part, el monitor a 9600 bauds mostra el temps actual i el millor de la sessió, separats per una coma. L’agulla marca el millor. Reiniciar el programa esborra el rècord. El simulador utilitza el temps de l’Uno virtual i el botó es pot prémer al circuit o amb el control D8. Una pausa atura el cronòmetre. La velocitat del navegador i la latència de la pantalla poden afectar la resposta, de manera que les marques serveixen per comprovar el programa i no per comparar alumnes.

**Reptes.** A «Mig segon», poseu l’agulla a 45° fins als 500 ms inclosos i a 135° per sobre. A «La mitjana de tres», actualitzeu el valor mitjà i l’agulla després de cada ronda vàlida. Intercaleu una sortida falsa per comprovar que no altera la mitjana. La correcció observa la pulsació, les sortides de l’Uno, el monitor i el moviment del braç. Els quaderns de 189 activitats conserven els esborranys i el progrés en passar a 197.

## LABS III · 12 · El pont llevadís

Aquesta pràctica de síntesi tanca LABS III. Les dotze targetes sumen 72 parts guiades i 24 reptes. L’alumnat coordina la carretera i el canal en una maqueta. El semàfor indica als cotxes si poden passar. El sensor d’ultrasons mesura la distància al vaixell. La persona que controla la maqueta comprova visualment que la calçada sigui lliure abans de prémer el polsador.

**Muntatge.** El sensor HC-SR04 rep 5 V i GND de l’Uno, amb TRIG a D8 i ECHO a D9. Al mòdul de semàfor connecteu R a D2, Y a D5, G a D4 i la massa a GND. Així D3 queda lliure per al positiu del brunzidor passiu, amb el negatiu a GND. El polsador uneix D12 amb GND i el programa fa servir INPUT_PULLUP. El servo SG90 rep el senyal de D10 i s’alimenta amb 5 V externs amb massa comuna. A l’aula, comproveu primer el recorregut del braç sense càrrega. La maqueta suposa que el tauler s’abaixa en 350 ms i no incorpora cap sensor de final de cursa.

**De l’arribada al pas.** Al simulador, moveu el vaixell amb el regulador o escriviu la distància i premeu Retorn. Compareu 31 i 30 cm. A la segona part manteniu premut D12 amb el vaixell a prop. A partir de la tercera, una nova pulsació amb el semàfor en groc autoritza el pas. El pont s’alça de 45° a 135° amb el semàfor en vermell. Des de la quarta part sona un avís de 440 Hz durant un segon abans de pujar. Si es perd l’eco o el vaixell s’allunya durant l’avís, cal tornar a autoritzar el pas.

**Comprovació del canal.** Amb el pont alçat, premeu «Treu l’eco». Observeu que es manté l’angle i el semàfor queda en vermell. Premeu «Recupera l’eco» i allunyeu el vaixell fins als 50 cm. A les dues darreres parts s’exigeixen dos segons seguits amb el canal lliure. Acosteu de nou el vaixell durant el marge i observeu que el pont es queda alçat. A la sisena part el monitor a 9600 bauds compta els passos quan acaba la baixada.

**Reptes.** «La sirena de dues notes» encadena els avisos de 440 i 880 Hz abans de pujar. A «Port en manteniment» el pas queda bloquejat després de dos cicles complets. La correcció observa les lectures, la pulsació, els llums, la freqüència del so, el temps de l’Uno virtual, els impulsos del servo i el monitor. Els quaderns de 197 activitats conserven els esborranys i el progrés en passar a 205.

## LABS IV · 01 · L’hivernacle intel·ligent

**Projecte guiat.** L’encàrrec és ventilar l’hivernacle i indicar quan convé regar. Les sis parts comparteixen el mateix muntatge preparat. L’alumnat escriu el programa al teclat i hi va incorporant funcions. A partir de la segona part, l’exemple destaca les línies noves respecte a la part anterior. Cada part conserva el seu propi codi. Els dos reptes s’obren amb l’editor buit després de superar les sis parts.

**Muntatge.** El DHT11 mesura la temperatura i la humitat relativa de l’aire a D8. La sonda de terra YL-69 envia la lectura d’AO a A0. Tots dos mòduls reben 5 V i GND de l’Uno. El mòdul de semàfor té R a D2, Y a D3, G a D4 i massa comuna. El servo SG90, connectat a D9, rep alimentació externa de 5 V amb massa comuna. A l’aula, representeu la finestra amb el braç del servo i comproveu el recorregut entre 45° i 135° sense càrrega. Mesureu els extrems de la sonda en terra seca i humida per ajustar map(). Les referències del simulador són 900 i 300.

**Proves del projecte.** Seleccioneu un escenari o moveu els tres reguladors. Cada dos segons el programa envia al monitor a 9600 bauds tres valors separats per comes. El primer correspon a la temperatura en graus Celsius, el segon a la humitat de l’aire i el tercer al percentatge relatiu de la sonda de terra. El simulador fixa les condicions ambientals. El moviment de la finestra i els llums depenen dels senyals que produeix el programa. El semàfor avisa quan cal regar i el reg es fa manualment.

| Escenari | Temperatura | Aire | Terra | Què cal observar a la prova final |
|---|---:|---:|---:|---|
| Matí | 22 °C | 50 % | 65 % | La finestra es tanca i el semàfor es posa verd. |
| Migdia | 28 °C | 45 % | 29 % | La calor obre la finestra. El vermell indica que cal regar. |
| Boira | 22 °C | 75 % | 20 % | L’aire humit fa obrir la finestra encara que la terra estigui seca. |
| Tarda | 26 °C | 70 % | 30 % | El groc indica humitat intermèdia. Compareu la posició del servo venint de Matí i de Migdia. |
| Nit | 15 °C | 85 % | 60 % | A la part guiada la humitat obre la finestra. El segon repte afegeix protecció contra el fred. |

**Avaria.** A la sisena part i als reptes, «Avaria DHT11» interromp la resposta virtual del sensor. El programa ha de detectar la falta de dades, escriure ERROR, apagar el semàfor i tancar la finestra. «Reconnecta DHT11» restableix la resposta a la propera lectura. El codi sincronitza la lectura amb el final d’un impuls de D9 per separar-la de l’activació del servo. Comproveu el funcionament conjunt amb la placa i els mòduls de classe.

**Reptes.** «Ventilació en tres posicions» afegeix l’angle intermedi de 90°. «Protegim les plantes del fred» dona prioritat a una temperatura inferior a 18 °C. Els quaderns de 205 activitats conserven els esborranys i el progrés en passar a 213.

## LABS IV · 02 · La casa domòtica

El mateix muntatge serveix per a les sis parts i els dos reptes. L’alumnat escriu el programa al costat de l’exemple comentat. Es destaquen els canvis respecte a la part anterior. El monitor mostra la lectura d’A0 i el senyal del PIR a 9600 bauds, per exemple `512,0`.

| Component | Connexions i funció |
| --- | --- |
| LDR | 5 V → LDR → A0 → 10 kΩ → GND. La lectura augmenta amb la llum exterior. |
| HC-SR501 | Sortida a D9, 5 V i GND. «Simula moviment» manté el senyal alt durant tres segons des del darrer clic. |
| Polsador | D8 amb `INPUT_PULLUP` i retorn a GND. Una pulsació canvia de mode. |
| Mòdul de semàfor | Vermell a D2 (fora), groc a D3 (passadís), verd a D4 (a casa) i GND comú. |
| Servo SG90 | Senyal a D10, alimentació externa de 5 V i GND comú amb l’Uno. El braç representa la persiana. |

1. Compareu «Nit» i «Matí» i observeu el moviment al monitor.
2. Enceneu el groc si hi ha moviment i la lectura és inferior a 512.
3. Amb `millis()`, manteniu el llum dos segons més quan el PIR deixi de detectar moviment. De dia, apagueu-lo immediatament.
4. Afegiu la persiana. A «Nit» i «Vespre» es tanca a 45°. A «Matí» s’obre a 135°.
5. A «Sol fort» (lectura igual o superior a 800) queda a mig recorregut, a 90°.
6. Amb D8, canvieu entre «A casa» i «Fora». Fora de casa, tanqueu la persiana i apagueu el llum fins i tot si hi ha moviment.

Els reptes **Llum de matinada** i **Simulem presència** s’obren amb l’editor buit. El primer regula la intensitat del groc amb PWM. El segon combina el canvi de mode i el parpelleig sense bloquejar les lectures. Els quaderns de 213 activitats conserven els programes i el progrés en passar a 221.

A l’aula, observeu els valors de la LDR amb la llum real i mesureu la durada del senyal del PIR. Ajusteu els llindars si cal i proveu el recorregut del servo sense càrrega abans d’acoblar-lo a una maqueta. La correcció automàtica comprova el muntatge virtual.

## LABS IV · 03 · L’alarma del museu

El visitant s’acosta a una vitrina. L’alumnat programa l’Uno per mesurar la distància, indicar la zona i recordar una incidència fins que el vigilant la resolgui. Les sis parts i els dos reptes comparteixen el mateix circuit preparat.

| Component | Connexions |
| --- | --- |
| HC-SR04 | TRIG a D8, ECHO a D9, 5 V i GND |
| Mòdul de semàfor | Vermell a D2, groc a D5, verd a D4 i GND |
| Brunzidor passiu polaritzat | Positiu a D3 i negatiu a GND |
| Polsador del vigilant | D12 amb `INPUT_PULLUP` i retorn a GND |

1. Mesureu els centímetres amb `pulseInLong()` i mostreu-los al monitor a 9600 bauds. El valor 0 indica falta d’eco.
2. Compareu 51 i 50 cm, i després 21 i 20 cm. El verd indica més de 50 cm, el groc de 21 a 50 cm i el vermell de 2 a 20 cm.
3. Feu sonar el brunzidor a 880 Hz a la zona vermella. En aquesta part, quan el visitant marxa, l’avís s’acaba.
4. Afegiu memòria a l’alarma. Si el visitant s’allunya, el vermell i el so continuen fins que el vigilant prem D12 a més de 50 cm.
5. Silencieu l’alarma amb D12 a 50 cm o menys. Comproveu que el vermell continua encès. A més de 50 cm, torneu a prémer per restablir la vigilància.
6. Amb «Treu l’eco», simuleu una lectura fallida. El groc i el to de 440 Hz tenen prioritat. D12 queda inactiu. Amb «Recupera l’eco», comproveu si es conserva l’estat anterior.

Els botons sota la vitrina situen el visitant a sis distàncies concretes. Per provar altres distàncies, moveu el cursor o escriviu un valor entre 2 i 400 cm i premeu Retorn. L’indicador de color i el so reflecteixen les sortides de l’Uno simulat.

Els reptes **Una visita accessible** i **El registre del vigilant** comencen amb l’editor buit. El primer diferencia les zones pel so. El segon compta una sola incidència per alarma. En importar un quadern de 221 activitats es conserven els programes i el progrés en passar a 229.

A l’aula, proveu el sensor amb un objecte pla davant dels transductors i compareu la distància amb un regle. Comproveu la polaritat del brunzidor i els dos tons. La falta d’eco també es pot produir si la superfície queda inclinada o fora de l’abast. És una maqueta didàctica.

## LABS IV · 04 · L’estació meteorològica

L’Uno llegeix el DHT11 a D8 i la sortida AO de la placa de pluja a A1. Els dos sensors comparteixen 5 V i GND. El mòdul de semàfor connecta R a D2, Y a D3, G a D4 i el negatiu a GND. Les sis parts i els dos reptes comparteixen el circuit preparat.

Cada dos segons, el programa envia una línia al monitor a 9600 bauds. La gràfica del simulador representa el primer valor de les últimes dotze línies. Una creu indica una lectura fallida. Els escenaris modifiquen les entrades dels sensors. Les dades visibles a la gràfica provenen del programa i el color de l’indicador depèn de les sortides de la placa virtual.

| Escenari | Temperatura | Humitat de l’aire | Placa mullada | Semàfor a partir de la part 4.3 |
| --- | --- | --- | --- | --- |
| Clar | 22 °C | 50 % | 0 % | Verd |
| Calor | 32 °C | 40 % | 0 % | Verd |
| Boira | 16 °C | 80 % | 40 % | Groc |
| Pluja | 18 °C | 90 % | 50 % | Vermell |
| Xàfec | 13 °C | 87 % | 90 % | Vermell |

1. Envieu la temperatura i la humitat de l’aire separades per una coma. Canvieu d’escenari i espereu la lectura següent.
2. Afegiu el percentatge de placa mullada. Al simulador, 950 a A1 equival a una placa seca i 150 a una de molt molla.
3. Amb la placa al 50 % o més, doneu prioritat al vermell. Si no arriba al 50 %, enceneu el groc a partir del 80 % d’humitat de l’aire i el verd en la resta de casos.
4. Afegiu les temperatures mínima i màxima de la sessió.
5. Afegiu la mitjana entera de les tres darreres lectures vàlides. Amb una o dues mostres, dividiu per la quantitat disponible.
6. Afegiu el canvi de temperatura respecte a l’última lectura vàlida. Proveu «Avaria DHT11» i «Reconnecta DHT11». El programa escriu `ERROR` i apaga el semàfor durant l’avaria. Les mostres fallides queden fora dels càlculs.

Els reptes **L’amplitud tèrmica** i **Quants ruixats han caigut?** comencen amb l’editor buit. El segon compta l’inici de cada episodi i exigeix que la placa baixi del 30 % abans de comptar-ne un de nou. En obrir un quadern de 229 activitats es conserven els programes i el progrés en passar a 237.

A l’aula, mesureu els valors reals de la placa seca i mullada abans d’adaptar `map()`. El percentatge és orientatiu. No és una mesura de precipitació en mil·límetres. Compareu els càlculs del monitor amb les lectures del DHT11.

## LABS IV · 05 i 06 · Robòtica mòbil

Les dues targetes comparteixen un xassís virtual de tracció diferencial. Cada targeta té sis parts amb exemples comentats i dos reptes amb l’editor buit. L’alumnat escriu el programa, prem **Simula** i observa el recorregut sota l’editor. **Amplia** mostra la pista a mida gran i **Redueix** torna a la vista conjunta. La pausa conserva la posició. En reiniciar, es recupera la sortida. El monitor funciona a 9600 bauds.

| Element virtual | Connexions |
| --- | --- |
| Motor A, roda esquerra vista des del robot | OUT1 i OUT2 del L298N. ENA a D3, IN1 a D6 i IN2 a D7 |
| Motor B, roda dreta | OUT3 i OUT4. ENB a D11, IN3 a D4 i IN4 a D5 |
| L298N de dos canals | VS a la font externa virtual, 5 V de lògica i GND comú. ENA, ENB i 5V-EN sense ponts |
| Projecte 05 · KY-033 | Senyal a D9, 5 V i GND. HIGH sobre negre |
| Projecte 06 · HC-SR04 | TRIG a D8, ECHO a D9, 5 V i GND |

El simulador integra els impulsos PWM i el sentit de cada motor en el temps de l’Uno emulat. La velocitat de les dues rodes determina l’avanç i el gir. El model fa servir 12 cm entre rodes, un sensor a 7 cm del centre i una velocitat màxima ideal de 40 cm/s. El recinte fa 150 × 76 cm. La pista i els obstacles es dibuixen amb la mateixa geometria que s’utilitza per obtenir el senyal del sensor. La línia blava marca el camí recorregut i el punt verd assenyala la destinació.

### Projecte 05 · El robot seguidor de línia

1. Feu avançar les dues rodes a PWM 150 durant un segon i freneu.
2. Atureu el robot a la primera franja negra.
3. Detecteu els canvis de blanc a negre per comptar tres franges.
4. Amb un sol lector, alterneu correccions a l’esquerra i a la dreta per resseguir la vora superior d’una cinta recta.
5. Ajusteu la diferència de velocitats per superar els revolts.
6. Detecteu una meta ampla amb 250 ms seguits sobre negre.

Els reptes **La segona estació** i **A l’altra banda** demanen canviar la parada i seguir la vora oposada de la cinta. Si perdeu la vora, mireu el rastre i ajusteu la correcció abans de reiniciar.

### Projecte 06 · El robot esquivaobstacles

1. Atureu-vos amb uns 25 cm lliures davant del sensor.
2. Reduïu la velocitat abans de frenar a 15 cm.
3. Si comenceu massa a prop, retrocediu fins a deixar entre 18 i 22 cm.
4. Gireu uns 90° amb una roda endavant i l’altra enrere.
5. Continueu després del gir i freneu davant de la segona paret.
6. Encadeneu un gir a la dreta i un a l’esquerra per vorejar el mur i arribar a la meta.

A **Tornem al magatzem** i **Ruta en mirall** canvien la sortida i els girs. L’eco correspon a la distància frontal a la paret més propera en el moment de l’impuls TRIG. El robot té un contorn circular de col·lisió. Si xoca, cal corregir el programa i reiniciar.

### Prova física pendent

El xassís i el controlador són una proposta virtual. Abans d’usar una maqueta, verifiqueu amb el docent el controlador disponible, l’alimentació adequada als motors, les connexions, la polaritat de les rodes i el senyal del sensor. Eviteu alimentar els motors des de l’Uno. El model ideal no inclou lliscament, inèrcia, caigudes de tensió ni dispersió dels ultrasons. Cal calibrar el temps dels girs, les velocitats i els llindars sobre la pista real. Les proves virtuals no validen el maquinari físic.

Els quaderns anteriors de 237 activitats conserven els programes i el progrés en passar a 253.

### Projecte 07 · El robot repartidor

El robot segueix un passadís recte amb tres franges negres. El KY-033 mira el terra i envia un 1 a D12 sobre el negre. L’HC-SR04 mira endavant amb TRIG a D8 i ECHO a D9. El controlador L298N governa les dues rodes com als projectes 05 i 06. Al monitor sèrie, a 9600 bauds, llegiu la distància en centímetres i el color del terra o el recompte de parades.

1. **La primera entrega**. Atureu el robot a la primera franja.
2. **Tres parades**. Compteu només els canvis de blanc a negre i atureu-vos a la tercera.
3. **Una caixa al passadís**. Freneu a 15 cm de la caixa i premeu **Retira la caixa** quan el robot estigui aturat. Comproveu que reprèn la ruta.
4. **Envia un encàrrec**. Envieu 1, 2 o 3 pel monitor sèrie per triar la destinació.
5. **Una ordre equivocada**. Envieu 9 i després 3. Davant la caixa envieu 2, retireu la caixa i comproveu que arriba a la parada 3.
6. **Dues entregues**. Envieu 1, espereu que s’aturi i envieu 3. Retireu la caixa quan freni. El recompte es conserva entre encàrrecs.

Als reptes, programeu **Descàrrega automàtica** amb una pausa d’un segon a la primera parada i **Un paquet fràgil** amb PWM 150 fins a la segona parada i PWM 80 fins a la tercera. Els quaderns de 253 activitats conserven els esborranys i el progrés en passar a 261.

La prova física resta pendent. Comproveu el controlador i l’alimentació del xassís amb el docent. Cal ajustar la polaritat i el llindar del KY-033, l’amplada de les franges, les velocitats de les rodes i la distància de frenada a la pista real.

### Projecte 08 · El robot escorta

El robot manté la separació respecte d’un carro amb un HC-SR04 frontal (TRIG a D8 i ECHO a D9) i dues rodes controlades pel L298N del projecte 06. El monitor a 9600 bauds mostra la distància i l’error en centímetres. L’error és la distància mesurada menys la desitjada. A la barra de la pista, el traç groc indica la mesura i la zona verda, l’objectiu.

1. **Massa lluny o massa a prop?** Amb el robot quiet, apropeu el carro de 44 a 12 cm. L’error passa de +24 a −8.
2. **Acosta-t’hi**. Avanceu amb PWM 120 fins als 20 cm.
3. **Deixa espai**. Comenceu a 10 cm i reculeu fins a entrar a la franja de 18 a 22 cm.
4. **Frena a poc a poc**. Multipliqueu l’error per 8 i limiteu el resultat entre −100 i 160. Observeu la reducció progressiva del PWM.
5. **Segueix el carro**. Afegiu un marge de 2 cm. Premeu **Allunya el carro** i, un cop recuperada la separació, **Apropa el carro**.
6. **Quan es perd l’eco**. Durant l’allunyament, el simulador interromp l’eco durant 0,8 s. Freneu, envieu 0,0 i espereu tres mesures bones consecutives per reprendre la marxa.

A **Comboi lent** l’objectiu és de 30 cm i el límit de PWM és 90 en tots dos sentits. A **Canvi de distància** envieu A per situar-vos a 15 cm i B per passar a 30 cm. En obrir un quadern de 261 activitats es conserven els programes i el progrés en passar a 269.

El carro avança amb el rellotge de l’Uno virtual. La seva posició determina tant l’eco com les col·lisions. La prova física resta pendent. Cal comprovar amb el docent el xassís, l’alimentació, el PWM mínim que mou cada roda i el marge de frenada. El sensor només mira endavant. Per a les proves de marxa enrere cal deixar lliure l’espai posterior.

### Projecte 09 · El robot programable

El xassís de dues rodes porta el mateix L298N i HC-SR04 frontal que al projecte 08. Programeu l’Uno i feu servir el monitor sèrie a 9600 bauds, sense final de línia. A la quadrícula, cada casella fa 24 cm. La franja superior mostra les ordres enviades. El groc indica el moviment en curs i el verd, els moviments confirmats. La correcció contrasta les respostes del programa amb la posició i l’orientació del robot simulades a partir dels motors.

1. **Una casella**. Envieu A per avançar una casella.
2. **Gira i avança**. Envieu DAEA. D gira un quart de volta a la dreta i E, a l’esquerra.
3. **Una ruta a la memòria**. Envieu EADAA. Comproveu el recompte i envieu X. El programa desa fins a vuit ordres en un vector de caràcters.
4. **Esborra l’última ordre**. Envieu AAE, després B per desfer l’última lletra i finalment DAX.
5. **Una paret al camí**. Envieu AAAX. Abans de cada avanç, el programa comprova la distància. Amb menys de 26 cm o sense eco, interromp la ruta i escriu STOP.
6. **Canvi de ruta**. Repetiu AAAX. Quan el monitor mostri STOP i FI, envieu EADAADAX per vorejar la paret des del punt 1 fins al 2.

A **La patrulla**, afegiu R per repetir una ruta sense tornar-la a escriure. A **El laberint**, decidiu dues rutes de fins a sis moviments amb una parada intermèdia. Els dos reptes comencen amb l’editor buit. Els quaderns de 269 activitats conserven els programes i el progrés en passar a 277.

Els temps de 1020 ms per casella i 400 ms per quart de volta corresponen al simulador amb PWM 150. La prova física resta pendent. Cal calibrar els dos temps, l’alineació de les rodes i el llindar de distància al xassís de l’aula. Les primeres quatre parts no consulten el sensor. A les dues darreres es mesura abans de cada avanç i no es torna a mesurar durant el moviment.

### Projecte 10 · El robot explorador

El robot decideix per on sortir d’una cruïlla. Porta un únic HC-SR04 frontal amb TRIG a D8 i ECHO a D9. El L298N controla les dues rodes com al projecte 09. El robot gira sobre el seu centre per observar cada costat. A sobre de la pista apareixen les mesures laterals. El simulador conserva la posició del xassís en el moment de cada impuls per poder contrastar les lectures amb el que imprimeix el programa a 9600 bauds.

1. **Arribem a la cruïlla**. Freneu a 12 cm del mur central i mostreu la distància.
2. **Una mirada a l’esquerra**. Feu un quart de volta a l’esquerra, atureu les rodes i mesureu.
3. **Dos camins, un sensor**. Després de mirar a l’esquerra, gireu mitja volta a la dreta. Envieu les dues distàncies separades per una coma, primer l’esquerra.
4. **Tria el camí**. Compareu els dos valors i deixeu el robot orientat cap al pas lliure.
5. **Sortim del recinte**. Freneu a 8 cm del lateral. Gireu cap a la meta i atureu-vos a 12 cm del final.
6. **Dues pistes, un programa**. Envieu M per iniciar la primera missió. Un cop superada, premeu **Canvia la pista** i envieu M de nou. El simulador reposiciona el robot i canvia els murs sense reiniciar el programa ni recompilar-lo.

A **El carreró sense sortida** el robot ha de reconèixer que cap lectura lateral supera els 20 cm i tornar a la base. A **La triple expedició** ha de resoldre tres pistes amb un mateix programa. Els dos reptes comencen amb l’editor buit. En passar de 277 a 285 activitats es conserven els programes i el progrés del quadern.

La prova física resta pendent. Cal ajustar la durada dels girs, els llindars de distància i la geometria de la cruïlla al xassís de l’aula. El model virtual utilitza un raig frontal ideal. Per provar la segona pista en una maqueta cal recol·locar el robot i els murs manualment.

## Índex dels 118 reptes

Els dos reptes de cada fila han superat la prova local de comportament.

| Família | Targeta | Repte 1 | Repte 2 |
| --- | --- | --- | --- |
| LABS I · 01 | El semàfor | Avís d’obres | Sortida de cursa |
| LABS I · 02 | Sons i melodies | El senyal secret | L’escala de baixada |
| LABS I · 03 | El polsador | Llum de fre | Encén i apaga |
| LABS II · 01 | Ens comuniquem amb l’Arduino | Compte enrere | Llum a distància |
| LABS II · 02 | Polsació i moviment | Cada cinc deteccions | Alarma amb interruptor |
| LABS II · 03 | Llum i regulació | Regulador invers | Fanal de baix consum |
| LABS II · 04 | Temperatura i humitat | L’hivernacle | Cal ventilar? |
| LABS II · 05 | Distància | La zona de pas | Dues notes per aparcar |
| LABS II · 06 | L’hort intel·ligent | Protegim el planter | Semàfor de reg |
| LABS II · 07 | El món dels sons | La tercera picada | Dues per encendre |
| LABS II · 08 | Moviment i equilibri | Un llum a cops | Caixa amb memòria |
| LABS II · 09 | Obstacles i línies | La meta | Ruta amb avís acústic |
| LABS II · 10 | Detecció ambiental | Un avís amb memòria | Dos tons d’avís |
| LABS II · 11 | Comandament a distància | El semàfor reversible | La clau de tres tecles |
| LABS III · 01 | El servomotor | El pèndol amb pausa | El comandament invers |
| LABS III · 02 | El motor de corrent continu | Arrencada en tres passos | El trepant de banc |
| LABS III · 03 | L’aparcament automàtic | La zona d’aproximació | Passos complets |
| LABS III · 04 | El tendal automàtic | Tres posicions | El bloqueig de la terrassa |
| LABS III · 05 | La porta temporitzada | Dos temps de pas | Avís intermitent |
| LABS III · 06 | L’escàner d’ultrasons | Comptem obstacles | L’obstacle més llunyà |
| LABS III · 07 | El braç amb memòria | Una pausa per a cada angle | Desfem el camí |
| LABS III · 08 | La caixa amb combinació | La tecla d’esborrar | Tancament automàtic |
| LABS III · 09 | El reg automàtic | Un final suau | Després de la pluja |
| LABS III · 10 | El classificador de peces | Una de cada color | Dues a cada caixa |
| LABS III · 11 | El mesurador de reflexos | Mig segon | La mitjana de tres |
| LABS III · 12 | El pont llevadís | La sirena de dues notes | Port en manteniment |
| LABS IV · 01 | L’hivernacle intel·ligent | Ventilació en tres posicions | Protegim les plantes del fred |
| LABS IV · 02 | La casa domòtica | Llum de matinada | Simulem presència |
| LABS IV · 03 | L’alarma del museu | Una visita accessible | El registre del vigilant |
| LABS IV · 04 | L’estació meteorològica | L’amplitud tèrmica | Quants ruixats han caigut? |
| LABS IV · 05 | El robot seguidor de línia | La segona estació | A l’altra banda |
| LABS IV · 06 | El robot esquivaobstacles | Tornem al magatzem | Ruta en mirall |
| LABS IV · 07 | El robot repartidor | Descàrrega automàtica | Un paquet fràgil |
| LABS IV · 08 | El robot escorta | Comboi lent | Canvi de distància |
| LABS IV · 09 | El robot programable | La patrulla | El laberint |
| LABS IV · 10 | El robot explorador | El carreró sense sortida | La triple expedició |
| LABS V · 01 | Les portes lògiques | Doble autorització | Avís de porta oberta |
| LABS V · 02 | Lògica combinacional | Inversor amb NAND | Comparador d’un bit |
| LABS V · 03 | Dibuixem xifres | Dau electrònic | Compte enrere |
| LABS V · 04 | Codifiquem i descodifiquem | Indicador de prioritat | Dígit congelat |
| LABS V · 05 | Més pins amb menys cables | Llum viatgera | Copiar vuit entrades a vuit LED |
| LABS V · 06 | El rellotge del circuit | Seqüència amb pausa | Comptador amb reinici |
| LABS V · 07 | De volts a bits i de bits a volts | Escala de quatre tensions | Regulador invertit |
| LABS V · 08 | Un bit de memòria | Avís memoritzat | Divisor per dos |
| LABS V · 09 | Triem una entrada | Selector de zones | Explorador d’entrades |
| LABS V · 10 | Quan se supera el llindar | Alarma de llum | Detector de finestra |
| LABS VI · 01 | Del pin de l’Uno al GPIO | Llum de repòs | Dues pulsacions per canvi |
| LABS VI · 02 | Llum a mida | Regulador invers | Tres nivells de llum |
| LABS VI · 03 | Estació de sobretaula | Avís de calor | Tres zones d’humitat |
| LABS VI · 04 | Un registre de mesures | Amplitud tèrmica | Historial d’humitat |
| LABS VI · 05 | Dues plaques es parlen | Un sol botó | Llum de pas |
| LABS VI · 06 | Un comandament de proximitat | Filtra les ordres | Apagada per desconnexió |
| LABS VI · 07 | Xarxa local de pràctiques | Màxim d’humitat | Avís de pèrdua |
| LABS VI · 08 | Mesurar i dormir | El rècord d’humitat | Repòs a mida |
| LABS VII · 01 | Estacions d’aula | L’estació absent | El contrast entre zones |
| LABS VII · 02 | Hivernacle autònom | Reg sense oscil·lacions | Reg sense cobertura |
| LABS VII · 03 | Bústia d’avisos | Un avís, una línia | Dos avisos pendents |
| LABS VII · 04 | Edifici connectat | Una sala més | Una dada antiga |
| LABS VII · 05 | Vehicle amb comandament | Aturada davant d’un obstacle | Si es perd el comandament |
