'use strict';
// A transparent classroom analogue. Positions come from the simulator, not a learned video encoder.
const WorldLab=(()=>{
  const lessons=[
    ['Què falta a la fotografia?','Observa el rastre del mòbil. Amb un sol fotograma en sabem la posició. Amb dos podem calcular quant s’ha mogut en un instant.'],
    ['Prediu abans de mirar','Prem Comprova abans d’entrenar. El cercle discontinu és la previsió. Prem Entrena i torna a comprovar. Quina distància separa els dos resultats?'],
    ['Què canviaria si…?','Canvia l’impuls inicial i compara el resultat amb l’anterior. En aquest món, un impuls negatiu redueix la velocitat o inverteix el moviment.'],
    ['El món pot canviar','A Avançat pots provar un altre terra sense canviar els exemples d’entrenament. Augmenta els instants i observa com s’acumula l’error.']
  ];
  const info='Simulació inspirada en JEPA. Un model del món intenta anticipar què pot passar. Aquí donem al predictor una representació senzilla de la posició i la velocitat. Una JEPA real aprèn representacions amb xarxes neuronals. Aquest laboratori no executa V-JEPA ni interpreta vídeos.';
  const initial=()=>({speed:2,push:0,steps:2,frames:2,trainFloor:1,floor:1,rate:.4,epochs:0,w:[0,0],errors:[],tests:[]});
  const int=(n,l,h)=>Number.isInteger(n)&&n>=l&&n<=h;
  function valid(a){
    return !!a&&int(a.speed,1,3)&&int(a.push,-2,2)&&int(a.frames,1,2)&&int(a.steps,1,5)&&[1,.5].includes(a.floor)&&[1,.5].includes(a.trainFloor)&&
      Number.isFinite(a.rate)&&a.rate>=.1&&a.rate<=.8&&int(a.epochs,0,100000)&&Array.isArray(a.w)&&a.w.length===2&&a.w.every(n=>Number.isFinite(n)&&n>=0&&n<=1.001)&&
      Array.isArray(a.errors)&&a.errors.length<=40&&a.errors.every(n=>Number.isFinite(n)&&n>=0&&n<20)&&Array.isArray(a.tests)&&a.tests.length<=10&&a.tests.every(t=>t&&
        ['push','speed','steps','frames','floor','trainFloor','epochs','actual','guess','error'].every(k=>Number.isFinite(t[k])&&Math.abs(t[k])<=100000));
  }
  function reset(a){Object.assign(a,{epochs:0,w:[0,0],errors:[],tests:[]})}
  // Orthogonal examples make the two coefficients separately observable.
  function train(a,n=1){
    const pairs=[[-1,-1],[-1,1],[1,-1],[1,1]];
    while(n-->0&&a.epochs<100000){
      let dv=0,du=0,loss=0;
      for(const [speed,u] of pairs){
        const z=a.frames===2?speed:0;
        const observed=a.trainFloor*speed+u;
        const residual=observed-(a.w[0]*z+a.w[1]*u);
        dv+=residual*z/4;du+=residual*u/4;loss+=residual**2/4;
      }
      a.w[0]+=a.rate*dv;a.w[1]+=a.rate*du;
      a.errors.push(loss);if(a.errors.length>40)a.errors.shift();a.epochs++;
    }
    return a;
  }
  function predict(a){
    const {push,speed,steps,frames,floor,trainFloor,epochs}=a;
    let actual=0,guess=0,v=speed,z=frames===1?0:speed;
    const path=[0],plan=[0];
    for(let i=0;i<steps;i++){
      const u=i?0:push;
      v=floor*v+u;z=a.w[0]*z+a.w[1]*u;
      actual+=v;guess+=z;path.push(actual);plan.push(guess);
    }
    return {path,plan,record:{push,speed,steps,frames,floor,trainFloor,epochs,actual,guess,error:Math.abs(actual-guess)}};
  }
  const check=a=>{a.tests.unshift(predict(a).record);a.tests.length=Math.min(10,a.tests.length)};
  const svg=(body,label)=>`<svg class="worldArt" viewBox="0 0 540 264" role="img" aria-label="${esc(label)}">
    <defs><linearGradient id="wSky" x2="0" y2="1"><stop stop-color="#132139"/><stop offset="1" stop-color="#27536b"/></linearGradient>
    <radialGradient id="wBall" cx=".3" cy=".2" r=".82"><stop stop-color="#ffedb9"/><stop offset=".44" stop-color="#ffa44d"/><stop offset="1" stop-color="#bf4728"/></radialGradient>
    <pattern id="wGrid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" stroke="#abdafa" stroke-opacity=".11" fill="none"/></pattern></defs>
    <rect width="540" height="264" rx="14" fill="url(#wSky)"/><rect width="540" height="264" rx="14" fill="url(#wGrid)"/>
    <path d="M0 195H540V250Q540 264 526 264H14Q0 264 0 250Z" fill="#192739"/><path d="M0 195H540" stroke="#8ebcd2" stroke-width="2"/>${body}</svg>`;
  const ball=(x,y,r=17,fill='url(#wBall)')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><path d="M${x-r*.7} ${y}q${r*.7} ${r*.55} ${r*1.4} 0" fill="none" stroke="#ffffff99" stroke-width="2"/>`;
  const label=(x,y,t,c='#d7e8f9',align='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="16" text-anchor="${align}" font-weight="600">${esc(t)}</text>`;
  function track(a,t=0,reveal=false){
    const {record:r,path}=predict(a),lo=Math.min(-4,...path,r.guess)-1,hi=Math.max(9,...path,r.guess)+1;
    const x=n=>24+(n-lo)*492/(hi-lo);
    const i=Math.min(Math.floor(t*a.steps),a.steps-1);
    const pos=path[i]+(path[i+1]-path[i])*(t*a.steps-i);
    let ticks='';
    for(let j=Math.ceil(lo);j<=hi;j++)if(hi-lo<18||j%2===0)ticks+=label(x(j),222,j);
    return svg(ticks+label(22,31,'Inici · 0','#fff','start')+label(515,31,a.steps+' instant'+(a.steps===1?'':'s'),'#fff','end')+
      (a.frames===2?`<circle cx="${x(-a.speed)}" cy="177" r="16" stroke="#bad8fa" fill="#bad8fa30"/><path d="M${x(-a.speed)} 151H${x(0)}l-7 -5m7 5l-7 5" stroke="#bad8fa" fill="none" stroke-width="2"/>`:'')+
      `<path d="M${x(0)} 195V54M${x(r.guess)} 155V100" stroke="#61ddbb" stroke-dasharray="4 5"/>
      <circle cx="${x(r.guess)}" cy="177" r="22" stroke="#46e3b2" stroke-width="3" stroke-dasharray="5 4" fill="none"/>`+
      label(Math.min(455,Math.max(85,x(r.guess))),85,'Previsió '+fmt(r.guess),'#70ffd0')+
      ball(x(reveal?pos:0),177)+label(270,251,reveal&&t===1?'Resultat · '+fmt(r.actual)+'   |   Error · '+fmt(r.error):a.frames===2?'Rastre blau · posició anterior':'Un únic fotograma','#ffbd81'));
  }
  let raf=0;
  function stop(){cancelAnimationFrame(raf);raf=0}
  function animate(id,draw,finish,duration=1550){
    stop();const start=performance.now();
    function frame(now){
      if(!$(id))return;
      const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-start)/duration));
      $(id).innerHTML=draw(t);
      if(t<1)raf=requestAnimationFrame(frame);else{raf=0;finish()}
    }
    frame(start);
  }
  function report(a){
    const r=predict(a).record;
    return `<div class="wData"><span>Voltes <b>${a.epochs}</b></span><span>Previsió <b>${fmt(r.guess)}</b></span><span>Impuls <b>${r.push}</b></span></div>`+
      (a.errors.length?`<div class="wPlot" aria-label="Error quadràtic mitjà abans de cada ajust">${a.errors.map(e=>`<i style="height:${Math.max(2,50*e)}%"></i>`).join('')}</div>
      <small>Error mitjà al quadrat abans de l’últim ajust · ${fmt(a.errors.at(-1),4)}</small>`:'<p>Abans d’entrenar, els dos pesos valen zero. El model prediu que el mòbil es quedarà quiet.</p>');
  }
  const floors={1:'Llis · conserva la velocitat',0.5:'Rugós · en conserva la meitat'};
  function mount(){
    // Remove hidden lesson gradients so the SVG references resolve to the visible scene.
    $('fruitLesson').replaceChildren();
    $('left').innerHTML=`<div class="card stack">${title('settings','El món')}
      ${range('wSpeed','Velocitat inicial',s.speed,1,3)}${range('wPush','Impuls inicial',s.push,-2,2)}
      ${range('wSteps','Instants',s.steps,1,5)}${select('wFloor','Terra de prova',floors,s.floor)}</div>
      <div class="card stack">${title('data','El predictor')}
      ${select('wFrames','Observació',{1:'Una foto',2:'Dues fotos'},s.frames)}
      ${advanced?select('wTraining','Terra dels exemples',floors,s.trainFloor)+range('wRate','Ritme d’aprenentatge',s.rate,.1,.8,.1):''}
      <p class="small">Canviar l’observació o el terra dels exemples reinicia el model. Cada volta fa servir quatre exemples.</p></div>`;
    $('center').innerHTML=guide()+`<div class="card stack">${title('probe','Del present al futur')}<div id="wStage"></div>
      <div class="row wrap"><span>● Mòbil taronja · ◌ Previsió verda</span>${btn('wTry','play','Comprova','Simula el resultat','primary')}</div>
      <div id="wLog" aria-live="polite"></div></div>`+tip('Què es calcula?',info);
    $('right').innerHTML='<div class="card stack" id="wMetrics"></div>';
    for(const [id,key] of Object.entries({Speed:'speed',Push:'push',Steps:'steps',Frames:'frames',Training:'trainFloor',Floor:'floor',Rate:'rate'})){
      on('w'+id,e=>{s[key]=+e.target.value;if(['frames','trainFloor'].includes(key))reset(s);update()},['Frames','Training','Floor'].includes(id)?'change':'input');
    }
    on('wTry',()=>{animate('wStage',t=>track(s,t,true),()=>{check(s);update(true)})});
  }
  function update(show=false){
    stop();
    $('wStage').innerHTML=track(s,1,show);
    $('wMetrics').innerHTML=title('chart','Entrenament')+report(s)+
      (advanced?`<p>Velocitat prevista = ${fmt(s.w[0],3)} × velocitat observada + ${fmt(s.w[1],3)} × impuls.</p><p>Sumem aquesta velocitat a la posició a cada instant. L’impuls només s’aplica al primer.</p>`:'')+
      '<p>La posició és en caselles i la velocitat en caselles per instant. Amb una sola foto el model pren la velocitat inicial com a zero.</p>';
    $('wLog').innerHTML=s.tests.length?'<h3>Últimes proves</h3>'+s.tests.slice(0,4).map(t=>`<div class="wTest">Impuls ${t.push} · ${t.steps} instants · ${t.epochs} voltes<br>Previsió ${fmt(t.guess)} · Real ${fmt(t.actual)} · <b>Error ${fmt(t.error)}</b></div>`).join(''):'Fes una predicció i prem Comprova per veure el resultat.';
  }
  return {lessons,info,initial,valid,reset,train,predict,check,svg,label,ball,track,report,animate,stop,mount,update};
})();

