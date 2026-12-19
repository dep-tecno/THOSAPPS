// Ampliació del quadern. Els identificadors p1…p60 es mantenen als fitxers antics.
// La numeració és permanent. L'ordre de treball segueix les targetes de cada família.
function expandPractices({chapters,items,chapter,line,label,series,rotate,shift,walk,polygon,radial,box,O}) {
    const colors = {CYAN:'#22d3ee',GROC:'#facc15',MAGENTA:'#e879f9',LIME:'#a3e635',VERMELL:'#f87171',BLANC:'#ffffff'};
    const {CYAN,GROC,MAGENTA,LIME,VERMELL,BLANC} = colors;
    let family = 1;
    function start(name,cover) {
        chapter(name);
        family = chapters.length;
        chapters.at(-1).cover = cover-1;
    }
    function task(title,goal,hint,paths,rule,...steps) {
        const number = items.length+1;
        const code = steps.map(s=>s.split(';')[0]).join(' ').replace(/"[^"]*"/g,'');
        const budget = code.match(/\b(?:AV|RE|GD|GE|VESXY|PU|PD|CENTRE|ORIENTA|REPETEIX|POSACOLOR|GRUIX|SI|ESCRIU)\b/g).length;
        const item = {id:'p'+number,number,block:family,title,goal,hint,paths,rule,budget,steps};
        chapters[family-1].items.push(item);
        items.push(item);
        return item;
    }

    // Les figures per coordenades tenen traços independents. Cada traç defineix
    // un model, una explicació i els buits corresponents de la plantilla.
    const stroke = (color,part,...coords) => ({
        color, part, points:series(coords.length/2,i=>coords.slice(i*2,i*2+2))
    });
    const c = (...args)=>stroke('CYAN',...args);
    const y = (...args)=>stroke('GROC',...args);
    const m = (...args)=>stroke('MAGENTA',...args);
    const g = (...args)=>stroke('LIME',...args);
    const r = (...args)=>stroke('VERMELL',...args);
    const w = (...args)=>stroke('BLANC',...args);
    function art(title,hint,...parts) {
        const steps = [], paths = [];
        let x=0, y=0, ink='CYAN';
        for (const {color,part,points} of parts) {
            const [a,b]=points[0];
            steps.push('; '+part);
            if (a!==x || b!==y) steps.push('{PU} VESXY '+a+' {'+b+'} PD ; Situa el llapis sense deixar rastre.');
            if (ink!==color) steps.push('POSACOLOR "{'+color+'}"');
            ink=color;
            points.slice(1).forEach(([u,v],i)=>{
                const explain = i===points.length-2 && u===a && v===b ? ' ; Tanca el contorn.' : '';
                steps.push('VESXY '+(i%2 ? u+' {'+v+'}' : '{'+u+'} '+v)+explain);
                x=u; y=v;
            });
            paths.push(line(points,colors[color]));
        }
        const palette = [...new Set(parts.map(p=>p.color))].join(', ');
        const goal = 'Reprodueix el model amb VESXY. '+(parts.length===1 ? 'Un traç' : parts.length+' traços')+' · '+palette+'.';
        task(title,goal,hint,paths,'xy',...steps).inspect = true;
    }

    // 61–64 · Primers moviments
    task('La lletra U','Baixa 75, ves 100 a la dreta i torna a pujar 75.',
        'Si comences reculant, encara mires amunt.',[line([O,[0,-75],[100,-75],[100,0]])],'',
        '{RE} 75 ; Baixa sense girar.','GD {90} AV 100 ; Recorre la base.','{GE} 90 AV {75} ; Recupera l’altura inicial.');
    task('El llampec','Avança 80 cap amunt, fes una diagonal de 70 a 135° i torna a pujar 80.',
        'Desfés el gir de la diagonal abans del darrer tram.',[line(walk([[80,0],[70,135],[80,0]]))],'turn',
        'AV {80} ; Primer tram vertical.','GD {135} AV 70 ; Travessa en diagonal.','{GE} 135 AV {80} ; Torna a mirar amunt.');
    task('La teulada','Des de l’origen puja 75. Fes dues diagonals de 70 a 45° i 135°, i baixa 75. Deixa la base oberta.',
        'Al cim de la teulada canvia de direcció un quart de volta.',[line(walk([[75,0],[70,45],[70,135],[75,180]]))],'turn',
        'AV {75} ; Paret esquerra.','GD {45} AV 70 ; Puja al cim.','GD {90} AV 70 ; Baixa en diagonal.','GD {45} AV 75 ; Paret dreta.');
    task('Laberint obert','Dibuixa una espiral rectangular. Comença amunt i gira sempre a la dreta. Fes trams de 25, 50, 75, 100, 125 i 150.',
        'Cada tram és mitja casella més llarg que l’anterior.',[line(walk(series(6,i=>[(i+1)*25,i*90])))],'turn',
        'AV 25 GD {90} AV 50 ; Comença pel centre.','GD 90 AV {75} GD 90 AV {100} ; Baixa i continua a l’esquerra.',
        'GD {90} AV 125 GD 90 AV {150} ; Acaba a la dreta.');

    // 65–68 · Bucles i polígons
    family=2;
    for (const [title,n,a,b,turn,direction] of [
        ['El rectangle llarg',2,60,140,90,0],['El rombe inclinat',2,90,90,60,30],
        ['L’hexàgon irregular',3,60,35,60,0],['La roda dentada',8,25,25,135,0]]) {
        const other=360/n-turn;
        const path=walk(series(n,i=>[[a,direction+i*360/n],[b,direction+turn+i*360/n]]).flat());
        task(title,'Repeteix '+n+' parelles de costats de '+a+' i '+b+' passos. Comença a '+direction+'°. El primer gir és de '+turn+'° a la dreta.',
            'Els dos girs de cada parella han de sumar '+360/n+'°. Un resultat negatiu indica un gir a l’esquerra.',
            [line(path)],'loop',...(direction?['GD {'+direction+'} ; Orienta el primer costat.']:[]),
            'REPETEIX {'+n+'} [ ; Una parella per volta.','  AV '+a+' GD {'+turn+'} ; Primer costat i primer gir.',
            '  AV {'+b+'} '+(other<0?'GE':'GD')+' {'+Math.abs(other)+'} ; Completa el gir net de '+360/n+'°. ',']');
    }

    // 69–72 · Coordenades
    family=3;
    art('La fletxa','El coll de la fletxa va de X = −25 a X = 25. El cap és simètric.',
        c('Ressegueix la punta i torna per l’altre costat del mànec.',-25,-100,-25,25,-75,25,0,125,75,25,25,25,25,-100,-25,-100));
    art('El llacet','Les dues ales comparteixen el punt (0, 0). Amb una única línia pots tancar-les totes dues.',
        c('Tanca primer l’ala esquerra i després la dreta.',0,0,-100,75,-100,-75,0,0,100,75,100,-75,0,0));
    art('La corona','Les puntes exteriors tenen la mateixa altura. La del centre arriba a Y = 100.',
        y('Alterna puntes i valls abans de tancar la base.',-100,-50,-125,75,-50,0,0,100,50,0,125,75,100,-50,-100,-50));
    art('El cometa','Dibuixa primer l’estel. La cua arrenca al vèrtex inferior.',
        c('Traça quatre costats al voltant de l’eix vertical.',0,-25,-75,50,0,125,75,50,0,-25),
        m('Canvia de color sense moure la tortuga.',0,-25,25,-50,0,-75,25,-100,-25,-125));

    // 73–76 · Traços separats
    family=4;
    for (const [title,n,d,gap,span] of [['Codi de barres',5,80,25,0],['Travesses',7,60,25,90]]) {
        const startX=span?-d/2:-(n-1)*gap/2, startY=span?(n-1)*gap/2:-d/2;
        const paths=series(n,i=>line(shift(walk([[d,span]]),startX+(span?0:i*gap),startY-(span?i*gap:0))));
        task(title,'Amb un bucle, traça '+n+' línies '+(span?'horitzontals':'verticals')+' de '+d+' passos separades '+gap+'. Comença a ('+startX+', '+startY+').',
            'Després de pintar una línia, torna a l’inici amb el llapis aixecat i avança de costat.',paths,'loop pen',
            'PU VESXY '+startX+' {'+startY+'} ; Situa el primer extrem.',...(span?['GD {90} ; Mira cap a la dreta.']:[]),
            'REPETEIX {'+n+'} [','  PD AV {'+d+'} ; Dibuixa una línia.',
            '  {PU} RE '+d+' ; Torna sense pintar.','  GD 90 AV {'+gap+'} GE 90 ; Desplaça’t a la paral·lela següent.',']');
    }
    task('Marc discontinu','Dibuixa un quadrat de costat 120. Cada costat té tres guions de 25 amb un buit de 15 darrere de cadascun. Utilitza bucles niats.',
        'Un guió i el seu buit sumen 40. Canvia de direcció cada tres guions.',
        series(4,i=>series(3,j=>line(shift([[0,40*j],[0,40*j+25]].map(p=>rotate(p,i*90)),...polygon(4,120)[i])))).flat(),'nested pen',
        'REPETEIX {4} [ ; Quatre costats.','  REPETEIX {3} [ PD AV 25 {PU} AV {15} ] ; Tres guions i tres buits.','  GD {90} ; Cantonada.',']');
    task('Quatre cantonades','Dibuixa quatre angles de braços de 40 als vèrtexs del quadrat centrat de costat 200. Utilitza REPETEIX.',
        'Des de l’origen avança 100 i mou-te 60 a la dreta sense pintar. Traça la cantonada i torna al centre.',
        radial(4,[[60,100],[100,100],[100,60]]),'loop pen',
        'REPETEIX {4} [','  PU AV {100} GD 90 AV 60 ; Arriba al primer braç.',
        '  {PD} AV 40 GD 90 AV {40} ; Traça l’angle.','  CENTRE GE {90} ; Compensa un dels dos girs.',']');

    // 77–80 · Color i gruix
    family=5;
    task('Escala de colors','Puja tres graons de 40 × 40. Pinta les pujades en LIME de gruix 5 i els replans en GROC de gruix 2. Usa un bucle.',
        'Canvia el gruix dins del bucle cada cop que canviïs de color.',
        series(3,i=>[line(shift([O,[0,40]],40*i,40*i),LIME,5),line(shift([[0,40],[40,40]],40*i,40*i),GROC,2)]).flat(),'loop',
        'REPETEIX {3} [','  GRUIX {5} POSACOLOR "{LIME}" AV 40 GD 90 ; Pujada ampla.',
        '  GRUIX {2} POSACOLOR "{GROC}" AV 40 GE 90 ; Replà fi.',']');
    for (const [title,n,a,b,ink1,ink2,width] of [
        ['Agulles de rellotge',6,100,65,'BLANC','VERMELL',3],['El gira-sol',9,115,75,'GROC','LIME',5],['Neó doble',12,75,120,'MAGENTA','CYAN',4]]) {
        const angle=180/n;
        task(title,'Amb un bucle, alterna '+n+' parelles de radis de gruix '+width+'. Primer '+ink1+' de '+a+', després '+ink2+' de '+b+'. Comença amunt.',
            'Reparteix els '+(2*n)+' radis en 360°. Torna a l’origen després de traçar cada radi.',
            series(2*n,i=>line([O,rotate([0,i%2?b:a],i*angle)],i%2?colors[ink2]:colors[ink1],width)),'loop',
            'GRUIX {'+width+'} ; Fixa el gruix comú.','REPETEIX {'+n+'} [ ; Una parella per volta.',
            '  POSACOLOR "{'+ink1+'}" AV '+a+' CENTRE GD {'+angle+'} ; Primer radi.',
            '  POSACOLOR "{'+ink2+'}" AV {'+b+'} CENTRE GD '+angle+' ; Segon radi.',']');
    }
    // 81–84 · Patrons i simetria
    family=6;
    for(const [title,count,d,offset] of [['Trèvol angular',3,90,30],['Ventall de cinc',5,75,45],['Floc de neu',6,100,60],['Branques de gel',8,115,40]]) {
        const tip=[0,d], arm=30, step=360/count;
        const ends=[-offset,offset].map(angle=>shift([rotate([0,-arm],angle)],...tip)[0]);
        task(title,'Fes '+count+' radis de '+d+' amb un bucle. A cada punta, traça dues branques de 30 cap al centre, a '+offset+'° a banda i banda del radi.',
            'Des del final del radi, gira i recula per dibuixar cada branqueta. Desfés els girs abans de canviar de radi.',
            [ ...radial(count,[O,tip]), ...radial(count,[ends[0],tip,ends[1]]) ],'loop',
            'REPETEIX {'+count+'} [','  AV '+d+' ; Radi principal.','  GE {'+offset+'} RE 30 AV 30 ; Branca a un costat.',
            '  GD {'+offset*2+'} RE 30 AV 30 ; Branca simètrica.','  GE '+offset+' CENTRE GD {'+step+'} ; Recupera l’eix i gira.',']');
    }

    // 85–88 · Estrelles i angles
    family=7;
    for(const [title,n,skip,d,heading,ink] of [['Punta al nord',5,2,120,18,'GROC'],['L’estrella bessona',7,3,120,90,'LIME'],
        ['Estrella de deu',10,3,115,0,'MAGENTA'],['La brúixola estel·lar',12,5,125,15,'BLANC']]) {
        const angle=+(360*skip/n).toFixed(3);
        const second=n===7 || n===12;
        const path=polygon(n,d,skip);
        task(title,'Traça amb REPETEIX una estrella de '+n+' puntes en '+ink+'. Salta de '+skip+' en '+skip+' i gira a la dreta. Tram de '+d+', orientació inicial '+heading+'°.'+
            (second?' Repeteix-la des de l’origen amb l’orientació oposada.':''),
            'Calcula 360 × '+skip+' ÷ '+n+' i arrodoneix a tres decimals. ORIENTA fixa la direcció inicial.',
            (second?[heading,heading+180]:[heading]).map(a=>line(path.map(p=>rotate(p,a)),colors[ink])),'loop',
            'POSACOLOR "{'+ink+'}" ORIENTA {'+heading+'} ; Fixa el color i la direcció.',
            'REPETEIX {'+n+'} [ AV '+d+' GD {'+angle+'} ] ; Uneix cada vèrtex amb el que toca.',
            ...(second?['CENTRE ORIENTA {'+(heading+180)+'} ; Inverteix el sentit de sortida.',
                'REPETEIX '+n+' [ AV {'+d+'} GD '+angle+' ] ; Segona figura.']:[]));
    }

    // 89–92 · Bucles dins de bucles
    family=8;
    for (const [title,n,sides,size,skip,ink] of [['Tríada',3,5,65,1,'LIME'],['Pètals octogonals',5,8,35,1,'MAGENTA'],
        ['Festival d’estrelles',6,5,105,2,'GROC'],['Calidoscopi',9,8,100,3,'CYAN']]) {
        task(title,'Amb bucles niats, reparteix '+n+' figures de '+sides+' vèrtexs i costat '+size+' al voltant de l’origen. Color '+ink+'. Salta de '+skip+' en '+skip+'. Gira a la dreta.',
            'Calcula el gir interior amb 360 × '+skip+' ÷ '+sides+' i el gir entre figures amb 360 ÷ '+n+'.',
            radial(n,polygon(sides,size,skip)).map(p=>line(p.points,colors[ink])),'nested',
            'POSACOLOR "{'+ink+'}"','REPETEIX {'+n+'} [ ; Distribueix les figures.',
            '  REPETEIX {'+sides+'} [ AV '+size+' GD {'+360*skip/sides+'} ] ; Tanca una figura.',
            '  GD {'+360/n+'} ; Canvia la direcció de sortida.',']');
    }

    // 93–96 · Text i decisions
    family=9;
    for(const [title,a,b,horizontal,vertical] of [['Nord-est',100,75,'DRETA','AMUNT'],['Sud-oest',-100,-75,'ESQUERRA','AVALL']]) {
        const h=a>0?'E':'O',v=b>0?'N':'S';
        task(title,'Ves sense pintar a ('+a+', 0) i escriu «'+h+'» amb SI '+horizontal+'. Des d’allà traça la vertical fins a ('+a+', '+b+') i escriu «'+v+'» amb SI '+vertical+'.',
            'Comprova la X abans de moure’t en vertical. Després comprova la Y.',
            [label(a,0,h),line([[a,0],[a,b]]),label(a,b,v)],horizontal+' '+vertical,
            'PU VESXY {'+a+'} 0 ; Situa’t sobre l’eix X.','SI {'+horizontal+'} [ ESCRIU "'+h+'" ] ; Mira el signe de X.',
            '{PD} VESXY '+a+' {'+b+'} ; Conserva la X.','SI {'+vertical+'} [ ESCRIU "'+v+'" ] ; Mira el signe de Y.');
    }
    task('La rosa sense radis','Escriu N, E, S i O a 100 passos de l’origen, sense pintar cap línia. Fes servir els quatre SI.',
        'Mantén el llapis aixecat fins al final i repeteix les comprovacions a cada extrem.',
        [label(0,100,'N'),label(100,0,'E'),label(0,-100,'S'),label(-100,0,'O')],'DRETA AMUNT ESQUERRA AVALL',
        '{PU} ; Evita les línies.','REPETEIX {4} [','  AV 100 ; Visita una direcció.',
        '  SI {AMUNT} [ ESCRIU "N" ] SI {DRETA} [ ESCRIU "E" ] ; Coordenades positives.',
        '  SI {AVALL} [ ESCRIU "S" ] SI {ESQUERRA} [ ESCRIU "O" ] ; Coordenades negatives.',
        '  CENTRE GD {90} ; Passa al punt següent.',']');
    task('Mapa de carreteres','Dibuixa quatre radis de 125 en un bucle. Els primers 75 passos són CYAN i els altres GROC. Marca N, E, S i O amb SI.',
        'Canvia el color dues vegades dins del bucle. Comprova els sentits al final del tram groc.',
        [...radial(4,[O,[0,75]]).map(p=>line(p.points,CYAN)),...radial(4,[[0,75],[0,125]]).map(p=>line(p.points,GROC)),
        label(0,125,'N'),label(125,0,'E'),label(0,-125,'S'),label(-125,0,'O')],'loop DRETA AMUNT ESQUERRA AVALL',
        'REPETEIX {4} [','  POSACOLOR "{CYAN}" AV 75 ; Tram interior.','  POSACOLOR "{GROC}" AV {50} ; Arriba a 125.',
        '  SI {AMUNT} [ ESCRIU "N" ] SI {AVALL} [ ESCRIU "S" ] ; Eix vertical.',
        '  SI {DRETA} [ ESCRIU "E" ] SI {ESQUERRA} [ ESCRIU "O" ] ; Eix horitzontal.',
        '  CENTRE GD {90} ; Torna i canvia de direcció.',']');

    // 97–100 · Reptes finals
    family=10;
    art('La copa','Comença per la vora superior. Afegeix les nanses com a imatges especulars.',
        y('Dibuixa el vas amb dues diagonals.',-75,100,75,100,50,25,0,0,-50,25,-75,100),
        y('Afegeix el peu.',0,0,0,-75,-50,-100,50,-100,0,-75),
        c('Nansa esquerra.',-75,100,-125,100,-100,50,-50,25),
        c('Nansa dreta.',75,100,125,100,100,50,50,25));
    art('El molí de vent','Tanca cada aspa a (0, 25). Cada nova aspa equival a un gir de 90°.',
        w('Construeix el suport.',-50,-125,0,25,50,-125,-50,-125),
        m('Aspa nord.',0,25,0,125,50,100,0,25),y('Aspa est.',0,25,100,25,75,-25,0,25),
        m('Aspa sud.',0,25,0,-75,-50,-50,0,25),y('Aspa oest.',0,25,-100,25,-75,75,0,25));
    art('La guitarra','Separa la caixa, el mànec i la boca. Utilitza la simetria respecte de X = 0.',
        y('Ressegueix la caixa de ressonància.',-25,25,-75,0,-50,-50,-100,-75,-75,-125,75,-125,100,-75,50,-50,75,0,25,25,-25,25),
        w('Tanca el mànec a dalt.',-25,25,-25,125,25,125,25,25),
        m('Marca la boca amb un rombe.',0,0,25,-25,0,-50,-25,-25,0,0),
        c('Traça la corda central.',0,125,0,-100),w('Completa el pont.',-25,-100,25,-100));
    art('L’escut de la classe','Ordena el treball per capes. Comença pel perfil i deixa els dos símbols interiors per al final.',
        c('Contorn de l’escut.',-125,125,125,125,100,-50,0,-125,-100,-50,-125,125),
        w('Divideix el camp horitzontalment.',-115,55,115,55),
        y('Crea la corona.',-75,75,-75,100,-25,75,0,115,25,75,75,100,75,75,-75,75),
        m('Marca el rombe central.',0,25,75,-25,0,-75,-75,-25,0,25),
        g('Dibuixa la inicial T.',-25,0,25,0),g('Completa el pal de la inicial.',0,0,0,-50));

    // 101–110 · Formes de píxel. Els punts són unitats de graella de 20 passos.
    start('Art píxel',7);
    function pixel(title,hint,ink,...units) {
        const points=series(units.length/2,i=>[units[2*i]*20,units[2*i+1]*20]);
        const [x,y]=points[0];
        const steps=['PU VESXY {'+x+'} '+y+' PD ; Situa la primera cantonada.','POSACOLOR "{'+ink+'}" ; Tria el color del contorn.'];
        let heading=0;
        points.slice(1).forEach(([a,b],i)=>{
            const dx=a-points[i][0],dy=b-points[i][1];
            if (dx && dy) throw Error(title+' té un costat diagonal.');
            const dir=dx>0?90:dx<0?270:dy>0?0:180;
            const change=(dir-heading+360)%360;
            const turn=change===0?'':change===270?'GE 90 ':'GD '+change+' ';
            const length=Math.abs(dx||dy);
            steps.push(turn+'AV {'+length+'} ; '+['Puja','Ves a la dreta','Baixa','Ves a l’esquerra'][dir/90]+' '+length/20+(length===20?' píxel.':' píxels.'));
            heading=dir;
        });
        task(title,'Dibuixa el contorn en '+ink+' amb trams horitzontals i verticals de múltiples de 20. Comença a ('+x+', '+y+').',hint,
            [line(points,colors[ink])],'',...steps).inspect=true;
    }
    pixel('La peça en T','Comença per la barra superior de sis píxels.', 'CYAN',-3,3,3,3,3,1,1,1,1,-3,-1,-3,-1,1,-3,1,-3,3);
    pixel('La creu de salut','Tots els costats del contorn fan dos píxels. Canvia el sentit del gir als entrants.', 'VERMELL',-1,3,1,3,1,1,3,1,3,-1,1,-1,1,-3,-1,-3,-1,-1,-3,-1,-3,1,-1,1,-1,3);
    pixel('La bota','El taló ocupa la vora esquerra. A la dreta sobresurten tres píxels de puntera.', 'GROC',-3,4,0,4,0,0,2,0,2,-1,3,-1,3,-3,-3,-3,-3,4);
    pixel('La clau','El cap de la clau és a l’esquerra. Recorre les dents de dreta a esquerra.', 'LIME',-5,2,-1,2,-1,1,6,1,6,-2,5,-2,5,-1,4,-1,4,-2,3,-2,3,0,-1,0,-1,-2,-5,-2,-5,2);
    pixel('El cursor','El punter surt de dalt a l’esquerra. Baixa un píxel entre graons.', 'BLANC',-3,5,-2,5,-2,4,-1,4,-1,3,0,3,0,2,1,2,1,1,2,1,2,0,3,0,3,-1,0,-1,0,-3,1,-3,1,-5,-1,-5,-1,-3,-2,-3,-2,-2,-3,-2,-3,5);
    pixel('La bateria','Comença pel born. Fixa’t en els dos canvis de nivell de la part superior.', 'LIME',-1,5,1,5,1,4,3,4,3,-5,-3,-5,-3,4,-1,4,-1,5);
    pixel('Cor de píxels','Parteix del buit entre els dos lòbuls. La punta queda sobre l’eix vertical.', 'VERMELL',0,2,1,2,1,3,3,3,3,2,4,2,4,0,3,0,3,-1,2,-1,2,-2,1,-2,1,-3,-1,-3,-1,-2,-2,-2,-2,-1,-3,-1,-3,0,-4,0,-4,2,-3,2,-3,3,-1,3,-1,2,0,2);
    pixel('El bolet','La part superior creix per graons. Deixa un peu de quatre píxels d’amplada.', 'MAGENTA',-2,4,2,4,2,3,3,3,3,2,4,2,4,1,5,1,5,-1,2,-1,2,-4,-2,-4,-2,-1,-5,-1,-5,1,-4,1,-4,2,-3,2,-3,3,-2,3,-2,4);
    pixel('El trofeu digital','Separa mentalment copa, tija i base. Els entrants són simètrics.', 'GROC',-4,5,4,5,4,2,3,2,3,0,2,0,2,-1,1,-1,1,-3,3,-3,3,-5,-3,-5,-3,-3,-1,-3,-1,-1,-2,-1,-2,0,-3,0,-3,2,-4,2,-4,5);
    pixel('La nau de vuit bits','Comença a la cabina i crea les ales amb graons. Reserva tres sortints per als motors.', 'CYAN',-1,5,1,5,1,3,2,3,2,1,3,1,3,0,4,0,4,-1,5,-1,5,-4,4,-4,4,-3,2,-3,2,-2,1,-2,1,-4,-1,-4,-1,-2,-2,-2,-2,-3,-4,-3,-4,-4,-5,-4,-5,-1,-4,-1,-4,0,-3,0,-3,1,-2,1,-2,3,-1,3,-1,5);

    // 111–120 · Animals
    start('Animals',8);
    art('El peix','Tanca el cos amb un rombe i enllaça la cua al vèrtex esquerre.',
        c('Dibuixa el cos.',-75,0,0,75,125,0,0,-75,-75,0),y('Tanca la cua.',-75,0,-125,50,-125,-50,-75,0),w('Marca l’ull.',50,15,65,15));
    art('L’ocell','Fes coincidir les dues ales al punt més baix del vol.',
        w('Marca les ales amb una línia trencada.',-150,25,-75,75,0,-25,75,75,150,25),y('Afegeix el bec.',0,-25,25,-50,0,-50,0,-25));
    art('La guineu','Els extrems del musell i les orelles formen triangles. Col·loca els ulls a la mateixa altura.',
        r('Perfila el cap i les orelles.',0,-100,-100,0,-125,125,-50,75,50,75,125,125,100,0,0,-100),
        w('Separa el musell.',-75,-25,0,0,75,-25),y('Ull esquerre.',-60,40,-35,30),y('Ull dret.',35,30,60,40));
    art('El ratpenat','Alterna pics i valls a la vora inferior de les ales.',
        m('Ressegueix les dues ales i les orelles.',0,-75,-40,-25,-80,-50,-100,0,-150,0,-125,75,-50,40,-25,75,0,50,25,75,50,40,125,75,150,0,100,0,80,-50,40,-25,0,-75),
        y('Ull esquerre.',-25,20,-10,10),y('Ull dret.',10,10,25,20));
    art('El cargol','L’espiral s’obre de dins cap enfora. Després afegeix el peu.',
        y('Construeix la closca quadrada.',-25,25,-25,50,0,50,0,0,-50,0,-50,75,25,75,25,-25,-75,-25,-75,100,50,100,50,-50),
        g('Traça la base i el cap.',-125,-50,50,-50,75,0,125,0,125,-75,-125,-75,-125,-50),
        w('Primera antena.',85,0,75,40),w('Segona antena.',110,0,125,40));
    art('El pingüí','Organitza els traços per colors. El bec és un triangle invertit.',
        w('Contorn del cos.',-50,-100,-75,0,-50,100,0,125,50,100,75,0,50,-100,-50,-100),
        c('Aleta esquerra.',-70,20,-125,-50,-65,-40),c('Aleta dreta.',70,20,125,-50,65,-40),
        y('Bec.',-20,50,20,50,0,25,-20,50),y('Peu esquerre.',-50,-100,-75,-125,-10,-125,-10,-100),
        y('Peu dret.',10,-100,10,-125,75,-125,50,-100));
    art('Gat de nit','Calcula els bigotis de la dreta canviant el signe de X dels de l’esquerra.',
        m('Silhueta amb dues orelles.',-100,100,-45,60,45,60,100,100,100,-50,50,-100,-50,-100,-100,-50,-100,100),
        g('Ull esquerre.',-75,20,-30,10),g('Ull dret.',30,10,75,20),y('Nas.',-15,-20,15,-20,0,-35,-15,-20),
        w('Bigotis superiors.',-150,-10,-40,-30),w('A l’altre costat.',40,-30,150,-10),
        w('Bigoti inferior esquerre.',-150,-70,-40,-45),w('Bigoti inferior dret.',40,-45,150,-70));
    art('La papallona','Les ales grans i petites surten del centre. Dibuixa les antenes al final.',
        m('Ala superior esquerra.',0,0,-70,110,-140,90,-110,20,0,0),m('Ala superior dreta.',0,0,70,110,140,90,110,20,0,0),
        c('Ala inferior esquerra.',0,0,-100,-25,-75,-100,-25,-75,0,0),c('Ala inferior dreta.',0,0,100,-25,75,-100,25,-75,0,0),
        y('Cos.',0,-75,0,80),y('Antenes.',-30,120,0,80,30,120));
    art('La tortuga LOGO','Comença amb una closca octogonal. Cada pota toca dos punts de la closca.',
        g('Tanca la closca.',-100,50,-50,100,50,100,100,50,100,-50,50,-100,-50,-100,-100,-50,-100,50),
        y('Dibuixa el cap.',-25,100,-25,140,25,140,25,100),c('Pota de davant.',-100,50,-140,90,-100,110,-50,100),
        c('Pota dreta.',100,50,140,90,100,110,50,100),c('Pota posterior.',-100,-50,-125,-100,-75,-125,-50,-100),
        c('Pota posterior dreta.',100,-50,125,-100,75,-125,50,-100),y('Dibuixa el patró de la closca.',0,80,80,0,0,-80,-80,0,0,80));
    art('El mussol','Els ulls són dos rombes que comparteixen un vèrtex. Afegeix les plomes per parelles.',
        w('Dibuixa el perfil.',-100,125,0,90,100,125,90,-50,50,-110,-50,-110,-90,-50,-100,125),
        y('Ulls.',0,35,-40,75,-80,35,-40,-5,0,35,40,75,80,35,40,-5,0,35),
        r('Bec.',-15,0,15,0,0,-25,-15,0),c('Plomes.',-60,-35,-30,-60,0,-35,30,-60,60,-35),
        c('Segona fila.',-50,-65,-25,-90,0,-65,25,-90,50,-65),g('Branca.',-140,-120,140,-120));

    // 121–130 · Vehicles
    start('Vehicles',8);
    const wheel=(x,y,d)=>w('Roda centrada a ('+x+', '+y+').',x-d,y,x,y+d,x+d,y,x,y-d,x-d,y);
    art('Patinet','El manillar forma un angle amb la plataforma. Les rodes tenen quatre vèrtexs.',
        c('Plataforma i barra.',-100,-50,75,-50,100,100,50,100),wheel(-75,-75,25),wheel(75,-75,25));
    art('La piragua','Divideix el rem en un eix llarg i dues pales.',
        y('Tanca el casc simètric.',-150,0,-75,40,75,40,150,0,75,-40,-75,-40,-150,0),
        c('Eix del rem.',-75,-75,75,75),g('Pala superior.',75,75,75,100,125,125,100,75,75,75),
        g('Pala inferior.',-75,-75,-75,-100,-125,-125,-100,-75,-75,-75));
    art('El cotxe','Situa les rodes a la mateixa altura. La línia de les finestres passa per Y = 25.',
        r('Perfila el cotxe.',-125,-25,-125,25,-75,25,-25,75,50,75,100,25,140,25,140,-25,-125,-25),
        c('Base dels vidres.',-75,25,100,25),c('Muntant.',25,25,25,75),wheel(-75,-50,25),wheel(75,-50,25));
    art('L’avió de paper','Parteix de la punta de la dreta i distingeix els dos plecs.',
        w('Perfil exterior.',150,75,-125,100,-50,0,-75,-100,150,75),
        c('Primer plec.',-50,0,150,75),y('Segon plec.',-50,0,-25,-50,150,75));
    art('El camió','Dibuixa la caixa abans de la cabina. Deixa els dos eixos posteriors sota la càrrega.',
        g('Caixa de càrrega.',-150,-25,-150,75,25,75,25,-25,-150,-25),y('Cabina.',25,50,90,50,125,0,125,-25,25,-25),
        c('Parabrisa.',50,50,50,0,125,0),wheel(-110,-50,25),wheel(-50,-50,25),wheel(85,-50,25));
    art('La bicicleta','Els centres de les rodes són vèrtexs del quadre. Fes els dos triangles sense aixecar el llapis.',
        wheel(-90,-45,45),wheel(90,-45,45),g('Quadre.',-90,-45,-35,40,0,-45,-90,-45),
        g('Triangle davanter.',0,-45,60,40,-35,40),
        g('Uneix la roda davantera.',90,-45,60,40,50,80,85,80),y('Seient.',-60,40,-20,40));
    art('El globus','La cistella penja de dos cables. Fes simètriques les dues franges.',
        m('Perfil del globus.',-40,-50,-100,25,-75,100,0,140,75,100,100,25,40,-50,-40,-50),
        y('Franja esquerra.',0,140,-40,75,-40,25,-15,-50),y('Franja dreta.',0,140,40,75,40,25,15,-50),
        w('Tirants.',-40,-50,-25,-90),w('Tirant dret.',40,-50,25,-90),r('Cistella.',-35,-90,35,-90,25,-130,-25,-130,-35,-90));
    art('L’helicòpter','Traça primer la cabina, continua per la cua i acaba amb els dos rotors.',
        c('Cabina.',-50,-25,-75,25,-25,75,75,75,125,25,125,-25,-50,-25),c('Cua.',-75,25,-150,50,-150,0,-50,-25),
        y('Rotor de cua.',-165,25,-135,25),y('Creu del rotor.',-150,10,-150,40),
        w('Eix principal.',25,75,25,110),w('Pales.',-100,110,150,110),g('Patí.',-75,-65,125,-65,150,-40),
        g('Suports.',-25,-65,0,-25),g('Segon suport.',100,-65,75,-25));
    art('El submarí','Els tres ulls de bou són quadrats iguals separats per 25 passos.',
        y('Cos del submarí.',-125,50,100,50,150,0,100,-50,-125,-50,-125,50),r('Cua.',-125,0,-160,45,-160,-45,-125,0),
        w('Periscopi.',0,50,0,100,50,100),...[-75,-25,25].map(x=>c('Tanca un ull de bou.',x,15,x+25,15,x+25,-10,x,-10,x,15)));
    art('La locomotora','Munta la cabina i la caldera. Situa les bieles sobre els centres de les rodes.',
        r('Cabina.',-125,-25,-125,100,-25,100,-25,-25,-125,-25),y('Sostre.',-140,100,-10,100),
        c('Finestra.',-100,25,-100,75,-50,75,-50,25,-100,25),g('Caldera.',-25,45,100,45,125,20,125,-25,-25,-25),
        r('Xemeneia.',50,45,50,90,35,110,90,110,75,90,75,45),
        wheel(-85,-60,35),wheel(0,-60,35),wheel(85,-60,35),y('Biela.',-85,-60,85,-60));

    // 131–140 · Arquitectura
    start('Arquitectura',8);
    function windowAt(a,b,d) { return y('Finestra de costat '+d+'.',a,b,a,b+d,a+d,b+d,a+d,b,a,b); }
    art('La piràmide','La cara esquerra té un costat comú amb la cara dreta.',
        y('Dibuixa la silueta.',-150,-75,0,125,150,-75,25,-110,-150,-75),w('Uneix cim i base.',0,125,25,-110));
    art('L’arc de pedra','Compon l’arc amb dues diagonals i una llinda. El buit interior té 100 passos d’amplada.',
        w('Construeix tot el perfil sense saltar.',-100,-100,-100,50,-50,100,50,100,100,50,100,-100,50,-100,50,25,25,50,-25,50,-50,25,-50,-100,-100,-100));
    art('La passarel·la','La biga inferior fa 300 passos. Els vèrtexs dels triangles s’alternen cada 50.',
        w('Traça el tauler.',-150,-25,150,-25),c('Reforç triangular.',-150,-25,-100,50,-50,-25,0,50,50,-25,100,50,150,-25),
        c('Uneix els tres cims.',-100,50,100,50),y('Pilar esquerre.',-100,-25,-100,-100),y('Pilar dret.',100,-25,100,-100));
    art('La pagoda','Les tres teulades tenen amplades diferents. Puja 75 passos d’un pis al següent.',
        r('Primer pis.',-150,-50,0,0,150,-50,-150,-50),r('Segon pis.',-125,25,0,75,125,25,-125,25),
        r('Tercer pis.',-75,100,0,150,75,100,-75,100),w('Cos central.',-50,-50,-50,-125,50,-125,50,-50),
        w('Suport de la teulada intermèdia.',0,0,0,25),w('Suport de la teulada superior.',0,75,0,100));
    art('El far','Construeix una torre lleugerament inclinada als costats. La llum surt de Y = 75.',
        w('Torre.',-75,-125,-40,50,40,50,75,-125,-75,-125),r('Llanterna.',-40,50,-40,100,0,135,40,100,40,50),
        y('Raig esquerre.',-150,100,-40,75,-150,50),y('Raig dret.',150,100,40,75,150,50),
        r('Franja inferior.',-65,-75,65,-75),r('Franja superior.',-55,-25,55,-25));
    art('El gratacel','Calcula les coordenades de cada finestra afegint 75 a X o a Y.',
        c('Bloc principal.',-75,-125,-75,125,75,125,75,-125,-75,-125),w('Antena.',0,125,0,150),
        ...[-90,-15,60].flatMap(b=>[-55,20].map(a=>windowAt(a,b,35))));
    art('Pont penjant','Els cables principals passen pels dos cims i pel centre. Els tirants verticals baixen al tauler.',
        w('Tauler.',-160,-50,160,-50),w('Torre esquerra.',-100,-100,-100,100),w('Torre dreta.',100,-100,100,100),
        c('Cable principal.',-160,-50,-100,100,-50,25,0,0,50,25,100,100,160,-50),
        y('Primer tirant.',-50,25,-50,-50),y('Tirant central.',0,0,0,-50),y('Últim tirant.',50,25,50,-50));
    art('El castell','El perfil superior alterna trams de 25. Dibuixa la porta abans de les dues finestres.',
        c('Muralla i dues torres.',-150,-100,-150,100,-125,100,-125,75,-100,75,-100,100,-75,100,-75,25,75,25,75,100,100,100,100,75,125,75,125,100,150,100,150,-100,-150,-100),
        y('Porta.',-30,-100,-30,-40,0,-15,30,-40,30,-100),windowAt(-125,0,25),windowAt(100,0,25),
        r('Bandera central.',0,25,0,125,75,100,0,75));
    art('L’estació','Parteix el sostre en dos vessants i centra el rellotge a (0, 40).',
        w('Façana.',-125,-100,-125,60,0,130,125,60,125,-100,-125,-100),
        c('Rellotge.',0,80,40,40,0,0,-40,40,0,80),r('Agulles.',0,70,0,40,20,40),
        g('Porta doble.',-35,-100,-35,-25,35,-25,35,-100),g('Separa les portes.',0,-25,0,-100),
        windowAt(-105,-25,45),windowAt(60,-25,45));
    art('La ciutat','Organitza el perfil en tres edificis. Afegeix les llums després de completar la silueta.',
        m('Perfil urbà.',-150,-100,-150,25,-75,25,-75,100,-25,100,0,150,25,100,50,100,50,0,75,0,75,60,150,60,150,-100,-150,-100),
        ...[-70,-20,30].flatMap(b=>[-55,0].map(a=>windowAt(a,b,25))),windowAt(-125,-40,25),windowAt(100,0,25),
        c('Línia de carrer.',-165,-120,165,-120));

    // 141–150 · L’espai
    start('Missió espacial',6);
    art('Estel fugaç','El deixant surt a l’esquerra. Reserva el groc per al nucli.',
        y('Tanca el nucli.',25,50,65,90,105,50,65,10,25,50),c('Cua superior.',40,65,-125,0),
        c('Cua central.',25,50,-150,-50),c('Cua inferior.',60,15,-75,-75));
    art('La Lluna','Tanca la lluna unint dos perfils. La vora interior és més curta.',
        w('De la banya de dalt a la de baix i tornada.',75,125,-25,125,-100,50,-100,-50,-25,-125,75,-125,0,-50,0,50,75,125));
    art('L’asteroide','Fes irregular el contorn i situa els petits cràters a dins.',
        w('Perfil rocós.',-125,0,-75,75,0,100,100,50,125,-50,25,-100,-75,-75,-125,0),
        y('Cràter gran.',-75,25,-50,50,-25,25,-50,0,-75,25),m('Cràter petit.',25,-25,50,-25,50,-50,25,-50,25,-25));
    art('El planeta amb anells','Dibuixa l’octàgon abans de travessar-lo amb l’anell inclinat.',
        m('Planeta.',-100,40,-40,100,40,100,100,40,100,-40,40,-100,-40,-100,-100,-40,-100,40),
        y('Anell.',-165,-75,-75,-15,165,75,75,15,-165,-75));
    art('El satèl·lit','Els panells solars són rectangles simètrics. Uneix-los al mòdul quadrat.',
        w('Mòdul.',-40,-40,-40,40,40,40,40,-40,-40,-40),c('Panell esquerre.',-40,25,-150,25,-150,-25,-40,-25),
        c('Panell dret.',40,25,150,25,150,-25,40,-25),y('Antena.',0,40,0,100),y('Receptor.',-50,125,0,100,50,125),
        c('Primera divisió.',-95,25,-95,-25),c('Segona divisió.',95,25,95,-25));
    art('El coet','La punta i la flama estan alineades amb X = 0. Completa els dos alerons amb triangles.',
        w('Fuselatge.',-40,-60,-40,75,0,140,40,75,40,-60,-40,-60),r('Base de la punta.',-40,75,40,75),
        c('Finestreta.',0,55,25,30,0,5,-25,30,0,55),r('Aleró esquerre.',-40,0,-90,-80,-40,-60),
        r('Aleró dret.',40,0,90,-80,40,-60),y('Flama.',-25,-60,0,-140,25,-60));
    art('La sonda de Mart','El braç surt de la dreta i acaba en una pinça. Situa les tres rodes a Y = −65.',
        g('Xassís.',-125,-35,-125,25,75,25,75,-35,-125,-35),c('Màstil.',-60,25,-60,100),
        y('Càmera.',-90,100,-90,130,-20,130,-20,100,-90,100),r('Braç.',75,25,120,75,140,50),
        w('Pinça.',120,30,140,50,160,40),wheel(-95,-65,30),wheel(-25,-65,30),wheel(45,-65,30));
    art('El mòdul lunar','Uneix la cúpula al trapezi. Cada pota acaba en un peu horitzontal.',
        y('Base.',-100,-40,-60,40,60,40,100,-40,-100,-40),w('Cúpula.',-60,40,-35,100,35,100,60,40),
        c('Pantalla.',-25,55,-25,85,25,85,25,55,-25,55),w('Pota esquerra.',-75,-40,-125,-105),
        w('Pota dreta.',75,-40,125,-105),r('Peu esquerre.',-150,-105,-100,-105),r('Peu dret.',100,-105,150,-105),
        y('Motor.',-20,-40,-40,-75,40,-75,20,-40));
    art('La nau nodrissa','Dibuixa el disc amb sis costats. Els tres llums són rombes iguals.',
        m('Disc.',-155,0,-100,35,100,35,155,0,100,-35,-100,-35,-155,0),c('Cúpula.',-75,35,-40,95,40,95,75,35),
        ...[-70,0,70].map(a=>y('Llum del disc.',a-20,0,a,20,a+20,0,a,-20,a-20,0)),
        g('Raig de llum.',-25,-35,-85,-125,85,-125,25,-35));
    art('El casc espacial','Comença per la forma exterior del casc i utilitza el visor com a referència per situar els reflexos.',
        w('Casc octogonal.',-110,65,-60,125,60,125,110,65,110,-50,60,-110,-60,-110,-110,-50,-110,65),
        c('Visor.',-85,40,-45,85,45,85,85,40,85,-25,45,-60,-45,-60,-85,-25,-85,40),
        y('Reflex llarg.',-60,15,-30,55,15,55),y('Reflex curt.',-35,5,-15,30),
        m('Auricular esquerre.',-110,40,-140,40,-140,-40,-110,-40),m('Auricular dret.',110,40,140,40,140,-40,110,-40),
        g('Coll.',-65,-105,-90,-140,90,-140,65,-105),r('Antena.',140,40,140,120,155,120));

    // 151–160 · Lletres construïdes amb segments
    start('Tipografia LOGO',8);
    const glyphs={
        A:[[0,0,1,4,2,0],[0.5,2,1.5,2]], B:[[0,0,0,4,1.5,4,2,3,1.5,2,0,2],[1.5,2,2,1,1.5,0,0,0]],
        C:[[2,4,0,4,0,0,2,0]], E:[[2,4,0,4,0,0,2,0],[0,2,1.5,2]],
        G:[[2,4,0,4,0,0,2,0,2,2,1,2]], I:[[0,4,2,4],[1,4,1,0],[0,0,2,0]],
        L:[[0,4,0,0,2,0]], M:[[0,0,0,4,1,2,2,4,2,0]], N:[[0,0,0,4,2,0,2,4]],
        O:[[0,0,0,4,2,4,2,0,0,0]], P:[[0,0,0,4,2,4,2,2,0,2]],
        R:[[0,0,0,4,2,4,2,2,0,2,2,0]], S:[[2,4,0,4,0,2,2,2,2,0,0,0]],
        T:[[0,4,2,4],[1,4,1,0]], U:[[0,4,0,0,2,0,2,4]], V:[[0,4,1,0,2,4]],
        X:[[0,0,2,4],[0,4,2,0]]
    };
    for (const [word,unit,tip] of [
        ['L',50,'Canvia de direcció a l’extrem inferior esquerre.'],
        ['M',50,'El centre de la M queda a mig camí entre la base i el capdamunt.'],
        ['A',50,'El travesser uneix els punts mitjans dels costats inclinats.'],
        ['VI',40,'Centra les dues lletres a banda i banda de X = 0.'],
        ['SOL',30,'La S té dos trams verticals oposats i tres d’horitzontals.'],
        ['MAR',30,'Salta entre lletres amb PU. Tanca la panxa de la R abans de baixar en diagonal.'],
        ['NOU',30,'L’O és tancada i la U queda oberta per dalt.'],
        ['LOGO',25,'Reutilitza la mateixa O desplaçant totes les X sis unitats de lletra.'],
        ['PIXEL',20,'Dibuixa cada diagonal de la X per separat.'],
        ['ROBOT',20,'La R i la B comparteixen la mateixa altura central. Separa els traços de la T.']
    ]) {
        const parts=word.split('').flatMap((letter,i)=>{
            const x=(i*3-(word.length*3-1)/2)*unit;
            return glyphs[letter].map((path,k)=>stroke(['CYAN','GROC','LIME','MAGENTA','BLANC'][i],
                'Lletra '+letter+' · traç '+(k+1)+'.',...path.map((v,j)=>j%2 ? (v-2)*unit : x+v*unit)));
        });
        art('Rètol «'+word+'»',tip,...parts);
        items.at(-1).goal='Construeix «'+word+'» amb VESXY. Cada lletra fa '+2*unit+' × '+4*unit+' passos. '+parts.map(p=>p.color).filter((v,i,a)=>a.indexOf(v)===i).join(', ')+'.';
    }

    // 161–170 · Dibuix de volums
    start('Il·lusions en 3D',6);
    art('El llibre obert','Uneix els dos lloms amb una vertical i utilitza signes oposats per als dos costats.',
        c('Contorn de les pàgines.',0,-75,-125,-25,-125,100,0,50,125,100,125,-25,0,-75),w('Plec central.',0,-75,0,50));
    art('El prisma triangular','Els dos triangles es desplacen 100 a la dreta i 50 amunt.',
        c('Triangle frontal.',-125,-75,-75,25,-25,-75,-125,-75),m('Triangle posterior.',-25,-25,25,75,75,-25,-25,-25),
        w('Uneix les bases esquerres.',-125,-75,-25,-25),w('Uneix els cims.',-75,25,25,75),w('Uneix les bases dretes.',-25,-75,75,-25));
    art('El cub en perspectiva','La profunditat afegeix 60 passos tant a X com a Y.',
        c('Cara frontal.',-90,-90,-90,30,30,30,30,-90,-90,-90),y('Cara superior.',-90,30,-30,90,90,90,30,30),
        m('Cara lateral.',30,-90,90,-30,90,90));
    art('La piràmide transparent','Totes les arestes laterals acaben al mateix cim.',
        g('Base en perspectiva.',-130,-50,0,0,130,-50,0,-100,-130,-50),
        w('Arestes dels extrems.',-130,-50,0,130,130,-50),m('Aresta posterior.',0,0,0,130),y('Aresta davantera.',0,130,0,-100));
    art('El prisma hexagonal','Separa els centres de les dues bases 120 passos en vertical.',
        c('Base superior.',-100,60,-50,100,50,100,100,60,50,20,-50,20,-100,60),
        c('Base inferior.',-100,-60,-50,-20,50,-20,100,-60,50,-100,-50,-100,-100,-60),
        ...[[-100,60],[-50,100],[50,100],[100,60],[50,20],[-50,20]].map(([a,b])=>w('Uneix dos vèrtexs homòlegs.',a,b,a,b-120)));
    art('El cub isomètric','Dibuixa l’hexàgon exterior i uneix el centre amb tres vèrtexs alterns.',
        c('Silueta del cub.',0,125,110,65,110,-65,0,-125,-110,-65,-110,65,0,125),
        y('Dues arestes de dalt.',-110,65,0,0,110,65),m('Aresta vertical.',0,0,0,-125));
    art('El túnel','Comença amb dos marcs quadrats centrats i enllaça les cantonades corresponents.',
        c('Marc proper.',-125,-125,-125,125,125,125,125,-125,-125,-125),
        y('Marc llunyà.',-40,-40,-40,40,40,40,40,-40,-40,-40),
        ...[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>m('Aresta que convergeix al centre.',125*a,125*b,40*a,40*b)));
    art('Graons amb volum','El perfil del darrere es desplaça 40 cap a la dreta i 40 amunt.',
        w('Perfil frontal.',-140,-90,-140,-30,-70,-30,-70,30,0,30,0,90,70,90,70,-90,-140,-90),
        c('Perfil del fons.',-100,10,-30,10,-30,70,40,70,40,130,110,130,110,-50),
        ...[[-140,-30],[-70,-30],[-70,30],[0,30],[0,90],[70,90],[70,-90]].map(([a,b])=>y('Traça la profunditat.',a,b,a+40,b+40)));
    art('La casa en perspectiva','Desplaça els punts visibles de la façana 100 en X i 50 en Y.',
        w('Façana.',-125,-100,-125,25,-50,90,25,25,25,-100,-125,-100),
        r('Teulada.',-50,90,50,140,125,75,25,25),c('Paret lateral.',25,-100,125,-50,125,75),
        y('Porta.',-75,-100,-75,-25,-25,-25,-25,-100),g('Finestra lateral.',50,-30,100,-5,100,35,50,10,50,-30));
    art('L’octàedre','Les dues piràmides comparteixen una base. Diferencia els dos cims amb colors.',
        w('Base comuna.',-125,0,0,50,125,0,0,-50,-125,0),
        c('Arestes superiors externes.',-125,0,0,145,125,0),m('Arestes inferiors externes.',-125,0,0,-145,125,0),
        y('Uneix el cim superior amb el vèrtex frontal.',0,145,0,-50),g('Uneix el cim inferior amb el vèrtex posterior.',0,-145,0,50));

    // 171–180 · Jardí geomètric
    start('Flors i espirals',8);
    for(const [name,n,d,angle,ink] of [['Brot',3,65,60,'LIME'],['Flor de quatre fulles',4,60,45,'CYAN'],
        ['Margarida',6,65,60,'BLANC'],['Lotus',8,65,45,'MAGENTA'],['Dàlia de rombes',12,60,30,'GROC']]){
        const petal=walk([[d,0],[d,angle],[d,180],[d,180+angle]]);
        task(name,'Dibuixa '+n+' rombes de costat '+d+' en '+ink+' al voltant del centre. Usa bucles niats. Comença amunt i gira '+angle+'° a la dreta després del primer costat.',
            'Un rombe alterna dos girs que sumen 180°. Repeteix la parella dues vegades abans de passar al pètal següent.',
            radial(n,petal).map(p=>line(p.points,colors[ink])),'nested',
            'POSACOLOR "{'+ink+'}"','REPETEIX {'+n+'} [ ; Un pètal per volta.',
            '  REPETEIX {2} [','    AV '+d+' GD {'+angle+'} ; Primer costat.',
            '    AV {'+d+'} GD {'+(180-angle)+'} ; Gir suplementari.','  ]','  GD {'+360/n+'} ; Reparteix els pètals.',']');
    }
    for (const [name,n,step,angle,ink] of [['Espiral quadrada',10,15,90,'GROC'],['Espiral triangular',12,15,120,'MAGENTA'],
        ['Closca hexagonal',14,8,60,'CYAN'],['Espiral de vuit costats',16,6,45,'LIME'],['Galàxia doble',12,10,75,'VERMELL']]) {
        const path=walk(series(n,i=>[(i+1)*step,i*angle]));
        const double=name==='Galàxia doble';
        const paths=[line(path,colors[ink])];
        const steps=['POSACOLOR "{'+ink+'}" ; Comença a l’origen mirant amunt.'];
        for(let i=1;i<=n;i++) steps.push((i===1?'':'GD '+angle+' ')+'AV {'+i*step+'} ; Tram '+i+' de longitud '+i+' × '+step+'.');
        if(double) {
            paths.push(line(path.map(p=>rotate(p,180)),CYAN));
            steps.push('CENTRE ORIENTA {180} POSACOLOR "{CYAN}" ; Repeteix l’espiral cap avall.');
            steps.push(...steps.slice(1,n+1));
        }
        task(name,'Comença amunt en '+ink+' amb '+step+' passos. Fes '+n+' trams, cada cop '+step+' passos més llargs. Gira '+angle+'° a la dreta entre trams.'+
            (double?' Repeteix en CYAN des de l’origen mirant avall.':''),
            'Multiplica el número de cada tram per '+step+'. Només es repeteix l’angle, la distància canvia.',paths,'turn',...steps);
    }

    // 181–190 · Mosaics. El pas entre motius és independent de la mida del costat.
    start('Mosaics i sanefes',9);
    for(const [name,cols,rows,n,d,skip,dx,dy,x,y,ink] of [
        ['Fris de triangles',3,1,3,70,1,95,0,-125,-35,'LIME'],
        ['Cadena de quadrats',4,1,4,50,1,65,0,-125,-25,'CYAN'],
        ['Cinta de pentàgons',4,1,5,40,1,75,0,-145,-20,'GROC'],
        ['Tres sols',3,1,8,30,1,95,0,-130,-15,'MAGENTA'],
        ['Estels en fila',5,1,5,48,2,60,0,-140,-25,'BLANC'],
        ['Rajoles',3,2,4,55,1,75,75,-100,-65,'VERMELL'],
        ['Banderoles',4,2,3,55,1,65,75,-120,-65,'GROC'],
        ['Eixam',3,3,6,36,1,80,85,-110,-100,'LIME'],
        ['Cel estrellat',4,3,5,50,2,75,85,-135,-110,'GROC'],
        ['Mosaic de vuit puntes',4,3,8,52,3,80,85,-130,-110,'CYAN']
    ]) {
        const paths=series(rows,j=>series(cols,i=>line(shift(polygon(n,d,skip),x+i*dx,y+j*dy),colors[ink]))).flat();
        const steps=['PU VESXY {'+x+'} '+y+' POSACOLOR "{'+ink+'}" ; Vés al primer motiu.'];
        if(rows>1) steps.push('REPETEIX {'+rows+'} [ ; Una fila per volta.');
        const indent=rows>1?'  ':'';
        steps.push(...['REPETEIX {'+cols+'} [ ; Una figura per columna.','  PD REPETEIX {'+n+'} [ AV '+d+' GD {'+360*skip/n+'} ] ; Tanca el motiu.',
            '  {PU} GD 90 AV {'+dx+'} GE 90 ; Salta a la dreta i recupera l’orientació.',']'].map(s=>indent+s));
        if(rows>1) steps.push('  GE 90 AV {'+cols*dx+'} GD 90 ; Desfés tots els salts horitzontals.','  AV {'+dy+'} ; Puja a la fila següent.',']');
        task(name,'Amb bucles niats, dibuixa '+rows+(rows===1?' fila':' files')+' de '+cols+' figures en '+ink+'. Comença a ('+x+', '+y+') mirant amunt. Cada figura té '+n+
            ' vèrtexs, tram '+d+' i salt de '+skip+' en '+skip+' cap a la dreta. Avança '+dx+' entre inicis'+(rows>1?' i puja '+dy+' entre files.':'.'),
            'El gir és 360 × '+skip+' ÷ '+n+' graus. '+(rows>1?'Després de cada fila, torna a l’esquerra '+cols+' vegades la distància entre inicis.':'Acaba cada figura amb la mateixa orientació amb què has començat.'),paths,'nested pen',...steps);
    }

    // 191–200 · Composicions que combinen tècniques de diferents famílies
    start('Reptes mestres',10);
    const ring=(n,d,ink)=>line(shift(polygon(n,d),-d/(2*Math.tan(Math.PI/n)),-d/2),colors[ink]);
    function centered(n,d,ink){
        const x=+(-d/(2*Math.tan(Math.PI/n))).toFixed(3);
        return ['CENTRE ORIENTA 0 ; Reinicia la posició sense esborrar.',
            'PU VESXY {'+x+'} '+(-d/2)+' PD POSACOLOR "{'+ink+'}" ; Centra el polígon.',
            'REPETEIX {'+n+'} [ AV '+d+' GD {'+360/n+'} ] ; Tanca el contorn.'];
    }
    task('La diana','Centra tres quadrats de costats 60, 140 i 220 en GROC, VERMELL i CYAN. Traça’ls amb bucles.',
        'El vèrtex inferior esquerre té les dues coordenades iguals a menys la meitat del costat.',
        [ring(4,60,'GROC'),ring(4,140,'VERMELL'),ring(4,220,'CYAN')],'loop pen',
        ...centered(4,60,'GROC'),...centered(4,140,'VERMELL'),...centered(4,220,'CYAN'));
    task('La bombolla','Centra tres polígons regulars amb el primer costat vertical. Quadrat LIME de costat 80, hexàgon GROC de 90 i octàgon MAGENTA de 100. Usa bucles.',
        'Per centrar-los, comença a X = −40, −77.942 i −120.711 respectivament. La Y inicial és menys mig costat.',
        [ring(4,80,'LIME'),ring(6,90,'GROC'),ring(8,100,'MAGENTA')],'loop pen',
        ...centered(4,80,'LIME'),...centered(6,90,'GROC'),...centered(8,100,'MAGENTA'));
    const rays=(n,a,b,ink)=>radial(n,[[0,a],[0,b]]).map(p=>line(p.points,colors[ink]));
    const shine=(n,a,b,ink)=>['CENTRE ORIENTA 0 POSACOLOR "{'+ink+'}" ; Prepara els radis.',
        'REPETEIX {'+n+'} [','  PU AV {'+a+'} PD AV {'+(b-a)+'} ; Pinta només la part exterior.',
        '  CENTRE GD {'+360/n+'} ; Separa els radis uniformement.',']'];
    task('El rellotge','Dibuixa dotze marques BLANC de 100 a 125 amb un bucle. Posa les agulles en VERMELL cap a les 12 (80 passos) i cap a les 3 (60 passos).',
        'Separa les marques per 360 ÷ 12 graus. Entre agulles, torna a l’origen.',
        [...rays(12,100,125,'BLANC'),line([[0,80],O,[60,0]],VERMELL)],'loop pen',
        ...shine(12,100,125,'BLANC'),'POSACOLOR "{VERMELL}" AV {80} ; Minuts.','CENTRE GD {90} AV 60 ; Hores.');
    task('Eclipsi','Centra un polígon de 36 costats de 15 en MAGENTA. Primer costat des de (−85.725, −7.5) cap amunt. Afegeix 18 raigs GROC de 100 a 135 amb bucles.',
        'El gir del polígon és la meitat del gir entre raigs.',
        [ring(36,15,'MAGENTA'),...rays(18,100,135,'GROC')],'loop pen',
        ...centered(36,15,'MAGENTA'),...shine(18,100,135,'GROC'));
    task('El radar','Centra un polígon CYAN de 36 costats de 20. Comença a (−114.301, −10) cap amunt. Dibuixa vuit radis LIME de 90 i una agulla GROC de 110 a 30°. Utilitza bucles.',
        'Després del polígon, torna al centre i orienta’t a 0°. L’angle de l’agulla és absolut.',
        [ring(36,20,'CYAN'),...rays(8,0,90,'LIME'),line([O,rotate([0,110],30)],GROC)],'loop',
        ...centered(36,20,'CYAN'),'CENTRE ORIENTA {0} POSACOLOR "{LIME}" ; Torna al centre.',
        'REPETEIX {8} [ AV 90 CENTRE GD {45} ] ; Radis.',
        'POSACOLOR "{GROC}" ORIENTA {30} AV 110 ; Escombratge.');
    const flower=(count,n,d,skip,ink)=>radial(count,polygon(n,d,skip)).map(p=>line(p.points,colors[ink]));
    const bloom=(count,n,d,skip,ink)=>['CENTRE ORIENTA 0 POSACOLOR "{'+ink+'}" ; Inicia un conjunt al centre.',
        'REPETEIX {'+count+'} [','  REPETEIX {'+n+'} [ AV {'+d+'} GD {'+360*skip/n+'} ] ; Tanca la figura.',
        '  GD {'+360/count+'} ; Situa la figura següent.',']'];
    task('Els vitralls','Reparteix sis triangles equilàters LIME de costat 90 al voltant de l’origen amb bucles niats. Envolta’ls d’un hexàgon GROC de costat 135 que comenci a (−116.913, −67.5).',
        'Un triangle necessita girs de 120°. Entre triangles deixa 60°.',
        [...flower(6,3,90,1,'LIME'),ring(6,135,'GROC')],'nested',
        ...bloom(6,3,90,1,'LIME'),...centered(6,135,'GROC'));
    task('La medalla','Reparteix cinc pentàgons MAGENTA de costat 60 al voltant de l’origen. Afegeix deu raigs GROC de 110 a 135 i escriu «5» a (−5, −155). Utilitza bucles niats.',
        'Calcula dos angles diferents per als pentàgons i els raigs. Desplaça el llapis sense pintar abans d’escriure.',
        [...flower(5,5,60,1,'MAGENTA'),...rays(10,110,135,'GROC'),label(-5,-155,'5')],'nested',
        ...bloom(5,5,60,1,'MAGENTA'),...shine(10,110,135,'GROC'),'PU VESXY {-5} -155 ESCRIU "{5}" ; Numera la medalla.');
    task('L’astre doble','Combina vuit quadrats CYAN de costat 80 i quatre estrelles GROC de cinc puntes i tram 75. Totes les figures surten de l’origen. Usa bucles niats.',
        'Canvia els girs de 90° per girs de 144° per passar d’un costat del quadrat a un de l’estrella.',
        [...flower(8,4,80,1,'CYAN'),...flower(4,5,75,2,'GROC')],'nested',
        ...bloom(8,4,80,1,'CYAN'),...bloom(4,5,75,2,'GROC'));
    task('El far polar','Reparteix sis hexàgons CYAN de costat 45 amb bucles niats. Afegeix quatre radis de 125 en GROC amb les lletres N, E, S i O mitjançant SI.',
        'Per situar cada lletra, comprova els signes de X i Y abans de tornar al centre.',
        [...flower(6,6,45,1,'CYAN'),...rays(4,0,125,'GROC'),label(0,125,'N'),label(125,0,'E'),label(0,-125,'S'),label(-125,0,'O')],
        'nested AMUNT AVALL DRETA ESQUERRA',...bloom(6,6,45,1,'CYAN'),'POSACOLOR "{GROC}"',
        'REPETEIX {4} [','  AV {125} ; Arriba a un punt cardinal.','  SI {AMUNT} [ ESCRIU "N" ] SI {AVALL} [ ESCRIU "S" ] ; Nord i sud.',
        '  SI {DRETA} [ ESCRIU "E" ] SI {ESQUERRA} [ ESCRIU "O" ] ; Est i oest.','  CENTRE GD {90} ; Radi següent.',']');
    task('El gran final','Amb bucles niats, combina deu pentàgons MAGENTA de costat 60 i cinc estrelles CYAN de cinc puntes i tram 85, des del centre. Afegeix vint raigs GROC entre 115 i 140. Escriu «200» a (−15, −160).',
        'Treballa per capes. Entre figures gira 36° per als pentàgons, 72° per a les estrelles i 18° per als raigs.',
        [...flower(10,5,60,1,'MAGENTA'),...flower(5,5,85,2,'CYAN'),...rays(20,115,140,'GROC'),label(-15,-160,'200')],'nested pen',
        ...bloom(10,5,60,1,'MAGENTA'),...bloom(5,5,85,2,'CYAN'),...shine(20,115,140,'GROC'),
        'PU VESXY {-15} -160 ESCRIU "{200}" ; Signa la pràctica número 200.');
}
