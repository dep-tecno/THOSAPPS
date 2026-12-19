'use strict';

// Dades comunes als bancs de compressió, flexió i torsió, en MPa.
// "yield" també representa el màxim orientatiu en fràgils i la referència de la fusta.
// probeForce és una força fictícia en N exclusiva de la punta qualitativa.
const models={
  steel:{name:'Acer',E:207000,yield:295,probeForce:2550},
  aluminum:{name:'Alumini',E:69000,yield:85,probeForce:975},
  copper:{name:'Coure',E:110000,yield:69,probeForce:1125},
  pvc:{name:'PVC',E:3300,yield:45,probeForce:180},
  concrete:{name:'Formigó',E:30000,yield:30,brittle:true},
  brick:{name:'Maó ceràmic',E:12000,yield:15,brittle:true},
  castiron:{name:'Fosa grisa',E:110000,yield:600,brittle:true},
  wood:{name:'Fusta paral·lela a la fibra',E:11000,yield:40},
  stone:{name:'Pedra calcària',E:35000,yield:65,brittle:true}
};

// Densitats (kg/m³) i intervals de ruptura de la taula docent TEC_1BAT_U6_presentacio,
// «Característiques mecàniques d'alguns materials». La resta de magnituds es llegeixen dels models.
const labLibrary=(()=>{
  const sources={
    steels:['Acers al carboni · AZoM','https://www.azom.com/article.aspx?ArticleID=400'],
    cast:['Foses i formes del grafit · Reliance Foundry','https://www.reliance-foundry.com/blog/ductile-iron-vs-cast-iron'],
    bronze:['Aliatges de coure · Copper Development Association','https://www.copper.org/education/copper-is/pdf/Copper-is-brochure-enus.pdf'],
    plastic:['Polímers · Open University','https://www.open.edu/openlearn/science-maths-technology/chemistry/introduction-polymers/content-section-1.2'],
    rubber:['Elasticitat dels elastòmers · Northwestern University','https://msecore.northwestern.edu/406/406text.pdf#page=49'],
    wood:['Propietats de la fusta · USDA Forest Service','https://research.fs.usda.gov/treesearch/7149'],
    concrete:['Formigó · American Cement Association','https://www.cement.org/cement-concrete/cement-concrete-faq/'],
    brick:['Maó ceràmic · Brick Industry Association','https://www.gobrick.com/media/file/previous-3a-brick-masonry-material-properties2.pdf'],
    stone:['Calcària · USGS','https://pubs.usgs.gov/fs/2008/3089/fs2008-3089.pdf']
  };
  const element=path=>['Taula periòdica · Royal Society of Chemistry','https://periodic-table.rsc.org/element/'+path];
  const cards={};
  function card(key,family,density,shape,color,composition,use,benefit,limit,source,interval) {
    cards[key]={key,family,density,shape,color,composition,use,benefit,limit,source:sources[source]||element(source),interval};
  }
  const fer='Metalls fèrrics',non='Altres metalls',poly='Polímers',min='Materials de construcció';
  card('steel',fer,7860,'sheet','#a5c4db','Acer amb un contingut baix de carboni. El ferro és el component principal.','Xapa plegada de carrosseria.','Admet força deformació abans de trencar-se.','El model no especifica el grau d’acer ni el tractament. Altres acers poden donar resultats diferents.','steels');
  card('steelmedium',fer,7850,'rod','#9ab0bb','Aliatge de ferro amb una proporció intermèdia de carboni.','Eixos de transmissió.','A la taula docent suporta més tensió màxima que l’acer baix en carboni.','En aquesta comparació també baixa l’allargament de ruptura.','steels');
  card('steelhigh',fer,7840,'coil','#98b0cc','Acer amb més carboni que les altres dues mostres de tracció.','Fil per a molles.','Té la resistència màxima més alta dels tres acers de la taula.','La ductilitat és inferior en aquesta sèrie. El tractament tèrmic pot canviar el resultat.','steels');
  card('iron',fer,7870,'rod','#98abb4','Ferro, element químic Fe. Forma la base dels acers i les foses.','Nucli magnètic de ferro dolç.','La mostra de tracció permet un allargament considerable.','Cal distingir el ferro dels seus aliatges i protegir-lo de la corrosió.','26/iron');
  card('nodular',fer,7120,'ring','#98adbc','Fosa de ferro i carboni amb el grafit distribuït en nòduls.','Canonades i accessoris de fosa dúctil.','Els nòduls concentren menys les tensions que les làmines.','Per comparar amb la fosa grisa cal tenir presents la microestructura i el tipus d’assaig.','cast');
  card('castiron',fer,null,'block','#879caa','Fosa grisa amb grafit en forma de làmines.','Bancades de màquines.','Pot suportar càrregues de compressió elevades.','Les làmines afavoreixen l’inici de fissures. La resistència a compressió no és un límit de tracció.','cast');
  card('tempered',fer,null,'rod','#a5b3cc','Mostra fictícia A d’acer trempat. El banc en defineix la resposta a la penetració.','Exercici de control de duresa d’un eix.','Permet estudiar l’empremta Vickers i la profunditat Rockwell C.','El grau, la composició i el cicle tèrmic no estan especificats.','steels');
  card('toolsteel',fer,null,'rod','#829fbd','Mostra fictícia B d’acer trempat. El banc la distingeix de l’acer A.','Exercici de comparació de dues eines.','En el banc dona una lectura HRC superior a la mostra A.','La duresa tota sola no determina la tenacitat ni la vida útil.','steels');
  card('lightalloy',non,2800,'sheet','#d7dde2','Aliatge de baixa densitat. La taula no identifica els elements ni el grau.','Exercici de selecció d’una estructura lleugera.','Permet reduir la massa a igual volum respecte de l’acer.','No es pot atribuir aquesta fitxa a un aliatge comercial concret.','13/aluminium');
  card('aluminum',non,2710,'sheet','#d2e3eb','Alumini, element Al. Les propietats varien amb la puresa, l’aliatge i el tractament.','Perfils de finestres.','La baixa densitat facilita fabricar peces lleugeres.','A igual geometria, la mostra es deforma més que l’acer sota una mateixa càrrega elàstica.','13/aluminium');
  card('bronze',non,8800,'ring','#cf945c','Família d’aliatges de coure. El bronze clàssic conté estany.','Casquets de fricció.','Alguns bronzes resisteixen bé el desgast.','El 70 % d’allargament pertany a l’exemple docent. Cal conèixer l’aliatge per generalitzar.','bronze');
  card('copper',non,8940,'coil','#ea9363','Coure, element Cu. Combina conductivitat elèctrica i capacitat de deformació.','Conductors de cables elèctrics.','Es pot estirar per fabricar fil.','El seu estat de treball en fred modifica el límit elàstic.','29/copper');
  card('brass',non,8530,'ring','#e7c56e','Família d’aliatges de coure i zinc.','Vàlvules i accessoris de fontaneria.','Moltes composicions faciliten el mecanitzat.','La proporció de zinc i el tractament afecten la ductilitat.','bronze');
  card('nickel',non,8900,'sheet','#c4c9bf','Níquel, element Ni. També s’utilitza com a component d’aliatges.','Recobriments metàl·lics.','Pot aportar resistència a la corrosió.','Una capa de níquel sobre un altre metall no es comporta com una proveta massissa.','28/Nickel');
  card('silver',non,10490,'coil','#e2e8f2','Plata, element Ag. Metall dúctil i molt bon conductor.','Contactes elèctrics.','Combina conductivitat elevada i facilitat de conformació.','A igual volum és la mostra més pesada de la taula de tracció.','47/silver');
  card('titanium',non,4510,'rod','#a8b7d2','Titani, element Ti. Una capa superficial d’òxid ajuda a protegir-lo.','Components aeronàutics d’aliatges de titani.','Té menys densitat que els acers de la taula.','Els valors de la mostra no identifiquen cap aliatge aeronàutic.','22/titanium');
  card('nylon',poly,1140,'coil','#e9dcb6','Niló, família de poliamides termoplàstiques.','Fibres per a cordes.','Es pot transformar en fils que suporten tracció.','La humitat i la formulació alteren la resposta.','plastic',[15,300]);
  card('polyethylene',poly,960,'sheet','#89d7dd','Polietilè (PE), format per cadenes derivades de l’etilè.','Films per a envasos.','Permet fabricar làmines flexibles de poca massa.','La densitat i l’estructura de les cadenes fan variar molt l’allargament.','plastic',[10,1200]);
  card('polypropylene',poly,900,'sheet','#8bcbfa','Polipropilè (PP), termoplàstic derivat del propilè.','Tapes amb frontissa integrada.','És el material menys dens de la taula docent.','Una corba de tracció no permet predir quants cicles aguanta una frontissa.','plastic',[100,600]);
  card('pvc',poly,1400,'ring','#65d9c6','Policlorur de vinil (PVC). Els additius poden donar productes rígids o flexibles.','Canonades de PVC rígid.','La mostra permet observar com influeix la rigidesa en la fletxa.','Els 45 MPa del model de flexió i compressió són un llindar orientatiu diferent de la resistència a tracció de 47 MPa.','plastic',[40,80]);
  card('rubber','Elastòmers',980,'ring','#738594','Cautxú, elastòmer format per cadenes de polímer que permeten grans deformacions.','Juntes d’estanquitat.','Admet grans allargaments. La gràfica en comprimeix la representació.','El pendent varia amb la deformació. El model no calcula un mòdul constant ni simula el retorn.','rubber',[500,760]);
  card('concrete',min,null,'block','#b9b8ad','Formigó, mescla d’àrids units per una pasta de ciment hidratat.','Pilars de formigó armat.','El formigó treballa bé a compressió.','El simulador representa una proveta sense armadura. La dosificació i el curat influeixen en la resistència.','concrete');
  card('brick',min,null,'brick','#d17f58','Maó ceràmic obtingut per cocció d’argila conformada.','Parets de fàbrica ceràmica.','Permet estudiar la fractura en compressió.','Les perforacions, l’orientació i el morter modifiquen la resistència d’una paret.','brick');
  card('wood','Materials naturals',null,'wood','#d9ad6a','Fusta amb fibres orientades en el sentit de la càrrega.','Muntants de fusta.','La direcció de la fibra es pot aprofitar per suportar la càrrega longitudinal.','La humitat, l’espècie i els nusos influeixen en el resultat. Evita extrapolar-lo a la direcció transversal.','wood');
  card('stone',min,null,'block','#ded0b3','Calcària, roca sedimentària rica en carbonat de calci.','Carreus de pedra.','Pot resistir càrregues importants a compressió.','La porositat, els estrats i les fissures poden facilitar una fractura sobtada.','stone');
  return cards;
})();
