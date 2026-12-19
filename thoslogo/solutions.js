// Les claus marquen les parts que l’alumne ha de completar al nivell Ajuda.
// El solucionari conserva els comentaris LOGO perquè també es pugui executar.
const logoSolutions = (() => {
    const examples = new Map();
    function add(number, ...steps) {
        const source = steps.join('\n');
        const scaffold = steps.map(line => line.split(';')[0].trimEnd())
            .filter(Boolean).join('\n').replace(/\{[^}]+\}/g, '?');
        const solution = source.replace(/\{([^}]+)\}/g, '$1');
        examples.set('p'+number, {scaffold, solution});
    }
    // Primers moviments
    add(1,
        '; Comença a (0, 0) mirant amunt. Dues caselles fan 2 × 50 passos.',
        'AV {100} ; Arriba a (0, 100).');
    add(2,
        '; La tortuga ha de continuar mirant amunt.',
        '{RE} 50 ; Retrocedeix una casella fins a (0, −50).');
    add(3,
        'GD {90} ; Un quart de volta et deixa mirant a l’est.',
        'AV {100} ; Recorre dues caselles cap a la dreta.');
    add(4,
        'AV 100 ; Puja fins a (0, 100).',
        '{GE} 90 ; Mira cap a les X negatives.',
        'AV {50} ; Acaba a (−50, 100).');
    add(5,
        'AV 100 ; Aixeca el pal esquerre.',
        'GD {90} ; Encarat cap a la dreta.',
        'AV {150} ; Recorre les tres caselles del travesser.',
        '{GD} 90 ; Un altre quart de volta et fa mirar avall.',
        'AV {100} ; Baixa fins a terra.');
    add(6,
        'AV 50 GD 90 AV 50 ; Primer graó fins a (50, 50).',
        '{GE} 90 ; Recupera la direcció vertical.',
        'AV {50} GD {90} AV 50 ; Segon graó fins a (100, 100).');

    // Polígons regulars
    for (const [id,n,d,angle] of [[7,4,100,90],[8,3,100,120],[9,5,70,72],
        [10,6,60,60],[11,8,40,45],[12,36,10,10]]) {
        add(id,
            'REPETEIX {'+n+'} [ ; Una volta del bucle per costat.',
            '  AV '+d+' ; Traça un costat de '+d+' passos.',
            '  GD {'+angle+'} ; Gir exterior de 360° ÷ '+n+' = '+angle+'°.',
            '] ; Els girs sumen 360° i tornes al punt inicial.');
    }

    // Coordenades
    add(13,
        'VESXY 100 {50} ; Puja per la rampa fins a (100, 50).',
        'VESXY {100} 0 ; Mantén X per baixar en vertical.',
        'VESXY {0} {0} ; Tanca el triangle per la base.');
    add(14,
        'VESXY {-50} -50 ; Baixa una casella cap a l’esquerra.',
        'VESXY -100 {0} ; Torna a l’altura de l’origen.',
        'VESXY {-150} {-50} ; Baixa igual que al primer tram.');
    add(15,
        'VESXY 75 50 ; Marca el vèrtex dret.',
        'VESXY {0} 100 ; El cim queda sobre l’eix vertical.',
        'VESXY {-75} {50} ; Canvia el signe de X per reflectir el punt dret.',
        'VESXY {0} {0} ; Tanca el diamant a l’origen.');
    add(16,
        'VESXY -75 75 ; Ves a dalt a l’esquerra.',
        'VESXY {75} 75 ; Dibuixa la vora superior.',
        'VESXY {-75} {-75} ; Travessa l’origen en diagonal.',
        'VESXY {75} -75 ; Dibuixa la vora inferior.',
        'VESXY 0 {0} ; Completa la diagonal que faltava.');
    add(17,
        'VESXY 0 {120} ; Dibuixa el pal sencer.',
        'VESXY 100 {90} ; La punta queda 30 passos per sota del cim.',
        'VESXY {0} {60} ; Baixa 30 passos més i torna al pal.');
    add(18,
        'VESXY 0 75 ; Aixeca la paret esquerra.',
        'VESXY {50} 125 ; Centra el cim de la teulada.',
        'VESXY 100 {75} ; Baixa fins a la paret dreta.',
        'VESXY 100 0 ; Dibuixa la paret.',
        'VESXY {0} {0} ; Tanca la base.',
        'VESXY {100} 75 ; Primera diagonal.',
        'VESXY 0 {75} ; Uneix les dues parets per dalt.',
        'VESXY {100} {0} ; Segona diagonal.');

    // Traços separats
    add(19,
        'AV 50 ; Traça el primer segment.',
        '{PU} AV {50} ; Travessa el buit sense pintar.',
        '{PD} AV 50 ; Torna a dibuixar fins a Y = 150.');
    add(20,
        'AV 100 ; Dibuixa la primera via.',
        '{PU} VESXY {50} 0 ; Salta a la base de la segona.',
        '{PD} AV {100} ; L’orientació es manté vertical.');
    add(21,
        'PU VESXY {-75} 25 ; Situa el llapis a l’extrem superior esquerre.',
        'PD VESXY {75} 25 ; Pinta la línia superior.',
        '{PU} VESXY -75 {-25} ; Salta a l’altura oposada.',
        '{PD} VESXY {75} {-25} ; Tanca el signe amb el traç inferior.');
    add(22,
        'GD {90} ; Orienta’t a la dreta.',
        'REPETEIX {5} [',
        '  AV 20 ; Pinta un guió.',
        '  {PU} AV {10} ; Deixa un espai en blanc.',
        '  {PD} ; Prepara el guió següent.',
        ']');
    add(23,
        'REPETEIX {4} [ AV 50 GD {90} ] ; Tanca el primer quadrat.',
        '{PU} VESXY {100} 0 PD ; Deixa un espai de 50 entre quadrats.',
        'REPETEIX 4 [ AV {50} GD {90} ] ; Repeteix la figura a la dreta.');
    add(24,
        'PU VESXY {-50} {-50} PD ; El primer vèrtex és a mig costat de cada eix.',
        'REPETEIX 4 [ AV {100} GD 90 ] ; Marc interior.',
        '{PU} VESXY {-100} {-100} PD ; Dobla les dues distàncies al centre.',
        'REPETEIX {4} [ AV {200} GD {90} ] ; Marc exterior.');

    // Color i gruix
    add(25,
        'POSACOLOR "{GROC}" ; Tria el color abans de pintar.',
        'GRUIX {6} ; Fixa l’amplada del traç.',
        'AV {100} ; Puja dues caselles.');
    add(26,
        'GRUIX {4} ; El gruix val per als dos trams.',
        'POSACOLOR "MAGENTA" AV {100} ; Traça la vertical.',
        'POSACOLOR "{LIME}" ; Canvia només el color.',
        'VESXY {100} {100} ; Mantén Y per dibuixar l’horitzontal.');
    add(27,
        'GRUIX {8} ; Prepara els tres trams.',
        'POSACOLOR "{LIME}" AV 50 ; Arriba a Y = 50.',
        'POSACOLOR "{GROC}" AV {50} ; Continua fins a Y = 100.',
        'POSACOLOR "{VERMELL}" AV {50} ; Acaba a Y = 150.');
    add(28,
        'GD {90} ; Mira cap a la dreta.',
        'AV 50 ; Comença amb el color CYAN i el gruix inicial de 2.',
        'GRUIX {5} AV 50 ; Eixampla el tram central.',
        'GRUIX {9} AV {50} ; Acaba amb el tram més ample.');
    add(29,
        'REPETEIX {2} [ ; Cada volta dibuixa dos dels quatre costats.',
        '  POSACOLOR "{MAGENTA}" AV 100 GD {90} ; Costat vertical.',
        '  POSACOLOR "{GROC}" AV {100} GD 90 ; Costat horitzontal.',
        ']');
    add(30,
        'GRUIX {5} ; Mantén la mateixa amplada a tota la creu.',
        'PU VESXY {-75} 0 PD ; Situa’t a l’esquerra.',
        'VESXY {75} 0 ; Dibuixa 150 passos en el color inicial.',
        '{PU} VESXY 0 {-100} PD ; Salta a l’extrem inferior.',
        'POSACOLOR "{VERMELL}" AV {200} ; Travessa el centre i acaba a Y = 100.');

    // Patrons i simetria
    add(31,
        'REPETEIX {5} [ ; Un graó per volta.',
        '  AV {25} GD 90 ; Puja i mira a la dreta.',
        '  AV 25 {GE} {90} ; Avança i torna a mirar amunt.',
        '] ; Acabes a (125, 125).');
    add(32,
        'REPETEIX {3} [ ; Cada merlet ocupa 50 passos amb el buit.',
        '  AV 25 GD 90 ; Puja.',
        '  AV {25} {GD} 90 ; Recorre la part alta i mira avall.',
        '  AV 25 {GE} 90 ; Baixa i mira a la dreta.',
        '  AV {25} GE {90} ; Deixa espai i torna a mirar amunt.',
        ']');
    add(33,
        'GD {45} ; Inclina la primera pujada.',
        'REPETEIX {3} [',
        '  AV {35} GD 90 ; Arriba al pic i orienta’t a 135°.',
        '  AV 35 {GE} {90} ; Baixa i recupera els 45° inicials.',
        ']');
    for (const [id,n,a] of [[34,4,90],[35,8,45]]) {
        add(id,
            'REPETEIX {'+n+'} [ ; Reparteix els radis al voltant de l’origen.',
            '  AV {100} ; Dibuixa un radi de dues caselles.',
            '  {CENTRE} ; Torna sense girar ni esborrar.',
            '  GD {'+a+'} ; Separa els radis 360° ÷ '+n+' = '+a+'°.',
            ']');
    }
    add(36,
        'REPETEIX {6} [ ; Sis braços necessiten un gir net de 60°.',
        '  AV {75} GD 90 ; Traça el braç i gira cap a la punta.',
        '  AV {25} ; Dibuixa la punta curta.',
        '  {CENTRE} ; Torna amb el gir de 90° encara aplicat.',
        '  {GE} {30} ; Resta 30° perquè 90° − 30° = 60°.',
        ']');

    // Estrelles i angles
    for (const [id,n,skip,d,a] of [[37,5,2,130,144],[38,7,2,110,102.857],[39,7,3,140,154.286]]) {
        add(id,
            'REPETEIX {'+n+'} [ ; Recorre els '+n+' vèrtexs.',
            '  AV {'+d+'} ; Traça una aresta completa de l’estrella.',
            '  GD {'+a+'} ; Salta '+skip+' posicions amb un gir de 360° × '+skip+' ÷ '+n+'.',
            '] ; Després de '+skip+' voltes tornes a l’inici.');
    }
    add(40,
        '; El gir de cada tram és 360° × 3 ÷ 8 = 135°.',
        'REPETEIX {4} [ ; Quatre parelles donen vuit trams.',
        '  POSACOLOR "{GROC}" AV 125 GD {135} ; Primer color.',
        '  POSACOLOR "{MAGENTA}" AV {125} GD {135} ; Mateix gir, segon color.',
        ']');
    add(41,
        '; Per saltar quatre posicions, gira 360° × 4 ÷ 9 = 160°.',
        'REPETEIX {3} [ ; Tres grups de tres trams completen l’estrella.',
        '  POSACOLOR "{LIME}" AV 140 GD {160} ; Primer tram.',
        '  POSACOLOR "{CYAN}" AV {140} GD {160} ; Segon tram.',
        '  POSACOLOR "{MAGENTA}" AV 140 GD {160} ; Tanca el grup de colors.',
        ']');
    add(42,
        '; Calcula 360° × 5 ÷ 11 i arrodoneix el gir a tres decimals.',
        'REPETEIX {11} [ AV 130 GD {163.636} ] ; Estrella gran en CYAN.',
        '{CENTRE} ORIENTA {0} ; Corregeix la petita desviació de l’arrodoniment.',
        'POSACOLOR "{GROC}" ; Prepara el segon traç.',
        'REPETEIX {11} [ AV {65} GD {163.636} ] ; Redueix a la meitat el costat, no el gir.');

    // Bucles niats
    for (const [id,count,n,d] of [[43,4,4,60],[44,6,3,80],[45,5,4,65],[46,6,6,45],[47,8,4,70]]) {
        add(id,
            'REPETEIX {'+count+'} [ ; Una figura per volta exterior.',
            '  REPETEIX {'+n+'} [ ; Un costat per volta interior.',
            '    AV {'+d+'} ; Dibuixa el costat.',
            '    GD {'+360/n+'} ; Per tancar el polígon, gira 360° ÷ '+n+'.',
            '  ] ; Ara ets a l’origen amb el polígon complet.',
            '  GD {'+360/count+'} ; Separa les figures amb un gir de 360° ÷ '+count+'.',
            ']');
    }
    add(48,
        'REPETEIX {6} [ ; Sis parelles formen dotze pètals.',
        '  POSACOLOR "{MAGENTA}"',
        '  REPETEIX {5} [ AV 50 GD {72} ] ; Cada pentàgon gira 360° ÷ 5 per costat.',
        '  GD {30} ; Separa els pètals 360° ÷ 12.',
        '  POSACOLOR "{GROC}"',
        '  REPETEIX 5 [ AV {50} GD {72} ] ; Dibuixa el segon pètal.',
        '  GD {30} ; Prepara la parella següent.',
        ']');

    // Text i decisions
    add(49,
        'AV {100} ; Puja fins a l’extrem nord.',
        'ESCRIU "{N}" ; Situa la lletra al punt on ets.');
    add(50,
        'AV {100} ESCRIU "N" ; Marca el pol nord.',
        '{CENTRE} ; Torna a l’origen mirant amunt.',
        '{RE} 100 ESCRIU "{S}" ; Retrocedeix fins al pol sud i marca’l.');
    add(51,
        'VESXY {100} 0 ; Situa’t en un punt amb X positiva.',
        'SI {DRETA} [ ; La condició es compleix perquè 100 és positiu.',
        '  ESCRIU "{E}" ; Marca l’est dins del bloc.',
        ']');
    add(52,
        '{PU} ; Evita el traç durant el desplaçament.',
        'VESXY {-50} {-75} ; Situa’t sota l’origen.',
        'SI {AVALL} [ ; Comprova que Y és negativa.',
        '  ESCRIU "{Fred}" ; Respecta la majúscula inicial.',
        ']');
    add(53,
        'VESXY {100} 0 ; Traça el radi dret.',
        'SI {DRETA} [ ESCRIU "{E}" ] ; X positiva indica l’est.',
        'VESXY {-100} 0 ; Travessa l’origen i arriba a l’altre extrem.',
        'SI {ESQUERRA} [ ESCRIU "{O}" ] ; X negativa indica l’oest.');
    add(54,
        'REPETEIX {4} [ ; Visita un punt cardinal per volta.',
        '  AV {100} ; Arriba a l’extrem abans de comprovar la posició.',
        '  SI {AMUNT} [ ESCRIU "N" ] ; Y positiva.',
        '  SI {DRETA} [ ESCRIU "E" ] ; X positiva.',
        '  SI {AVALL} [ ESCRIU "S" ] ; Y negativa.',
        '  SI {ESQUERRA} [ ESCRIU "O" ] ; X negativa.',
        '  {CENTRE} GD {90} ; Torna al centre i prepara el radi següent.',
        ']');

    // Reptes finals
    add(55,
        'VESXY {-100} 50 ; Comença amb la meitat esquerra de la solapa.',
        'VESXY -100 {-50} ; Baixa per l’esquerra.',
        'VESXY {100} -50 ; Dibuixa la base de 200 passos.',
        'VESXY 100 {50} ; Puja pel costat dret.',
        'VESXY {-100} 50 ; Tanca el rectangle.',
        '{CENTRE} ; Salta al centre sense deixar traç.',
        'VESXY {100} {50} ; Completa la solapa.');
    add(56,
        'AV {125} ; Dibuixa el pal des de la coberta.',
        'VESXY {75} 25 ; Baixa en diagonal fins a la punta de la vela.',
        'VESXY 0 {25} ; Tanca la vela contra el pal.',
        '{CENTRE} ; Torna al mig de la coberta.',
        'VESXY {-100} 0 ; Ves a l’extrem esquerre.',
        'VESXY -50 {-50} ; Baixa fins al fons del casc.',
        'VESXY {50} -50 ; Dibuixa la base de 100 passos.',
        'VESXY {100} 0 ; Puja fins a la proa.',
        'VESXY {-100} 0 ; Recorre tota la coberta.');
    add(57,
        'REPETEIX {4} [ ; Un vidre per quadrant en el color inicial.',
        '  REPETEIX {4} [ AV {75} GD 90 ] ; Completa un vidre.',
        '  GD {90} ; Canvia de quadrant.',
        ']',
        '{PU} VESXY {-100} {-100} PD ; Situa’t a la cantonada del marc.',
        'POSACOLOR "{GROC}" ; Canvia el color del marc.',
        'REPETEIX 4 [ AV {200} GD {90} ] ; Envolta els quatre vidres.');
    add(58,
        'POSACOLOR "{LIME}" ; Comença pel contorn.',
        'VESXY {-100} 0 ; Ves a la punta esquerra de la base.',
        'VESXY 0 {125} ; Puja fins al cim.',
        'VESXY {100} 0 ; Baixa per l’altre vessant.',
        'VESXY {-100} 0 ; Tanca la base de la tenda.',
        '{PU} VESXY {-25} 0 PD ; Situa’t a mig ample de porta del centre.',
        'POSACOLOR "{GROC}" ; Canvia el color de la porta.',
        'VESXY 0 {50} ; Traça la primera diagonal de la porta.',
        'VESXY {25} 0 ; Torna a la base sense repintar el llindar.');
    add(59,
        'PU VESXY {-125} {-25} ; Salta al primer punt de partida.',
        'POSACOLOR "{GROC}"',
        'REPETEIX {3} [ ; Una estrella per volta.',
        '  {PD} ; Abaixa el llapis abans de començar.',
        '  REPETEIX {5} [ AV {60} GD {144} ] ; Salta dos vèrtexs a cada gir.',
        '  {PU} GD 90 AV {100} GE 90 ; Desplaça’t a la dreta i torna a mirar amunt.',
        ']');
    add(60,
        'POSACOLOR "{MAGENTA}" ; Comença per la rosassa.',
        'REPETEIX {8} [',
        '  REPETEIX {4} [ AV {75} GD 90 ] ; Tanca un quadrat.',
        '  GD {45} ; Separa els quadrats 360° ÷ 8.',
        ']',
        'POSACOLOR "{GROC}" ; Prepara els radis.',
        'REPETEIX {12} [',
        '  {PU} AV {115} ; Travessa la rosassa sense pintar.',
        '  {PD} AV {25} ; Pinta només la diferència entre 140 i 115.',
        '  {CENTRE} GD {30} ; Gira 360° ÷ 12 per al radi següent.',
        ']',
        'PU VESXY {-20} {-160} ; Situa el text sota la figura.',
        'ESCRIU "{LOGO}" ; Signa el segell.');
    for (const item of logoPractice.items) {
        if (item.steps) add(item.number,...item.steps);
    }
    return examples;
})();
