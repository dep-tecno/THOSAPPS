'use strict';

// La selecció del docent és la font del pla. Una SA pot agrupar diversos
// subtemes, i un subtema pot alimentar reptes amb finalitats diferents.
function esoCount(){return isCenterOptative()?4:6;}
function esoSelection(){
  return JSON.stringify([...selectedTopics].sort((a,b)=>a-b).map(id=>
    [id,customTopics.get(id)?.trim(),selectedSabersForTopic(id)]));
}
function esoDurations(hours,count){
  const split=(h,n)=>Array.from({length:n},(_,i)=>Math.floor(h/n)+(i<h%n?1:0));
  return count===6?split(hours,3).flatMap(h=>split(h,2)):split(hours,count);
}
function esoSection(id){
  const p=profiles[id];
  return p?.[7]||p?.[4]||p?.[0]||customTopics.get(id)?.trim()||'';
}
function esoContent(id){return profiles[id]?.[0]||customTopics.get(id)?.trim()||'';}
function esoGroup(ids){
  return {ids,sab:[...new Set(ids.flatMap(selectedSabersForTopic))].sort((a,b)=>a-b)};
}

// Agrupacions específiques de les orientacions de Tecnologia. Els grups
// incomplets es combinen o es reparteixen només amb la selecció activa.
const techEsoChallenges={
  1:[
    ['Procés tecnològic|Emprenedoria i perseverança','Com passem d’una necessitat del centre a una solució?'],
    ['Dibuix tècnic i modelatge|Comunicació tècnica','Com expliquem un prototip amb dibuixos i models?'],
    ['Materials tecnològics|Eines manuals i seguretat','Com fabriquem un objecte segur i resistent?'],
    ['Circuits elèctrics bàsics','Com podem il·luminar una maqueta?'],
    ['Entorn digital i seguretat|Algorismes i programació','Com programem i compartim un projecte de manera segura?'],
    ['Tecnologia sostenible','Com reduïm l’impacte ambiental d’un producte?'],
  ],
  2:[
    ['Disseny i anàlisi de productes|Comunicació tècnica|Dibuix i modelatge','Com representem i millorem un producte de l’entorn?'],
    ['Estructures','Com dissenyem una estructura que suporti una càrrega?'],
    ['Màquines i mecanismes|Prototips i creativitat','Com construïm una màquina que ens ajudi?'],
    ['Algorismes i intel·ligència artificial','Com pren decisions un programa?'],
    ['Sensors i depuració|Entorn digital i seguretat','Com recollim i protegim les dades d’un sensor?'],
    ['Energia i sostenibilitat','Com podem reduir el consum d’energia de l’institut?'],
  ],
  3:[
    ['CAD i documentació|Comunicació tècnica','Com comuniquem una idea amb un model CAD?'],
    ['Planificació de projectes|Construcció de prototips','Com organitzem la construcció d’un prototip?'],
    ['Electricitat i electrònica','Com comprovem un circuit electrònic?'],
    ['Programació i control','Com automatitzem una tasca del taller?'],
    ['Maquinari i xarxes|Entorn virtual i seguretat','Com connectem i protegim els equips del centre?'],
    ['Tecnologia sostenible','Com reduïm l’impacte ambiental d’un producte?']
  ]
};
function esoGroups(count){
  const blocks=new Map();
  for(const id of [...selectedTopics].sort((a,b)=>a-b)){
    const p=profiles[id];
    let key=p?.[3]?orientationGroupKey(p):'topic-'+id;
    let title='';
    if(curriculumSubject()===techName&&p?.[3]===s.year[0]){
      const section=esoSection(id);
      const entry=techEsoChallenges[p[3]]?.find(([sections])=>sections.split('|').includes(section));
      if(entry){key=entry[0];title=entry[1];}
    }
    if(!blocks.has(key))blocks.set(key,{ids:[],title});
    blocks.get(key).ids.push(id);
  }
  const groups=[...blocks.values()].map(({ids,title})=>({...esoGroup(ids),title}));
  // Prioritza subtemes veïns del mateix bloc i manté els continguts propis
  // separats mentre hi hagi prou places.
  while(groups.length>count){
    let best=Infinity,at=0;
    for(let i=0;i<groups.length-1;i++){
      const left=groups[i],right=groups[i+1];
      const a=profiles[left.ids[0]],b=profiles[right.ids[0]];
      const penalty=!a||!b?10000:a[3]!==b[3]?1000:a[4]!==b[4]?20:0;
      const score=penalty+left.ids.length+right.ids.length+left.sab.length+right.sab.length;
      if(score<best){best=score;at=i;}
    }
    groups.splice(at,2,esoGroup(groups[at].ids.concat(groups[at+1].ids)));
  }
  // Divideix per continguts abans de dividir els sabers d’un únic bloc.
  // Amb una tria molt curta es treballa el mateix saber en contextos diferents.
  while(groups.length&&groups.length<count){
    const score=g=>{
      const copies=groups.filter(other=>other.ids[0]===g.ids[0]).length;
      const weight=g.ids.length>1?1000+g.ids.length:g.sab.length+1/copies;
      return weight-(customTopics.has(g.ids[0])?2000:0);
    };
    const group=groups.reduce((a,b)=>score(a)>=score(b)?a:b);
    const pieces=group.ids.length>1?group.ids:group.sab;
    const cut=Math.ceil(pieces.length/2);
    const halves=pieces.length>1?[pieces.slice(0,cut),pieces.slice(cut)]:[pieces,pieces];
    groups.splice(groups.indexOf(group),1,...halves.map(part=>
      group.ids.length>1?esoGroup(part):{ids:group.ids,sab:part}));
  }
  return groups;
}
// Reptes associats al tema real, també quan se'n tria només una part.
const esoChallenges=[
  [/llengua i els seus parlants|llengües i els seus parlants/i,'Quines llengües conviuen al nostre centre?'],
  [/gèneres discursius|^context$|context.*comunicació/i,'Com adaptem un mateix missatge a públics diferents?'],
  [/processos comunicatius|^processos$/i,'Com convertim una entrevista en una notícia?'],
  [/educació literària/i,'Com presentem una lectura a un altre grup?'],
  [/lectura autònoma/i,'Quin llibre recomanaríem a un altre grup?'],
  [/lectura guiada|escriptura creativa/i,'Com canvia un relat si canviem el narrador?'],
  [/reflexió sobre la llengua|elements lingüístics/i,'Com millorem els textos de la revista escolar?'],
  [/projecte científic|habilitats científiques/i,'Quina pregunta podem investigar al pati?','Com podem comprovar si els resultats són fiables?','Com comuniquem les conclusions d’una recerca?'],
  [/éssers vius/i,'Quines espècies viuen al voltant de l’institut?'],
  [/ecologia|sostenibilitat i ètica/i,'Com podem protegir la biodiversitat del barri?'],
  [/cos humà/i,'Com treballen junts els sistemes del cos?'],
  [/cèl·lula/i,'Com expliquem la vida a escala microscòpica?'],
  [/genètica/i,'Com expliquem les semblances i les diferències entre individus?'],
  [/geologia/i,'Què ens expliquen les roques del nostre paisatge?'],
  [/^MAT:|^Matèria$/i,'Com identifiquem un material desconegut?','Com representem la matèria que no veiem?'],
  [/^INT:|^interacció|sentit contrari al/i,'Com descrivim el moviment amb dades?','Com canvia el moviment quan hi actua una força?'],
  [/^EN:|^energia$/i,'On va a parar l’energia que consumim?'],
  [/^CAN:|^canvi$/i,'Com distingim un canvi físic d’un canvi químic?'],
  [/comptatge|quantitat|sentit de les operacions/i,'Com calculem el pressupost d’una sortida?'],
  [/magnitud|mesurament/i,'Com mesurem un espai sense recórrer-lo?'],
  [/formes geomètriques|moviments i transformacions/i,'Com dissenyem un mosaic per al centre?'],
  [/patrons|model matemàtic/i,'Com podem predir el terme següent?'],
  [/relacions i funcions/i,'Quina tarifa ens convé segons el consum?'],
  [/distribució|inferència|incertesa/i,'Què ens diuen les dades d’una enquesta?'],
  [/creences, actituds|treball en equip/i,'Com defensem dues estratègies per resoldre el mateix problema?'],
  [/escolta i percepció musical/i,'Què podem reconèixer en una audició a cegues?','Quins timbres donen identitat a un grup?'],
  [/interpretació, improvisació/i,'Com transformem una melodia?','Com coordinem una interpretació en grup?','Com preparem una actuació per al centre?'],
  [/contextos i cultures/i,'Què ens explica una cançó sobre el seu temps?','Com viatgen les músiques entre cultures?'],
  [/activitat física saludable/i,'Com construïm un pla d’activitat física realista?'],
  [/hàbits saludables/i,'Com organitzem una jornada activa i segura?'],
  [/esquema corporal|habilitats motrius/i,'Com superem un repte motor en equip?'],
  [/jocs i danses/i,'Quins jocs i danses podem recuperar al pati?'],
  [/gestió personal i emocional/i,'Com gestionem les emocions quan treballem en equip?'],
  [/dignitat i projecte personal/i,'Què dona sentit a un projecte de vida?','Com defensem la dignitat de tothom?'],
  [/cosmovisió/i,'Com dialoguen les creences i la cultura?','Què expliquen els símbols del nostre patrimoni?'],
  [/cura de les persones/i,'Quines necessitats detectem al barri?','Com organitzem una acció solidària i sostenible?'],
  [/^procés de resolució de problemes/i,'Com resolem una necessitat real del centre?'],
  [/pensament computacional/i,'Com convertim una idea en un algoritme?','Com programem una solució interactiva?','Com detectem i corregim els errors del programa?'],
  [/construcció de robots/i,'Com construïm un robot per a una missió?','Com millorem el recorregut del robot?'],
  [/seguretat i benestar digital/i,'Com cuidem la nostra identitat digital?'],
  [/digitalització de l’entorn/i,'Com organitzem el nostre espai digital de treball?'],
  [/ciutadania digital crítica/i,'Com comprovem si una publicació és fiable?'],
  [/finances públiques/i,'Com repartiries el pressupost del municipi?'],
  [/finances per la vida/i,'Com fem quadrar un pressupost mensual?'],
  [/l’economia més enllà/i,'Què ens costa prendre una decisió?','Què aporta el treball que no es paga?'],
  [/perfil competencial de l’emprenedor/i,'Quin paper podem assumir en un equip?','Quins talents ens falten per emprendre?'],
  [/l’entorn com a font/i,'Quin problema del barri podem resoldre?','Qui faria servir la nostra solució?'],
  [/projecte emprenedor/i,'Com posem a prova la nostra idea?','Com defensem la viabilitat del projecte?'],
  [/elements del llenguatge visual/i,'Com expliquem una història sense paraules?','Com canvia una imatge quan en canviem el color?'],
  [/creació artística/i,'Quina tècnica expressa millor la nostra idea?','Com passem de l’esbós a l’obra final?'],
  [/manifestacions artístiques/i,'Com llegim una obra contemporània?','Com organitzem una exposició al centre?'],
  [/objectius de desenvolupament/i,'Quin repte global podem investigar al municipi?'],
  [/mètodes de les ciències|recerca en les ciències/i,'Com reconstruïm el passat a partir de fonts diferents?'],
  [/primeres civilitzacions/i,'Com s’organitzaven les primeres ciutats?'],
  [/dignitat humana|convivència cívica/i,'Com podem afavorir la convivència al nostre entorn?']
];
const esoTasks=[
  'Investiguem un cas proper','Preparem una guia per a la classe',
  'Comparem dues solucions','Posem a prova una proposta',
  'Organitzem una mostra','Defensem una millora per al centre'
];
function esoTitle(group,i,groups){
  const sections=[...new Set(group.ids.map(esoSection))];
  const repeated=groups.some(g=>g!==group&&g.ids.some(id=>sections.includes(esoSection(id))));
  const subject=curriculumSubject();
  if(!repeated){
    if(group.ids.length===1&&customTopics.has(group.ids[0]))return sections[0];
    if(sections.length===1){
      if(subject===techName&&techSituationTitles[sections[0]])return techSituationTitles[sections[0]];
      if(subject===religionName&&religionSituationTitles[sections[0]])return religionSituationTitles[sections[0]];
      if(subject===techName&&profiles[group.ids[0]]?.[1]?.endsWith('?'))return profiles[group.ids[0]][1];
    }
    if(group.title&&sections.length>1)return group.title;
  }
  if(customTopics.has(group.ids[0])&&i===0)return sections[0];
  if(!customTopics.has(group.ids[0])){
    const head=sections[0].startsWith('Seqüenciació i concreció')?profiles[group.ids[0]][4]:sections[0];
    const rule=esoChallenges.find(([match])=>match.test(head));
    if(rule){
      const offset=groups.slice(0,i).filter(g=>{
        const section=esoSection(g.ids[0]);
        return rule[0].test(section.startsWith('Seqüenciació i concreció')?profiles[g.ids[0]]?.[4]:section);
      }).length;
      if(rule[1+offset])return rule[1+offset];
    }
    if(sections[0].startsWith('Seqüenciació i concreció'))sections[0]=head;
  }
  const clean=t=>t.replace(/^(?:Bloc [A-Z0-9]+[.:]|[A-Z]{2,3}:)\s*/i,'').trim();
  const label=sections.map(clean).slice(0,2).join(' · ');
  const action=esoTasks[i];
  if(label.endsWith('?')&&!repeated)return label;
  return (label.length>105?label.slice(0,102).replace(/\s+\S*$/,'')+'…':label)+' — '+action;
}

