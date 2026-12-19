'use strict';
// Question, two alternatives, index of the correct one, explanation.
const questions=[
  [
    ['Què representa el color de fons en un lloc sense punts?', 'El color que prediu el model', 'Una resposta que ja coneixem', 0,
      'El fons és una estimació. Per saber si l’ha encertada ens caldria conèixer el color real d’aquell punt.'],
    ['Dos punts molt propers poden rebre colors diferents?', 'No, si són a prop sempre coincideixen', 'Sí, si estan a costats diferents de la frontera', 1,
      'La frontera marca on canvia la predicció. Una petita variació de X o Y pot ser suficient per travessar-la.'],
    ['El model encerta 9 dels 10 cercles buits. Què ens diu això?', 'Ha encertat el 90 % dels exemples nous de la prova', 'Ha après amb 9 exemples', 0,
      'Els cercles buits són la validació. Dividim 9 per 10 i multipliquem per 100. Aquest resultat descriu la prova que hem fet, sense garantir el mateix encert demà.'],
    ['Què pot passar si canviem el color d’alguns exemples per error?', 'La màquina sempre detectarà l’error', 'La màquina pot aprendre una regla pitjor', 1,
      'El model tracta els colors que li donem com si fossin correctes. Per això convé revisar les dades abans d’entrenar.'],
    ['Per què una recta no separa un anell del grup que té al centre?', 'Li falten èpoques', 'No pot envoltar el centre', 1,
      'Imagina una regla sobre el paper. En qualsevol posició deixarà part de l’anell al costat del centre. Cal una frontera que es pugui corbar.']
  ],[
    ['Què rep aquesta xarxa quan tries un punt nou?', 'Les coordenades X i Y', 'El color correcte', 0,
      'La xarxa combina les dues coordenades per proposar un color. Durant l’entrenament també fem servir el color real per corregir-la.'],
    ['Una sortida indica A amb un 80 %. Vol dir que és segur que sigui A?', 'Sí, el 80 % és majoria', 'No, encara es pot equivocar', 1,
      'El 80 % expressa la confiança del model en aquest punt. Per valorar si aquesta confiança és raonable hem de comprovar moltes prediccions.'],
    ['Un senyal val 0,5 i el pes és −2. Què aporta a la suma?', '−1', '2,5', 0,
      'Multipliquem el senyal pel pes. En aquest cas, 0,5 × (−2) = −1. La neurona suma aquesta aportació a les altres.'],
    ['Què ha passat després d’una època?', 'Hem afegit una capa', 'Hem recorregut tots els exemples d’entrenament', 1,
      'En aquest laboratori, la xarxa calcula els errors del conjunt i ajusta els pesos una vegada per època. Les capes les decideixes tu.'],
    ['Milloren els encerts d’entrenament però empitjoren els de validació. Què podria passar?', 'La xarxa memoritza detalls dels exemples', 'Segur que la xarxa necessita més neurones', 0,
      'És un possible senyal de sobreajustament. Prova menys neurones o menys èpoques i compara els resultats amb les mateixes dades.']
  ],[
    ['Què aprèn aquest classificador de cada grup?', 'El significat del nom de la classe', 'Un patró de colors per zones', 1,
      'Fa una mitjana de cada zona de les imatges. Anomenar un grup «Cercles» no li explica què és un cercle.'],
    ['Per què podria confondre un cercle taronja amb un quadrat?', 'Tots els quadrats de mostra són taronja', 'Els cercles i els quadrats són la mateixa figura', 0,
      'Si forma i color sempre van junts, els exemples no permeten distingir fàcilment quina pista importa.'],
    ['Quina prova ens dirà més sobre el que ha après?', 'Repetir una foto que ha memoritzat', 'Fer servir una foto nova', 1,
      'Una foto nova ens ajuda a saber si el model funciona més enllà de les mostres conegudes.'],
    ['Com evitem que associï un objecte amb el fons de la taula?', 'Variem els fons en totes les classes', 'Fem trenta còpies de la mateixa foto', 0,
      'Variar la llum, la posició i el fons redueix la possibilitat que una pista accidental domini la classificació.']
  ],[
    ['Si a 10 °C gastem 25 kWh i a 15 °C en gastem 19, què esperaries a 12 °C?', 'Uns 23 kWh', 'Uns 50 kWh', 0,
      '12 °C és entre 10 i 15 °C. Si el consum baixa de manera regular, esperem un valor entre 19 i 25 kWh.'],
    ['Què vol dir interpolar?', 'Esborrar una dada', 'Estimar dins de l’interval mesurat', 1,
      'En l’exemple inicial, 12 °C és entre la mesura més baixa, 5 °C, i la més alta, 20 °C.'],
    ['Si a 35 °C la recta prediu consum negatiu, què faries?', 'Revisaria el model i prendria més mesures', 'Acceptaria el resultat perquè és matemàtic', 0,
      'La recta pot continuar baixant indefinidament. La calefacció de l’exemple no pot consumir menys de zero.'],
    ['Una única mesura equivocada pot canviar la línia?', 'No, el model la descarta automàticament', 'Sí, totes les mesures intervenen en el càlcul', 1,
      'La línia s’ajusta al conjunt. Una dada molt allunyada pot desplaçar-la i modificar les altres prediccions.']
  ],[
    ['Com sap el robot si una acció li convé?', 'Llegeix el camí correcte abans de començar', 'Aprèn dels punts que obté', 1,
      'Prova moviments, rep punts i va actualitzant el valor de cada direcció a cada casella.'],
    ['Per què de vegades prova una altra direcció si ja coneix un camí?', 'Podria trobar una ruta millor', 'Perquè oblida tot el que sap a cada intent', 0,
      'Explorar li permet descobrir alternatives. La memòria dels intents anteriors es conserva fins que reiniciem.'],
    ['Què comprova «Prova el camí»?', 'Si pot arribar-hi seguint les millors direccions apreses', 'Si és capaç de travessar les parets', 0,
      'La prova no tria a l’atzar. Si es queda en un bucle, encara no ha trobat una successió de decisions que el porti a la meta.'],
    ['Si cada pas resta un punt, quina ruta dona més punts sense xocs?', 'La més llarga', 'La més curta', 1,
      'Amb la mateixa recompensa final, com menys passos fa, menys punts perd durant el trajecte.']
  ],[
    ['Si «un» apareix 3 vegades de 4 i la temperatura és 1, quina probabilitat té?', '75 %', '25 %', 0,
      'Dividim 3 entre 4. La probabilitat és alta, però la tria encara pot ser una altra.'],
    ['En aquest model, el punt final també és un token?', 'No, només compten les paraules', 'Sí, és una peça que també es pot predir', 1,
      'Aquí separem paraules i signes. Altres models també poden dividir una sola paraula en diverses peces.'],
    ['Si augmentes la temperatura, què passa amb les opcions poc freqüents?', 'Tenen més possibilitats', 'Desapareixen', 0,
      'La distribució es fa més uniforme. Si només hi ha una opció possible, la temperatura no canvia el resultat.'],
    ['Repetir deu vegades una frase falsa la fa certa?', 'Sí, si el model la tria sovint', 'No, només pot fer que aparegui més', 1,
      'Aquest model compta continuacions. Per verificar la frase, cal contrastar-la amb coneixements o fonts fiables.']
  ],[
    ['Què afegeix la segona fotografia?', 'Una pista sobre la velocitat','El color exacte de la següent foto',0,'La diferència entre posicions mostra el desplaçament en un instant.'],
    ['Per a què serveix el resultat real?','Per amagar l’error','Per comparar-lo amb la previsió',1,'La diferència ajuda a ajustar el predictor.'],
    ['Si a una velocitat de 2 hi afegim un impuls de −1 en terra llis, què obtenim?','1','3',0,'L’impuls negatiu redueix la velocitat.'],
    ['Què passa si el nou terra frena la pilota?','El model sempre ho sap','Pot fallar si només ha vist terra llis',1,'Necessitem exemples representatius del món on farem servir el model.']
  ]
];
function askQuestion(){
  const [question,a,b,correct,why]=questions[lab][lesson];
  help(title('bulb','Comprova què has entès')+`<h3>${question}</h3>
    <div class="stack tight answers">${btn('option0','',a)}${btn('option1','',b)}</div>
    <div id="feedback" aria-live="polite"></div><form method="dialog"><button class="primary" id="back">Torna a l’experiment</button></form>`);
  for(let i=0;i<2;i++)on('option'+i,()=>{
    $('feedback').innerHTML='<h3>'+(i===correct?'Ho has encertat!':'Revisa la resposta')+'</h3><p>'+why+'</p>';
    $('option'+correct).classList.add('active');
    if(i!==correct)$('option'+i).classList.add('miss');
    $('option0').disabled=$('option1').disabled=true;
  });
}
