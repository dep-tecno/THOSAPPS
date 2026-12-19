'use strict';
// Índexs del catàleg de 1r. Els sabers de projectes es treballen transversalment.
const unitatsTEI=[
  ['Organització industrial i planificació de projectes',10,[0,1,2,3,4,5,6,7,8],[1,3],'Una empresa industrial ha de fabricar i distribuir una sèrie de vehicles elèctrics petits. Dibuixeu l’organigrama dels departaments i assigneu responsabilitats. Planifiqueu el procés productiu amb un diagrama de Gantt, estimeu els terminis amb PERT i determineu el camí crític amb CPM. Justifiqueu els controls de qualitat, la normalització de les peces i les decisions de logística i distribució tenint en compte el cicle de vida del producte.'],
  ['Energia, treball, potència i rendiment',8,[36,38,21,25],[4,6],'Cal dimensionar el motor d’un muntacàrregues del taller. Calculeu el treball útil, la potència i les pèrdues i justifiqueu quin motor triaríeu.'],
  ['Fonts d’energia i mercat energètic',8,[36,37,38,0,1],[6,1],'Compareu dues ofertes de subministrament per a l’institut a partir del consum mensual i defenseu la tria amb dades de cost i impacte ambiental.'],
  ['Instal·lacions de l’habitatge i sostenibilitat',8,[38,39,40,41,5],[6,3],'Dibuixeu les instal·lacions d’un habitatge i valoreu quina millora reduiria més el consum sense perdre confort.'],
  ['Materials tècnics i nous materials',8,[11,12,2,3],[2,1],'Seleccioneu el material del bastidor d’un vehicle petit comparant massa, resistència, cost i cicle de vida.'],
  ['Processos de fabricació industrial',8,[4,13,14,17,18],[2,1],'Planifiqueu la fabricació en sèrie d’un suport de motor i definiu les mesures de seguretat i el control dimensional de les peces.'],
  ['Disseny CAD i fabricació digital',10,[5,6,13,15,16,18,9,10],[3,2,1],'Modeleu el suport del motor amb CAD, fabriqueu un prototip i corregiu les toleràncies després de comprovar-ne l’encaix.'],
  ['Mecanismes de transmissió del moviment',14,[19,20,21,5],[4,3],'Dissenyeu una transmissió per a un vehicle elèctric petit. Compareu engranatges i politges i comproveu la velocitat de sortida.'],
  ['Mecanismes de transformació del moviment',10,[19,20,21,8],[4,1],'Transformeu el gir d’un motor en moviment alternatiu per accionar una barrera. Simuleu el recorregut i ajusteu el mecanisme.'],
  ['Circuits elèctrics de corrent continu',12,[22,23,24,17,18],[4,3],'Dissenyeu la il·luminació d’una maqueta, calculeu tensions i intensitats i contrasteu els resultats amb mesures del circuit.'],
  ['Màquines elèctriques i electrònica analògica',10,[22,23,24,25,4],[4,3],'Dissenyeu el circuit de comandament d’un ventilador de corrent continu i comproveu com varia el consum amb la càrrega.'],
  ['Programació i sistemes de control',10,[26,27,28,29,9,10],[5,3],'Programeu el control de ventilació d’un hivernacle i proveu com respon davant canvis de temperatura i errors de lectura.'],
  ['Robòtica, IoT i intel·ligència artificial',10,[30,31,32,33,34,35,7,8],[5,1],'Programeu la trajectòria d’un robot de repartiment, registreu-ne la telemetria i avalueu quan seria útil incorporar detecció d’obstacles amb IA.']
].map(([title,hours,sab,ce,challenge])=>[title,title,sab,null,null,null,null,null,null,{hours,ce:ce.map(n=>'CE'+n),challenge}]);

unitatsTEI[0][9].contents=['L’empresa industrial i la seva organització','Departaments i organigrames','El procés productiu','Gestió i planificació de projectes','Diagrames de Gantt','Mètodes PERT i CPM','Logística i distribució','Control de qualitat i normalització','Cicle de vida del producte'];

function unitHours(ids,profiles,total){
  const weights=ids.map(i=>profiles[i]?.[9]?.hours||10);
  return weightedHours(weights,total);
}

function weightedHours(weights,total){
  if(!weights.length)return [];
  const sum=weights.reduce((a,b)=>a+b,0);
  const exact=weights.map(w=>total*w/sum);
  const hours=exact.map(Math.floor);
  const ranked=exact.map((v,i)=>i).sort((a,b)=>(exact[b]-hours[b])-(exact[a]-hours[a]));
  for(let n=total-hours.reduce((a,b)=>a+b,0),i=0;i<n;i++)hours[ranked[i]]++;
  if(total>=weights.length)hours.forEach((v,i)=>{
    if(!v){hours[hours.indexOf(Math.max(...hours))]--;hours[i]++;}
  });
  return hours;
}
