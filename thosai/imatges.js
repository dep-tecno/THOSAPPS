'use strict';
const VisionLesson=(()=>{
  const E=ImageEngine,names=['Poma','Pera'],gestures=['Pedra','Paper','Tisores'];
  const starts=[1,5,9,14,19],blocks=['Els píxels','Els patrons','Els errors','Els gestos','El repte'];
  const topics=['Separem residus','Taller intel·ligent','Components','Materials','Semàfor','Control gestual','Projecte lliure','Fruiteria'];
  const sets=[['Paper','Plàstic','Metall'],['Tornavís','Alicates','Martell'],['LED','Resistència','Condensador'],['Fusta','Metall','Plàstic'],['Vermell','Groc','Verd'],['Atura','Avança','Gira'],['Classe A','Classe B','Classe C'],['Poma','Pera','Plàtan']];
  const makeLab=()=>({groups:[[],[],[]],tests:[],trained:false});
  const defaults=()=>({step:1,done:Array(21).fill(false),zoom:4,pixel:27,rgb:[0,0,0],resolution:8,mode:0,sorted:[],guess:-1,shapeGuess:-1,
    variety:false,back:0,cutoff:74,extra:false,move:{x:0,y:0,scale:100,angle:0,light:100,contrast:100},
    hands:makeLab(),project:makeLab(),topic:7,labels:[...sets[7]],rounds:[],reflections:['','','',''],source:'samples'});
  let v=defaults(),stream=null,token=0,liveTimer,captureTimer,holdTimer,ready=false,busy=false;
  let activeClass=0,reviewClass=0,current=null,last=null,game=null,weights=new Map();
  const active=()=>v.step>=19?v.project:v.hands;
  const labels=()=>v.step>=19?v.labels:gestures;
  const isHere=()=>lab===2&&learning();
  const save=()=>structuredClone(v);
  function validate(o){
    const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
    const arr=(x,n,fn)=>Array.isArray(x)&&x.length===n&&x.every(fn);
    const list=(x,n,fn)=>Array.isArray(x)&&x.length<=n&&x.every(fn);
    const string=(x,n)=>typeof x==='string'&&x.length<=n;
    const sample=x=>int(x,-VisionSamples.fruits.length,125)||(string(x,40000)&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(x));
    const validLab=o=>arr(o.groups,3,g=>list(g,30,sample))&&typeof o.trained==='boolean'&&(!o.trained||o.groups.every(g=>g.length))&&list(o.tests,100,t=>arr(t,2,n=>int(n,0,2)));
    return int(o.step,1,21)&&arr(o.done,21,x=>typeof x==='boolean')&&int(o.zoom,0,6)&&int(o.pixel,0,63)&&arr(o.rgb,3,n=>int(n,0,255))&&sizes.includes(o.resolution)&&int(o.mode,0,2)&&
      list(o.sorted,16,n=>int(n,0,15))&&new Set(o.sorted).size===o.sorted.length&&int(o.guess,-1,1)&&int(o.shapeGuess,-1,1)&&int(o.back,0,1)&&int(o.cutoff,0,100)&&
      typeof o.extra==='boolean'&&typeof o.variety==='boolean'&&['samples','camera'].includes(o.source)&&Object.keys(o.move).length===6&&['x','y','scale','angle','light','contrast'].every(k=>int(o.move[k],-360,360))&&
      validLab(o.hands)&&validLab(o.project)&&int(o.topic,0,7)&&arr(o.labels,3,x=>string(x,28))&&list(o.rounds,100,r=>arr(r,2,n=>int(n,0,2)))&&arr(o.reflections,4,x=>string(x,1200));
  }
  function restore(o){
    if(!validate(o))throw Error('Projecte d’imatges incorrecte');
    stop();weights.clear();v=structuredClone(o);current=last=null;activeClass=reviewClass=0;
  }
  function clearCapture(){clearInterval(captureTimer);clearTimeout(holdTimer);captureTimer=holdTimer=null}
  function stop(){
    token++;clearInterval(liveTimer);clearCapture();busy=false;
    stream?.getTracks().forEach(t=>t.stop());stream=null;game=null;
    current=null;last=null;
  }
  function navigate(step){
    stop();v.step=step;activeClass=reviewClass=0;render();
    if(innerWidth<781)$('fruitLesson').scrollIntoView({block:'start'});
  }
  function finish(){v.done[v.step-1]=true;render()}
  function msg(t){if($('visStatus'))$('visStatus').textContent=t}
  const choice=(items,id='visPick')=>'<div class="nnGroup">'+items.map((t,i)=>btn(id+i,'',t)).join('')+'</div>';
  const mainBtn=t=>btn('visAct','',t,t,'primary');
  const pic=(source,alt,cls='')=>`<img class="${cls}" src="${typeof source==='number'?E.src(source):source.toDataURL?source.toDataURL():source}" alt="${esc(alt)}">`;
  const cap=(source,caption,cls='')=>`<figure>${pic(source,caption,cls)}<figcaption>${esc(caption)}</figcaption></figure>`;
  const scores=(a,t)=>'<div class="visScores">'+a.map((p,i)=>bar(esc(t[i]),p,Charts.colors[i])).join('')+'</div>';
  const fruits=(background=false)=>[0,1].map(c=>Array.from({length:8},(_,i)=>E.fruit(8*c+i,background?{background:c?'#ffde4f':'#4993fb',scale:74}:{})));
  const standard=()=>E.patterns(fruits());
  const classifyFruit=(i,opts={})=>E.compare(E.fruit(i,opts),standard());
  const palette=['#228cef','#fa852d','#47bf84','#ed475e'];
  function figures(all){
    return [0,1].map(i=>(all?palette:[palette[i]]).map(c=>E.shape(!i,c)));
  }
  function shapeResult(all){return E.compare(E.shape(true,palette[1]),E.patterns(figures(all)))}
  const pixels=n=>E.cells(E.fruit(16),n);
  const sizes=[64,32,16,8,4,2,1];
  function pixelScene(){
    const n=v.step===1?sizes[v.zoom]:v.step===4?v.resolution:8;
    const d=pixels(n);
    if(v.step===1&&!v.done[0])return '<div class="appleFrame">'+pic(-17,'Fruita misteriosa')+'</div>';
    if(v.step===2||v.step===3&&v.mode===2){
      const numbered=v.step===3;
      return `<div class="pixelGrid ${numbered?'withNumbers':''}">${Array.from({length:64},(_,i)=>{
        const rgb=Array.from(d.slice(i*3,i*3+3),Math.round),value=rgb.join(', ');
        return `<button data-pixel="${i}" aria-label="Píxel ${i+1}, RGB ${value}" class="${i===v.pixel?'chosen':''}" style="background:rgb(${value});color:${rgb[0]*.3+rgb[1]*.6+rgb[2]*.1>135?'#142032':'white'}">${numbered?rgb.join('<br>'):''}</button>`;
      }).join('')}</div>
      ${numbered?'<p class="muted">Vermell, verd i blau, de dalt a baix.</p>':'<div class="rgbPreview"><i id="swatch" style="background:rgb('+v.rgb+')"></i><b id="rgbVal">RGB ('+v.rgb.join(', ')+')</b></div>'}`;
    }
    const original=v.step===3&&v.mode===0;
    return cap(original?E.fruit(16):E.grid(d,n),original?'Fotografia':n+' × '+n+' · '+(n===1?'1 píxel':n*n+' píxels')+(v.step===4?' · '+fmt(n*n*3)+' nombres':''),'pixelPhoto'+(original?'':' pixelated'));
  }
  function earlyScene(){
    const k=v.step,done=v.done[k-1];
    if(k<=4)return pixelScene();
    if(k===5){
      const basket=c=>`<div class="basket" data-bin="${c}"><b>${c?'Peres':'Pomes'} · ${v.sorted.filter(i=>Math.floor(i/8)===c).length}/8</b><div>${v.sorted.filter(i=>Math.floor(i/8)===c).map(i=>pic(-i-1,names[c])).join('')}</div></div>`;
      return '<div class="baskets">'+basket(0)+basket(1)+'</div><div class="tray">'+[0,9,10,1,2,12,4,11,8,5,3,14,7,13,15,6].filter(i=>!v.sorted.includes(i)).map(i=>`<button draggable="true" data-fruit="${i}" aria-label="Selecciona la fruita ${i+1}">${pic(-i-1,'Mostra '+(i+1))}</button>`).join('')+'</div><p class="muted">Arrossega cada fruita a la seva cistella o toca la fruita i després la cistella.</p>';
    }
    const models=standard(),apple=E.fruit(16);
    if(k===6)return '<div class="twoPhotos">'+fruits().map((group,i)=>'<div><div class="fruitTiles">'+group.map(c=>pic(c,names[i])).join('')+'</div>'+(done?cap(E.grid(models[i]),'Patró · '+names[i],'pixelated'):'<p>8 exemples</p>')+'</div>').join('')+'</div>';
    if(k===7)return cap(apple,'Imatge de prova','pixelPhoto')+(done?scores(E.compare(apple,models).scores,names):'');
    if(k===8)return '<div class="threePhotos">'+cap(E.grid(models[0]),'Patró de poma','pixelated')+cap(apple,'Desconeguda')+cap(E.grid(models[1]),'Patró de pera','pixelated')+'</div>'+(done?'<div class="twoPhotos">'+models.map((m,i)=>cap(E.difference(apple,m),names[i],'pixelated')).join('')+'</div><p class="muted">Verd · poca diferència &nbsp; Groc · mitjana &nbsp; Vermell · molta</p>':'');
    if(k===9||k===10){
      const varied=k===10&&v.variety;
      return '<div class="shapeSamples">'+figures(varied).map((group,i)=>'<div><b>'+['Cercles','Quadrats'][i]+'</b>'+group.map(c=>pic(c,'Exemple')).join('')+'</div>').join('')+'</div>'+cap(E.shape(true,palette[1]),'Prova amb un cercle taronja','shapeTest')+(k===10||done?scores(shapeResult(varied).scores,['Cercle','Quadrat']):'');
    }
    if(k===11){
      const pics=fruits(true),test=E.fruit(16,{background:v.back?'#ffde4f':'#4993fb',scale:74});
      return '<div class="threePhotos">'+cap(pics[0][0],'Poma')+cap(test,'Prova')+cap(pics[1][0],'Pera')+'</div>'+scores(E.compare(test,E.patterns(pics)).scores,names);
    }
    if(k===12)return cap(E.fruit(16,v.move),'Imatge modificada','pixelPhoto')+scores(classifyFruit(16,v.move).scores,names);
    const m=v.extra?[...models,...E.patterns([[18,19,20].map(i=>E.fruit(i))])]:models;
    const r=E.compare(E.fruit(17),m),match=1-Math.min(...r.distances);
    return cap(E.fruit(17),'Una fruita diferent','pixelPhoto')+scores(r.scores,[...names,'Altres'])+
      (done?'<div class="formula">Semblança · '+pct(match)+' → '+(match<v.cutoff/100?'No ho sé':[...names,'Altres'][r.winner])+'</div>':'');
  }
  function early(){
    const k=v.step,complete=v.done[k-1];
    let h,b,q,f,controls,hint,answer,options;
    const set=(...args)=>{[h,b,q,f,hint]=args};
    const quiz=(a,i)=>{options=a;answer=i;controls=choice(a)};
    const slide=(id,t,n,lo,hi,st=1,u='')=>range('im'+id,t,n,lo,hi,st,u);
    switch(k){
      case 1:set('Tu què hi veus?','Fins ara donàvem a la màquina dos nombres, el pes i l’alçada. Avui només té una fotografia.','Quina fruita reconeixes?','És una poma. La pantalla construeix la imatge amb quadradets de color. Cadascun és un <b>píxel</b>. Mou el control per veure què passa quan en fem servir menys.','Mira la forma arrodonida. Quan encertis, veuràs els quadradets.');quiz(['Una poma','Una pera'],0);if(complete)controls=slide('zoom','Mida dels píxels',v.zoom,0,6);break;
      case 2:set('Quin color té un píxel?','Toca un quadradet i mira els tres nombres. Indiquen quanta llum vermella, verda i blava fa servir la pantalla. Les inicials en anglès són <b>RGB</b>. Imagina tres bombetes. A 0 estan apagades i a 255 fan tota la llum.','Quina bombeta encendries per fer vermell pur? Prova-ho amb els controls.','Has creat el color RGB (255, 0, 0). Només està encesa la llum vermella. El quadrat de sota la foto mostra la barreja que has fet.','Posa el vermell a 255 i el verd i el blau a 0.');
        controls=['Vermell','Verd','Blau'].map((t,i)=>slide('rgb'+i,t,v.rgb[i],0,255)).join('')+mainBtn('Comprova el color');break;
      case 3:set('Una fotografia feta de nombres','Canvia entre la fotografia, els 64 píxels i els nombres. Ara cada píxel conté tres valors.','Quants nombres descriuen una graella de 8 × 8 píxels RGB?','8 × 8 són 64 píxels. Cada píxel té tres canals. En total, <b>64 × 3 = 192 nombres</b>.','Primer compta els quadradets. Després multiplica per tres.');
        quiz(['64','128','192'],2);controls=choice(['Foto','Píxels','Nombres'],'showMode')+controls;break;
      case 4:set('Què es perd en reduir la imatge?','La resolució indica quants píxels tenim en cada direcció. Quan agrupem píxels, en calculem el color mitjà.','Redueix la fotografia fins a un sol píxel. Encara hi veus la forma?','Un sol píxel conserva el color mitjà de tota la imatge. Hem perdut la forma i la posició dels detalls.','Porta el control fins a l’extrem esquerre.');
        controls=slide('res','Resolució',Math.log2(v.resolution),0,6);break;
      case 5:set('Prepara dues classes','Cada cistella correspon a una classe. Posar la foto a la cistella és donar-li una etiqueta. Fixa’t en la forma. Hi ha pomes verdes i peres vermelles.','Classifica les 16 fotografies.','Ja tenim vuit imatges de cada classe. Els noms indiquen a la màquina quin grup ha d’aprendre.','Les peres acostumen a ser més estretes a la part de la cua. Si t’equivoques, torna-ho a provar.');controls=choice(['Pomes','Peres'],'bin');break;
      case 6:set('Què aprèn aquest model?','Reduïm cada imatge a una graella de 8 × 8. Per a cada casella fem la mitjana dels colors de les vuit imatges del grup. El dibuix resultant és el <b>patró</b>.','Calcula els dos patrons i compara’ls.','Observa els quadrats de la part de dalt. El model ha guardat colors per zones. Encara no sap què és una fruita.','Imagina que superposes vuit transparències i en fas la mitjana.');controls=mainBtn('Entrena amb 16 imatges');break;
      case 7:set('Una foto nova','Aquesta fotografia ha quedat fora dels exemples. Compararem els colors de cada zona amb els dos patrons.','Quina classe creus que proposarà la màquina?',()=>`Has triat <b>${names[v.guess]}</b>. El model proposa <b>${names[classifyFruit(16).winner]}</b>. Les barres indiquen semblança relativa entre les dues opcions. No garanteixen que l’encerti.`,'Compara la forma i els colors amb les mostres anteriors.');quiz(names,null);break;
      case 8:set('On són les diferències?','A cada casella comparem els tres nombres RGB de la foto amb els del patró. Com més canvien, més gran és la diferència.','Activa el mapa de diferències.','Els quadrats verds són semblants. Els vermells són molt diferents. El model tria el patró amb menys diferència global.','Compara la part superior i les cantonades dels dos mapes.');controls=mainBtn('Compara les imatges');break;
      case 9:set('Forma o color?','Ara canviem de problema. Tots els cercles són blaus i tots els quadrats, taronja. Entrenem amb aquests exemples.','Què dirà quan vegi un cercle taronja?',()=>`Tu has dit «${['cercle','quadrat'][v.shapeGuess]}». El model ha triat «${['cercle','quadrat'][shapeResult(false).winner]}». La majoria de les zones taronges coincideixen amb les del quadrat. El color li ha donat una pista enganyosa.`,'Pensa en els valors RGB de les caselles centrals.');quiz(['Cercle','Quadrat'],null);break;
      case 10:set('Repartim els colors','Si el color sempre coincideix amb una forma, costa saber quina pista importa. Donem els mateixos quatre colors a totes dues classes.','Torna a entrenar i observa el mateix cercle taronja.',()=>`La puntuació de «cercle» passa de ${pct(shapeResult(false).scores[0])} a ${pct(shapeResult(true).scores[0])}. Ara els dos patrons tenen colors semblants i la diferència és a les cantonades. Aquesta prova ja forma part dels exemples. Caldrien figures noves per avaluar el model.`,'Mira sobretot què canvia a les cantonades.');controls=mainBtn('Afegeix colors i entrena');break;
      case 11:set('El fons també compta','Les pomes d’entrenament tenen fons blau. Les peres, groc. El model aprèn de tots els píxels, també dels que envolten la fruita.','Canvia només el fons de la poma central.','La fruita és la mateixa. La predicció canvia perquè el fons ocupa bona part de la fotografia. Cal variar-lo en totes les classes.','Prem el botó de fons groc i mira les barres.');controls=choice(['Fons blau','Fons groc'],'bg');break;
      case 12:set('Mou la poma','Tornem als patrons de fons blanc. El model compara cada zona amb la mateixa posició de les altres imatges.','Mou la fruita fins a una vora. Experimenta també amb la llum i la mida.','La posició afecta el resultat encara que sigui la mateixa poma. Per millorar-lo necessitem exemples en diferents posicions.','Porta el primer control cap a un extrem.');
        controls=Object.keys(v.move).map((key,i)=>slide(key,['Horitzontal','Vertical','Mida','Gir','Llum','Contrast'][i],v.move[key],[-50,-50,35,-180,25,25][i],[50,50,140,180,180,180][i])).join('')+btn('imBase','reset','Recupera la imatge');break;
      case 13:set('I si li donem un plàtan?','Les barres reparteixen el 100 % entre poma i pera. Una de les dues guanyarà encara que cap sigui correcta. I si exigim una semblança mínima per acceptar la resposta? Aquest mínim s’anomena <b>llindar</b>.','Activa el llindar. Després afegeix la classe «Altres».','La barra més llarga diu quina opció guanya. La semblança indica fins a quin punt la foto s’assembla al patró guanyador. Si queda per sota del mínim, la màquina diu «No ho sé». Prova de pujar el mínim al 90 %.','A «Altres» hi ha fotos de plàtans. El model encara no ha vist altres fruites, com ara maduixes.');
        controls=complete?slide('cutoff','Llindar',v.cutoff,0,100,1,' %')+btn('addOther','',v.extra?'Treu «Altres»':'Afegeix «Altres»'):mainBtn('Activa el llindar');break;
    }
    return {h,b,q,f,hint,controls,answer,options};
  }
  function pickPixel(i){
    v.pixel=i;v.rgb=Array.from(pixels(8).slice(i*3,i*3+3),Math.round);
  }
  function bindEarly(c){
    const k=v.step;
    let selected=null;
    function sort(bin){
      if(selected==null)return msg('Selecciona una fotografia abans de triar la cistella.');
      if(Math.floor(selected/8)!==bin)return msg('Aquesta fotografia correspon a l’altra classe. Fixa’t en la forma i torna-ho a provar.');
      if(!v.sorted.includes(selected))v.sorted.push(selected);
      if(v.sorted.length===16)finish();else render();
    }
    function selectFruit(i){
      selected=i;
      document.querySelectorAll('[data-fruit]').forEach(el=>el.classList.toggle('active',+el.dataset.fruit===i));
      msg('Ara toca la cistella corresponent.');
    }
    function visual(){
      for(const [id,n] of [['imres',v.resolution],['imzoom',sizes[v.zoom]]]){
        if($(id))$(id+'Val').value=$(id).dataset.display=n+' × '+n+(n===1?' píxel':' píxels');
      }
      $('imScene').innerHTML=earlyScene();
      document.querySelectorAll('[data-pixel]').forEach(el=>el.onclick=()=>{
          if(k===2){pickPixel(+el.dataset.pixel);v.done[1]=false;render()}
      });
      document.querySelectorAll('[data-fruit]').forEach(el=>{
        el.onclick=()=>selectFruit(+el.dataset.fruit);
        el.ondragstart=e=>{selectFruit(+el.dataset.fruit);e.dataTransfer.setData('text/plain',el.dataset.fruit)};
      });
      document.querySelectorAll('[data-bin]').forEach(el=>{
        el.onclick=()=>sort(+el.dataset.bin);el.ondragover=e=>e.preventDefault();
        el.ondrop=e=>{e.preventDefault();sort(+el.dataset.bin)};
      });
    }
    visual();
    c.options?.forEach((_,i)=>on('visPick'+i,()=>{
      if(c.answer!=null&&i!==c.answer)return msg(c.hint);
      if(k===7)v.guess=i;if(k===9)v.shapeGuess=i;finish();
    }));
    on('visAct',()=>{
      if(k===2&&v.rgb.join()!=='255,0,0')return msg(c.hint);
      if(k===10)v.variety=true;
      finish();
    });
    for(let i=0;i<3;i++){
      on('imrgb'+i,e=>{v.rgb[i]=+e.target.value;$('swatch').style.background='rgb('+v.rgb+')';$('rgbVal').textContent='RGB ('+v.rgb.join(', ')+')'},'input');
      on('showMode'+i,()=>{v.mode=i;visual()});
      on('bin'+i,()=>sort(i));on('bg'+i,()=>{v.back=i;if(i)finish();else visual()});
    }
    for(const id of ['res','zoom','cutoff',...Object.keys(v.move)])on('im'+id,e=>{
      const val=+e.target.value;
      if(id==='res')v.resolution=2**val;
      else if(id==='zoom'||id==='cutoff')v[id]=val;
      else v.move[id]=val;
      visual();
    },'input');
    on('imres',()=>{if(v.resolution===1)finish()},'change');
    for(const id of ['x','y'])on('im'+id,()=>{if(Math.abs(v.move[id])>=35)finish()},'change');
    on('imBase',()=>{v.move=defaults().move;render()});
    on('addOther',()=>{v.extra=!v.extra;render()});
  }
  const action=(id,t,primary=false)=>btn(id,'',t,t,primary?'primary':'');
  const counts=()=>active().groups.map(g=>g.length);
  
  function invalidate(){
    const a=active();a.trained=false;a.tests=[];weights.delete(a);last=null;
    if(v.step<19){
      v.rounds=[];v.done.fill(false,16,18);
      if(v.step<=15||a.groups.some(g=>!g.length))v.done.fill(false,14,16);
    }
    else v.done.fill(false,18,20);
  }
  function addSamples(){
    const a=active();
    if(v.step>=19){
      a.groups=[[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[17,18,19,20]].map(g=>g.map(i=>-1-i));
    }else{
      a.groups=gestures.map((_,c)=>Array.from({length:30},(_,i)=>42*c+i));
      v.source='samples';
    }
    invalidate();render();
  }
  function cameraPanel(){
    const show=current!=null&&typeof current!=='object';
    return `<div class="visCam"><video id="imCam" autoplay muted playsinline ${stream?'':'hidden'}></video>${stream?'':show?pic(current,'Imatge actual'):icon('probe')+'<span>Sense càmera activa</span>'}</div>
      <div class="nnGroup">${action('camSwitch',stream?'Atura la càmera':'Activa la càmera')}${v.step===14?'':btn('imOpen','open','Carrega una foto')+'<input type="file" id="imFile" accept="image/png,image/webp,image/jpeg" hidden>'}</div>
      <p class="muted">Enquadra només la mà o l’objecte. Les fotos que afegeixis quedaran al fitxer de projecte.</p>`;
  }
  async function camera(){
    if(busy||game)return;
    if(stream){stop();render();return}
    const request=++token;
    try{
      const media=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:480},height:{ideal:480}},audio:false});
      if(request!==token||!isHere()){media.getTracks().forEach(t=>t.stop());return}
      stream=media;current=null;last=null;
      if(v.step===14){v.source='camera';v.done[13]=true}
      render();
    }catch{if(request===token)msg('La càmera no està disponible. Pots fer la pràctica amb les mostres o carregar imatges del dispositiu.')}
  }
  function snap(){
    if(stream&&$('imCam')?.readyState>=2)return E.frame($('imCam')).toDataURL('image/jpeg',.86);
    return stream?null:current;
  }
  function capture(){
    if(busy)return;
    const g=active().groups[activeClass];
    if(g.length>=30){clearCapture();return msg('Ja tens 30 fotos en aquesta classe.')}
    const photo=snap();if(photo==null)return msg('Activa la càmera o carrega una foto.');
    if(g.includes(photo))return msg('Mou lleugerament l’objecte o tria una altra foto.');
    const completed=v.done[v.step-1];
    invalidate();g.push(photo);
    if(completed){render();return}
    $('imCount').innerHTML=countList();
    if(v.step===19)updateGallery();
    if(g.length>=30){clearCapture();render()}
    else msg('Imatge '+g.length+' desada a «'+labels()[activeClass]+'».');
  }
  function countList(){
    return labels().map((name,i)=>`<div class="row"><span>${esc(name)}</span><b>${counts()[i]}/30</b></div>`).join('');
  }
  function classButtons(){
    return '<div class="nnGroup">'+labels().map((t,i)=>action('imClass'+i,esc(t)||'Classe '+letter(i))).join('')+'</div>';
  }
  function trainingPanel(){
    return '<div id="imCount" class="stack tight">'+countList()+'</div>'+classButtons()+action('imCapture','Mantén premut per capturar')+
      '<small>Amb un clic afegeixes una foto. Amb la càmera pots mantenir el botó premut per fer una sèrie.</small>';
  }
  function gallery(){
    return (v.step===19?'<small>Toca una miniatura per eliminar-la de la classe seleccionada.</small>':classButtons())+'<div id="imGallery" class="sampleGrid"></div>';
  }
  function updateGallery(){
    const grid=$('imGallery'),group=active().groups[reviewClass];
    if(!grid)return;
    grid.innerHTML=group.map((src,i)=>`<button id="rmPic${i}" aria-label="Elimina la mostra ${i+1}">${pic(src,'Mostra '+(i+1))}</button>`).join('');
    group.forEach((_,i)=>on('rmPic'+i,()=>{if(busy)return;group.splice(i,1);invalidate();render()}));
  }
  async function learn(){
    const a=active(),id=token;
    if(a.groups.some(g=>!g.length))return msg('Cal almenys una mostra per grup. Pots recuperar els exemples.');
    if(busy)return;
    busy=true;last=null;
    try{
      const w=await E.train(a.groups,(i,n)=>{
        if(token!==id)return false;
        msg('MobileNet extreu les característiques · '+(i+1)+' de '+n);return true;
      });
      if(id!==token||!w)return;
      weights.set(a,w);a.trained=true;busy=false;
      if(v.step===19)v.done[18]=true;
      render();msg('Model entrenat amb '+counts().reduce((a,b)=>a+b,0)+' imatges. Ja pots posar-lo a prova.');
    }catch(e){if(id===token){busy=false;msg('No s’ha pogut entrenar. Revisa les imatges i torna-ho a provar.');console.error(e)}}
  }
  function testId(truth){
    if(v.step===20){
      if(v.topic!==7)return null;
      const candidates=[[16,21,22,23],[24,25,26],[27,28]][truth];
      return -1-candidates[active().tests.filter(t=>t[0]===truth).length%candidates.length];
    }
    return truth*42+30+v.hands.tests.filter(t=>t[0]===truth).length%12;
  }
  async function evaluate(record=false,truth=null){
    if(busy){
      if(record)msg('Espera un moment i torna a indicar la classe real.');
      return;
    }
    const a=active(),w=weights.get(a),id=token;
    if(!w)return msg('Entrena el model abans de provar-lo.');
    const input=snap();
    if(input==null)return msg('Carrega una imatge de prova o activa la càmera.');
    if(record&&a.groups.some(g=>g.includes(input)))return msg('Aquesta imatge ja s’ha utilitzat per aprendre. Tria’n una de nova.');
    busy=true;
    try{
      const scores=await E.classify(input,w);
      if(id!==token)return;
      last=scores;busy=false;
      const pred=ML.winner(scores);
      if(record){
        if(a.tests.length<100)a.tests.push([truth,pred]);
        if(v.step===17&&a.tests.length>=10)v.done[16]=true;
        if(v.step===20&&[0,1,2].every(c=>a.tests.some(t=>t[0]===c)))v.done[19]=true;
        render();msg('Realitat · '+labels()[truth]+' · Predicció · '+labels()[pred]+(pred===truth?' · Encert!':' · Error'));
      }else if($('liveScores'))$('liveScores').innerHTML=scoresView();
      return pred;
    }catch{if(id===token){busy=false;msg('No s’ha pogut llegir aquesta imatge.')}}
  }
  const scoresView=()=>last?scores(last,labels()):'';
  function matrix(){
    const tests=active().tests,hit=tests.filter(t=>t[0]===t[1]).length;
    return '<table class="neurTable"><thead><tr><th>Real ↓</th>'+labels().map(n=>'<th>'+esc(n)+'</th>').join('')+'</tr></thead><tbody>'+
      labels().map((name,i)=>'<tr><th>'+esc(name)+'</th>'+labels().map((_,j)=>{
        const n=tests.filter(t=>t[0]===i&&t[1]===j).length;
        return '<td class="'+(i===j?'hit':n?'miss':'')+'">'+n+'</td>';
      }).join('')+'</tr>').join('')+'</tbody></table><div class="formula">'+(tests.length?hit+' de '+tests.length+' encerts · '+pct(hit/tests.length):'Encara no hi ha proves')+'</div>';
  }
  function trialPanel(){
    const samples=v.step===17||v.topic===7;
    const prompt=v.step===17?'Proves fetes · '+active().tests.length+(active().tests.length<10?' de 10':' ✓'):'Classes provades · '+new Set(active().tests.map(t=>t[0])).size+' de 3';
    return '<strong>'+prompt+'</strong>'+(samples?'<p class="muted">Toca una foto per fer una prova. La màquina rep només els píxels. Després comparem la predicció amb l’etiqueta.</p><div class="sampleLine">'+labels().map((t,i)=>`<button id="imTrial${i}">${pic(testId(i),'Mostra nova')}<span>${esc(t)}</span></button>`).join('')+'</div>':'')+
      '<div id="liveScores">'+scoresView()+'</div>'+matrix();
  }
  function gameResult(a,b){return a===b?0:(a-b+3)%3===1?1:-1}
  function gamePanel(){
    const r=v.rounds.at(-1),wins=v.rounds.filter(([a,b])=>gameResult(a,b)>0).length,loss=v.rounds.filter(([a,b])=>gameResult(a,b)<0).length;
    return '<div class="formula">Tu '+wins+' · '+loss+' Màquina</div>'+
      (r?`<div class="duel">${cap(r[0]*42+30,'Tu · '+gestures[r[0]])}${cap(r[1]*42+30,'Màquina · '+gestures[r[1]])}</div><b>${['Guanya la màquina','Empat','Has guanyat!'][gameResult(...r)+1]}</b>`:'')+
      '<p id="countdown" role="status">La màquina tria abans de veure el teu gest.</p>';
  }
  async function play(hand){
    if(game||busy)return;
    if(hand!=null){if(stream)stop();current=42*hand+30+v.rounds.length%12}
    if(snap()==null)return msg('Activa la càmera o tria una imatge de mostra.');
    const id=token,computer=Math.floor(Math.random()*3);
    game=computer+1;
    for(let i=3;i>0;i--){
      if(id!==token)return;
      $('countdown').textContent=i+'…';await new Promise(r=>setTimeout(r,700));
    }
    if(id!==token)return;
    const choice=await evaluate();
    if(id!==token)return;
    game=null;
    if(choice==null)return;
    v.rounds.push([choice,computer]);v.rounds=v.rounds.slice(-100);
    v.done[17]=true;render();
  }
  function late(){
    const k=v.step,a=active(),trained=weights.has(a),has=a.groups.every(g=>g.length>0);
    const load=action('preset',k<19?'Mostres de gestos':'Mostres de fruites');
    const capture=()=>cameraPanel()+trainingPanel();
    let h,b,q,f,hint,controls='',scene='';
    const set=(...args)=>{[h,b,q,f,hint]=args};
    const trainButton=()=>action('imTrain',a.trained?'Recupera el model':'Entrena el model',true);
    if(k===14){
      set('Preparem la càmera','Ara classificarem gestos. Pots utilitzar la càmera o imatges de mans creades per ordinador. Totes les operacions es fan al dispositiu.','Tria com vols fer la pràctica. Evita mostrar cares i persones al fons.','Pots aturar la càmera quan vulguis. Si deses un projecte amb captures, contindrà còpies reduïdes de les fotos.','Les mostres permeten completar tot el recorregut sense cap permís de càmera.');
      scene=cameraPanel()+'<div class="threePhotos">'+gestures.map((n,i)=>cap(i*42,n)).join('')+'</div>';
      controls=action('demo','Continua amb les mostres',true);
    }
    if(k===15){
      set('Recollim exemples','Necessitem pedra, paper i tisores. Mantén un fons semblant per a totes tres classes. Canvia una mica l’angle, la posició i la distància de la mà.','Tria una classe i captura fins a 30 fotos per gest, o carrega la col·lecció de mostra.','Tenim exemples de tots els gestos. Ara cal revisar que cada imatge tingui l’etiqueta correcta.','Amb les mostres tens 30 imatges de cada gest. Si les fas tu, comença amb tres per classe i procura arribar a 30.');
      scene=capture();controls=load+mainBtn('Revisa la col·lecció');
    }
    if(k===16){
      set('Netegem les dades','Mira les miniatures de cada classe. Toca una foto per eliminar-la si està mal etiquetada o no es veu bé. Revisa les tres classes.','Comprova que els noms coincideixen amb els gestos.','Ja tenim un conjunt revisat. Eliminar un exemple incorrecte pot ser més útil que afegir moltes còpies del mateix.','Si falta alguna classe, torna a recollir exemples. La col·lecció de mostra es pot recuperar.');
      scene=gallery()+'<p class="muted">Toca una miniatura per eliminar-la.</p>';controls=mainBtn('He revisat les fotos')+action('returnCapture','Torna a les captures')+load;
    }
    if(k===17||k===20){
      if(k===17)set('Una xarxa que ja sap mirar','MobileNet és una xarxa que ja ha après a detectar pistes visuals. Aprofitem aquestes pistes i entrenem una nova capa per als tres gestos. Això és <b>aprenentatge per transferència</b>.','Entrena i fes deu proves. Toca una mostra nova o indica quin gest estàs fent a la càmera.','Compara la resposta amb el gest real. Les imatges de prova són diferents de les d’entrenament. Els resultats amb mans reals poden variar.','Cada clic en una mostra fa una prova. Prova les tres classes. Amb càmera, indica el gest real encara que la màquina digui una altra cosa.');
      else set('Llegim la matriu de confusió','Cada fila és la classe real. Cada columna és la predicció. La casella on coincideixen indica encerts. Les altres mostren quines classes es confonen.','Fes almenys una prova nova de cada classe. Busca els errors fora de la diagonal.','La precisió global de la prova es calcula dividint els encerts pel total de proves. Quina classe milloraries amb més mostres?','Amb un objecte propi, carrega una foto nova o activa la càmera i després indica la classe real.');
      scene=trained?trialPanel():countList();
      if(k===17&&!has)q='Prem «Mostres de gestos» per començar amb 30 imatges de cada gest. També pots preparar les teves.';
      if(k===17&&!trained)scene='<p><b>1. Busquem pistes.</b> MobileNet converteix la foto en 256 nombres que descriuen detalls com ara contorns i textures.</p><p><b>2. Aprenem els noms.</b> La capa nova aprèn quines combinacions d’aquests nombres corresponen a cada gest.</p><div class="stack tight">'+scene+'</div>';
      if(has&&!trained)q='Prem el botó per entrenar la capa que aprendrà a distingir les tres classes.';
      if(k===17&&trained){
        b='Cada prova fa una pregunta al model. Les barres mostren la seva resposta. La taula suma els encerts en verd i els errors en vermell.';
        q='Fes deu proves. Alterna els tres gestos i mira quina casella canvia cada vegada.';
      }
      controls=!has?load:!trained?trainButton():cameraPanel()+((stream||typeof current==='string')?'<b>Què hi ha realment a la imatge?</b>'+choice(labels().map(esc),'real'):'')+action('clearTests','Reinicia la prova');
      if(!has)controls+=action('goTrain','Prepara els exemples');
      if(trained&&a.tests.length>=100){stop();controls='<small>Has arribat a 100 proves.</small>'+action('clearTests','Reinicia la prova')}
    }
    if(k===18){
      set('Pedra, paper o tisores?','La màquina tria a l’atzar abans de veure el teu gest. El model que acabes d’entrenar interpreta la teva jugada.','Tria una mostra o posa la mà davant la càmera durant el compte enrere.','El marcador utilitza el gest que ha reconegut el model. Si ha interpretat malament la mà, revisa els exemples.','Pedra guanya tisores, tisores guanya paper i paper guanya pedra. Les imatges del marcador representen els gestos reconeguts.');
      scene=gamePanel()+(trained?cameraPanel():'');
      controls=!has?load:!trained?trainButton():choice(gestures,'throw')+mainBtn('Juga amb la imatge actual');
    }
    if(k===19){
      set('Construeix un classificador','Tria una aplicació de tecnologia o inventa’n una. Defineix tres classes i afegeix exemples. Reserva altres imatges per avaluar el resultat.','Recull tres o més imatges per grup i entrena la xarxa.','Ara comprova si el model pot reconèixer exemples diferents. Una puntuació alta amb fotos conegudes pot enganyar.','Pots provar la fruiteria amb les fotos incloses. Si tries una altra activitat, fes servir la càmera o carrega fotos del teu dispositiu.');
      scene=capture();
      controls=select('topic','Repte',topics,v.topic)+v.labels.map((t,i)=>`<label class="field">Classe ${letter(i)}<input type="text" id="custom${i}" value="${esc(t)}" maxlength="28"></label>`).join('')+
        (v.topic===7?load:'')+action('imTrain','Entrena el model',true)+gallery();
    }
    if(k===21){
      set('Podem confiar-hi sempre?','Un error de classificació pot afectar persones. Pensa què podria passar, qui en seria responsable i com reduiries el risc.','Respon amb les teves paraules. El disquet et permet desar les reflexions.','Has convertit imatges en dades, entrenat dos tipus de model i comprovat els límits de les prediccions. Les reflexions queden al projecte perquè les puguis comentar a classe.','Pensa en les imatges que falten al conjunt, en el permís de les persones i en què faries si la predicció fos errònia.');
      scene='<div class="visEthics">'+['Què podria passar si un cotxe confon dos senyals?','Quins exemples afegiries si el model només funciona amb molta llum?','Per què cal revisar un error de reconeixement facial?','Què hauries de fer abans d’utilitzar fotos d’altres persones?'].map((q,i)=>`<label class="field">${q}<textarea id="ethic${i}" maxlength="1200" rows="2">${esc(v.reflections[i])}</textarea></label>`).join('')+'</div>';
      controls=mainBtn('Acaba la pràctica');
    }
    return {h,b,q,f,hint,scene,controls};
  }
  function bindLate(){
    const k=v.step,a=active();
    clearInterval(liveTimer);
    if(stream&&$('imCam')){
      $('imCam').srcObject=stream;
      if(k===17||k===20)liveTimer=setInterval(()=>{if(!busy&&$('imCam')?.readyState>=2)void evaluate()},550);
    }
    on('camSwitch',camera);on('demo',()=>{stop();v.source='samples';finish()});
    function confirmReplace(fn){
      if(!a.groups.some(g=>g.length))return fn();
      help(title('reset','Substitueix les mostres?')+'<p>Es reemplaçaran les fotos i els resultats d’aquesta activitat.</p><div class="row answers">'+action('cancelChange','Cancel·la')+action('confirmChange','Substitueix',true)+'</div>');
      const close=()=>document.querySelector('dialog').close();
      on('cancelChange',()=>{close();render()});on('confirmChange',()=>{close();fn()});
    }
    on('preset',()=>confirmReplace(()=>{
      stop();if(k>=19){v.topic=7;v.labels=[...sets[7]]}addSamples();
    }));
    on('imOpen',()=>$('imFile').click());
    on('imFile',async e=>{
      const file=e.target.files[0];if(!file)return;
      stop();const id=token;
      try{
        const bmp=await createImageBitmap(file);
        if(id===token){current=E.frame(bmp).toDataURL('image/jpeg',.86);render()}
        bmp.close();
      }catch{msg('No hem pogut obrir aquesta foto.')}
    },'change');
    on('goTrain',()=>navigate(k===20?19:15));
    on('returnCapture',()=>navigate(15));
    on('imTrain',()=>{
      if(k===19&&new Set(v.labels.map(t=>t.toLowerCase().trim()).filter(Boolean)).size!==3)return msg('Escriu tres noms de classe diferents.');
      if(k===19&&counts().some(n=>n<3))return msg('Afegeix almenys tres imatges per classe.');
      learn();
    });
    on('clearTests',()=>{a.tests=[];v.done[k-1]=false;last=null;render()});
    on('topic',e=>{
      const id=+e.target.value;
      confirmReplace(()=>{stop();invalidate();v.topic=id;v.labels=[...sets[id]];v.project=makeLab();render()});
    },'change');
    if($('topic'))$('topic').value=v.topic;
    for(let i=0;i<3;i++){
      $('imClass'+i)?.classList.toggle('active',i===activeClass);
      on('imClass'+i,()=>{activeClass=reviewClass=i;render()});
      on('custom'+i,e=>{
        v.labels[i]=e.target.value;
        const label=v.labels[i]||'Classe '+letter(i),el=$('imClass'+i);
        el.textContent=el.title=label;el.setAttribute('aria-label',label);
        $('imCount').innerHTML=countList();
        v.done[18]=false;
        if($('visNext')){$('visNext').remove();$('fruitLesson').querySelector('.explanation')?.remove()}
      },'input');
      on('real'+i,()=>evaluate(true,i));
      on('imTrial'+i,()=>{if(busy)return;stop();current=testId(i);evaluate(true,i)});
      on('throw'+i,()=>play(i));
    }
    updateGallery();
    for(let i=0;i<4;i++)on('ethic'+i,e=>{v.reflections[i]=e.target.value},'input');
    const button=$('imCapture');
    if(button){
      button.onpointerdown=e=>{
        if(e.button!==0||busy)return;
        button.setPointerCapture(e.pointerId);capture();
        if(stream&&counts()[activeClass]<30)holdTimer=setTimeout(()=>{captureTimer=setInterval(capture,250)},300);
      };
      button.onpointerup=button.onpointercancel=button.onlostpointercapture=clearCapture;
      button.onclick=e=>{if(e.detail===0)capture()};
    }
    on('visAct',()=>{
      if(k===18)return play(null);
      if(k===21&&v.reflections.some(t=>!t.trim()))return msg('Completa les quatre reflexions.');
      if(k===15&&counts().some(n=>n<3))return msg('Falten exemples. Fes almenys tres captures per classe o utilitza les mostres.');
      if(k===16&&counts().some(n=>!n))return msg('Hi ha una classe buida. Torna a les captures.');
      finish();
    });
  }
  function showHelp(){
    help(title('book','Com veu una màquina?')+
      '<p>Els primers tres blocs comparen els colors mitjans de 64 zones. La distància és l’arrel de la mitjana de les diferències RGB al quadrat, dividida per 255. Les barres comparen les opcions entre si.</p>'+
      '<h3>Una xarxa que ja ha après</h3><p>Als blocs 4 i 5, MobileNet obté 256 característiques per imatge. Entrenem una capa nova durant 80 voltes. El model funciona localment. Les fotos reals poden donar resultats diferents de les mostres sintètiques.</p>'+
      '<h3>Privacitat</h3><p>La càmera només s’activa quan ho demanes. Desa el projecte abans de sortir. Les fotos que hi afegeixis quedaran incloses al fitxer. El quadern només registra els resultats de les pràctiques d’imatges.</p>'+
      '<h3>Recursos</h3><p>Fotografies de <a href="https://github.com/fruits-360/fruits-360-100x100" target="_blank" rel="noopener">Fruits-360</a>, Horea Mureșan i Mihai Oltean (CC BY-SA 4.0). Gestos sintètics de <a href="https://laurencemoroney.com/datasets.html" target="_blank" rel="noopener">Laurence Moroney</a> (CC BY 2.0), reduïts a 128 × 128. TensorFlow.js i MobileNet, Google (Apache 2.0).</p>');
  }
  function render(){
    clearCapture();
    if(!ready){
      $('fruitLesson').innerHTML='<p>Preparem les imatges…</p>';
      E.ready.then(()=>{ready=true;if(isHere())render()}).catch(()=>toast('No s’han pogut llegir les mostres.'));return;
    }
    const k=v.step,earlyMode=k<=13,c=earlyMode?early():late(),complete=v.done[k-1];
    const b=starts.findLastIndex(i=>i<=k);
    const keep=[1,3,4,11,12,13,14,15,16,17,18,19,20].includes(k);
    const ok=typeof c.f==='function'?c.f():c.f;
    $('fruitLesson').innerHTML=`<div class="fruitHeading"><h1>Com veu una màquina?</h1>
      <div class="fruitProgress"><div class="row"><span>Pas ${k} de 21</span><span>${blocks[b]}</span></div>
      <div class="steps">${v.done.map((d,i)=>'<i class="'+(k===i+1?'present':d?'past':'')+'"></i>').join('')}</div></div></div>
      <nav class="nnNav" aria-label="Blocs">${blocks.map((t,i)=>btn('imBlock'+i,'',(i+1)+'. '+t,t,i===b?'active':'')).join('')}${btn('imInfo','book','Guia')}</nav>
      <div class="fruitDesk"><div class="fruitBoard"><div class="boardTitle">${icon(k<=4?'grid':k<=13?'data':'probe')}${['Imatge digital','Exemples i patrons','Prova controlada','Pedra, paper i tisores','Projecte personal'][b]}</div>
      <div id="imScene">${c.scene||''}</div></div>
      <div class="fruitText"><h2>${c.h}</h2>${complete?'':'<p>'+c.b+'</p>'}
      ${complete&&!keep?'':`<div class="fruitTask">${complete?'':'<b>'+c.q+'</b>'}${c.controls}
        <details><summary>Necessito una pista</summary><p>${c.hint}</p></details></div>`}
      <p class="visStatus" id="visStatus" role="status"></p>
      ${complete?`<div class="explanation"><strong>${icon('bulb')}${k===21?'Pràctica acabada':'Què hem descobert?'}</strong><p>${ok}</p></div>${action('visNext',k===21?'Ves a Experimenta':'Continua',true)}`:''}</div></div>
      <div class="fruitFoot">${k>1?btn('visPrev','prev','Enrere'):'<span></span>'}<small>Bloc ${b+1} de 5 · ${blocks[b]}</small>${btn('imRepeat','reset','Repeteix el pas','','plain')}</div>`;
    if(earlyMode)bindEarly(c);else bindLate();
    starts.forEach((n,i)=>on('imBlock'+i,()=>navigate(n)));
    on('imInfo',showHelp);on('visPrev',()=>navigate(k-1));
    if(complete&&Number($('fruitLesson').dataset.practice)===k){
      const button=$('visNext');
      button.textContent=button.title='Comprova la pràctica';button.setAttribute('aria-label',button.title);
      on('visNext',()=>{$('verifyPart').click();$('assignment').scrollIntoView()});
    }else on('visNext',()=>{if(k===21)$('basic').click();else{if(k===1&&!v.done[1])pickPixel(27);navigate(k+1)}});
    Notebook.guideRendered(k===21?'visNext':null);
    on('imRepeat',()=>{
      stop();v.done[k-1]=false;
      if(k===5)v.sorted=[];if(k===10)v.variety=false;if(k===11)v.back=0;if(k===13){v.extra=false;v.cutoff=defaults().cutoff}
      if(k===2)pickPixel(27);if(k===4)v.resolution=8;if(k===12)v.move=defaults().move;
      if(k===17||k===20)active().tests=[];
      render();
    });
  }
  window.addEventListener('pagehide',stop);
  return {render,stop,save,restore,showHelp,validate,defaults,progress:v=>v.done};
})();
