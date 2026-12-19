'use strict';
// Punt 3 de la Fitxa. Els índexs de cada bloc corresponen al catàleg oficial
// de la matèria, mai a l'ordre dels sabers d'un projecte importat.
const FitxaSabersESO=(()=>{
  const sheets=[...catalegESO,...catalegReligioESO];
  const concepts=new Map(), summaries=new Map();
  const key=entries=>entries.map(e=>e.id).sort((a,b)=>a-b).join(',');
  // Paraules comunes al resum i a cada concepte per mantenir el focus
  // quan el docent modifica una selecció. Mai no afegim sabers desmarcats.
  const roots=text=>new Set((text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9]{4,}/g)||[]).map(w=>w.slice(0,5)));
  function register(name,labels,sets){
    const sheet=sheets.find(c=>c.sheet===name);
    if(!sheet||sheet.sab.length!==labels.length)return;
    const entries=sheet.sab.map((text,i)=>{
      if(!concepts.has(text))concepts.set(text,{id:concepts.size,label:labels[i]});
      return concepts.get(text);
    });
    for(const [ids,value] of Object.entries(sets)){
      const [line,title]=Array.isArray(value)?value:[value];
      const terms=ids.split(',').map(i=>entries[i]);
      const words=roots(line);
      const scores=new Map(terms.map(t=>[t.id,[...roots(t.label)].filter(w=>words.has(w)).length]));
      summaries.set(key(terms),{line,title,scores});
    }
  }

  register('CAT I CAST 1i2',[
    'llengües del nostre entorn',  // 0
    'origen de les llengües d’Espanya',  // 1
    'llengües de signes',  // 2
    'varietats dialectals',  // 3
    'comparació de llengües',  // 4
    'prejudicis lingüístics',  // 5
    'llengües del nostre entorn',  // 6
    'registres i intencions del missatge',  // 7
    'registres i intencions del missatge',  // 8
    'registres i intencions del missatge',  // 9
    'tipus de textos',  // 10
    'comprensió de missatges orals',  // 11
    'conversa i escolta activa',  // 12
    'redacció i revisió de textos',  // 13
    'comprensió lectora',  // 14
    'connectors i cohesió del text',  // 15
    'correcció ortogràfica',  // 16
    'connectors i cohesió del text',  // 17
    'signes de puntuació',  // 18
    'cerca de fonts fiables',  // 19
    'tria personal de lectures',  // 20
    'diversitat d’obres i autors',  // 21
    'activitats literàries',  // 22
    'gustos lectors',  // 23
    'opinions sobre les lectures',  // 24
    'vincles entre llibres i vivències',  // 25
    'recomanacions de llibres',  // 26
    'obres literàries de referència',  // 27
    'interpretació compartida de lectures',  // 28
    'elements dels gèneres literaris',  // 29
    'relacions entre obres',  // 30
    'regles de la llengua',  // 31
    'diferències entre parla i escriptura',  // 32
    'com s’organitza la llengua',  // 33
    'classes de paraules i funcions',  // 34
    'estructura de l’oració',  // 35
    'formació de paraules',  // 36
    'ús de diccionaris i gramàtiques',  // 37
  ],{
    '0,1,5,6,23':'Llengües del nostre entorn, origen i prejudicis que les envolten.',
    '7,8,9,10,14,25,31,32':['Tipus de textos, intenció del missatge i diferències entre parlar i escriure.','Com canvia una notícia quan l’expliquem de viva veu?'],
    '3,12,13,15,16,17,18,26,32':'De la conversa al text escrit amb connectors, ortografia i puntuació.',
    '21,22,23,25,26':'Tria de llibres, gustos personals i recomanacions de lectura.',
    '5,27,28,29,30':'Gèneres literaris, interpretació i comparació d’obres.',
    '32,33,34,36':'Classes de paraules, com es formen i quina funció fan.',
    '0,1,2,3,4,5,6':'Llengües, dialectes, llengües de signes i prejudicis lingüístics.',
    '7,9,10,15':['Tipus de textos, registres i connectors per ordenar les idees.','Com ordenem les idees perquè ens entenguin?'],
    '12,13,15,16,17,18,19,27,32':'Cerca de fonts fiables, redacció, ortografia i puntuació.',
    '20,24,27,28,29,30':'Lectura compartida, elements dels gèneres literaris i comparació d’obres.',
    '5,11,15,16,19,32,34,35,36,37':['Estructura de l’oració, formació de paraules i ús del diccionari.','Com revisem el vocabulari i les frases de la revista escolar?'],
    '7,8,9,10,11,12,13,14,15,16,17,18,19':'Comprensió oral i escrita, cerca de fonts i revisió de textos.',
    '20,21,22,23,24,25,26,27,28,29,30':'Tria, interpretació i recomanació d’obres literàries.',
    '31,32,33,34,35,36,37':'Classes de paraules, funcions dins l’oració i ús dels diccionaris.'
  });

  register('CAT I CAST 3i4',[
    'llengües del nostre entorn',  // 0
    'història de les llengües',  // 1
    'comparació de llengües',  // 2
    'varietats dialectals',  // 3
    'prejudicis lingüístics',  // 4
    'drets lingüístics',  // 5
    'registres i intencions del missatge',  // 6
    'tipus de textos',  // 7
    'conversa i escolta activa',  // 8
    'comprensió de missatges orals',  // 9
    'preparació d’exposicions orals',  // 10
    'comprensió lectora',  // 11
    'redacció i revisió de textos',  // 12
    'cerca de fonts fiables',  // 13
    'connectors i cohesió del text',  // 14
    'correcció ortogràfica',  // 15
    'signes de puntuació',  // 16
    'tria personal de lectures',  // 17
    'diversitat d’obres i autors',  // 18
    'activitats literàries',  // 19
    'gustos lectors',  // 20
    'opinions sobre les lectures',  // 21
    'vincles entre llibres i vivències',  // 22
    'recomanacions de llibres',  // 23
    'obres literàries de referència',  // 24
    'interpretació compartida de lectures',  // 25
    'elements dels gèneres literaris',  // 26
    'context històric de les obres',  // 27
    'relacions entre obres',  // 28
    'interpretació de fragments',  // 29
    'recerca sobre les lectures',  // 30
    'lectura en veu alta i recitació',  // 31
    'creació literària',  // 32
    'regles de la llengua',  // 33
    'diferències entre parla i escriptura',  // 34
    'com s’organitza la llengua',  // 35
    'classes de paraules i funcions',  // 36
    'estructura de l’oració',  // 37
    'formació de paraules',  // 38
    'ús de diccionaris i gramàtiques',  // 39
  ],{
    '1,2,4,10':['Història de les llengües, trets comuns i prejudicis lingüístics.','Com han canviat les llengües que parlem?'],
    '6,7,10,12,20,28,34':['Preparació de textos orals i escrits segons el públic i la intenció.','Com presentem una mateixa història en un article i en un pòdcast?'],
    '2,14,15,16,17,18,38,39':'Vocabulari, connectors, ortografia i puntuació dels textos.',
    '17,19,20,21,22,23':'Gustos lectors, experiències personals i recomanacions de llibres.',
    '17,26,27,28,29,30,31,32':'Context de les obres, lectura expressiva i creació literària.',
    '14,33,34,35,36,37,38,39':'Estructura de l’oració, connectors i formació de paraules.',
    '0,2,4,5,10,14':'Llengües de l’entorn, drets lingüístics i prejudicis.',
    '6,7,26,28,34':['Gèneres, registres i diferències entre la llengua oral i l’escrita.','Com adaptem un relat escrit per explicar-lo en públic?'],
    '2,10,14,15,16,18,36,38':['Classes de paraules, connectors i puntuació per organitzar el text.','Com donem coherència a una crònica?'],
    '18,19,20,22,23,33':'Tria de lectures, activitats literàries i recomanacions.',
    '24,26,27,28,29,30,31,32':'Patrimoni literari, context històric i escriptura a partir de models.',
    '9,34,35,36,37,38,39':['Funcions sintàctiques, formació de paraules i ús dels diccionaris.','Què ens ajuda a corregir una frase ambigua?'],
    '0,1,2,3,4,5,6,7':'Història, varietats i drets de les llengües del nostre entorn.',
    '8,9,10,11,12,13,14,15,16':'Conversa, cerca de fonts i preparació de textos orals i escrits.',
    '17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32':'Tria de lectures, interpretació d’obres i creació literària.',
    '33,34,35,36,37,38,39':'Gramàtica de l’oració, vocabulari i ús de diccionaris.'
  });

  register('LL.ESTR 1i2',[
    'registres i intencions del missatge',  // 0
    'tipus de textos',  // 1
    'confiança per parlar',  // 2
    'resums i debats orals',  // 3
    'comprensió i creació de textos',  // 4
    'eines de comunicació',  // 5
    'expressions quotidianes',  // 6
    'autoria de les fonts',  // 7
    'cerca d’informació',  // 8
    'torns de paraula',  // 9
    'construcció de frases',  // 10
    'vocabulari quotidià',  // 11
    'pronunciació i entonació',  // 12
    'ortografia',  // 13
    'tria personal de lectures',  // 14
    'diversitat d’obres i autors',  // 15
    'gustos lectors',  // 16
    'opinions sobre les lectures',  // 17
    'vincles entre llibres i vivències',  // 18
    'recomanacions de llibres',  // 19
    'mediació en situacions quotidianes',  // 20
    'estratègies per fer-se entendre',  // 21
    'organització del vocabulari',  // 22
    'avaluació del propi progrés',  // 23
    'gramàtica i vocabulari',  // 24
    'comparació de llengües',  // 25
  ],{
    '2,5,6,11,21,22,25':['Expressions quotidianes, vocabulari i recursos per fer-se entendre.','Com ens fem entendre quan ens falten paraules?'],
    '0,1,6':'Tipus de textos i expressions segons la situació i el destinatari.',
    '2,3,4,5,6,7,8,9,13,21':['Resums, debats i cerca d’informació amb respecte per l’autoria.','Com preparem un debat amb fonts fiables?'],
    '9,10,11,12,13,20':['Construcció de frases, vocabulari, pronunciació i ortografia.','Com expliquem un missatge a qui no l’ha entès?'],
    '1,8,14,16,17,18,19':'Opinions i recomanacions de lectura a partir de vivències personals.',
    '0,17,21,22,23,24':['Expressió d’opinions, vocabulari i revisió del propi progrés.','Com podem expressar millor una opinió?'],
    '5,6,11,21,22,25':['Vocabulari quotidià i semblances entre llengües per fer-se entendre.','Quines paraules reconeixem en altres llengües?'],
    '0,2,3,4,5,6,7,8,9':['Preparació de missatges, cerca de fonts i torns de paraula.','Com preparem una conversa a partir de fonts fiables?'],
    '6,10,11,12,13,20':['Frases d’ús quotidià, pronunciació i mediació entre persones.','Com ajudem algú a entendre unes indicacions?'],
    '1,7,14,16,17,19':'Gustos lectors, autoria i recomanacions de llibres.',
    '3,6,10,12,20,21,22,23,24,25':['Pronunciació, gramàtica i estratègies per explicar una idea a algú.','Com expliquem una idea de dues maneres?'],
    '0,1,2,3,4,5,6,7,8':'Comprensió de missatges, debats i ús de fonts fiables.',
    '9,10,11,12,13':['Vocabulari, estructura de les frases, pronunciació i ortografia.','Com fem que una frase soni natural?'],
    '14,15,16,17,18,19':'Tria de lectures, experiències personals i recomanacions.',
    '20,21,22,23,24,25':['Mediació, comparació de llengües i avaluació del propi progrés.','Quines estratègies ens ajuden a aprendre una altra llengua?']
  });

  register('LL.ESTR 3i4',[
    'comunicació entre cultures',  // 0
    'intercanvis lingüístics',  // 1
    'costums i vida quotidiana',  // 2
    'diversitat cultural',  // 3
    'registres i intencions del missatge',  // 4
    'tipus de textos',  // 5
    'confiança per parlar',  // 6
    'pronunciació i entonació',  // 7
    'comprensió i creació de textos',  // 8
    'eines de comunicació',  // 9
    'expressions quotidianes',  // 10
    'autoria de les fonts',  // 11
    'cerca d’informació',  // 12
    'torns de paraula',  // 13
    'construcció de frases',  // 14
    'vocabulari quotidià',  // 15
    'ortografia',  // 16
    'tria personal de lectures',  // 17
    'diversitat d’obres i autors',  // 18
    'gustos lectors',  // 19
    'opinions sobre les lectures',  // 20
    'vincles entre llibres i vivències',  // 21
    'recomanacions de llibres',  // 22
    'mediació en situacions quotidianes',  // 23
    'estratègies per fer-se entendre',  // 24
    'organització del vocabulari',  // 25
    'avaluació del propi progrés',  // 26
    'gramàtica i vocabulari',  // 27
    'comparació de llengües',  // 28
  ],{
    '0,1,2,3,4,5,8,10,22,23,28':['Intercanvis entre cultures i recursos per facilitar la comunicació.','Com acollim algú que parla una altra llengua?'],
    '4,5,10':'Tipus de textos i expressions segons la situació i el destinatari.',
    '1,4,5,6,8,9,10,11,12,13,24':['Cerca de fonts, preparació de missatges i torns de paraula.','Com organitzem un debat amb fonts fiables?'],
    '5,6,7,10,13,14,15,16':['Vocabulari, estructura de les frases, pronunciació i ortografia.','Com preparem el guió i la locució d’un anunci?'],
    '5,6,10,14,17,19,20,21,22':'Gustos personals, opinions i recomanacions de lectura.',
    '6,8,23,24,25,27,28':['Mediació, gramàtica i comparació de llengües.','Com expliquem una idea quan ens falta vocabulari?'],
    '0,1,2,3,4,10,14,22,23,28':['Costums de diferents cultures i estratègies per entendre’s.','Com evitem malentesos en un intercanvi cultural?'],
    '4,5,9,10':'Expressions i eines de comunicació segons la situació.',
    '4,5,6,8,9,10,11,12,15,16,24,26':'Cerca de fonts, vocabulari i revisió dels textos propis.',
    '0,1,4,7,8,9,10,14,15,16,20,27,28':['Pronunciació, vocabulari i escriptura en intercanvis entre cultures.','Com presentem el nostre dia a dia a un grup d’un altre país?'],
    '4,8,23,24,25,27,28':['Maneres d’explicar una idea amb el vocabulari de diferents llengües.','Com fem de pont entre dues llengües?'],
    '0,1,2,3,4,5':['Costums, intercanvis culturals i formes de comunicació.','Com canvien les salutacions segons la cultura?'],
    '6,7,8,9,10,11,12':['Pronunciació, creació de textos i cerca de fonts fiables.','Com preparem una presentació a partir de fonts fiables?'],
    '7,13,14,15,16,17,18,19,20,21,22':['Vocabulari, lectura i recomanació de llibres.','Com recomanem una lectura a la classe?'],
    '23,24,25,26,27,28':['Mediació, comparació de llengües i avaluació del propi progrés.','Com sabem si hem millorat a l’hora de fer-nos entendre?']
  });

  register('2a LL.ESTR',[
    'comunicació entre cultures',  // 0
    'intercanvis lingüístics',  // 1
    'costums i vida quotidiana',  // 2
    'diversitat cultural',  // 3
    'registres i intencions del missatge',  // 4
    'tipus de textos',  // 5
    'confiança per parlar',  // 6
    'comprensió i creació de textos',  // 7
    'ritme i repetició',  // 8
    'eines de comunicació',  // 9
    'expressions quotidianes',  // 10
    'autoria de les fonts',  // 11
    'cerca d’informació',  // 12
    'torns de paraula',  // 13
    'construcció de frases',  // 14
    'vocabulari quotidià',  // 15
    'pronunciació i entonació',  // 16
    'ortografia',  // 17
    'tria personal de lectures',  // 18
    'diversitat d’obres i autors',  // 19
    'gustos lectors',  // 20
    'opinions sobre les lectures',  // 21
    'vincles entre llibres i vivències',  // 22
    'recomanacions de llibres',  // 23
    'mediació en situacions quotidianes',  // 24
    'estratègies per fer-se entendre',  // 25
    'organització del vocabulari',  // 26
    'avaluació del propi progrés',  // 27
    'gramàtica i vocabulari',  // 28
    'comparació de llengües',  // 29
  ],{
    '0,1,2,3,6,10,25,29':['Costums i expressions per comunicar-se amb persones d’altres cultures.','Com ens presentem en una trobada internacional?'],
    '4,5,10':'Tipus de textos i expressions segons la situació i el destinatari.',
    '6,7,9,10,11,12,13,15,17,25':['Cerca de fonts, vocabulari, torns de paraula i ortografia.','Com preparem una entrevista a partir de fonts fiables?'],
    '1,13,14,15,16,17,24':['Intercanvis, pronunciació i frases per facilitar la conversa.','Com ajudem algú a participar en una conversa?'],
    '5,12,18,20,21,22,23':'Gustos personals, opinions i recomanacions de lectura.',
    '4,21,25,26,27,28':['Vocabulari i gramàtica per expressar opinions i revisar el propi progrés.','Com expressem una opinió amb més precisió?'],
    '0,1,2,3,9,10,29':['Expressions quotidianes, diversitat cultural i comparació de llengües.','Com saludem i demanem ajuda en altres llengües?'],
    '4,6,7,9,10,11,12,13,24':['Cerca de fonts, torns de paraula i mediació en situacions quotidianes.','Com expliquem una notícia a qui no l’ha entesa?'],
    '2,10,14,15,16,17,24':['Costums, vocabulari i pronunciació en situacions quotidianes.','Com expliquem els nostres costums a algú de fora?'],
    '5,8,11,18,20,21,23':'Ritme, lectura i recomanació de llibres.',
    '7,10,14,16,24,25,26,27,28,29':['Pronunciació, gramàtica i estratègies per fer-se entendre.','Com podem dir el mateix d’una altra manera?'],
    '0,1,2,3,4,5,7,8,9,10,16,29':['Ritme i pronunciació en intercanvis entre cultures.','Quin paper tenen el ritme i la pronunciació en una conversa?'],
    '4,5,10,28':'Tipus de textos, expressions i gramàtica segons la situació.',
    '1,2,4,5,6,7,8,9,10,11,12,13':['Intercanvis culturals, repetició i torns de paraula.','Com preparem una conversa amb una altra escola?'],
    '5,10,13,14,15,16,17':['Vocabulari, estructura de les frases, pronunciació i ortografia.','Com passem del diàleg escrit a la conversa?'],
    '5,10,14,18,20,21,22,23':'Expressions per compartir lectures i recomanar llibres.',
    '4,7,13,20,25,26,28,29':['Comparació de llengües i recursos per mantenir una conversa.','Com mantenim una conversa quan ens falta vocabulari?'],
    '0,1,2,3,4,8,9,14,16,29':['Costums, pronunciació i ritme en diferents llengües.','Com canvia el ritme d’una frase entre llengües?'],
    '4,5,9,10':'Expressions i eines de comunicació segons la situació.',
    '0,1,4,5,6,7,9,10,11,12,17,27,29':['Intercanvis culturals, cerca de fonts i revisió de l’ortografia.','Com revisem un missatge per a un intercanvi escolar?'],
    '0,1,4,7,10,14,15,16,17,29':['Vocabulari, pronunciació i escriptura en intercanvis entre cultures.','Com ens presentem per escrit i de viva veu?'],
    '4,7,10,12,24,26,28,29':['Cerca d’informació i recursos per explicar una idea en altres llengües.','Com expliquem en una altra llengua allò que hem investigat?'],
    '0,1,2,3,4,5':['Costums, intercanvis culturals i formes de comunicació.','Com ens comuniquem en cultures diferents?'],
    '6,7,8,9,10,11,12':['Creació de missatges, ritme i ús de fonts fiables.','Com preparem un missatge oral amb fonts fiables?'],
    '13,14,15,16,17,18,19,20,21,22,23':['Vocabulari, lectura i recomanació de llibres.','Com recomanem un llibre en una altra llengua?'],
    '24,25,26,27,28,29':['Mediació, comparació de llengües i avaluació del propi progrés.','Com ens ajuda el que ja sabem d’altres llengües?']
  });

  register('BIO I GEO 1r-3r',[
    'preguntes i hipòtesis',  // 0
    'eines digitals de recerca',  // 1
    'fonts científiques fiables',  // 2
    'disseny d’experiments',  // 3
    'maquetes i models',  // 4
    'observació i recollida de dades',  // 5
    'estadística dels resultats',  // 6
    'protagonistes de la ciència',  // 7
    'roques i minerals',  // 8
    'classificació de les roques',  // 9
    'minerals i roques de l’entorn',  // 10
    'usos quotidians dels minerals',  // 11
    'capes de la Terra',  // 12
    'la cèl·lula com a unitat de vida',  // 13
    'cèl·lules amb nucli i sense',  // 14
    'cèl·lules animals i vegetals',  // 15
    'funció del material genètic',  // 16
    'ús del microscopi',  // 17
    'classificació dels éssers vius',  // 18
    'identificació d’espècies',  // 19
    'relacions dins dels ecosistemes',  // 20
    'conservació de la biodiversitat',  // 21
    'funcions de l’aire i l’aigua',  // 22
    'interaccions entre els sistemes terrestres',  // 23
    'causes del canvi climàtic',  // 24
    'hàbits sostenibles',  // 25
    'necessitats vitals del cos humà',  // 26
    'òrgans i aparells del cos',  // 27
    'problemes de salut',  // 28
    'alimentació saludable',  // 29
    'sexe i identitat de gènere',  // 30
    'prevenció d’infeccions i embarassos',  // 31
    'relacions afectives i sexualitat',  // 32
    'riscos del consum de drogues',  // 33
    'hàbits de salut física i mental',  // 34
    'factors que afecten la salut',  // 35
    'malalties i símptomes',  // 36
    'ús dels medicaments',  // 37
    'malalties infeccioses',  // 38
    'defenses del cos',  // 39
    'vacunació',  // 40
    'donació i trasplantament d’òrgans',  // 41
  ],{
    '0,1,2,3,4':'Preguntes científiques, fonts fiables i disseny d’experiments i models.',
    '0,4,5,6,7,20':'Observació dels ecosistemes, recollida de dades i anàlisi dels resultats.',
    '18,19':'Trets dels éssers vius i identificació de les espècies de l’entorn.',
    '21,22,23,24,25':'Funcions de l’aire i l’aigua, canvi climàtic i protecció dels ecosistemes.',
    '13,14,15,16,17':'Tipus de cèl·lules, material genètic i observació al microscopi.',
    '8,9,10,12,18':'Capes de la Terra, minerals i classificació de les roques de l’entorn.',
    '0,1,2,3,4,6,7,22,24':['Recerca sobre l’atmosfera, l’aigua i les causes del canvi climàtic.','Com investiguem els efectes del canvi climàtic sobre l’aigua?'],
    '18':'Característiques dels éssers vius i classificació de les espècies.',
    '20,21,22,23,24,25':'Relacions dins dels ecosistemes, canvi climàtic i hàbits sostenibles.',
    '7,20,22,26,30,31,35,36,38,39,41':['Necessitats del cos, salut sexual, infeccions i defenses de l’organisme.','Com es defensa el cos davant les infeccions?'],
    '13,14,15,16':'Tipus de cèl·lules i funció del material genètic.',
    '9,21,25':['Classificació de les roques, conservació de la natura i hàbits sostenibles.','Com podem aprofitar les roques sense malmetre el paisatge?'],
    '0,1,2,3,4,5,6,7,8,9,10,11,12':['Recerca científica, estructura de la Terra i identificació de roques i minerals.','Què ens diu una mostra de roca sobre la Terra?'],
    '13,14,15,16,17,18,19':'Observació de cèl·lules i classificació dels éssers vius.',
    '20,21,22,23,24,25,26,27,28':'Ecosistemes, canvi climàtic i funcionament del cos humà.',
    '29,30,31,32,33,34,35,36,37,38,39,40,41':['Alimentació, sexualitat, hàbits saludables i prevenció de malalties.','Quines decisions quotidianes protegeixen la nostra salut?']
  });

  register('BIO I GEO 4t',[
    'preguntes i hipòtesis',  // 0
    'eines digitals de recerca',  // 1
    'fonts científiques fiables',  // 2
    'control de variables',  // 3
    'disseny d’experiments',  // 4
    'maquetes i models',  // 5
    'observació i recollida de dades',  // 6
    'estadística dels resultats',  // 7
    'protagonistes de la ciència',  // 8
    'història dels descobriments',  // 9
    'mitosi i meiosi',  // 10
    'estructura de l’ADN',  // 11
    'gens i trets hereditaris',  // 12
    'malalties hereditàries',  // 13
    'mutacions i evolució',  // 14
    'teories de l’evolució',  // 15
    'herència genètica',  // 16
    'herència lligada al sexe',  // 17
    'dinàmica interna de la Terra',  // 18
    'riscos naturals',  // 19
    'origen de l’univers',  // 20
    'origen de la vida',  // 21
    'recerca de vida fora de la Terra',  // 22
  ],{
    '0,1,2':'Preguntes i hipòtesis a partir de fonts científiques fiables.',
    '3':'Control de les variables que poden alterar el resultat d’un experiment.',
    '5,6,7,8,9':'Models científics, recollida de dades i interpretació de resultats.',
    '11,12,15':'Estructura de l’ADN, trets hereditaris i evolució de les espècies.',
    '10':'Divisió cel·lular i diferències entre mitosi i meiosi.',
    '18,19,20,21':['Dinàmica de la Terra, riscos naturals i origen de l’univers i de la vida.','Com ha canviat la Terra des dels seus orígens?'],
    '0,1,2,3,4,5,6,7,8,9':'Hipòtesis, control de variables, experiments i anàlisi de dades.',
    '11,12,13,14,15,16,17':'ADN, mutacions, herència genètica i evolució de les espècies.',
    '18,19,20,21,22':['Dinàmica terrestre, origen de l’univers i recerca de vida fora de la Terra.','Quines condicions fan possible la vida en un planeta?']
  });

  register('Geog. i Hist. 1i2',[
    'dilemes del món actual',  // 0
    'accions per a l’Agenda 2030',  // 1
    'mapes, orientació i escales',  // 2
    'eines digitals de geografia',  // 3
    'factors del clima',  // 4
    'prevenció de catàstrofes naturals',  // 5
    'amenaces als ecosistemes',  // 6
    'impacte humà en la natura',  // 7
    'recursos renovables i no renovables',  // 8
    'riscos naturals',  // 9
    'prevenció de riscos',  // 10
    'ús segur dels dispositius',  // 11
    'cerca i organització de dades',  // 12
    'mètodes de les ciències socials',  // 13
    'estructura de la població',  // 14
    'indicadors demogràfics',  // 15
    'distribució de la població',  // 16
    'representació de la desigualtat',  // 17
    'repartiment just de la riquesa',  // 18
    'necessitats bàsiques per viure',  // 19
    'discriminació de gènere',  // 20
    'rols de gènere',  // 21
    'masclisme al llarg de la història',  // 22
    'conductes igualitàries',  // 23
    'recerca històrica',  // 24
    'fonts històriques i arqueològiques',  // 25
    'recerca en arxius i museus',  // 26
    'línies del temps',  // 27
    'canvis i continuïtats històriques',  // 28
    'orígens de la humanitat',  // 29
    'migracions i primeres cultures',  // 30
    'naixement de les civilitzacions',  // 31
    'grans rutes comercials',  // 32
    'desigualtat i lluites pel poder',  // 33
    'govern al món antic',  // 34
    'evolució de les formes de govern',  // 35
    'herència de les cultures antigues',  // 36
    'empremtes del passat al patrimoni',  // 37
    'religió i poder',  // 38
    'conflictes religiosos',  // 39
    'repartiment desigual dels recursos',  // 40
    'vincles entre passat i present',  // 41
    'evolució del camp i la ciutat',  // 42
    'conservació del paisatge',  // 43
    'causes i efectes dels conflictes',  // 44
    'solucions dialogades',  // 45
    'grans viatges i exploracions',  // 46
    'disputes pel domini territorial',  // 47
    'visió europea del món',  // 48
    'exclusió social al llarg del temps',  // 49
    'les dones en la història',  // 50
    'resistència a l’opressió',  // 51
    'diversitat cultural',  // 52
    'conservació del patrimoni',  // 53
    'lluita contra les epidèmies',  // 54
    'supersticions i pensament crític',  // 55
    'identitat i herència cultural',  // 56
    'història per entendre el present',  // 57
    'drets i deures',  // 58
    'drets dels infants',  // 59
    'respecte a les diferències',  // 60
    'prevenció de la discriminació',  // 61
    'bases de la democràcia',  // 62
    'projectes comunitaris',  // 63
    'reptes d’actualitat',  // 64
    'defensa de la biodiversitat',  // 65
    'mobilitat sostenible',  // 66
    'protecció del llegat cultural',  // 67
    'seguretat digital',  // 68
    'participació a les xarxes socials',  // 69
    'emocions pròpies i alienes',  // 70
    'vida quotidiana i lleure',  // 71
    'ciutadania europea i global',  // 72
  ],{
    '0,1,2,3,4,5,6,7,8,15,27,35,40,44,53,58,60,63,65,66,69,72':'Mapes, clima, recursos naturals i accions locals per protegir la biodiversitat.',
    '1,3,4,5,11,12,13,14,15,16,17,18,20,22,24,25,33,40,48,55,63,64,68':['Prevenció de riscos, cerca de dades i distribució de la població.','Com localitzem la població més exposada als riscos naturals?'],
    '0,4,12,13,22,24,25,26,27,28,29,30,31,48,52,55,57':'Fonts històriques i línies del temps des dels primers humans fins a les primeres civilitzacions.',
    '1,4,6,10,12,16,25,28,29,31,32,33,36,37,40,41,42,43,44,46,50,52,53,57,65,70,71':'Primeres ciutats, rutes comercials, desigualtat i patrimoni de les civilitzacions antigues.',
    '2,13,17,19,20,22,24,41,57,58,60,65,68':'Drets i deures, desigualtat i respecte a les diferències.',
    '1,4,10,11,19,23,24,31,34,37,44,48,52,55,57,62,65,67,68,70,71,72':['Formes de govern, diversitat cultural i participació democràtica.','Com prenem decisions en una societat diversa?'],
    '0,1,5,13,15,17,32,43,44,56,63,64':'Població, desigualtat i accions locals davant dels reptes globals.',
    '0,4,6,7,8,9,11,13,14,15,16,19,20,23,24,27,30,33,42,44,55,60,62,63,66':['Cerca de dades, població, recursos i canvis en el camp i la ciutat.','Com ha canviat la població del camp i de la ciutat?'],
    '12,13,14,25,26,27,28,31,33,35,41,42,56,57,58,62,63,68,70,71':'Fonts, línies del temps i canvis en les formes de govern i de vida.',
    '6,14,33,37,38,39,40,41,42,43,44,45,51,53,56,57,60,66,68,69,71,72':['Patrimoni, religió, poder i conflictes al camp i a la ciutat.','Quines empremtes del poder i la religió trobem al nostre entorn?'],
    '2,4,6,10,15,16,19,32,33,40,41,44,45,47,48,49,51,54,55,56,57,58,59,62,69,70,71':['Rutes comercials, lluites pel poder i diferents visions del món.','Com van transformar el món les grans rutes comercials?'],
    '7,19,20,22,23,33,39,44,45,52,57,59,61,62,63,64,66,69,70,71':'Drets dels infants, igualtat i resolució dialogada dels conflictes.',
    '0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16':'Mapes, clima, recursos naturals i distribució de la població.',
    '17,18,19,20,21,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43':['Fonts històriques, primeres civilitzacions i desigualtats socials.','Què ens expliquen les fonts sobre les desigualtats de les primeres ciutats?'],
    '44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59':['Conflictes, grans viatges, intercanvis culturals i drets humans.','Què va canviar amb els grans viatges i per a qui?'],
    '22,23,60,61,62,63,64,65,66,67,68,69,70,71,72':['Igualtat de gènere, participació democràtica i cura de l’entorn.','Com fem que tothom pugui participar en les decisions del centre?']
  });

  register('Geog. i Hist. 3i4',[
    'reptes del desenvolupament sostenible',  // 0
    'moviments pel clima',  // 1
    'connexions entre països',  // 2
    'natura i acció humana',  // 3
    'consum responsable',  // 4
    'lectura i creació de mapes',  // 5
    'eines d’anàlisi geogràfica',  // 6
    'formats digitals',  // 7
    'cerca i tractament de dades',  // 8
    'contrast d’arguments',  // 9
    'detecció de notícies falses',  // 10
    'creació audiovisual',  // 11
    'diversitat social i cultural',  // 12
    'cultures originàries',  // 13
    'diàleg entre cultures',  // 14
    'recerca en ciències socials',  // 15
    'comparació de territoris',  // 16
    'economia mundial',  // 17
    'límits del creixement econòmic',  // 18
    'energies renovables',  // 19
    'alternatives sostenibles',  // 20
    'conflictes actuals',  // 21
    'diàleg i cooperació',  // 22
    'prevenció de conflictes',  // 23
    'desigualtats socials',  // 24
    'solidaritat',  // 25
    'moviments per la igualtat de gènere',  // 26
    'prevenció de la discriminació',  // 27
    'mètodes de recerca',  // 28
    'presentació de conclusions',  // 29
    'vocabulari de les ciències socials',  // 30
    'fonts històriques i geogràfiques',  // 31
    'contrast de fonts',  // 32
    'opinions argumentades',  // 33
    'cronologia dels fets',  // 34
    'canvis en el món contemporani',  // 35
    'revolucions i resistències',  // 36
    'causes dels canvis històrics',  // 37
    'reptes de la democràcia',  // 38
    'orígens del capitalisme',  // 39
    'noves formes de dependència',  // 40
    'lluites socials',  // 41
    'transformació del territori',  // 42
    'evolució de la població',  // 43
    'causes del canvi climàtic',  // 44
    'sobirania alimentària',  // 45
    'igualtat i sostenibilitat',  // 46
    'causes dels conflictes',  // 47
    'genocidis i crims contra la humanitat',  // 48
    'cultura de pau',  // 49
    'relacions de poder entre països',  // 50
    'interdependència mundial',  // 51
    'transformacions de la societat',  // 52
    'moviments d’emancipació',  // 53
    'canvis en el paisatge',  // 54
    'conservació del paisatge',  // 55
    'gestió del territori a Catalunya',  // 56
    'moviments contra la discriminació',  // 57
    'aportacions de les dones',  // 58
    'manifestacions artístiques',  // 59
    'conservació del patrimoni',  // 60
    'institucions de protecció del patrimoni',  // 61
    'avenços científics i tècnics',  // 62
    'ciència i societat',  // 63
    'reptes de la societat digital',  // 64
    'dret a la salut',  // 65
    'construcció de la Unió Europea',  // 66
    'reptes de la Unió Europea',  // 67
    'projectes entre estudiants',  // 68
    'lleis i garanties dels drets',  // 69
    'història i memòria',  // 70
    'diversitat de memòries',  // 71
    'funció de la memòria històrica',  // 72
    'Declaració Universal dels Drets Humans',  // 73
    'dignitat humana',  // 74
    'diversitat nacional de l’Estat',  // 75
    'igualtat i inclusió',  // 76
    'cultures minoritàries',  // 77
    'lluites per la igualtat',  // 78
    'causes de la discriminació',  // 79
    'prevenció de la violència masclista',  // 80
    'compromisos de sostenibilitat',  // 81
    'protecció del medi ambient',  // 82
    'mediació en conflictes',  // 83
    'projectes locals',  // 84
    'defensa dels drets',  // 85
    'difusió del patrimoni local',  // 86
    'reptes de les xarxes socials',  // 87
    'ús ètic de les plataformes digitals',  // 88
    'aprenentatge al llarg de la vida',  // 89
    'cura de les persones',  // 90
    'relacions entre generacions',  // 91
    'expressió de les emocions',  // 92
    'superació de prejudicis',  // 93
    'hàbits de salut física i mental',  // 94
  ],{
    '0,2,3,5,6,8,12,13,18,24,27,29,31,32,40,51,53,56,64,69,85,87':'Mapes i fonts per entendre les desigualtats globals i els canvis al territori.',
    '3,15,16,18,19,20,21,22,24,26,28,37,39,40,42,44,53,58,71,72,82,85,87,90':['Creixement econòmic, canvi climàtic i moviments contra les desigualtats.','Qui pateix més els efectes del canvi climàtic?'],
    '0,1,2,3,5,8,10,20,21,24,28,30,31,32,33,34,35,36,37,42,43,44,45,46,51,54,58,63,64,70,71,72,75,87':'Contrast de fonts, canvis en la població i transformacions del paisatge.',
    '2,6,9,22,24,27,31,36,39,41,42,44,48,49,51,52,55,56,57,58,59,60,61,64,79,82':['Causes dels conflictes, lluites socials, mediació i cultura de pau.','Quines vies tenim per resoldre els conflictes sense violència?'],
    '8,9,12,18,32,41,49,50,55,56,58,61,62,63,64,65,66,67,68,69,71,72,85,87,91,93,94':['Avenços científics, dret a la salut i reptes de la Unió Europea.','Com protegeix la Unió Europea el dret a la salut?'],
    '13,27,45,46,51,58,63,64,68,72,73,74,75,76,77,78,79,80,82,83,84,85,86,87,88,89,90,92,93,94':'Drets humans, igualtat de gènere i convivència entre cultures.',
    '0,2,5,6,7,8,9,11,12,14,15,17,24,25,27,33,39,42,46,48,49,51,52,53,58,60,63,64,65,73,74,76,79,81,83,84,85,87,90,92':'Dades i mapes per investigar les desigualtats i els reptes de sostenibilitat.',
    '1,17,18,20,21,22,24,27,29,32,36,42,44,45,46,47,48,49,52,58,66,67,75,76,83,87,92':['Desigualtats, emergència climàtica i solucions pacífiques als conflictes.','Com podem reduir les desigualtats davant l’emergència climàtica?'],
    '1,2,5,8,9,17,21,24,25,28,29,32,33,36,37,38,39,41,44,49,64,72,76,85':'Contrast de fonts, revolucions, lluites socials i reptes de la democràcia.',
    '2,5,12,18,21,31,32,35,36,39,40,41,47,48,49,50,52,53,54,56,58,62,64,71,72,73':['Conflictes contemporanis, genocidis, memòria històrica i cultura de pau.','Què ens ensenya la memòria dels conflictes contemporanis?'],
    '9,12,17,26,27,33,40,46,47,53,55,57,58,60,62,63,65,70,71,72,73,76,77,79,80,82,84,85,90':['Aportacions de les dones, avenços científics i lluita per la igualtat.','Quines aportacions de les dones han quedat fora dels llibres d’història?'],
    '1,2,12,17,18,20,23,33,37,41,42,46,51,58,60,65,73,74,78,82,83,84,85,87,90,91,93,94':['Participació ciutadana, drets humans i conservació del patrimoni.','Com podem defensar el patrimoni del nostre barri?'],
    '0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23':'Mapes, informació digital i reptes econòmics i ambientals del món actual.',
    '24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58':['Desigualtats, transformacions socials i lluites per la igualtat.','Com han canviat les lluites per la igualtat?'],
    '59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80':['Patrimoni, ciència, Unió Europea, memòria històrica i drets humans.','Com preservem la memòria històrica a Europa?'],
    '81,82,83,84,85,86,87,88,89,90,91,92,93,94':['Protecció de l’entorn, participació ciutadana i convivència a les xarxes.','Com organitzem una campanya digital per protegir el nostre entorn?']
  });

  register('ECON.BÀSI',[
    'escassetat de recursos',  // 0
    'models d’economia',  // 1
    'economia feminista',  // 2
    'cooperatives i economia solidària',  // 3
    'drets i deures econòmics',  // 4
    'accions per millorar l’entorn',  // 5
    'cerca d’informació',  // 6
    'comunicació per arribar a acords',  // 7
    'decisions econòmiques',  // 8
    'consum responsable',  // 9
    'influència de la publicitat',  // 10
    'necessitats i desitjos',  // 11
    'comerç just i consum ètic',  // 12
    'detecció de notícies falses',  // 13
    'participació ciutadana',  // 14
    'transparència i bon govern',  // 15
    'riscos de l’endeutament',  // 16
    'préstecs i finançament',  // 17
    'estalvi i inversió',  // 18
    'funció de les assegurances',  // 19
    'interès simple i compost',  // 20
    'objectius financers',  // 21
    'elaboració d’un pla financer',  // 22
    'funcionament dels bancs',  // 23
    'finances ètiques i mecenatge',  // 24
    'funció dels impostos',  // 25
    'conseqüències del frau fiscal',  // 26
  ],{
    '0,1,2,3,4':'Recursos limitats, drets econòmics i alternatives com les cooperatives.',
    '5,6,7,8':['Cerca d’informació i acords per prendre decisions econòmiques.','Com decidim en grup on invertir els recursos disponibles?'],
    '9,10,11,12':['Necessitats, desitjos, influència de la publicitat i comerç just.','Com distingim una necessitat d’un desig creat per la publicitat?'],
    '13,14,15':['Verificació de notícies, participació ciutadana i transparència.','Com comprovem les dades d’un pressupost públic?'],
    '16,17,18,19,20,21,22':'Pressupost personal, préstecs, interessos, estalvi i assegurances.',
    '23,24,25,26':'Bancs, finances ètiques, impostos i conseqüències del frau fiscal.',
    '0,1,2,3,4,5,6,7,8':'Recursos limitats, economia solidària i decisions per millorar l’entorn.',
    '9,10,11,12,13,14,15':['Publicitat, consum responsable i detecció d’informació enganyosa.','Com sabem si un anunci explica tota la veritat?']
  });

  register('Tecno i Digital 1r-3r',[
    'resolució de problemes',  // 0
    'cerca de fonts fiables',  // 1
    'funcionament dels productes',  // 2
    'disseny d’estructures',  // 3
    'muntatge de mecanismes',  // 4
    'circuits elèctrics i electrònics',  // 5
    'propietats dels materials i impacte ambiental',  // 6
    'ús segur de les eines i tècniques de fabricació',  // 7
    'creativitat i perseverança',  // 8
    'vocabulari tècnic',  // 9
    'escales i acotació de plànols',  // 10
    'dibuix amb CAD en 2D i 3D',  // 11
    'publicació de projectes digitals',  // 12
    'algorismes i diagrames de flux',  // 13
    'creació d’aplicacions',  // 14
    'sistemes de control programat',  // 15
    'muntatge i control de robots',  // 16
    'correcció d’errors de programació',  // 17
    'maquinari i programari',  // 18
    'transmissió de dades',  // 19
    'aules virtuals',  // 20
    'edició de continguts digitals',  // 21
    'organització d’arxius',  // 22
    'seguretat a la xarxa',  // 23
    'innovació i obsolescència',  // 24
    'tecnologia sostenible',  // 25
    'energia i desenvolupament tecnològic',  // 26
  ],{
    '0,2,8':'Anàlisi de productes i idees creatives per resoldre un problema.',
    '5':'Muntatge i comprovació de circuits elèctrics i electrònics.',
    '6,7':'Propietats dels materials, ús segur de les eines, tècniques de fabricació i impacte ambiental.',
    '9,10,11,12':'Vocabulari tècnic, escales, cotes i dibuix amb CAD en 2D i 3D.',
    '13,14,17,18,20,21,22,23':'Algorismes, creació d’aplicacions, correcció d’errors i seguretat a la xarxa.',
    '24,25':'Innovació, vida útil dels productes i tecnologia sostenible.',
    '0,2,9,10,11,12':'Anàlisi de productes, dibuix a escala i presentació digital de models.',
    '3':'Disseny i construcció de models d’estructures resistents.',
    '4,7,8':'Muntatge de mecanismes i ús segur de les eines del taller.',
    '13,14,24,26':'Algorismes, creació d’aplicacions i usos de l’energia en la tecnologia.',
    '15,17,18,21,22,23':'Control programat, detecció d’errors i protecció de les dades.',
    '24,25,26':'Innovació, consum d’energia i impacte ambiental de la tecnologia.',
    '0,2,7,8':'Anàlisi de productes, construcció de prototips i seguretat al taller.',
    '14,15,16,17,19':'Programació de robots, transmissió de dades i correcció d’errors.',
    '18,19,20,21,22,23':'Connexió de dispositius, edició de continguts i protecció dels arxius.',
    '0,1,2,3,4,5,6,7,8':'Disseny i construcció de prototips amb materials, estructures, mecanismes i circuits.',
    '9,10,11,12,13,14,15,16,17':['Dibuix tècnic amb CAD, algorismes i programació de robots.','Com dibuixem i programem un prototip robòtic?']
  });

  register('Digital 4t',[
    'components de l’ordinador',  // 0
    'sistemes operatius',  // 1
    'connexió a Internet',  // 2
    'xarxes domèstiques',  // 3
    'dispositius connectats',  // 4
    'reutilització d’aparells',  // 5
    'estalvi d’energia',  // 6
    'cerca de fonts fiables',  // 7
    'edició de documents digitals',  // 8
    'treball en equip en línia',  // 9
    'publicació responsable de dades',  // 10
    'cerca avançada d’informació',  // 11
    'creació d’aplicacions',  // 12
    'realitat virtual',  // 13
    'creació de pàgines web',  // 14
    'intel·ligència artificial i objectes connectats',  // 15
    'producció audiovisual',  // 16
    'raonament lògic',  // 17
    'periodisme digital',  // 18
    'protecció dels dispositius',  // 19
    'identitat digital i privacitat',  // 20
    'salut i pantalles',  // 21
    'convivència a la xarxa',  // 22
    'detecció de notícies falses',  // 23
    'tràmits en línia',  // 24
    'compres segures a Internet',  // 25
    'ús ètic de les dades',  // 26
    'participació ciutadana en línia',  // 27
    'impacte social de la tecnologia',  // 28
    'aprenentatge en xarxa',  // 29
  ],{
    '0,1,2,3,4,5,6':['Configuració d’ordinadors, xarxes domèstiques i estalvi d’energia.','Com connectem els equips de casa i reduïm el consum?'],
    '7,8,9,10':'Cerca de fonts fiables, edició de documents i treball compartit en línia.',
    '9,10,11,12,13':['Cerca avançada, creació d’aplicacions i publicació responsable de continguts.','Com creem una aplicació i la compartim amb responsabilitat?'],
    '14,15,16,17,18':['Creació de webs i vídeos, intel·ligència artificial i periodisme digital.','Com publiquem un reportatge audiovisual al web?'],
    '19,20,21':'Protecció dels dispositius, privacitat i hàbits saludables davant les pantalles.',
    '22,23,24,25,26,27,28,29':['Convivència a la xarxa, detecció de notícies falses i compres segures.','Com detectem un engany abans de comprar en línia?'],
    '0,1,2,3,4,5,6,7,8,9,10':['Configuració de dispositius i xarxes per crear i compartir documents.','Com preparem una xarxa per treballar en equip?'],
    '9,10,11,12,13,14,15,16,17,18':['Treball en línia, creació d’aplicacions i publicació de webs i vídeos.','Com creem i publiquem un projecte digital en equip?']
  });

  register('Tecno 4t',[
    'organització del treball en equip',  // 0
    'necessitats del centre',  // 1
    'generació d’idees',  // 2
    'solucions creatives',  // 3
    'tria de productes i materials',  // 4
    'cicle de vida dels productes',  // 5
    'criteris per triar materials',  // 6
    'tècniques de fabricació',  // 7
    'disseny i fabricació amb ordinador',  // 8
    'fabricació manual i mecànica',  // 9
    'impressió 3D i tall digital',  // 10
    'presentació de projectes',  // 11
    'electrònica analògica',  // 12
    'circuits electrònics digitals',  // 13
    'circuits pneumàtics',  // 14
    'mecànica i electrònica dels robots',  // 15
    'control programat',  // 16
    'creació d’aplicacions',  // 17
    'simulació de sistemes',  // 18
    'control a distància',  // 19
    'construcció i control de robots',  // 20
    'disseny sostenible',  // 21
    'energia i tecnologia',  // 22
    'estalvi energètic',  // 23
    'mobilitat sostenible',  // 24
    'aprenentatge en comunitat',  // 25
  ],{
    '0,1,2,3':['Necessitats del centre, treball en equip i idees per resoldre problemes.','Com dissenyem en equip una millora per al centre?'],
    '4,5,6':['Tria de materials segons l’ús i el cicle de vida del producte.','Quin material convé a cada producte?'],
    '7,8,9,10,11':['Disseny amb ordinador, fabricació manual, impressió 3D i presentació del projecte.','Com passem del disseny a una peça impresa en 3D?'],
    '12,13,14,15':['Circuits electrònics, pneumàtica i funcionament dels mecanismes.','Com podem moure un mecanisme amb aire comprimit?'],
    '16,17,18,19,20':['Programació, simulació i control de robots i dispositius a distància.','Com controlem un robot a distància?'],
    '21,22,23,24,25':['Disseny sostenible, estalvi d’energia i mobilitat.','Com podem reduir el consum d’energia en els desplaçaments?'],
    '0,1,2,3,4,5,6':['Disseny en equip i tria de materials segons el cicle de vida del producte.','Com triem materials per fer durar més un producte?'],
    '12,13,14,15,16,17,18,19,20':['Circuits electrònics i pneumàtics, simulació i control programat de robots.','Com programem un robot amb circuits i mecanismes?']
  });

  register('Robòtica i programació',[
    'disseny de solucions',  // 0
    'gestió de projectes',  // 1
    'pensament computacional',  // 2
    'divisió d’un problema en passos',  // 3
    'diagrames de flux',  // 4
    'llenguatges de programació',  // 5
    'funcions dels programes',  // 6
    'funcionament dels mecanismes',  // 7
    'programació del control',  // 8
    'disseny d’estructures',  // 9
    'muntatge d’estructures i mecanismes',  // 10
    'fabricació manual i digital',  // 11
    'impacte dels avenços tecnològics',  // 12
  ],{
    '0,1':['Disseny d’una solució i organització de les tasques del projecte.','Com organitzem un projecte de robòtica?'],
    '2,3':'Divisió de problemes complexos en passos senzills.',
    '4':['Diagrames de flux per mostrar els passos i les decisions d’un programa.','Com expliquem les decisions d’un programa amb un diagrama de flux?'],
    '5,6':['Llenguatges de programació i ús de funcions.','Com reutilitzem instruccions amb funcions?'],
    '7,8,9':'Disseny d’estructures, mecanismes i programació del control.',
    '10,11,12':['Muntatge de mecanismes, fabricació digital i impacte de la tecnologia.','Com fabriquem i muntem les peces d’un robot?'],
    '2,3,4,5,6':'Divisió de problemes en passos, diagrames de flux i funcions de programació.'
  });

  register('Valors 4t',[
    'dilemes ètics',  // 0
    'identitat personal',  // 1
    'superació personal',  // 2
    'autonomia i responsabilitat',  // 3
    'ètica de les decisions',  // 4
    'diferències entre moral i llei',  // 5
    'riscos de les xarxes socials',  // 6
    'ús excessiu de les pantalles',  // 7
    'diàleg i decisions democràtiques',  // 8
    'vida en societat',  // 9
    'origen de les societats',  // 10
    'grups de pertinença',  // 11
    'formes d’estat i de govern',  // 12
    'història dels drets humans',  // 13
    'associacions i voluntariat',  // 14
    'desigualtat econòmica',  // 15
    'bioètica i intel·ligència artificial',  // 16
    'responsabilitat individual i col·lectiva',  // 17
    'dret internacional i ciutadania',  // 18
    'defensa dels drets humans',  // 19
    'història de la democràcia a Espanya',  // 20
    'dependència de la natura',  // 21
    'relació amb la natura',  // 22
    'emergència climàtica',  // 23
    'estratègies de sostenibilitat',  // 24
    'debats sobre el medi ambient',  // 25
    'objectius de desenvolupament sostenible',  // 26
    'ecofeminisme i economia circular',  // 27
    'protecció dels animals i de l’entorn',  // 28
    'hàbits sostenibles',  // 29
    'sobirania alimentària',  // 30
    'expressió de les emocions',  // 31
    'relacions afectives sanes',  // 32
    'dependència mútua',  // 33
    'respecte i empatia',  // 34
    'resolució de conflictes',  // 35
    'rols en les activitats físiques',  // 36
    'autonomia emocional',  // 37
    'habilitats de convivència',  // 38
    'comunicació assertiva',  // 39
    'valors de l’esport',  // 40
    'superació d’estereotips',  // 41
    'igualtat de gènere en l’esport',  // 42
    'impacte social de l’esport',  // 43
  ],{
    '0,1,2,3,4,5,6,7':['Identitat, responsabilitat personal i dilemes ètics a les xarxes socials.','Què compartim a les xarxes i amb quina responsabilitat?'],
    '8,9,10,11,12,13,14,15,16,17,18,19,20':['Diàleg, formes de govern, drets humans i participació ciutadana.','Com garantim els drets de tothom quan prenem decisions?'],
    '21,22,23,24,25,26,27,28,29,30':['Emergència climàtica, economia circular i consum sostenible.','Com reduïm els residus que genera el centre?'],
    '31,32,33,34,35':['Gestió de les emocions, relacions sanes i resolució de conflictes.','Com resolem un conflicte sense fer-nos mal?'],
    '36,37,38,39,40':['Cooperació, comunicació i gestió de les emocions en el joc.','Com ens respectem quan juguem en equip?'],
    '41,42,43':['Estereotips, igualtat de gènere i influència social de l’esport.','Com combatem els estereotips de gènere en l’esport?'],
    '21,22,23,24,25,26,27,28,29,30,31,32,33,34,35':['Cura de la natura, hàbits sostenibles i relacions basades en el respecte.','Com podem cuidar les persones i l’entorn?'],
    '36,37,38,39,40,41,42,43':['Valors de l’esport, convivència i igualtat de gènere.','Com fem que tothom se senti inclòs en el joc?']
  });

  register('EF 1ri2n',[
    'planificació de l’activitat física',  // 0
    'rutines d’exercici',  // 1
    'condició física',  // 2
    'valor nutritiu dels aliments',  // 3
    'trastorns alimentaris',  // 4
    'postura corporal',  // 5
    'higiene i salut',  // 6
    'efectes dels hàbits sobre la salut',  // 7
    'exercici i benestar',  // 8
    'roba i calçat esportius',  // 9
    'prevenció de riscos',  // 10
    'primers auxilis',  // 11
    'aplicacions per a l’exercici físic',  // 12
    'percepció i moviment',  // 13
    'control corporal',  // 14
    'habilitats motrius',  // 15
    'tècniques esportives',  // 16
    'tàctica de joc',  // 17
    'principis d’atac i defensa',  // 18
    'estratègies d’equip',  // 19
    'jocs i modalitats esportives',  // 20
    'esforç individual i col·lectiu',  // 21
    'cooperació en el joc',  // 22
    'solucions creatives als reptes físics',  // 23
    'valoració del propi esforç',  // 24
    'materials alternatius de joc',  // 25
    'jocs i danses populars',  // 26
    'danses i jocs del món',  // 27
    'expressió corporal',  // 28
    'imitació i gest',  // 29
    'ritme i moviment',  // 30
    'creació de coreografies',  // 31
    'impacte social de les pràctiques corporals',  // 32
    'construcció de material esportiu',  // 33
    'activitat física i cura de la natura',  // 34
    'desplaçaments segurs',  // 35
    'seguretat a la natura',  // 36
    'equipament per a les sortides',  // 37
    'esport a la ciutat',  // 38
    'activitat física a l’aire lliure',  // 39
    'participació en el joc',  // 40
    'regulació de les emocions',  // 41
    'habilitats de convivència',  // 42
    'comunicació assertiva',  // 43
    'joc net',  // 44
    'beneficis i riscos de l’esport',  // 45
    'discriminació en l’esport',  // 46
  ],{
    '0,1,2':'Planificació de rutines d’exercici per millorar la condició física.',
    '3,6,7,9,10,11,12':'Alimentació, higiene, equipament esportiu i primers auxilis.',
    '13,15,16,17,18,19,20,21,22,24,25':'Tècnica, tàctica i cooperació en situacions d’atac i defensa.',
    '26,27,28,29,30,31,32':'Jocs i danses del món, expressió corporal i creació de coreografies.',
    '33,34,35,36,37,38,39':['Construcció de material i pràctica segura d’activitat física a l’aire lliure.','Com preparem una sortida segura i respectuosa amb la natura?'],
    '40,41,42,43,44,45,46':'Regulació de les emocions, joc net i prevenció de la discriminació.',
    '0,2':'Planificació de l’activitat física i millora de la forma física.',
    '4,5,8,11,12':['Salut alimentària, postura corporal, benestar i primers auxilis.','Com cuidem el cos abans, durant i després de fer exercici?'],
    '14,16,17,18,19,20,21,22,23,24,25':'Control corporal, estratègies de joc i resolució de reptes en equip.',
    '0,1,2,3,4,5,6,7,8,9':'Planificació de l’exercici, alimentació i postura corporal.',
    '10,11,12,13,14,15,16,17,18,19,20':['Prevenció de riscos, primers auxilis i tècniques de joc.','Com actuem davant d’una lesió durant un partit?'],
    '21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37':['Cooperació en reptes, danses i activitats a la natura.','Com organitzem una jornada de jocs i danses a l’aire lliure?'],
    '38,39,40,41,42,43,44,45,46':['Activitat física a l’entorn, gestió de les emocions i joc net.','Com compartim els espais esportius del barri?']
  });

  register('EF 3ri4t',[
    'planificació de l’entrenament',  // 0
    'regulació de l’esforç',  // 1
    'valor nutritiu dels aliments',  // 2
    'trastorns alimentaris',  // 3
    'postura corporal',  // 4
    'higiene i salut',  // 5
    'conductes de risc',  // 6
    'exercici i benestar',  // 7
    'prevenció de lesions',  // 8
    'ergonomia i postura',  // 9
    'primers auxilis i reanimació',  // 10
    'aplicacions per a l’exercici físic',  // 11
    'percepció i moviment',  // 12
    'control corporal',  // 13
    'correcció de moviments',  // 14
    'tècniques esportives',  // 15
    'decisions en atac i defensa',  // 16
    'tècnica en situacions de joc',  // 17
    'estratègies d’equip',  // 18
    'jocs i modalitats esportives',  // 19
    'esports paralímpics',  // 20
    'esports alternatius',  // 21
    'esforç individual i col·lectiu',  // 22
    'participació equilibrada en l’equip',  // 23
    'creació de reptes físics',  // 24
    'resolució de reptes físics',  // 25
    'valoració del propi esforç',  // 26
    'organització de competicions',  // 27
    'expressió corporal',  // 28
    'ritme i moviment',  // 29
    'creació d’espectacles',  // 30
    'dramatització',  // 31
    'tècniques de circ',  // 32
    'ús sostenible dels recursos',  // 33
    'cura de l’entorn',  // 34
    'reparació de material esportiu',  // 35
    'seguretat col·lectiva',  // 36
    'gestió de riscos',  // 37
    'equipament per a les sortides',  // 38
    'esport a la ciutat',  // 39
    'organització d’activitats físiques',  // 40
    'espais per fer exercici',  // 41
    'rols en les activitats físiques',  // 42
    'regulació de les emocions',  // 43
    'habilitats de convivència',  // 44
    'comunicació assertiva',  // 45
    'valors de l’esport',  // 46
    'superació d’estereotips',  // 47
    'igualtat de gènere en l’esport',  // 48
    'impacte social de l’esport',  // 49
  ],{
    '0,1':'Disseny d’un entrenament i regulació de l’esforç.',
    '2,5,6,8,10,11':'Alimentació, prevenció de lesions i primers auxilis.',
    '12,14,15,16,17,18,19,20,21,22,23,24,25,26,27':'Tècniques de joc, estratègies d’equip i organització de competicions.',
    '28,29,30,31,32':['Expressió corporal, ritme, dramatització i tècniques de circ.','Com expliquem una història amb el cos i el ritme?'],
    '33,34,35,36,37,38,39,40,41':['Organització de sortides, cura del material i seguretat a l’aire lliure.','Com planifiquem una sortida segura a l’aire lliure?'],
    '42,43,44,45,46,47,48,49':'Gestió de les emocions, comunicació i igualtat en l’esport.',
    '3,4,7,9,10,11':'Postura corporal, prevenció de lesions i reanimació en cas d’accident.',
    '13,14,16,17,18,19,21,22,23,24,25,26,27':'Control corporal, tàctiques de joc i organització de competicions.',
    '35,42,43,44,45,46,47,48,49':['Cura del material, cooperació i igualtat de gènere en l’esport.','Com repartim material i responsabilitats de manera equitativa?'],
    '0,1,2,3,4,5,6,7':'Planificació de l’entrenament, alimentació i hàbits saludables.',
    '8,9,10,11,12,13,14,15,16,17,18,19,20,21':['Prevenció de lesions, primers auxilis i tècniques esportives.','Com prevenim lesions i actuem en cas d’accident?'],
    '22,23,24,25,26,27,28,29,30,31,32':['Reptes en equip, expressió corporal i creació d’espectacles.','Com creem un espectacle de moviment en equip?'],
    '33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49':['Activitats a l’aire lliure, seguretat i convivència en l’esport.','Com practiquem esport a la natura sense deixar rastre?']
  });

  register('PLÀSTICA i ART 1r-3r',[
    'elements del llenguatge visual',  // 0
    'tècniques artístiques',  // 1
    'percepció visual',  // 2
    'composició d’imatges',  // 3
    'procés creatiu',  // 4
    'comunicació amb imatges',  // 5
    'fases d’un projecte artístic',  // 6
    'geometria plana i descriptiva',  // 7
    'patrimoni cultural',  // 8
    'estil i context de les obres',  // 9
    'lectura d’imatges dels mitjans',  // 10
    'propietat intel·lectual',  // 11
  ],{
    '0,1':'Elements del llenguatge visual i tècniques per crear imatges.',
    '2,3':'Percepció visual i composició d’imatges.',
    '4,5':'Procés creatiu i comunicació d’idees amb imatges.',
    '6,7':['Fases d’un projecte i dibuix de formes geomètriques.','Com construïm una imatge a partir de formes geomètriques?'],
    '8,9':'Estil, context i valor patrimonial de les obres d’art.',
    '10,11':['Lectura crítica d’imatges als mitjans i respecte pels drets d’autor.','Com publiquem imatges respectant els drets d’autor?'],
    '4,5,6,7':['Procés creatiu, dibuix geomètric i comunicació visual.','Com convertim un esbós geomètric en un cartell?'],
    '8,9,10,11':['Art, patrimoni, lectura crítica d’imatges i drets d’autor.','Com mostrem el patrimoni del barri respectant l’autoria de les imatges?']
  });

  register('Exp.ART 4t',[
    'llenguatge audiovisual',  // 0
    'experimentació artística',  // 1
    'tècniques manuals i digitals',  // 2
    'recursos expressius',  // 3
    'procés creatiu',  // 4
    'projectes artístics i publicitaris',  // 5
    'representació en dues i tres dimensions',  // 6
    'sostenibilitat en l’art',  // 7
    'patrimoni cultural',  // 8
    'recursos de persuasió',  // 9
    'publicitat subliminal',  // 10
    'propietat intel·lectual',  // 11
  ],{
    '0,1':'Experimentació amb els recursos del llenguatge visual i audiovisual.',
    '2,3':'Possibilitats expressives de les tècniques manuals i digitals.',
    '4,5':'Procés creatiu en projectes artístics i publicitaris.',
    '6,7':['Formes en dues i tres dimensions i ús sostenible dels materials.','Com creem una peça en volum amb materials reutilitzats?'],
    '8,9':['Patrimoni cultural i recursos per captar l’atenció del públic.','Com capta una obra d’art l’atenció del públic?'],
    '10,11':['Publicitat subliminal i respecte pels drets d’autor.','Quins missatges amaga un anunci?'],
    '4,5,6,7':'Creació de projectes, representació de formes i sostenibilitat.',
    '8,9,10,11':['Patrimoni, persuasió publicitària i propietat intel·lectual.','Com ens intenta convèncer una imatge publicitària?']
  });

  register('ARTS DANSA 4t',[
    'trets dels espectacles',  // 0
    'relacions entre dansa i teatre',  // 1
    'artistes i companyies',  // 2
    'esdeveniments escènics',  // 3
    'gravació i edició de vídeo',  // 4
    'difusió dels espectacles',  // 5
    'història de la dansa',  // 6
    'danses urbanes',  // 7
    'canvis en els gustos del públic',  // 8
    'tècniques d’interpretació',  // 9
    'interpretació individual i en grup',  // 10
    'improvisació escènica',  // 11
    'creació d’espectacles',  // 12
    'participació en escena',  // 13
  ],{
    '0,1':['Característiques dels espectacles de dansa i teatre.','Com reconeixem els llenguatges de la dansa i del teatre?'],
    '2,3':['Artistes, companyies i espectacles de l’entorn.','Quines companyies actuen a prop nostre?'],
    '4,5,6':['Història de la dansa, gravació i difusió de vídeos.','Com expliquem la història d’una dansa en vídeo?'],
    '7,8':['Danses urbanes i canvis en els gustos del públic.','Com han canviat les danses urbanes i els gustos del públic?'],
    '9,10,11':['Tècniques d’interpretació i improvisació individual i en grup.','Com improvisem una escena amb el cos?'],
    '12,13':['Creació i representació d’espectacles de moviment.','Com portem una creació col·lectiva a escena?'],
    '0,1,2,3':['Teatre i dansa a través dels artistes, les companyies i les seves obres.','Com preparem una guia d’espectacles de teatre i dansa?'],
    '9,10,11,12,13':['Interpretació, improvisació i creació d’un espectacle.','Com passem de la improvisació a un espectacle?']
  });

  register('Emprenedoria 1r-3r',[
    'perfil emprenedor',  // 0
    'dones emprenedores',  // 1
    'generació d’idees',  // 2
    'carpeta d’aprenentatge',  // 3
    'motivació i lideratge',  // 4
    'comunicació per arribar a acords',  // 5
    'funcionament dels mercats',  // 6
    'petjada ecològica',  // 7
    'comerç just i consum ètic',  // 8
    'cerca d’informació',  // 9
    'definició de reptes',  // 10
    'producció de béns i serveis',  // 11
    'organització dels recursos',  // 12
    'finançament col·lectiu',  // 13
    'finances de l’empresa',  // 14
    'planificació de projectes',  // 15
    'presentació del prototip',  // 16
    'propietat intel·lectual',  // 17
  ],{
    '0,1,2':'Habilitats per emprendre, dones emprenedores i idees creatives.',
    '3,4,5':['Motivació, lideratge i comunicació per arribar a acords.','Com arribem a acords dins de l’equip?'],
    '6,7':['Funcionament dels mercats i petjada ecològica.','Quina petjada deixa allò que comprem?'],
    '8,9':['Cerca d’informació sobre comerç just i consum ètic.','Com comprovem si un producte és de comerç just?'],
    '10,11,12,13':['Reptes empresarials, organització de recursos i finançament col·lectiu.','Com aconseguim recursos per tirar endavant la nostra idea?'],
    '14,15,16,17':'Pressupost, planificació i presentació d’un prototip amb autoria pròpia.',
    '0,1,2,3,4,5':'Creativitat, lideratge i comunicació en un equip emprenedor.',
    '6,7,8,9':['Mercats, petjada ecològica i consum responsable.','Què cal saber per comprar de manera responsable?']
  });

  register('Emprenedoria 4t',[
    'perfil emprenedor',  // 0
    'dones emprenedores',  // 1
    'generació d’idees',  // 2
    'gestió de la incertesa',  // 3
    'carpeta d’aprenentatge',  // 4
    'motivació i lideratge',  // 5
    'comunicació per arribar a acords',  // 6
    'escassetat de recursos',  // 7
    'funcionament dels mercats',  // 8
    'petjada ecològica',  // 9
    'comerç just i consum ètic',  // 10
    'sectors productius',  // 11
    'cerca d’informació',  // 12
    'reptes de l’entorn',  // 13
    'funció de l’empresa',  // 14
    'organització dels recursos',  // 15
    'finançament col·lectiu',  // 16
    'organització dels equips',  // 17
    'finances de l’empresa',  // 18
    'definició de reptes',  // 19
    'planificació de projectes',  // 20
    'estudi de la competència',  // 21
    'presentació del prototip',  // 22
    'proves i millores del prototip',  // 23
    'propietat intel·lectual',  // 24
  ],{
    '0,1,2,3':'Perfil emprenedor, creativitat i gestió de la incertesa.',
    '4,5,6':['Motivació, lideratge i comunicació per arribar a acords.','Com podem liderar un equip sense imposar les decisions?'],
    '7,8,9,10':['Recursos limitats, mercats, petjada ecològica i comerç just.','Quin impacte tenen les nostres decisions de compra?'],
    '11,12,13':['Sectors productius i cerca de necessitats de l’entorn.','Quines necessitats del barri podrien donar lloc a una empresa?'],
    '14,15,16,17,18':['Organització dels equips, recursos i finançament de l’empresa.','Com organitzem i financem una empresa?'],
    '19,20,21,22,23,24':['Estudi de la competència, proves del prototip i presentació del projecte.','Com comprovem si el prototip supera les alternatives?'],
    '0,1,2,3,4,5,6':'Creativitat, presa de decisions, lideratge i comunicació en equip.',
    '7,8,9,10,11,12,13':['Mercats, consum responsable i oportunitats per emprendre a l’entorn.','Quines oportunitats ofereix el consum responsable al nostre barri?']
  });

  register('Filosofia 4t',[
    'naturalesa humana',  // 0
    'identitat i entorn social',  // 1
    'sensibilitat i emocions',  // 2
    'consciència i llenguatge',  // 3
    'debats sobre la naturalesa humana',  // 4
    'funció de la filosofia',  // 5
    'filosofia i altres sabers',  // 6
    'mites i explicacions del món',  // 7
    'grans preguntes filosòfiques',  // 8
    'escriptura filosòfica',  // 9
    'mètode científic',  // 10
    'ciència i filosofia',  // 11
    'teories del coneixement',  // 12
    'context social de la filosofia',  // 13
    'societat i política',  // 14
    'lectura de textos filosòfics',  // 15
    'raonament lògic',  // 16
    'arguments ben fonamentats',  // 17
    'pensament propi',  // 18
    'pluralitat i democràcia',  // 19
    'responsabilitat ecològica',  // 20
    'dilemes ètics actuals',  // 21
    'diàleg filosòfic',  // 22
  ],{
    '0,1,2,3,4':'Naturalesa humana, emocions, consciència i identitat personal.',
    '5,6,7,8':['Del mite al pensament filosòfic i a les grans preguntes d’avui.','Què diferencia una explicació mítica d’una pregunta filosòfica?'],
    '9,10,11':['Mètode científic i redacció de textos filosòfics.','Com justifiquem el que afirmem saber?'],
    '12,13,14,15,16,17':['Teories del coneixement, lectura crítica i construcció d’arguments.','Com distingim una opinió d’un argument sòlid?'],
    '18,19,20':['Pensament propi, convivència en democràcia i responsabilitat ecològica.','Quina responsabilitat tenim envers les generacions futures?'],
    '21,22':['Debat i diàleg sobre dilemes ètics actuals.','Com dialoguem quan no compartim els mateixos valors?'],
    '5,6,7,8,9,10,11,12,13,14,15,16,17':['Preguntes filosòfiques, coneixement científic i arguments raonats.','Què podem demostrar i què hem d’argumentar?']
  });

  register('CLÀSSIQUES',[
    'Grècia i Roma en el temps i l’espai',  // 0
    'orígens del pensament racional',  // 1
    'ciència a l’antiguitat',  // 2
    'mites sobre l’origen del món',  // 3
    'déus grecs i romans',  // 4
    'ciutats gregues i romanes',  // 5
    'art clàssic',  // 6
    'vida quotidiana a l’antiguitat',  // 7
    'història de les llengües clàssiques',  // 8
    'arrels comunes del grec i el llatí',  // 9
    'alfabets grec i llatí',  // 10
    'comparació d’estructures lingüístiques',  // 11
    'fonts escrites de l’antiguitat',  // 12
    'diversitat lingüística',  // 13
    'llatinismes i arrels gregues',  // 14
    'gèneres literaris clàssics',  // 15
    'herència grecoromana',  // 16
    'intercanvis culturals',  // 17
    'visions del món clàssic',  // 18
    'influència de l’art antic',  // 19
    'mitologia en l’art',  // 20
    'costums d’origen clàssic',  // 21
  ],{
    '0,1,2,3':['Grècia i Roma, mites de l’origen del món i primeres explicacions científiques.','Com explicaven el món els grecs i els romans?'],
    '4,5,6,7':['Déus, ciutats, art i vida quotidiana a Grècia i Roma.','Com era un dia en una ciutat de l’antiguitat?'],
    '8,9,10,11':['Orígens, alfabets i trets comuns del grec i el llatí.','Què tenen en comú els alfabets grec i llatí?'],
    '12,13,14,15':['Fonts escrites, arrels gregues, llatinismes i gèneres literaris.','Quines arrels clàssiques trobem als textos que llegim?'],
    '16,17,18':['Intercanvis culturals i herència grecoromana al llarg de la història.','Com van viatjar les idees pel Mediterrani antic?'],
    '19,20,21':['Mites, art i costums de l’antiguitat que perduren avui.','Quins mites i costums antics perviuen avui?'],
    '8,9,10,11,12,13,14,15':['Alfabets, arrels de les paraules i literatura grega i llatina.','Quines paraules ens han arribat del grec i del llatí?'],
    '16,17,18,19,20,21':['Herència grecoromana en l’art, els mites i els costums actuals.','On reconeixem l’herència de Grècia i Roma?']
  });

  register('Física 1r-3r',[
    'mètode científic',  // 0
    'disseny d’experiments',  // 1
    'ús del laboratori',  // 2
    'unitats i llenguatge científic',  // 3
    'comunicació de resultats',  // 4
    'ciència i societat',  // 5
    'moviment de les partícules',  // 6
    'experiments amb materials',  // 7
    'substàncies pures i mescles',  // 8
    'taula periòdica',  // 9
    'estructura de l’àtom',  // 10
    'propietats de les substàncies',  // 11
    'usos dels compostos químics',  // 12
    'noms i fórmules químiques',  // 13
    'formes d’energia',  // 14
    'energia dels canvis físics i químics',  // 15
    'llum i so',  // 16
    'gràfiques de temperatura',  // 17
    'ús de l’energia a casa i a la indústria',  // 18
    'fonts d’energia i medi ambient',  // 19
    'transferència de calor',  // 20
    'càrregues elèctriques',  // 21
    'muntatge de circuits elèctrics',  // 22
    'producció d’electricitat',  // 23
    'moviment dels cossos',  // 24
    'efectes de les forces',  // 25
    'forces quotidianes',  // 26
    'lleis de Newton',  // 27
    'elasticitat dels materials',  // 28
    'transformacions de la matèria',  // 29
    'canvis físics i químics',  // 30
    'reaccions químiques',  // 31
    'àcids, bases i oxidacions',  // 32
    'conservació de la massa',  // 33
    'factors que modifiquen les reaccions',  // 34
  ],{
    '0,1,2,3,4,5,11,15,17,26':['Disseny d’experiments, unitats de mesura i gràfiques de temperatura.','Com mesurem els canvis de temperatura en un experiment?'],
    '1,6,7,8,11,17,21,24,28,33':'Propietats dels materials, mescles i moviment de les partícules.',
    '12,17,18,21,24,25,26':'Descripció del moviment i efectes de les forces en situacions quotidianes.',
    '1,18,24,25,26,28,30,32':'Experiments amb forces, moviment i deformació de materials elàstics.',
    '1,12,15,16,17,18,19,21,22,23,24,31':'Fonts d’energia, llum, so i funcionament dels circuits elèctrics.',
    '3,8,30,31,33':'Substàncies, canvis físics, reaccions químiques i conservació de la massa.',
    '0,1,2,4,5,10,14,24,28,31':'Mètode científic, experiments de laboratori i comunicació dels resultats.',
    '6,8,10,11,21,26,33':'Estructura de l’àtom, càrregues elèctriques i propietats de les substàncies.',
    '8,10,12,13':'Àtoms, substàncies, mescles i fórmules dels compostos químics.',
    '1,7,17,18,24,25,26,27':'Mesura del moviment, efectes de les forces i lleis de Newton.',
    '16,20,22,23,33':'Transferència de calor, llum, so i producció d’electricitat.',
    '1,3,26,31,33,34':['Reaccions químiques, conservació de la massa i factors que afecten les reaccions.','Què canvia i què es conserva en una reacció química?'],
    '0,1,2,3,4,5':['Mètode científic, treball de laboratori i comunicació de resultats.','Com fem que un experiment es pugui repetir?'],
    '6,7,8,9,10,11,12,13':['Mescles, estructura atòmica, taula periòdica i fórmules químiques.','Com expliquem les propietats de la matèria a partir dels àtoms?'],
    '14,15,16,17,18,19,20,21,22,23':['Formes d’energia, transferència de calor i circuits elèctrics.','Com es transfereix l’energia en un circuit?'],
    '24,25,26,27,28,29,30,31,32,33,34':['Moviment, forces, canvis físics i reaccions químiques.','Com distingim els canvis en el moviment dels canvis en la matèria?']
  });

  register('Física 4t',[
    'disseny d’experiments',  // 0
    'ús del laboratori',  // 1
    'unitats i llenguatge científic',  // 2
    'comunicació de resultats',  // 3
    'ciència i societat',  // 4
    'mescles i dissolucions',  // 5
    'propietats de les substàncies',  // 6
    'models atòmics',  // 7
    'electrons i taula periòdica',  // 8
    'usos dels compostos químics',  // 9
    'càlculs amb mols',  // 10
    'formulació inorgànica',  // 11
    'formulació orgànica',  // 12
    'formes d’energia',  // 13
    'transferències d’energia',  // 14
    'consum energètic',  // 15
    'equacions i gràfics del moviment',  // 16
    'efectes de les forces',  // 17
    'representació amb vectors',  // 18
    'forces de l’entorn',  // 19
    'pressió en fluids',  // 20
    'equacions químiques',  // 21
    'tipus de reaccions',  // 22
    'energia i velocitat de les reaccions',  // 23
  ],{
    '0,1,2,3,4,15,16':['Experiments, mesures i gràfiques per descriure el moviment.','Com representem el moviment d’un objecte del pati?'],
    '3,5,6,7,8,9,10,11,12,14':'Propietats de les substàncies, models atòmics i formulació química.',
    '5,9,12,14,16,17,18,19,20':'Gràfiques del moviment, representació de forces i pressió en fluids.',
    '0,14,16,19,20':['Experiments sobre el moviment, les forces i la pressió en fluids.','Com actuen les forces dins d’un fluid?'],
    '0,6,9,13,14,15':'Formes d’energia, transferències i estimació del consum energètic.',
    '6,13,14,21,22,23':['Equacions químiques, tipus de reaccions, energia i velocitat de reacció.','Com canvien l’energia i la velocitat d’una reacció química?'],
    '0,1,2,3,4':['Disseny d’experiments, ús del laboratori i presentació dels resultats.','Com presentem els resultats d’un experiment?'],
    '5,6,7,8,9,10,11,12':['Dissolucions, models atòmics, taula periòdica i càlculs amb mols.','Com calculem la quantitat de substància d’una dissolució?'],
    '13,14,15,16,17,18,19,20':['Energia, moviment, forces i pressió en fluids.','Com es relacionen les forces, el moviment i l’energia?'],
    '21,22,23':['Equacions químiques, tipus de reaccions i factors que en modifiquen la velocitat.','Com podem accelerar una reacció química?']
  });

  // Música de 1r a 3r i de 4t comparteixen els mateixos enunciats.
  register('Música1r-3r',[
    'escolta i anàlisi musical',  // 0
    'comportament durant l’audició',  // 1
    'música vocal i instrumental',  // 2
    'qualitats del so',  // 3
    'textures i formes musicals',  // 4
    'gèneres musicals',  // 5
    'músics i agrupacions',  // 6
    'propietat intel·lectual',  // 7
    'història de les agrupacions musicals',  // 8
    'músiques tradicionals, populars i urbanes',  // 9
    'lectura de partitures',  // 10
    'interpretació individual i en grup',  // 11
    'intervals, escales i acords',  // 12
    'tècniques vocals i instrumentals',  // 13
    'improvisació musical',  // 14
    'aplicacions de creació musical',  // 15
    'composició amb la veu i el cos',  // 16
    'combinació de música i altres arts',  // 17
  ],{
    '0,1,2,3':'Escolta atenta, qualitats del so i diferències entre veus i instruments.',
    '10,11,12':'Lectura de partitures, intervals, escales i acords.',
    '12,13':'Intervals, escales i acords en la interpretació vocal i instrumental.',
    '13,14,15,16':'Improvisació i composició amb la veu, instruments i eines digitals.',
    '4,5,6,8':'Textures, formes, gèneres musicals i agrupacions de diferents èpoques.',
    '8,9,13':'Interpretació de músiques tradicionals, populars i urbanes.',
    '5,8,9':'Gèneres i agrupacions de la música tradicional, popular i urbana.',
    '0,1':'Escolta atenta i descripció de les obres musicals.',
    '2,3':'Qualitats del so, veus i instruments de diferents cultures.',
    '4,5,6':'Textures, formes, gèneres i artistes musicals.',
    '7,8,9':['Agrupacions musicals, músiques populars i drets d’autor.','Com difonem la música popular respectant l’autoria?'],
    '10,11,12,13':'Lectura de partitures, acords i tècniques d’interpretació.',
    '14,15,16,17':['Improvisació i composició amb la veu, el cos i eines digitals.','Com composem una peça a partir d’una improvisació?'],
    '4,5,6,7,8,9':'Formes musicals, artistes, tradicions i drets d’autor.',
    '0,5,8,9':'Escolta de gèneres i agrupacions de diferents cultures musicals.',
    '5,6':['Gèneres musicals i artistes que els interpreten.','Com reconeixem el gènere musical d’un artista?'],
    '2,13,14':['Interpretació i improvisació amb la veu i els instruments.','Com improvisem amb la veu i els instruments?'],
    '1,13,17':['Escolta i interpretació en projectes que combinen música i altres arts.','Com combinem música i altres arts en una actuació?'],
    '1,2,5,8':'Veus, instruments i agrupacions de diferents gèneres musicals.',
    '1,4':['Escolta atenta de les textures i les formes musicals.','Com reconeixem les capes i les parts d’una peça musical?']
  });

  register('Orientació prof 4t',[
    'l’ésser humà en societat',  // 0
    'estudi del comportament humà',  // 1
    'funcionament del cervell',  // 2
    'hàbits de benestar',  // 3
    'canvis de l’adolescència',  // 4
    'desenvolupament de la personalitat',  // 5
    'gestió de les emocions',  // 6
    'identitat dins del grup',  // 7
    'estereotips de gènere',  // 8
    'experiments de psicologia social',  // 9
    'cultura i formes de pensar',  // 10
    'diversitat cultural',  // 11
    'tipus de societats',  // 12
    'inclusió i convivència',  // 13
    'responsabilitats personals',  // 14
    'processos psicològics',  // 15
    'estratègies d’aprenentatge',  // 16
    'influències de l’entorn social',  // 17
    'autoconeixement i autonomia',  // 18
    'pensament creatiu',  // 19
    'habilitats socials',  // 20
    'ús equilibrat de la tecnologia',  // 21
    'opcions de formació',  // 22
    'orientació acadèmica i professional',  // 23
    'entorn laboral',  // 24
    'treball per compte propi',  // 25
    'qualitats personals',  // 26
    'hàbits saludables',  // 27
    'fases del pla personal',  // 28
    'necessitats de formació',  // 29
    'presa de decisions',  // 30
    'pla de cerca de feina',  // 31
    'accés al mercat laboral',  // 32
  ],{
    '0,1,2,3,4,5,6':['Funcionament del cervell, emocions i canvis de l’adolescència.','Com canvien el cervell i les emocions durant l’adolescència?'],
    '7,8,9,10,11':['Identitat dins del grup, estereotips i diversitat cultural.','Com influeix el grup en la nostra identitat?'],
    '12,13,14,15,16,17':['Convivència, responsabilitats i estratègies per aprendre en societat.','Com aprenem a conviure amb els altres?'],
    '18,19,20,21':['Autoconeixement, creativitat i comunicació personal i digital.','Què comuniquem sobre nosaltres dins i fora de les xarxes?'],
    '22,23,24,25':['Opcions formatives, sortides professionals i treball per compte propi.','Quins camins podem seguir després de l’ESO?'],
    '26,27,28,29,30,31,32':['Qualitats personals, objectius de formació i cerca de feina.','Com preparem un pla per trobar la primera feina?'],
    '7,8,9,10,11,12,13,14,15,16,17':['Identitat, diversitat cultural i inclusió en els grups.','Com construïm un grup que respecti les diferències?'],
    '18,19,20,21,22,23,24,25':['Habilitats personals, opcions de formació i oportunitats laborals.','Quines opcions de futur encaixen amb les nostres habilitats?']
  });

  register('Llatí 4t',[
    'paper de l’humanisme',  // 0
    'llegat de Roma',  // 1
    'evolució del vocabulari llatí',  // 2
    'territori i societat de Roma',  // 3
    'vincles entre passat i present',  // 4
    'temes i personatges clàssics',  // 5
    'textos llatins clàssics',  // 6
    'el llatí com a llengua comuna',  // 7
    'mirada crítica sobre Roma',  // 8
    'arrels, prefixos i sufixos llatins',  // 9
    'significat de paraules noves',  // 10
    'importància del llatí',  // 11
    'ús de mots d’origen llatí',  // 12
    'canvis en la pronunciació',  // 13
    'origen de les paraules',  // 14
    'llatinismes i expressions llatines',  // 15
    'composició i derivació',  // 16
    'parentiu entre llengües',  // 17
    'llatí i expressió escrita i oral',  // 18
    'eines per aprendre llatí',  // 19
    'comentari de textos',  // 20
    'transmissió dels textos',  // 21
    'textos llatins i identitat',  // 22
    'influència de la literatura llatina',  // 23
    'lectura crítica de textos llatins',  // 24
    'alfabet i pronunciació',  // 25
    'casos i funcions sintàctiques',  // 26
    'traducció del llatí',  // 27
    'expressió oral en llatí',  // 28
    'anàlisi i traducció de frases',  // 29
    'recursos digitals d’aprenentatge',  // 30
    'autonomia en l’aprenentatge',  // 31
    'restes materials de Roma',  // 32
    'patrimoni romà',  // 33
    'ecologia en els textos llatins',  // 34
    'conservació del patrimoni',  // 35
    'eines de difusió cultural',  // 36
    'drets d’autor',  // 37
    'avaluació pròpia i entre iguals',  // 38
  ],{
    '0,1,2,3,4,5,6,7,8':['Societat romana, textos clàssics i herència del llatí en el món actual.','Què queda de la societat romana al nostre entorn?'],
    '9,10,11,12,13,14':['Arrels llatines, formació de paraules i canvis de pronunciació.','Com han canviat les paraules des del llatí?'],
    '15,16,17,18,19':['Expressions llatines, paraules derivades i parentiu entre llengües.','Quines expressions llatines fem servir cada dia?'],
    '20,21,22,23,24':['Lectura crítica, transmissió i influència dels textos llatins.','Com ens han arribat els textos llatins?'],
    '25,26,27,28,29,30,31':['Pronunciació, casos, construcció de frases i traducció del llatí.','Com desxifrem el sentit d’una frase en llatí?'],
    '32,33,34,35,36,37,38':['Restes romanes, conservació del patrimoni i respecte pels drets d’autor.','Com expliquem i conservem les restes romanes del nostre entorn?'],
    '9,10,11,12,13,14,15,16,17,18,19':['Arrels llatines, evolució de les paraules i expressions d’ús actual.','On descobrim les arrels llatines de les nostres paraules?'],
    '20,21,22,23,24,25,26,27,28,29,30,31':['Lectura, comentari i traducció de textos llatins.','Com traduïm i interpretem un text llatí?']
  });

  register('Matemàtiques 1r-3r',[
    'recomptes sistemàtics',  // 0
    'notació científica',  // 1
    'estimacions i precisió',  // 2
    'enters, fraccions, decimals i arrels',  // 3
    'història del zero i les xifres',  // 4
    'fraccions a l’antiguitat',  // 5
    'representació de nombres',  // 6
    'tria de la representació numèrica',  // 7
    'càlcul mental',  // 8
    'operacions amb nombres',  // 9
    'operacions inverses',  // 10
    'efectes de les operacions',  // 11
    'propietats de les operacions',  // 12
    'factors primers, múltiples i divisors',  // 13
    'ordenació de fraccions i decimals',  // 14
    'relacions de proporcionalitat',  // 15
    'percentatges',  // 16
    'proporcionalitat directa',  // 17
    'càlculs financers',  // 18
    'decisions de consum',  // 19
    'magnituds mesurables',  // 20
    'unitats de mesura',  // 21
    'comparació d’unitats',  // 22
    'origen dels sistemes de mesura',  // 23
    'instruments de mesura',  // 24
    'longituds, àrees i volums',  // 25
    'teoremes de Tales i Pitàgores',  // 26
    'vistes de cossos geomètrics',  // 27
    'dibuix de figures planes',  // 28
    'estimació de mesures',  // 29
    'precisió de les mesures',  // 30
    'mesura del radi de la Terra',  // 31
    'classificació de figures',  // 32
    'congruència i semblança',  // 33
    'construccions geomètriques',  // 34
    'geometria d’Euclides',  // 35
    'posició i coordenades',  // 36
    'moviments en el pla',  // 37
    'models geomètrics',  // 38
    'geometria i altres matemàtiques',  // 39
    'patrons i regularitats',  // 40
    'fórmules i termes generals',  // 41
    'Fibonacci i proporció àuria',  // 42
    'models algebraics',  // 43
    'interpretació de solucions',  // 44
    'variables',  // 45
    'llenguatge algebraic',  // 46
    'resolució d’equacions',  // 47
    'expressions equivalents',  // 48
    'equacions i sistemes lineals',  // 49
    'representació de funcions',  // 50
    'funcions lineals i no lineals',  // 51
    'relacions entre quantitats',  // 52
    'lectura de gràfiques de funcions',  // 53
    'programació d’algorismes',  // 54
    'problemes amb eines digitals',  // 55
    'lectura de taules i gràfics',  // 56
    'recollida i organització de dades',  // 57
    'creació de gràfics',  // 58
    'mesures de centralització i dispersió',  // 59
    'comparació de dades',  // 60
    'variabilitat de les dades',  // 61
    'càlcul estadístic digital',  // 62
    'preguntes estadístiques',  // 63
    'presentació de dades',  // 64
    'conclusions d’un estudi',  // 65
    'història de l’estadística',  // 66
    'estadística en medicina',  // 67
    'atzar i predicció',  // 68
    'probabilitat i incertesa',  // 69
    'experiments aleatoris',  // 70
    'probabilitat experimental',  // 71
    'orígens de la probabilitat',  // 72
    'regla de Laplace',  // 73
    'curiositat i perseverança',  // 74
    'gestió de les emocions',  // 75
    'canvis d’estratègia',  // 76
    'responsabilitats dins del grup',  // 77
    'treball cooperatiu',  // 78
    'presa de decisions',  // 79
  ],{
    '0,1,3,4,6,8,9,10,11,12,13,14,15,17,27,48,50,65,68':'Càlcul mental, decimals, fraccions i repartiments proporcionals.',
    '20,21,22,23,24,25,27,29,30,33,50,53,69,71':'Unitats, instruments de mesura i càlcul de longituds, àrees i volums.',
    '8,11,28,32,38,39,49,59,66':'Dibuix, classificació de figures planes i models geomètrics.',
    '0,2,3,10,15,21,30,32,34,37,40,41,43,45,48,49,52,53,54,56,75':'Patrons, variables i fórmules per trobar el terme següent d’una sèrie.',
    '15,56,57,58,59,60,64,65,66,68,69,71,73':'Recollida de dades, taules, gràfics i comparació de resultats.',
    '23,39,43,66,74,75,76,77,78,79':'Treball en equip, flexibilitat i perseverança davant d’un problema.',
    '0,1,5,6,7,8,9,10,11,13,14,15,18,34,50,65':'Recomptes, fraccions i càlculs amb diners en situacions de proporcionalitat.',
    '20,21,24,25,26,27,28,29,30,34,69,71,73':'Longituds, àrees i mesures indirectes amb els teoremes de Tales i Pitàgores.',
    '17,21,26,32,33,36,39,63':'Semblança de figures, proporcions i posició en el pla.',
    '0,2,4,6,7,9,15,18,30,32,34,38,40,41,43,46,48,49,50,51,52,53,54,56,75':'Patrons, fórmules i gràfiques per representar relacions entre quantitats.',
    '1,7,15,28,34,50,56,57,58,59,60,63,64,65,66,71,72,73':'Preguntes d’una enquesta, representació de dades i interpretació dels resultats.',
    '0,1,2,6,8,9,11,12,15,26,65':'Estimacions, càlcul mental i proporcionalitat per comparar quantitats.',
    '20,21,24,25,26,27,28,29,30,33,69':'Precisió de les mesures, semblança de figures i teoremes de Tales i Pitàgores.',
    '15,27,34,39,45,48,49,51':['Construccions geomètriques, proporcions i relacions entre variables.','Com representem les proporcions d’una construcció?'],
    '9,11,15,27,30,34,41,42,43,46,47,48,49,50,51,52,53,56,75':'Successió de Fibonacci, proporció àuria i fórmules per descriure patrons.',
    '0,1,7,9,24,34,40,56,57,58,59,61,62,63,64,65,66,68,72':'Organització de dades, gràfics i mesures de centralització i dispersió.',
    '0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28':'Operacions amb nombres, percentatges, proporcionalitat i decisions de consum.',
    '29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45':['Precisió de les mesures, transformacions geomètriques i patrons.','Quins patrons descobrim quan transformem figures?'],
    '46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62':['Equacions, funcions, algorismes i representació de dades.','Com podem representar dades amb equacions i gràfics?'],
    '63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79':'Estudis estadístics, probabilitat i presa de decisions en equip.'
  });

  register('Matemàtiques 4',[
    'recomptes sistemàtics',  // 0
    'estimacions i precisió',  // 1
    'nombres reals',  // 2
    'representació de nombres',  // 3
    'conjunts numèrics',  // 4
    'operacions amb nombres reals',  // 5
    'propietats de les operacions',  // 6
    'nombres irracionals',  // 7
    'aproximacions al nombre pi',  // 8
    'patrons numèrics',  // 9
    'ordenació de nombres reals',  // 10
    'triangle aritmètic',  // 11
    'augments i descomptes percentuals',  // 12
    'mesures de triangles',  // 13
    'raons trigonomètriques',  // 14
    'història de la trigonometria',  // 15
    'propietats de figures i cossos',  // 16
    'geometria plana i de l’espai',  // 17
    'geometria analítica',  // 18
    'origen de les coordenades',  // 19
    'equacions de la recta',  // 20
    'transformacions i homotècies',  // 21
    'models geomètrics',  // 22
    'regles dels patrons',  // 23
    'models algebraics',  // 24
    'interpretació de solucions',  // 25
    'usos de les variables',  // 26
    'història de les variables',  // 27
    'llenguatge algebraic',  // 28
    'expressions equivalents',  // 29
    'representació de funcions',  // 30
    'relacions entre quantitats',  // 31
    'variació de les funcions',  // 32
    'seqüències i bucles',  // 33
    'programació d’algorismes',  // 34
    'problemes amb eines digitals',  // 35
    'lectura de taules i gràfics',  // 36
    'recollida i organització de dades',  // 37
    'creació de gràfics',  // 38
    'comparació de distribucions',  // 39
    'disseny d’estudis estadístics',  // 40
    'presentació de dades',  // 41
    'relació entre dues variables',  // 42
    'història de l’estadística',  // 43
    'experiments aleatoris',  // 44
    'decisions amb probabilitats',  // 45
    'curiositat i perseverança',  // 46
    'gestió de les emocions',  // 47
    'canvis d’estratègia',  // 48
    'responsabilitats dins del grup',  // 49
    'treball cooperatiu',  // 50
    'presa de decisions',  // 51
  ],{
    '0,1,2,3,6,7,8,9,10,11,12,22,33':'Estimacions, nombres reals i càlcul de variacions percentuals.',
    '4,7,14,15,16,18,20,23,29,31,32,44,45':'Raons trigonomètriques, figures geomètriques i equacions de la recta.',
    '5,9,14,20,23,24,27,29,30,31,34,35,40':'Patrons, relacions entre variables i representació de funcions.',
    '9,14,16,18,20,24,28,31,32,45,47':['Geometria analítica, trigonometria i models per descriure canvis.','Com representem els canvis de dues magnituds amb rectes i triangles?'],
    '0,6,30,32,36,37,38,39,40,41,42,43,44,45':'Disseny d’estudis, gràfics i relacions entre dues variables.',
    '0,1,14,24,46,47,48,49,50,51':'Estimacions, models matemàtics i treball cooperatiu.',
    '0,1,2,3,4,5,6,7,8,9,10,11,12':'Nombres reals, patrons numèrics i augments o descomptes percentuals.',
    '13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29':['Trigonometria, coordenades, rectes i transformacions geomètriques.','Com situem i transformem figures en un plànol?'],
    '30,31,32,33,34,35,36,37,38,39,40,41,42,43':['Funcions, programació i anàlisi de dades estadístiques.','Com programem una representació gràfica de dades?'],
    '44,45,46,47,48,49,50,51':['Experiments aleatoris, probabilitat i decisions en equip.','Com prenem decisions quan intervé l’atzar?']
  });

  register('RELIGIÓ CATÒLICA 1r–2n ESO',[
    'dimensions de la vida humana',  // 0
    'relacions personals',  // 1
    'vocació en els relats bíblics',  // 2
    'escolta i empatia',  // 3
    'experiència religiosa',  // 4
    'pregària i contemplació',  // 5
    'la Bíblia com a Paraula de Déu',  // 6
    'aliança i poble a la Bíblia',  // 7
    'Jesucrist i la revelació de Déu',  // 8
    'valors del Regne de Déu',  // 9
    'Maria i l’Església',  // 10
    'creences del Credo',  // 11
    'símbols i celebracions cristianes',  // 12
    'interpretació de l’art religiós',  // 13
    'Jesús i la societat del seu temps',  // 14
    'bé comú a l’Evangeli',  // 15
    'comunitats cristianes',  // 16
    'diversitat religiosa',  // 17
    'injustícia i exclusió a l’entorn',  // 18
    'projectes socials de l’Església',  // 19
  ],{
    '0,1,2':'Relacions personals i vocació en els relats bíblics.',
    '3,4,5':['Escolta, empatia i pregària en la tradició religiosa.','Com ens ajuden l’escolta i la contemplació a entendre els altres?'],
    '6,7,8,9':['Aliança a la Bíblia, vida de Jesús i valors del Regne de Déu.','Què proposa Jesús quan parla del Regne de Déu?'],
    '10,11,12,13':'Maria, el Credo i els símbols cristians en l’art i les celebracions.',
    '14,15,16':['Jesús, la societat del seu temps i el bé comú en les comunitats cristianes.','Com entenen el bé comú les comunitats cristianes?'],
    '17,18,19':'Diversitat religiosa i projectes de l’Església davant de l’exclusió.',
    '0,1,2,3,4,5':'Relacions personals, vocació, escolta i espiritualitat.',
    '14,15,16,17,18,19':'Bé comú, diversitat religiosa i compromís social de les comunitats cristianes.'
  });

  register('RELIGIÓ CATÒLICA 3r–4t ESO',[
    'visió cristiana de la persona',  // 0
    'preguntes sobre el sentit de la vida',  // 1
    'Jesús i la dignitat humana',  // 2
    'sentit de la vida a l’Evangeli',  // 3
    'expressió de les idees pròpies',  // 4
    'fe i raó',  // 5
    'vocació i canvi social',  // 6
    'comunitat dels deixebles de Jesús',  // 7
    'ensenyament social de l’Església',  // 8
    'la Bíblia com a font de coneixement',  // 9
    'identitat de l’Església',  // 10
    'bellesa de l’art religiós',  // 11
    'espiritualitat monàstica',  // 12
    'cristianisme i ciència',  // 13
    'persones compromeses amb el bé comú',  // 14
    'drets humans i sostenibilitat',  // 15
    'projectes socials de l’Església',  // 16
    'ètica social cristiana',  // 17
    'diàleg entre religions',  // 18
    'religions i cultura de pau',  // 19
    'esperança cristiana i santedat',  // 20
  ],{
    '0,1,2,3':'Dignitat humana i sentit de la vida a la llum de l’Evangeli.',
    '4,5,6':['Diàleg entre fe i raó i compromís personal amb el canvi social.','Com dialoguen la fe i la raó davant d’un problema social?'],
    '7,8,9,10':['La Bíblia, la comunitat cristiana i l’ensenyament social de l’Església.','Quin paper té la Bíblia en la vida de les comunitats cristianes?'],
    '11,12,13,14':['Art religiós, vida monàstica i relació entre cristianisme i ciència.','Com es relacionen l’art, la ciència i la tradició cristiana?'],
    '15,16,17':'Drets humans, sostenibilitat i projectes socials de l’Església.',
    '18,19,20':['Diàleg entre religions, construcció de la pau i esperança cristiana.','Com poden contribuir les religions a la pau?'],
    '0,1,2,3,4,5,6':'Sentit de la vida, dignitat humana, fe i compromís social.',
    '15,16,17,18,19,20':'Drets humans, diàleg entre religions i compromís amb la pau.'
  });

  function selection(texts){
    const entries=texts.map(text=>concepts.get(text));
    if(entries.every(Boolean))return summaries.get(key(entries));
  }

  function editorial(texts){return selection(texts)?.line;}
  function challenge(texts){return selection(texts)?.title;}
  function ranked(texts){
    const entries=texts.map(t=>concepts.get(t));
    const ids=new Set(entries.map(t=>t?.id));
    let best=null,similarity=0.49;
    for(const {scores} of summaries.values()){
      if(scores.size>2*ids.size||scores.size*2<ids.size)continue;
      let shared=0;
      for(const id of ids)if(scores.has(id))shared++;
      const ratio=shared/(ids.size+scores.size-shared);
      if(ratio>similarity){similarity=ratio;best=scores;}
    }
    const items=texts.map((text,i)=>({text,id:entries[i]?.id??Infinity,score:best?.get(entries[i]?.id)??1}));
    return items.sort((a,b)=>b.score-a.score||a.id-b.id||a.text.localeCompare(b.text,'ca')).map(t=>t.text);
  }

  // Per a una selecció pròpia, inclou primer un concepte distintiu de
  // cada SA fusionada. Els sabers desmarcats no poden tornar al resum.
  function summarize(a,catalog,texts){
    const line=editorial(texts);
    if(line)return line;
    const groups=Array.isArray(a.summaryGroups)?a.summaryGroups.filter(Array.isArray):[];
    const selected=new Set(a.sab);
    const priority=groups.map(group=>group.find(i=>selected.has(i)&&!groups.some(other=>other!==group&&other.includes(i)))
      ??group.find(i=>selected.has(i))).map(i=>catalog.sab[i]).filter(Boolean);
    const candidates=[...new Set([...priority,...ranked(texts)])];
    const picked=[];
    for(const text of candidates){
      const label=concepts.get(text)?.label||fitxaConcepte(text);
      if(!label||picked.includes(label)||[...picked,label].join(' · ').length>122)continue;
      picked.push(label);
      if(picked.length===4)break;
    }
    if(!picked.length)return;
    const result=picked.length===1?picked[0]:picked.some(label=>label.includes(' i '))
      ?picked.join(' · '):picked.slice(0,-1).join(', ')+' i '+picked.at(-1);
    return result.charAt(0).toUpperCase()+result.slice(1)+(/[.!?…]$/.test(result)?'':'.');
  }
  return {summarize,editorial,challenge,concept:text=>concepts.get(text)?.label};
})();
