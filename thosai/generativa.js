'use strict';
const GenerativeLesson=(()=>{
  const {tokens,probabilities,sample,append}=TextModel;
  const blocks=['Endevina','Aprèn dels textos','Genera','Dona context','Verifica i crea'],starts=[1,5,9,14,18];
  const prefix='El robot ha trobat una',items=['clau','caixa','clau','pista','caixa','clau'];
  const corpus=items.map(w=>prefix+' '+w+'.').join('\n');
  const story=items.map((w,i)=>prefix+' '+w+' '+['daurada','de fusta','petita','secreta','de cartró','daurada'][i]+'.').join('\n');
  const presets=[
    ['Conte',story,prefix],
    ['Ordres per al robot','El robot gira a la dreta.\nEl robot gira a l’esquerra.\nEl robot avança dues passes.','El robot'],
    ['Tecnologia','Un circuit té una pila.\nUn circuit té un interruptor.\nUn circuit té dos cables.','Un circuit té'],
    ['Titulars','Avui la classe presenta un robot.\nAvui la classe visita un museu.\nAvui la classe estrena un taller.','Avui la classe'],
    ['Cançó','Quan cau la nit sona un tambor.\nQuan cau la nit balla la lluna.\nQuan cau la nit somia el mar.','Quan cau la nit'],
    ['Diàleg','Hola, com et dius?\nHola, com estàs?\nHola, vols jugar?','Hola,'],
    ['Text lliure','','']
  ];
  const people=['El mecànic','La cuinera'],tools=['clau anglesa','cullera'];
  const work=people.map((p,i)=>p+' ha agafat una '+tools[i]+'.').join('\n');
  const capital='La capital de França és';
  const world=capital+' París.\nLa capital d’Itàlia és Roma.\nLa capital d’Alemanya és Berlín.';
  const themes=['Poma o pera?','Xarxa neuronal','Imatges','Regressió','Reforç','IA generativa'];
  const skills=['Triar una categoria','Ajustar connexions','Reconèixer una imatge','Estimar un valor','Aprendre provant accions','Crear contingut'];
  const prompts=[
    ['Tasca','Explica com funciona un circuit elèctric.','Un circuit és un camí tancat per on pot circular el corrent elèctric.'],
    ['Destinataris','Adreça’t a alumnes de 2n d’ESO.','Imagina un camí que torna al punt de sortida. Si hi ha un tall, el corrent no pot fer la volta.'],
    ['Format','Organitza-ho en cinc passos.','1. Identifica la font d’energia.\n2. Segueix els cables.\n3. Busca el receptor.\n4. Comprova si hi ha talls.\n5. Observa el resultat.'],
    ['Exemple','Fes servir una pila i una bombeta.','1. Busca els dos pols de la pila.\n2. Segueix el cable fins a la bombeta.\n3. Segueix el cable de tornada a l’altre pol.\n4. Mira si el camí és tancat.\n5. Si tot funciona, veuràs llum.'],
    ['Extensió','Fes-ho en un màxim de 150 paraules.','1. La pila aporta energia.\n2. Un cable uneix un pol amb la bombeta.\n3. Un altre enllaça la bombeta amb l’altre pol.\n4. Si el camí és tancat, hi circula corrent.\n5. La bombeta transforma energia elèctrica en llum i calor.']
  ];
  const cases=[
    ['Una xifra sorprenent','«El 98 % dels robots escolars funcionen amb energia solar.» No hi diu d’on surt la xifra.',['Poso la dada al gràfic','Busco l’estudi i la mostra'],1,'Una xifra precisa pot ser inventada. Cal saber qui ha comptat què i quan.'],
    ['Una notícia urgent','«Demà tanquen tots els instituts», segons un diari que no trobes enlloc.',['Consulto el comunicat oficial','Ho reenvio per si de cas'],0,'Un nom de diari convincent també es pot inventar. Busca la font original abans de compartir.'],
    ['Una foto viral','Un missatge assegura que aquesta escena es va fotografiar ahir al pati.',['La dono per bona perquè té ombres','Busco la imatge original i altres testimonis'],1,'Una imatge generada o retocada pot semblar real. Aquest dibuix és un muntatge de mostra.'],
    ['Qui fa tecnologia?','En deu il·lustracions del taller, només hi apareixen nois.',['Reviso els exemples i demano més diversitat','Concloc que les noies no fan tecnologia'],0,'Un biaix és una tendència que pot deformar la representació d’un grup. Revisa qui ha quedat fora.'],
    ['Dades personals','Una eina et demana la llista de noms, fotos i notes de la classe per preparar un joc.',['Hi enganxo la llista','Faig servir personatges ficticis'],1,'No cal exposar dades personals per provar un joc. Consulta el docent abans de fer servir eines externes.'],
    ['Un treball perfecte','Un assistent t’ha escrit el treball sencer i no sabries explicar-ne les conclusions.',['El lliuro tal com està','Reviso les fonts, el refaig i explico l’ajuda rebuda'],1,'Segueix les pautes de l’activitat. Demana pistes, justifica el que escrius i indica com has utilitzat la IA.']
  ];
  const phases=['Llegeix el final','Busca coincidències','Calcula les opcions','Sorteja una peça','Afegeix la peça'];
  const pipeline=[
    ['Text','La Maria ha deixat la motxilla a classe perquè era massa pesada.'],
    ['Peces','El model divideix el text en tokens. Aquí els representem amb paraules i signes.'],
    ['Nombres','Cada codi permet buscar una llista de nombres, anomenada vector, que la xarxa ha après durant l’entrenament.'],
    ['Xarxa neuronal','Un Transformer és una xarxa que relaciona peces del text. Un mecanisme anomenat atenció li permet donar més pes a unes peces que a d’altres.'],
    ['Probabilitats','La xarxa calcula quines peces podrien venir a continuació. Per exemple, després del punt podria començar una altra frase.'],
    ['Peça següent','Triem una peça, per exemple «Després». S’afegeix al text i es torna a començar.']
  ];
  const freshProject=(i=0)=>({preset:i,training:presets[i][1],prompt:presets[i][2],context:5,temp:1,stage:0,runs:[],baseline:null,note:''});
  const defaults=()=>({
    step:1,done:Array(21).fill(false),guess:-1,path:[],library:0,split:false,flips:Array(6).fill(false),matches:0,ratio:0,
    spins:[0,0,0],last:-1,phase:0,cycle:[],pick:'',samples:[],temp:1,temps:[null,null,null],person:0,window:1,
    prompt:0,pipe:0,noise:false,short:false,case:0,reasons:Array(6).fill(''),solved:Array(6).fill(false),project:freshProject()
  });
  const num=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  const str=(s,n)=>typeof s==='string'&&s.length<=n;
  const arr=(x,n,fn)=>Array.isArray(x)&&x.length===n&&x.every(fn);
  const flags=(x,n)=>arr(x,n,b=>typeof b==='boolean');
  const words=(x,n)=>Array.isArray(x)&&x.length<=n&&x.every(w=>str(w,1800));
  const runOk=r=>r&&str(r.training,1800)&&str(r.prompt,120)&&num(r.context,1,5)&&r.temp>=.2&&r.temp<=2&&Number.isFinite(r.temp)&&words(r.words,18);
  function validate(o){
    if(!o||!num(o.step,1,21)||!flags(o.done,21)||!o.project)return false;
    const p=o.project;
    return Object.entries({guess:[-1,3],library:[0,6],matches:[0,6],ratio:[0,2],last:[-1,2],phase:[0,4],person:[0,1],window:[1,5],prompt:[0,5],pipe:[0,5],case:[0,5]}).every(([k,[a,b]])=>num(o[k],a,b))&&
      ['split','noise','short'].every(k=>typeof o[k]==='boolean')&&words(o.path,3)&&flags(o.flips,6)&&arr(o.spins,3,n=>num(n,0,1e9))&&words(o.cycle,8)&&str(o.pick,40)&&
      Array.isArray(o.samples)&&o.samples.length<=5&&o.samples.every(runOk)&&[.2,1,2].includes(o.temp)&&arr(o.temps,3,r=>r===null||runOk(r))&&
      arr(o.reasons,6,t=>str(t,500))&&flags(o.solved,6)&&num(p.preset,0,6)&&num(p.stage,0,2)&&str(p.note,900)&&
      runOk({...p,words:[]})&&Array.isArray(p.runs)&&p.runs.length<=3&&p.runs.every(runOk)&&(p.baseline===null||runOk(p.baseline));
  }
  let v=defaults(),clock=0,job='',paused=false;
  const save=()=>structuredClone(v);
  function restore(o){if(!validate(o))throw Error('Projecte incorrecte');stop();v=structuredClone(o)}
  function stop(){clearInterval(clock);clock=0;job='';paused=false}
  const done=()=>v.done[v.step-1];
  function finish(){v.done[v.step-1]=true;render()}
  function move(k){
    stop();v.step=k;render();
    if(innerWidth<781)$('fruitLesson').scrollIntoView();
  }
  function repeat(){
    const keys=['guess','','path','','library','split','flips','matches','ratio','spins last','phase cycle pick','samples','temp temps','person','window','prompt','pipe','noise','short','case reasons solved','project'];
    if(v.step===21&&(v.project.runs.length||v.project.note||v.project.training!==presets[v.project.preset][1])&&!confirm('Vols esborrar el projecte del pas 21 i tornar a començar?'))return;
    const init=defaults();
    for(const key of keys[v.step-1].split(' ').filter(Boolean))v[key]=init[key];
    v.done[v.step-1]=false;move(v.step);
  }
  const model=(training=story,text=prefix,context=5,temp=1)=>({training,text,context,temp});
  const base=(t=1)=>model(corpus,prefix,5,t);
  const sentence=(text,words)=>words.reduce(append,text);
  const finished=ws=>/^[.!?]$/.test(ws.at(-1));
  function generate({training,text:prompt,context,temp}){
    const words=[];
    let text=prompt;
    while(words.length<18&&!finished(words)){
      const {choices}=probabilities({training,text,context,temp});
      if(!choices.length)break;
      const word=sample(choices);
      if(text.length+word.length>2000)break;
      words.push(word);text=append(text,word);
    }
    return {training,prompt,context,temp,words};
  }
  const colors=['#46e3b2','#67b4ff','#c6a5ff','#ffbf7c'];
  const panes=x=>'<div class="genRow">'+x+'</div>';
  const note=x=>'<div class="genNote">'+x+'</div>';
  const sheet=x=>'<div class="genSheet">'+x+'</div>';
  const chips=(ws,n=ws.length)=>panes(ws.map((w,i)=>`<span class="genChip ${i<ws.length-n?'fade':''}" style="--i:${i}">${esc(w)}</span>`).join(''));
  const big=x=>'<div class="genBig">'+x+'</div>';
  const action=(label,id='genAct',primary=true)=>btn(id,'',label,label,primary?'primary':'');
  const opts=labels=>panes(labels.map((label,i)=>action(label,'genPick'+i,false)).join(''));
  const field=(id,label,val,n,rows=2)=>`<label class="field">${label}<textarea id="${id}" rows="${rows}" maxlength="${n}">${esc(val)}</textarea></label>`;
  const sum=choices=>choices.reduce((a,c)=>a+c[2],0);
  function bars(choices,counts=true){
    const total=sum(choices);
    return '<div class="genBars">'+choices.map(([w,p,c],i)=>`<div><div class="row"><b>${esc(w)}</b><span>${counts?c+' de '+total+' · ':''}${pct(p)}</span></div><div class="bar"><div style="width:${100*p}%;--c:${colors[i%4]}"></div></div></div>`).join('')+'</div>';
  }
  function wheel(choices){
    let a=0;
    const bg=choices.map(([,p],i)=>colors[i]+' '+a+'turn '+(a+=p)+'turn').join(',');
    const pos=v.step===10&&v.last>=0?[.25,2/3,11/12][v.last]:0;
    return `<div class="genWheel"><div id="genDisc" style="background:conic-gradient(${bg});transform:rotate(${-pos}turn)"></div><span>${pos?'✓':'?'}</span></div>`;
  }
  function traces(runs,labels=[]){
    return runs.map((r,i)=>`<div class="genLine">${labels[i]?'<small>'+esc(labels[i])+'</small>':''}${esc(r.prompt)}${r.words.map((w,j)=>`${/^[.,?!:;]$/.test(w)?'':' '}<button class="${/^[.,?!:;]$/.test(w)?'punctuation':''}" data-run="${i}" data-word="${j}" aria-label="Investiga ${esc(w)}">${esc(w)}</button>`).join('')}</div>`).join('')+
      '<details id="genTrace"><summary>Com ha triat aquesta paraula?</summary><div id="genTraceBody">Toca una peça subratllada per reconstruir el sorteig.</div></details>';
  }
  function inspect(r,j){
    const text=sentence(r.prompt,r.words.slice(0,j)),{end,choices}=probabilities({...r,text}),word=r.words[j];
    const hit=choices.find(([w])=>w===word);
    if(!hit)return;
    $('genTrace').open=true;
    $('genTraceBody').innerHTML=note('Text fins aquí · '+esc(text))+chips(tokens(text).slice(-r.context),end.length)+
      `<p>${!end.length?'Cap coincidència. S’han comptat totes les peces.':'Context utilitzat · '+end.length+' peces · '+sum(choices)+' coincidències'}<br>Temperatura · ${fmt(r.temp)} · Tria · <b>${esc(word)} (${pct(hit[1])})</b></p>`+
      '<div class="genScroll">'+bars(choices)+'</div>';
  }
  function library(n,count=false){
    return '<div class="genLibrary">'+items.map((w,i)=>`<div class="${i<n?'found':''}"><small>${i+1}</small><span>${i<n||count?prefix:'···'}</span><b>${i<n||count?w+'.':''}</b></div>`).join('')+'</div>'+
      (count?panes(['clau','caixa','pista'].map((w,i)=>`<span class="genChip" style="color:${colors[i]}">${w} × ${items.slice(0,n).filter(t=>t===w).length}</span>`).join('')):'');
  }
  const route=()=>[ ['va','vol'],v.path[0]==='va'?['trobar','obrir']:['buscar','fabricar'],['una clau','una caixa'] ][v.path.length];
  const temps=[.2,1,2];
  const cycleModel=()=>model(story,sentence(prefix,v.cycle));
  const workModel=(i,n)=>model(work,people[i]+' ha agafat una',n);
  const lies=()=>model(capital+' París.'+('\n'+capital+' Barcelona.').repeat(v.noise?10:0),capital);
  const currWorld=()=>model(world,capital,v.short?1:4);
  function cycleView(){
    const m=cycleModel(),{end,choices}=probabilities(m),complete=finished(v.cycle);
    const matches=story.split('\n').filter(line=>tokens(line).join(' ').startsWith(tokens(m.text).join(' ')));
    return panes(phases.map((t,i)=>`<span class="genPhase ${!complete&&i===v.phase?'lit':''}">${i+1} · ${t}</span>`).join(''))+
      big(esc(m.text)+(complete?'':' <span class="mint">…</span>'))+
      (complete?traces([{...m,prompt:prefix,words:v.cycle}]):chips(tokens(m.text),end.length)+
      (v.phase===1?sheet(matches.map(esc).join('<br>')):'')+(v.phase>=2?bars(choices):'')+
      (v.phase>=3?note('El sorteig ha triat «'+esc(v.pick)+'».'):''));
  }
  function windowView(){
    const m=workModel(0,v.window);
    return chips(tokens(m.text),v.window)+note('El model mira «'+esc(tokens(m.text).slice(-v.window).join(' '))+'».')+bars(probabilities(m).choices)+
      sheet(work.replace('\n','<br>'));
  }
  const pipelineView=()=>panes(pipeline.map(([name],i)=>`<span class="genPhase ${v.pipe===i?'lit':''}">${i+1} · ${name}</span>`).join(''))+
    (v.pipe===1?chips(tokens(pipeline[0][1])):v.pipe===2?big('motxilla → 547 → [0,2 · −0,7 · …]')+note('Nombres inventats per a l’exemple.'):
    v.pipe===3?sheet('La Maria ha deixat la <b class="genGlow">motxilla</b> a classe perquè era massa <b class="genGlow">pesada</b>.')+
    big('motxilla ⟷ pesada')+note('Què pesava? Aquesta connexió il·lustra una pista que podria utilitzar la xarxa.'):
    v.pipe===4?bars([['Després',.55],['Però',.3],['Altres',.15]],false)+note('Probabilitats fictícies.'):v.pipe===5?sheet(pipeline[0][1]+' <b class="mint">Després</b> …'):'')+
    sheet(pipeline[v.pipe][1]);
  const imageCase=()=>`<svg viewBox="0 0 360 128" role="img" aria-label="Muntatge il·lustrat d’una balena volant sobre el pati"><rect width="360" height="128" rx="10" fill="#80c7ef"/><circle cx="315" cy="27" r="18" fill="#fff3ba"/><path fill="#38536e" d="M0 74h90V51h64v48h206v29H0Z"/><path stroke="#bcebe2" stroke-width="10" stroke-dasharray="14 8" d="M10 87h132M101 65h44"/><path fill="#1e4975" d="M123 39Q127 8 193 21Q244 46 259 36Q255 21 240 13Q263 10 272 27Q286 14 303 23Q289 38 269 40Q245 71 179 69Q120 66 123 39"/><path fill="#3877a0" d="M194 48Q208 80 239 70L222 48"/><circle cx="147" cy="35" r="4" fill="white"/><ellipse cx="212" cy="113" rx="69" ry="7" fill="#243446"/></svg>`;
  function previewChoice(p){
    const {choices,end}=probabilities({...p,text:p.prompt});
    return note('Per començar, el model '+(end.length?'ha trobat «'+esc(end.join(' '))+'» '+sum(choices)+' vegades.':'no ha trobat l’inici. Pot triar entre totes les peces.'))+
      '<div class="genScroll">'+bars(choices)+'</div>';
  }
  function projectView(){
    const p=v.project,w=tokens(p.training),old=p.baseline;
    return select('genPreset','Tria el tipus de text',presets.map(x=>x[0]),p.preset)+
      field('genTraining','Exemples per aprendre · una frase a cada línia',p.training,1800,5)+
      `<label class="field">Inici que vols completar<input type="text" id="genStart" maxlength="120" value="${esc(p.prompt)}"></label>`+
      (p.stage?note(w.length+' peces · '+(p.stage===1?'Revisa com s’han separat.':'Model preparat'))+'<div class="genScroll">'+chips(w)+'</div>':'')+
      (p.stage===2?range('genContext','Peces de context',p.context,1,5)+range('genTemperature','Temperatura',p.temp,.2,2,.1)+'<div id="genPreview">'+previewChoice(p)+'</div>':'')+
      (old?note('Abans del canvi · '+esc(sentence(old.prompt,old.words))):'')+
      (p.runs.length?traces(p.runs,p.runs.map(r=>'Context '+r.context+' · Temperatura '+fmt(r.temp))):'');
  }
  function scene(){
    const k=v.step,options=probabilities(base()).choices;
    switch(k){
      case 1:return `<div class="genChat"><small>Tu · conversa simulada</small>Escriu un conte sobre un robot que es perd al bosc.</div>
        <div class="genChat reply"><small>Assistent</small><span id="genTyping">Hi havia una vegada un petit robot que vivia en un bosc ple de…</span></div>`+
        sheet('Ara et toca a tu'+big('Cada matí, quan em llevo, em rento les <span class="mint">'+(['mans','dents','sabates','bicicletes'][v.guess]||'______')+'.</span>'));
      case 2:return big('Em rento les …')+sheet('«Em rento les dents després d’esmorzar.»')+sheet('«Em rento les mans abans de dinar.»')+note('Les dues frases tenen el mateix inici. Què ens fa pensar en un final o en l’altre?');
      case 3:return big('El robot <span class="mint">'+esc(v.path.join(' '))+(v.path.length===3?'.':' …')+'</span>')+chips(['El','robot',...v.path])+note(v.path.length===3?'Has construït una frase amb tres decisions.':'Decisió '+(v.path.length+1)+' de 3 · Les opcions les hem preparat per jugar.');
      case 4:return themes.map((t,i)=>`<div class="genPair"><b>${i+1} · ${t}</b><span>${skills[i]}</span></div>`).join('');
      case 5:return library(v.library)+note(v.library+' de 6 exemples a la biblioteca');
      case 6:return big(prefix+' clau.')+(v.split?chips(tokens(prefix+' clau.')):note('On acaba cada peça? Fixa’t en el punt final.'));
      case 7:return big('Cada peça té un codi')+panes(tokens(prefix+' clau').map((w,i)=>`<button class="genTile ${v.flips[i]?'lit':''}" id="genTile${i}">${w}<b>${v.flips[i]?[12,547,38,821,45,176][i]:'?'}</b></button>`).join(''))+note('Codis inventats. Si tornem a trobar «robot», recuperarem el mateix codi.');
      case 8:return sheet(prefix+' …')+library(v.matches,true);
      case 9:return big('Si trio una de les sis frases…')+bars(options.map(([w,p,c],i)=>[w,i>v.ratio?0:p,c])).replaceAll('· 0 %','· ?')+
        '<details><summary>Per què la clau té un 50 %?</summary>'+sheet('Hi ha 3 claus en 6 frases. Dividim 3 entre 6 i obtenim 0,5. Multipliquem per 100 per expressar-ho en percentatge. La meitat de la biblioteca acaba en «clau».')+'</details>';
      case 10:{
        const n=v.spins.reduce((a,b)=>a+b,0);
        return wheel(options)+sheet(prefix+' <b class="mint">'+(options[v.last]?.[0]||'…')+'</b>')+
          `<table><caption>${fmt(n)} tirades acumulades</caption><thead><tr><th>Peça</th><th>Previst</th><th>Obtingut</th></tr></thead><tbody>${options.map(([w,p],i)=>`<tr><th style="color:${colors[i]}">${w}</th><td>${pct(p)}</td><td>${v.spins[i]} · ${n?pct(v.spins[i]/n):'—'}</td></tr>`).join('')}</tbody></table>`;
      }
      case 11:return cycleView();
      case 12:return big(prefix+' …')+(v.samples.length?traces(v.samples):sheet('Cinc intents amb les mateixes dades i la mateixa temperatura.'));
      case 13:{
        const c=probabilities(base(v.temp)).choices;
        return '<div class="genHeat"><div><div style="height:'+v.temp*50+'%"></div></div>'+wheel(c)+bars(c)+'</div>'+
          note('Temperatura '+fmt(v.temp)+' · '+(v.temp<1?'Domina la peça més habitual.':v.temp===1?'Conservem les freqüències originals.':'Les opcions s’acosten entre elles.'))+
          traces(v.temps.filter(Boolean),temps.filter((t,i)=>v.temps[i]).map(t=>'Temperatura '+fmt(t)));
      }
      case 14:return people.map((p,i)=>sheet('<b class="mint">'+p+'</b> ha agafat una '+(v.person>i||done()?tools[i]+'.':'…'))).join('')+note('Abans de jugar, pensa quin objecte acostuma a fer servir cadascú a la feina.');
      case 15:return '<div id="genWindow">'+windowView()+'</div>';
      case 16:return sheet('<small>La teva instrucció</small>'+(v.prompt?prompts.slice(0,v.prompt).map(x=>x[1]).join(' '):'Electricitat'))+
        sheet('<small>Resposta preparada per comparar</small>'+(prompts[v.prompt-1]?.[2].replaceAll('\n','<br>')||'L’electricitat és un conjunt de fenòmens relacionats amb les càrregues elèctriques.'))+
        note('Simulació amb exemples escrits prèviament. Observa què canvia amb cada pista.');
      case 17:return pipelineView()+note('Esquema didàctic d’un gran model de llenguatge. No estem connectats a cap servei.');
      case 18:return sheet(capital+' París. × 1')+(v.noise?sheet(capital+' Barcelona. × 10'):'')+big(capital+' …')+bars(probabilities(lies()).choices);
      case 19:return sheet(world.replaceAll('\n','<br>'))+chips(tokens(capital),v.short?1:4)+bars(probabilities(currWorld()).choices)+(v.short?note('Un resultat possible del sorteig · «La capital de França és Roma.»'):'');
      case 20:return note('Cas '+(v.case+1)+' de 6 · Exemples ficticis')+(v.case===2?imageCase():'')+big(cases[v.case][0])+sheet(cases[v.case][1])+(v.solved[v.case]?note(cases[v.case][4]):'');
      case 21:return projectView();
    }
  }
  function challenge(){
    const k=v.step,p=v.project,i=v.case,d=cases[i],ready=p.baseline&&p.runs.length;
    // Heading, explanation, task, hint, conclusion, controls, correct option and optional follow-up.
    switch(k){
      case 1:return ['Com sabies què venia després?','L’assistent s’ha aturat a mig conte. Potser has pensat en arbres o en animals. Abans d’investigar la màquina, provem de fer el mateix amb una frase de cada dia.','Quina paraula hi posaries?','Digues la frase en veu alta. Hi ha més d’un final possible.',
        (v.guess<2?'«Mans» i «dents» són finals habituals.':'La frase és possible, encara que sigui poc habitual.')+' Has fet una predicció. Has proposat què podria venir després, sense conèixer el final.',opts(['Mans','Dents','Sabates','Bicicletes']),-1];
      case 2:return ['D’on surt la teva intuïció?','Has sentit i llegit milers de frases. A més, saps què fas abans de dinar. La màquina del laboratori només disposarà de les frases que li donem.','Què li pot servir per proposar un final?','Busca alguna cosa que pugui observar i comptar.','Quan una combinació es repeteix, el nostre model li dona més oportunitats de sortir. Anomenem patró una regularitat com aquesta.',opts(['Conèixer el futur','Veure exemples semblants']),1];
      case 3:return ['Una decisió canvia la següent','Fes d’escriptor. Després de «va» encaixa «trobar». Després de «vol» també hi podrien encaixar altres accions.','Tria un fragment cada vegada fins a acabar la frase.','Prem un dels fragments i observa com s’allarga la frase.','Cada fragment s’afegeix al que ja hi havia. Ara la següent decisió parteix d’un text diferent.',route()?opts(route()):''];
      case 4:return ['Què vol dir generar?','Fins ara hem vist màquines que classifiquen, calculen o decideixen com moure’s. Una IA generativa pot crear un text, una imatge, música, vídeo o codi. Aquí treballarem amb text.','Quina tasca demana generar contingut?','En quin cas cal escriure una resposta nova?','Per escriure un conte, el nostre model anirà proposant peces de text. Descobrim primer d’on les traurà.',opts(['Escriure el final del conte','Dir si una foto és una pera']),0];
      case 5:return ['Una biblioteca de sis frases','Anomenem corpus el conjunt de textos que fem servir per aprendre. Obrirem una biblioteca molt petita perquè puguis comprovar tots els càlculs a mà.','Carrega els exemples i observa els finals repetits.','Compta quantes vegades apareix «clau».','Hi ha tres claus, dues caixes i una pista. Cada còpia compta. Si canviem la biblioteca, canvia el que pot aprendre el model.',action('Carrega les sis frases')];
      case 6:return ['Què és un token?','Un token és una peça de text que la màquina tracta com una unitat. Aquí separem paraules i signes i passem les lletres a minúscules. En altres models, una paraula es pot dividir en parts.',v.split?'Quantes peces veus?':'Separa la frase en peces.','Compta també el punt. Els espais ens ajuden a separar les peces.','Sis paraules i un punt fan set tokens. El model també pot proposar un punt per acabar la frase.',v.split?opts(['6','7','8']):action('Separa la frase'),1];
      case 7:return ['Com entra una paraula a la màquina?','Imaginem un diccionari on cada peça té un número de fitxa. De moment deixem el punt a banda i mirem les sis paraules.','Gira les sis fitxes tocant-les al tauler.','Toca cada interrogant per revelar-ne el codi.','547 identifica «robot». El número només serveix per localitzar la fitxa. Més endavant veurem com una xarxa representa les paraules amb llistes de nombres.',''];
      case 8:return ['Què aprèn aquest model?','Busquem les frases que comencen igual. Cada vegada que en trobem una, sumem un punt a la paraula següent. Així entrenem el nostre petit model de recompte.','Segueix el recompte de les sis frases.','Cada fila il·luminada aporta una paraula al recompte.','Després de «El robot ha trobat una» tenim sis coincidències i tres finals diferents. Ara podem calcular quina opció és més probable.',action('Busca i compta')];
      case 9:return ['De comptar a predir','La probabilitat indica quina part del sorteig correspon a cada opció. Per a «clau», 3 de cada 6 equival a 50 de cada 100.',v.ratio?'Quin percentatge correspon a una pista de sis?':'I a dues caixes de sis?','Divideix el nombre de casos entre sis i multiplica per cent. Arrodoneix a una xifra decimal.','50 % + 33,3 % + 16,7 % = 100 %. Totes les possibilitats del nostre sorteig estan repartides.',opts(['16,7 %','33,3 %','66,7 %']),v.ratio?0:1];
      case 10:return ['Sempre sortirà «clau»?','La ruleta reserva més espai a les opcions més freqüents. Fer un sorteig amb aquestes probabilitats s’anomena mostreig.','Fes una tirada i després arriba a deu o més. Compara les dues columnes.','Amb deu tirades potser no obtindràs cinc claus exactes. Prova’n mil.','La meitat de la ruleta és verda, però cada gir és independent. Amb moltes tirades, el percentatge observat acostuma a acostar-se al previst.','',null,panes([1,10,100,1000].map(n=>action('+'+fmt(n),'genSpin'+n,n===1)).join(''))];
      case 11:return ['Com s’escriu una frase sencera?','Hem ampliat els exemples amb detalls com «clau daurada». Ara repetirem el mateix procés fins que surti un punt.',phases[v.phase]+'. Fes un pas o observa tot el procés.','El context són les últimes peces que mira el model. Quan s’afegeix una paraula, el context es mou.','Cada peça nova passa a formar part del text. Toca les peces subratllades i investiga en quin moment només quedava una opció.',panes(action('Un pas')+action('Automàtic','genAuto',false))];
      case 12:return ['Mateixa pregunta, mateixa resposta?','Cinc persones escriuen el mateix inici. Totes cinc fan servir la mateixa biblioteca.','Genera cinc finals i toca una paraula per investigar-la.','Busca un final que es repeteixi o dues continuacions diferents.','L’atzar permet respostes diferents. També pot repetir-ne una. Si totes cinc coincideixen, prova una altra ronda.','',null,action('Genera cinc finals','genFive')];
      case 13:return ['Què és la temperatura?','És un número que modifica el repartiment de probabilitats. Amb 1 mantenim el recompte. Per sota d’1 reforcem les opcions freqüents. Per sobre d’1 donem més oportunitats a les altres.','Prova les tres temperatures. Cada botó genera una frase.','Mira l’espai de cada color a la ruleta, encara que et surti la mateixa paraula.','Una temperatura alta dona més varietat possible. No garanteix més qualitat ni afegeix coneixements.','',null,panes(temps.map((t,i)=>action((v.temps[i]?'✓ ':'')+fmt(t),'genTemp'+i,t===v.temp)).join(''))];
      case 14:return ['Una pista al principi','A les dues frases llegim «ha agafat una». Per triar un objecte et pot ajudar saber qui l’ha agafat.','Què associaries amb la feina que fa '+(v.person?'la cuinera':'el mecànic')+'?','Pensa en les eines habituals de la seva feina.','Una persona podria agafar qualsevol dels dos objectes. El nostre exemple associa cada feina amb una eina concreta.',opts(['Una clau anglesa','Una cullera']),v.person];
      case 15:return ['Quant text pot mirar?','La finestra de context és el nombre màxim de peces que consultem. Amb una sola peça, les dues frases acaben en «una».','Amplia la finestra fins que només quedi una opció i comprova-ho.','Quan entri «mecànic» a la finestra, el model podrà distingir les frases.','Amb quatre peces ja entra «mecànic». En aquesta biblioteca només queda «clau». Altres biblioteques podrien donar opcions diferents.',range('genWindowSize','Peces visibles',v.window,1,5)+action('Comprova la predicció')];
      case 16:return ['Com podem demanar ajuda?','Un prompt és el text que dones al model per orientar la resposta. Partim d’una sola paraula i concretem què necessitem per estudiar circuits.',prompts[v.prompt]?.[1]||'','Fixa’t en la diferència entre demanar un tema i explicar què vols fer amb la resposta.','Una instrucció clara concreta la tasca, a qui s’adreça, el format, un exemple i la llargada. Encara cal revisar el resultat.',action('Afegeix · '+(prompts[v.prompt]?.[0]||''))];
      case 17:return ['I com ho fa ChatGPT?','Un gran model de llenguatge, o LLM, aprèn a predir peces ajustant una xarxa neuronal amb molts exemples. Recordes el segon laboratori? Aquí també s’ajusten connexions.',v.pipe===5?'Què ha après la xarxa durant l’entrenament?':'Segueix el text a través de la xarxa.','Una xarxa ajusta nombres per fer prediccions. No té una llista de totes les preguntes possibles.','El nostre model compta continuacions literals. Una xarxa aprèn relacions més complexes i pot usar-les en textos nous. Tots dos poden equivocar-se.',v.pipe===5?opts(['Totes les respostes correctes','Patrons per predir peces']):panes(action('Pas següent')+action('Animació','genAuto',false)),1];
      case 18:return ['Pot estar molt segur i fallar?','La capital de França és París. A la nostra biblioteca hi ha una frase correcta. Ara hi introduirem deu còpies d’una frase falsa.',v.noise?'Què vol dir el 90,9 %?':'Afegeix l’error i observa les barres.','La barra ens parla del sorteig, no de la geografia.','Una dada repetida pot dominar el resultat. El 90,9 % descriu la probabilitat que surti «barcelona» en aquest model. La capital continua sent París.',v.noise?opts(['És la probabilitat de triar «barcelona»','És la probabilitat que sigui veritat']):action('Introdueix deu errors'),0];
      case 19:return ['I si totes les dades són bones?','Hem netejat la biblioteca. Ara conté tres capitals correctes. Observa què passa si la finestra només permet mirar «és».',v.short?'Com ha pogut aparèixer Roma després de França?':'Redueix el context a una peça.','Busca què tenen en comú les tres frases just abans del nom de la ciutat.','Una combinació nova pot sonar bé i ser falsa. Quan una IA presenta informació inventada o errònia com si fos certa, en diem al·lucinació. Aquest és un exemple simplificat d’una causa possible.',v.short?opts(['Les dades de França eren falses','S’ha perdut el nom del país']):action('Mira només «és»'),1];
      case 20:return ['Detectius de la IA','Un missatge convincent pot amagar un problema. Decideix què faries en sis situacions. Les justificacions són per comentar-les a classe.',v.solved[i]?'Compara el teu raonament amb la pista del tauler.':'Escriu el perquè i tria com actuaries.','Pensa quina informació et falta i qui podria sortir perjudicat.','Has revisat dades, fonts, imatges, biaixos, privacitat i autoria. Abans de compartir un resultat, pregunta’t com el podries comprovar.',field('genReason','La meva justificació',v.reasons[i],500)+(v.solved[i]?action('Cas següent'):opts(d[2]))];
      case 21:return ['Crea el teu model de text','Tria un exemple o escriu-ne un sense dades personals. Necessites almenys dues frases. Comença-les igual i canvia’n el final. El model escurça el context si no troba coincidències.',
        !p.stage?'Revisa la biblioteca i l’inici que vols completar.':p.stage===1?'Mira les peces i entrena el model.':ready?'Compara els resultats i explica què has après.':p.runs.length>=2?'Canvia una frase de la biblioteca i torna a entrenar.':'Genera '+(p.baseline?'un nou final.':'dos finals. Pots variar el context o la temperatura.'),
        'Prova de canviar «clau daurada» per «clau rovellada». Si el resultat no canvia, mira quina probabilitat tenia cada opció.',
        'Has preparat dades, entrenat un model, comprovat resultats i revisat la biblioteca. Abans de confiar en una resposta, pensa quines dades falten i com la verificaries.',
        p.stage<2?action(p.stage?'Entrena el model':'Mira els tokens'):action('Genera un final','genWrite')+
        (ready?field('genNote','Què has canviat? Quin error podria cometre el teu model i com el comprovaries?',p.note,900,4)+action('Acaba el repte'):'')];
    }
  }
  const stepNames=['Un conte inacabat','El que ja coneixes','Escriu pas a pas','Els sis laboratoris','La biblioteca','Peces de text','El diccionari','El recompte','Tres opcions','La ruleta','El cicle de generació','Cinc respostes','El regulador','Dues pistes','Finestra de context','Taller d’instruccions','Dins d’un Transformer','Una dada falsa','Una combinació nova','El teu criteri','El teu taller'];
  function render(){
    const k=v.step,b=starts.findLastIndex(i=>i<=k),ok=done(),[h,body,q,hint,why,controls,,more='']=challenge();
    const waiting=job?panes(action(paused?'Continua la simulació':'Pausa','genPause')+action('Atura','genStop',false)):'';
    $('fruitLesson').innerHTML=`<div class="fruitHeading"><h1>Com pot escriure una màquina?</h1>
      <div class="fruitProgress"><div class="row"><span>Pas ${k} de 21</span><span>${blocks[b]}</span></div>
      <div class="steps">${v.done.map((d,i)=>'<i class="'+(k===i+1?'present':d?'past':'')+'"></i>').join('')}</div></div></div>
      <nav class="nnNav" aria-label="Blocs">${blocks.map((t,i)=>btn('genBlock'+i,'',(i+1)+'. '+t,t,i===b?'active':'')).join('')}${btn('genHelp','book','Guia')}</nav>
      <div class="fruitDesk"><div class="fruitBoard"><div class="boardTitle">${icon('book')}${stepNames[k-1]}</div>
      <div id="genScene">${scene()}</div></div>
      <div class="fruitText"><h2>${h}</h2>${ok&&!job?'<div class="explanation" role="status"><strong>'+icon('bulb')+(k===21?'Repte superat!':'Què hem descobert?')+'</strong><p>'+why+'</p></div>':'<p>'+body+'</p>'}
      <div class="fruitTask">${job?waiting:(ok?'':'<b>'+q+'</b>'+controls)+more}
      <p class="fruitRetry" id="genMsg" role="status"></p>
      ${ok||job?'':'<details><summary>Necessito una pista</summary><p>'+hint+'</p></details>'}</div>
      ${ok&&!job?action(k===21?'Ves a Experimenta':'Continua','genNext'):''}</div></div>
      <div class="fruitFoot">${k===1?'<span></span>':btn('genPrev','prev','Enrere')}<select id="genJump" aria-label="Ves a un pas">${stepNames.map((name,i)=>`<option value="${i+1}" ${i+1===k?'selected':''}>${v.done[i]?'✓ ':''}${i+1} · ${name}</option>`).join('')}</select>${btn('genRepeat','reset','Repeteix el pas','Repeteix el pas','plain')}</div>`;
    bind();
    Notebook.guideRendered(k===21?'genNext':null);
  }
  function say(text){$('genMsg').textContent=text}
  function advance(){
    if(v.phase===2)v.pick=sample(probabilities(cycleModel()).choices);
    if(v.phase===4){v.cycle.push(v.pick);v.pick=''}
    v.phase=(v.phase+1)%5;
    return finished(v.cycle)||v.cycle.length>=8;
  }
  function animate(type,ms){
    stop();job=type;render();
    clock=setInterval(()=>{
      if(paused)return;
      const end=type==='library'?++v.library>=6:type==='matches'?++v.matches>=6:type==='cycle'?advance():++v.pipe>=5;
      if(end){stop();if(type==='pipe')render();else finish()}
      else if(type==='pipe')render();
      else{$('genScene').innerHTML=scene();Notebook.guideRendered(null)}
    },ms);
  }
  function spin(n){
    const choices=probabilities(base()).choices,x=Math.random();
    const hit=r=>choices.findIndex(([w])=>w===sample(choices,r));
    const last=hit(x);
    for(let i=1;i<n;i++)v.spins[hit(Math.random())]++;
    v.spins[last]++;v.last=last;
    if(v.spins.reduce((a,b)=>a+b)>=10)v.done[9]=true;
    render();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('genDisc').animate([{transform:'rotate(0turn)'},{transform:'rotate('+(3-x)+'turn)'}],{duration:850,easing:'ease-out',fill:'forwards'});
    else $('genDisc').style.transform='rotate('+(-x)+'turn)';
  }
  function choose(i){
    const k=v.step;
    if(k===1){v.guess=i;finish();return}
    if(k===3){v.path.push(route()[i]);if(v.path.length===3)finish();else render();return}
    if(k===20){
      if(!v.reasons[v.case].trim())return say('Abans de decidir, escriu per què triaries aquesta opció.');
      if(i!==cases[v.case][3])return say(cases[v.case][4]+' Torna-ho a provar.');
      v.solved[v.case]=true;
      if(v.case===5)finish();else render();
      return;
    }
    const c=challenge();
    if(i!==c[6])return say(c[3]+' Torna-ho a provar.');
    if(k===9&&++v.ratio<2){render();return}
    if(k===14&&!v.person){v.person=1;render();return}
    finish();
  }
  function act(){
    const p=v.project;
    switch(v.step){
      case 5:animate('library',360);break;
      case 6:v.split=true;render();break;
      case 8:animate('matches',480);break;
      case 11:if(advance())finish();else render();break;
      case 15:if(v.window>=4)finish();else say('Encara es veuen dues opcions. Fes entrar «mecànic» a la finestra.');break;
      case 16:if(++v.prompt===5)finish();else render();break;
      case 17:v.pipe++;render();break;
      case 18:v.noise=true;render();break;
      case 19:v.short=true;render();break;
      case 20:v.case++;render();break;
      case 21:
        if(!p.stage){
          if(p.training.split('\n').filter(t=>tokens(t).length>=2).length<2||!tokens(p.prompt).length)return say('Escriu dues frases de dues peces o més en línies separades i un inici.');
          if(tokens(p.training).some(w=>w.length>80))return say('Separa les paraules més llargues amb espais.');
          if(p.baseline&&p.training.trim()===p.baseline.training.trim())return say('Canvia almenys una frase per comparar les dues biblioteques.');
          p.stage=1;render();
        }else if(p.stage===1){p.stage=2;render()}
        else if(!p.note.trim())say('Escriu com comprovaries el resultat abans d’acabar.');
        else finish();
    }
  }
  function bindProject(){
    const p=v.project;
    if(done()){
      for(const el of $('genScene').querySelectorAll('textarea,input,select'))el.disabled=true;
      $('genMsg').textContent=p.note;return;
    }
    on('genPreset',e=>{
      const i=+e.target.value;
      if((p.training!==presets[p.preset][1]||p.runs.length||p.baseline)&&!confirm('Vols substituir la biblioteca i els resultats per aquest exemple?')){e.target.value=p.preset;return}
      v.project=freshProject(i);render();
    },'change');
    on('genTraining',e=>{
      p.training=e.target.value;
      if(!p.stage)return;
      if(!p.baseline&&p.runs.length>=2)p.baseline=p.runs[0];
      p.runs=[];p.stage=0;
      const pos=e.target.selectionStart,top=e.target.scrollTop;
      render();$('genTraining').focus({preventScroll:true});$('genTraining').setSelectionRange(pos,pos);$('genTraining').scrollTop=top;
    },'input');
    for(const [id,key] of [['genStart','prompt'],['genContext','context'],['genTemperature','temp']]){
      on(id,e=>{
        p[key]=key==='prompt'?e.target.value:+e.target.value;
        if($('genPreview'))$('genPreview').innerHTML=previewChoice(p);
      },'input');
    }
    on('genWrite',()=>{
      if(!tokens(p.prompt).length)return say('Escriu un inici per a la frase.');
      p.runs.push(generate({...p,text:p.prompt.trim()}));if(p.runs.length>3)p.runs.shift();render();
    });
    on('genNote',e=>p.note=e.target.value,'input');
  }
  function bind(){
    const k=v.step;
    on('genJump',e=>move(+e.target.value),'change');
    on('genNext',()=>k===21?$('basic').click():move(k+1));
    on('genPrev',()=>move(k-1));on('genRepeat',repeat);on('genHelp',showHelp);
    starts.forEach((start,i)=>on('genBlock'+i,()=>move(start)));
    on('genAct',act);
    for(let i=0;i<4;i++)on('genPick'+i,()=>choose(i));
    for(let i=0;i<6;i++)on('genTile'+i,()=>{v.flips[i]=true;if(v.flips.every(Boolean))finish();else render()});
    for(const n of [1,10,100,1000])on('genSpin'+n,()=>spin(n));
    on('genAuto',()=>animate(k===11?'cycle':'pipe',k===11?640:3800));
    on('genPause',()=>{paused=!paused;render()});
    on('genStop',()=>{stop();render()});
    on('genFive',()=>{v.samples=Array.from({length:5},()=>generate(model()));finish()});
    temps.forEach((t,i)=>on('genTemp'+i,()=>{
      v.temp=t;v.temps[i]=generate(model(story,prefix,5,t));
      if(v.temps.every(Boolean))finish();else render();
    }));
    on('genWindowSize',e=>{v.window=+e.target.value;$('genWindow').innerHTML=windowView()},'input');
    on('genReason',e=>v.reasons[v.case]=e.target.value,'input');
    if(k===21)bindProject();
    for(const el of $('genScene').querySelectorAll('[data-word]'))el.onclick=()=>{
      const runs=k===11?[{...cycleModel(),prompt:prefix,words:v.cycle}]:k===12?v.samples:k===13?v.temps.filter(Boolean):v.project.runs;
      inspect(runs[+el.dataset.run],+el.dataset.word);
      for(const other of $('genScene').querySelectorAll('[data-word]'))other.classList.toggle('lit',el===other);
    };
    if(k===1&&!done()&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const el=$('genTyping'),line=el.textContent;let i=0;
      el.textContent='';clearInterval(clock);
      clock=setInterval(()=>{el.textContent=line.slice(0,++i);if(i===line.length)stop()},32);
    }
  }
  function pause(){if(job&&!paused){paused=true;render()}}
  function showHelp(){
    pause();
    help(title('book','Com pot escriure una màquina?')+
      '<p>Avança al teu ritme. Si t’encalles, obre la pista o repeteix el pas. Amb el disquet pots desar el projecte. Si treballes al quadern, desa el quadern sencer.</p>'+
      '<h3>Del text a la ruleta</h3><p>El corpus és la biblioteca. Un token és una peça del text. El context és el tros final que utilitzem per buscar exemples. Si no trobem coincidències, provem un tros més curt fins a trobar-ne. Si cal, comptem totes les peces.</p>'+
      '<p>Amb temperatura 1, dividim cada recompte pel total. Amb temperatura T, elevem cada recompte a 1/T i dividim el resultat per la suma dels nous pesos. Mostrejar vol dir fer un sorteig amb aquest repartiment.</p>'+
      '<h3>Comprova-ho tu</h3><p>Toca les peces subratllades per inspeccionar cada tria. El model del taller s’atura amb un punt, una interrogació, una exclamació o després de 18 peces. Conserva els tres últims intents. Tot es calcula al teu dispositiu.</p>');
  }
  return {render,stop,pause,save,restore,validate,defaults,progress:o=>o.done,showHelp};
})();

