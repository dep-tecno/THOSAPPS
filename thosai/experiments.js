'use strict';
const Experiments=(()=>{
  const lessons=[
    [
      ['Què veu la màquina en una imatge?', 'Comença amb les figures de mostra. Prem «Entrena». La màquina divideix cada imatge en quadrats i aprèn quin color sol tenir cada zona.'],
      ['Ha après la forma o el color?', 'Prova el cercle taronja. Té la forma dels cercles blaus i el color dels quadrats. Quina pista pesa més? Compara les dues barres.'],
      ['Com podem millorar els exemples?', 'Afegeix el cercle taronja a «Cercles» i torna a entrenar. Prova’l de nou. Després prova altres dibuixos. Encertar una imatge coneguda no demostra que sàpiga generalitzar.'],
      ['I si canviem el fons?', 'Fes servir objectes de classe sobre fons diferents. Recull exemples variats de cada tipus i reserva imatges noves per a la prova. Evita fotografiar persones.']
    ],
    [
      ['Quanta energia gastarem a 12 °C?', 'Quan fa més fred, la calefacció sol gastar més. Mira les dades de la taula. Fes una estimació entre els valors de 10 i 15 °C. Després prem «Entrena».'],
      ['Com calcula un valor nou?', 'La línia intenta passar tan a prop dels punts com pot. Mou la temperatura a 12 °C. Llegir entre exemples coneguts es diu interpolar.'],
      ['Ens podem fiar d’una predicció llunyana?', 'Prova 35 °C. Ara has sortit de l’interval que coneix el model. Això és extrapolar. Té sentit el consum que proposa?'],
      ['Què passa si una mesura és errònia?', 'Canvia el consum dels 10 °C a 60 kWh i torna a entrenar. Com ha canviat la predicció per a 12 °C? Compara la recta amb la corba.']
    ],
    [
      ['Com aprèn un robot sense mapa?', 'Vol arribar a la bandera. Prem «Pas a pas» unes quantes vegades. Al principi prova camins a l’atzar. Cada moviment li dona o li treu punts.'],
      ['Com recorda els bons camins?', 'Prem «Entrena». El robot repeteix el recorregut. Les fletxes indiquen quina direcció li ha donat millors resultats a cada casella.'],
      ['Ha après a arribar a la meta?', 'Prem «Prova el camí». El robot ara segueix les fletxes sense provar direccions noves. Si s’encalla, entrena’l més.'],
      ['I si li canviem les regles?', 'Canvia el cost de cada pas o toca una casella per afegir-hi una paret. Torna a entrenar. Necessita més intents per arribar a la meta?']
    ],
    [
      ['Quina paraula vindrà ara?', 'Llegeix les frases de l’esquerra. Com acabaries «El corrent elèctric circula per»? El model compta continuacions que ha vist en aquestes frases.'],
      ['Què és un token?', 'És una peça de text. Aquí pot ser una paraula o un signe. Prem «Pas a pas». El model tria una peça segons les probabilitats i la incorpora al text.'],
      ['Per què el text canvia?', 'Reinicia i canvia la temperatura. Si és baixa, predominen les opcions més freqüents. Si és alta, les menys freqüents tenen més oportunitats. Genera diverses frases.'],
      ['Una frase probable sempre és certa?', 'Tria «Frases amb un error». El model pot repetir que el corrent circula per un aïllant ideal. Busca la dada falsa. El model compta paraules i no comprova els fets.']
    ]
  ];
  const extra=[
   'El model calcula la mitjana dels colors de cada zona per a cada grup. Compara la imatge nova amb aquestes mitjanes. Les barres indiquen semblança relativa, no una certesa. La posició, el fons i la llum poden pesar més que la forma. Les mostres reduïdes queden incloses al fitxer del projecte.',
   'La regressió busca una relació entre una entrada i una quantitat. Aquí fem servir mínims quadrats. Es tria la línia que minimitza la suma dels quadrats de les distàncies verticals entre les mesures i les prediccions. Les dades són il·lustratives.',
   'Cada casella té quatre valors, un per direcció. En diem valors Q. Després de moure’s, el robot ajusta el valor de la direcció triada segons els punts obtinguts i els que podria aconseguir més endavant. Un intent acaba a la meta o després de 100 moviments.',
   'Fem servir un model de seqüències curtes anomenades n-grames. Busca el final del text en les frases d’exemple. Si no el troba, escurça el context fins que troba coincidències. Els models de llenguatge grans utilitzen xarxes neuronals i poden dividir les paraules en fragments.'
  ];
  const training='El corrent elèctric circula per un conductor.\nEl corrent elèctric circula per un circuit tancat.\nEl corrent elèctric circula per una resistència.\nEl corrent elèctric circula per un fil de coure.\nUn conductor permet el pas del corrent elèctric.\nUna resistència limita el pas del corrent elèctric.';
  const prompt='El corrent elèctric circula per';
  const baseRows=()=>[[5,32],[10,25],[15,19],[20,14]];
  const walls=[3,5,6,8,16,17,18];
  function shape(c,orange,offset=0){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
    const g=canvas.getContext('2d');g.fillStyle='#f0f3f6';g.fillRect(0,0,64,64);
    g.fillStyle=orange?'#fa852d':'#228cef';
    if(c){g.fillRect(13+offset,13-offset,38,38)}
    else{g.arc(32+offset,32-offset,21,0,2*Math.PI);g.fill()}
    return canvas.toDataURL();
  }
  function initial(i){
    if(i===2)return {names:['Cercles','Quadrats'],samples:[0,1].map(c=>[-5,0,5].map(x=>shape(c,c,x))),photo:shape(0,true),resolution:8,trained:false};
    if(i===3)return {rows:baseRows(),degree:1,x:12,fit:null};
    if(i===4)return {walls:[...walls],goal:100,hit:-20,cost:-1,speed:20,explore:25,...fresh()};
    return {training,prompt,text:prompt,temp:1,context:3};
  }
  const input=(id,label,v)=>`<label class="field">${label}<input id="${id}" type="text" maxlength="160" value="${esc(v)}"></label>`;
  const panel=(name,label,body)=>`<div class="card stack">${title(name,label)}${body}</div>`;
  const left=html=>$('left').innerHTML=html;
  const center=html=>$('center').innerHTML=guide()+html;
  const right=html=>$('right').innerHTML=html;
  const result=()=>'<div class="card stack" id="results"></div>';
  const change=(id,fn)=>on(id,e=>fn(e.target.value),'change');
  const slide=(id,fn)=>on(id,e=>fn(+e.target.value),'input');
  const results=html=>$('results').innerHTML=title('result','Resultats')+html;
  function refresh(){[imageResults,regResults,robotResults,languageResults][lab-2]();paint()}
  function paint(){if(lab===3)drawFit();if(lab===4)drawMaze()}
  function render(){[images,regression,robot,language][lab-2]();refresh()}
  function reset(){
    if(lab===2)s.trained=false;
    if(lab===3)s.fit=null;
    if(lab===4)Object.assign(s,fresh());
    if(lab===5)s.text=s.prompt;
    refresh();
  }
  function run(){
    if(lab===2){
      if(s.samples.some(group=>!group.length))return toast('Afegeix almenys una imatge a cada classe.');
      s.trained=true;refresh();toast('Model entrenat. Prova una imatge nova.');
    }else if(lab===3){
      s.fit=fit(s.rows,s.degree);refresh();
      if(!s.fit)toast('Calen almenys '+(s.degree+1)+' temperatures diferents.');
    }else if(lab===4){
      const end=s.episodes+100;
      timer=setInterval(()=>{
        for(let i=0;i<s.speed&&s.episodes<end;i++)move();
        if(s.episodes>=end)pause();
        refresh();
      },55);
    }else{
      let remaining=25;
      timer=setInterval(()=>{step();if(!--remaining)pause()},330);
    }
    toolbar();
  }
  function step(){
    if(lab===4)move();
    if(lab===5){
      const {choices}=probabilities();
      if(!choices.length||s.text.length>1900){pause();toast('Revisa els exemples o reinicia el text.');return}
      let pick=Math.random(),word=choices.at(-1)[0];
      for(const [w,p] of choices){pick-=p;if(pick<=0){word=w;break}}
      s.text+=(s.text&&!/^[.,?!:;]$/.test(word)?' ':'')+word;
      if(/^[.!?]$/.test(word))pause();
    }
    refresh();
  }
  // Image prototypes use local, reduced RGB samples. No frames are sent over the network.
  let stream=null,cameraId=0,liveTimer,prototypes=null,features=new Map();
  function stop(){
    cameraId++;clearInterval(liveTimer);
    stream?.getTracks().forEach(t=>t.stop());stream=null;
    features.clear();prototypes=null;
  }
  function sample(source){
    const c=document.createElement('canvas');c.width=c.height=64;
    const g=c.getContext('2d'),w=source.videoWidth||source.width,h=source.videoHeight||source.height,d=Math.min(w,h);
    g.drawImage(source,(w-d)/2,(h-d)/2,d,d,0,0,64,64);
    return c.toDataURL('image/jpeg',.9);
  }
  async function camera(){
    if(stream){stop();images();refresh();return}
    const request=++cameraId;
    try{
      const media=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
      if(request!==cameraId||lab!==2){media.getTracks().forEach(t=>t.stop());return}
      stream=media;$('video').srcObject=media;$('video').hidden=false;$('photo').hidden=true;
      $('camera').textContent='Atura la càmera';
      liveTimer=setInterval(()=>{
        if($('video')?.readyState>=2){
          s.photo=sample($('video'));imageResults();
        }
      },400);
    }catch{toast('No s’ha pogut obrir la càmera. Pots carregar imatges del dispositiu.')}
  }
  function images(){
    const cards=s.names.map((name,c)=>`<div class="card stack tight"><label>${dot(c)}<input type="text" maxlength="32" aria-label="Nom de la classe ${letter(c)}" id="name${c}" value="${esc(name)}"></label>
    <div class="gallery">${s.samples[c].map((src,j)=>`<button class="plain" id="del${c}_${j}" title="Elimina la mostra ${j+1}"><img alt="Mostra ${j+1}" src="${src}"></button>`).join('')}</div>
    ${btn('capture'+c,'plus','Afegeix la imatge actual')}</div>`).join('');
    left(cards+(s.names.length<4?btn('newClass','plus','Afegeix una classe'):'')+btn('freshImages','reset','Recupera les figures'));
    center(panel('probe','Imatge actual',`<img id="photo" alt="Imatge de prova" src="${s.photo}"><video autoplay muted playsinline hidden id="video"></video>
      <div class="row wrap">${btn('shape0','','Cercle taronja')}${btn('shape1','','Quadrat blau')}${btn('upload','open','Carrega una imatge')}${btn('camera','','Activa la càmera')}</div>
      <input id="picFile" hidden type="file" accept="image/png,image/jpeg,image/webp"><p class="small">Les fotos es processen aquí. Si deses el projecte, inclourà les imatges reduïdes. Evita fotografiar persones.</p>`));
    right(result()+tip('Què pots provar?', 'Per fer servir objectes nous, canvia els noms de les classes i elimina les mostres tocant-les. Carrega una foto i afegeix-la al grup correcte. Repeteix-ho amb altres fotos abans d’entrenar.')+(advanced?panel('settings','Detall',select('resolution','Graella',{1:'1 × 1',4:'4 × 4',8:'8 × 8',16:'16 × 16'},s.resolution)):''));
    function update(){prototypes=null;s.trained=false;images();refresh()}
    if(stream){$('video').srcObject=stream;$('video').hidden=false;$('photo').hidden=true;$('camera').textContent='Atura la càmera'}
    bindGuide();
    s.names.forEach((_,c)=>{
      on('name'+c,e=>{s.names[c]=e.target.value;imageResults()},'input');
      on('capture'+c,()=>{if(s.samples[c].length>=30)return toast('Ja tens 30 mostres.');s.samples[c].push(s.photo);update()});
      s.samples[c].forEach((_,j)=>on('del'+c+'_'+j,()=>{s.samples[c].splice(j,1);update()}));
    });
    on('newClass',()=>{s.names.push('Classe '+letter(s.names.length));s.samples.push([]);update()});
    on('freshImages',()=>{stop();s=initial(2);update()});
    change('resolution',v=>{s.resolution=+v;update()});
    on('camera',camera);
    function show(src){stop();s.photo=src;images();refresh()}
    on('shape0',()=>show(shape(0,true)));on('shape1',()=>show(shape(1,false)));
    on('upload',()=>$('picFile').click());
    on('picFile',async e=>{
      const file=e.target.files[0],state=s;if(!file)return;
      try{
        const bitmap=await createImageBitmap(file);
        if(s===state)show(sample(bitmap));bitmap.close();
      }catch{toast('No s’ha pogut llegir la imatge.')}
    },'change');
  }
  async function vector(src,n,cache){
    const id=n+src;
    if(features.has(id))return features.get(id);
    const img=new Image();img.src=src;await img.decode();
    const c=document.createElement('canvas');c.width=c.height=n;
    const g=c.getContext('2d');g.drawImage(img,0,0,n,n);
    const v=Array.from(g.getImageData(0,0,n,n).data).filter((_,i)=>i%4!==3).map(v=>v/255);
    if(cache)features.set(id,v);
    return v;
  }
  async function imageResults(){
    if(!s.trained){results('Prem «Entrena» perquè la màquina compari els exemples de cada classe.');return}
    const state=s,n=s.resolution,photo=s.photo;
    try{
      prototypes??=Promise.all(s.samples.map(async group=>{
        const vectors=await Promise.all(group.map(src=>vector(src,n,true)));
        return vectors[0].map((_,i)=>vectors.reduce((a,v)=>a+v[i],0)/vectors.length);
      }));
      const means=await prototypes,x=await vector(photo,n,false);
      if(state!==s||!s.trained||photo!==s.photo)return;
      const scores=means.map(mean=>Math.exp(-35*mean.reduce((sum,v,i)=>sum+(v-x[i])**2,0)/x.length));
      const total=scores.reduce((a,b)=>a+b);
      results(scores.map((v,i)=>bar(esc(s.names[i]),v/total,Charts.colors[i])).join('')+'<p class="small">Semblança relativa amb el patró mitjà de cada grup. El model també dona una resposta quan no reconeix l’objecte.</p>');
    }catch{if(s===state){s.trained=false;prototypes=null;toast('Hi ha una imatge que no es pot llegir.')}}
  }
  // Least squares for a line or a quadratic polynomial.
  function fit(rows,degree){
    const n=degree+1;
    const a=Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>
      rows.reduce((sum,[x,y])=>sum+x**i*(j===n?y:x**j),0)));
    for(let i=0;i<n;i++){
      let p=i;
      for(let j=i+1;j<n;j++)if(Math.abs(a[j][i])>Math.abs(a[p][i]))p=j;
      [a[i],a[p]]=[a[p],a[i]];
      const d=a[i][i];if(Math.abs(d)<1e-8)return null;
      a[i]=a[i].map(v=>v/d);
      for(let j=0;j<n;j++)if(j!==i){
        const f=a[j][i];a[j]=a[j].map((v,k)=>v-f*a[i][k]);
      }
    }
    return a.map(row=>row[n]);
  }
  const value=x=>s.fit.reduce((a,b,i)=>a+b*x**i,0);
  function regression(){
    left(panel('data','Mesures',`<div class="row small"><span>Temp. (°C)</span><span>Consum (kWh)</span></div>
      ${s.rows.map((row,i)=>`<div class="row compact">${row.map((v,j)=>`<input aria-label="${j?'Consum':'Temperatura'} ${i+1}" id="v${i}_${j}" type="number" step="any" value="${v}">`).join('')}${btn('del'+i,'minus','','Elimina la fila')}</div>`).join('')}
      ${btn('row','plus','Afegeix una mesura')}${btn('base','reset','Recupera l’exemple')}`));
    center(`<div class="card plot">${title('chart','Consum de calefacció')}<div class="canvasbox"><canvas id="fit"></canvas></div><div class="legend">${key('Mesures','var(--blue)')}${key('Model','var(--mint)')}${key('Predicció','var(--orange)')}</div>${range('x','Temperatura exterior',s.x,-10,40,.5,' °C')}</div>`);
    right(panel('settings','Model',select('degree','Tipus de línia',{1:'Recta',2:'Corba quadràtica'},s.degree))+result()+tip('Què és l’error?', 'Compara el consum mesurat amb el que diu la línia. La distància vertical entre tots dos és l’error en aquella mesura.'));
    const update=()=>{s.fit=null;render();bindGuide();observe()};
    s.rows.forEach((row,i)=>{
      row.forEach((_,j)=>change('v'+i+'_'+j,v=>{
        if(v===''||!Number.isFinite(+v)||Math.abs(+v)>1000){$('v'+i+'_'+j).value=row[j];return toast('Escriu un nombre entre −1.000 i 1.000.')}
        row[j]=+v;reset();
      }));
      $('del'+i).disabled=s.rows.length<=2;
      on('del'+i,()=>{s.rows.splice(i,1);update()});
    });
    $('row').disabled=s.rows.length>=30;
    on('row',()=>{s.rows.push([0,0]);update()});on('base',()=>{s=initial(3);update()});
    change('degree',v=>{s.degree=+v;reset()});slide('x',v=>{s.x=v;refresh()});
  }
  function regResults(){
    if(!s.fit)return results('Prem «Entrena» per ajustar la línia a les mesures.');
    const xs=s.rows.map(r=>r[0]),out=s.x<Math.min(...xs)||s.x>Math.max(...xs);
    const err=s.rows.reduce((a,[x,y])=>a+Math.abs(value(x)-y),0)/s.rows.length;
    results(`<h3>Consum previst a ${fmt(s.x)} °C</h3><div class="metric mint"><strong>${fmt(value(s.x))} kWh</strong></div>
      <p>${out?'Extrapolació. Ets fora de les temperatures mesurades. La predicció pot ser poc fiable.':'Interpolació dins de l’interval mesurat.'}</p>
      ${value(s.x)<0?'<p>Un consum negatiu no té sentit aquí. El model no coneix aquest límit físic.</p>':''}
      <p class="small">Error absolut mitjà de les mesures · ${fmt(err)} kWh</p>${advanced?'<p>y = '+s.fit.map((v,i)=>fmt(v,4)+['','x','x²'][i]).join(' + ').replaceAll('+ -','− ')+'</p>':''}`);
  }
  function drawFit(){
    const {ctx:g,w,h}=Charts.context($('fit')),xs=s.rows.map(r=>r[0]),ys=s.rows.map(r=>r[1]);
    const a=Math.min(-10,...xs),b=Math.max(40,...xs);
    if(s.fit)for(let i=0;i<=100;i++)ys.push(value(a+i*(b-a)/100));
    const lo=Math.floor(Math.min(0,...ys)),hi=Math.ceil(Math.max(1,...ys));
    const X=x=>50+(w-76)*(x-a)/(b-a),Y=y=>h-38-(h-74)*(y-lo)/(hi-lo);
    g.fillStyle='#b9c9de';g.fillText('kWh',24,15);g.fillText('°C',w-14,h-14);
    for(let i=0;i<=5;i++){
      const x=a+(b-a)*i/5,y=lo+(hi-lo)*i/5;
      Charts.line(g,X(x),Y(lo),X(x),Y(hi),'#30394b');Charts.line(g,X(a),Y(y),X(b),Y(y),'#30394b');
      g.fillText(fmt(x,1),X(x),h-20);g.fillText(fmt(y,1),23,Y(y));
    }
    if(s.fit){
      g.strokeStyle='#46e3b2';g.lineWidth=2;g.beginPath();
      for(let i=0;i<=200;i++){const x=a+i*(b-a)/200;g.lineTo(X(x),Y(value(x)))}
      g.stroke();
      Charts.line(g,X(s.x),Y(lo),X(s.x),Y(value(s.x)),'#ff9944',2);
      Charts.circle(g,X(s.x),Y(value(s.x)),7,'#ff9944','white');
    }
    s.rows.forEach(([x,y])=>Charts.circle(g,X(x),Y(y),5,'#4da6ff','white'));
  }
  function fresh(){return {q:Array.from({length:25},()=>[0,0,0,0]),pos:0,episodes:0,turn:0,score:0,log:[],message:'El robot comença a la cantonada superior esquerra.',path:[]}}
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  function dest(pos,a){
    const x=pos%5+dirs[a][0],y=Math.floor(pos/5)+dirs[a][1],p=5*y+x;
    return x<0||x>4||y<0||y>4||s.walls.includes(p)?pos:p;
  }
  function move(){
    s.path=[];
    if(s.pos===24||s.turn>=100){s.pos=0;s.score=0;s.turn=0}
    const q=s.q[s.pos],best=Math.max(...q);
    const choices=q.map((v,i)=>v===best?i:-1).filter(i=>i>=0);
    const a=Math.random()<s.explore/100?Math.floor(Math.random()*4):choices[Math.floor(Math.random()*choices.length)];
    const p=dest(s.pos,a),score=p===24?s.goal:p===s.pos?s.hit:s.cost;
    q[a]+=.35*(score+(p===24?0:.93*Math.max(...s.q[p]))-q[a]);
    s.message=(p===24?'Meta!':p===s.pos?'Ha xocat.':'Ha avançat.')+' '+(score>0?'+':'')+score+' punts';
    s.turn++;s.score+=score;s.pos=p;
    if(p===24||s.turn===100){
      s.log.push({score:s.score,success:p===24});s.episodes++;
      if(s.log.length>100)s.log.shift();
    }
  }
  function trial(){
    pause();let p=0;
    const path=[0];
    while(p!==24&&path.length<=25){
      const a=ML.winner(s.q[p]);p=dest(p,a);
      if(path.includes(p))break;
      path.push(p);
    }
    s.path=path;
    s.message=p===24?'Ha arribat a la meta en '+(path.length-1)+' passos!':'S’ha encallat. Prova més entrenament o revisa les parets.';
    refresh();
  }
  function robot(){
    left(panel('settings','Punts de cada acció',range('goal','Arribar a la meta',s.goal,10,200,10)+range('hit','Xocar',s.hit,-50,0)+range('cost','Fer un pas',s.cost,-10,0)+(advanced?range('explore','Exploració a l’atzar',s.explore,0,100,5,' %'):'')+'<p class="small">Quan canvies els punts o les parets, tornem a començar perquè puguis comparar els resultats.</p>')+btn('mazeReset','reset','Recupera el laberint'));
    center(`<div class="card plot">${title('grid','Troba la bandera')}<div class="canvasbox" style="min-height:330px"><canvas id="maze"></canvas></div><p id="message" class="mint"></p>${range('speed','Moviments per torn',s.speed,1,80)}</div>`);
    right(result()+btn('trial','play','Prova el camí')+panel('chart','Punts per intent','<div class="chartbox"><canvas id="scores"></canvas></div><small>Observa els últims 100 intents. Pujar indica que guanya més punts.</small>')+tip('Construeix un laberint','Toca una casella per afegir o treure una paret. Deixa almenys un camí obert fins a la bandera.'));
    on('trial',trial);on('mazeReset',()=>{s.walls=[...walls];pause();reset()});
    for(const id of ['goal','hit','cost','explore'])slide(id,v=>{s[id]=v;pause();reset()});
    slide('speed',v=>s.speed=v);
    on('maze',e=>{
      const b=$('maze').getBoundingClientRect(),size=Math.min(b.width,b.height);
      const x=Math.floor((e.clientX-b.left-(b.width-size)/2)*5/size),y=Math.floor((e.clientY-b.top-(b.height-size)/2)*5/size);
      const p=5*y+x;if(x<0||x>4||y<0||y>4||p===0||p===24)return;
      s.walls=s.walls.includes(p)?s.walls.filter(i=>i!==p):[...s.walls,p];pause();reset();
    });
  }
  function robotResults(){
    const recent=s.log.slice(-20);
    results(`<div class="numbers"><div><h3>Intents</h3><strong>${s.episodes}</strong></div><div><h3>Punts actuals</h3><strong>${s.score}</strong></div></div>`+bar('Arribades',recent.length?recent.filter(r=>r.success).length/recent.length:null,'var(--mint)')+`<p class="small">${recent.length?'Percentatge dels últims '+recent.length+' intents en què ha arribat a la meta.':'Cal completar el primer intent.'}</p>`);
    $('message').textContent=s.message;
  }
  function drawMaze(){
    const {ctx:g,w,h}=Charts.context($('maze')),d=Math.min(w,h)/5;
    g.translate((w-d*5)/2,(h-d*5)/2);
    for(let i=0;i<25;i++){
      const x=i%5*d,y=Math.floor(i/5)*d;
      g.fillStyle=s.walls.includes(i)?'#49556b':s.path.includes(i)?'#235647':'#1c2638';
      g.beginPath();g.roundRect(x+3,y+3,d-6,d-6,7);g.fill();
      g.font='bold '+d*.43+'px Segoe UI Emoji, sans-serif';g.fillStyle='#729ab2';
      let label=s.q[i].some(v=>v!==0)?['→','↓','←','↑'][ML.winner(s.q[i])]:'';
      if(i===24)label='🏁';
      if(i===(s.path.at(-1)??s.pos))label='🤖';
      g.fillText(label,x+d/2,y+d/2);
    }
    Charts.chart($('scores'),[s.log.map(r=>r.score)],s.log.map((r,i)=>s.episodes-s.log.length+i+1));
  }
  const tokens=text=>text.toLocaleLowerCase('ca').match(/[\p{L}\p{M}\d’'·-]+|[^\s]/gu)||[];
  function probabilities(){
    const corpus=tokens(s.training),current=tokens(s.text);
    for(let n=Math.min(s.context,current.length);n>=0;n--){
      const end=n?current.slice(-n):[],counts=new Map();
      for(let i=n;i<corpus.length;i++){
        if(end.every((word,k)=>corpus[i-n+k]===word))counts.set(corpus[i],(counts.get(corpus[i])||0)+1);
      }
      if(counts.size){
        const weights=[...counts].map(([word,c])=>[word,c**(1/s.temp),c]);
        const total=weights.reduce((sum,v)=>sum+v[1],0);
        return {end,choices:weights.map(([word,w,c])=>[word,w/total,c]).sort((a,b)=>b[1]-a[1])};
      }
    }
    return {end:[],choices:[]};
  }
  function language(){
    left(panel('data','Frases per aprendre',select('corpus','Exemple',{normal:'Circuits',error:'Frases amb un error',custom:'Text propi'},s.training===training?'normal':s.training.includes('aïllant ideal')?'error':'custom')+`<textarea aria-label="Frases per aprendre" rows="13" maxlength="8000" id="training">${esc(s.training)}</textarea><p class="small">Escriu frases amb inicis semblants i finals diferents. El model les torna a comptar a cada canvi.</p>`));
    center(panel('book','Construeix una frase',input('prompt','Inici de la frase',s.prompt)+'<h3>Text generat</h3><p id="generated"></p><hr><h3>Peces del text (tokens)</h3><div id="tokens" class="tokens"></div><p id="context" class="small"></p>')+tip('Pensa-hi','Que una continuació sigui freqüent vol dir que és certa? Afegeix una frase inventada diverses vegades i mira què passa.'));
    right(panel('settings','Com tria?',range('temp','Temperatura',s.temp,.1,2,.1)+(advanced?range('contextSize','Màxim de peces de context',s.context,1,8):'')+'<p class="small">Amb una temperatura alta, les opcions menys habituals tenen més possibilitats.</p>')+result());
    change('corpus',v=>{
      s.training=v==='normal'?training:v==='custom'?'':training+'\nEl corrent elèctric circula per un aïllant ideal.'.repeat(5);
      $('training').value=s.training;pause();reset();
    });
    for(const id of ['training','prompt'])on(id,e=>{s[id]=e.target.value;pause();reset()},'input');
    slide('temp',v=>{s.temp=v;refresh()});slide('contextSize',v=>{s.context=v;refresh()});
  }
  function languageResults(){
    const {end,choices}=probabilities();
    $('generated').textContent=s.text;
    $('tokens').innerHTML=tokens(s.text).map(t=>'<span>'+esc(t)+'</span>').join('');
    $('context').textContent=end.length?'Per triar la peça següent ha trobat exemples que contenen «'+end.join(' ')+'».':'Sense coincidències de context. Es compten totes les peces.';
    results('<h3>Quina peça pot venir ara?</h3>'+(choices.length?choices.slice(0,6).map(([word,p,count],i)=>bar(esc(word)+(advanced?' × '+count:''),p,Charts.colors[i%5])).join(''):'Escriu algunes frases.')+(choices.length>6?'<small>Es mostren les sis més probables.</small>':''));
  }
  function validate(i,a){
    const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
    const int=(v,min,max)=>Number.isInteger(v)&&num(v,min,max);
    const str=(v,max)=>typeof v==='string'&&v.length<=max;
    const arr=(v,min,max,check)=>Array.isArray(v)&&int(v.length,min,max)&&v.every(check);
    const img=v=>str(v,50000)&&/^data:image\/(?:png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(v);
    if(i===2)return arr(a.names,2,4,v=>str(v,32))&&arr(a.samples,a.names.length,a.names.length,g=>arr(g,a.trained?1:0,30,img))&&img(a.photo)&&[1,4,8,16].includes(a.resolution);
    if(i===3){
      if(!arr(a.rows,2,30,row=>arr(row,2,2,v=>num(v,-1000,1000)))||![1,2].includes(a.degree)||!num(a.x,-10,40))return false;
      if(a.fit)a.fit=fit(a.rows,a.degree);return true;
    }
    if(i===4)return arr(a.q,25,25,row=>arr(row,4,4,v=>num(v,-5000,5000)))&&arr(a.walls,0,23,v=>int(v,1,23))&&arr(a.path,0,25,v=>int(v,0,24))&&int(a.pos,0,24)&&int(a.turn,0,100)&&int(a.episodes,0,1e8)&&int(a.speed,1,80)&&int(a.goal,10,200)&&int(a.cost,-10,0)&&int(a.hit,-50,0)&&int(a.explore,0,100)&&int(a.score,-5000,200)&&str(a.message,300)&&arr(a.log,0,100,r=>int(r.score,-5000,200)&&typeof r.success==='boolean');
    return str(a.training,8000)&&str(a.prompt,160)&&str(a.text,10000)&&num(a.temp,.1,2)&&int(a.context,1,8);
  }
  return {lessons,initial,stop,render,refresh,reset,step,run,paint,validate,fit,help:()=>'<h3>Com funciona?</h3><p>'+extra[lab-2]+'</p>'+lessons[lab-2].map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join('')};
})();

