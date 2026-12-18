(() => {
  const maps = [
    { id: 'open', label: 'Pista oberta', start: [126, 330, 0], lineX: null, lineY: null },
    { id: 'line', label: 'Circuit amb línia', start: [126, 255, 0], lineX: 410, lineY: null },
    { id: 'follow', label: 'Pista per seguir la línia', start: [126, 255, 0], lineX: null, lineY: 240 },
    { id: 'obstacle', label: 'Pista amb obstacle', start: [126, 255, 0], lineX: null, lineY: null, obstacle: { x: 420, y: 255, width: 28, height: 90 } },
    { id: 'line-stop', label: 'Línia amb obstacle', start: [126, 255, 0], lineY: 240, obstacle: { x: 530, y: 240, width: 30, height: 110 } },
  ];
  // Les versions anteriors s'obren amb el traçat desat, fora del catàleg actual.
  const previousDrawings = [
    { id: 'art-house', map: 'shape', label: 'Dibuixa una casa', objective: 'Uneix els punts en ordre per dibuixar el contorn d’una casa.', route: [[120, 125, '1'], [300, 45, '2'], [480, 125, '3'], [480, 330, '4'], [120, 330, '5']], trace: true },
    { id: 'art-stars', map: 'shape', label: 'Mapa de constel·lacions', objective: 'Uneix les estrelles numerades i observa el dibuix del rastre.', route: [[220, 95, '1'], [390, 125, '2'], [535, 75, '3'], [470, 315, '4']], trace: true },
    { id: 'shape-triangle', map: 'shape', label: 'Traça un triangle', objective: 'Passa pels tres vèrtexs en ordre i torna a la sortida. Activa Rastre per veure la figura.', route: [[320, 95, '1'], [515, 330, '2'], [120, 330, '3']], trace: true },
  ];
  const missionById = id => missions.find(m => m.id === id) ?? previousDrawings.find(m => m.id === id);
  function guide(instructions, tip) {
    return { instructions, tip, objective: instructions.join(' ') };
  }
  function drawing(id,label,brief,budget,start,vertices) {
    return { id:'shape-'+id, map:'shape', label, ...brief, budget, start:[...start,0],
      route:vertices.map(([x,y],i)=>[x,y,String(i+1)]), trace:true, tolerance:16 };
  }
  const missions = [
    {
      id: 'turn', budget: 3, label: 'Arriba a la meta amb un gir', map: 'open',
      goal: [350, 163], ...guide(['Avança i fes un gir.', 'Atura’t dins de la meta.'], 'Imagina dues rectes que es troben en una cantonada. On has de girar?'),
    },
    {
      id: 'line', budget: 1, label: 'Atura’t a la línia', map: 'line',
      goal: [410, 255], ...guide(['Avança fins a la línia negra.', 'Atura’t amb el sensor damunt del negre.'], 'El sensor és al davant del robot. Prova «Avança fins a la línia».'),
    },
    {
      id: 'follow', budget: 1, label: 'Segueix la línia', map: 'follow',
      goal: [500, 247], ...guide(['Comença amb el sensor sobre el blanc.', 'Segueix la vora de la línia fins a la meta.'], 'Tria «Segueix la línia». Si et quedes curt, augmenta els segons.'),
    },
    {
      id: 'obstacle', budget: 1, label: 'Atura’t davant l’obstacle', map: 'obstacle',
      goal: [420, 255], ...guide(['Avança cap a la barrera.', 'Atura’t quan el sensor la detecti.'], 'El sensor veu la barrera abans de tocar-la. Busca el bloc «Avança fins a un obstacle».'),
    },
    {
      id: 'line-stop', budget: 2, label: 'Final de línia', map: 'line-stop',
      ...guide(['Segueix la línia fins que detectis la barrera.', 'Atura’t sense topar.', 'Encén els dos LED.'], 'Busca «Segueix la línia fins a un obstacle». Després tria els dos LED al bloc de llum.'),
      bothLeds: true, requireSensor: true,
    },
    { id: 'clap-race', budget: 2, map: 'open', label: 'Sortida de cursa', goal: [350,330],
      ...guide(['Espera una picada de mans a la sortida.', 'Avança fins a la meta.'], 'Prem «Executa». Quan aparegui «👏 Picada», prem el botó una vegada.'),
      checks: [{type:'waitClap', at:[126,330]}] },
    { id: 'double-clap', budget: 2, map: 'open', label: 'El codi secret',
      ...guide(['Espera dues picades amb els LED apagats.', 'Encén els dos LED.'], 'Fes servir «Espera dues picades de mans». Prem «👏 Picada» dos cops quan aparegui.'),
      checks: [{type:'waitDoubleClap', dark:true}], bothLeds:true },
    { id: 'crossing', budget: 4, map: 'line', label: 'El pas de vianants',
      ...guide(['Avança amb «Moviment continu».', 'Espera el negre i després el blanc.', 'Atura els motors tot just sortir de la franja.'], 'El robot ha de continuar avançant mentre espera els dos colors. Posa «Atura els motors» al final.'),
      checks: [{type:'waitBlack', moving:true},{type:'waitWhite', moving:true},{type:'stopDrive'}] },
    { id: 'lighthouse', budget: 4, map: 'open', label: 'El far de la costa',
      ...guide(['Espera llum a l’esquerra i encén el LED esquerre.', 'Espera llum a la dreta i encén també el dret.'], 'Quan el robot esperi la llum, prem primer «← ☀». Quan s’encengui el primer LED, prem «☀ →».'),
      checks: [{type:'waitLight',option:'left'}, {type:'ledOn',target:'left'}, {type:'waitLight',option:'right'}, {type:'ledOn',target:'right'}], bothLeds:true },
    { id: 'patrol', budget: 4, map: 'open', label: 'Alarma de patrulla',
      ...guide(['Espera el botó ▲.', 'Repeteix un bip fins que es premi ●.', 'Acaba amb «Finalitza el programa».'], 'Posa el bip dins de «Repeteix fins a prémer un botó». En executar, prem ▲ per començar i ● per acabar.'),
      checks: [{type:'waitButton',option:'triangle'}, {type:'beep', inRoundLoop:true}, {type:'repeatUntilButton',option:'round'}, {type:'endProgram'}] },
    { id:'round-trip', map:'open', label:'Anada i tornada', budget:3,
      ...guide(['Avança 30 cm.', 'Fes un bip a la fita.', 'Recula 30 cm fins a la sortida.'], 'Fes servir el bloc de cm en tots dos trams. Al segon, canvia «Avança» per «Recula».'),
      route:[[246,330,'Bip']],
      checks:[{type:'distance',option:'forward',value:30,at:[246,330]}, {type:'beep',at:[246,330]},
        {type:'distance',option:'backward',value:30,at:[126,330]}] },
    { id:'rescue-signal', map:'open', label:'La balisa de rescat', budget:4,
      ...guide(['Fes servir «Repeteix» 3 cops.', 'A cada volta, encén els dos LED, fes un bip i apaga’ls.'], 'El bip ha de sonar amb els dos LED encesos. Mira si s’apaguen abans de tornar a començar.'),
      checks:[1,2,3].flatMap(turn=>[{type:'ledOn',target:'both',turn},{type:'beep',turn},{type:'ledOff',target:'both',turn}]) },
  ];
  // Seven columns and five rows. Wall coordinates also drive collision and IR sensing.
  const mazeWalls = [
    {x:320,y:5,width:640,height:10}, {x:320,y:435,width:640,height:10},
    {x:5,y:220,width:10,height:440}, {x:635,y:220,width:10,height:440},
  ];
  // Each entry lists the columns with a wall on the right or below the cell.
  [[2],[0,2,3,5],[1,4],[0,1,2,3,5],[2,4]].forEach((columns,row) => {
    for (const col of columns) mazeWalls.push({x:95+90*col,y:Math.max(45,Math.min(395,40+90*row)),
      width:12,height:row===0 || row===4 ? 92 : 102});
  });
  [[1,5],[2,5],[1,3,5],[5]].forEach((columns,row) => {
    for (const col of columns) mazeWalls.push({x:50+90*col,y:85+90*row,width:102,height:12});
  });
  const bays={A:{x:516,y:100,radius:40},B:{x:516,y:220,radius:40},C:{x:516,y:340,radius:40}};
  const cargo=(bay,x=240,required=true)=>({bay,x,y:bays[bay].y,radius:17,required});
  const barrier=(bay,x,unlock)=>({x,y:bays[bay].y,width:12,height:82,unlock});
  const lightGate={type:'ledOn',hint:'Encén els dos LED al senyal groc per obrir el pas.'};
  const trench={x:430,y:220,width:68,height:88,kind:'deck',unlock:Infinity};
  const siteLoad={x:160,y:360,radius:17,bay:'M',required:true};
  const craneRoute=[[320,220,'led'],[430,220,'bridge'],[560,220,'flag']];
  const craneTasks=[
    {type:'ledOn',hint:'Encén els dos LED al punt groc de la grua.'},
    {type:'pickup',hint:'Espera 1 s al comandament de la grua i travessa el pont.'},
    {type:'park',hint:'Acaba a la bandera de l’edifici.'}
  ];
  const pitch={left:36,right:604,top:32,bottom:408,low:152,high:288,radius:11};
  const defenders=[{x:220,y:220,radius:22},{x:370,y:340,radius:22}];
  const dribble=[[280,340,'1'],[280,220,'2']];
  maps.push(
    { id: 'maze', label: 'Laberint de pedra', shortLabel: 'Laberint', image: 'maze.jpeg', theme: 'maze', start: [50,400,0], walls: mazeWalls },
    { id: 'shape', label: 'Figures i art', shortLabel: 'Figures i art', image: true, theme: 'paper', start: [120, 330, 0] },
    { id:'rover', label:'Rescat del rover', shortLabel:'Rover', image:true, theme:'moon', start:[80,220,0],
      disc:{x:360,y:220,radius:21,angle:0,roll:0},target:{x:560,y:220,radius:38},walls:[
      {x:92,y:88,radius:42,feature:'lander'}, {x:542,y:92,radius:55,feature:'habitat'},
      {x:350,y:104,radius:58,feature:'crater'}, {x:196,y:292,radius:42,feature:'crater'},
      {x:438,y:304,radius:46,feature:'crater'}, {x:222,y:118,radius:31,feature:'rocks'},
    ] },
    { id: 'mars', label: 'Expedició a Mart', shortLabel: 'Mart', image: 'mars.jpeg', theme: 'mars', start: [96, 344, 0], walls: [
      { x: 320, y: 232, radius: 61 }, { x: 520, y: 120, radius: 24 },
      { x: 100, y: 55, radius: 25 }, { x: 465, y: 270, radius: 21 },
    ] },
    { id:'coral', label:'Escull de corall', shortLabel:'Corall', image:true, theme:'sea', start:[80,360,0], walls:[
      {x:124,y:128,radius:34,feature:'fan'}, {x:312,y:144,radius:40,feature:'garden'},
      {x:176,y:288,radius:40,feature:'sponge'}, {x:552,y:80,radius:48,feature:'cave'},
      {x:484,y:296,radius:46,feature:'wreck'},
    ] },
    { id: 'castle', label: 'Castell medieval', shortLabel: 'Castell', image: true, theme: 'castle', start: [76,348,-Math.PI/2], walls: [
      {x:320,y:8,width:640,height:16},{x:320,y:432,width:640,height:16},
      {x:8,y:220,width:16,height:440},{x:632,y:220,width:16,height:440},
      {x:164,y:82,width:22,height:164},{x:164,y:358,width:22,height:164},
      {x:436,y:24,width:22,height:48},{x:436,y:152,width:22,height:48},{x:436,y:352,width:22,height:176},
      {x:478,y:292,width:94,height:20},
      ...[164,436].flatMap(x=>[152,288].map(y=>({x,y,width:36,height:40,tower:true}))),
      ...[24,616].flatMap(x=>[24,416].map(y=>({x,y,width:44,height:44,tower:true}))),
      {x:320,y:88,width:72,height:176,water:true},{x:320,y:352,width:72,height:176,water:true},
    ] },
    {id:'disk',label:'Transport de discos',shortLabel:'Discos',image:true,theme:'factory',start:[80,220,0],bays,
      cargo:[cargo('A'),cargo('B'),cargo('B',328),cargo('C')],walls:[
        ...[20,420].map(y=>({x:320,y,width:640,height:40,feature:'belt'})),
        ...[160,280].map(y=>({x:370,y,width:292,height:24,feature:'rail'})),
        {x:620,y:220,width:40,height:360,feature:'shelf'},
        {x:8,y:220,width:16,height:360,feature:'wall'},
      ]},
    {id:'tipping',label:'Zona d’obres',shortLabel:'Obres',image:true,theme:'site',start:[60,360,0],
      trench,bays:{M:{x:276,y:360,radius:36}},walls:[
        {x:430,y:88,width:68,height:176,feature:'trench'},
        {x:430,y:352,width:68,height:176,feature:'trench'},
        {x:138,y:139,radius:42,feature:'sand'},
        {x:92,y:287,radius:29,feature:'sand'},
        {x:235,y:285,radius:30,feature:'sand'},
        {x:350,y:136,radius:28,feature:'crane'},
        {x:310,y:50,width:100,height:56,feature:'truck'},
        {x:310,y:410,width:100,height:44,feature:'office'},
        {x:552,y:86,width:124,height:128,feature:'building'},
        {x:550,y:348,width:120,height:96,feature:'digger'}
      ]},
    {id:'spin',label:'Circuit de competició',shortLabel:'Circuit',image:true,theme:'circuit',start:[320,373,0],
      track:{left:200,right:440,cy:220,r:144,half:8,road:40},walls:[{x:320,y:175,width:180,height:56,feature:'garage'}]},
    {id:'slapshot',label:'Ciutat intel·ligent',shortLabel:'Ciutat',image:true,theme:'city',start:[80,380,0],
      crossing:{x:200,y:380,width:16,height:64},walls:[
        {x:200,y:140,width:152,height:84,feature:'hospital'},
        {x:440,y:140,width:152,height:84,feature:'station'},
        {x:200,y:300,width:152,height:84,feature:'school'},
        {x:440,y:300,width:152,height:84,feature:'park'},
        {x:80,y:220,radius:26,feature:'island'}
      ]},
    {id:'pitching',label:'THOSBOT Stadium',shortLabel:'Stadium',image:true,theme:'stadium',start:[320,220,0],pitch,
      walls:[pitch.left,pitch.right].flatMap(x=>[pitch.low,pitch.high].map(y=>({x,y,radius:4,feature:'post'})))},
  );
  const castleDoor=(kind,unlock)=>({
    kind,unlock,x:{entrance:164,bridge:320,keep:436,secret:436}[kind],y:kind==='secret'?88:220,
    width:kind==='bridge'?72:18,height:kind==='secret'?80:88,
  });
  const lightSeal={type:'ledOn',hint:'Encén els dos LED al cercle del sol per alçar la reixa.'};
  const lowerBridge={type:'beep',hint:'Fes un bip a la nota musical per abaixar el pont.'};
  const takeKey={type:'pickup',hint:'Passa per damunt de la clau daurada per obrir la porta.'};
  const finishCastle={type:'park',hint:'Atura’t dins del cercle final.'};
  const reefDock={type:'park',hint:'Atura’t dins del cercle de destinació.'};
  const reefBeacon={type:'ledOn',hint:'Encén els dos LED al far per obrir el pas.'};
  const reefGate=(x,y,unlock,vertical=true)=>({x,y,unlock,width:vertical?12:48,height:vertical?52:12});
  const deliverRover={type:'deliver',hint:'Empeny el rover fins que quedi sencer dins del taller verd.'};
  missions.push(
    { id: 'maze-turn', map: 'maze', label: '1 · El primer revolt', ...guide(['Arriba al final del passadís.', 'Gira i atura’t a la bandera.'], 'Mira la bandera des del robot. A quin costat et queda quan arribes al revolt?'), goal: [230,310], budget: 3 },
    { id: 'maze-sensor', map: 'maze', label: '2 · Fre automàtic', start: [50,40,0], ...guide(['Avança cap al mur amb «Avança fins a un obstacle».', 'Queda’t dins de la balisa.'], 'Deixa que el sensor aturi el robot. No afegeixis cap avanç després.'), goal: [206,40], requireSensor: true, budget: 1 },
    { id: 'maze-numbers', map: 'maze', label: '3 · Laberint de nombres', shortLabel: '3 · Nombres', start: [50,40,Math.PI/2], ...guide(['Passa per l’1 i després pel 2.', 'Atura’t al 3 sense tocar cap mur.'], 'Busca el camí fins a l’1. Prova només aquest tram abans de continuar cap al 2.'), route: [[50,220,'1'],[140,130,'2'],[230,130,'3']], avoidWalls: true, budget: 7 },
    { id: 'maze-letters', map: 'maze', label: '4 · El codi CAT', shortLabel: '4 · Codi CAT', start: [590,400,-Math.PI/2], ...guide(['Passa per C, A i T en aquest ordre.', 'Acaba a la T amb els dos LED encesos.'], 'Segueix les lletres de la paraula CAT. Comprova que els dos llums quedin encesos al final.'), route: [[590,220,'C'],[320,40,'A'],[320,220,'T']], bothLeds: true, budget: 6 },
    { id: 'maze-stairs', map: 'maze', label: '5 · L’escala secreta', shortLabel: '5 · L’escala', ...guide(['Segueix les fites 1 → 2 → 3 → 4.', 'Atura’t a la bandera.'], 'Compara el camí fins al 2 amb el camí del 2 al 4. Quins moviments pots repetir?'), route: [[230,400,'1'],[230,220,'2'],[410,220,'3'],[410,40,'4'],[590,40,'⚑']], budget: 6 },
    { id:'maze-precision', map:'maze', label:'6 · El passadís de precisió', shortLabel:'6 · Precisió',
      ...guide(['Avança en cm fins a l’1, el 2 i la bandera.', 'A cada parada, queda’t a 1 cm del centre com a màxim.'], 'Prova cada tram amb «Pas a pas». Mira quants centímetres et falten abans de girar.'),
      start:[590,400,-Math.PI/2],route:[[590,40,'1'],[410,40,'2'],[410,220,'⚑']],tolerance:4,budget:5,
      tasks:['la fita 1','la fita 2','la bandera'].map(label=>({type:'distance',option:'forward',hint:'Ajusta els centímetres fins al centre de '+label+'.'})) },
    { id:'maze-smart', map:'maze', label:'7 · El laberint intel·ligent', shortLabel:'7 · Decisions',
      ...guide(['Avança fins al centre de l’1.', 'Allà, comprova «Obstacle» 2 cops.', 'Si hi ha mur, gira a la dreta. Si no, avança en cm fins a la bandera.'], 'El bloc «Si» només pregunta una vegada. Posa’l dins de «Repeteix» 2 cops quan ja siguis a la fita 1.'),
      start:[230,220,0],route:[[410,220,'1'],[410,400,'⚑']],budget:5,
      tasks:[
        {type:'right',obstacle:true,hint:'A la fita 1, detecta el mur del davant i gira a la dreta dins d’«Aleshores».'},
        {type:'distance',option:'forward',obstacle:false,testAt:[410,220],hint:'Torna a llegir el sensor a la fita 1. Avança en cm dins de «Si no».'},
      ] },
    { id:'maze-escape', map:'maze', label:'8 · La gran fugida', shortLabel:'8 · La gran fugida',
      ...guide(['Fes un bip a ♪.', 'Encén els dos LED a ☀.', 'Arriba a la bandera en 9 s.'], 'Cada senyal apaga un làser. Comprova que s’hagi apagat abans de travessar-lo.'),
      start:[50,40,Math.PI/2],route:[[50,220,'♪'],[140,130,'☀'],[230,40,'⚑']],battery:9,budget:11,
      gates:[{x:95,y:220,width:8,height:78,unlock:1},{x:185,y:130,width:8,height:78,unlock:2}],
      tasks:[
        {type:'beep',hint:'Fes un bip al centre de la fita musical per obrir el primer pas.'},
        {type:'ledOn',hint:'Encén els dos LED sobre el sol per desactivar el segon làser.'},
        {type:'park',hint:'Ja tens les dues portes obertes. Acaba a la bandera.'},
      ] },
    drawing('corner','1 · El primer angle',guide(['Avança 60 cm fins a l’1.', 'Gira a l’esquerra.', 'Puja 40 cm fins al 2 per formar una L.'], 'Les dues rectes formen un angle recte. Quants graus has de girar?'),3,
      [200,300],[[440,300],[440,140]]),
    drawing('square','2 · El marc de fotos',guide(['Comença cap amunt.', 'Dibuixa 4 costats de 60 cm.', 'Torna al punt de sortida.'], 'El robot comença mirant a la dreta. Orienta’l abans de repetir el moviment de cada costat.'),4,
      [120,330],[[120,90],[360,90],[360,330],[120,330]]),
    drawing('steps','3 · Escales al cel',guide(['Dibuixa 4 graons iguals.', 'A cada graó, ves 20 cm a la dreta i puja 15 cm.'], 'En acabar un graó, cap on has de mirar per començar el següent?'),5,
      [160,340],[[240,340],[240,280],[320,280],[320,220],[400,220],[400,160],[480,160],[480,100]]),
    drawing('sail','4 · La vela triangular',guide(['Dibuixa un triangle de 3 costats de 80 cm.', 'Gira a l’esquerra a cada punta.', 'Tanca el triangle.'], 'Una volta sencera són 360°. Reparteix-los en 3 girs iguals per saber quant ha de girar el robot.'),3,
      [160,360],[[480,360],[320,83],[160,360]]),
    drawing('hive','5 · La cel·la del rusc',guide(['Dibuixa un hexàgon de 6 costats de 45 cm.', 'Fes el mateix gir a cada punta i torna a la sortida.'], 'El robot fa una volta sencera en 6 girs. Divideix 360° entre el nombre de costats.'),3,
      [230,376],[[410,376],[500,220],[410,64],[230,64],[140,220],[230,376]]),
    drawing('cabin','6 · La cabana',guide(['Dibuixa la base de 50 cm.', 'Puja una paret de 35 cm.', 'Fes els dos costats de la teulada de 50 cm cadascun.', 'Baixa 35 cm. La teulada és un triangle equilàter.'], 'La teulada forma un triangle amb els tres costats iguals. El gir del cim és diferent del gir entre paret i teulada.'),9,
      [220,376],[[420,376],[420,236],[320,63],[220,236],[220,376]]),
    drawing('spiral','7 · L’espiral quadrada',guide(['Comença amb 10 cm.', 'Gira 90° a la dreta després de cada tram.', 'Afegeix 10 cm al tram següent fins al punt 8.'], 'Els primers trams fan 10, 20 i 30 cm. Quin serà el següent?'),15,
      [340,220],[[380,220],[380,300],[260,300],[260,140],[460,140],[460,380],[180,380],[180,60]]),
    drawing('star','8 · L’estrella de cinc puntes',guide(['Uneix els punts de l’1 al 5 amb traços de 90 cm.', 'Gira sempre a la dreta i tanca l’estrella.'], 'Els 5 girs sumen dues voltes senceres. Quants graus són dues voltes? Reparteix-los en 5 parts iguals.'),3,
      [140,177],[[500,177],[209,389],[320,46],[431,389],[140,177]]),
    {id:'rover-landing',map:'rover',label:'1 · Allunatge',budget:1,goal:[240,220],
      ...guide(['Surt de la base lunar.', 'Avança 40 cm i atura’t a la bandera.'], 'Busca el bloc que mesura la distància en cm. La bandera és al davant.')},
    {id:'rover-craters',map:'rover',label:'2 · Camp de cràters',budget:5,start:[80,380,0],avoidWalls:true,
      route:[[304,380,'1'],[304,220,'2'],[80,220,'flag']],
      ...guide(['Passa per l’1 i després pel 2.', 'Atura’t a la bandera sense tocar cap cràter.'], 'Mira la pista des de dalt. Deixa espai per a les rodes a cada costat del robot.')},
    {id:'rover-sos',map:'rover',label:'3 · Senyal de socors',budget:1,goal:[276,220],requireSensor:true,
      ...guide(['Busca el rover que parpelleja.', 'Atura’t davant seu amb «Avança fins a un obstacle».'], 'Abans d’activar el sensor, comprova que el robot miri cap al rover.')},
    {id:'rover-network',map:'rover',label:'4 · Xarxa de comunicacions',shortLabel:'4 · Xarxa',budget:3,start:[80,380,0],
      route:[[240,380,'1'],[400,380,'2'],[560,380,'3']],
      ...guide(['Visita les antenes 1 → 2 → 3.', 'Fes un bip a cada antena.'], 'Cada tram fa 40 cm. Quins dos blocs pots posar dins de «Repeteix»?'),
      tasks:[1,2,3].map(n=>({type:'beep',hint:'Fes un bip a l’antena '+n+'. Estan separades 40 cm.'}))},
    {id:'rover-solar',map:'rover',label:'5 · Energia solar',budget:4,start:[80,380,-Math.PI/2],
      route:[[80,300,'sun'],[80,220,'led']],
      ...guide(['Al símbol del sol, espera més llum a la dreta.', 'Prem «☀ →» quan aparegui.', 'Arriba a la base i encén els dos LED.'], 'El bloc «Espera llum més intensa» ha d’anar entre els dos moviments. Tria el costat dret.'),
      tasks:[{type:'waitLight',option:'right',hint:'Al sol, espera llum a la dreta i prem el control de llum dret.'},
        {type:'ledOn',hint:'Encén tots dos LED al centre de la base.'}],bothLeds:true},
    {id:'rover-dock',map:'rover',label:'6 · Acoblament lunar',budget:2,tolerance:4,
      route:[[320,220,'1'],[260,220,'2']],
      ...guide(['Avança en cm fins a l’1 sense moure el rover.', 'Recula en cm fins al 2.', 'Tens 1 cm de marge a cada punt.'], 'Atura’t a l’1 amb «Pas a pas». Si el rover s’ha mogut, escurça el primer tram.'),
      tasks:[{type:'distance',option:'forward',hint:'Avança en cm fins al punt 1, just darrere del rover.'},
        {type:'distance',option:'backward',hint:'Recula en cm fins al centre del punt 2.'}]},
    {id:'rover-rescue',map:'rover',label:'7 · Rescat del rover',budget:4,
      route:[[280,220,'signal'],[560,220,'bay']],discGoal:true,
      ...guide(['A la balisa, comprova «Obstacle».', 'Si detectes el rover, fes un bip.', 'Empeny-lo fins que quedi dins del taller verd.'], 'Posa el bip dins d’«Aleshores». Al final ha de quedar tot el rover dins del taller.'),
      tasks:[{type:'beep',obstacle:true,hint:'A la balisa, comprova si hi ha un obstacle i fes el bip dins d’«Aleshores».'},deliverRover]},
    {id:'rover-return',map:'rover',label:'8 · Retorn a la base',budget:7,start:[80,380,-Math.PI/2],battery:12,
      route:[[80,300,'led'],[276,220,'signal'],[560,220,'bay'],[80,220,'flag']],discGoal:true,
      ...guide(['Encén els dos LED a la fita.', 'Fes «Avança fins a un obstacle» de cara al rover.', 'Empeny-lo dins del taller.', 'Recula en cm fins a la bandera. Tens 12 s.'], 'Prova primer l’entrega. Quan el rover sigui dins del taller, afegeix la tornada sense girar.'),
      gates:[{x:192,y:220,width:12,height:54,unlock:1}],
      tasks:[{type:'ledOn',hint:'Encén els dos LED a la primera fita per obrir la barrera.'},
        {type:'untilObstacle',hint:'Encara el rover i utilitza «Avança fins a un obstacle».'},deliverRover,
        {type:'distance',option:'backward',hint:'Deixa el rover al taller i recula en cm fins a la bandera.'}]},
    { id: 'mars-lab', map: 'mars', label: '1 · Arriba a la base', ...guide(['Ves fins a la base.', 'Atura’t dins del cercle.'], 'Mira on acaba el centre del robot. Si passa de llarg, escurça l’avanç.'), goal: [544,344], budget: 1 },
    { id: 'mars-crater', map: 'mars', label: '2 · Evita el cràter', ...guide(['Voreja el cràter sense tocar-lo.', 'Atura’t a la meta.'], 'Tria per quin costat passaràs. Deixa prou espai abans de girar cap a la meta.'), start: [96,232,0], goal: [544,232], avoidWalls: true, budget: 6 },
    { id: 'mars-solar', map: 'mars', label: '3 · Inspecciona les plaques', ...guide(['Revisa les plaques en ordre.', 'Passa per l’1, després pel 2 i acaba al 3.'], 'Divideix el camí en tres trams. Comprova amb «Pas a pas» si arribes a cada número.'), route: [[208,344,'1'],[208,120,'2'],[432,120,'3']], budget: 5 },
    { id: 'mars-samples', map: 'mars', label: '4 · Recull minerals', ...guide(['Visita els minerals 1 → 2 → 3.', 'Fes un bip a cadascun.', 'Després del tercer bip, usa «Avança fins a un obstacle».'], 'Els minerals estan igual de separats. Pots repetir l’avanç i el bip. Deixa el bloc del sensor per al final.'), start: [96,120,0], route: [[208,120,'1'],[320,120,'2'],[432,120,'3']], sensorFinish: true, budget: 4 },
    { id: 'mars-return', map: 'mars', label: '5 · Retorn a la base', ...guide(['Passa per l’1 i pel 2.', 'Torna al cercle de la base abans que s’acabin els 9 s.'], 'Prova primer el recorregut. Si et falta temps, mira si pots fer algun tram més ràpid.'), start: [96,120,0], route: [[208,120,'1'],[208,344,'2'],[544,344,'Base']], battery: 9, budget: 5 },
    { id: 'mars-dock', map: 'mars', label: '6 · Acoblament de precisió', shortLabel:'6 · Acoblament',
      ...guide(['Avança en cm fins a l’anella 1.', 'Recula en cm fins a la 2.', 'Tens 1 cm de marge a cada centre.'], 'Comprova la primera parada abans d’ajustar la segona. Per tornar enrere, tria «Recula».'),
      route:[[336,344,'1'],[256,344,'2']], budget:2, tolerance:4,
      tasks:[
        {type:'distance',option:'forward',hint:'Arriba al centre de l’anella 1 amb «Avança» en cm.'},
        {type:'distance',option:'backward',hint:'Recula en cm fins al centre de l’anella 2.'},
      ] },
    { id: 'mars-radar', map:'mars', label:'7 · El radar de la sonda', shortLabel:'7 · Radar',
      ...guide(['A les balises 1 i 2, comprova «Obstacle».', 'Si hi ha roca, encén els dos LED.', 'Si no, fes un bip. Acaba amb els dos LED encesos.'], 'A cada balisa, el bloc «Si» ha de decidir. Acaba a la segona amb els dos LED encesos.'),
      start:[96,120,0],route:[[268,120,'1'],[440,120,'2']],budget:5, bothLeds:true,
      tasks:[
        {type:'beep',obstacle:false,hint:'A la primera balisa, comprova l’obstacle i posa el bip a «Si no».'},
        {type:'ledOn',obstacle:true,hint:'A la segona, mira cap a la roca i encén els dos LED a «Aleshores».'},
      ] },
    { id:'mars-rescue', map:'mars', label:'8 · Rescat a la base', shortLabel:'8 · Rescat',
      ...guide(['Fes un bip a l’1.', 'Encén els dos LED al 2.', 'Aparca a la base abans que s’acabin els 9 s.'], 'Si una barrera continua tancada, comprova on era el robot quan ha fet el senyal.'),
      start:[96,120,0],route:[[208,120,'1'],[208,344,'2'],[544,344,'Base']],battery:9,budget:7,
      gates:[{x:208,y:222,width:92,height:10,unlock:1},{x:324,y:344,width:10,height:84,unlock:2}],
      tasks:[
        {type:'beep',hint:'Fes un bip dins la primera fita per obrir la barrera.'},
        {type:'ledOn',hint:'Encén tots dos LED dins la segona fita.'},
        {type:'park',hint:'Amb les dues barreres obertes, atura’t al cercle de la base.'},
      ] },
    {id:'coral-dive',map:'coral',label:'1 · Primera immersió',budget:1,goal:[240,360],
      ...guide(['Surt de la base.', 'Avança 40 cm fins a la boia.'], 'Fes servir el bloc de cm. El centre del robot ha de quedar dins del cercle de la boia.')},
    {id:'coral-reef',map:'coral',label:'2 · Entre coralls',budget:5,avoidWalls:true,
      route:[[240,360,'1'],[240,220,'2'],[400,220,'buoy']],
      ...guide(['Passa per l’1 i pel 2 sense tocar els esculls.', 'Atura’t a la boia.'], 'Segueix el camí amb el dit abans de programar. On has de girar per esquivar les roques?')},
    {id:'coral-cave',map:'coral',label:'3 · La cova submarina',budget:1,start:[240,80,0],goal:[440,80],requireSensor:true,
      ...guide(['Mira cap a la cova.', 'Atura’t davant seu amb «Avança fins a un obstacle».'], 'Deixa que el sensor decideixi quan parar. Si no troba la cova, revisa cap on mira.')},
    {id:'coral-samples',map:'coral',label:'4 · Mostres del fons marí',shortLabel:'4 · Mostres',budget:3,start:[80,220,0],
      ...guide(['Visita les petxines 1 → 2 → 3.', 'Fes un bip a cada petxina per recollir la mostra.'], 'Entre petxines hi ha 40 cm. Prova un tram i un bip abans de repetir-los.'),
      route:[[240,220,'1'],[400,220,'2'],[560,220,'3']],
      tasks:[1,2,3].map(n=>({type:'beep',hint:'Fes un bip a la petxina '+n+'. Entre petxines hi ha 40 cm.'}))},
    {id:'coral-light',map:'coral',label:'5 · El far submarí',budget:4,start:[560,360,-Math.PI/2],
      ...guide(['Arriba al far i encén els dos LED.', 'Travessa la barrera oberta.', 'Atura’t a la boia.'], 'L’encès dels LED obre el pas només si el robot és al far. Comprova on s’atura.'),
      route:[[560,220,'light'],[240,220,'buoy']],tasks:[reefBeacon,reefDock],gates:[reefGate(440,220,1)]},
    {id:'coral-wreck',map:'coral',label:'6 · El vaixell enfonsat',budget:2,start:[400,80,Math.PI/2],tolerance:4,
      ...guide(['Avança en cm fins al cofre.', 'Recula en cm fins a l’àncora.', 'Tens 1 cm de marge a cada centre.'], 'La tornada comença al cofre. Mesura des d’allà fins a l’àncora.'),
      route:[[400,300,'chest'],[400,220,'anchor']],tasks:[
        {type:'distance',option:'forward',hint:'Avança en cm fins al centre del cofre.'},
        {type:'distance',option:'backward',hint:'Recula en cm fins al centre de l’àncora.'}]},
    {id:'coral-turtle',map:'coral',label:'7 · Rescat de la tortuga',shortLabel:'7 · Rescat',budget:4,start:[240,220,0],
      ...guide(['A la tortuga, comprova «Obstacle».', 'Si detectes la xarxa, fes un bip.', 'Acompanya la tortuga fins a la boia.'], 'Posa el bip dins d’«Aleshores». Quan s’obri la xarxa, continua fins a la boia.'),
      route:[[400,220,'turtle'],[560,220,'buoy']],gates:[reefGate(456,220,1)],
      tasks:[{type:'beep',obstacle:true,hint:'Davant la xarxa, comprova si hi ha un obstacle i fes el bip dins d’«Aleshores».'},reefDock]},
    {id:'coral-oxygen',map:'coral',label:'8 · Oxigen limitat',budget:9,battery:9,start:[400,80,Math.PI/2],
      ...guide(['Fes un bip a la petxina.', 'Encén els dos LED al far.', 'Passa per la bombona.', 'Torna a la base en 9 s en total.'], 'Mira el comptador d’oxigen. Si el camí és obert, comprova que hagis passat pel centre de la bombona.'),
      route:[[400,220,'shell'],[240,220,'light'],[240,360,'air'],[80,360,'base']],
      gates:[reefGate(320,220,1),reefGate(240,292,2,false)],
      tasks:[{type:'beep',hint:'Fes un bip a la petxina per obrir el primer pas.'},reefBeacon,
        {type:'pickup',hint:'Passa per damunt de la bombona abans de tornar a la base.'},reefDock]},
    {id:'castle-arrival',map:'castle',label:'1 · El primer portal',budget:1,start:[76,220,0],goal:[236,220],
      ...guide(['Travessa el portal obert.', 'Atura’t a la bandera abans del fossat.'], 'El fossat és la zona d’aigua. La bandera és a la teva banda.')},
    {id:'castle-light',map:'castle',label:'2 · La reixa del sol',budget:4,
      ...guide(['Encén els dos LED al sol ☀.', 'Quan s’aixequi la reixa, entra al pati.', 'Atura’t a la bandera.'], 'Si la reixa queda tancada, comprova que siguis al centre del sol quan encens els dos llums.'),
      route:[[76,220,'☀'],[236,220,'⚑']],tasks:[lightSeal,finishCastle],gates:[castleDoor('entrance',1)]},
    {id:'castle-bridge',map:'castle',label:'3 · El pont llevadís',budget:4,start:[236,348,-Math.PI/2],
      ...guide(['Fes un bip a la nota ♪ per abaixar el pont.', 'Travessa’l i atura’t a la bandera de l’altra banda.'], 'El bip ha de sonar damunt de la nota. Espera que el pont estigui obert abans de passar.'),
      route:[[236,220,'♪'],[396,220,'⚑']],tasks:[lowerBridge,finishCastle],gates:[castleDoor('bridge',1)]},
    {id:'castle-key',map:'castle',label:'4 · La clau d’or',budget:4,start:[236,348,-Math.PI/2],
      ...guide(['Recull la clau a la part de dalt del pati.', 'Travessa el pont.', 'Passa per la porta i arriba a la bandera.'], 'Passa per sobre de la clau daurada. La porta s’obre quan la reculls.'),
      route:[[236,80,'key'],[556,220,'⚑']],tasks:[takeKey,finishCastle],gates:[castleDoor('keep',1)]},
    {id:'castle-courts',map:'castle',label:'5 · La gran travessa',budget:5,goal:[556,348],avoidWalls:true,
      ...guide(['Ves de la torre de l’esquerra a la de la dreta.', 'Arriba a la bandera sense tocar els murs ni caure al fossat.'], 'Busca primer per on pots travessar l’aigua. Planeja el camí fins al pont i després fins a la torre.')},
    {id:'castle-chests',map:'castle',label:'6 · Els tres cofres',budget:3,start:[76,220,0],
      ...guide(['Visita els cofres 1 → 2 → 3.', 'Fes un bip dins de cada cercle per obrir el cofre.'], 'Els cofres estan igual de separats. Quina part del programa pots repetir?'),
      route:[[236,220,'1'],[396,220,'2'],[556,220,'3']],
      tasks:[1,2,3].map(n=>({type:'beep',hint:'Fes un bip al cofre '+n+'. Els cofres són a la mateixa distància.'}))},
    {id:'castle-secret',map:'castle',label:'7 · El passadís secret',budget:7,start:[236,220,0],
      ...guide(['A la fita «?», comprova «Obstacle».', 'Si detectes la reixa, fes un bip.', 'Passa pel passadís de dalt fins a la bandera.'], 'Mira cap a la reixa quan llegeixis el sensor. Posa el bip dins d’«Aleshores».'),
      route:[[396,220,'?'],[556,88,'⚑']],tasks:[
        {type:'beep',obstacle:true,hint:'Mira la reixa des de la fita ?. Comprova l’obstacle i posa el bip a «Aleshores».'},finishCastle],
      gates:[castleDoor('keep',Infinity),castleDoor('secret',1)]},
    {id:'castle-crown',map:'castle',label:'8 · La corona perduda',budget:8,battery:10,
      ...guide(['Encén els dos LED a ☀.', 'Fes un bip a ♪.', 'Recull la clau.', 'Arriba a la corona en 10 s en total.'], 'Cada acció obre un pas. Si et quedes davant d’una porta, revisa l’última fita que has visitat.'),
      route:[[76,220,'☀'],[236,220,'♪'],[396,220,'key'],[556,348,'crown']],
      tasks:[lightSeal,lowerBridge,takeKey,finishCastle],gates:[castleDoor('entrance',1),castleDoor('bridge',2),castleDoor('keep',3)]},
    {id:'disk-push',map:'disk',label:'1 · Primera entrega',budget:1,cargo:[cargo('B')],
      ...guide(['Avança 100 cm.', 'Empeny el disc groc fins al centre del moll B.'], 'Fixa’t en el disc. Ha de quedar dins de B encara que el robot es quedi fora.')},
    {id:'disk-precision',map:'disk',label:'2 · Aparcament de precisió',shortLabel:'2 · Precisió',
      budget:1,start:[160,100,0],cargo:[cargo('A')],precision:4,
      ...guide(['Empeny el disc vermell cap al moll A.', 'Deixa el seu centre a 1 cm del centre del moll com a màxim.'], 'Mira el disc des de dalt. Si passa del centre, redueix els cm de l’últim avanç.')},
    {id:'disk-colors',map:'disk',label:'3 · Magatzem de colors',budget:4,
      cargo:[cargo('A',240,false),cargo('B',240,false),cargo('C')],
      ...guide(['Porta el disc blau al moll C.', 'Deixa els altres dos discos quiets.'], 'Primer busca un camí fins darrere del disc blau. Evita tocar els altres discos, fins i tot en girar.')},
    {id:'disk-pair',map:'disk',label:'4 · Doble entrega',budget:1,cargo:[cargo('B'),cargo('B',328)],
      ...guide(['Empeny els dos discos grocs en fila.', 'Deixa’ls tots dos sencers dins del moll B.'], 'El primer disc ha d’entrar prou endins per deixar lloc al segon. Vigila que no surti per l’altre costat.')},
    {id:'disk-access',map:'disk',label:'5 · Control d’accés',budget:3,cargo:[cargo('B')],
      route:[[160,220,'led']],tasks:[lightGate],gates:[barrier('B',380,1)],
      ...guide(['Encén els dos LED al senyal groc.', 'Quan s’obri la barrera, empeny el disc fins al moll B.'], 'Si el disc queda bloquejat, mira on era el robot quan has encès els llums.')},
    {id:'disk-line',map:'disk',label:'6 · Cadena de producció',shortLabel:'6 · Cadena',budget:3,
      start:[96,220,0],cargo:[cargo('B')],route:[[224,220,'1'],[352,220,'2'],[480,220,'3']],
      tasks:[1,2,3].map(n=>({type:'beep',inRepeat:true,hint:'Fes un bip dins de «Repeteix» a la marca '+n+'. Cada tram fa 32 cm.'})),
      gates:[barrier('B',308,1),barrier('B',436,2)],
      ...guide(['Repeteix 3 cops l’avanç de 32 cm i el bip.', 'Obre les dues barreres i deixa el disc a B.'], 'Posa l’avanç i el bip dins del mateix bucle. Ha de sonar un bip a cada marca, també a la tercera.')},
    {id:'disk-smart',map:'disk',label:'7 · Magatzem intel·ligent',shortLabel:'7 · Magatzem',budget:8,
      start:[160,100,0],cargo:[cargo('B')],route:[[160,100,'?'],[160,220,'?']],gates:[barrier('B',380,2)],
      tasks:[{type:'right',obstacle:false,hint:'A la primera marca, si no hi ha obstacle, gira a la dreta dins de «Si no».'},
        {type:'beep',obstacle:true,hint:'A la segona marca, mira el disc i fes un bip a «Aleshores» si el detectes.'}],
      ...guide(['A cada «?», comprova «Obstacle».', 'A la fila A, si és buida, gira a la dreta.', 'A la B, si detectes el disc, fes un bip i porta’l al moll B.'], 'Al segon «?», orienta el robot cap al disc abans de llegir el sensor. Posa el bip dins d’«Aleshores».')},
    {id:'disk-rush',map:'disk',label:'8 · Comanda urgent',budget:8,battery:22,start:[160,340,0],
      cargo:[cargo('A'),cargo('B'),cargo('C')],route:[[160,340,'led']],tasks:[lightGate],
      gates:['A','B','C'].map(bay=>barrier(bay,380,1)),
      ...guide(['Encén els dos LED a la sortida.', 'Porta el vermell a A, el groc a B i el blau a C.', 'Tens 22 s en total.'], 'Comença per la fila on ets. Després de cada entrega, recula per deixar espai per girar.')},
    {id:'tipping-first',map:'tipping',label:'1 · Primer dia de feina',budget:1,goal:[300,360],
      ...guide(['Avança 60 cm.', 'Aparca davant de la caseta de l’encarregat.'], 'Tria el bloc que mesura els cm. Busca el cercle d’aparcament davant de la caseta.')},
    {id:'tipping-cross',map:'tipping',label:'2 · Entre muntanyes de sorra',shortLabel:'2 · Sorra',budget:5,avoidWalls:true,
      ...guide(['Passa pel punt 1 entre els dos munts de sorra.', 'Atura’t al punt 2, al costat de la grua, sense topar.'], 'Prova primer el pas entre els munts. Quan el robot sigui al mig, mira cap a quin costat queda el punt 2.'),
      route:[[160,288,'1'],[320,220,'2']],tasks:[{type:'pickup',hint:'Passa pel punt 1 entre els dos munts.'},{type:'park',hint:'Acaba al punt 2, davant de la rasa.'}]},
    {id:'tipping-inspect',map:'tipping',label:'3 · Inspecció de seguretat',shortLabel:'3 · Inspecció',budget:1,
      ...guide(['Avança cap a la tanca de la rasa.', 'Atura’t amb «Avança fins a un obstacle».'], 'El sensor ha de veure la tanca de cara. Deixa que el bloc del sensor aturi el robot.'),start:[160,220,0],requireSensor:true,
      route:[[332,220,'stop']],tasks:[{type:'untilObstacle',hint:'Utilitza «Avança fins a un obstacle» de cara a la tanca.'}]},
    {id:'tipping-load',map:'tipping',label:'4 · Transport de materials',shortLabel:'4 · Transport',budget:1,
      ...guide(['Empeny la bobina de cable fins a la zona M.', 'Deixa-la tota dins de la marca.'], 'Mira la vora de la bobina. Si encara sobresurt per darrere, empeny-la una mica més.'),cargo:[siteLoad]},
    {id:'tipping-crane',map:'tipping',label:'5 · La gran grua',budget:4,start:[160,220,0],
      ...guide(['Encén els dos LED al punt groc.', 'Espera 1 s allà mateix.', 'Travessa el pont i arriba a la bandera.'], 'La grua necessita temps per moure el pont. Posa «Espera» just després dels llums.'),
      route:craneRoute,tasks:craneTasks},
    {id:'tipping-points',map:'tipping',label:'6 · Revisió de fonaments',shortLabel:'6 · Fonaments',budget:4,start:[60,60,0],
      ...guide(['Uneix els pilars 1 → 2 → 3 → 4. Cada costat fa 40 cm.', 'Fes un bip a cada pilar dins de «Repeteix».'], 'Els pilars formen un quadrat de 40 cm de costat. Quins blocs de moviment i so necessites per fer un costat?'),
      route:[[220,60,'1'],[220,220,'2'],[60,220,'3'],[60,60,'4']],
      tasks:[1,2,3,4].map(n=>({type:'beep',inRepeat:true,hint:'Fes el bip al pilar '+n+' dins del bucle.'}))},
    {id:'tipping-road',map:'tipping',label:'7 · Carretera tallada',budget:5,start:[140,220,0],
      ...guide(['Comprova «Obstacle» als dos «?».', 'Si hi ha tanca, gira a la dreta. Si no, avança 50 cm.', 'Acaba a la caseta.'], 'Comença a la primera marca. A la segona, torna a llegir el sensor abans de decidir què faràs.'),
      route:[[140,220,'?'],[340,220,'?'],[340,360,'flag']],
      tasks:[{type:'distance',option:'forward',obstacle:false,testAt:[140,220],atEnd:[340,220],hint:'Al primer punt comprova l’obstacle i avança 50 cm dins de «Si no».'},
        {type:'right',obstacle:true,hint:'Comprova la tanca al segon punt i gira a la dreta dins d’«Aleshores».'},
        {type:'park',hint:'Després del gir, arriba a la bandera de la caseta.'}]},
    {id:'tipping-open',map:'tipping',label:'8 · Inauguració del pont',shortLabel:'8 · Inauguració',budget:10,battery:14,cargo:[siteLoad],
      ...guide(['Deixa la bobina dins de M.', 'Encén els dos LED al punt groc i espera 1 s.', 'Travessa el pont fins a la bandera.', 'Tens 14 s en total.'], 'Després de deixar la bobina, recula per sortir entre els munts. Busca el comandament de la grua.'),
      route:[[276,360,'M'],...craneRoute],tasks:[{type:'unload',hint:'Deixa tota la bobina a M i recula per sortir entre els munts.'},...craneTasks]},
    {id:'spin-start',map:'spin',label:'1 · Sortida amb semàfor',budget:2,green:3,goal:[420,373],
      ...guide(['Espera 3 s sense moure’t ni girar.', 'Quan el semàfor sigui verd, avança 25 cm.'], 'El temps comença quan prems «Executa». Posa el bloc «Espera» abans de qualsevol moviment.')},
    {id:'spin-bend',map:'spin',label:'2 · El primer revolt',budget:4,start:[440,372,0],goal:[592,220],onTrack:true,
      ...guide(['Gira 15° a l’esquerra.', 'Fes 3 trams de 20 cm sense sortir de l’asfalt.', 'Fes els girs sense «Segueix la línia».'], 'Cada tram és recte. Quin gir necessites entre un tram i el següent per seguir el revolt?')},
    {id:'spin-follow',map:'spin',label:'3 · Segueix la línia',budget:1,goal:[314,68],onTrack:true,
      gates:[{x:240,y:68,width:20,height:48,unlock:Infinity}],
      ...guide(['Segueix la línia negra pel revolt.', 'Atura’t quan el sensor detecti la barrera vermella.'], 'Busca un sol bloc que combini «Segueix la línia» i la detecció d’un obstacle.')},
    {id:'spin-pit',map:'spin',label:'4 · Entrada a boxes',budget:3,goal:[320,261],
      ...guide(['Gira cap a la zona de manteniment.', 'Entra-hi 28 cm.', 'Encén els dos LED dins de la plaça.'], 'La plaça és a l’interior del circuit. Comprova amb «Pas a pas» si ets dins abans d’encendre els llums.')},
    {id:'spin-circuit',map:'spin',label:'5 · La volta completa',budget:1,laps:1,onTrack:true,
      ...guide(['Fes una volta seguint les fletxes sense sortir de l’asfalt.', 'Travessa la meta i atura’t a la franja de quadres.'], 'Pots seguir la línia negra. Si et quedes curt, augmenta el temps fins que travessis la meta.')},
    {id:'spin-rescue',map:'spin',label:'6 · Esquiva l’accident',budget:7,start:[240,373,0],goal:[484,373],
      gates:[{x:444,y:373,width:20,height:48,unlock:Infinity}],
      ...guide(['Atura’t davant del cotxe amb «Avança fins a un obstacle».', 'Esquiva’l per dins del circuit.', 'Torna a la pista a la bandera.'], 'Després de detectar el cotxe, desvia’t cap al centre del circuit. Torna a l’asfalt quan l’hagis passat.')},
    {id:'spin-time',map:'spin',label:'7 · Contrarellotge',budget:2,laps:1,onTrack:true,battery:11.5,
      ...guide(['Fes una volta sense sortir de l’asfalt.', 'Atura’t a la meta en 11,5 s o menys.'], 'Prova «Selecciona la velocitat» abans de seguir la línia. Si canvies la velocitat, revisa també el temps.')},
    {id:'spin-gp',map:'spin',label:'8 · Gran Premi THOSROBOT',shortLabel:'8 · Gran Premi',budget:4,laps:2,onTrack:true,green:3,battery:36,
      ...guide(['Espera 3 s fins al verd.', 'Fes 2 voltes amb «Repeteix» sense sortir de l’asfalt.', 'Fes un bip a la meta a cada volta.', 'Acaba en 36 s.'], 'Deixa l’espera inicial fora del bucle. Posa el bip dins, just després de cada volta.')},
    {id:'slapshot-home',map:'slapshot',label:'1 · De casa a l’escola',budget:1,goal:[320,380],
      ...guide(['Avança 60 cm pel carrer de baix.', 'Atura’t a la parada de l’escola.'], 'Busca el cercle de la parada. Comprova la distància amb el bloc de cm.')},
    {id:'slapshot-crossing',map:'slapshot',label:'2 · El pas de vianants',budget:1,
      ...guide(['Avança cap al pas de vianants.', 'Atura’t amb el sensor damunt de la franja negra que hi ha abans.'], 'Fes servir «Avança fins a la línia». La franja negra és abans de les ratlles del pas de vianants.'),
      route:[[176,380,'stop']],tasks:[{type:'untilLine',hint:'Fes servir «Avança fins a la línia» davant del pas de vianants.'}]},
    {id:'slapshot-park',map:'slapshot',label:'3 · Aparcament de precisió',shortLabel:'3 · Aparcament',budget:1,
      start:[560,380,0],tolerance:5,...guide(['Recula 20 cm amb el bloc de cm.', 'Aparca al centre de la P amb un marge d’1,25 cm.'], 'Tria «Recula» dins del bloc «Avança o recula en cm». Mantén el robot mirant en la mateixa direcció.'),
      route:[[480,380,'P']],tasks:[{type:'distance',option:'backward',hint:'Utilitza el bloc de distància en cm en sentit enrere.'}]},
    {id:'slapshot-light',map:'slapshot',label:'4 · El semàfor',budget:2,start:[160,380,0],
      ...guide(['Espera més llum a l’esquerra.', 'Prem «← ☀» quan aparegui.', 'Quan el semàfor sigui verd, avança fins a l’escola.'], 'Posa «Espera llum més intensa» abans de moure el robot. Tria el costat esquerre.'),
      gates:[{x:260,y:380,width:12,height:76,unlock:1}],route:[[160,380,'light'],[320,380,'school']],
      tasks:[{type:'waitLight',option:'left',hint:'Espera llum a l’esquerra abans de sortir.'},{type:'park',hint:'Amb el semàfor verd avança 40 cm fins a l’escola.'}]},
    {id:'slapshot-zones',map:'slapshot',label:'5 · Repartiment de paquets',shortLabel:'5 · Repartiment',budget:3,start:[80,60,0],
      ...guide(['Visita les parades 1 → 2 → 3. Hi ha 40 cm entre parades.', 'Fes un bip a cadascuna dins de «Repeteix».'], 'Prova una sola entrega. Quan soni el bip dins del cercle, repeteix el mateix tram i el so.'),
      route:[[240,60,'1'],[400,60,'2'],[560,60,'3']],tasks:[1,2,3].map(n=>({type:'beep',inRepeat:true,hint:'Fes el bip de la parada '+n+' dins del bucle.'}))},
    {id:'slapshot-road',map:'slapshot',label:'6 · Carrer tallat',budget:5,start:[160,220,0],avoidWalls:true,
      ...guide(['Detecta el cotxe amb «Avança fins a un obstacle».', 'Puja pel carrer central fins a l’1.', 'Arriba a l’estació sense topar.'], 'Després de detectar el cotxe, mira on queda el carrer de dalt. Gira abans de continuar.'),
      gates:[{x:394,y:220,width:20,height:70,unlock:Infinity}],
      route:[[320,220,'stop'],[320,60,'1'],[560,60,'flag']],tasks:[{type:'untilObstacle',hint:'Avança fins que el sensor detecti el vehicle.'},
        {type:'pickup',hint:'Puja pel carrer central.'},{type:'park',hint:'Gira cap a l’estació i acaba a la bandera.'}]},
    {id:'slapshot-hospital',map:'slapshot',label:'7 · Emergència a l’hospital',shortLabel:'7 · Hospital',budget:5,battery:9,bothLeds:true,
      ...guide(['Encén els dos LED a casa i deixa’ls encesos.', 'Passa per l’escola.', 'Fes un bip a l’hospital abans que passin 9 s.'], 'Comprova que els dos llums continuïn encesos quan el robot arribi a la H i faci el bip.'),
      route:[[80,380,'led'],[320,380,'1'],[320,60,'H']],tasks:[{type:'ledOn',hint:'Encén tots dos LED abans de sortir.'},
        {type:'pickup',hint:'Passa per la parada de l’escola.'},{type:'beep',hint:'Fes un bip a l’hospital amb els dos LED encesos.'}]},
    {id:'slapshot-goal',map:'slapshot',label:'8 · El vehicle autònom',shortLabel:'8 · Autònom',budget:8,start:[320,220,0],traffic:true,avoidWalls:true,
      ...guide(['A la sortida, comprova «Obstacle».', 'Amb cotxe, puja primer. Sense cotxe, ves recte primer.', 'Arriba a l’estació 2 cops amb el mateix programa.'], 'Posa els dos camins al bloc «Si». Quan superis el primer, torna a prémer «Executa» sense canviar cap bloc.'),
      gates:[{x:380,y:220,width:20,height:70,unlock:Infinity}],goal:[560,60]},
    {id:'pitching-low',map:'pitching',label:'1 · Toca la pilota',budget:1,
      ...guide(['Avança fins a tocar la pilota. És a 20 cm del centre del robot.'], 'La part del davant tocarà la pilota abans que el centre del robot hi arribi.')},
    {id:'pitching-high',map:'pitching',label:'2 · El primer gol',budget:1,
      ...guide(['Xuta recte cap a la porteria groga de la dreta.', 'Marca un gol.'], 'Prova una velocitat mitjana. Deixa que la pilota acabi de rodar abans de canviar el xut.')},
    {id:'pitching-penalty',map:'pitching',label:'3 · Llançament de penal',budget:2,ball:[480,220],penalty:true,
      ...guide(['Atura’t davant de la pilota amb «Avança fins a un obstacle».', 'Avança de nou per xutar i marcar.'], 'Primer deixa que el sensor trobi la pilota. Necessites un altre moviment per donar-li l’impuls.')},
    {id:'pitching-wing',map:'pitching',label:'4 · Gol des de la banda',budget:2,start:[260,370,0],ball:[352,329],
      ...guide(['Gira cap a la pilota.', 'Xuta i marca a la porteria de la dreta.'], 'Prova un gir a l’esquerra d’entre 20° i 30°. Ajusta el gir segons cap a on surti la pilota.')},
    {id:'pitching-pass',map:'pitching',label:'5 · Esquiva els defenses',budget:5,start:[160,340,0],gates:defenders,route:dribble,avoidWalls:true,
      ...guide(['Passa per l’1 i pel 2 sense tocar cap defensa.', 'Xuta i marca a la porteria groga.'], 'Comprova la posició del robot al punt 2. El robot, la pilota i la porteria han de quedar en línia.')},
    {id:'pitching-save',map:'pitching',label:'6 · Supera el porter',budget:2,keeper:true,
      ...guide(['Observa com es mou el porter.', 'Espera que deixi espai i xuta per marcar.'], 'Canvia només la durada d’«Espera» abans del xut. Mira si el porter arriba abans o després de la pilota.')},
    {id:'pitching-hat',map:'pitching',label:'7 · Tres gols consecutius',budget:4,goals:3,
      ...guide(['Fes servir «Repeteix» 3 cops.', 'A cada volta, xuta, recula i espera que torni la pilota.', 'Marca 3 gols sense rebre’n cap.'], 'El robot ha de tornar al lloc del primer xut. Comprova que la pilota ja hi sigui abans del xut següent.')},
    {id:'pitching-final',map:'pitching',label:'8 · La final de la Champions THOSBOT',shortLabel:'8 · La final',budget:7,
      start:[160,340,0],gates:defenders,route:dribble,avoidWalls:true,keeper:true,battery:10,
      ...guide(['Passa per l’1 i pel 2 sense tocar els defenses.', 'Supera el porter i marca a la dreta en 10 s.'], 'Prova primer el camí fins al punt 2. Després ajusta el moment del xut segons on sigui el porter.')},
  );
  // El selector i la guia de lones comparteixen la mateixa agrupació.
  const basicBoard = { id: 'basic', label: 'Pista bàsica', shortLabel: 'Pista bàsica', freeMap: 'open' };
  const boardFor = map => map.image ? map : basicBoard;
  const boards = [basicBoard, ...maps.filter(map => map.image)];
  function missionsFor(board) {
    return missions.filter(mission => boardFor(maps.find(map => map.id === mission.map)).id === board.id);
  }

  const mineralRoute = missions.find(m => m.id === 'mars-samples').route;
  const families = [
    { id: 'motion', label: 'Moviment', icon: '↗' },
    { id: 'control', label: 'Control', icon: '◷' },
    { id: 'sensor', label: 'Sensors', icon: '◎' },
    { id: 'light', label: 'Llums', icon: '☼' },
    { id: 'sound', label: 'So', icon: '♪' },
  ];
  const buttons = { round:'Rodó', triangle:'Triangle' };
  const commands = {
    forward: { family: 'motion', label: 'Avança', icon: '↑', unit: 's', value: 2, min: 0.1, max: 10, step: 0.1 },
    backward: { family: 'motion', label: 'Recula', icon: '↓', unit: 's', value: 1, min: 0.1, max: 10, step: 0.1 },
    distance: { family:'motion', label:'Avança o recula en cm', field:'Direcció', badge:'cm',
      options:{forward:'Avança',backward:'Recula'}, unit:'cm', value:10, min:1, max:1000, step:1,
      help:'Cada quadrat de la pista bàsica fa 5 cm. La velocitat canvia el temps del trajecte.' },
    left: { family: 'motion', label: 'Gira a l’esquerra', icon: '↶', unit: '°', value: 90, min: 1, max: 360, step: 1 },
    right: { family: 'motion', label: 'Gira a la dreta', icon: '↷', unit: '°', value: 90, min: 1, max: 360, step: 1 },
    pivot: { family: 'motion', label: 'Gira sobre una roda', unit: '°', value: 90, min: 1, max: 360, step: 1,
      options: { left: 'Esquerra', right: 'Dreta' }, field: 'Sentit del gir', badge: '1 roda' },
    setSpeed: { family: 'motion', label: 'Selecciona la velocitat', field: 'Velocitat',
      options: { slow: 'Lenta', medium: 'Mitjana', fast: 'Ràpida' }, initial: 'medium' },
    drive: { family: 'motion', label: 'Moviment continu', field: 'Direcció', badge: '∞',
      help: 'Els motors continuen en marxa durant els blocs següents. Prova amb una espera i «Atura els motors».',
      options: { forward: 'Avança', backward: 'Recula', left: 'Esquerra', right: 'Dreta' } },
    stopDrive: { family: 'motion', label: 'Atura els motors', caption: 'Atura' },
    wait: { family: 'control', label: 'Espera', icon: '◷', unit: 's', value: 1, min: 0.1, max: 10, step: 0.1 },
    repeat: { family: 'control', label: 'Repeteix', icon: '↻', unit: '×', value: 4, min: 1, max: 20, step: 1, loop: true },
    ifElse: { family:'control', label:'Si… aleshores… si no…', field:'Condició', badge:'Si…',
      options:{obstacle:'Obstacle', black:'Negre', white:'Blanc', lightLeft:'Llum esq.', lightRight:'Llum dreta'},
      help:'Comprova el sensor una vegada i executa només la branca que correspon. Pots deixar-ne una de buida.' },
    forever: { family: 'control', label: 'Repeteix sempre', loop: true, caption: 'Sempre', badge: '∞' },
    repeatUntilObstacle: { family: 'control', label: 'Repeteix fins a detectar un obstacle', loop: true, caption: 'Fins a un obstacle', badge: '↻' },
    repeatUntilButton: { family: 'control', label: 'Repeteix fins a prémer un botó', loop: true, field: 'Botó per sortir del bucle', options: buttons, badge:'↻' },
    endProgram: { family:'control', label:'Finalitza el programa', caption:'Finalitza', badge:'FI' },
    untilLine: { family: 'sensor', label: 'Avança fins a la línia', icon: '⇥' },
    followLine: { family: 'sensor', label: 'Segueix la línia', icon: '〰', unit: 's', value: 4, min: 0.5, max: 1000, step: 0.1 },
    untilObstacle: { family: 'sensor', label: 'Avança fins a un obstacle', icon: '▣' },
    followUntilObstacle: { family: 'sensor', label: 'Segueix la línia fins a un obstacle', caption: 'Fins a un obstacle', badge: '▥' },
    waitObstacle: { family: 'sensor', label: 'Espera fins a detectar un obstacle', caption: 'Espera obstacle',
      help: 'Espera sense canviar el moviment dels motors. Per frenar, afegeix «Atura els motors».' },
    waitBlack: { family:'sensor', label:'Espera superfície negra', caption:'Espera negre', badge:'●' },
    waitWhite: { family:'sensor', label:'Espera superfície blanca', caption:'Espera blanc', badge:'●' },
    waitClap: { family:'sensor', label:'Espera una picada de mans', caption:'Una picada', badge:'1' },
    waitDoubleClap: { family:'sensor', label:'Espera dues picades de mans', caption:'Dues picades', badge:'2' },
    waitLight: { family:'sensor', label:'Espera llum més intensa', field:'Costat més il·luminat', options:{left:'Esquerra',right:'Dreta'}, badge:'☀' },
    waitButton: { family:'sensor', label:'Espera que es premi un botó', field:'Botó de l’Edison', options:buttons },
    ledOn: { family: 'light', label: 'Encén el LED', icon: '☀' },
    ledOff: { family: 'light', label: 'Apaga el LED', icon: '☼' },
    beep: { family: 'sound', label: 'Fes un bip', icon: '♪' },
  };
  const speed = 112;
  const pixelsPerCm = 4;
  const speedFactor = mode => ({ slow:0.55, medium:1, fast:1.5 }[mode] ?? 1);
  const sensorOffset = 16;
  // The full play area on each printed mat measures 160 × 110 cm.
  const width = 160 * pixelsPerCm;
  const height = 110 * pixelsPerCm;
  const goalRadius = 27;
  const mazeLevels = [
    {key:'easy',label:'Fàcil',min:4,max:6},
    {key:'medium',label:'Mitjà',min:9,max:13},
    {key:'hard',label:'Difícil',min:17,max:24},
  ];

  // The versioned scene ID fully describes the board. Build a spanning tree
  // so every cell is accessible and each target has one unambiguous route.
  function randomMaze(id) {
    if (typeof id !== 'string') return null;
    const match = /^maze-v1-(easy|medium|hard)-([1-9]\d{0,5})$/.exec(id);
    if (!match) return null;
    const level = mazeLevels.find(item=>item.key===match[1]);
    let state = Number(match[2]);
    function roll(n) {
      state = (Math.imul(state,1664525)+1013904223) >>> 0;
      return Math.floor(state/4294967296*n);
    }
    const cols=8, rows=5, size=80;
    const center=i=>[40+(i%cols)*size,60+Math.floor(i/cols)*size];
    const start=[0,7,32,39][roll(4)];
    const length=level.min+roll(level.max-level.min+1);
    const parent=new Int16Array(cols*rows);
    const candidates=[];
    for(let attempt=0;!candidates.length;attempt++){
      parent.fill(-1);
      parent[start]=start;
      const stack=[start];
      while(stack.length){
        const i=stack.at(-1), col=i%cols;
        const neighbours=[col>0?i-1:-1,col<cols-1?i+1:-1,i-cols,i+cols].filter(j=>parent[j]===-1);
        if(!neighbours.length){stack.pop();continue;}
        // Horizontal-first fallback snakes across all rows in bounded time.
        const j=neighbours[attempt<10?roll(neighbours.length):0];
        parent[j]=i;
        if(stack.length===length)candidates.push(j);
        stack.push(j);
      }
    }
    const goal=candidates[roll(candidates.length)];
    let first=goal, previous=0, turns=0;
    for(let i=goal;i!==start;i=parent[i]){
      const direction=i-parent[i];
      if(previous && previous!==direction)turns++;
      first=i;previous=direction;
    }
    const [sx,sy]=center(start),[fx,fy]=center(first);
    const walls=[
      {x:320,y:20,width:640,height:10},{x:320,y:420,width:640,height:10},
      {x:5,y:220,width:10,height:410},{x:635,y:220,width:10,height:410},
    ];
    const closed=(i,j)=>parent[i]!==j && parent[j]!==i;
    for(let i=0;i<parent.length;i++){
      const [x,y]=center(i);
      if(i%cols<cols-1 && closed(i,i+1))walls.push({x:x+40,y,width:10,height:90});
      if(i<cols*(rows-1) && closed(i,i+cols))walls.push({x,y:y+40,width:90,height:10});
    }
    const map={...maps.find(m=>m.id==='maze'),walls,start:[sx,sy,Math.atan2(fy-sy,fx-sx)],cellSize:size,layoutId:id};
    const budget=2*turns+1;
    const mission={id,map:'maze',goal:center(goal),label:level.label+' · #'+match[2],level:level.key,
      ...guide(['Arriba a la bandera. Cada casella fa 20 cm.', '★★★ Sense topar, amb '+budget+(budget===1?' bloc.':' blocs o menys.')],
        'Compta les caselles fins al primer gir. Multiplica aquest nombre per 20 per saber quants cm has d’avançar.'),budget};
    return {map,mission};
  }
  const themes = {
    city:{surround:'#0c1530'},
    stadium:{surround:'#0e2036'},
    circuit:{surround:'#132d45'},
    site:{surround:'#564b40'},
    factory:{surround:'#0e1929'},
    castle: {surround:'#192e37'},
    maze: { surround: '#102234' },
    default: { surround: '#d4dfd0', floor: '#eff5e9', grid: '#d6e5d7', wall: '#6d7f8e', edge: '#273744' },
    stone: { surround: '#69727b', floor: '#e5e9e9', grid: '#c4cbd0', wall: '#8b949a', edge: '#3e4c57' },
    paper: { surround: '#d8dfe7', floor: '#fffefa', grid: '#d7e1e9', wall: '#71879a', edge: '#354659' },
    moon: { surround: '#323941', floor: '#78828b', grid: '#67727b', wall: '#414c55', edge: '#26323b' },
    mars: { surround: '#603a30', floor: '#be7351', grid: '#a86649', wall: '#75483d', edge: '#513127' },
    sea: { surround: '#146582', floor: '#d3e5de', grid: '#b6d2cf', wall: '#af7279', edge: '#624c70' },
    arena: { surround: '#566271', floor: '#838c97', grid: '#727d89', wall: '#506171', edge: '#2c3c4c' },
  };

  function themeFor(map) { return themes[map.theme] ?? themes.default; }

  // La línia ha de seguir el segment actiu, també quan l'estrella es creua.
  function drawingProgress(trail, mission) {
    const {route, tolerance} = mission;
    let next=0;
    for (const {x,y} of trail) {
      const [a,b]=next ? route[next-1] : mission.start;
      const [u,v]=route[next] ?? [a,b];
      const dx=u-a, dy=v-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy || 1)));
      if (Math.hypot(x-a-t*dx,y-b-t*dy)>tolerance+1e-6) return {next,off:true};
      if (next<route.length && Math.hypot(x-u,y-v)<=tolerance+1e-6) next++;
    }
    return {next,off:false};
  }

  function routeProgress(trail, mission) {
    if (mission?.trace && mission.tolerance) return drawingProgress(trail,mission).next;
    if (!mission?.route) return 0;
    if (mission.tasks) return trail.at(-1)?.completed ?? 0;
    if (mission.sensorFinish) return trail.at(-1)?.samples ?? 0;
    let next = 0;
    for (const point of trail) {
      if (next < mission.route.length && Math.hypot(point.x - mission.route[next][0], point.y - mission.route[next][1]) <= goalRadius) next++;
    }
    return next;
  }

  // A preview visits open loops once. At run time each test yields to the UI,
  // even when an inner loop is skipped or contains only instantaneous actions.
  function* executionSteps(program, preview = false) {
    let visited = 0;
    let steps = 0;
    function* visit(sequence, prefix, repetitions) {
      if (preview && ++visited > 10000) throw new Error('Aquest programa té massa repeticions imbricades.');
      for (const [index, block] of sequence.entries()) {
        const path = [...prefix, index];
        const key = path.join('.');
        if (block.type === 'ifElse') {
          const yes = yield {block, path:key, repetitions, test:true};
          if (preview || yes) {
            if (yield* visit(block.children, [...path,0], repetitions)) return true;
          }
          if (preview || !yes) {
            if (yield* visit(block.otherwise, [...path,1], repetitions)) return true;
          }
        } else if (commands[block.type].loop) {
          const fixed = block.type === 'repeat';
          if (fixed && (!Number.isInteger(block.value) || block.value < 1 || block.value > 20)) throw new Error('El nombre de repeticions ha de ser entre 1 i 20.');
          const total = fixed ? block.value : null;
          const button = block.type === 'repeatUntilButton' ? {option:block.option, pressed:false} : null;
          for (let count = 1; !fixed || count <= total; count++) {
            const nested = [...repetitions, { path: key, count, total, button }];
            if (!fixed) {
              const found = yield { block, path: key, repetitions: nested, test: true };
              if ((block.type === 'repeatUntilObstacle' || button) && found) break;
            }
            if (yield* visit(block.children ?? [], path, nested)) return true;
            if (!fixed && preview) break;
          }
        } else {
          if (preview && ++steps > 10000) throw new Error('Aquest programa té massa passos. Redueix les repeticions.');
          yield { block, path: key, repetitions };
          if (!preview && block.type === 'endProgram') return true;
        }
      }
    }
    yield* visit(program, [], []);
  }

  function executionEntries(program) { return [...executionSteps(program, true)]; }

  function startFor(map, mission) {
    return mission?.start ?? map.start;
  }

  function initialPose(map, mission, clearStreet=false) {
    const [x, y, angle] = startFor(map, mission);
    let gates=mission?.traffic && clearStreet ? [] : mission?.gates;
    if(map.trench && mission)gates=[map.trench];
    if(map.id==='castle' && !gates?.some(g=>g.kind==='secret'))gates=[...(gates??[]),castleDoor('secret',Infinity)];
    const pickups=mission?.tasks?.some(task=>task.type==='pickup')
      ? mission.tasks.map((task,i)=>task.type==='pickup'?mission.route[i]:null) : null;
    return { x, y, angle, led: false, rightLed: false, leftWheel: 0, rightWheel: 0,
      hitWall: false, disc: map.disc ? { ...map.disc } : null, completed:0, gates, pickups,
      ...(map.pitch?{match:newMatch(mission)}:{}),
      ...(map.track?{race:{laps:0,turn:0,green:mission?.green??0,bips:0}}:{}),
      cargo:(mission?.cargo??map.cargo)?.map(d=>({...d,moved:false})) };
  }

  function kickoff([x,y]){return {x,y,radius:pitch.radius,vx:0,vy:0,roll:0};}
  function newMatch(m){
    const spot=m?.ball??[400,220];
    return {spot,ball:kickoff(spot),goals:0,own:0,attempts:0,stage:0,route:m?.route,
      keeper:m?.keeper?{x:560,y:220,radius:18}:null,limit:m?m.goals??1:Infinity};
  }
  function rolling(p){
    const b=p.match?.ball;
    return !!b && !b.net && Math.hypot(b.vx,b.vy)>.01;
  }
  function playBall(p,next,dt,entry){
    const f=next.match={...p.match},b=f.ball={...f.ball};
    const target=f.route?.[f.stage];
    if(target && Math.hypot(next.x-target[0],next.y-target[1])<=goalRadius)f.stage++;
    if(f.keeper)f.keeper={...f.keeper,y:220+44*Math.sin(next.seconds*Math.PI/1.065)};
    if(!dt)return;
    if(b.net){
      if(f.goals<f.limit && next.seconds-f.scoredAt>=.5 && Math.hypot(next.x-f.spot[0],next.y-f.spot[1])>32)
        f.ball=kickoff(f.spot);
      return;
    }
    const radius=b.radius;
    const v=Math.hypot(b.vx,b.vy),drag=Math.max(0,1-115*dt/(v||1));
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.roll+=v*dt/radius;
    b.vx*=drag;b.vy*=drag;
    // Transfer the normal component of the robot's motion. Glancing hits change the direction.
    function contact(o,r,vx=0,vy=0,kick=false){
      const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy);
      if(d>=radius+r || d<1e-8)return;
      const nx=dx/d,ny=dy/d;
      b.x=o.x+nx*(radius+r);b.y=o.y+ny*(radius+r);
      const closing=(vx-b.vx)*nx+(vy-b.vy)*ny;
      if(closing<=0)return;
      const impulse=(kick?2.45:1.72)*closing;
      b.vx+=nx*impulse;b.vy+=ny*impulse;
      if(kick && !b.hit){
        b.hit=true;f.attempts++;
        if(entry?.repetitions?.some(q=>q.total>1))f.repeated=(f.repeated??0)+1;
      }
    }
    contact(next,19,(next.x-p.x)/dt,(next.y-p.y)/dt,true);
    for(const o of next.gates??[])contact(o,o.radius);
    if(f.keeper)contact(f.keeper,f.keeper.radius,0,(f.keeper.y-p.match.keeper.y)/dt);
    for(const o of stadiumPosts)contact(o,o.radius);
    const {left,right,top,bottom,low,high}=pitch;
    if(b.y<top+radius || b.y>bottom-radius){
      b.y=Math.max(top+radius,Math.min(bottom-radius,b.y));b.vy*=-.72;
    }
    const mouth=b.y>low+radius && b.y<high-radius;
    if(mouth && (b.x>=right+radius || b.x<=left-radius)){
      b.net=b.x>=right+radius?'right':'left';b.vx=b.vy=0;
      if(b.net==='right')f.goals++;else f.own++;
      f.scoredAt=next.seconds;f.stageAtGoal=f.stage;
    }else if(!mouth && (b.x<left+radius || b.x>right-radius)){
      b.x=Math.max(left+radius,Math.min(right-radius,b.x));b.vx*=-.72;
    }
  }
  const stadiumPosts=maps.find(m=>m.pitch).walls;
  function trackOffset(x,y,t){
    return Math.hypot(x-Math.max(t.left,Math.min(x,t.right)),y-t.cy)-t.r;
  }
  function raceStep(p,next,t,block,found,follows){
    const r=next.race={...p.race};
    if((p.seconds??0)+1e-7<r.green && (p.x!==next.x || p.y!==next.y || p.angle!==next.angle))r.early=true;
    if(follows)r.auto=true;
    if(found && block.type==='followUntilObstacle')r.followStop=true;
    if(found && block.type==='untilObstacle' && next.x<420 && next.y>340)r.stopped=true;
    if(r.stopped && next.x>414 && next.x<474 && next.y<330)r.detour=true;
    if(Math.abs(trackOffset(next.x,next.y,t))>t.road){r.outside=true;r.turn=0;return;}
    // Signed angular displacement cancels reversals and short trips back across the stripe.
    const a=p.x-320,b=p.y-t.cy,c=next.x-320,d=next.y-t.cy;
    r.turn+=Math.atan2(b*c-a*d,a*c+b*d);
    if(!r.outside && a<0 && c>=0 && d>0 && r.turn>=2*Math.PI-1e-7){
      r.laps++;
      r.turn-=2*Math.PI;
      r.finish=(p.seconds??0)+(next.seconds-(p.seconds??0))*(-a)/(c-a);
    }
  }

  function detectsLine(pose, map) {
    const x = pose.x + sensorOffset * Math.cos(pose.angle);
    const y = pose.y + sensorOffset * Math.sin(pose.angle);
    const stripe=map.crossing;
    if(stripe)return Math.abs(x-stripe.x)<=stripe.width/2 && Math.abs(y-stripe.y)<=stripe.height/2;
    if(map.track)return Math.abs(trackOffset(x,y,map.track))<=map.track.half;
    return (map.lineX != null && Math.abs(x - map.lineX) <= 8) ||
      (map.lineY != null && Math.abs(y - map.lineY) <= 8);
  }

  function detectsObstacle(pose, map) {
    const obstacles = [...(map.walls ?? []), ...(map.obstacle ? [map.obstacle] : []), ...(pose.gates ?? [])];
    if(pose.match){
      if(!pose.match.ball.net)obstacles.push(pose.match.ball);
      if(pose.match.keeper)obstacles.push(pose.match.keeper);
    }
    if(map.id==='rover' && pose.disc)obstacles.push(pose.disc);
    if(pose.cargo)obstacles.push(...pose.cargo);
    for (let distance = sensorOffset; distance <= sensorOffset + 48; distance += 4) {
      const x = pose.x + distance * Math.cos(pose.angle);
      const y = pose.y + distance * Math.sin(pose.angle);
      if (obstacles.some((wall) => wall.radius ? Math.hypot(x-wall.x,y-wall.y) <= wall.radius : x >= wall.x - wall.width / 2 && x <= wall.x + wall.width / 2 &&
        y >= wall.y - wall.height / 2 && y <= wall.y + wall.height / 2)) return true;
    }
    return false;
  }

  function touchesWall(x, y, radius, map, gates) {
    const walls = map.obstacle || gates?.length ? [...(map.walls ?? []), ...(map.obstacle ? [map.obstacle] : []), ...(gates ?? [])] : map.walls ?? [];
    return walls.some((wall) => {
      if (wall.radius) return Math.hypot(x-wall.x,y-wall.y) < wall.radius + radius;
      const closestX = Math.max(wall.x - wall.width / 2, Math.min(x, wall.x + wall.width / 2));
      const closestY = Math.max(wall.y - wall.height / 2, Math.min(y, wall.y + wall.height / 2));
      return Math.hypot(x - closestX, y - closestY) < radius;
    });
  }

  // Resolve the entire chain on a copy. A blocked disc must stop the robot
  // and all the discs behind it without leaving a partial displacement.
  function pushCargo(pose,x,y,map){
    const load=pose.cargo.map(d=>({...d}));
    function push(cx,cy,r,locked,source){
      for(const d of load){
        if(d===source)continue;
        const dx=d.x-cx,dy=d.y-cy,dist=Math.hypot(dx,dy),gap=r+d.radius;
        if(dist>=gap-1e-7)continue;
        if(locked.has(d)||dist<1e-7)return false;
        const a=Math.atan2(Math.abs(dy)<1e-7?0:dy,Math.abs(dx)<1e-7?0:dx);
        d.x=cx+gap*Math.cos(a);d.y=cy+gap*Math.sin(a);d.moved=true;
        if(d.x<d.radius||d.y<d.radius||d.x>width-d.radius||d.y>height-d.radius||
          touchesWall(d.x,d.y,d.radius,map,pose.gates))return false;
        locked.add(d);
        if(!push(d.x,d.y,d.radius,locked,d))return false;
        locked.delete(d);
      }
      return true;
    }
    // Keep individual displacements smaller than a disc, even on long frames.
    const steps=Math.ceil(Math.hypot(x-pose.x,y-pose.y)/4);
    for(let i=1;i<=steps;i++){
      const u=pose.x+(x-pose.x)*i/steps,v=pose.y+(y-pose.y)*i/steps;
      if(touchesWall(u,v,19,map,pose.gates)||!push(u,v,19,new Set())||
        load.some(d=>Math.hypot(d.x-u,d.y-v)<19+d.radius-1e-7))return null;
    }
    return load;
  }

  function inBay(d,map,mission){
    const bay=map.bays[d.bay];
    return Math.hypot(d.x-bay.x,d.y-bay.y)<=(mission?.precision??bay.radius-d.radius)+1e-6;
  }

  function deliveryHint(pose,mission,map){
    if(pose.cargo.some(d=>!d.required && d.moved))return 'Has mogut un disc que havia de quedar al seu lloc. Reinicia i busca el passadís C.';
    const task=mission.tasks?.[pose.completed];
    if(task)return task.hint;
    if(mission.precision)return 'Centra el disc vermell. Ajusta la distància en centímetres.';
    if(mission.id==='disk-pair')return 'Tots dos discos han de quedar a dins. Deixa espai al primer perquè hi càpiga el segon.';
    const pending=pose.cargo.find(d=>d.required && !inBay(d,map,mission));
    return pending?'El disc '+pending.bay+' ha de quedar sencer dins del seu moll.':'Revisa el temps de la comanda.';
  }

  function duration(block, pose) {
    switch (block.type) {
      case 'distance': return block.value * pixelsPerCm / (speed * speedFactor(pose?.speedMode));
      case 'ifElse': return 0;
      case 'forward':
      case 'backward':
      case 'wait': return block.value;
      case 'left':
      case 'right': return block.value / 140;
      case 'pivot': return block.value / 70;
      case 'forever':
      case 'repeatUntilButton':
      case 'repeatUntilObstacle': return 0.02;
      case 'endProgram':
      case 'drive':
      case 'setSpeed':
      case 'stopDrive': return 0;
      case 'waitObstacle':
      case 'waitClap':
      case 'waitDoubleClap':
      case 'waitBlack':
      case 'waitWhite':
      case 'waitLight':
      case 'waitButton':
      case 'followUntilObstacle': return Infinity;
      case 'untilLine': return 6;
      case 'untilObstacle': return 6;
      case 'followLine': return block.value;
      case 'ledOn':
      case 'ledOff': return pose?.drive ? 0 : 0.24;
      default: return 0.24;
    }
  }

  function signal(entry, input) {
    if (!entry) return;
    if (input === 'clap') {
      if (['waitClap','waitDoubleClap'].includes(entry.block.type)) entry.claps = (entry.claps ?? 0) + 1;
    } else if (entry.block.type === 'waitButton') {
      entry.pressed = input === entry.block.option;
    } else {
      const button = entry.repetitions.findLast(r => r.button)?.button;
      if (button && input === button.option) button.pressed = true;
    }
  }

  function lightSide(pose) {
    if (!pose.lamp) return null;
    const side = (pose.lamp.y-pose.y)*Math.cos(pose.angle) - (pose.lamp.x-pose.x)*Math.sin(pose.angle);
    return Math.abs(side) < 1 ? null : side < 0 ? 'left' : 'right';
  }

  function inputReady(pose, block, map, entry) {
    switch (block.type) {
      case 'ifElse':
        switch (block.option) {
          case 'obstacle': return detectsObstacle(pose,map);
          case 'black': return detectsLine(pose,map);
          case 'white': return !detectsLine(pose,map);
          case 'lightLeft': return lightSide(pose) === 'left';
          case 'lightRight': return lightSide(pose) === 'right';
          default: throw new Error('Condició desconeguda.');
        }
      case 'waitBlack': return detectsLine(pose,map);
      case 'waitWhite': return !detectsLine(pose,map);
      case 'waitClap': return entry?.claps >= 1;
      case 'waitDoubleClap': return entry?.claps >= 2;
      case 'waitLight': return lightSide(pose) === block.option;
      case 'waitButton': return !!entry?.pressed;
      case 'repeatUntilButton': return !!entry?.repetitions.at(-1)?.button?.pressed;
      default: return false;
    }
  }

  function advance(pose, block, dt, map, entry) {
    let { x, y, angle, led } = pose;
    let rightLed = pose.rightLed ?? false;
    let hitWall = pose.hitWall ?? false;
    let disc = pose.disc ? { ...pose.disc } : null;
    let load=pose.cargo;
    const speedMode = block.type === 'setSpeed' ? block.option : pose.speedMode;
    const follows = block.type === 'followLine' || block.type === 'followUntilObstacle';
    if((map.pitch || (map.track && follows)) && dt>.01){
      let step;
      for(let left=dt;left>1e-9;left-=.01){
        step=advance(pose,block,Math.min(.01,left),map,entry);
        if(step.finished)break;
        pose=step.pose;
      }
      return step;
    }
    const straight = ['forward','backward','distance','untilLine','untilObstacle'].includes(block.type);
    const moves = follows || straight || ['left','right','pivot','stopDrive','endProgram'].includes(block.type);
    const drive = block.type === 'drive' ? block.option : moves ? null : pose.drive;
    const driveMode = block.type === 'drive' ? speedMode : pose.driveMode;
    const factor = speedFactor(drive ? driveMode : speedMode);
    const pivot = block.type === 'pivot' ? block.option : (drive === 'left' || drive === 'right') ? drive : null;
    const watches = ['waitObstacle', 'followUntilObstacle', 'repeatUntilObstacle', 'untilObstacle'].includes(block.type);
    const alreadyFound = watches && detectsObstacle(pose, map);
    const ready = inputReady(pose, block, map, entry);
    if (alreadyFound || ready) dt = 0;
    if (block.type === 'left' || block.type === 'right') {
      angle += (block.type === 'left' ? -1 : 1) * dt * 140 * Math.PI / 180;
    }
    if (follows) {
      angle += (detectsLine(pose, map) ? 1 : -1) * dt * (map.track?1.55:0.75) * factor;
    }
    if (pivot || drive || follows || straight) {
      const direction = block.type === 'distance' ? block.option : drive ?? block.type;
      let distance = dt * (follows ? 95 : speed) * factor * (direction === 'backward' ? -1 : 1);
      if (pivot) {
        angle += (pivot === 'left' ? -1 : 1) * dt * 70 * Math.PI / 180 * (drive ? factor : 1);
        distance = 40 * Math.sin(Math.abs(angle - pose.angle) / 2);
      }
      const heading = pivot ? (angle + pose.angle) / 2 : angle;
      x = Math.max(19, Math.min(width - 19, x + Math.cos(heading) * distance));
      y = Math.max(19, Math.min(height - 19, y + Math.sin(heading) * distance));
      const keeper=pose.match?.keeper;
      if (touchesWall(x, y, 19, map, pose.gates) || (keeper && Math.hypot(x-keeper.x,y-keeper.y)<37)) {
        x = pose.x;
        y = pose.y;
        hitWall = true;
      } else if (load) {
        const pushed=pushCargo(pose,x,y,map);
        if(pushed)load=pushed;
        else{x=pose.x;y=pose.y;hitWall=true;}
      } else if (disc && Math.hypot(x - disc.x, y - disc.y) < 19 + disc.radius) {
        // Only transfer the motion beyond contact, along the normal to the rover.
        const rover=map.id==='rover';
        const a=Math.atan2(disc.y-y,disc.x-x);
        const nextX = rover ? x+(19+disc.radius)*Math.cos(a) : disc.x + x - pose.x;
        const nextY = rover ? y+(19+disc.radius)*Math.sin(a) : disc.y + y - pose.y;
        if (nextX < disc.radius || nextX > width - disc.radius ||
          nextY < disc.radius || nextY > height - disc.radius || touchesWall(nextX, nextY, disc.radius, map, pose.gates)) {
          x = pose.x;
          y = pose.y;
          if(rover)hitWall=true;
        } else {
          if(rover){
            disc.angle=a;
            disc.roll+=Math.hypot(nextX-disc.x,nextY-disc.y)/6;
          }
          disc.x = nextX;
          disc.y = nextY;
        }
      }
    }
    if (block.type === 'ledOn' || block.type === 'ledOff') {
      const target = block.target ?? 'left';
      if (target === 'left' || target === 'both') led = block.type === 'ledOn';
      if (target === 'right' || target === 'both') rightLed = block.type === 'ledOn';
    }
    const rotation = angle - pose.angle;
    const distance = pivot ? Math.abs(rotation) * 20 : (x - pose.x) * Math.cos(pose.angle) + (y - pose.y) * Math.sin(pose.angle);
    const leftWheel = (pose.leftWheel ?? 0) + (distance + rotation * 20) / 10;
    const rightWheel = (pose.rightWheel ?? 0) + (distance - rotation * 20) / 10;
    const next = { x, y, angle, led, rightLed, leftWheel, rightWheel, hitWall, disc, drive, driveMode, speedMode,
      seconds: (pose.seconds ?? 0) + dt, lamp:pose.lamp, checks:pose.checks ?? 0,
      completed:pose.completed, gates:pose.gates, decision:pose.decision, pickups:pose.pickups, opened:pose.opened,cargo:load };
    if(map.trench && pose.craneAt!=null)next.craneAt=pose.craneAt;
    if(next.craneAt!=null && next.seconds-next.craneAt>=1-1e-8 && next.gates?.length){
      next.gates=[];
    }
    const pickup=next.pickups?.[next.completed];
    if(pickup && Math.hypot(x-pickup[0],y-pickup[1])<=goalRadius)completeStation(next);
    if(map.pitch)playBall(pose,next,dt,entry);
    const found = watches && (alreadyFound || detectsObstacle(next, map));
    if(map.pitch && found && block.type==='untilObstacle' && !next.match.ball.hit &&
       Math.hypot(next.match.ball.x-next.x,next.match.ball.y-next.y)<=sensorOffset+48+pitch.radius)
      next.match.aimed=true;
    if(map.track)raceStep(pose,next,map.track,block,found,follows);
    next.sensorStop = found || (!!pose.sensorStop && !drive && (!moves || block.type === 'stopDrive'));
    next.followed = pose.followed || (follows && detectsLine(next, map));
    if (map.id === 'mars') {
      next.samples = pose.samples ?? 0;
      const mineral = mineralRoute[next.samples];
      if (mineral && block.type === 'beep' && Math.hypot(x-mineral[0],y-mineral[1]) <= goalRadius) next.samples++;
    }
    return { pose: next, finished: (block.type === 'untilLine' && detectsLine(next, map)) ||
      found || ready || inputReady(next, block, map, entry) };
  }

  function completeStation(pose) {
    pose.completed++;
    pose.decision = null;
    if (pose.gates) {
      for (const gate of pose.gates) {
        if (gate.kind && gate.unlock===pose.completed) pose.opened={...pose.opened,[gate.kind]:pose.seconds};
      }
      pose.gates = pose.gates.filter(gate => gate.unlock > pose.completed);
    }
  }

  function delivered(pose,map){
    return !!pose.disc && Math.hypot(pose.disc.x-map.target.x,pose.disc.y-map.target.y)<=map.target.radius-pose.disc.radius;
  }

  function checkStation(pose, mission, entry, finished) {
    const task = mission.tasks[pose.completed];
    if (!task) return;
    const [x,y] = task.atEnd ?? mission.route[pose.completed];
    const inside = Math.hypot(pose.x-x,pose.y-y) <= (mission.tolerance ?? goalRadius) + 1e-6;
    const {block,path} = entry;
    if(task.type==='unload'){
      const site=maps.find(m=>m.id===mission.map);
      if(pose.cargo.every(d=>inBay(d,site,mission)))completeStation(pose);
      return;
    }
    if(task.type==='deliver'){
      if(delivered(pose,maps.find(m=>m.id===mission.map)))completeStation(pose);
      return;
    }
    if((task.type==='untilObstacle'||task.type==='untilLine'||task.type==='waitLight') && !finished)return;
    if(task.inRepeat && !entry.repetitions.some(r=>r.total>1))return;
    if (task.obstacle !== undefined && block.type === 'ifElse' && block.option === 'obstacle') {
      const testHere=task.testAt ? Math.hypot(pose.x-task.testAt[0],pose.y-task.testAt[1]) <= goalRadius : inside;
      pose.decision = testHere && task.obstacle === finished ? path + (finished ? '.0.' : '.1.') : null;
    }
    if (!inside || (task.type !== 'park' && task.type !== block.type)) return;
    if (task.option && block.option !== task.option) return;
    if (task.obstacle !== undefined && (!pose.decision || !path.startsWith(pose.decision))) return;
    if (task.type === 'ledOn' && !(pose.led && pose.rightLed)) return;
    if (mission.map==='tipping' && task.type==='ledOn')pose.craneAt=pose.seconds??0;
    completeStation(pose);
  }

  function recordStep(pose, mission, entry, finished) {
    if(mission?.traffic){
      const blocked=!!pose.gates.length;
      const {block,path}=entry;
      if(block.type==='ifElse' && block.option==='obstacle' && finished===blocked &&
         Math.hypot(pose.x-320,pose.y-220)<5 && Math.cos(pose.angle)>.99)
        pose.decision=path+(blocked?'.0.':'.1.');
      const [x,y]=blocked?[320,60]:[560,220];
      if(pose.decision && path.startsWith(pose.decision) && Math.hypot(pose.x-x,pose.y-y)<=goalRadius)pose.completed=1;
    }
    if(mission?.id==='spin-pit' && entry.block.type==='ledOn' && pose.led && pose.rightLed &&
       Math.hypot(pose.x-320,pose.y-261)<=goalRadius)pose.race.serviced=true;
    if(mission?.id==='spin-gp' && entry.block.type==='beep' && entry.repetitions.some(r=>r.total>1) &&
       pose.race.laps===pose.race.bips+1 && Math.hypot(pose.x-320,pose.y-372)<=27)pose.race.bips++;
    if (mission?.tasks) checkStation(pose,mission,entry,finished);
    const check = mission?.checks?.[pose.checks];
    const {block} = entry;
    if (!check || check.type !== block.type || (entry.test && !finished)) return;
    if (check.option && check.option !== block.option) return;
    if (check.value !== undefined && block.value !== check.value) return;
    if (check.turn && !entry.repetitions.some(r=>r.total===3 && r.count===check.turn)) return;
    if (check.turn && block.type==='beep' && !(pose.led && pose.rightLed)) return;
    if (check.target && check.target !== (block.target ?? 'left')) return;
    if (check.at && Math.hypot(pose.x-check.at[0],pose.y-check.at[1]) > 5) return;
    if (check.dark && (pose.led || pose.rightLed)) return;
    if (check.moving && pose.drive !== 'forward') return;
    if (check.inRoundLoop && !entry.repetitions.some(r => r.button?.option === 'round')) return;
    pose.checks++;
  }

  function succeeds(pose, mission, map, trail = []) {
    if (!mission) return false;
    if(map.track){
      const r=pose.race;
      if(r.early || (mission.onTrack && r.outside) || (mission.battery && pose.seconds>mission.battery))return false;
      if(mission.laps)return r.laps===mission.laps && Math.hypot(pose.x-320,pose.y-372)<=27 &&
        (mission.id!=='spin-gp'||r.bips===2);
      if(Math.hypot(pose.x-mission.goal[0],pose.y-mission.goal[1])>goalRadius)return false;
      switch(mission.id){
        case 'spin-bend':return !r.auto;
        case 'spin-follow':return !!r.followStop && pose.sensorStop;
        case 'spin-pit':return !!r.serviced && !!pose.led && !!pose.rightLed;
        case 'spin-rescue':return !!r.detour;
        default:return true;
      }
    }
    if(map.pitch){
      const f=pose.match;
      if(mission.id==='pitching-low')return f.attempts>0;
      if(mission.penalty&&!f.aimed)return false;
      if(mission.route && (f.stageAtGoal!==mission.route.length || pose.hitWall))return false;
      if(mission.goals && (f.repeated??0)<mission.goals)return false;
      return f.goals===(mission.goals??1) && !f.own && (!mission.battery || pose.seconds<=mission.battery);
    }
    if(mission.traffic && !pose.completed)return false;
    if(mission.id==='slapshot-crossing' && !detectsLine(pose,map))return false;
    if (mission.trace && mission.tolerance) {
      const {next,off}=drawingProgress([...trail,pose],mission);
      return !off && next===mission.route.length;
    }
    if(mission.cargo){
      if(!pose.cargo.every(d=>d.required?inBay(d,map,mission):!d.moved))return false;
      if(!mission.tasks || !map.trench)return pose.completed===(mission.tasks?.length??0) && (!mission.battery || pose.seconds<=mission.battery);
    }
    if (mission.avoidWalls && pose.hitWall) return false;
    if (mission.discGoal && !delivered(pose,map))return false;
    if (mission.id==='rover-dock' && pose.disc.roll>1e-6)return false;
    if (mission.requireSensor && !(pose.sensorStop && detectsObstacle(pose,map))) return false;
    if (mission.bothLeds && !(pose.led && pose.rightLed)) return false;
    if (mission.tasks) {
      const [x,y] = mission.route.at(-1);
      return pose.completed === mission.tasks.length && (!mission.battery || pose.seconds <= mission.battery) &&
        (mission.tasks.at(-1).type==='deliver' || Math.hypot(pose.x-x,pose.y-y) <= (mission.tolerance ?? goalRadius) + 1e-6);
    }
    if (mission.checks) {
      if (pose.checks !== mission.checks.length) return false;
      if (mission.id === 'round-trip') return Math.hypot(pose.x-126,pose.y-330)<=5;
      if (mission.id === 'rescue-signal') return !pose.led && !pose.rightLed;
      if (mission.id === 'crossing') return pose.x > map.lineX-8 && pose.x < map.lineX+20 && !detectsLine(pose,map);
      if (!mission.goal) return true;
    }
    if (mission.id === 'line-stop') return !!pose.followed && !pose.hitWall;
    if (['maze','coral','rover'].includes(mission.map) && mission.route) {
      const [x,y] = mission.route.at(-1);
      if (Math.hypot(pose.x-x,pose.y-y) > goalRadius) return false;
    }
    if (mission.battery && (pose.seconds > mission.battery || Math.hypot(pose.x-mission.route.at(-1)[0],pose.y-mission.route.at(-1)[1])>goalRadius)) return false;
    if (mission.sensorFinish && (!pose.sensorStop || !detectsObstacle(pose,map) || Math.hypot(pose.x-mineralRoute.at(-1)[0],pose.y-mineralRoute.at(-1)[1])>goalRadius)) return false;
    if (mission.discGoal) return true;
    if (mission.route) {
      return routeProgress([...trail, pose], mission) === mission.route.length;
    }
    if (mission.id === 'line') return detectsLine(pose, map);
    if (mission.id === 'obstacle') return detectsObstacle(pose, map);
    return Math.hypot(pose.x - mission.goal[0], pose.y - mission.goal[1]) <= goalRadius;
  }

  function example(mission) {
    if (mission?.id === 'line') return [{ type: 'untilLine' }, { type: 'ledOn' }];
    if (mission?.id === 'follow') return [{ type: 'followLine', value: 4 }, { type: 'beep' }];
    if (mission?.id === 'obstacle') return [{ type: 'untilObstacle' }, { type: 'beep' }];
    return [{ type: 'forward', value: 2 }, { type: 'left', value: 90 }, { type: 'forward', value: 1.5 }];
  }

  const model = { maps, missions, rolling, boards, boardFor, missionsFor, missionById, drawingProgress, families, commands, width, height, goalRadius, pixelsPerCm, mazeLevels, randomMaze, executionEntries, executionSteps, startFor, initialPose, detectsLine, detectsObstacle, delivered, inBay, deliveryHint, themeFor, routeProgress, duration, advance, signal, lightSide, recordStep, succeeds, example };
  if (typeof module !== 'undefined') module.exports = model;
  else window.robotModel = model;
})();
