'use strict';
const Chronicle=(()=>{
  // Each chapter has four scenes. The experiments are analogies, not reconstructions of the original systems.
  const chapters=[
    ['1950','Pot pensar una màquina?','Els ordinadors ocupen sales senceres. Alan Turing planteja una pregunta difícil. Com podríem investigar si una màquina pot pensar?','El joc de la imitació','Imagina una conversa escrita darrere d’una cortina. Sense veure qui respon, podries distingir una persona d’una màquina? El joc canvia una pregunta abstracta per una prova observable.','Les dues respostes estan preparades per a aquest joc. Quina et sembla més humana?','Una frase natural demostra que qui l’escriu pensa com tu?',['Sí, ho demostra','No ho podem concloure'],1,'Una conversa és una pista sobre el comportament. Per si sola no ens explica què passa a dins. Quines altres capacitats voldries posar a prova?','Turing · Mind','https://doi.org/10.1093/mind/LIX.236.433'],
    ['1956','Una idea rep un nom','L’estiu del 1956 un grup d’investigadors es reuneix a Dartmouth, als Estats Units. Volen estudiar com es podrien reproduir capacitats intel·ligents amb màquines.','Un camp de recerca','L’expressió «intel·ligència artificial» ja apareixia a la proposta de 1955 de John McCarthy i els seus col·legues. La trobada va reunir preguntes sobre llenguatge, raonament i aprenentatge.','Fes d’investigador. Tria una capacitat i observa com es transforma en una prova concreta.','Què van aconseguir a Dartmouth?',['Impulsar un camp de recerca','Construir una ment humana completa'],0,'Donar un nom al repte va ajudar a compartir idees. Encara calia descobrir com ensenyar una tasca a una màquina.','Dartmouth','https://ai.dartmouth.edu/founding-and-future-ai'],
    ['1958','Una màquina que aprèn','Frank Rosenblatt investiga el perceptró. Aquesta neurona artificial pot canviar la importància que dona a les pistes quan s’equivoca.','Una frontera que es mou','Imaginem fruites de mida diferent. Per separar-les fem servir un llindar, un valor que marca on canvia la resposta. Si la frontera s’equivoca, la corregim. És una versió amb una sola entrada.','La pera pesa 160 g. El model diu «poma» per sota del llindar. Mou la frontera fins que encerti les dues fruites.','Què canvia quan el model aprèn?',['El pes de la fruita','La regla interna de decisió'],1,'El model ajusta paràmetres. Una sola frontera té límits. Si totes dues fruites pesessin el mateix, caldria una pista nova.','Cornell','https://news.cornell.edu/stories/2019/09/professors-perceptron-paved-way-ai-60-years-too-soon'],
    ['1966','ELIZA et respon','Al MIT, Joseph Weizenbaum crea ELIZA. En un dels seus guions, el programa retorna preguntes que poden fer sentir que algú ens escolta.','Paraules que activen regles','El programa busca un patró a la frase, selecciona una plantilla i hi col·loca fragments del missatge. Pot semblar una conversa sorprenentment natural.','Escriu una frase que comenci amb «Estic» i mira la regla. Després prova una frase sense aquesta paraula. Evita dades personals.','Per què la resposta sembla personal?',['Reutilitza una part del missatge','Ha sentit la mateixa emoció'],0,'En la nostra versió hi ha una regla i una resposta de reserva. L’ELIZA històrica feia servir molts més patrons. Una frase convincent pot sortir d’un mecanisme senzill.','MIT CSAIL','https://www.csail.mit.edu/news/eliza-wins-peabody-award'],
    ['1970–80','El coneixement en regles','Com podríem compartir l’experiència d’una persona experta? Alguns equips escriuen moltes regles per ajudar a resoldre problemes d’un àmbit concret.','Si passa això…','Un sistema expert consulta fets i aplica regles. Per exemple, si un robot no s’encén i la bateria és buida, podem suggerir que es revisi la càrrega.','Diagnostica una avaria del robot. Canvia un símptoma i mira quina regla s’activa.','Si apareix una avaria que les regles no preveuen, què convé fer?',['Inventar una solució','Reconèixer el límit i consultar algú'],1,'Les regles poden ser útils i fàcils de seguir. Escriure totes les excepcions del món real és molt més difícil.','Computer History Museum','https://tcm.computerhistory.org/CHMfiles/Expert%20Systems%20Wall%201985-1986.pdf#page=1'],
    ['Anys 70 i 80–90','Els hiverns de la IA','En diversos períodes, els resultats no van complir algunes promeses. Van baixar l’entusiasme i part del finançament. En diem hiverns de la IA. La recerca va continuar.','Promeses i recursos','Una demostració amb tres objectes pot impressionar. Reconèixer milers d’objectes diferents demana altres dades, temps de càlcul i recursos. També calen idees que funcionin.','Administra el laboratori fictici. Canvia exemples, càlcul i pressupost. Mira què limita el projecte. Els valors són inventats.','Si una demostració petita funciona, podem prometre que reconeixerà qualsevol objecte?',['Primer cal comprovar-ne els límits','Sí, ja ho hem demostrat'],0,'Els retrocessos no tenen una causa única. Contrastem les promeses amb les proves, els recursos i el temps disponibles.','IBM · Història de la IA','https://www.ibm.com/think/topics/history-of-artificial-intelligence'],
    ['1997','Una victòria als escacs','Deep Blue, d’IBM, guanya un matx al campió mundial d’escacs Garri Kaspàrov. La màquina combina cerca ràpida i avaluació de posicions.','Imaginar jugades','Una jugada pot tenir moltes respostes. Cada resposta obre noves branques. En el nostre arbre de joguina sempre hi ha dues opcions per torn. Als escacs el nombre varia.','Tria una primera jugada i augmenta la profunditat. Compta les possibilitats del darrer nivell.','Guanyar als escacs demostra que també sap cuinar?',['Sí, ha après qualsevol tasca','No, està especialitzada'],1,'Ser excel·lent en una tasca concreta no garanteix poder-ne resoldre una de diferent. Tornarem als jocs quan arribem al 2016.','IBM · Deep Blue','https://www.ibm.com/history/deep-blue'],
    ['Anys 2000','Molts més exemples','Amb més imatges digitals i més capacitat de càlcul es poden provar models amb col·leccions de dades més grans. Qui decideix què hi entra?','Quantitat i varietat','Si només veiem pomes vermelles i peres verdes, el color sembla una pista perfecta. Una poma verda nova deixa el problema al descobert.','Afegeix còpies o una poma verda i prova la regla «verd = pera». Quants exemples la contradiuen?','Què ajuda a detectar aquest problema?',['Incloure casos diferents','Repetir la mateixa pera'],0,'La varietat fa visibles els límits de la regla. Després caldrà trobar altres pistes, com la forma.','IBM · Història de la IA','https://www.ibm.com/think/topics/history-of-artificial-intelligence'],
    ['2012','Aprendre a mirar','L’equip d’Alex Krizhevsky, Ilya Sutskever i Geoffrey Hinton destaca a la competició ImageNet amb una xarxa profunda coneguda com a AlexNet.','De píxels a patrons','Una xarxa profunda combina informació en moltes capes. Les primeres poden detectar canvis de color o contorns i les següents poden combinar patrons més complexos.','Mou-te entre píxels, contorns i formes. És una il·lustració preparada de les capes d’una xarxa.','Què aprèn la xarxa durant l’entrenament?',['Una fotografia perfecta de cada fruita possible','Pesos que permeten detectar i combinar patrons'],1,'Una xarxa pot reconèixer exemples nous, però es pot confondre si ha après a mirar el fons o la llum.','Article original · NeurIPS','https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html'],
    ['2016','Aprendre jugant','AlphaGo derrota Lee Sedol per quatre partides a una al joc de go. El programa combina xarxes neuronals, cerca i aprenentatge a partir de partides.','Quines branques val la pena mirar?','Les xarxes orienten la cerca suggerint moviments prometedors i estimant posicions. L’equip va aprofitar partides humanes i entrenament jugant contra si mateix.','Prova una estratègia al tauler reduït. Observa com varia la valoració després de les partides de mostra. Les dades són fictícies.','Què afegeix AlphaGo a la cerca en aquesta comparació amb Deep Blue?',['Xarxes entrenades per orientar la cerca','La possibilitat de guanyar sense calcular res'],0,'Tots dos sistemes fan cerca. AlphaGo combina la cerca amb patrons apresos i entrenament per reforç. La nostra mitjana només il·lustra com l’experiència pot canviar una estimació.','Google DeepMind','https://deepmind.google/blog/deep-reinforcement-learning/'],
    ['2017–22','Les màquines escriuen','L’any 2017 es presenta el Transformer. El 2022, ChatGPT permet a molta gent conversar amb un model de llenguatge. Tornem al terminal d’ELIZA.','El context dona pistes','L’atenció d’un Transformer relaciona peces del text. Un model de llenguatge pot calcular probabilitats per a la peça següent i repetir l’operació. També pot produir errors convincents.','Tria una frase i compara dues respostes preparades. Descobreix la diferència entre una plantilla i una possible generació.','Una resposta ben escrita és sempre correcta?',['Sí, si sembla segura','Cal verificar les afirmacions'],1,'Una resposta natural no és una garantia de veritat. Per entendre millor el món, altres investigadors també estudien com anticipar què passarà en un vídeo.','Transformer · Google Research','https://research.google/pubs/attention-is-all-you-need/'],
    ['2022–25','JEPA i els models del món','Yann LeCun proposa JEPA el 2022. El 2024 es presenta V-JEPA per aprendre amb vídeos. V-JEPA 2-AC incorpora accions per estudiar la planificació robòtica el 2025.','Predir en un espai abstracte','En lloc de reconstruir tots els detalls d’una escena, el predictor intenta anticipar una representació del fragment ocult. Simplificarem el codi amb la posició i la velocitat.','Tria un impuls i fes una predicció. El simulador comparteix el predictor didàctic del laboratori 7.','Què fa la versió de classe?',['Aprèn amb vídeos reals','Utilitza un codi de moviment preparat'],1,'El model real aprèn representacions amb xarxes. El nostre exemple aïlla la idea de predir les conseqüències de les accions. Hi ha moltes línies de recerca obertes.','Meta · V-JEPA','https://ai.meta.com/blog/v-jepa-yann-lecun-ai-model-video-joint-embedding-predictive-architecture/'],
    ['2050?','Escriu el pròxim capítol','Imaginem que som al 2050. Han passat cent anys des de la pregunta de Turing. Quina màquina voldries inventar per ajudar les persones?','Una decisió humana','Tornem al poema. «Dins un cos de ferro fred, un petit robot somiava…» La màquina pot continuar el vers. Qui decideix per a què la volem i quins riscos acceptem?','Dissenya una IA. Concreta el problema, les dades, un risc i una mesura que permeti a una persona intervenir.','Quina part d’aquest futur imaginari és una previsió segura?',['Cap. Estem imaginant possibilitats','Tot passarà exactament així'],0,'El futur de la intel·ligència artificial també depèn de tu. Comparteix el teu projecte amb la classe i demana que algú en trobi un punt feble.','Tornem a Turing','https://doi.org/10.1093/mind/LIX.236.433']
  ];
  const exercises=[
    [0,'El joc de la imitació','Què t’ha fet pensar que una resposta semblava humana? Què no pots saber només llegint-la?'],
    [3,'Dins d’ELIZA','Escriu una frase que activi la regla i una que no. Com s’ha construït la resposta?'],
    [5,'Els hiverns de la IA','Quina promesa faries més modesta i per què? Dona un exemple de recurs que faltava.'],
    [9,'Deep Blue i AlphaGo','Què tenen en comú? Com aprofita AlphaGo les partides anteriors?'],
    [10,'Dues maneres de conversar','En què es diferencien la plantilla d’ELIZA i la generació de text? Com comprovaries una resposta?'],
    [12,'La meva IA del 2050','Qui podria aturar la teva IA si s’equivoqués? Explica com ho faria.']
  ];
  const blank=()=>({chapter:0,scene:-1,done:chapters.map(()=>false),tried:chapters.map(()=>false),notes:exercises.map(()=>''),future:['','','',''],free:false});
  const valid=a=>a&&Number.isInteger(a.chapter)&&a.chapter>=0&&a.chapter<13&&Number.isInteger(a.scene)&&a.scene>=-1&&a.scene<=3&&typeof a.free==='boolean'&&
    ['done','tried'].every(k=>Array.isArray(a[k])&&a[k].length===13&&a[k].every(b=>typeof b==='boolean'))&&
    ['notes','future'].every(k=>Array.isArray(a[k])&&a[k].length===(k==='notes'?6:4)&&a[k].every(t=>typeof t==='string'&&t.length<=1000));
  const passed=(a,i)=>a.done[exercises[i][0]]&&!!a.notes[i].trim()&&(i!==5||a.future.every(t=>t.trim()));
  const count=a=>exercises.filter((_,i)=>passed(a,i)).length;
  const design=['Quin problema resoldrà?','De quines dades aprendrà?','Què podria sortir malament?','Quin límit li posaries?'];
  function paper(a){
    return [0,3].map(offset=>`<section class="bookPage"><h2>Història de la IA · ${count(a)}/6</h2>${exercises.slice(offset,offset+3).map(([,name,q],j)=>`<div class="paperPart"><h3>H${j+offset+1} · ${name} ${passed(a,j+offset)?'✓':''}</h3><p>${q}</p><p>${esc(a.notes[j+offset])||'_____________________________________________'}</p></div>`).join('')}${offset?design.map((q,i)=>'<p>'+q+' '+(esc(a.future[i])||'___________________')+'</p>').join(''):''}</section>`).join('');
  }
  let a,saveToBook,exitAction,rate=1;
  const storeKey='thosai.historia.1';
  const dialog=()=>$('timeMachine');
  const words=(x,y,t,size=17,fill='#fff')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" font-weight="600">${esc(t)}</text>`;
  const tile=(x,y,w,h,fill='#233750',r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const dot=(x,y,r=6,fill='#ffce81')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const line=(x,y,u,v,col='#9eadc5')=>`<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${col}" stroke-width="2"/>`;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const anim=(body,i=0,kind='pulse')=>`<g class="ht-${kind}" style="--delay:${i*.16}s">${body}</g>`;
  const art=(body,desc)=>`<svg class="hArt" viewBox="0 0 520 275" role="img" aria-label="${esc(desc)}">${body}</svg>`;
  const term=(x,y,w,h)=>tile(x,y,w,h,'#c9b392',14)+tile(x+12,y+12,w-24,h-24,'#131f24',10);
  function cabinet(dark=false){
    return many(3,i=>{
      const x=56+140*i;
      return tile(x,37,128,199,'#817768')+tile(x+5,41,118,184,'#b9b19e')+tile(x+12,51,104,75,'#34414a')+
        many(2,j=>anim(dot(x+39+j*51,87,22,'#cac9bd')+dot(x+39+j*51,87,8,'#465461')+line(x+39+j*51,78,x+39+j*51,67,'#334352'),j,'turn'))+
        tile(x+12,138,104,42,'#263039')+many(16,j=>anim(dot(x+20+(j%8)*12,148+18*Math.floor(j/8),3,dark&&j>2?'#383d42':j%3?'#ffc879':'#78ffe1'),j))+
        many(5,j=>line(x+14,191+j*6,x+114,191+j*6,'#7f796a'));
    })+line(32,237,488,237);
  }
  function fruit(x,y,pear,green=false){
    return `<g transform="translate(${x} ${y})"><path d="M0 -12Q-6 -30 11 -33" stroke="#aa8050" stroke-width="4" fill="none"/><path d="M1 -24Q-17 -23 -20 -37Q0 -38 1 -24" fill="#6cc589"/>${pear?'<path d="M-9 -16Q0 -30 9 -16C12 3 28 6 21 21Q0 38 -21 21C-28 6 -12 3 -9 -16" fill="#b9da63"/>':dot(-7,1,18,green?'#69dc93':'#ff716d')+dot(7,1,18,green?'#69dc93':'#ff716d')}</g>`;
  }
  function tree(depth=3,left=true){
    let out='';
    for(let d=0;d<=depth;d++){
      const n=2**d;
      out+=many(n,j=>{
        const x=(j+.5)*480/n+20,y=36+d*49,chosen=left?j<n/2:j>=n/2;
        return anim((d?line((Math.floor(j/2)+.5)*960/n+20,y-49,x,y,chosen?'#6be3be':'#667b90'):'')+dot(x,y,Math.max(4,10-d),chosen?'#78f0c6':'#8c9eb8'),d,'in');
      });
    }
    return out+words(260,260,2**depth+' possibilitats al darrer nivell');
  }
  function board(n=0){
    return tile(146,20,228,228,'#cba779')+many(9,i=>line(160,34+25*i,360,34+25*i,'#574433')+line(160+25*i,34,160+25*i,234,'#574433'))+
    [20,30,40,52,61,59,39,23,41,32,14,33,56,65,21,31].slice(0,6+n).map((p,i)=>anim(dot(160+p%9*25,34+Math.floor(p/9)*25,11,i%2?'#fff9e9':'#142031'),i,'in')).join('');
  }
  function vision(level){
    return many(14,i=>many(14,j=>{
      const d=Math.hypot(i-6.5,j-7.5),inFruit=d<5;
      const col=level===0?(inFruit?'#f27364':j<4&&i===7?'#79c38d':'#324862'):Math.abs(d-5)<.55?'#8bf7bf':'#25344a';
      return tile(160+i*14,24+j*14,13,13,col,1);
    }))+ (level===2?tile(150,16,220,210,'#14283d')+'<g transform="translate(260 124) scale(3.2)">'+fruit(0,0,false)+'</g>':'')+words(260,256,['Píxels','Contorns','Forma combinada'][level]);
  }
  function rewind(){
    const phone=tile(207,18,106,210,'#a5acc8',19)+tile(212,23,96,200,'#152339',16)+tile(239,29,42,7,'#49556b')+
      many(6,i=>tile(221+i%2*13,57+i*25,63,18,i%2?'#40d4af':'#697cb4'));
    const laptop=tile(117,45,286,165,'#9dacbc',10)+tile(125,53,270,149,'#1d3348')+tile(82,208,356,12,'#bec9d6')+
      many(4,i=>tile(142+i%2*71,71+i*30,149,20,i%2?'#509686':'#83a6d9'));
    const crt=term(150,20,220,168)+tile(218,187,84,21,'#c7bd98')+tile(147,201,226,9,'#b7b08d')+
      words(212,69,'> _',24,'#7fee8e')+many(3,i=>tile(184,93+17*i,142-23*i,5,'#5faa73'));
    return art([phone,laptop,crt,cabinet()].map((shape,i)=>`<g class="htEra e${i}">${shape}${words(260,264,['Avui','Anys 2000','Anys 80','Anys 50'][i],19,'#ffce94')}</g>`).join(''),'Viatge del telèfon mòbil a les màquines dels anys cinquanta');
  }
  const stories=[
    [['Pregunta escrita','Què és la pluja?'],['Resposta rere la cortina','Gotes que cauen dels núvols.'],['El teu veredicte','Qui ha escrit la resposta?']],
    [['Capacitat humana','Reconèixer una fruita'],['Pregunta científica','En quines pistes ens fixem?'],['Prova','Presentem una fruita nova.']],
    [['Exemple conegut','Pera de 160 g'],['Error amb un llindar de 180 g','160 és menor que 180 → poma'],['Ajust a 150 g','160 supera 150 → pera']],
    [['Missatge','Estic preocupat.'],['Patró i fragment','Estic  +  preocupat'],['Plantilla','Per què estàs preocupat?']],
    [['Fets','El robot no arrenca. La pila és buida.'],['Regla','Si es donen totes dues condicions…'],['Consell','Comprova la càrrega de la pila.']],
    [['Demostració','Encerta tres objectes coneguts.'],['Promesa','«Reconeixerà qualsevol objecte!»'],['Prova nova','Falla amb una fruita vista de costat.']],
    [['Primer torn','Dues opcions'],['Segon torn','2 × 2 = 4 continuacions'],['Tercer torn','4 × 2 = 8 continuacions']],
    [['Mostra inicial','Poma vermella i pera verda'],['Regla provisional','Si és verda, és una pera.'],['Contraexemple','Una poma verda!']],
    [['Primera pista','Canvis de color entre píxels'],['Pistes combinades','Vores, corbes i textures'],['Sortida possible','La forma recorda una poma.']],
    [['Posició del tauler','Hi ha molts moviments legals.'],['Xarxa neuronal','Quins semblen més prometedors?'],['Cerca','Què podria respondre el rival?']],
    [['Context','El robot ha trobat una…'],['Opcions fictícies','clau 50 %   ·   pista 30 %   ·   caixa 20 %'],['Un possible resultat','El robot ha trobat una clau…']],
    [['Context visible','De la casella 2 a la 4'],['Codi de classe','Posició 4 · velocitat 2'],['Predicció amb velocitat constant','Un instant després → casella 6']],
    [['Problema','Malbaratem aigua a l’hort.'],['Proposta','Una IA que decideixi quan regar.'],['Límit','Una persona pot aturar el reg.']]
  ];
  function processView(c){
    return '<div class="hFlow">'+stories[c].map(([title,t],i)=>`<div style="--step:${i}"><strong>${i+1} · ${title}</strong><span>${t}</span></div>`).join('')+'</div>';
  }
  const inHistory=html=>html.replaceAll('wSky','htSky').replaceAll('wGrid','htGrid').replaceAll('wBall','htBall');
  function illustration(c){
    let b='';
    switch(c){
      case 0:b=cabinet()+anim(tile(136,95,248,58,'#142637')+words(260,132,'Qui hi ha a l’altre costat?',18),'2','in');break;
      case 1:b=tile(94,59,332,154,'#a67e56',74)+['Parlar','Aprendre','Raonar','Jugar'].map((t,i)=>{
        const x=180+i%2*158,y=108+Math.floor(i/2)*62;
        return anim(tile(x-65,y-23,130,45,'#f5e9d2')+words(x,y+6,t,18,'#243146'),i*2,'in');
      }).join('')+many(6,i=>dot(147+(i%3)*112,i<3?30:241,16,'#7f9b9e'));break;
      case 2:b=fruit(91,92,false)+fruit(91,195,true)+line(124,92,266,141)+line(124,195,266,141)+anim(dot(266,141,39,'#39c0ae'))+words(266,149,'Σ',27,'#102233')+line(305,141,419,141)+anim(dot(420,141,24,'#feb269'),3)+words(260,252,'Entrades   →   Neurona   →   Sortida');break;
      case 3:b=term(42,25,436,211)+words(260,95,'> Estic cansat.',22,'#94f0b9')+anim(words(260,152,'Per què estàs cansat?',22,'#94f0b9'),4,'in')+anim(tile(97,179,13,18,'#94f0b9'));break;
      case 4:b=['Si la bateria és buida…','i el robot no s’encén…','revisa la càrrega.'].map((t,i)=>anim(tile(72,20+i*85,376,59,i===2?'#1a715e':'#334963')+words(260,57+i*85,t,19)+(i<2?line(260,79+i*85,260,105+i*85):''),i*3,'in')).join('');break;
      case 5:b=cabinet(true)+many(35,i=>anim(dot(26+i*107%468,i*59%190,2+i%3,'#daeeff'),i%11,'snow'));break;
      case 6:b=tree(4);break;
      case 7:b=many(24,i=>anim(fruit(62+i%6*79,46+Math.floor(i/6)*61,i%3===0,i===14),i/2,'in'));break;
      case 8:b=vision(0)+anim(tile(147,114,221,4,'#7dffcf'),0,'scan');break;
      case 9:b=board(10);break;
      case 10:b=['El','robot','ha','trobat','una','…'].map((t,i)=>anim(tile(21+i*80,104,72,48,i===5?'#267567':'#304868')+words(57+i*80,135,t),i,'in')).join('')+many(5,i=>anim(`<path d="M${57+i*80} 104Q${245+i*40} ${12+i*11} 457 104" stroke="#89c5ee" fill="none" stroke-width="2"/>`,i))+anim(words(260,216,'clau   ·   caixa   ·   pista',20,'#82e5c4'),6,'in');break;
      case 11:b=line(38,194,482,194)+anim(dot(71,171,22,'#ffb064'),0,'roll')+tile(190,54,143,139,'#3a526e')+words(260,136,'?',44)+words(260,242,'Què hi ha darrere?');break;
      case 12:b=many(9,i=>anim(tile(24+i*53,216-(i*71%138),48,48+i*71%138,'#314964')+many(3,j=>tile(31+i*53+j*12,226-(i*71%138),6,9,'#65e0bb')),i,'in'))+words(260,57,'2050?',56,'#86f9ce');break;
    }
    return art(b,chapters[c][1]);
  }
  const button=(id,t,primary=false)=>btn('ht'+id,'',t,t,primary?'primary':'');
  const row=html=>'<div class="hRow">'+html+'</div>';
  const sheet=html=>'<div class="hSheet">'+html+'</div>';
  const inputs=(items,id)=>row(items.map((t,i)=>button(id+i,t)).join(''));
  const box='<div id="htResult" role="status"></div>';
  const textarea=(id,q,t)=>`<label class="field">${q}<textarea maxlength="1000" rows="2" id="ht${id}">${esc(t)}</textarea></label>`;
  function game(c){
    switch(c){
      case 0:return sheet('Què fas quan plou?')+inputs(['A · Escolto la pluja.','B · Busco un paraigua.'],'Play')+box;
      case 1:return inputs(['Parlar','Aprendre','Raonar'],'Play')+box;
      case 2:return '<div id="htDrawing"></div>'+range('htThreshold','Llindar',185,100,200,5,' g')+box;
      case 3:return '<label class="field">La teva frase<input id="htInput" type="text" maxlength="96" value="Estic cansat"></label>'+row(button('Send','Envia',true)+button('Other','Prova una altra frase'))+box;
      case 4:return inputs(['No s’encén · bateria buida','No s’encén · bateria plena','S’encén i no es mou'],'Play')+box;
      case 5:return range('htData','Exemples disponibles',2,1,10)+range('htCompute','Capacitat de càlcul',4,1,10)+range('htFunds','Pressupost',5,1,10)+box;
      case 6:return '<div id="htDrawing"></div>'+inputs(['A · Esquerra','B · Dreta'],'Play')+range('htDepth','Torns',1,1,4)+box;
      case 7:return '<div id="htDrawing"></div>'+inputs(['Repeteix la pera','Afegeix la poma verda'],'Play')+box;
      case 8:return '<div id="htDrawing"></div>'+inputs(['Píxels','Contorns','Forma'],'Play')+box;
      case 9:return '<div id="htDrawing"></div>'+inputs(['Juga al centre','Juga a la vora'],'Play')+box;
      case 10:return inputs(['Estic cansat','Estic preparant un circuit'],'Play')+box;
      case 11:return '<div id="htDrawing"></div>'+inputs(['Impuls −1','Sense impuls','Impuls +1'],'Play')+box;
      case 12:return design.map((q,i)=>textarea('Future'+i,q,a.future[i])).join('')+button('Plan','Revisa el meu projecte')+box;
    }
  }
  function bindGame(c){
    let mask=0,n=0,plays=0,left=true;
    const goStats=[[0,0],[0,0]];
    const value=id=>+$('ht'+id).value;
    const draw=html=>$('htDrawing').innerHTML=inHistory(html);
    const show=(t,ok=true)=>{
      $('htResult').innerHTML=sheet(t);
      if(ok){a.tried[c]=true;persist()}
      if(c===12&&!ok){a.tried[c]=false;persist()}
      $('htNext').disabled=!a.tried[c]&&!a.free;
    };
    const play=i=>{
      mask|=1<<i;
      if(c===0)show('Has triat '+(i?'B':'A')+'. Les dues frases les hem escrit per al joc. Les paraules, soles, et permetien saber-ne l’origen?');
      if(c===1)show(['Donem a la màquina una pregunta en català. La resposta té sentit?','Li mostrem deu fruites i reservem l’onzena. La sabrà reconèixer?','Tots els robots de la caixa tenen rodes. Aquest robot és de la caixa. Té rodes?'][i]);
      if(c===4)show(['Si no s’encén i la bateria és buida → revisa la càrrega.','Si no s’encén i la bateria és plena → comprova l’interruptor.','Si s’encén i no es mou → revisa si les rodes estan bloquejades.'][i]+' Són suggeriments, no diagnòstics segurs.');
      if(c===6){left=!i;depth(true)}
      if(c===7){
        if(!i)n=Math.min(5,n+1);
        draw(art(fruit(65,90,false)+many(n+1,j=>fruit(49+j*84,202,true))+(mask&2?fruit(200,90,false,true):''),'Exemples de fruites'));
        show(mask&2?'Una poma verda contradiu la regla. Repetir les peres no ha resolt el problema.':'Cap contradicció. Prova ara la poma verda.',!!(mask&2));
      }
      if(c===8){draw(art(vision(i),'Capes il·lustratives'));show(['Cada quadrat conté informació de color.','Els canvis de color dibuixen el contorn.','Combinar pistes pot ajudar a identificar una poma.'][i]+' Visita les tres vistes.',mask===7)}
      if(c===9){
        const stats=goStats[i],result=stats[1]%4<(i?1:3);
        stats[1]++;plays++;if(result)stats[0]++;
        draw(art(board(plays%11),'Partides simulades'));
        show((result?'Victòria':'Derrota')+' · '+(i?'Vora':'Centre')+'<hr>'+goStats.map(([w,t],j)=>(j?'Vora':'Centre')+' · '+(t?w+' de '+t+' ('+pct(w/t)+')':'cap prova')).join('<br>')+
          '<br>'+(mask!==3?'Prova també l’altra estratègia.':'Repeteix les jugades. Al go real, l’encert depèn de tota la posició.'),mask===3);
      }
      if(c===10)show('<b>Plantilla</b><br>Per què estàs '+(i?'preparant un circuit':'cansat')+'?<hr><b>Generació simulada</b><br>'+(i?'Quins components tens? Podem dibuixar com connectar la pila a la bombeta.':'Vols que dividim la feina en passos més curts?')+'<hr>Compara les dues frases inicials.',mask===3);
      if(c===11){
        const m=WorldLab.train({...WorldLab.initial(),push:i-1},16);
        const r=WorldLab.predict(m).record;
        draw(WorldLab.track(m,0));show('El codi inicial és [0, 2]. Després de dos instants, la previsió és '+fmt(r.guess)+'. '+button('Reveal','Mostra el resultat'),false);
        on('htReveal',()=>{draw(WorldLab.track(m,1,true));show('Previsió · '+fmt(r.guess)+' &nbsp; Real · '+fmt(r.actual)+' &nbsp; Error · '+fmt(r.error))});
      }
    };
    for(let i=0;i<3;i++)on('htPlay'+i,()=>play(i));
    function threshold(changed){
      const t=value('Threshold'),x=52+(t-100)*4;
      draw(art(fruit(132,137,false)+fruit(292,137,true)+line(x,39,x,198,'#ffb17a')+words(132,226,'120 g')+words(292,226,'160 g')+words(260,30,'Poma   ←   llindar   →   Pera'),'Llindar entre fruites'));
      const ok=t>120&&t<=160;
      show(ok?'Les dues fruites estan ben classificades.':'El model diu que totes dues són '+(t<=120?'peres.':'pomes.'),changed&&ok);
    }
    function resources(changed){
      const vals=['Data','Compute','Funds'].map(value),b=Math.min(...vals);
      show('Capacitat del projecte · '+b+'/10<progress max="10" value="'+b+'"></progress>Ens limita '+['la quantitat d’exemples','el càlcul disponible','el pressupost'][vals.indexOf(b)]+'. Prova de millorar el valor més baix.',changed);
    }
    function depth(changed){draw(art(tree(value('Depth'),left),'Arbre de jugades'));show('Cada torn duplica les branques. Puja fins a quatre torns. En escacs també es descarten camins poc útils.',changed&&value('Depth')===4)}
    if(c===2){threshold(false);on('htThreshold',()=>threshold(true),'input')}
    if(c===3){
      const respond=()=>{
        const t=$('htInput').value.trim(),part=/^estic\s+(.+?)\s*[.!?]*$/i.exec(t)?.[1];
        if(!t)return;
        mask|=part?1:2;
        show((part?'Per què estàs '+esc(part)+'?<hr>Estic ___ → Per què estàs ___?':'Explica’m més coses.<hr>No s’ha trobat «Estic…». Activem la resposta de reserva.')+'<br>Prova els dos casos.',mask===3);
      };
      on('htSend',respond);on('htOther',()=>{$('htInput').value='Tinc un examen';respond()});
      on('htInput',e=>{if(e.key==='Enter')respond()},'keydown');
    }
    if(c===5){resources(false);for(const id of ['Data','Compute','Funds'])on('ht'+id,()=>resources(true),'input')}
    if(c===6){depth(false);on('htDepth',()=>depth(true),'input')}
    if([7,8,9,11].includes(c))draw(c===11?WorldLab.track(WorldLab.initial()):art(c===7?fruit(65,90,false)+fruit(49,202,true):c===8?vision(0):board(),'Prova interactiva'));
    if(c===12){
      design.forEach((_,i)=>on('htFuture'+i,e=>{a.future[i]=e.target.value;a.tried[12]=false;$('htNext').disabled=!a.free;persist()},'input'));
      on('htPlan',()=>{const ok=a.future.every(t=>t.trim());show(ok?'Disseny desat. Comparteix-lo amb algú i busca un risc que no hagis previst.':'Completa els quatre apartats.',ok)});
    }
  }
  const shortDates=['1950','1956','1958','1966','Regles','Hiverns','1997','2000','2012','2016','2017','JEPA','2050'];
  const stages=['Situa’t','Observa','Experimenta','Reflexiona'];
  const labLinks={2:0,7:3,8:2,9:4,10:5,11:6};
  const keyFor=(c)=>exercises.findIndex(e=>e[0]===c);
  function persist(){
    if(saveToBook)saveToBook(a);
    else try{sessionStorage.setItem(storeKey,JSON.stringify(a))}catch{}
    if($('htCount'))$('htCount').textContent=a.done.filter(Boolean).length+'/13 capítols · '+count(a)+'/6 activitats';
  }
  function open(snapshot=null,save=null,exit=null,target=null){
    if(dialog().open)return;
    pause();if(learning())guides[lab].pause?.();
    saveToBook=save;exitAction=exit;
    if(snapshot)a=structuredClone(snapshot);
    else{
      try{a=JSON.parse(sessionStorage.getItem(storeKey))}catch{a=null}
      if(!valid(a))a=blank();
    }
    if(target!==null){a.chapter=target;a.scene=0}
    const d=dialog();d.showModal();
    d.oncancel=e=>{e.preventDefault();close()};
    render();
  }
  function close(target=null){
    HistoryVoice.detach(true);persist();const back=exitAction;
    dialog().close();dialog().replaceChildren();saveToBook=null;exitAction=null;
    if(target!==null){if(back)back(true);activate(target);if(!learning())$('learn').click();window.scrollTo(0,0)}
    else if(back)back(false);
  }
  function go(chapter,scene=0){a.chapter=chapter;a.scene=scene;render()}
  function navigate(forward){
    const c=a.chapter,f=a.scene;
    if(!forward){if(f>0)go(c,f-1);else if(c)go(c-1,3);else go(0,-1);return}
    if(f<3){go(c,f+1);return}
    if(c<12)go(c+1);else{
      const missing=a.done.indexOf(false);
      if(missing>=0)go(missing);else close();
    }
  }
  function saveFile(){
    const file=document.createElement('a');
    file.href=URL.createObjectURL(new Blob([JSON.stringify({kind:'THOSAI-historia',version:1,state:a})],{type:'application/json'}));
    file.download='THOSAI-Historia.json';file.click();setTimeout(()=>URL.revokeObjectURL(file.href),2000);
  }
  function render(){
    HistoryVoice.detach();
    const c=a.chapter,f=a.scene,ch=chapters[c],d=dialog(),intro=f<0,index=keyFor(c),ok=a.done[c];
    const scene=()=>f===2?game(c):f===1?processView(c):intro?`<div class="hPoem">Escriu un poema sobre un robot que vol ser humà…<br><b>Dins un cos de ferro fred,<br>un petit robot somiava…</b></div>${rewind()}`:illustration(c);
    const extra=c===10?'<a href="https://openai.com/index/chatgpt/" target="_blank" rel="noopener">ChatGPT</a>':c===11?'<a href="https://ai.meta.com/research/publications/v-jepa-2-self-supervised-video-models-enable-understanding-prediction-and-planning/" target="_blank" rel="noopener">V-JEPA 2</a>':'';
    const note=index<0?'':`<div class="hTask"><b>H${index+1} · ${exercises[index][1]}</b>${textarea('Note',exercises[index][2],a.notes[index])}<small id="htSaved">${passed(a,index)?'✓ Reflexió desada':'Completa la prova, encerta la pregunta i escriu la reflexió.'}</small></div>`;
    const final=ok&&c===12?sheet('Has completat '+a.done.filter(Boolean).length+' capítols. '+(a.done.every(Boolean)?'El teu viatge arriba al 2050. Torna a qualsevol època per revisar-la.':'Busca els anys pendents a la línia del temps.')):'';
    const quiz=ok?sheet('✓ '+ch[7][ch[8]]+'<br>'+ch[9])+final:inputs(ch[7],'Quiz');
    const copy=intro?['Com hem arribat fins aquí?','Una màquina acaba d’escriure un poema. Fem marxa enrere fins al 1950. Com podia començar aquesta història en una època sense ordinadors personals?']:f===0?[ch[1],ch[2]]:f===1?[ch[3],ch[4]]:f===2?['Ara et toca a tu',ch[5]]:[ch[6],'Explica la resposta amb les teves paraules.'];
    const canJump=labLinks[c]!=null&&$('lab').disabled===false;
    d.innerHTML=`<div class="hWrap"><div class="hHead"><strong>THOS<b>AI</b> · Història de la IA</strong><span id="htCount"></span>
      ${button('Mode',a.free?'Exploració lliure':'Visita guiada')}${button('Full','Pantalla completa')}${button('Close',saveToBook?'Torna al quadern':'Tanca')}</div>
      <div class="hTrack">${chapters.map(([year,t],i)=>`<button id="htYear${i}" class="${i===c&&!intro?'active':''} ${a.done[i]?'read':''}" title="${year} · ${t}" aria-label="${i+1}. ${t}">${a.done[i]?'✓ ':''}${shortDates[i]}</button>`).join('')}</div>
      <div class="hBody"><div class="hView era${Math.floor(c/5)}"><div class="hStamp">${intro?'Avui → 1950':ch[0]} <small>${intro?'Pròleg':ch[1]}</small></div>
      <div id="htStage">${scene()}</div>
      ${HistoryVoice.controls()}
      <div class="hControls">${button('Pause','Pausa')}${button('Again','Repeteix')}<select id="htRate" aria-label="Velocitat de les animacions i la veu">${[.5,.75,1,1.25,1.5,2].map(n=>`<option value="${n}" ${rate===n?'selected':''}>${fmt(n)}×</option>`).join('')}</select>${button('Voice','Escolta')}</div></div>
      <div class="hLesson"><small>${intro?'UN VIATGE EN 13 CAPÍTOLS':'CAPÍTOL '+(c+1)+' DE 13 · '+stages[f]+' · '+(f+1)+'/4'}</small>
      <div id="htCopy"><h1>${copy[0]}</h1><p>${copy[1]}</p></div>
      ${intro?'<p>Prem <b>Escolta</b> per activar la veu en català. La narració t’acompanyarà a cada escena. Tu decideixes quan continuar. Amb l’exploració lliure pots saltar les proves.</p>':f===3?quiz+note:f===2?'<small>Experiment didàctic simplificat. Les dades de les proves són exemples de classe.</small>':''}
      <p id="htStatus" role="status"></p><div class="hRow">${intro?'':button('Back','Enrere')}${button('Next',intro?'Comença el viatge':f===3?(c===12?(a.done.every(Boolean)?'Acaba el viatge':'Revisa els pendents'):'Capítol següent'):'Continua',true)}</div>
      ${!intro&&f===3&&canJump?button('Lab','Obre el laboratori '+(labLinks[c]+1)):''}
      ${!intro?'<div class="hRow hSources">Per saber-ne més · <a target="_blank" rel="noopener" href="'+ch[11]+'">'+ch[10]+'</a>'+extra+'</div>':''}</div></div>
      <div class="hHead hBottom">${saveToBook?'<span>Progrés incorporat al quadern. Desa el quadern abans de sortir.</span>':button('Save','Desa el viatge')+button('Load','Obre un viatge')+'<input type="file" id="htFile" hidden accept=".json"><span>Viatge lliure · obre la història des del quadern per registrar-hi les pràctiques.</span>'}
      ${button('Intro','Pròleg')}</div></div>`;
    persist();
    d.scrollTop=0;d.classList.remove('hPaused');d.style.setProperty('--hrate',rate);
    $('htNext').disabled=!a.free&&(f===2&&!a.tried[c]||f===3&&!ok);
    if(f===2)bindGame(c);
    if(f===3&&!ok)for(const i of [0,1])on('htQuiz'+i,()=>{
      if(!a.tried[c]){$('htStatus').textContent='Fes la prova del capítol abans de respondre.';return}
      if(i!==ch[8]){$('htStatus').textContent='Revisa la pista i torna-ho a provar. '+ch[4];return}
      a.done[c]=true;render();
    });
    on('htNote',e=>{a.notes[index]=e.target.value;persist();$('htSaved').textContent=passed(a,index)?'✓ Reflexió desada':'Completa la prova, la pregunta i la reflexió.'},'input');
    on('htMode',()=>{a.free=!a.free;render()});
    on('htNext',()=>navigate(true));on('htBack',()=>navigate(false));
    on('htLab',()=>close(labLinks[c]));on('htIntro',()=>go(0,-1));
    on('htPause',()=>{
      if(HistoryVoice.pause())return;
      $('htPause').textContent=d.classList.toggle('hPaused')?'Reprèn':'Pausa';
    });
    HistoryVoice.mount(c,f,ok);
    on('htAgain',()=>{if(!HistoryVoice.replay())render()});
    on('htRate',e=>{rate=+e.target.value;HistoryVoice.setRate(rate)},'change');
    on('htFull',async()=>{
      try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
      catch{$('htStatus').textContent='Aquest navegador no permet activar la pantalla completa.'}
    });
    on('htClose',()=>close());on('htSave',saveFile);on('htLoad',()=>$('htFile').click());
    on('htFile',async e=>{
      try{
        const file=e.target.files[0];if(!file||file.size>150000)throw Error();
        const data=JSON.parse(await file.text());
        if(data.kind!=='THOSAI-historia'||data.version!==1||!valid(data.state))throw Error();
        if(!confirm('Vols substituir el viatge actual pel que has triat?'))return;
        a=data.state;render();
      }catch{$('htStatus').textContent='Tria un fitxer de la Història de la IA vàlid.'}
    },'change');
    chapters.forEach((_,i)=>on('htYear'+i,()=>go(i)));
  }
  return {blank,valid,open,exercises,passed,count,paper};
})();

