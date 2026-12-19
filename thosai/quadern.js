'use strict';
const Notebook=(()=>{
  const key='thosai.practiques.1';
  const empty=()=>({prediction:'',reflection:'',evidence:'',passed:false,snapshot:null});
  const names=['Classificació','Xarxes neuronals','Imatges','Regressió','Reforç','IA generativa','Models del món · JEPA'];
  const themes=['Separa els punts','Construeix una xarxa','Ensenya a mirar','Estima el consum','Guia el robot','Completa una frase','Anticipa el moviment'];
  const icons=['map','data','grid','chart','probe','book','step'];
  const lessons=[
    [
      ['Una primera frontera','Prem Entrena. Quan acabi, toca el mapa amb Prova.','Com decideix el color del punt nou?','Prova dos punts gairebé junts a banda i banda de la frontera.',a=>a.model.steps>=10&&!!a.probe],
      ['La regla recta','Tria Cercles i el model Recta. Entrena almenys 100 èpoques.','Una recta pot envoltar el centre?','Canvia la quantitat de punts i observa si resol el problema.',a=>a.example==='rings'&&a.method==='linear'&&a.model.steps>=100],
      ['Una frontera corba','Tria Cercles i Xarxa neuronal. Entrena almenys 100 èpoques.','Quina diferència observes respecte de la recta?','Compara els encerts de validació de les dues pràctiques.',a=>a.example==='rings'&&a.method==='network'&&a.model.steps>=100],
      ['Els cinc veïns','Tria Veïns més propers, fixa cinc veïns, entrena i prova un punt.','Com voten els veïns del punt?','Prova un sol veí. Què passa amb els punts aïllats?',a=>a.method==='knn'&&a.k===5&&!!a.model.steps&&!!a.probe],
      ['Dades equivocades','Posa un 30 % d’etiquetes equivocades i entrena la xarxa almenys 100 èpoques.','Per què entrenar més no sempre ajuda?','Compara-ho amb un 0 % d’errors.',a=>a.noise===30&&a.method==='network'&&a.model.steps>=100],
      ['El teu mapa','Tria Lliure. Dibuixa almenys tres punts de cadascuna de tres classes. Entrena el model.','Quin grup costa més de separar?','Afegeix punts de validació en mode avançat.',a=>a.example==='empty'&&a.classes===3&&a.model.steps>0&&[0,1,2].every(c=>a.model.train.filter(p=>p.c===c).length>=3)]
    ],[
      ['La primera volta','Prem Pas a pas una sola vegada.','Què representa una època?','Observa quins pesos canvien en fer un segon pas.',a=>a.model.steps===1],
      ['Canvia un pes','Toca una connexió i modifica el pes amb el lliscador.','Com es representen el signe i la intensitat del pes?','Compara un pes zero amb un de negatiu.',a=>a.model.edited===true],
      ['Una capa petita','Deixa una única capa oculta de dues neurones. Entrena 100 èpoques o més.','Quants encerts obtens en la validació?','Prova la mateixa xarxa amb els grups separats.',a=>a.hidden.join()==='2'&&a.model.steps>=100],
      ['Més neurones','Configura una sola capa de vuit neurones i entrena almenys 100 èpoques.','Ha millorat respecte de les dues neurones?','Compara també l’error i no només els encerts.',a=>a.hidden.join()==='8'&&a.model.steps>=100],
      ['Aprendre a poc a poc','Posa el ritme d’aprenentatge a 0,05 abans de començar. Entrena almenys 100 èpoques.','Què significa fer correccions petites?','Repeteix-ho amb un ritme de 0,25.',a=>a.rate===.05&&a.model.steps>=100],
      ['Una xarxa profunda','Afegeix una tercera capa, tria XOR, entrena almenys 100 èpoques i prova un punt.','Per què serveixen les capes ocultes?','Busca un punt on les dues sortides siguin semblants.',a=>a.hidden.length===3&&a.example==='xor'&&a.model.steps>=100&&!!a.probe]
    ],[
      ['Un color, tres nombres','Toca un píxel. Barreja els canals fins a obtenir vermell pur i comprova’l.','Quins tres nombres produeixen vermell pur?','Intenta aconseguir el blanc.',2],
      ['La cistella correcta','Etiqueta les setze fotografies de pomes i peres.','Com pot afectar el model una foto mal classificada?','Busca dues fruites de color semblant i forma diferent.',5],
      ['Compara els patrons','Activa els mapes de diferències dels dos patrons.','Què representa una casella vermella?','Compara les cantonades i la part superior.',8],
      ['El parany del color','Afegeix colors a les dues classes i torna a entrenar.','Per què abans podia confondre un cercle i un quadrat?','Proposa una prova amb un color nou.',10],
      ['Canvia la posició','Mou la fruita fins a una vora. Observa els percentatges.','Per què han canviat si és la mateixa poma?','Repeteix-ho amb menys llum.',12],
      ['Deu gestos','Carrega les mostres, entrena la capa nova i fes deu proves.','Quins gestos ha confós? Amb una mà real seria igual?','Compara una altra sèrie amb un fons diferent.',17]
    ],[
      ['La primera recta','Prem Entrena amb les quatre mesures inicials i la recta. Mantén 12 °C.','Quin consum ha estimat?','Compara el resultat amb la teva predicció.',a=>a.degree===1&&a.x===12],
      ['Entre dues mesures','Entrena una recta i situa el control a 17,5 °C.','Entre quines mesures estàs interpolant?','Comprova si la predicció queda entre els dos consums.',a=>a.x===17.5&&a.degree===1],
      ['Fora de l’interval','Entrena la recta i prova una temperatura de 35 °C.','És possible aquest consum? Per què?','Troba a quina temperatura deixa de tenir sentit la predicció.',a=>a.x===35&&a.degree===1],
      ['Una mesura incorrecta','Canvia el consum a 10 °C a 60 kWh i torna a entrenar amb la recta.','Què ha passat amb la predicció a 12 °C?','Canvia només aquesta dada i repeteix la prova.',a=>a.rows.some(r=>r[0]===10&&r[1]===60)&&a.degree===1&&a.x===12],
      ['Una corba','Tria Corba quadràtica i entrena amb les dades originals.','Què significa un error mitjà més petit?','Extrapola a 40 °C i qüestiona el resultat.',a=>a.degree===2&&a.rows.length===4],
      ['Ampliem les dades','Afegeix una mesura de 25 °C i 10 kWh. Entrena i prediu el consum a 22 °C.','Ara és interpolació o extrapolació?','Afegeix una altra mesura i observa el canvi.',a=>a.rows.length>=5&&a.rows.some(r=>r[0]===25&&r[1]===10)&&a.x===22]
    ],[
      ['Primers moviments','Fes cinc moviments amb Pas a pas.','Quina acció resta més punts?','Prova de distingir una col·lisió d’un moviment.',a=>a.turn>=5||a.episodes>0],
      ['Aprendre dels intents','Entrena almenys 20 intents i observa el gràfic.','Per què la puntuació pot tornar a baixar?','Compara dos intents consecutius.',a=>a.episodes>=20],
      ['Arribar a la bandera','Entrena i prem Prova el camí. Aconsegueix arribar a la meta.','Quants passos necessita?','Busca si existeix una altra ruta igual de curta.',a=>a.episodes>0&&a.path.at(-1)===24],
      ['Els xocs tenen un cost','Canvia la penalització per xoc a −40 i entrena 10 intents o més.','Com afecta els punts un sol xoc?','Prova de reduir la penalització a zero.',a=>a.hit===-40&&a.episodes>=10],
      ['Explorar més','Posa l’exploració al 50 % i entrena 20 intents o més.','Per què el robot pot desviar-se d’un bon camí?','Compara amb una exploració del 5 %.',a=>a.explore===50&&a.episodes>=20],
      ['Nou laberint','Canvia una paret sense bloquejar la sortida. Entrena i prova un camí que arribi a la bandera.','Com has canviat el recorregut?','Dissenya un segon laberint amb una única ruta.',a=>[...a.walls].sort((a,b)=>a-b).join()!=='3,5,6,8,16,17,18'&&a.episodes>0&&a.path.at(-1)===24]
    ],[
      ['Una peça més','Prem Pas a pas per generar una peça de text.','Què és un token en aquest model?','Busca un signe de puntuació que sigui un token.',a=>a.text!==a.prompt],
      ['Poques sorpreses','Ajusta la temperatura a 0,2 i genera una continuació.','Quina opció es torna més probable?','Reinicia i repeteix-ho tres vegades.',a=>a.temp===.2&&a.text!==a.prompt],
      ['Més varietat','Ajusta la temperatura a 2 i genera una continuació.','Què passa amb les opcions poc freqüents?','Compara les barres abans de generar.',a=>a.temp===2&&a.text!==a.prompt],
      ['Context curt','Limita el context a una peça i prem Pas a pas.','Quina informació del text s’ha perdut?','Augmenta el context i compara les opcions.',a=>a.context===1&&a.text!==a.prompt],
      ['Detecta la dada falsa','Tria Frases amb un error i genera una continuació.','Quina afirmació dels exemples és falsa?','Comprova si canviar la temperatura garanteix veracitat.',a=>a.training.includes('aïllant ideal')&&a.text!==a.prompt],
      ['El teu model de text','Escriu almenys tres frases pròpies amb punts, canvia l’inici i genera text.','Què limita les respostes del teu model?','Afegeix exemples amb el mateix inici i un final nou.',a=>a.training!==Experiments.initial(5).training&&a.training.split(/[.!?]/).filter(t=>t.trim()).length>=3&&a.prompt.trim()&&a.prompt!==Experiments.initial(5).prompt&&a.text!==a.prompt]
    ],[
      ['La primera previsió','Sense entrenar, prem Comprova.','Per què la pilota arriba més lluny que la previsió?','Observa quins pesos té el model al principi.',a=>a.tests.some(t=>t.epochs===0)],
      ['Aprèn del moviment','Prem Entrena i després Comprova. Fes almenys 12 voltes.','Quant ha baixat l’error?','Compara la primera i la darrera barra.',a=>a.tests.some(t=>t.epochs>=12)],
      ['Sense velocitat','Tria Una foto, entrena i comprova.','Què no podem deduir d’una sola foto?','Torna a provar-ho amb dues fotos.',a=>a.tests.some(t=>t.frames===1&&t.epochs>0)],
      ['Dos futurs','Entrena i comprova dos impulsos diferents.','Quina acció fa arribar més lluny?','Prova un impuls negatiu.',a=>new Set(a.tests.filter(t=>t.epochs>0).map(t=>t.push)).size>=2],
      ['Canvi de superfície','Entrena amb terra llis i comprova en terra rugós durant cinc instants.','Per què falla un model entrenat?','Repeteix amb el mateix terra en tots dos casos.',a=>a.tests.some(t=>t.epochs>0&&t.steps===5&&t.floor===.5&&t.trainFloor===1)],
      ['Diana a 9','En terra llis, tria 3 instants. Entrena i arriba a la casella 9 amb un error inferior a 0,1.','Quin impuls has triat i per què?','Arriba a 9 amb una altra velocitat inicial.',a=>a.tests.some(t=>t.steps===3&&t.epochs>0&&t.floor===1&&t.actual===9&&t.error<.1)]
    ]
  ];
  const guided=[
    ['Poma o pera?','Mesura les fruites i ensenya a la màquina a distingir-les.','Com afecta una etiqueta equivocada el que aprèn la màquina?','Explica què faries si dues fruites pesessin el mateix.'],
    ['Dins la xarxa neuronal','Segueix una dada des de l’entrada fins a la predicció i entrena la xarxa.','Què ha canviat quan has ajustat un sol paràmetre?','Compara dues xarxes amb les mateixes dades de validació.'],
    ['Com veu una màquina?','Explora els píxels, classifica fotos i ensenya a reconèixer gestos.','Què pot confondre el model quan canvies el fons?','Proposa una prova amb una imatge que el model no hagi vist.'],
    ['Podem predir el futur?','Calcula quanta energia necessitarà l’institut i comprova fins on et pots refiar de la predicció.','Per què un càlcul correcte pot donar un resultat impossible?','Busca una altra dada que pugui afectar el consum de calefacció.'],
    ['Pot aprendre tot sol?','Guia el robot, investiga com aprèn i dissenya un laberint.','Aconseguir molts punts i arribar a la bandera és sempre el mateix?','Canvia una recompensa i compara els dos recorreguts.'],
    ['Com pot escriure una màquina?','Construeix un model de text i investiga com tria cada peça.','Com pot sortir una frase falsa si els exemples són correctes?','Canvia una frase del corpus i compara les probabilitats.'],
    ['Què passarà si faig això?','Fes prediccions, entrena un model del món i planifica un impuls.','Quan pot fallar una previsió encertada en les proves anteriors?','Canvia el terra i compara les dues trajectòries.']
  ];
  // Keep the original 36 record positions stable when opening an older workbook.
  const base=36,size=49,overall=size+Chronicle.exercises.length;
  const isGuide=i=>i>=base&&i<base+guided.length;
  const labOf=i=>isGuide(i)?i-base:i>=43?6:Math.floor(i/6);
  const experiment=(i,j)=>(i===6?43:i*6)+j;
  const slot=id=>id>=43?id-43:id%6;
  const first=i=>base+i;
  const parts=i=>[first(i),...lessons[i].map((_,j)=>experiment(i,j))];
  const order=names.flatMap((_,i)=>parts(i));
  const after=i=>order[order.indexOf(i)+1];
  let book=null,task=-1,free=null,chosen=0,expanded=false,dirty=false,delay;
  const dialog=()=>$('bookDialog');
  const get=id=>isGuide(id)?guided[labOf(id)]:lessons[labOf(id)][slot(id)];
  const count=i=>parts(i).filter(j=>book.records[j].passed).length;
  const total=()=>book.records.filter(r=>r.passed).length+Chronicle.count(book.past);
  const keyName=i=>isGuide(i)?'Aprèn '+(labOf(i)+1):(labOf(i)+1)+'.'+(slot(i)+1);
  function status(i,snapshot=book.records[i].snapshot){
    const guide=guides[labOf(i)],steps=guide.progress(snapshot??guide.defaults());
    const done=steps.filter(Boolean).length,missing=steps.indexOf(false);
    return {complete:missing<0,missing,text:done+' de '+steps.length+' passos completats'};
  }
  function checked(o){
    const str=(s,n)=>typeof s==='string'&&s.length<=n;
    const length=[0,base,base+3,base+4,base+5,42,size][o.version];
    if(o.kind!=='THOSAI-book'||![1,2,3,4,5,6].includes(o.version)||!str(o.owner,50)||!o.owner.trim()||!str(o.group,30)||!Number.isInteger(o.last)||o.last<0||o.last>=length||
      !Array.isArray(o.records)||o.records.length!==length)throw Error('Quadern no vàlid');
    if(o.version<5)o.closing=questions.map(()=>'');
    if(o.version<6){
      o.legacy=o.version===5&&o.records.slice(36,42).every(r=>r.passed);
      o.records.push(...Array.from({length:size-length},empty));o.version=6;o.past=Chronicle.blank();
    }
    if(typeof o.legacy!=='boolean'||!Chronicle.valid(o.past))throw Error('Història incorrecta');
    if(!Array.isArray(o.closing)||o.closing.length!==4||!o.closing.every(t=>str(t,700)))throw Error('Reflexions incorrectes');
    o.records.forEach((r,i)=>{
      if(!str(r.prediction,1200)||!str(r.reflection,2000)||!str(r.evidence,1000)||typeof r.passed!=='boolean')throw Error('Resposta incorrecta');
      const p=r.snapshot;
      if(p!=null){
        const id=labOf(i);
        if(id===2){
          if(!VisionLesson.validate(p)||p.hands.groups.concat(p.project.groups).some(g=>g.some(x=>typeof x==='string')))throw Error('Imatges incorrectes');
        }else if(isGuide(i)){
          if(!guides[id].validate(p))throw Error('Recorregut incorrecte');
        }else if(p.lab!==id||!checkProject(p))throw Error('Projecte incorrecte');
      }
    });
    return o;
  }
  function checkpoint(){
    if(task<0)return;
    const r=book.records[task];
    if(lab===2){
      const o=VisionLesson.save();
      for(const a of [o.hands,o.project]){
        a.groups=a.groups.map(g=>g.filter(x=>typeof x==='number'));
        if(a.groups.some(g=>!g.length))a.trained=false;
      }
      r.snapshot=o;
    }else if(isGuide(task))r.snapshot=guides[lab].save();
    else{
      const data={...s};
      if(lab<2)data.model={...s.model,history:s.model.history.slice(-200)};
      r.snapshot=structuredClone({format:'THOSAI',version:1,lab,advanced,lesson,s:data});
    }
  }
  function persist(){
    clearTimeout(delay);if(!book)return;
    checkpoint();
    try{sessionStorage.setItem(key,JSON.stringify(book))}
    catch{toast('No queda espai a la pestanya. Descarrega el quadern per conservar-lo.')}
  }
  function pending(){
    if(task<0)return;
    dirty=true;clearTimeout(delay);delay=setTimeout(persist,450);
  }
  function download(){
    persist();
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:'application/json'}));
    a.download='THOSAI-'+book.owner.replace(/[^\p{L}\p{N}_-]+/gu,'-')+'.thosai';
    a.click();dirty=false;setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    toast('Quadern descarregat. Conserva el fitxer per a la propera sessió.');
  }
  function printBook(){
    const part=i=>{
      const r=book.records[i],[t,q,why,extra]=get(i);
      return `<div class="paperPart"><h3>${keyName(i)} · ${t} ${r.passed?'✓':''}</h3><p>${q}</p>
        <p>Predicció · ${esc(r.prediction)||'________________________________'}</p><p>Resultat · ${esc(r.evidence)||(isGuide(i)?status(i).text:'________________________________')}</p>
        <p>${why}</p><p>${esc(r.reflection)||'______________________________________________________'}</p><p>Repte extra · ${extra}</p></div>`;
    };
    const owner=esc(book.owner)+' · '+esc(book.group);
    $('paperBook').innerHTML=`<section class="bookPage"><h2>THOSAI · Aprèn</h2><p>${owner}</p>${guided.map((_,i)=>part(base+i)).join('')}</section>`+
      names.map((n,i)=>[0,1].map(page=>`<section class="bookPage"><h2>THOSAI · ${n}</h2><p>${owner} · ${count(i)}/${parts(i).length} pràctiques superades</p>${[0,1,2].map(j=>part(experiment(i,page*3+j))).join('')}</section>`).join('')).join('');
    $('paperBook').innerHTML+=Chronicle.paper(book.past);
    if(allGuides())$('paperBook').innerHTML+='<section class="bookPage">'+finale(true)+'</section>';
    dialog().close();document.body.classList.add('printingBook');
    window.print();
    document.body.classList.remove('printingBook');$('paperBook').replaceChildren();open();
  }
  function result(){
    if(isGuide(task)){
      const {complete,text}=status(task,guides[lab].save());
      return [complete,text];
    }
    if(lab===2){
      const o=VisionLesson.save(),num=get(task)[4],t=o.hands.tests;
      const desc={2:'RGB · '+o.rgb.join(', '),5:o.sorted.length+' fotos etiquetades',8:'Mapa de diferències de les dues classes',10:'Dues classes amb quatre colors cadascuna',12:'Desplaçament · '+o.move.x+', '+o.move.y+' píxels',17:t.filter(x=>x[0]===x[1]).length+' encerts de '+t.length+' proves'};
      const valid={2:o.rgb.join()==='255,0,0',5:o.sorted.length===16,10:o.variety,12:Math.max(Math.abs(o.move.x),Math.abs(o.move.y))>=35,17:t.length>=10};
      return [o.done[num-1]&&valid[num]!==false,desc[num]];
    }
    const ok=!!get(task)[4](s);
    if(lab<2){
      const m=s.model,[a,b]=m.history.at(-1)||[];
      return [ok,(lab?'Capes · '+s.hidden.join(' + '):'Classes · '+s.classes)+' · '+m.steps+' passos · Encerts '+pct(a?.acc)+' · Validació '+pct(b?.acc)];
    }
    if(lab===3){
      const y=s.fit?.reduce((a,c,i)=>a+c*s.x**i,0);
      return [ok&&!!s.fit,fmt(s.x)+' °C → '+fmt(y)+' kWh · '+s.rows.length+' mesures'];
    }
    if(lab===4)return [ok,s.episodes+' intents · '+s.log.filter(t=>t.success).length+' arribades en els últims '+s.log.length+' intents · '+(s.path.length?s.path.length-1+' passos al camí':s.turn+' moviments')];
    if(lab===6)return [ok,s.epochs+' voltes · '+s.tests.slice(0,3).map(t=>'Impuls '+t.push+' · previst '+fmt(t.guess)+' · real '+fmt(t.actual)+' · error '+fmt(t.error)).join(' / ')];
    return [ok,'Temperatura '+fmt(s.temp)+' · Context '+s.context+' · '+s.text.slice(0,600)];
  }
  function guideRendered(finalId){
    if(!isGuide(task))return;
    const r=book.records[task],state=guides[lab].save();
    const {complete,text,missing}=status(task,state);
    if(complete&&!r.passed){
      r.passed=true;r.evidence=text;dirty=true;persist();banner();
    }
    if($('guidedCount'))$('guidedCount').textContent=text;
    if(!r.passed&&$('bookFeedback'))$('bookFeedback').replaceChildren();
    const button=finalId&&$(finalId);
    if(button){
      const label=complete?'Acaba i torna al quadern':'Ves al pas pendent '+(missing+1);
      button.textContent=button.title=label;button.setAttribute('aria-label',label);
      button.onclick=complete?open:()=>goToMissing(missing);
    }
    pending();
  }
  function goToMissing(missing){
    if(lab===0||missing<0)return;
    const guide=guides[lab],state=guide.save();
    state.step=missing+1;
    guide.restore(state);guide.render();$('fruitLesson').scrollIntoView();
  }
  function banner(){
    const r=book.records[task],[name,goal,q,extra]=get(task);
    const el=$('assignment');el.hidden=false;
    const progress=isGuide(task)?'<span id="guidedCount">'+status(task,guides[lab].save()).text+'</span>':'<span>'+goal+'</span>';
    el.innerHTML=`<div class="bookStrip"><b>${keyName(task)} · ${name}</b>${progress}
      ${btn('showNotes','pen',expanded?'Amaga les notes':'Anota')}${btn('verifyPart','',r.passed?'✓ Superada':'Comprova','Comprova','primary')}
      ${r.passed&&after(task)!=null?btn('nextPart','next',isGuide(task)?'Pràctica '+keyName(after(task)):'Següent'):''}${btn('leavePart','book','Quadern')}</div>
      <div class="partNotes" ${expanded?'':'hidden'}><label class="field">Què creus que passarà?<textarea maxlength="1200" id="prediction" rows="2">${esc(r.prediction)}</textarea></label>
      <label class="field">${q}<textarea maxlength="2000" id="reflection" rows="2">${esc(r.reflection)}</textarea></label></div>
      <div id="bookFeedback" role="status">${r.passed?esc(r.evidence)+' · <b>Repte extra</b> · '+extra:''}</div>`;
    on('showNotes',()=>{expanded=!expanded;banner()});
    for(const id of ['prediction','reflection'])on(id,e=>{r[id]=e.target.value;pending()},'input');
    on('leavePart',open);
    on('verifyPart',()=>{
      pause();if(!learning())refresh();
      const [ok,description]=result();
      if(ok){
        r.evidence=description;r.passed=true;dirty=true;expanded=true;persist();banner();
      }else if(isGuide(task)){
        const {missing}=status(task,guides[lab].save());
        $('bookFeedback').textContent=description+'. Continua pel pas '+(missing+1)+'.';
        if(lab>0&&missing+1!==guides[lab].save().step){
          $('bookFeedback').insertAdjacentHTML('beforeend',btn('jumpMissing','next','Ves al pas '+(missing+1)));
          on('jumpMissing',()=>goToMissing(missing));
        }
      }else{
        $('bookFeedback').textContent='Encara falta completar l’objectiu. '+goal;
      }
    });
    on('nextPart',()=>{const n=after(task);leave();launch(n)});
  }
  function lock(value){
    for(const id of ['lab','basic','advanced','learn','open'])$(id).disabled=value;
    document.body.classList.toggle('practising',value);
  }
  function leave(){
    if(task<0)return;
    pause();persist();for(const guide of guides)guide.stop();Experiments.stop();
    if(free.lessonState){delete $('fruitLesson').dataset.practice;guides[lab].restore(free.lessonState)}
    ({lab,s,lesson,mode,advanced,selected,undo}=free);
    learnMode.splice(0,learnMode.length,...free.guide);
    $('lab').selectedIndex=lab;task=-1;free=null;lock(false);$('assignment').hidden=true;$('assignment').replaceChildren();render();
  }
  function launch(i){
    if(dialog().open)dialog().close();
    pause();Experiments.stop();for(const guide of guides)guide.stop();
    const target=labOf(i),guidedMode=isGuide(i)||target===2;
    free={lab,s,lesson,mode,advanced,selected,undo,guide:learnMode.slice(),lessonState:guidedMode?guides[target].save():null};
    task=book.last=i;lab=chosen=target;$('lab').selectedIndex=lab;
    const p=book.records[i].snapshot;
    expanded=false;selected=null;lesson=0;mode='probe';undo=[];advanced=true;
    if(lab<guides.length)learnMode[lab]=guidedMode;
    if(isGuide(i)){
      advanced=false;
      guides[lab].restore(p??guides[lab].defaults());
      s=lab>=2?Experiments.initial(lab):ML.initial(lab===1);
    }else if(lab===2){
      const a=p?structuredClone(p):VisionLesson.defaults();a.step=get(i)[4];$('fruitLesson').dataset.practice=a.step;VisionLesson.restore(a);
      s=Experiments.initial(2);
    }else if(p)s=structuredClone(p.s);
    else{
      s=lab<2?ML.initial(lab===1):Experiments.initial(lab);
      if(lab<2)ML.reset(s);
    }
    lock(true);render();banner();dirty=true;persist();window.scrollTo(0,0);
  }
  function card(id){
    const [t,q]=get(id),r=book.records[id],intro=isGuide(id);
    const info=intro?status(id).text:'';
    const action=r.passed?'✓':r.snapshot?intro?'Reprèn':'En curs':intro?'Comença':icon('next');
    return `<button id="part${id}" class="${intro?'guideCard':''}"><span>${intro?'Aprèn':keyName(id)}</span><div><b>${t}</b><small>${q}</small>${intro?'<small>'+info+'</small>':''}</div><strong>${action}</strong></button>`;
  }
  const highlights=[
    'Has après a distingir una poma d’una pera a partir d’exemples.',
    'Has seguit el viatge d’una dada i has ajustat connexions.',
    'Has explorat com els píxels ajuden a reconèixer una imatge.',
    'Has estimat el consum i has posat a prova una predicció.',
    'Has vist com les recompenses canvien el camí d’un robot.',
    'Has creat un model de text i has comprovat com es pot equivocar.',
    'Has predit trajectòries i has planificat una acció amb un model del món.'
  ];
  const prompts=[
    'Qui va decidir que el pes era una bona pista per reconèixer una fruita? Què passaria si una pera i una poma pesessin igual?',
    'Qui tria els exemples de prova? Podria semblar que la xarxa ho encerta tot si només li mostréssim exemples que ja ha vist?',
    'Si el model reconeix el fons de la foto en lloc del gest, qui pot descobrir-ho i canviar els exemples?',
    'Si el model prediu un consum impossible, qui ha de decidir si ens en podem refiar?',
    'Si el robot guanya punts sense arribar a la bandera, qui ha de revisar les recompenses?',
    'Si la màquina escriu que Roma és la capital de França, qui ha de comprovar la resposta i com ho pot fer?',
    'Si la pilota frena més del que havies previst, quina dada et falta sobre el terra?'
  ];
  const questions=['Qui tria les dades que fa servir una IA?','Qui decideix quin objectiu ha d’assolir?','Qui comprova si s’equivoca?','Quin paper tenim les persones en tot això?'];
  const seven=()=>book.records[42].passed;
  const allGuides=()=>guided.every((_,i)=>book.records[base+i].passed||i===6&&book.legacy);
  function timeVisit(target=null){
    if(dialog().open)dialog().close();
    Chronicle.open(book.past,state=>{book.past=structuredClone(state);dirty=true;persist()},jump=>{if(!jump)open()},target);
  }
  function timeCard(){
    const a=book.past;
    return `<details id="historyList"><summary id="historyBook">Història de la IA · ${a.done.filter(Boolean).length}/13 capítols · ${Chronicle.count(a)}/6 pràctiques</summary>
      <p>Completa la prova i la pregunta del capítol i escriu la reflexió. El viatge es desa amb el quadern.</p>
      <div class="hPractices">${btn('visitTime','play',a.scene<0?'Comença el viatge':'Reprèn el viatge')}
      ${Chronicle.exercises.map(([c,t],i)=>`<button id="historyTask${i}"><b>H${i+1}</b> ${t}<span>${Chronicle.passed(a,i)?'✓':'Cap. '+(c+1)}</span></button>`).join('')}</div></details>`;
  }
  function finale(paper=false){
    return `<section class="bookFinal${paper?'Paper':''}">
      <h2>${esc(book.owner)}, has completat els ${seven()?'set':'sis'} recorreguts Aprèn!</h2>
      <p>Vas començar amb una poma i una pera. Avui pots explicar com una màquina arriba a escriure una frase.</p>
      ${paper?'':'<p>Toca una insígnia per recuperar un repte del laboratori.</p>'}
      <div class="genMedals">${highlights.slice(0,seven()?7:6).map((t,i)=>`${paper?'<div>':'<button id="medal'+i+'" aria-pressed="false" style="--i:'+i+'">'+icon(icons[i])}<b>${names[i]}</b><span>${t}</span>${paper?'</div>':'</button>'}`).join('')}</div>
      ${paper?'':'<div id="finalClue" role="status" hidden></div>'}
      <h3>I ara, qui pren les decisions?</h3>
      <p>Tria un exemple dels laboratoris i explica què hi decideix la màquina i què hi decideixes tu.</p>
      <div class="genQuestions">${questions.map((t,i)=>paper?`<p><b>${t}</b><br>${esc(book.closing[i])||'__________________________________________'}</p>`:
        `<label class="field">${t}<textarea id="closing${i}" maxlength="700" rows="2">${esc(book.closing[i])}</textarea></label>`).join('')}</div>
      <p class="genBridge">Com hem arribat de les primeres màquines a les que escriuen contes?</p>${paper?'':btn('timeFinal','play','Viatja per la Història de la IA')}
      ${paper?'':btn('finalBack','book','Torna al quadern')}
    </section>`;
  }
  function open(showFinal=false){
    const celebrating=book&&allGuides()&&(showFinal===true||isGuide(task));
    if(task>=0)leave();
    pause();if(!learning())refresh();
    if(lab===2){Experiments.stop();VisionLesson.stop();render()}
    if(lab===4&&learning())ReinforcementLesson.pause();
    if(lab===5&&learning())GenerativeLesson.pause();
    const d=dialog();
    const resume=book?.records[book.last].snapshot?book.last:first(chosen);
    const top='<div class="row">'+title('book','Quadern de pràctiques')+btn('closeBook','close','','Torna al laboratori','plain')+'</div>';
    const helpText='<small>El quadern es conserva en aquesta pestanya. Descarrega’l abans de sortir i tanca’l si comparteixes ordinador. Les pràctiques es comproven automàticament. Les reflexions són per comentar-les a classe. Les captures personals es desen només al projecte d’imatges.</small>';
    const actions='<div class="bookActions">'+(book?btn('bookSave','save','Desa el quadern','Desa el quadern','primary')+btn('bookPrint','','Imprimeix'):'')+btn('bookLoad','open','Obre un quadern desat')+(book?btn('bookExit','','Tanca el quadern'):'')+'</div>';
    d.innerHTML=top+(celebrating?finale():book?`
      <div class="bookIdentity"><div><strong>${esc(book.owner)}</strong> ${esc(book.group)}<div>${total()} de ${overall} pràctiques superades</div></div>
      ${btn('bookResume','play',(book.records[resume].snapshot?'Reprèn ':'Comença ')+keyName(resume))}</div><progress max="${overall}" value="${total()}" aria-label="Pràctiques superades"></progress>
      ${allGuides()?btn('seeFinal','bulb','Final especial · Els recorreguts Aprèn','Obre el final especial','primary'):''}
      ${timeCard()}
      <div class="bookCards">${names.map((t,i)=>`<button id="bookLab${i}" class="${chosen===i?'active':''}">${icon(icons[i])}<b>${t}</b><small>${count(i)}/${parts(i).length}</small></button>`).join('')}</div>
      <h3>${themes[chosen]}</h3><div class="bookList">${parts(chosen).map(card).join('')}</div>`:
      `<p>Comença amb <b>Aprèn</b> als set laboratoris. Et guia pas a pas i compta com una pràctica. A cada laboratori tens sis experiments. El viatge per la Història de la IA afegeix sis activitats més.</p>
      <form id="createBook" class="stack"><label class="field">Nom o àlies<input id="owner" required maxlength="50" autocomplete="off" type="text"></label><label class="field">Grup (opcional)<input id="groupName" type="text" maxlength="30" autocomplete="off"></label>
      <button class="primary">Crea el quadern</button></form>`)+helpText+actions+'<p id="bookError" role="status"></p>';
    on('closeBook',()=>d.close());on('bookSave',download);on('bookPrint',printBook);
    if(celebrating)highlights.forEach((_,i)=>on('medal'+i,()=>{
      highlights.forEach((_,j)=>$('medal'+j)?.setAttribute('aria-pressed',String(i===j)));
      const reflection=book.records[base+i].reflection;
      $('finalClue').hidden=false;
      $('finalClue').textContent=prompts[i]+(reflection?'\nAl quadern vas escriure «'+reflection+'»':'');
    }));
    on('visitTime',()=>timeVisit());on('timeFinal',()=>timeVisit());
    Chronicle.exercises.forEach(([c],i)=>on('historyTask'+i,()=>timeVisit(c)));
    on('seeFinal',()=>open(true));on('finalBack',()=>open());
    questions.forEach((_,i)=>on('closing'+i,e=>{book.closing[i]=e.target.value;dirty=true;persist()},'input'));
    on('bookResume',()=>launch(resume));
    on('bookLoad',()=>$('bookFile').click());
    on('createBook',e=>{
      e.preventDefault();const owner=$('owner').value.trim();if(!owner)return;
      book={kind:'THOSAI-book',version:6,legacy:false,past:Chronicle.blank(),closing:questions.map(()=>''),owner,group:$('groupName').value.trim(),last:first(lab),records:Array.from({length:size},empty)};
      chosen=lab;dirty=true;persist();open();
    },'submit');
    on('bookExit',()=>{
      if(dirty&&!confirm('Tanca el quadern i elimina la còpia de la pestanya? Descarrega’l primer si vols conservar els canvis.'))return;
      book=null;dirty=false;try{sessionStorage.removeItem(key)}catch{}
      open();
    });
    names.forEach((_,i)=>on('bookLab'+i,()=>{chosen=i;open()}));
    for(const i of parts(chosen))on('part'+i,()=>launch(i));
    if(!d.open)d.showModal();
    d.scrollTop=0;
  }
  function init(){
    try{const saved=sessionStorage.getItem(key);if(saved){book=checked(JSON.parse(saved));chosen=labOf(book.last);dirty=true}}catch{}
    on('notebook',open);
    on('bookFile',async e=>{
      const file=e.target.files[0];e.target.value='';if(!file)return;
      try{
        if(file.size>15000000)throw Error();
        const incoming=checked(JSON.parse(await file.text()));
        if(book&&dirty&&!confirm('Substitueix el quadern actiu pel que has triat? Desa els canvis abans de continuar.'))return;
        book=incoming;dirty=false;chosen=labOf(book.last);persist();open();
      }catch{$('bookError').textContent='No s’ha pogut obrir aquest fitxer. Tria un quadern .thosai vàlid.'}
    },'change');
    for(const type of ['click','input','change'])document.addEventListener(type,pending);
    addEventListener('pagehide',persist);
    setInterval(()=>{if(task>=0&&(timer||lab===2))persist()},5000);
  }
  return {init,guideRendered};
})();
