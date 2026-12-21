// The numeric keys match the persistent stage indices of saved notebooks.
export const hints = {
  29: [
    "Dibuixa quatre trams. Quin silenci separa els dos flaixos i quin separa les parelles?",
    "Configura D3 com a OUTPUT. Combina digitalWrite() amb delay() en mil·lisegons.",
    "A loop(), repeteix dues vegades l’encesa de 250 ms. Després de cada LOW, espera primer 250 ms i la segona vegada 1000 ms."
  ],
  30: [
    "Imagina que passes un testimoni d’un llum al següent. Abans d’encendre’n un, apaga l’anterior.",
    "Declara D2, D3 i D4 com a sortides. Cada color necessita un HIGH, una espera i un LOW.",
    "Dins de loop(), fes servir l’ordre D2 → D3 → D4. Després del LOW de D4, deixa una última pausa abans de tornar a D2."
  ],
  31: [
    "Pica el ritme amb les mans. Canvia la durada del so, però la nota es manté.",
    "Amb tone(3, 440) comença el La. Un delay() sol deixa la nota sonant. Talla-la amb noTone(3).",
    "Organitza loop() en dos blocs de so i silenci. Al primer, les dues esperes són iguals. Al segon, el silenci dura un segon."
  ],
  32: [
    "Taral·leja les quatre notes seguides. On poses l’únic silenci de la melodia?",
    "Canvia la freqüència amb una nova crida a tone() sobre D3. Reserva noTone() per al final.",
    "Alterna tone() i delay() quatre vegades. Duplica la durada de l’última nota i, després de tallar-la, espera 700 ms."
  ],
  33: [
    "Què ha de passar amb el verd cada vegada que el vermell canvia d’estat?",
    "Llegeix D8 amb digitalRead() en mode INPUT. En aquest muntatge, prémer dona HIGH.",
    "Desa la lectura en premut. Escriu premut a D2 i el seu contrari, !premut, a D4. Torna a llegir sense pauses llargues."
  ],
  34: [
    "Pensa en dos botons independents. Quan deixes anar tots dos, qui ha de recordar l’estat del llum?",
    "Configura D8 i D9 amb INPUT_PULLUP. Una pulsació es llegeix com a LOW.",
    "Fes un if per encendre D2 amb D8 i un altre per apagar-lo amb D9. Si ningú prem cap botó, deixa la sortida com està."
  ],
  35: [
    "Escriu la seqüència en paper. Quina part es pot repetir restant una unitat? Quina és text?",
    "Obre el port amb Serial.begin(9600). Serial.println() acaba cada línia i delay(1000) separa les sortides.",
    "Fes un for que baixi de 3 fins a 1. Espera també després de l’1. Escriu «GO» fora del for."
  ],
  36: [
    "Separa la feina en tres passos. Escolta, interpreta l’ordre i confirma el nou estat.",
    "Activa LF al monitor. Quan Serial.available() indiqui dades, llegeix amb Serial.readStringUntil('\\n').",
    "Compara el text amb \"llum\" i \"fosc\" en dues branques. A cada branca actualitza D2 i envia la resposta corresponent amb println()."
  ],
  43: [
    "Un moviment pot durar moltes voltes de loop(). En quin instant l’has de comptar?",
    "Guarda la lectura anterior de D9. Utilitza % per saber si el total és múltiple de cinc.",
    "Si ara hi ha moviment i abans no, incrementa i imprimeix el total. Dins del mateix bloc, si total % 5 == 0, activa tone() a D3. Actualitza l’anterior fora del bloc."
  ],
  44: [
    "Distingeix entre vigilància activada i alarma sonant. Pots vigilar una sala sense que hi passi ningú.",
    "A D8 amb INPUT_PULLUP, detecta el pas de HIGH a LOW. Inverteix un booleà amb ! només en aquest canvi.",
    "Després de gestionar el botó, combina activa && digitalRead(9). Amb el resultat controla D2 i decideix entre tone() i noTone() a D3."
  ],
  51: [
    "Compara els extrems. Una lectura petita ha de produir una sortida gran.",
    "analogRead(A0) dona de 0 a 1023. analogWrite() a D3 necessita un valor de 0 a 255. Prova map() amb la sortida invertida.",
    "Calcula el PWM invertit, per exemple restant a 255 la lectura dividida per 4. Envia el mateix PWM a D3 i al monitor."
  ],
  52: [
    "Marca el 512 en una recta. A quina meitat de la recta necessites regular el llum?",
    "Llegeix A0 una vegada. Reserva la lectura original per a Serial.println() i una altra variable per al PWM.",
    "Si la lectura arriba a 512, assigna zero al PWM. Altrament transforma el tram 0…512 en 255…0 amb map(). Escriu el PWM a D3."
  ],
  59: [
    "Dibuixa la franja segura i prova els dos límits. Estar just al límit encara és segur.",
    "Reprèn la lectura del DHT11 a D8. Separa la lectura fallida de la comparació i deixa dos segons entre mostres.",
    "Amb dades vàlides, comprova temperatura < 18 o temperatura > 28 amb l’operador ||. Escriu el resultat a D2 i només el nombre al monitor."
  ],
  60: [
    "Prova un dia calorós i sec, i un altre de fresc i humit. N’hi ha prou que es compleixi una condició.",
    "Després de validar el DHT11, combina les dues comparacions amb ||. Recorda incloure els valors límit amb >=.",
    "Guarda la decisió en un booleà. Utilitza’l tant per a D2 com per triar entre \"VENTILA\" i \"BE\". Si falla el sensor, envia l’avís en lloc del diagnòstic."
  ],
  67: [
    "Dibuixa una porta entre dues marques. Com distingiràs una distància vàlida d’una mesura sense resposta?",
    "Envia un pols curt a D8. Mesura l’eco de D9 amb pulseInLong() i un límit de temps. Divideix els microsegons per 58 per obtenir centímetres.",
    "Si el temps val zero, apaga D2 i avisa. Si hi ha eco, mostra els centímetres i combina cm >= 20 amb cm <= 40 mitjançant &&."
  ],
  68: [
    "Ordena les zones des del silenci fins a la nota aguda. Què passa si el sensor no rep cap eco?",
    "Mesura el pols de D9 després de disparar D8. Usa tone() i noTone() a D3. Un temps zero indica que falta l’eco.",
    "Tracta primer l’absència d’eco. Amb distància vàlida, comprova primer si supera 50 i després si és com a màxim 20. Quina nota queda per al tram central?"
  ],
  75: [
    "Fes una taula amb quatre combinacions de terra sec o humit i pluja o sol. Només una necessita alerta.",
    "Desa les comparacions d’A0 i A1 en dos booleans, sec i plou. Amb !sec pots expressar que la terra ja té aigua.",
    "Combina !sec && plou. Fes servir aquest únic resultat per governar D2 i triar el missatge que envies amb Serial.println()."
  ],
  76: [
    "Què té prioritat quan el sòl és sec però comença a ploure?",
    "Compara A0 amb 600 i A1 amb 550. Utilitza if, else if i else per escollir un sol cas.",
    "Comença per plou. Si és fals, comprova sec. En cadascuna de les tres branques actualitza tant D2 com D4 i escriu un sol missatge."
  ],
  83: [
    "Una picada pot durar diverses lectures. Com pots evitar sumar-la dues vegades?",
    "Detecta l’inici del pols de D8 i guarda el total fora de loop(). El residu de dividir per tres t’indica quan tocar.",
    "Dins del bloc de picada nova, suma i imprimeix el total. Només quan total % 3 == 0, crida tone(3, 440, 300). Espera que acabi el pols abans de tornar a comptar."
  ],
  84: [
    "Escriu l’estat del LED després de cada picada. Quines picades fan canviar l’estat?",
    "Guarda un comptador i un booleà. Detecta cada pols de D8 una sola vegada i comprova si el total és parell amb % 2.",
    "En cada picada nova, suma primer. Si el total és parell, inverteix encès amb !. Actualitza D2 i imprimeix l’estat fins i tot a les picades senars."
  ],
  91: [
    "El cop és breu però el llum ha de conservar l’estat. Quina dada necessites recordar?",
    "El KY-002 de D9 utilitza INPUT_PULLUP. Detecta el pas a LOW i evita comptar els rebots d’un mateix cop.",
    "Inicialitza un booleà a false fora de loop(). Per cada cop nou, inverteix-lo, actualitza D2 i escriu ON o OFF una sola vegada."
  ],
  92: [
    "Imagina un precinte. Quina acció el trenca i quina acció el torna a deixar intacte?",
    "Configura D8 i D9 amb INPUT_PULLUP. D8 a LOW indica inclinació i D9 a LOW indica cop. Guarda l’avís en un booleà.",
    "Si la caixa és dreta, esborra l’avís. Si està inclinada i reps un cop, activa’l. Si continua inclinada sense cops, no canviïs la memòria."
  ],
  99: [
    "Quedar-se damunt del negre equival a una única volta. Quin canvi de color marca l’arribada?",
    "El KY-033 a D9 dona HIGH sobre negre. Guarda el color anterior en una variable que sobrevisqui a loop().",
    "Si ara és negre i abans era blanc, suma i imprimeix. Desa el color actual al final de cada volta de loop(), també quan tornis al blanc."
  ],
  100: [
    "Pensa què ha de fer el robot si veu alhora una línia negra i un obstacle.",
    "L’obstacle de D8 és actiu a LOW. El negre de D9 dona HIGH. Comprova l’obstacle abans que el color.",
    "Si hi ha obstacle, activa D2 i el so de D3. Si no, apaga tots dos i fes que D4 segueixi el negre. Cada cas ha de tenir el seu missatge."
  ],
  107: [
    "Prova el valor 550 venint de 300 i després venint de 800. Per què pots obtenir respostes diferents?",
    "Guarda l’estat fora de loop(). Fes dues comparacions amb analogRead(A0) i conserva l’estat quan cap es compleixi.",
    "Activa la memòria a partir de 700 i esborra-la fins a 400 inclòs. Evita un else que la canviï a la zona central. Envia el booleà a D2 i al monitor."
  ],
  108: [
    "Cada sensor pot aportar un avís al mateix instant. Quants n’hi ha si tots dos estan actius?",
    "Cada comparació certa val 1. Suma el resultat d’A0 >= 500 i la lectura digital de D8. Recalcula la suma a cada volta.",
    "Amb zero, crida noTone(3). Amb algun avís, multiplica el total per 440 per obtenir la freqüència. Compara el total amb 2 per controlar D2."
  ],
  115: [
    "Dibuixa el recorregut d’anada i tornada. Quantes vegades passa pel centre en un cicle?",
    "Inclou Servo.h, crea el servo i associa’l al pin del muntatge amb attach(). Cada write() necessita una espera.",
    "Escriu quatre parelles de posició i espera dins de loop(). Als extrems espera el doble que al centre. L’última posició és 90°."
  ],
  116: [
    "Mira els extrems de la roda. A mesura que la lectura augmenta, què li ha de passar a l’angle?",
    "Amb map() pots posar el límit de sortida gran abans del petit. Llegeix A0 amb analogRead().",
    "Transforma el tram 0…1023 en 150…30. Passa el mateix angle a write() i a Serial.println(). Comprova la posició central."
  ],
  123: [
    "Separa el sentit de gir de la velocitat. Quina d’aquestes dues decisions es manté tota l’estona?",
    "Fixa D6 i D7 amb digitalWrite() a setup(). Regula ENA a D3 amb analogWrite(), que admet fins a 255.",
    "Fes un for que comenci a 85 i avanci de 85 en 85. Espera 600 ms a cada pas. En acabar el for, envia zero i espera un segon."
  ],
  124: [
    "Imagina el polsador com un permís per girar. Què ha d’enviar el programa si deixes anar el botó a màxima potència?",
    "Amb INPUT_PULLUP, D8 val LOW quan prems. Utilitza map() per passar d’A0 al rang PWM i analogWrite() per a D3.",
    "Comença cada volta amb PWM zero. Només si prems calcula el PWM de la roda. Després envia el valor a ENA i al monitor."
  ],
  131: [
    "Diferencia una lectura sense eco d’un cotxe molt a prop. Quin dels dos casos permet moure la barrera?",
    "Guarda l’angle anterior. Mesura amb D8 i D9, mou el servo de D10 i tracta el zero abans de comparar distàncies.",
    "Si cm és zero, deixa l’angle intacte i posa groc. Amb eco, decideix l’angle amb el llindar de 20 i el color amb els dos llindars. Imprimeix cm."
  ],
  132: [
    "Dibuixa dues posicions, oberta i tancada. A quina fletxa del dibuix has de sumar un pas?",
    "Conserva l’angle i el total fora de loop(). El llindar per entrar és diferent del de sortir. No confonguis un zero amb una entrada.",
    "Obre si hi ha eco i cm <= 20. Només si era oberta i cm >= 60, tanca i suma. Tria el color després, amb prioritat per a l’error d’eco."
  ],
  139: [
    "Quina lectura obliga a recollir el tendal encara que faci molt de sol?",
    "Llegeix A0 i A1 per separat. Comprova la pluja abans de classificar la llum en tres trams.",
    "Parteix de 45°. Només en sec comprova primer si arribes a 700 i, si no, si arribes a 350. Al final mou el servo i imprimeix l’angle."
  ],
  140: [
    "Separa la memòria del bloqueig de la decisió de desplegar. La pluja pot canviar l’angle sense canviar el mode.",
    "Detecta una pulsació nova de D8 comparant-la amb l’anterior. Fes servir ! per alternar un booleà bloquejat.",
    "A cada volta actualitza el bloqueig. Per desplegar exigeix alhora !bloquejat, prou llum i absència de pluja. Si falla alguna condició, recull."
  ],
  147: [
    "Quan ha de començar el compte enrere? Identifica quina entrada ha estat activa en últim lloc.",
    "Fes servir millis() i una variable unsigned long per recordar l’últim instant actiu. Guarda també la durada que correspon a l’entrada.",
    "Mentre hi hagi algú, mantén oberta la porta i renova el temps. Quan les dues entrades quedin lliures, compara el temps transcorregut amb la durada desada."
  ],
  148: [
    "Dibuixa tres franges de temps des de l’última detecció. Què passa amb el comptador si arriba algú més?",
    "Mesura el temps amb millis(). Evita pauses llargues per poder llegir les entrades fins i tot mentre parpelleja el groc.",
    "Abans de 2000 ms mantén el verd. Fins a 3000 ms, usa (temps - 2000) % 500 per encendre el groc només a la primera meitat de cada període. Després tanca."
  ],
  155: [
    "Pensa en una passada sencera com una fila de tres caselles. Quan has de posar el comptador a zero?",
    "Recorre els angles amb un for de 45 en 45. Després de write(), espera que el servo arribi i crida la funció de distància.",
    "Inicialitza el total abans del for. Dins, suma només si cm > 0 && cm <= 30. Escriu el total una vegada en sortir del for."
  ],
  156: [
    "Per guanyar cal superar la millor distància. Què passaria si també acceptessis un empat?",
    "Desa dues dades, la distància màxima i l’angle on l’has mesurada. Inicia totes dues a zero a cada passada.",
    "Després de cada mesura actualitza les dues variables només amb >. Al final imprimeix l’angle guanyador. Si és zero mostra 0 però orienta el servo al centre."
  ],
  163: [
    "Imagina una taula amb dues columnes, angle i durada. Com pots recórrer-les sense separar les parelles?",
    "Crea dos vectors de quatre enters i recorre’ls amb el mateix índex. El primer element ocupa la posició 0.",
    "En un for amb i de 0 a 3, envia angles[i] al servo i temps[i] a delay(). Comprova que els dos vectors tenen el mateix ordre."
  ],
  164: [
    "Separa la gravació de la reproducció. Quin esdeveniment indica que ja pots començar a reproduir?",
    "Desa tres angles en un vector. Detecta cada pulsació a D8 i també el moment de deixar-lo anar. Utilitza map() per a la roda.",
    "Amb tres angles gravats i el botó alliberat, recorre els índexs 2, 1 i 0 amb un int. Espera 800 ms a cada angle i reinicia el comptador."
  ],
  171: [
    "El pas indica quantes xifres consecutives has encertat. Què significa esborrar quan ja ets al pas zero?",
    "Divideix la lectura d’A0 per 256. Desa la clau en un vector i utilitza el pas per consultar la xifra esperada.",
    "En una pulsació nova, tracta primer la caixa oberta. Després gestiona el 3 sense baixar de zero. Per a les altres xifres, avança si coincideixen o torna a zero."
  ],
  172: [
    "Pensa en dos modes. Mentre la caixa és oberta, quin fet ha de provocar el tancament?",
    "Calcula la xifra amb analogRead(A0) / 256. Quan encertis l’última, desa millis() i deixa d’acceptar xifres.",
    "Al pas 3 comprova si han passat 3000 ms. Quan es compleixin, torna a zero, actualitza pestell i llums i imprimeix el nou pas una sola vegada."
  ],
  179: [
    "Observa el sentit de la sonda. La lectura més alta correspon a la terra més seca o més humida?",
    "Converteix 900…300 en 0…100 amb map() i limita el resultat amb constrain(). Compara percentatges, no la lectura bruta.",
    "Tria l’angle amb una cadena if / else if / else. Comprova primer si la humitat és inferior a 40 i després si és inferior a 60. Imprimeix el percentatge cada 100 ms."
  ],
  180: [
    "Una pausa de dos segons amagaria un nou ruixat. Com pots comprovar que fa dos segons seguits que no plou?",
    "Amb millis() desa l’últim instant amb pluja. Actualitza’l a cada lectura humida d’A1 i continua mesurant A0.",
    "Comença amb la vàlvula tancada. Obre només si fa almenys 2000 ms que no plou i la humitat és inferior al 60 %. Recalcula la decisió cada 100 ms."
  ],
  187: [
    "Recorda el color que toca, començant pel blanc. Una peça rebutjada ha de fer avançar la sèrie?",
    "Desa el color esperat en un booleà. Amb cada pulsació nova de D8, compara’l amb la lectura de D9.",
    "Si coincideixen, envia el braç al costat del color, imprimeix el nom i inverteix el color esperat. Si no, centra el braç i conserva el torn."
  ],
  188: [
    "Imagina dos comptadors independents. Una caixa plena impedeix continuar omplint l’altra?",
    "En cada pulsació nova, llegeix D9 i consulta només el comptador del color detectat. Combina Serial.print() i println() per compartir línia.",
    "Si ja hi ha dues peces d’aquell color, centra el servo i escriu PLE. Si hi cap, suma abans d’imprimir els dos totals separats per una coma."
  ],
  195: [
    "En una cursa, el cronòmetre comença amb el senyal verd. Com distingiràs començar la ronda de reaccionar?",
    "Separa repòs, vermell i verd amb una variable d’estat. Usa millis() per vigilar el botó durant els 1500 ms de vermell.",
    "Una pulsació en vermell dona FALS i conserva l’angle. En encendre el verd desa l’instant. A la pulsació següent resta’l de millis() i compara el resultat amb 500 inclòs."
  ],
  196: [
    "Quines rondes poden modificar la suma de temps? Una sortida falsa ha de deixar la mitjana intacta.",
    "Acumula temps i nombre de rondes vàlides fora de loop(). Divideix amb enters i limita la mitjana a 1000 només per calcular l’angle.",
    "Quan prems en verd, suma el temps i incrementa el recompte. Imprimeix temps, coma i mitjana. Amb map() transforma la mitjana limitada en 30…150°."
  ],
  203: [
    "Durant la sirena el vaixell encara es pot allunyar. Per què convé continuar mesurant mentre sona?",
    "Detecta la nova pulsació a D12. Recorda l’inici de l’avís amb millis() i controla el brunzidor amb tone() i noTone().",
    "Mentre l’avís sigui vàlid, tria la nota segons si han passat 1000 ms. Als 2000 ms talla el so i puja. Si perds l’eco, cancel·la l’avís abans de moure el pont."
  ],
  204: [
    "Què completa un pas, aixecar el pont o tornar-lo a abaixar? Dibuixa també l’estat de manteniment.",
    "Utilitza dos temporitzadors amb millis(), un per a l’avís i un altre per a la distància segura. Anul·la el segon si baixes de 50 cm o perds l’eco.",
    "Amb el pont alçat i dos segons seguits de marge, abaixa’l i suma una sola vegada. Comprova passos >= 2 abans d’acceptar un permís nou."
  ],
  211: [
    "Separa els indicadors. Quina mesura controla els llums i quina regula la finestra?",
    "Converteix A0 de 900…300 a 0…100. Amb una lectura vàlida del DHT11, usa una cadena de condicions per al sòl i una altra per a la temperatura.",
    "Si falla el DHT11, tanca, apaga i envia ERROR. Si funciona, aplica els llindars 30 i 60 al sòl i 24 i 28 a l’aire. Acaba la línia després del tercer valor."
  ],
  212: [
    "Prova 17 °C amb molta humitat. Quina regla té prioritat? I què passa a 26 °C i 70 % si abans era obert?",
    "Desa l’angle fora de loop(). Per obrir n’hi ha prou amb una de dues condicions (||), però per al tancament normal calen totes dues (&&).",
    "Tracta primer l’error i el fred. Després prova l’obertura i finalment el tancament normal. Si no entres en cap cas, envia al servo l’angle que ja tenies."
  ],
  219: [
    "Pensa en dues decisions independents. La persiana segueix la llum exterior. Per què el llum del passadís també necessita el PIR?",
    "Llegeix A0 i D9. Usa analogWrite() a D3 per regular la brillantor. Posa el PWM a zero al començament de cada volta.",
    "Calcula la persiana amb 512 i 800. Només amb moviment i A0 < 512, tria entre 64 i 255 segons el límit de 200. Actualitza les sortides cada 50 ms."
  ],
  220: [
    "Quina entrada deixa de tenir importància quan marxes? Conserva el mode fins a una nova pulsació.",
    "Detecta una sola pulsació a D8. Amb millis() pots dividir un cicle de dos segons en dues meitats sense aturar el programa.",
    "A casa aplica les regles del PIR i la persiana. Fora tanca la persiana. Si és fosc, utilitza millis() % 2000 < 1000 per alternar el groc."
  ],
  227: [
    "El botó silencia l’avís. Ha de canviar també el color que indica la distància?",
    "Classifica la mesura en quatre casos, inclòs el zero. Desa la freqüència que correspon a cada cas i llegeix D12 amb INPUT_PULLUP.",
    "Actualitza primer el color i imprimeix els cm. Si D12 és LOW o la freqüència és zero, talla el so. En cas contrari toca la nota de la zona."
  ],
  228: [
    "Distingeix entre entrar en alarma i continuar en alarma. Quan es pot tornar a comptar una incidència?",
    "Desa un booleà d’alarma, el total i l’estat anterior de D12. Un eco perdut modifica els avisos visibles però conserva la memòria.",
    "Amb eco, suma només si cm <= 20 i encara no hi ha alarma. Per esborrar-la exigeix una nova pulsació amb cm > 50. Actualitza l’estat del botó també sense eco."
  ],
  235: [
    "Si la primera lectura és 22 °C, quins valors han de tenir el màxim i el mínim perquè l’amplitud sigui zero?",
    "Inicialitza els dos extrems amb la primera mostra vàlida. Després compara cada temperatura amb els dos rècords amb min() i max().",
    "Calcula màxima menys mínima després d’actualitzar els extrems. Usa la diferència per al quart camp i els llindars 10 i 15. Si falla el DHT11, salta les actualitzacions."
  ],
  236: [
    "Un ruixat llarg pot ocupar moltes lectures. Què ha de passar perquè la propera lectura alta compti com un ruixat nou?",
    "Transforma A1 de 950…150 a 0…100. Guarda un booleà de pluja i un total entre lectures. Fes servir llindars diferents per començar i acabar.",
    "Si no plou i arribes al 50 %, activa i suma. Si baixes del 30 %, desactiva. Amb lectura vàlida tria primer el vermell per pluja i després mira la humitat de l’aire."
  ],
  243: [
    "Quantes vegades pot llegir negre el robot dins d’una mateixa franja? Necessites comptar entrades.",
    "Llegeix D9 sovint. Conserva el color anterior i detecta el canvi de blanc a negre. Envia el recompte al monitor.",
    "Incrementa només quan negre && !anterior. Actualitza anterior sempre. Mentre el total sigui inferior a dos, avança. Després envia zero a les dues rodes."
  ],
  244: [
    "Imagina la cinta a l’esquerra. Si el lector veu blanc, cap a quin costat has de recuperar la cinta?",
    "Intercanvia les velocitats de les rodes respecte de la pràctica de l’altra vora. Desa millis() cada vegada que vegis blanc.",
    "Si han passat 250 ms des de l’últim blanc, frena. Altrament, sobre blanc fes anar més lenta l’esquerra i sobre negre fes anar més lenta la dreta."
  ],
  251: [
    "Dibuixa tres rectes i dos girs. Quina dada permet distingir la paret final de les altres dues?",
    "Compta girs. Amb una roda a −150 i l’altra a 150 durant 400 ms pots girar sobre l’eix. Mesura de nou després del gir.",
    "Sense eco, frena. Si encara queden més de 12 cm, avança. En arribar al mur, gira a l’esquerra només si portes menys de dos girs. Després del segon, atura’t al mur següent."
  ],
  252: [
    "Traça la ruta de dalt a la dreta. Quin dels dos girs canvia respecte del retorn al magatzem?",
    "Guarda el número de tram. Per invertir el sentit d’un gir, intercanvia els signes de les velocitats esquerra i dreta.",
    "A cada mur, frena abans de decidir. Al primer gira a l’esquerra i al segon a la dreta. Al tercer mantén les rodes a zero. Si no tens eco, no avancis de tram."
  ],
  259: [
    "Separa comptar una franja de quedar-t’hi a sobre. Què impedirà que la pausa del primer lliurament es repeteixi?",
    "Detecta el pas de D12 a HIGH i desa l’instant d’arribada amb millis(). Continua mesurant la distància durant la pausa.",
    "En entrar a la primera franja inicia una única espera de 1000 ms. Frena també sense eco, a 15 cm o menys o en arribar a la tercera. Conserva el total en retirar la caixa."
  ],
  260: [
    "Pensa en dues dades diferents, la destinació demanada i el nombre de parades que ja has travessat.",
    "Amb Serial.available() i Serial.read() reconeix els caràcters '2' i '3'. Desa la destinació i compta només entrades al negre.",
    "Si encara no hi ha encàrrec, ja hi has arribat o hi ha perill, frena. Altrament escull el PWM a partir de la destinació. No reiniciïs el recompte quan rebis el 3."
  ],
  267: [
    "Quin signe té l’error si el carro és massa a prop? El robot ha de poder recular a poc a poc.",
    "Calcula cm menys 30. Usa abs() per detectar el marge d’aturada i constrain() per limitar la potència en tots dos sentits.",
    "Sense eco, frena i envia 0,0. Dins de ±2 cm posa PWM zero. Fora del marge multiplica l’error per un factor i limita’l entre −90 i 90 abans de moure les dues rodes."
  ],
  268: [
    "L’ordre canvia la distància desitjada, però el càlcul per seguir el carro és el mateix. Com representes que encara no hi ha ordre?",
    "Llegeix 'A' i 'B' amb Serial.read(). Guarda l’objectiu entre voltes de loop() i inicia’l amb un valor especial com zero.",
    "Actualitza l’objectiu abans de calcular l’error. Si falta ordre, falta eco o abs(error) <= 2, frena. Fora del marge, el signe de l’error decideix el sentit."
  ],
  275: [
    "Diferencia la llista d’ordres del punt per on l’estàs llegint. Què s’ha de conservar quan arriba R?",
    "Desa només A, D i E en un vector. Fes que X i R puguin cridar la mateixa funció de recorregut des de l’índex zero.",
    "Acaba cada moviment amb una aturada i la seva lletra. En acabar X conserva la longitud per a R. Si falla la comprovació abans d’una A, frena, escriu STOP i surt de la funció."
  ],
  276: [
    "Ressegueix cada tram amb el dit i dibuixa una fletxa a l’arribada. La segona ruta comença amb aquella orientació.",
    "Separa les ordres de moviment de X. Compta els girs dins del límit de sis i reserva una comprovació de distància abans de cada avanç.",
    "Desa com a màxim sis moviments. Quan rebis X, recorre la llista i deixa el comptador a zero. Envia la segona ruta des del punt 1 sense reiniciar el robot."
  ],
  283: [
    "Dibuixa una brúixola. Després de mirar a l’esquerra i després a la dreta, cap on mira el robot? On queda la base?",
    "Fes una funció per avançar fins a una distància i una altra per girar 90°. Desa les dues mesures i comprova que hi ha eco abans de comparar.",
    "Des de la dreta, si tots dos costats mesuren com a màxim 20 cm, gira un quart més a la dreta. Avança fins als 12 cm i deixa el robot aturat."
  ],
  284: [
    "Dibuixa un arbre amb tres camins, retorn, sortida esquerra i sortida dreta. En quin cas cal tornar a la base?",
    "Executa una missió per cada M. Mesura els dos costats de nou i separa l’eco perdut d’un camí curt. Reutilitza una funció que freni a la distància indicada.",
    "Primer comprova si tots dos camins estan tancats. Si hi ha sortida, orienta’t cap al costat més llarg, avança fins a 8 cm i desfés el gir lateral per buscar la meta a 12 cm."
  ],
  289: [
    "Pensa en dues claus. Quin és l’únic cas en què la porta AND deixa passar el senyal?",
    "Fes servir D4 com a entrada i D5 i D6 com a sortides. Els dos LED sempre han d’estar en estats oposats.",
    "Desa digitalRead(4) en una variable. Envia el seu valor al verd i el valor invertit amb ! al vermell."
  ],
  290: [
    "Hi ha un únic cas sense avís. Busca a la taula quan la sortida de la porta OR val zero.",
    "Configura D5 com a sortida. Amb un if sobre digitalRead(4), separa el parpelleig del repòs.",
    "Si Y val 1, encén D5, espera 250 ms, apaga’l i espera 250 ms més. Si val 0, deixa D5 apagat i torna a llegir."
  ],
  295: [
    "Les dues entrades de la NAND reben el mateix valor. A la taula de NAND, fixa’t només en 00 i 11.",
    "Llegeix D4 com a entrada i configura D5 com a sortida. No tornis a invertir Y al programa.",
    "Amb Y a 1, alterna HIGH i LOW a D5 amb un delay(200) després de cada canvi. Amb Y a 0, apaga el pilot."
  ],
  296: [
    "Comença pels empats 00 i 11. Què indica la XOR quan les dues entrades coincideixen?",
    "Llegeix Y a D4 i Z a D7. Si Y és 1, les entrades difereixen. En aquest cas Z et diu si A és el bit que val 1.",
    "Si Y és 0, apaga els dos LED. En cas contrari, consulta Z per triar entre D5 i D6. Recorda apagar l’altre LED."
  ],
  302: [
    "Separa les dues accions. Quan el polsador és lliure, cal escriure una xifra nova o pots deixar els pins com estan?",
    "Configura D10 amb INPUT_PULLUP. Quan la lectura sigui LOW, passa a la cara següent i espera 100 ms.",
    "Desa la cara fora de loop() i comença a 1. Després de 6 torna a 1. Amb la taula de la part 5, mostra el patró de la cara actual."
  ],
  303: [
    "Quins sis valors ha de prendre el comptador? Assegura’t que el zero també es vegi un segon.",
    "Recorre la taula amb un int que comenci a 5 i disminueixi fins a 0 inclòs. L’espera de 1000 ms va dins del bucle.",
    "Quan el comptador valgui 0, activa també el bit 7 del patró amb bitSet(patro, 7). Al pas següent, recupera el patró de 5 sense punt."
  ],
  309: [
    "Si prems I1 i I3 alhora, quina de les dues entrades té el número més alt? Només li correspon un LED.",
    "Llegeix /GS a D5 per distingir el repòs. A D2, D3 i D4 un LOW representa un bit actiu amb pes 1, 2 i 4.",
    "Suma els pesos dels bits actius. Encén el verd si la suma és 1, el blau si és 3 i el vermell si és 6. Actualitza sempre els tres LED."
  ],
  310: [
    "Distingim la xifra que rep el xip de la que conserva. Quan han de coincidir? En quins dos passos han de ser diferents?",
    "Envia el 4 amb LE a LOW. Puja LE abans de canviar les entrades a 5. Mantén-lo alt mentre envies també el 6.",
    "Recorre del 4 al 7 amb un segon per pas. Per al 7, posa primer els bits del 7 i després abaixa LE. En tornar al 4, deixa LE baix."
  ],
  316: [
    "Observa la fila de LED. Quin patró encén només QA? Què li passa al valor si mous aquest únic 1 cap a l’esquerra?",
    "Fes vuit passos amb un comptador de 0 a 7. A cada pas calcula el patró amb 1 << posicio i envia’l amb MSBFIRST.",
    "Per a cada patró, posa RCLK a LOW, envia els vuit bits i puja RCLK. Espera 250 ms dins del bucle. Després de QH torna a QA sense pausa extra."
  ],
  317: [
    "El 74HC165 captura els polsadors i el 74HC595 governa els LED. Separa la lectura i l’escriptura en dues funcions.",
    "Fes un pols baix a /PL. Llegeix QH abans de cada flanc de CLK, començant per H. Desplaça l’acumulador un lloc i afegeix el bit llegit.",
    "Passa el byte llegit a shiftOut amb MSBFIRST. Puja RCLK quan hagis enviat els vuit bits. Prova A i H per comprovar que l’ordre sigui correcte."
  ],
  323: [
    "Quin pin del CD4017 permet ignorar els polsos sense esborrar el compte? El NE555 ha de continuar oscil·lant.",
    "Mantén RESET a LOW després d’inicialitzar-lo. Copia sempre D2 a D3. El polsador de D7 amb INPUT_PULLUP dona LOW quan està premut.",
    "Calcula si el botó està premut i envia aquest valor a D5, l’entrada INH. Un HIGH conserva el pas actual i un LOW permet continuar."
  ],
  324: [
    "Compara pausa i reinici. El reinici ha de portar la llum a Q0 encara que el comptador sigui a mig recorregut.",
    "Mantén INH a LOW i envia el rellotge de D2 a D3. Amb INPUT_PULLUP, prémer el polsador fa baixar D7 a LOW.",
    "Posa D4 a HIGH mentre D7 sigui LOW. En deixar anar el polsador, abaixa D4 perquè el següent flanc de pujada activi Q1."
  ],
  330: [
    "Divideix el recorregut del D/A en quatre trams iguals. El primer esglaó comença a zero. Quants codis hi ha entre dos esglaons?",
    "Fes quatre voltes amb un comptador de 0 a 3. Multiplica’l per 1024 i prepara la paraula de 16 bits amb 0x3000 i el codi calculat.",
    "Baixa D9, envia la paraula amb SPI.transfer16 i torna a pujar D9. Llegeix A0 després de cada canvi, envia el retorn per sèrie i espera un segon."
  ],
  331: [
    "Si el potenciòmetre és al mínim, la sortida ha de ser màxima. Què ha de passar a l’altre extrem?",
    "Llegeix CH0 amb el xip de D10. Amb map pots indicar els límits de sortida en ordre descendent, del 4095 fins al 0.",
    "Selecciona un sol xip cada vegada. Envia el codi invertit al D/A amb D9, desactiva’l i imprimeix analogRead(A0). Comprova els dos extrems i el centre."
  ],
  337: [
    "D ja està connectada a 5 V. Què passa amb Q quan arriba una pujada a CLK? Què passa quan CLK torna a baixar?",
    "Fes servir INPUT_PULLUP per als dos botons. Quan prems D7, llegeixes LOW i has d’enviar HIGH a D3. El botó de D8 governa directament /CLR.",
    "Comença amb D3 i D4 a LOW. Després allibera D4. Al bucle, envia a D3 la lectura invertida de D7 i a D4 el nivell de D8. Deixa que el xip recordi l’avís."
  ],
  338: [
    "Segueix el cable que va de /Q a D. Si Q val 0, quin valor desarà el xip a la pujada següent?",
    "Un cicle complet de CLK ha de durar un segon. Reparteix aquest temps a parts iguals entre HIGH i LOW.",
    "Posa D3 i D4 a LOW a l’inici. Allibera /CLR amb D4 a HIGH. Alterna els dos nivells de D3 amb una espera de 500 ms després de cada canvi. Observa dues pujades consecutives."
  ],
  344: [
    "Escriu en binari els números 1, 4 i 7 amb tres xifres. Quin bit correspon a cadascuna de les entrades C, B i A?",
    "Fes una funció que triï el canal i crida-la tres vegades dins de loop, una per zona. Deixa /G a LOW.",
    "Després de triar cada zona, llegeix Y a D6, copia el nivell al LED de D8 i espera 1000 ms. Després d’E7 torna a E1."
  ],
  345: [
    "Comença cada volta amb el resultat −1. Així pots distingir cap polsador premut del primer canal, que té el número 0.",
    "Recorre els canals del 0 al 7. Quan trobis un 1 a Y, desa el número del canal només si encara no n’havies trobat cap.",
    "Fes una sola impressió amb Serial.println després del recorregut. Encén D8 si el resultat és més gran o igual que zero. Prova què passa amb E0 i E7 premuts alhora."
  ],
  351: [
    "Quina sortida del LM393 compara la llum amb el potenciòmetre? Mou només el llindar i observa D2.",
    "Separa els dos casos amb if i else. Quan hi ha excés de llum, apaga el verd. Quan desapareix, assegura’t que el vermell quedi apagat.",
    "Amb D2 a HIGH, encén D5 durant 250 ms i apaga’l durant 250 ms. Torna a llegir D2 a cada volta per poder sortir de l’alarma."
  ],
  352: [
    "La finestra és l’interval entre el límit ajustable i els 2,50 V. Mira quins nivells tenen D2 i D3 quan la llum és dins de l’interval.",
    "Si D2 val 0, falta llum. Si D3 val 0, en sobra. Amb les dues entrades a 1 ets dins de la finestra.",
    "Guarda la zona en un int amb els valors −1, 0 o 1. Activa D4 quan la zona és 0 i D5 en els altres casos. Envia la zona amb Serial.println."
  ],
  357: [
    'Pensa quin nivell arriba al GPIO19 quan el polsador queda lliure.',
    'Amb INPUT_PULLUP, en repòs llegeixes HIGH. Quin nivell encén el LED?',
    'Configura els dos pins a setup. A cada volta llegeix el polsador i envia el nivell que has llegit al LED.'
  ],
  358: [
    'Una pulsació llarga ocupa moltes voltes de loop. Com sabràs si acaba de començar?',
    'Conserva la lectura anterior, un comptador i l’estat del LED entre voltes.',
    'Compta només quan passes de lliure a premut. Quan arribis a dos, inverteix el LED i torna el comptador a zero. Actualitza la lectura anterior a cada volta.'
  ],
  363: [
    'Dibuixa dos extrems. Quina intensitat vols quan el cursor és al mínim? I al màxim?',
    'Passa primer de 0–4095 a 0–255. Busca quin valor, sumat al que has obtingut, dona 255.',
    'A cada volta llegeix el cursor, calcula el nivell invertit i envia’l al LED amb analogWrite.'
  ],
  364: [
    'Divideix el recorregut en tres zones. Fixa’t en la primera lectura que pertany a cada nova zona.',
    'Amb if, else if i else pots triar una única intensitat per lectura. Prova què passa just abans de cada límit.',
    'Llegeix una vegada per volta. Tria primer la zona inferior, després la central i deixa la superior per al final. Aplica la intensitat al GPIO4.'
  ],
  369: [
    'Fes una taula amb quatre casos. Què ha de passar a 27, a 28, sense sensor i quan es recupera?',
    'Comprova la lectura amb isnan abans de comparar-la. Recorda que 28 ja ha de donar l’avís.',
    'Esborra la imatge. Si falla la lectura, escriu només l’error. Si és bona, escriu la temperatura i mou el cursor per posar l’avís. Envia la imatge i espera.'
  ],
  370: [
    'Dibuixa les tres zones. Decideix on pertanyen exactament 40 i 60 abans d’escriure les condicions.',
    'Comprova isnan abans de classificar. Pots separar primer els dos extrems i reservar el cas restant per a la zona central.',
    'Esborra la pantalla a cada volta. Amb una lectura vàlida, posa la humitat a la primera línia i una sola etiqueta a la segona. Envia també la imatge quan hi hagi un error.'
  ],
  375: [
    'Dibuixa cinc columnes. Si passes de 20 a 16 i després a 19 graus, quins extrems has vist? Quina distància hi ha entre ells?',
    'Desa els dos extrems fora de loop perquè es conservin. Actualitza’ls només quan arribi una lectura vàlida.',
    'Quan hagin passat 2000 ms, pren la mostra, actualitza els dos límits i després resta el mínim al màxim. Acaba la línia després del cinquè nombre.'
  ],
  376: [
    'Imagina tres caselles. Quan arriba la quarta humitat, quina en surt? Suma les tres que queden i divideix per tres descartant els decimals.',
    'Utilitza readHumidity() i conserva els tres enters entre voltes. Desplaça els valors començant per la casella més antiga.',
    'Separa la presa de dades amb millis() de la consulta amb Serial.available() i Serial.read(). Quan rebis H, escriu la lletra, les tres caselles i la suma entre parèntesis dividida per 3.'
  ],
  381: [
    'Si sempre arriba C, quina placa ha de recordar si el LED està encès? Prova de dibuixar els tres canvis.',
    'A només retransmet la C i mostra la resposta. B pot tenir una variable booleana fora de loop que comenci amb false.',
    'Inverteix la variable només quan B llegeixi C. Actualitza el GPIO18 i envia el caràcter corresponent al nou estat. A ha de llegir-lo com a caràcter.'
  ],
  382: [
    'Separa les dues accions de B. Què ha de passar just quan arriba P i què ha de passar dos segons més tard?',
    'A ha de seguir escoltant fins i tot quan no escrius al monitor. A B pots recordar l’instant en què has encès el LED amb millis().',
    'A B, envia el caràcter 1 després d’encendre. Quan hagin passat 2000 ms, apaga el LED, envia el caràcter 0 una sola vegada i queda a punt per a una altra P.'
  ],
  387: [
    'Fes dues columnes, una per al LED i l’altra per a ESTAT. Què ha de canviar quan arriba X amb el LED encès?',
    'Separa els textos 1 i 0 de l’ordre desconeguda. Una casella buida significa que no ha arribat cap ordre.',
    'Si hi ha text, comprova si és vàlid. Només en aquest cas modifica el GPIO18 i publica el text. En l’altre cas publica E. Després buida ORDRE.'
  ],
  388: [
    'Recorda la connexió de la volta anterior. En quin moment passa d’haver-hi un mòbil a no haver-n’hi cap?',
    'En perdre el mòbil cal actuar sobre dues coses diferents, la sortida física i la característica que llegirà el client següent.',
    'En detectar la desconnexió, apaga el GPIO18, publica 0 i buida l’ordre pendent. Espera mig segon i torna a iniciar l’anunci. Comprova que encara pots donar ordres.'
  ],
  393: [
    'Dibuixa tres columnes. Si la humitat passa del 50 al 40 i després al 60, quin màxim has d’escriure a cada fila?',
    'A la placa B utilitza readHumidity(). A la placa A conserva fora de loop l’últim número de mostra i el màxim d’humitat. Una lectura igual pot tenir un número nou.',
    'Llegeix els dos bytes. Si el primer coincideix amb l’últim número, escriu REPETIT i surt de la volta. Si és nou, actualitza el màxim amb el segon byte i escriu els tres nombres.'
  ],
  394: [
    'La placa A pot detectar el silenci mirant el rellotge encara que no arribi cap paquet. Què ha de recordar quan en rep un?',
    'Desa a la placa A l’instant de l’última mostra amb millis() i una variable que indiqui si cal vigilar el temps. No surtis de loop abans de comprovar el rellotge.',
    'Cada paquet nou activa la vigilància. Passats 4000 ms sense dades, escriu SENSE DADES i desactiva-la fins al proper paquet. A B comprova la connexió abans d’incrementar el número.'
  ],
  399: [
    'Quins dos valors cal recordar quan el programa torna al principi de loop()?',
    'Declara el comptador i el màxim fora de loop(). Programa 3.000.000 de microsegons de repòs i llegeix la humitat amb readHumidity() en despertar.',
    'Si la lectura és vàlida, incrementa el comptador. Actualitza el màxim només si el valor nou el supera. Escriu els tres camps i acaba la transmissió abans de dormir.'
  ],
  400: [
    'Dibuixa dues voltes de loop(). La lectura d’ara decideix quant dormiràs a la volta següent.',
    'Guarda el temps en segons en una variable que comenci a 2. Multiplica per 1000000ULL quan programis el temporitzador.',
    'Després del repòs llegeix la temperatura. Si és igual o superior a 28, guarda 2. En cas contrari, guarda 4. Escriu la temperatura i els segons que acabes de triar.'
  ],
  405: [
    'Una temperatura constant pot ser correcta. Com pots saber si encara arriben paquets encara que el valor no canviï?',
    'Guarda dos instants de tipus unsigned long. Cada cop que rebis un paquet, actualitza només el rellotge de l’estació identificada.',
    'Comprova millis() menys el darrer instant de cada zona a cada volta, fins i tot sense paquets. A partir de 5000 ms escriu ABSENT a la seva fila. Torna a dibuixar les dues files després d’esborrar la pantalla.'
  ],
  406: [
    'Si intercanvies les temperatures de la porta i de la finestra, ha de canviar la distància entre els valors?',
    'A conserva un enter per zona. Espera que hagin arribat B i C abans de fer la resta. Pensa quin signe té si B és més freda.',
    'Calcula el valor absolut de la resta amb abs(). Esborra la imatge anterior i escriu DIF i el resultat a x = 0, y = 48. Envia la pantalla sencera amb display().'
  ],
  411: [
    'Imagina que la humitat és del 45 %. Quin estat ha de conservar el LED si abans la terra era seca? I si estava humida?',
    'Guarda l’estat del reg en una variable booleana fora de loop(). Inicialitza-la a false perquè la primera lectura intermèdia no activi el reg.',
    'Si la humitat és del 30 % o menys, guarda true. Si arriba al 60 % o més, guarda false. A la franja intermèdia conserva el valor. Aplica’l al GPIO18 i envia la humitat i l’estat a A.'
  ],
  412: [
    'Separa les dues feines de B. Quina pot continuar encara que la central quedi fora de cobertura?',
    'Llegeix la sonda i actualitza el LED abans de comprovar WiFi.status(). A la central recorda l’instant de l’últim paquet amb millis().',
    'Si falla la xarxa, intenta reconnectar B i torna a començar la volta. A ha d’avisar al cap de 3000 ms i desactivar l’avís fins a rebre un paquet nou. En recuperar la connexió envia la lectura actual.'
  ],
  417: [
    'Un número repetit pot indicar que l’avís ja ha arribat però s’ha perdut la resposta. Què ha de tornar a fer A?',
    'A ha de recordar l’últim identificador que ha escrit. B manté el mateix número fins a rebre la confirmació i mesura un segon amb millis().',
    'A només escriu i actualitza l’últim número si el rebut és diferent. Posa l’enviament de la confirmació fora d’aquesta condició. Així B deixarà de repetir fins i tot si la primera resposta es perd.'
  ],
  418: [
    'Imagina dues persones que passen mentre no hi ha connexió. Quantes deteccions has de recordar? Quin número ha de sortir primer?',
    'Els números són consecutius. A B pots guardar el número més antic, el nombre d’avisos pendents i l’instant de l’últim intent. Continua llegint el PIR a cada volta.',
    'Incrementa el recompte només en una pujada del PIR. Reintenta el més antic cada segon. Quan arribi la seva confirmació, resta un pendent, avança el número i envia el següent si en queda cap. A confirma també les còpies.'
  ],
  423: [
    'Com pot escoltar A totes les sales amb una sola subscripció? Fixa’t en la part que comparteixen els tres temes.',
    'A B, configura els GPIO19, 18 i 4 com a entrades amb resistència interna. Cada lectura LOW representa una sala ocupada.',
    'Dins del mateix interval d’un segon, publica tres missatges amb el seu tema i el seu valor. A la central, conserva el filtre edifici/+ i mostra el tema que reps, sense escriure’n el nom a mà.'
  ],
  424: [
    'Si només el taller envia dades, quin rellotge ha de continuar avançant?',
    'Guarda el temps amb millis() quan arribi edifici/aula. Per comparar el tema amb aquest text pots fer servir strcmp(). Un resultat zero indica que són iguals.',
    'A loop(), comprova si han passat 3000 ms des de l’última lectura de l’aula. Utilitza una variable booleana per avisar una sola vegada. Reactiva la vigilància quan torni a arribar el tema de l’aula.'
  ],
  429: [
    'Una ordre F expressa la intenció del conductor. Quina altra dada necessita B abans d’activar les rodes?',
    'Fes una mesura nova per cada ordre rebuda. Una distància de zero indica que no ha arribat cap eco. Envia la lectura encara que les rodes estiguin aturades.',
    'Activa el GPIO18 només si coincideixen dues condicions amb &&. L’ordre és F i la distància supera estrictament els 20 cm. Prova què passa just al límit.'
  ],
  430: [
    'Quan desapareixen els missatges, quina part del programa de B deixa d’executar-se?',
    'A B, guarda el valor de millis() quan rebis una ordre. A ha de continuar enviant l’última lletra cada 200 ms encara que ningú escrigui al teclat.',
    'Fora del bloc de recepció, resta l’instant de l’última ordre al temps actual. Si han passat 600 ms, posa el GPIO18 a LOW. Conserva també la comprovació de la distància en rebre cada ordre.'
  ],
  437: [
    'Representa el vermell, el groc i el verd amb els nombres 0, 1 i 2. Quin color hi ha abans del vermell?',
    'Per avançar, suma 1 i calcula el residu de dividir per 3. Per retrocedir, pensa quants passos endavant equivalen a un pas enrere.',
    'A suma 1 i B suma 2 abans de fer % 3. C torna a 0. Actualitza les tres sortides després de decidir el color. Descarta els indicadors IRDATA_FLAGS_IS_REPEAT.'
  ],
  438: [
    'El pany ha de recordar quantes tecles de la combinació s’han encertat. No n’hi ha prou de saber quina tecla acaba d’arribar.',
    'Guarda el progrés fora de loop(). Amb 0 encerts espera A, amb 1 espera C i amb 2 espera B. Si arriba una tecla incorrecta, torna a 0.',
    'Mostra vermell amb 0 encerts, groc amb 1 o 2 i verd amb 3. Després d’obrir, posa el comptador a 0 just abans de processar la tecla nova. Ignora les repeticions de tecla.'
  ]
};

export function prepareHints(index) {
  const box = document.getElementById('task-hints');
  const list = document.getElementById('hint-list');
  const more = document.getElementById('hint-more');
  const steps = hints[index];
  list.replaceChildren();
  box.hidden = !steps;
  if (!steps) return;
  const labels = ['Com plantejar-ho', 'Quines eines pots fer servir', 'Com ordenar el programa'];
  function reset() {
    list.replaceChildren();
    more.textContent = '💡 Necessito ajuda';
    more.setAttribute('aria-expanded', 'false');
  }
  reset();
  more.onclick = () => {
    const n = list.children.length;
    if (n === steps.length) {
      reset();
      more.scrollIntoView({block:'nearest'});
      return;
    }
    const card = document.createElement('div');
    const heading = document.createElement('strong');
    heading.textContent = 'Pista '+(n+1)+' · '+labels[n];
    card.append(heading, steps[n]);
    list.append(card);
    more.textContent = n+1 === steps.length ? 'Amaga les pistes' : 'Mostra la pista '+(n+2)+' de 3';
    more.setAttribute('aria-expanded', 'true');
    more.scrollIntoView({block:'nearest'});
  };
}