const JepaLesson=(()=>{
  const W=WorldLab,{svg,label,ball}=W;
  const blocks=['Anticipa','Abstreu','Entrena','Planifica','Investiga'],starts=[1,5,9,13,17];
  // Each question is resolved by a demonstration, a test or a model manipulation.
  const cards=[
    ['La pilota invisible','Una pilota roda cap a la dreta i desapareix darrere d’una pantalla. Imagina que continua recte, sense topar amb res.','Per on sortirà?',['Per l’esquerra','Per la dreta'],1,'Mira les posicions anteriors i segueix la fletxa.','Has imaginat una part del moviment que no podies veure. Anticipar és fer una predicció abans de tenir el resultat.'],
    ['Un got a la vora','El got surt de la taula. A sota hi ha una catifa. La gravetat continua actuant.','Què podem predir amb més confiança?',['Que caurà','Que es trencarà en 14 peces'],0,'Sabem quin material té el got? I com és de tova la catifa?','La caiguda és previsible. Per saber si es trencarà ens falta informació sobre el material i el cop.'],
    ['Arribarem a frenar?','El cotxe avança cap a una barrera. Si no fas res, mantindrà la velocitat. Pots provar les dues decisions.','Fes les dues proves. Quina evita el xoc?',['Continuar','Frenar'],1,'Prova primer sense frenar i després frena des de la mateixa posició.','Partim del mateix lloc i canviem una sola acció. Un model del món intenta anticipar les conseqüències de les accions.'],
    ['La torre inestable','Tres blocs estan apilats. En el nostre experiment podem retirar-ne un sense empènyer els altres.','Quin retiraries per mantenir els altres dos a la mateixa altura?',['El de baix','El de dalt'],1,'Quin bloc suporta el pes dels altres dos?','Has tingut en compte el suport entre els blocs. Prova de retirar també la base. Aquestes escenes segueixen regles programades.'],
    ['Què és important?','Per saber on arribarà la pilota podem deixar de banda alguns detalls. Anomenem abstracció el fet de conservar la informació útil per a una tasca.','Quines pistes conservaries?',['Color i dibuix','Posició i velocitat'],1,'Canviar el color modifica el moviment en aquest món?','Una representació és una manera de guardar informació. Aquí podem resumir l’escena amb dos nombres.'],
    ['Una fotografia és suficient?','Una foto mostra la pilota a la casella 4. Podria estar quieta o anar cap a qualsevol costat.','Pots deduir cap on va només amb aquesta foto?',['Sí, cap a la dreta','Encara no'],1,'Dues pilotes amb moviments oposats poden passar pel mateix punt.','Afegim la foto anterior. Ara veiem que anava de la casella 2 a la 4 en un instant.'],
    ['Construïm un codi','La posició actual és 4. La velocitat indica quantes caselles avança en un instant. Fes la resta de la posició actual menys l’anterior.','Quin codi [posició, velocitat] guardaries?',['[4, 2]','[2, 4]','[4, 6]'],0,'La primera xifra és la posició final. La segona és 4 menys 2.','El nostre codificador transforma dues posicions en una parella de nombres. Un codificador real pot aprendre moltes característiques difícils de posar en paraules.'],
    ['La mateixa idea, mil aspectes','Cada casella d’una imatge digital té un color. En diem píxel. Ara canviarem molts píxels sense moure la pilota.','Canvia l’aspecte i compara els codis.',['Canvia el color'],0,'Compara els nombres abans i després del canvi.','Les imatges són diferents i el codi és igual. Si volguéssim predir el color, aquest codi seria insuficient.'],
    ['Amaguem el futur','Una seqüència és una sèrie de fotos ordenades. Amaguem l’última i mantenim el moviment constant.','La pilota passa de 2 a 4. On serà un instant després?',['Casella 5','Casella 6','Casella 8'],1,'Suma a 4 la velocitat que hem calculat.','La foto amagada serveix per comprovar la predicció. El mateix vídeo ens aporta la solució sense que ningú hi escrigui una etiqueta.'],
    ['Dues rutes, un espai comú','JEPA són les sigles de Joint Embedding Predictive Architecture. El predictor rep el codi de la part visible i intenta predir el codi de la part amagada.','Què comparem durant l’entrenament?',['Dos codis','Dues fotografies píxel a píxel'],0,'Mira on acaben les dues rutes. La part amagada només serveix per corregir.','Les representacions es poden comparar perquè comparteixen un espai. En aquest exemple mirem la distància entre posicions.'],
    ['Aprendre de l’error','Ara comencem a la casella 0. El predictor encara no sap aprofitar la velocitat. Cada volta veu quatre moviments i ajusta dos nombres anomenats pesos.','Fes una volta i després cinc més. Observa si la previsió s’acosta a 4.',['Una volta','Cinc voltes'],0,'La ratlla discontínua marca la previsió. L’altura de les barres indica l’error dels exemples.','El model ha ajustat el pes de la velocitat i el de l’impuls. Un error més petit en els exemples és un bon senyal. Ara cal provar un moviment nou.'],
    ['La prova sorpresa','Hem entrenat amb velocitats d’una casella per instant en un terra llis. Ara provem tres caselles per instant.','Compara la previsió amb el moviment real.',['Deixa rodar la pilota'],0,'La prova utilitza una velocitat que el predictor no ha vist durant l’entrenament.','Si el model encerta en un cas nou, diem que ha generalitzat en aquell cas. Una sola prova no garanteix que funcioni sempre.'],
    ['I si empenyem?','Un impuls modifica la velocitat al principi. Si la pilota avança 2 caselles i hi afegim 1, ara n’avança 3 per instant.','Prova dos impulsos diferents des del mateix inici.',['−1','0','+1'],0,'Compara on arriba al cap de dos instants.','Per anticipar el resultat hem de donar al predictor la situació i l’acció. Aquesta idea s’explora en models com V-JEPA 2-AC.'],
    ['Primer pensem, després actuem','La meta és la casella 6. El model pot assajar diferents impulsos internament abans de moure la pilota.','Tria el pla amb la previsió més propera a 6.',['Impuls −1','Sense impuls','Impuls +1'],2,'Compara la distància entre cada previsió i 6.','Planificar vol dir comparar futurs possibles i escollir una acció que ens acosti a l’objectiu.'],
    ['Què passa si el món canvia?','El predictor ha après en un terra llis. Ara el terra rugós redueix la velocitat a la meitat a cada instant. Encara no li hem explicat el canvi.','La pilota arribarà més lluny o més a prop?',['Més a prop','Més lluny'],0,'Si avança menys a cada instant, recorrerà menys caselles.','La simulació i la predicció ja no coincideixen. Ens falten exemples del nou terra o una representació que inclogui el tipus de superfície.'],
    ['Reaprendre','Provarem una solució senzilla. Substituïm els exemples del terra llis per exemples de terra rugós.','Entrena amb els nous exemples i comprova el resultat.',['Entrena i prova'],0,'Compara els dos errors sobre el mateix terra rugós.','Ara funciona millor en aquest terra. Per treballar en tots dos podríem incloure la superfície al codi i entrenar amb exemples variats.'],
    ['Una predicció rere l’altra','Cada previsió pot servir de punt de partida per al pas següent. El nostre predictor ha fet poques voltes.','Compara l’error després d’un instant i de cinc.',['Un instant','Cinc instants'],0,'Observa la separació entre la pilota i el cercle verd.','En aquest exemple els errors petits es van acumulant. Com més lluny mirem, més important és revisar la predicció.'],
    ['JEPA i els vídeos','V-JEPA aprèn amb vídeos en què s’oculten fragments. L’objectiu és anticipar característiques de les parts amagades. Aquí la pantalla fa el paper de màscara.','Què hauríem de donar al predictor mentre fa la predicció?',['El vídeo complet amb la solució','Només la part visible'],1,'Si li dones la resposta abans, què aprendrà a predir?','El model rep context. Durant l’entrenament, una altra ruta obté el codi objectiu de la part real que s’havia ocultat.'],
    ['Què faria una IA generativa?','Pensa en la pilota darrere de la pantalla. Podem demanar una imatge plausible o una previsió del moviment.','Quina tasca correspon al predictor de JEPA?',['Predir la representació del fragment','Dibuixar cada píxel del fragment'],0,'Recorda les dues rutes que acabaven en codis.','Generar imatges i anticipar representacions són objectius diferents. Es poden combinar en un mateix sistema.'],
    ['Quan cal aturar-se?','Un robot vol creuar un passadís. Una caixa amaga una part del camí i podria sortir algú de darrere.','Què li recomanaries?',['Avançar perquè abans no hi havia ningú','Aturar-se i observar millor'],1,'És el mateix no veure ningú que saber que el camí és lliure?','Una predicció pot fallar. Quan hi ha risc, cal buscar informació nova i aplicar mesures de seguretat.'],
    ['Repte · Arriba a la diana','La pilota surt de 0, avança 2 caselles per instant i es mou durant 3 instants en terra llis. Tria una meta i ajusta l’impuls inicial.','Encerta la meta, canvia el terra i explica què ha passat.',['Prova el pla'],0,'Divideix la meta per 3 i resta 2. Al terra rugós es perd velocitat a cada instant.','Has observat, representat, predit, planificat i posat a prova una decisió. Un model del món ens ajuda a anticipar conseqüències. També hem de conèixer els seus límits.']
  ];
  const defaults=()=>({step:1,done:cards.map(()=>false),choice:cards.map(()=>-1),seen:cards.map(()=>0),rounds:0,goal:9,push:0,stage:0,note:''});
  let v=defaults(),busy=false;
  const inRange=(x,l,h)=>Number.isInteger(x)&&x>=l&&x<=h;
  const validate=o=>!!o&&inRange(o.step,1,21)&&['done','choice','seen'].every(k=>Array.isArray(o[k])&&o[k].length===21)&&o.done.every(d=>typeof d==='boolean')&&o.choice.every((d,i)=>inRange(d,-1,cards[i][3].length-1))&&o.seen.every(d=>inRange(d,0,7))&&inRange(o.rounds,0,100)&&[3,6,9,12].includes(o.goal)&&inRange(o.push,-2,2)&&inRange(o.stage,0,2)&&typeof o.note==='string'&&o.note.length<=900;
  const save=()=>structuredClone(v);
  function stop(){W.stop();busy=false}
  function restore(o){if(!validate(o))throw Error('Projecte incorrecte');stop();v=structuredClone(o)}
  const done=()=>v.done[v.step-1];
  function move(k){stop();v.step=k;render();if(innerWidth<781)$('fruitLesson').scrollIntoView()}
  const box=x=>'<div class="wBox">'+x+'</div>';
  function demo(k,i,t){
    const y=177;
    if(k===2){
      const x=223+108*t,d=Math.min(1,t/.8),h=72+123*d*d;
      return svg('<path fill="#996541" d="M0 72H190V88H165V195H145V88H0Z"/><rect x="198" y="195" width="216" height="10" rx="4" fill="#db8471"/>'+
      `<g transform="translate(${x} ${h}) rotate(${d*12})"><path d="M-23 -61H23L16 0H-16Z" fill="#abe9ff55" stroke="#cfedff" stroke-width="3"/><path d="M-19 -37H19L15 -2H-15Z" fill="#51aaffaa"/></g>`+label(270,237,'La catifa pot esmorteir el cop'));
    }
    if(k===3){
      const x=80+(i===1?204*(2*t-t*t):310*t);
      return svg(`<path d="M450 195V89" stroke="#ff9665" stroke-width="15"/><path d="M443 104h14m-14 32h14m-14 32h14" stroke="white" stroke-width="12"/>
      <g transform="translate(${x} 166)"><rect x="-53" y="-25" width="106" height="42" rx="10" fill="#3ecda9"/><path d="M-33 -25l19 -25h30l20 25" fill="#a5daea"/><path stroke="#162d3c" stroke-width="4" d="M0 -50v25"/>
      ${[-32,32].map(p=>`<circle cx="${p}" cy="14" r="15" fill="#101825" stroke="#98bdd9" stroke-width="5"/>`).join('')}</g>`+label(270,51,t===1?i===1?'Aturat a temps':'Contacte amb la barrera':'Mateix punt de partida'));
    }
    if(k===4)return svg([0,1,2].map(j=>{
      const removed=j===(i===0?0:2),drop=i===0&&j>0?Math.min(1,Math.max(0,(t-.38)/.62))**2:0;
      return `<rect x="${192+(removed?Math.min(1,t/.38)*178:0)}" y="${145-50*j+drop*50}" width="156" height="49" rx="6" fill="${['#f5a450','#54dabb','#8bb7ff'][j]}"/>`;
    }).join('')+label(270,236,'Quin bloc fa de suport?'));
    if(k===20)return svg('<path d="M80 195l150 -135h80l150 135" fill="#647893"/><rect x="267" y="54" width="161" height="141" fill="#a1653c" stroke="#ffb571" stroke-width="4"/><path d="M267 54l161 141m0 -141L267 195" stroke="#ffb571" stroke-width="6"/>'+label(243,138,'?','#ffcf69')+label(270,236,'Què hi pot haver darrere?'));
    if([1,18,19].includes(k)){
      const x=175+t*300;
      return svg([57,96,135].map((p,j)=>`<circle cx="${p}" cy="177" r="17" fill="#ffb157" opacity="${.12+j*.12}"/>`).join('')+ball(x,y)+
        '<path d="M80 130h85l-12 -9m12 9l-12 9" fill="none" stroke="#ffcd88" stroke-width="4"/><rect x="208" y="46" width="171" height="149" rx="9" fill="#395075" stroke="#82a2c6" stroke-width="2"/>'+
        label(293,121,'?')+label(270,235,'Pantalla opaca'));
    }
    const showPrev=k!==6||done(),future=k===9||k===10;
    return svg([0,1,2,3,4,5,6,7,8].map(n=>label(50+n*55,224,n)).join('')+
      (showPrev?'<circle cx="160" cy="177" r="17" stroke="#9cd2ff" fill="#8bbff433"/>'+label(160,134,'Abans'):'')+
      ball(270,y,17,k===8&&done()?'#46e3b2':'url(#wBall)')+label(270,134,'Ara')+
      (future?(done()?ball(380,y):'<rect x="351" y="143" width="58" height="51" fill="#627996" rx="6"/>'+label(380,176,'?'))+label(380,134,'Després'):'')+
      label(270,49,k===8?'Abans [4, 2]   →   Ara [4, 2]':'Un instant entre fotos'));
  }
  function model(k,i){
    const a=W.initial();let epochs=16;
    if(k===11)epochs=v.rounds;
    if(k===12)a.speed=3;
    if(k===13||k===14)a.push=i<0?0:i-1;
    if(k===15||k===16)a.floor=.5;
    if(k===16&&i>=0)a.trainFloor=.5;
    if(k===17){epochs=2;a.steps=i===1?5:1}
    if(k===21){a.push=v.push;a.steps=3;if(v.stage===2)a.floor=.5}
    return W.train(a,epochs);
  }
  const motion=k=>k>=11&&k<=17||k===21;
  function board(k,i){
    const a=model(k,i),r=W.predict(a).record;
    let more='';
    if(k===10)more=box('Visible · 2 → 4 &nbsp; → &nbsp; codi [4, 2] &nbsp; → &nbsp; previsió [6, 2]')+box('Amagat · foto real &nbsp; → &nbsp; codi objectiu [6, 2]');
    if(k===11)more=W.report(a);
    if(k===14)more=box([-1,0,1].map((u,j)=>'Impuls '+u+' → '+fmt(W.predict(model(k,j)).record.guess)).join('<br>'));
    if(k===16)more=box('Error abans · '+fmt(W.predict(model(16,-1)).record.error)+(i>=0?' &nbsp; → &nbsp; ara · '+fmt(r.error):''));
    if([3,13,17].includes(k))more=box(cards[k-1][3].map((t,j)=>v.seen[k-1]&(1<<j)?t+' → '+(k===3?j?'aturat':'contacte':k===13?'casella '+fmt(W.predict(model(k,j)).record.actual):'error '+fmt(W.predict(model(k,j)).record.error)):t+' → ?').join('<br>'));
    if(k===21)more=box('Objectiu · '+v.goal+' &nbsp; | &nbsp; Impuls · '+v.push+' &nbsp; | &nbsp; Terra '+(v.stage===2?'rugós':'llis')+(v.stage===2?'<br>Abans · '+v.goal+' &nbsp; → &nbsp; ara · '+fmt(r.actual):''));
    return '<div id="jpArt">'+(motion(k)?W.track(a,1,i>=0&&k!==11):demo(k,i,i<0?0:1))+'</div>'+more;
  }
  function choose(i){
    if(busy)return;
    const k=v.step,j=k-1,c=cards[j],multi=[3,13,17].includes(k);
    if(!multi&&![4,11,21].includes(k)&&i!==c[4]){
      $('jpMsg').textContent=c[5]+' Torna-ho a provar.';return;
    }
    if(k===21&&v.stage===2){
      if(!v.note.trim()){$('jpMsg').textContent='Escriu què ha canviat quan la pilota ha passat al terra rugós.';return}
      v.done[j]=true;render();return;
    }
    const a=model(k,i);
    if(k===21&&v.stage===1)a.floor=.5;
    const end=()=>{
      busy=false;v.choice[j]=i;v.seen[j]|=1<<i;
      if(k===11)v.rounds=Math.min(100,v.rounds+(i?5:1));
      if(k===21){
        if(!v.stage&&W.predict(a).record.actual!==v.goal){render();$('jpMsg').textContent='Has arribat a '+fmt(W.predict(a).record.actual)+'. Ajusta l’impuls per arribar a '+v.goal+'.';return}
        v.stage++;render();return;
      }
      const ok=k===11?v.rounds>=6:k===13?[3,5,6,7].includes(v.seen[j]):multi?v.seen[j]===3:k===4?!!(v.seen[j]&2):true;
      if(ok)v.done[j]=true;
      render();
      if(k===4&&!ok)$('jpMsg').textContent='Sense la base, els altres blocs cauen. Prova ara l’altre.';
    };
    if([1,2,3,4,12,13,14,15,16,17,18,19,21].includes(k)){
      busy=true;$('jpMsg').textContent='Observa el moviment…';
      $('fruitLesson').querySelectorAll('.fruitTask button,.fruitTask input,.fruitTask select').forEach(el=>el.disabled=true);
      W.animate('jpArt',t=>motion(k)?W.track(a,t,true):demo(k,i,t),end);
    }else end();
  }
  function render(){
    stop();
    const k=v.step,j=k-1,b=starts.findLastIndex(i=>i<=k),[h,desc,question,options,,hint,answer]=cards[j],ok=done();
    const experiment=k===21&&!ok;
    const buttons=experiment?(!v.stage?select('jpGoal','Casella objectiu',{3:'3',6:'6',9:'9',12:'12'},v.goal)+range('jpPush','Impuls',v.push,-2,2):v.stage===2?`<label class="field">Per què ha fallat la previsió? Com la milloraries?<textarea rows="3" maxlength="900" id="jpNote">${esc(v.note)}</textarea></label>`:'')+
      btn('jpPick0','',['Prova el pla','Prova el mateix pla en terra rugós','Acaba el repte'][v.stage],'Comprova el repte','primary'):
      '<div class="genRow">'+options.map((t,i)=>btn('jpPick'+i,'',(v.seen[j]&(1<<i)?'✓ ':'')+t,t,options.length===1?'primary':'')).join('')+'</div>';
    $('fruitLesson').innerHTML=`<div class="fruitHeading"><h1>Què passarà si faig això?</h1><div class="fruitProgress"><div class="row"><span>Pas ${k} de 21</span><span>${blocks[b]}</span></div><div class="steps">${v.done.map((d,i)=>'<i class="'+(i===j?'present':d?'past':'')+'"></i>').join('')}</div></div></div>
      <nav class="nnNav" aria-label="Blocs">${blocks.map((t,i)=>btn('jpBlock'+i,'',i+1+'. '+t,t,i===b?'active':'')).join('')}${btn('jpHelp','book','Guia')}</nav>
      <div class="fruitDesk"><div class="fruitBoard"><div class="boardTitle">${icon('probe')} Models del món · ${motion(k)?'Predictor simplificat':'Escena didàctica'}</div>
      <div class="wScene">${board(k,v.choice[j])}</div><small>${motion(k)?'◌ Verd · posició prevista &nbsp; ● Taronja · posició real':'Simulació interactiva inspirada en JEPA'}</small></div>
      <div class="fruitText"><h2>${h}</h2><p>${desc}</p>
      ${ok?'<div class="explanation" role="status"><strong>'+icon('bulb')+'Què hem descobert?</strong><p>'+answer+'</p></div>':''}
      <div class="fruitTask">${!ok?'<b>'+question+'</b>':''}${!ok||[3,4,13,17].includes(k)?buttons:''}
      <p class="fruitRetry" id="jpMsg" role="status">${k===21&&ok?esc(v.note):''}</p>
      ${ok?btn('jpNext','next',k===21?'Ves a Experimenta':'Continua','Continua','primary'):'<details><summary>Necessito una pista</summary><p>'+hint+'</p></details>'}</div></div></div>
      <div class="fruitFoot">${k===1?'<span></span>':btn('jpPrev','prev','Enrere')}<select id="jpJump" aria-label="Ves a un pas">${cards.map(([n],i)=>`<option value="${i+1}" ${j===i?'selected':''}>${v.done[i]?'✓ ':''}${i+1} · ${n}</option>`).join('')}</select>${btn('jpRepeat','reset','Repeteix el pas')}</div>`;
    on('jpNext',()=>k===21?$('basic').click():move(k+1));on('jpPrev',()=>move(k-1));
    on('jpJump',e=>move(+e.target.value),'change');
    on('jpHelp',showHelp);
    starts.forEach((start,i)=>on('jpBlock'+i,()=>move(start)));
    options.forEach((_,i)=>on('jpPick'+i,()=>choose(i)));
    on('jpRepeat',()=>{
      if(k===21&&v.note&&!confirm('Vols reiniciar el repte i esborrar la resposta?'))return;
      v.choice[j]=-1;v.done[j]=false;v.seen[j]=0;if(k===11)v.rounds=0;
      if(k===21){v.stage=0;v.note='';v.push=0}
      move(k);
    });
    on('jpGoal',e=>{v.goal=+e.target.value;v.choice[j]=-1;render()},'change');
    on('jpPush',e=>{v.push=+e.target.value;v.choice[j]=-1;$('fruitLesson').querySelector('.wScene').innerHTML=board(k,-1)},'input');
    on('jpNote',e=>v.note=e.target.value,'input');
    Notebook.guideRendered(k===21?'jpNext':null);
  }
  function showHelp(){
    help(title('book','Models del món · JEPA')+'<p>'+W.info+'</p><h3>Què són els codis?</h3><p>El nostre codi conté posició i velocitat. Una JEPA aprèn representacions que poden tenir moltes dimensions. La part visible permet fer la predicció. La part oculta proporciona un objectiu per mesurar l’error.</p><h3>El món del laboratori</h3><p>En terra llis es conserva la velocitat. En terra rugós es redueix a la meitat abans de sumar l’impuls. Suma el resultat a la posició. L’impuls només actua al primer instant. El predictor aprèn dos pesos amb exemples de moviment, independentment de les escenes introductòries.</p><p>El nom V-JEPA fa referència al treball amb vídeo. La variant V-JEPA 2-AC incorpora accions per anticipar-ne els efectes.</p>');
  }
  return {render,stop,save,validate,restore,defaults,progress:o=>o.done,showHelp};
})();

