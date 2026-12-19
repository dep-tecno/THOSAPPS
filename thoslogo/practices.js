// Models geomètrics en coordenades LOGO. Cada traç és una polilínia independent.
const logoPractice = (() => {
    const chapters = [];
    const items = [];
    const O = [0, 0];
    const line = (points, color, width) => ({points, color, width});
    const label = (x, y, text) => ({x, y, text});
    const series = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
    const rotate = ([x, y], degrees) => {
        const a = degrees * Math.PI / 180;
        return [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a)];
    };
    const shift = (points, x, y) => points.map(([u, v]) => [x + u, y + v]);
    function walk(steps) {
        const path = [O];
        for (const [length, heading] of steps) {
            const [x, y] = path.at(-1), [dx, dy] = rotate([0, length], heading);
            path.push([x + dx, y + dy]);
        }
        return path;
    }
    const polygon = (sides, length, skip = 1) =>
        walk(series(sides, i => [length, i * skip * 360 / sides]));
    const radial = (count, path) => series(count, i => line(path.map(p => rotate(p, i * 360 / count))));
    const box = (x, y, w, h) => line(shift([O,[0,h],[w,h],[w,0],O], x, y));
    function chapter(title) { chapters.push({title, items: []}); }
    function add(title, goal, hint, budget, paths, rule = '') {
        const number = items.length + 1;
        const item = {id: 'p' + number, number, block: chapters.length, title, goal, hint, budget, paths, rule};
        chapters.at(-1).items.push(item);
        items.push(item);
    }
    chapter('Primers moviments');
    add('Enlairem-nos', 'Avança 100 passos cap amunt. Cada quadrícula fa 50 passos.',
        'La tortuga comença a (0, 0) i mira amunt. Escriu AV i la distància.', 1, [line([O,[0,100]])]);
    add('Cap enrere', 'Retrocedeix 50 passos sense girar. Acaba mirant amunt.',
        'RE mou la tortuga en sentit contrari al que mira.', 1, [line([O,[0,-50]])], 'back');
    add('A l’est', 'Gira a la dreta i avança 100 passos.',
        'GD fa girar la tortuga. Un quart de volta són 90°.', 2, [line([O,[100,0]])], 'turn');
    add('El colze', 'Puja 100 passos i ves-ne 50 a l’esquerra.',
        'Fes el primer tram abans de girar amb GE.', 3, [line([O,[0,100],[-50,100]])]);
    add('La porteria', 'Dibuixa dos pals de 100 passos units a dalt per un travesser de 150.',
        'Comença pel pal esquerre. Els dos girs tenen el mateix sentit.', 5, [line([O,[0,100],[150,100],[150,0]])]);
    add('Dos graons', 'Puja dos graons de 50 passos d’alçada i 50 de fondària, cap a la dreta.',
        'Després del primer tram horitzontal torna a mirar amunt amb GE.', 7,
        [line([O,[0,50],[50,50],[50,100],[100,100]])]);

    chapter('Bucles i polígons');
    for (const [name,n,d] of [['Quadrat',4,100],['Triangle equilàter',3,100],['Pentàgon',5,70],
        ['Hexàgon',6,60],['Octàgon',8,40],['Gairebé un cercle',36,10]]) {
        add(name, 'Amb REPETEIX, dibuixa ' + n + ' costats de ' + d + ' passos. Comença cap amunt i gira a la dreta.',
            n === 4 ? 'REPETEIX 4 [ … ] executa quatre cops el contingut. A dins, avança i gira 90°.' :
            'En una volta sencera gires 360°. Divideix 360 entre ' + n + ' i escriu el resultat com a angle de gir.',
            3, [line(polygon(n, d))], 'loop');
    }

    chapter('Coordenades');
    const plot = (name, points, hint) => add(name, 'Amb VESXY, uneix ' +
        points.map(p => '(' + p.join(', ') + ')').join(' → ') + '.', hint, points.length - 1, [line(points)], 'xy');
    plot('La rampa', [O,[100,50],[100,0],O], 'VESXY 100 50 va al punt de X = 100 i Y = 50. No escriguis la coma.');
    plot('La vall', [O,[-50,-50],[-100,0],[-150,-50]], 'A l’esquerra, X és negativa. Per baixar de l’origen utilitza una Y negativa.');
    plot('El diamant', [O,[75,50],[0,100],[-75,50],O], 'Els dos vèrtexs laterals són simètrics respecte de l’eix vertical.');
    plot('El rellotge de sorra', [O,[-75,75],[75,75],[-75,-75],[75,-75],O], 'Els dos trams diagonals es creuen al centre.');
    plot('La bandera', [O,[0,120],[100,90],[0,60]], 'Pots tornar a un punt del pal sense recórrer tot el pal.');
    plot('La caseta', [O,[0,75],[50,125],[100,75],[100,0],O,[100,75],[0,75],[100,0]],
        'Fes primer el contorn. Després traça les diagonals i la base de la teulada.');

    chapter('Traços separats');
    add('El pont tallat', 'Traça dos segments verticals de 50 passos separats per un buit de 50. Fes servir PU i PD.',
        'PU aixeca el llapis. Avança sense pintar i abaixa’l amb PD abans de continuar.', 5,
        [line([O,[0,50]]),line([[0,100],[0,150]])], 'pen');
    add('Vies paral·leles', 'Amb PU i PD, dibuixa dues vies de 100 passos des de (0, 0) i (50, 0) cap amunt.',
        'VESXY pot transportar la tortuga sense canviar-ne l’orientació.', 5,
        [line([O,[0,100]]),line([[50,0],[50,100]])], 'pen');
    add('Signe igual', 'Dibuixa dues línies de X = −75 a X = 75, a les altures 25 i −25. Aixeca i abaixa el llapis.',
        'Situa’t al primer extrem amb el llapis aixecat. Repeteix el trasllat per a la segona ratlla.', 8,
        [-25,25].map(y => line([[-75,y],[75,y]])), 'pen');
    add('Línia discontínua', 'Amb un bucle, fes cinc guions de 20 passos cap a la dreta amb buits de 10.',
        'Pots deixar el llapis preparat per al guió següent al final de cada volta.', 6,
        series(5,i => line([[30*i,0],[30*i+20,0]])), 'loop');
    add('Bessons', 'Fes dos quadrats de costat 50. Les bases comencen a (0, 0) i (100, 0). Utilitza bucles.',
        'El primer quadrat acaba al punt de partida. Desplaça’t sense traç fins al segon.', 9,
        [box(0,0,50,50),box(100,0,50,50)], 'loop');
    add('Marc doble', 'Centra a l’origen dos quadrats de costats 100 i 200. Utilitza bucles.',
        'Troba el vèrtex inferior esquerre de cada quadrat dividint el costat per dos.', 12,
        [box(-50,-50,100,100),box(-100,-100,200,200)], 'loop');

    chapter('Color i gruix');
    const pink = '#e879f9', yellow = '#facc15', green = '#a3e635', red = '#f87171', blue = '#22d3ee';
    add('Feix de llum', 'Pinta una línia vertical de 100 passos de color GROC i gruix 6.',
        'POSACOLOR "GROC" i GRUIX 6 modifiquen els traços que fas després.', 3, [line([O,[0,100]],yellow,6)]);
    add('Angle bicolor', 'Puja 100 en MAGENTA i continua 100 a la dreta en LIME. Gruix 4 a tot el traç.',
        'El gruix es manté encara que canviïs el color.', 5,
        [line([O,[0,100]],pink,4),line([[0,100],[100,100]],green,4)]);
    add('Semàfor', 'Fes tres trams verticals consecutius de 50 passos. De baix a dalt, LIME, GROC i VERMELL. Gruix 8.',
        'Canvia de color cada cop que avancis una quadrícula.', 7,
        [green,yellow,red].map((c,i) => line([[0,i*50],[0,i*50+50]],c,8)));
    add('Més i més', 'Ves a la dreta en CYAN. Fes tres trams de 50 amb gruixos 2, 5 i 9 en aquest ordre.',
        'El gruix inicial ja és 2. Gira una vegada abans del primer tram.', 6,
        [2,5,9].map((w,i) => line([[50*i,0],[50*i+50,0]],blue,w)));
    add('Quadrat altern', 'Amb un bucle, fes un quadrat de costat 100. Verticals en MAGENTA, horitzontals en GROC.',
        'Repeteix dues vegades un parell de costats, canviant de color a cada costat.', 7,
        series(4,i => line(polygon(4,100).slice(i,i+2),i%2 ? yellow : pink)), 'loop');
    add('La creu', 'Centra una creu a l’origen. Vertical de 200 en VERMELL i horitzontal de 150 en CYAN. Gruix 5.',
        'Aixeca el llapis per anar a l’inici de cada segment. Canvia de color només un cop si comences pel CYAN.',
        10, [line([[0,-100],[0,100]],red,5),line([[-75,0],[75,0]],blue,5)]);

    chapter('Patrons i simetria');
    function pattern(title, goal, hint, budget, n, unit, dx, dy) {
        add(title, goal + ' Fes servir REPETEIX.', hint, budget,
            series(n,i => line(shift(unit,i*dx,i*dy))), 'loop');
    }
    pattern('Escalinata', 'Puja cinc graons de 25 × 25 cap a la dreta.', 'Acaba cada graó mirant amunt.', 5,5,[O,[0,25],[25,25]],25,25);
    pattern('Merlets', 'Construeix tres merlets quadrats de 25 passos amb separacions de 25.', 'Cada mòdul té quatre trams. Alterna els girs per recuperar l’orientació.', 9,3,[O,[0,25],[25,25],[25,0],[50,0]],50,0);
    pattern('Dents de serra', 'Dibuixa tres pics de dos costats de 35 passos cadascun. Comença a 45°.', 'Entre el vessant que puja i el que baixa hi ha un gir de 90°.', 6,3,walk([[35,45],[35,135]]),35*Math.SQRT2,0);
    add('Quatre braços', 'Traça quatre radis de 100 passos en creu amb un bucle.', 'CENTRE permet tornar al punt de partida sense girar ni esborrar.', 4,radial(4,[O,[0,100]]),'loop');
    add('Rosa dels vents', 'Dibuixa vuit radis de 100 passos amb un únic bucle.', 'Divideix la volta completa en vuit parts iguals.', 4,radial(8,[O,[0,100]]),'loop');
    add('Hèlix', 'Repeteix sis vegades un braç de 75 passos amb un extrem de 25 cap a la dreta.', 'Després de girar 90° i tornar al centre, corregeix l’angle per obtenir un gir net de 60°.', 6,radial(6,[O,[0,75],[25,75]]),'loop');

    chapter('Estrelles i angles');
    for (const [name,n,jump,d] of [['Cinc puntes',5,2,130],['Set puntes',7,2,110],['Set puntes fines',7,3,140]]) {
        add(name, 'Uneix ' + n + ' vèrtexs de ' + jump + ' en ' + jump + ' amb un bucle. Avança ' + d + ' per tram, primer cap amunt. Gira a la dreta.',
            'El gir és 360 × ' + jump + ' ÷ ' + n + '. Calcula’l i escriu el resultat amb tres decimals si cal. Utilitza el punt decimal.',
            3,[line(polygon(n,d,jump))],'loop');
    }
    function stripedStar(title,n,jump,d,colors,names) {
        const points = polygon(n,d,jump);
        add(title, 'Recorre ' + n + ' vèrtexs de ' + jump + ' en ' + jump + ' amb trams de ' + d +
            ' passos. Comença cap amunt i gira a la dreta. Repeteix la seqüència ' + names + ', un color per tram.',
            'Calcula el gir amb 360 × ' + jump + ' ÷ ' + n + '. Agrupa ' + colors.length +
            ' trams dins del bucle. Quantes vegades cal repetir el grup?',
            1 + colors.length*3, series(n,i=>line(points.slice(i,i+2),colors[i%colors.length])), 'loop');
    }
    stripedStar('Vuit puntes bicolors',8,3,125,[yellow,pink],'GROC, MAGENTA');
    stripedStar('Nou puntes tricolors',9,4,140,[green,blue,pink],'LIME, CYAN, MAGENTA');
    add('Doble estrella', 'Dibuixa dues estrelles d’onze puntes amb bucles. Salta de cinc en cinc. Fes trams de 130 en CYAN i de 65 en GROC. Comença totes dues a l’origen mirant amunt i gira a la dreta.',
        'Arrodoneix el gir de 360 × 5 ÷ 11 a tres decimals. Entre les dues figures fes CENTRE i ORIENTA 0.', 9,
        [line(polygon(11,130,5),blue),line(polygon(11,65,5),yellow)],'loop');

    chapter('Bucles dins de bucles');
    for (const [name,count,n,d] of [['Quatre rajoles',4,4,60],['Flor de triangles',6,3,80],['Molinet',5,4,65],
        ['Cristall',6,6,45],['Rosassa',8,4,70]]) {
        add(name, 'Combina dos bucles niats per dibuixar ' + count + ' ' + ({3:'triangles',4:'quadrats',5:'pentàgons',6:'hexàgons'})[n] +
            ' de costat ' + d + ' al voltant de l’origen. Comença cap amunt i gira a la dreta.',
            'El bucle interior tanca cada polígon amb girs de 360 ÷ ' + n + ' graus. A l’exterior gira 360 ÷ ' + count + ' graus entre figures.',
            5,radial(count,polygon(n,d)),'nested');
    }
    add('Dàlia', 'Fes dotze pentàgons de costat 50 al voltant de l’origen amb bucles niats. Alterna MAGENTA i GROC a cada pentàgon. Comença cap amunt i gira a la dreta.',
        'Repeteix sis parelles de pentàgons. Després de cada pentàgon gira una dotzena part de volta. En cada costat, el gir exterior és 360 ÷ 5.', 11,
        radial(12,polygon(5,50)).map((p,i)=>line(p.points,i%2 ? yellow : pink)),'nested');

    chapter('Text i decisions');
    add('El nord', 'Dibuixa un segment de 100 passos cap amunt i escriu «N» a l’extrem.', 'ESCRIU "N" posa el text al punt actual sense moure la tortuga.', 2,[line([O,[0,100]]),label(0,100,'N')]);
    add('Els pols', 'Traça l’eix vertical de −100 a 100 i escriu «N» a dalt i «S» a baix.', 'Utilitza CENTRE per començar el segon radi.', 5,[line([[0,-100],[0,100]]),label(0,100,'N'),label(0,-100,'S')]);
    add('A la dreta', 'Ves a (100, 0) dibuixant. Escriu «E» dins de SI DRETA.', 'SI DRETA [ … ] comprova si X és positiva quan arriba a la condició.', 3,[line([O,[100,0]]),label(100,0,'E')],'DRETA');
    add('Sota zero', 'Ves a (−50, −75) sense dibuixar. Escriu «Fred» dins de SI AVALL.', 'Comprova el signe de la coordenada Y després del desplaçament.', 4,[label(-50,-75,'Fred')],'AVALL');
    add('Est i oest', 'Dibuixa l’eix de X = −100 a 100. Escriu «E» amb SI DRETA i «O» amb SI ESQUERRA.', 'Prova les dues condicions després de cada moviment dins d’un bucle de dos radis.', 8,
        [line([[-100,0],[100,0]]),label(100,0,'E'),label(-100,0,'O')], 'DRETA ESQUERRA');
    add('Brúixola', 'En un bucle, dibuixa quatre radis de 100. Situa N, E, S i O amb les quatre condicions SI corresponents.',
        'A cada volta avança, comprova els quatre sentits, torna al centre i gira.', 12,
        [...radial(4,[O,[0,100]]),label(0,100,'N'),label(100,0,'E'),label(0,-100,'S'),label(-100,0,'O')], 'loop AMUNT DRETA AVALL ESQUERRA');

    chapter('Reptes finals');
    add('El sobre', 'Centra un rectangle de 200 × 100 i uneix els dos vèrtexs superiors amb l’origen.',
        'Comença per una diagonal de la solapa. Pots tancar el rectangle i acabar amb l’altra diagonal.', 7,
        [box(-100,-50,200,100),line([[-100,50],O,[100,50]])]);
    add('El veler', 'Casc de 200 × 50 amb base de 100. Pal de 125 i vela fins a (75, 25). Segueix el model.',
        'La coberta és a Y = 0. La base del casc va de (−50, −50) a (50, −50).', 9,
        [line([[-100,0],[-50,-50],[50,-50],[100,0],[-100,0]]),line([O,[0,125],[75,25],[0,25]])]);
    add('La finestra', 'Dibuixa amb bucles quatre vidres quadrats de costat 75 en CYAN i un marc quadrat centrat de costat 200 en GROC.',
        'Recupera el patró de les quatre rajoles. Desplaça’t amb el llapis aixecat per pintar el marc.', 12,
        [...radial(4,polygon(4,75)).map(p=>line(p.points,blue)),line(box(-100,-100,200,200).points,yellow)],'nested');
    add('La tenda', 'Fes una tenda en LIME amb base de (−100, 0) a (100, 0) i cim a (0, 125). Afegeix una porta triangular de 50 × 50 en GROC.',
        'La porta està centrada. Aprofita la base de la tenda com a llindar.', 11,
        [line([[-100,0],[0,125],[100,0],[-100,0]],green),line([[-25,0],[0,50],[25,0]],yellow)]);
    add('Constel·lació', 'Amb bucles niats, dibuixa tres estrelles grogues de cinc puntes i tram 60. Comença a (−125, −25), separa els inicis 100 passos i traça el primer costat cap amunt.',
        'Tanca cada estrella amb cinc girs de 144°. Mou-te cap a la dreta amb el llapis aixecat i recupera l’orientació.', 14,
        series(3,i=>line(shift(polygon(5,60,2),-125+i*100,-25),yellow)),'nested');
    add('El segell LOGO', 'Combina vuit quadrats MAGENTA de costat 75 amb bucles niats. Envolta’ls de dotze radis GROC entre 115 i 140 passos. Escriu «LOGO» a (−20, −160).',
        'Comença per la rosassa. A cada radi, avança 115 amb el llapis aixecat i 25 amb el llapis abaixat. Torna al centre i gira.', 18,
        [...radial(8,polygon(4,75)).map(p=>line(p.points,pink)),...radial(12,[[0,115],[0,140]]).map(p=>line(p.points,yellow)), label(-20,-160,'LOGO')],'nested');

    const original = items.slice();
    expandPractices({chapters,items,chapter,line,label,series,rotate,shift,walk,polygon,radial,box,O});
    const order = chapters.flatMap(group => group.items);
    return {chapters, items, original, order};
})();