function proposeEsoPlan(){
  const selection=esoSelection();
  const budget=Math.floor(total()-s.margin);
  if(s.esoPlan?.selection===selection&&s.sa.length){
    // Tornar enrere no ha de desfer fusions, edicions ni canvis d’ordre.
    if(s.esoPlan.budget!==budget){
      const flexible=s.sa.filter(a=>a.autoHours);
      const reserved=planned()-flexible.reduce((sum,a)=>sum+Number(a.hours),0);
      const hours=esoDurations(Math.max(0,budget-reserved),flexible.length);
      flexible.forEach((a,i)=>a.hours=hours[i]);
      s.esoPlan.budget=budget;
    }
    calculateSequence();
    return;
  }
  const groups=esoGroups(esoCount());
  const hours=esoDurations(budget,groups.length);
  const titles=groups.map((group,i)=>{
    const original=esoTitle(group,i,groups);
    if(group.ids.some(id=>customTopics.has(id))||typeof FitxaSabersESO==='undefined')return original;
    const revised=FitxaSabersESO.challenge(group.sab.map(id=>curriculumActiu.sab[id]));
    return revised||original;
  });
  const usedTitles=new Set();
  s.sa=groups.map((group,i)=>{
    const {ids,sab}=group;
    let title=titles[i];
    if(usedTitles.has(title))title=esoTitle(group,i,groups);
    if(usedTitles.has(title))title+=' · '+(i+1);
    usedTitles.add(title);
    const own=ids.every(id=>customTopics.has(id));
    const contentTexts=ids.map(esoContent);
    const unmatchedTexts=ids.filter(id=>!selectedSabersForTopic(id).length).map(esoContent);
    return {
      id:crypto.randomUUID(),title,sourceTopics:ids,sourceTitle:[...new Set(ids.map(esoSection))].join(' · '),
      esoOrigin:own?'contingut-propi':ids.some(id=>profiles[id]?.[3])?'proposta-orientacions':'proposta-catalog',
      contentTexts,unmatchedTexts,unmatchedResolved:false,sab:[...sab],
      competenciaIds:suggestCompetencies([title,...ids.map(esoSection)].join(' '),sab),manual:!sab.length,autoHours:!!sab.length,
      hours:sab.length?hours[i]:'',trim:isCenterOptative()?null:Math.floor(i/2)+1,date:''
    };
  });
  selectedMergeSA.clear();
  s.esoPlan={selection,budget,edited:false};
  calculateSequence();
}
