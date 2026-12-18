'use strict';
const RegressionLesson=(()=>{
  const rows=Experiments.initial(3).rows;
  const days=['Dilluns','Dimarts','Dimecres','Dijous'];
  const blocks=['Predir','Dibuixar','Entrenar','Comprovar','Confiar-hi?'],starts=[1,5,9,14,18];
  const tasks=[
    ['Calefacció','Temperatura (°C)','Consum (kWh)',rows,[[12,24],[18,16]]],
    ['Placa solar','Hores de sol (h)','Energia (Wh)',[[1,44],[2,86],[4,167],[5,220],[7,295]],[[3,126],[6,255]]],
    ['Frenada d’una bicicleta','Velocitat (km/h)','Distància (m)',[[5,0.4],[10,1.7],[15,3.8],[20,6.6],[25,10.5]],[[12,2.4],[22,8.1]]],
    ['Autonomia d’una bateria','Càrrega (%)','Durada (min)',[[10,31],[30,94],[50,148],[70,215],[90,269]],[[40,119],[80,245]]],
    ['Creixement d’una planta','Temps (dies)','Alçada (cm)',[[2,2],[4,3],[6,5],[8,8],[10,12]],[[5,4],[9,10]]],
    ['Consum d’aigua','Temps de dutxa (min)','Aigua (L)',[[2,15],[4,33],[6,48],[8,63],[10,81]],[[3,24],[7,57]]]
  ];
  const cases=[['És una poma o una pera?',0],['Quant pesa la fruita?',1],['Quants kWh gastarem demà?',1],['El gest és pedra, paper o tisores?',0]];
  const defaults=()=>({step:1,done:Array(21).fill(false),temp:10,cold:false,warm:false,guess:20,sorted:[],axis:0,placed:0,x:0,y:0,
    ends:[20,20],touched:false,errorRow:1,intercept:32,drop:.8,probe:10,outside:20,bad:25,curve:0,seen:0,choice:-1,topic:0,stage:0,plotted:false,degree:1,note:''});
  let v=defaults(),timer=null,candidate=null,selection=null,drag=null;
  const save=()=>structuredClone(v);
  function validate(o){
    const num=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
    const int=(x,a,b)=>Number.isInteger(x)&&num(x,a,b);
    return o&&int(o.step,1,21)&&Array.isArray(o.done)&&o.done.length===21&&o.done.every(b=>typeof b==='boolean')&&
      ['cold','warm','touched','plotted'].every(k=>typeof o[k]==='boolean')&&int(o.temp,0,20)&&num(o.guess,0,40)&&
      Array.isArray(o.sorted)&&o.sorted.length<=4&&o.sorted.every(i=>int(i,0,3))&&new Set(o.sorted).size===o.sorted.length&&
      int(o.axis,0,2)&&int(o.placed,0,4)&&int(o.x,0,25)&&int(o.y,0,40)&&Array.isArray(o.ends)&&o.ends.length===2&&o.ends.every(n=>num(n,0,40))&&
      int(o.errorRow,0,3)&&num(o.intercept,30,40)&&num(o.drop,0,1.5)&&num(o.probe,5,20)&&num(o.outside,5,40)&&
      int(o.bad,25,60)&&int(o.curve,0,1)&&int(o.seen,0,3)&&int(o.choice,-1,2)&&int(o.topic,0,tasks.length-1)&&int(o.stage,0,4)&&
      [1,2].includes(o.degree)&&typeof o.note==='string'&&o.note.length<=1200;
  }
  function stop(){clearInterval(timer);timer=null;candidate=selection=drag=null}
  function restore(o){if(!validate(o))throw Error('Projecte de regressió incorrecte');stop();v=structuredClone(o)}
  const done=()=>v.done[v.step-1];
  function move(n){
    stop();v.step=n;
    if(n===7&&v.placed<=1){v.placed=1;v.x=v.y=0}
    render();
    if(innerWidth<781)$('fruitLesson').scrollIntoView();
  }
  function finish(){v.done[v.step-1]=true;render()}
  function message(t){$('rgRetry').textContent=t}
  function repeat(){
    const k=v.step,d=defaults();
    stop();v.done[k-1]=false;
    const keys={1:['temp','cold','warm'],4:['sorted'],5:['axis'],6:['placed','x','y'],7:['x','y'],9:['ends','touched'],11:['touched'],13:['intercept','drop'],16:['probe'],17:['outside'],18:['bad'],19:['curve','seen'],20:['choice'],21:['stage']};
    for(const key of keys[k]||[])v[key]=d[key];
    if(k===7)v.placed=1;
    if(k===21)v.plotted=false;
    render();
  }
  const act=(t,id='rgAct')=>btn(id,'',t,t,'primary');
  const group=(a,id='rgPick',active=-1)=>'<div class="nnGroup">'+a.map((t,i)=>btn(id+i,'',t,t,i===active?'active':'')).join('')+'</div>';
  const slide=(id,t,min,max,step=1,unit='')=>range('rg'+id,t,v[id],min,max,step,unit);
  const number=(x,d=2)=>fmt(Math.abs(x)<1e-8?0:x,d);
  const chip=(label,t,kind='')=>'<div class="rgMetric '+kind+'"><small>'+label+'</small><strong>'+t+'</strong></div>';
  const metrics=(...m)=>'<div class="rgMetrics">'+m.join('')+'</div>';
  const explain=(lines,title='Per què?')=>'<details class="rgWhy"><summary>'+title+'</summary>'+lines.map((l,i)=>'<div style="--i:'+i+'">'+l+'</div>').join('')+'</details>';
  const table=(headers,data)=>'<table class="rgTable"><thead><tr>'+headers.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+data.map(row=>'<tr>'+row.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const dataTable=()=>table(['Dia','Exterior','Consum'],rows.map(([x,y],i)=>[days[i],x+' °C',y+' kWh']));
  const fit=(data,d=1)=>{const a=Experiments.fit(data,d);return x=>a.reduce((s,n,i)=>s+n*x**i,0)};
  const mse=(data,f)=>data.reduce((s,[x,y])=>s+(y-f(x))**2,0)/data.length;
  const best=fit(rows);
  const manual=x=>v.ends[0]+(v.ends[1]-v.ends[0])*x/25;
  const pred=(x,f=best)=>number(f(x))+' kWh';
  const why=x=>explain(['Temperatura exterior · '+number(x)+' °C','37,5 − 1,2 × '+number(x),'37,5 − '+number(1.2*x),'<b>'+pred(x)+'</b>']);
  function school(){
    const heat=1-v.temp/20,level=80+heat*110;
    return `<svg viewBox="0 0 540 325" role="img" aria-label="Institut a ${v.temp} graus. Intensitat de calefacció del ${100-v.temp*5} per cent.">
      <defs><linearGradient id="rgSky" x2="0" y2="1"><stop stop-color="#203556"/><stop offset="1" stop-color="${heat>.55?'#6994ba':'#e6a970'}"/></linearGradient>
      <linearGradient id="rgGlass" x2="0" y2="1"><stop stop-color="#ffce71"/><stop offset="1" stop-color="#ff8143"/></linearGradient></defs>
      <rect x="3" y="5" width="534" height="305" rx="20" fill="url(#rgSky)"/>
      <circle cx="430" cy="${60+60*heat}" r="39" fill="#ffce68" opacity=".23"/><circle cx="430" cy="${60+60*heat}" r="27" fill="#ffe797"/>
      <path d="M92 238L195 107 240 160 318 84 445 205 537 139V278H92Z" fill="#435f79"/>
      <path d="M270 136L318 84 370 135 333 122 313 139 300 119Z" fill="#daefff" opacity="${heat}"/>
      <rect x="3" y="253" width="534" height="58" rx="14" fill="#213a48"/>
      <g fill="#17544e" stroke="#36796e" stroke-width="2">${[127,480,507].map((x,i)=>`<path transform="translate(${x} ${266+i*6})" d="M0 -106L-24 -55H-14L-32 -11H32L14 -55H24Z"/>`).join('')}</g>
      <path fill="#ccdbe2" d="M155 131H450V266H155Z"/><path fill="#738ca6" d="M149 124H457V135H149ZM152 195H455V202H152Z"/>
      ${[0,1].map(r=>[0,1,2,3,4,5].map(i=>`<g transform="translate(${167+i*47} ${146+r*65})"><rect width="37" height="38" rx="3" fill="#213c52"/><rect x="2" y="2" width="33" height="34" fill="url(#rgGlass)" opacity="${heat}"/><path d="M18 0V38M0 13H37" stroke="#385169" stroke-width="2"/></g>`).join('')).join('')}
      <path fill="#426286" d="M255 106H351V266H255Z"/><rect x="269" y="206" width="68" height="60" fill="#182939"/><path d="M303 206V266" stroke="#7394ac" stroke-width="3"/>
      <text x="303" y="132" text-anchor="middle" fill="white" font-size="16" font-weight="700">INSTITUT</text>
      <circle cx="303" cy="167" r="20" fill="#f2f6fa"/><path d="M303 151V167L315 174" fill="none" stroke="#364967" stroke-width="3"/>
      <rect x="18" y="24" width="83" height="218" rx="14" fill="#122237"/>
      <text x="60" y="56" fill="white" font-size="22" text-anchor="middle">${v.temp} °C</text>
      <path d="M53 79V209" stroke="#526982" stroke-width="20" stroke-linecap="round"/><path d="M53 ${level}V213" stroke="#ff8769" stroke-width="11"/><circle cx="53" cy="211" r="14" fill="#ff8769"/>
      ${[0,1,2,3,4].map(i=>`<path d="M69 ${80+i*27.5}h10" stroke="white" stroke-width="2"/>`).join('')}
      <g transform="translate(144 276)">${Array.from({length:20},(_,i)=>`<rect x="${i*16}" width="12" height="22" rx="3" fill="${i<20-v.temp?'#ffa455':'#435766'}"/>`).join('')}</g>
      </svg>`+metrics(chip('Temperatura exterior',v.temp+' °C'),chip('Radiadors',v.temp===20?'Apagats':heat>.65?'Molt calents':heat>.3?'Calents':'Tebis','warm'))+
      '<small>Les barres indiquen la intensitat de la calefacció en aquesta simulació.</small>';
  }
  const colors=['#4ce6b4','#ffae62','#c5a5ff'];
  function graph({data=rows,lines=[],maxX=25,maxY=40,minY=0,xName='Temperatura (°C)',yName='Consum (kWh)',guides=false,point=null,residuals=[],handles=false,tests=[],zone=false,axes=2,annotate=false,choices=[]}={}){
    const X=x=>62+445*x/maxX,Y=y=>317-260*(y-minY)/(maxY-minY);
    const line=(x,y,u,w,c,extra='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${w}" stroke="${c}" stroke-width="2" ${extra}/>`;
    const label=(x,y,t,anchor='middle',c='#c1d0e4')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}">${t}</text>`;
    const dot=(x,y,c,r=6)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${c}" stroke="#101c2a" stroke-width="2"/>`;
    let g='<defs><clipPath id="rgClip"><rect x="62" y="56" width="445" height="262"/></clipPath></defs>';
    if(zone)g+='<rect x="'+X(5)+'" y="57" width="'+(X(20)-X(5))+'" height="260" fill="#4ce6b41a"/>'+label((X(20)+X(5))/2,46,'Dades conegudes','middle',colors[0]);
    const nx=maxX===40?8:maxX===20?4:5,ny=minY===-10?(maxY+10)/10:4;
    for(let i=0;i<=nx;i++){
      const n=maxX*i/nx,x=X(n);
      g+=line(x,57,x,317,'#2c4156')+label(x,340,number(n,1));
    }
    for(let i=0;i<=ny;i++){
      const n=minY+(maxY-minY)*i/ny,y=Y(n);
      g+=line(62,y,507,y,'#2c4156')+label(50,y+6,number(n,1),'end');
    }
    g+=line(62,Y(0),516,Y(0),'#adc4db',v.step===5?'class="rgTrace"':'')+line(62,321,62,50,'#adc4db',v.step===5?'class="rgTrace rgDelay"':'')+
       label(62,21,axes===2?yName:'Eix vertical · ?', 'start','#ffc078')+label(507,371,axes?xName:'Eix horitzontal · ?','end','#81c9ff');
    g+='<g clip-path="url(#rgClip)">';
    for(const [f,c,dash] of lines){
      const pts=Array.from({length:161},(_,i)=>{const x=maxX*i/160;return X(x)+','+Y(f(x))}).join(' ');
      g+='<polyline points="'+pts+'" fill="none" stroke="'+c+'" stroke-width="3.5" '+(dash?'stroke-dasharray="7 6"':'')+'/>';
    }
    g+='</g>';
    if(guides)g+=line(X(v.x),Y(0),X(v.x),57,'#84cbff','stroke-dasharray="6 5"')+line(62,Y(v.y),507,Y(v.y),'#ffc078','stroke-dasharray="6 5"')+dot(v.x,v.y,'#fff',8);
    if(point){
      const [x,y]=point;
      g+=line(X(x),Y(0),X(x),Y(y),'#ffc078',v.step===14?'class="rgTrace"':'')+line(X(x),Y(y),62,Y(y),'#ffc078',v.step===14?'class="rgTrace rgDelay"':'')+dot(x,y,colors[1],8);
      g+='<g class="rgLabel">'+label(X(x)+(x>maxX*.67?-10:11),Y(y)+(y>maxY*.75?26:-13),number(x)+' → '+number(y),x>maxX*.67?'end':'start','#ffd296')+'</g>';
    }
    data.forEach(([x,y],i)=>{g+=dot(x,y,'#76bbff',7);if(annotate)g+=label(X(x)+11,Y(y)-10,days[i].slice(0,2)+'.','start')});
    for(const [x,y] of residuals){
      const z=lines[0][0](x);
      if(Math.abs(y-z)>.00001)g+=line(X(x),Y(y),X(x),Y(z),'#ff7786','style="stroke-width:5" stroke-linecap="round"');
    }
    choices.forEach(([x,y],i)=>{
      g+='<g class="rgLabel">'+line(62,Y(y),X(x),Y(y),'#d0dbf1','stroke-dasharray="4 6"')+line(X(x),Y(0),X(x),Y(y),'#d0dbf1','stroke-dasharray="4 6"')+
        dot(x,y,colors[i],9)+label(X(x)+15,Y(y)-10,letter(i),'start',colors[i])+'</g>';
    });
    tests.forEach(([x,y])=>{g+=`<rect x="${X(x)-6}" y="${Y(y)-6}" width="12" height="12" fill="#ffce7e" stroke="#101c2a" stroke-width="2"/>`});
    if(handles)g+=v.ends.map((y,i)=>`<circle data-end="${i}" cx="${X(i*25)}" cy="${Y(y)}" r="13" fill="#132839" stroke="#4ce6b4" stroke-width="4"/>`).join('');
    return '<svg class="rgGraph" viewBox="0 0 540 384" role="img" aria-label="Gràfic de '+yName+' en funció de '+xName+'">'+g+'</svg>';
  }
  const curveRows=[[0,2],[2,5],[4,9],[6,19],[8,34],[10,51]];
  const noisy=[[0,5],[2,10],[4,8],[6,24],[8,31],[10,58]],held=[[1,6],[3,8],[5,16],[7,28],[9,45]];
  const joinDots=x=>{const i=Math.min(4,Math.floor(x/2));return noisy[i][1]+(x-2*i)*(noisy[i+1][1]-noisy[i][1])/2};
  const models=[fit(noisy),fit(noisy,2),joinDots],types=['Recta','Corba','Punt a punt'];
  const trialModel=()=>fit(tasks[v.topic][3],v.degree);
  function challenge(){
    const [name,input,output,train,test]=tasks[v.topic],all=train.concat(test),f=trialModel();
    const placing=v.stage===1&&!v.plotted;
    const choices=train.slice(0,3);
    const plot=graph({data:placing?[]:train,choices:placing?choices:[],maxX:Math.ceil(Math.max(...all.map(r=>r[0]))/5)*5,maxY:4*Math.ceil(Math.max(...all.map(r=>r[1]))/4),
      lines:v.stage>=2?[[f,colors[0]]]:[],tests:v.stage>=4?test:[],xName:input,yName:output});
    if(v.stage===0)return '<h3>'+name+'</h3>'+table([input,output],train.map(r=>r.map(n=>number(n))))+'<p>Tenim '+train.length+' mesures per aprendre. Hem reservat dues mesures més per a la prova.</p>';
    let detail='';
    if(placing)return plot+table([input,output],[train[v.topic%3].map(n=>number(n))]);
    if(v.stage===1)detail='Cada punt blau correspon a una de les mesures.';
    if(v.stage===2)detail='El model ha après amb els punts blaus. Ara provarem '+test.map(r=>number(r[0])).join(' i ')+'.';
    if(v.stage>=3)detail=table([input,'Predicció',...(v.stage===4?['Real','Error absolut']:[])],test.map(([x,y])=>[number(x),number(f(x)),...(v.stage===4?[number(y),number(Math.abs(y-f(x)))]:[])]));
    if(v.stage===4)detail+='<small>Els quadrats taronja són les mesures de prova. L’error absolut és la distància entre la predicció i la mesura real, en les unitats de la sortida.</small>';
    if(v.stage>=3)detail+=explain(test.map(([x,y])=>{
      const terms=Experiments.fit(train,v.degree).map((a,i)=>(a<0?' − ':i?' + ':'')+number(Math.abs(a),5)+(i?' × '+number(x)+(i===2?'²':''):'')).join('');
      return terms+' ≈ '+number(f(x))+(v.stage===4?' · Distància fins a '+number(y)+' ≈ '+number(Math.abs(y-f(x))):'');
    }).concat('Els valors de la fórmula es mostren arrodonits.'),'Com ha fet les prediccions?');
    return plot+detail;
  }
  function board(){
    const k=v.step,ok=done(),base=[[best,colors[0]]];
    if(k===1)return school();
    if(k===2||k===3)return dataTable()+(k===3?metrics(chip('Divendres','12 °C'),chip('La teva predicció',number(v.guess)+' kWh','warm')):'<small>Dades simulades de quatre dies de classe.</small>');
    if(k===4||k===5){
      const items=k===4?cases:[['Consum · kWh',1],['Temperatura · °C',0]];
      const bins=k===4?['Classificació','Regressió']:['Horitzontal','Vertical'];
      const used=(a,i)=>k===4?v.sorted.includes(i):a[1]<v.axis;
      return (k===5?graph({data:[],axes:v.axis}):'')+
        '<div class="rgTags">'+items.map((a,i)=>used(a,i)?'':'<button draggable="true" data-tag="'+i+'" id="rgTag'+i+'">'+a[0]+'</button>').join('')+'</div>'+
        '<div class="rgBins">'+bins.map((t,i)=>'<button data-bin="'+i+'" id="rgBin'+i+'"><b>'+t+'</b>'+items.map((a,j)=>used(a,j)&&a[1]===i?'<small>'+a[0]+'</small>':'').join('')+'</button>').join('')+'</div>';
    }
    if(k<=8){
      const count=k===8?4:k===6?Number(ok):ok?4:v.placed;
      return graph({data:rows.slice(0,count),guides:k<8&&!ok,annotate:true})+
        (k<8?metrics(chip('Horitzontal',v.x+' °C'),chip('Vertical',v.y+' kWh','warm')):'<small>Cada punt blau és un dia. Llegeix-los d’esquerra a dreta.</small>');
    }
    if(k<=12){
      const f=k===12?(candidate??(ok?best:manual)):manual;
      const residuals=k===9?[]:k===10?[rows[v.errorRow]]:rows;
      let info='<small>Blau · mesures del comptador &nbsp; Verd · predicció de la recta</small>';
      if(k===10){
        const [x,y]=rows[v.errorRow];
        info=metrics(chip('Mesura',y+' kWh'),chip('Predicció',pred(x,f)),chip('Distància',number(Math.abs(y-f(x)))+' kWh','warm'))+
          explain([days[v.errorRow]+' · '+x+' °C',number(Math.max(y,f(x)))+' − '+number(Math.min(y,f(x)))+' = '+number(Math.abs(y-f(x)))+' kWh']);
      }
      if(k>=11){
        const err=mse(rows,f),manualError=mse(rows,manual);
        info=metrics(chip('La teva recta',number(manualError)+' kWh²'),k===12?chip(ok?'Mínim de la màquina':timer?'Provant una recta':'Màquina',timer||ok?number(err)+' kWh²':'—','warm'):chip('Error',err<=5?'Petit':err<=30?'Mitjà':'Gran',err<=5?'':'warm'))+
          explain(['Distàncies al quadrat',rows.map(([x,y])=>number(Math.abs(y-f(x)),1)+'²').join(' + '),'Suma · '+number(4*err)+' kWh²','Mitjana · '+number(4*err)+' ÷ 4 = '+number(err)+' kWh²'],'Com es calcula l’error?');
      }
      return graph({lines:[[f,colors[0]]],handles:!ok&&(k===9||k===11),residuals})+info;
    }
    if(k===13)return graph({lines:[[x=>v.intercept-v.drop*x,colors[0]],[best,colors[2],true]]})+
      metrics(chip('Consum estimat en kWh',number(v.intercept)+' − '+number(v.drop)+' × graus'))+'<small>La línia lila discontínua és la recta entrenada. La verda és la teva.</small>';
    if(k===15){
      const actual=24,e=Math.abs(best(12)-actual),student=v.done[2];
      return metrics(chip('Divendres','12 °C'),chip('Comptador',ok?'24 kWh':'?','warm'))+
        table(['Qui','Predicció','Error absolut'],[...(student?[['Tu',number(v.guess)+' kWh',ok?number(Math.abs(v.guess-actual))+' kWh':'?']]:[]),['Model',pred(12),ok?number(e)+' kWh':'?']])+
        (ok?explain(['Predicció · 23,1 kWh','Mesura · 24 kWh','Distància · 24 − 23,1 = 0,9 kWh']):'');
    }
    if(k<=17){
      const x=k===14?12:k===16?v.probe:v.outside,shown=k!==14||ok;
      return graph({lines:base,point:shown?[x,best(x)]:null,zone:k>=16,...(k===17?{maxX:40,minY:-10}:{})})+
        metrics(...(k===14&&v.done[2]?[chip('Tu',number(v.guess)+' kWh')]:[]),chip('Model a '+number(x)+' °C',shown?pred(x):'?',best(x)<0?'warn':'warm'))+(shown?why(x):'');
    }
    if(k===18){
      const altered=rows.map(([x,y])=>[x,x===10?v.bad:y]),f=fit(altered);
      return graph({data:altered,maxY:64,lines:[[best,colors[2],true],[f,colors[0]]],point:[12,f(12)]})+
        metrics(chip('Abans · 12 °C',pred(12)),chip('Ara · 12 °C',pred(12,f),'warm'))+
        '<small>La línia lila mostra el model original. La verda es torna a calcular cada vegada que mous el control.</small>';
    }
    const axes={xName:'Temps (dies)',yName:'Alçada (cm)',maxX:10,maxY:60,minY:-10};
    if(k===19){
      const f=fit(curveRows,v.curve+1);
      return graph({...axes,data:curveRows,lines:[[f,colors[v.curve]]]})+metrics(...[0,1].map(i=>chip(types[i]+' · error mitjà quadràtic',v.seen&(1<<i)?number(mse(curveRows,fit(curveRows,i+1)))+' cm²':'?',i?'warm':'')));
    }
    if(k===20){
      const show=v.choice<0||ok?[0,1,2]:[v.choice];
      return graph({...axes,data:noisy,tests:ok?held:[],lines:show.map(i=>[models[i],colors[i]])})+
        table(['Model','Error en aprendre','Error en la prova'],models.map((f,i)=>['<span style="color:'+colors[i]+'">'+types[i]+'</span>',number(mse(noisy,f)),ok?number(mse(held,f)):'?']))+
        '<small>Errors en cm². Els punts blaus són per aprendre.'+(ok?' Els quadrats taronja són la prova.':'')+'</small>';
    }
    return challenge();
  }
  const ends=()=>range('rgLeft','Extrem esquerre',v.ends[0],0,40,.5,' kWh')+range('rgRight','Extrem dret',v.ends[1],0,40,.5,' kWh');
  function page(){
    const k=v.step;
    let h,b,q,f,hint,controls='',answers=[],correct=null;
    const set=(...a)=>{[h,b,q,f,hint]=a};
    const quiz=(a,i)=>{answers=a;correct=i;controls=group(a)};
    switch(k){
      case 1:set('Demà farà 12 °C','L’institut vol saber quanta energia necessitarà demà per escalfar les aules. Imagina que volem mantenir la mateixa temperatura a dins tot el dia.','Porta el termòmetre a 0 °C i després a 20 °C. Quan treballen més els radiadors?','En aquesta simulació, com més fred fa a fora, més han de treballar els radiadors per mantenir les aules calentes.','Mou el control fins als dos extrems. Mira les barres taronges sota l’institut.');
        quiz(['A 0 °C','A 20 °C'],0);controls=slide('temp','Temperatura exterior',0,20,1,' °C')+controls;break;
      case 2:set('Què diu el comptador?','Cada dia anotem la temperatura exterior mitjana i l’energia consumida. Un quilowatt hora (kWh) és l’energia que utilitza un aparell d’1 kW encès durant una hora.','Quin dia vam gastar menys energia?','Dijous, amb 20 °C, vam gastar 14 kWh. A la taula, quan puja la temperatura, baixa el consum.','Busca el nombre més petit a l’última columna i llegeix el dia de la mateixa fila.');
        quiz(days,3);break;
      case 3:set('Ara et toca predir','Divendres esperem 12 °C. El comptador encara no ens pot dir el consum. Podem fer una estimació amb les dades dels altres dies.','Fes una aposta en kWh. La guardarem per comparar-la amb la de la màquina.','Has previst '+number(v.guess)+' kWh. Ho comprovarem al pas 15 amb una dada que encara no hem vist.','12 °C queda entre els 10 °C de dimarts i els 15 °C de dimecres. Mira els dos consums.');
        controls=slide('guess','La meva predicció',0,40,.1,' kWh')+act('Desa la meva predicció');break;
      case 4:set('Una categoria o un nombre?','Si volem un nom, com «poma», fem <b>classificació</b>. Si volem estimar una quantitat, com ara el pes, fem <b>regressió</b>. En tots dos casos fem prediccions.','Arrossega cada pregunta al seu grup. També pots tocar la pregunta i després el grup.','Predir els kWh de demà és una regressió. La resposta pot ser qualsevol quantitat dins d’un interval.','Imagina què respondries a cada pregunta. És el nom d’un grup o una mesura?');break;
      case 5:set('On va cada cosa?','Un gràfic és una manera de dibuixar la taula. A baix, d’esquerra a dreta, posem la dada que coneixem. Al costat, de baix a dalt, la que volem estimar.','Col·loca primer la temperatura a l’eix horitzontal i després el consum al vertical.','La temperatura és l’entrada del model. El consum és la sortida que volem predir. Cada eix té la seva unitat.','Toca una etiqueta i després el nom de l’eix. També les pots arrossegar.');break;
      case 6:case 7:{
        const n=k===6?0:Math.min(v.placed,3),[x,y]=rows[n];
        set(k===6?'El primer punt':'Dibuixa els altres dies',k===6?'Dilluns feia 5 °C i vam consumir 32 kWh. Primer busca el 5 a baix. Segueix la línia blava cap amunt fins a trobar el 32.':'Cada punt necessita dos nombres. Mou els controls o toca el gràfic per situar la creu.','Situa '+days[n].toLowerCase()+' · '+x+' °C i '+y+' kWh.',k===6?'El punt (5, 32) conté tota la informació de dilluns. Primer llegim la temperatura i després el consum.':'Ara tenim quatre punts. Cadascun representa una fila de la taula.','La línia blava marca la temperatura. La taronja marca el consum. El punt blanc indica on es creuen.');
        controls=slide('x','Temperatura',0,25,1,' °C')+slide('y','Consum',0,40,1,' kWh')+act('Col·loca el punt');break;
      }
      case 8:set('Cap on van els punts?','Imagina que camines d’esquerra a dreta pel gràfic. Això vol dir que cada vegada fa més calor a fora.','Quina tendència segueix el consum?','La tendència és descendent. Un dia més càlid acostuma a necessitar menys calefacció. Les mesures no han de formar una recta perfecta.','Compara el primer punt, ben amunt, amb l’últim.');
        quiz(['↗ Puja','→ Es manté','↘ Baixa'],2);break;
      case 9:set('Dibuixa la teva recta','Una recta ens permet estimar també els valors que falten entre els punts. Cada extrem es pot moure amunt i avall.','Arrossega els cercles verds o mou els dos controls. Intenta passar a prop dels quatre punts.','Acabes de construir un model. Per a cada temperatura, la teva recta proposa un consum. Ara mesurarem com de bé ho fa.','Comença amb l’extrem esquerre alt i el dret baix.');
        controls=ends()+act('Guarda la meva recta');break;
      case 10:{
        const [x,y]=rows[v.errorRow];
        set('Quant ens equivoquem?','El punt blau és el consum mesurat. El valor de la recta a la mateixa temperatura és la predicció. La separació vertical és l’error absolut.','Observa el segment vermell. Tria un altre dia per comparar els errors.','A '+x+' °C la recta diu '+pred(x,manual)+' i el comptador marca '+y+' kWh. La distància és '+number(Math.abs(y-manual(x)))+' kWh. Si coincideixen, el segment desapareix.','Resta el valor petit del gran. Així la distància sempre és positiva o zero.');
        controls=group(days,'rgDay',v.errorRow);break;
      }
      case 11:set('El joc de l’error mínim','Multipliquem cada error per si mateix. Per exemple, 3 × 3 = 9. Així els errors grans pesen més. Sumem els quatre quadrats i dividim per quatre. En diem <b>error quadràtic mitjà</b>.','Mou la recta fins a obtenir 5 kWh² o menys. Com més petit, millor.','La teva recta ha aconseguit '+number(mse(rows,manual))+' kWh². La unitat també s’eleva al quadrat. Aquest nombre serveix per comparar models.','Prova de posar l’esquerra a 37 i la dreta a 8. Després afina la posició.');
        controls=ends()+act('Comprova la puntuació');break;
      case 12:set('El torn de la màquina','Entrenar és buscar els valors que fan més petit l’error. Veurem algunes rectes candidates abans de mostrar la solució calculada amb els <b>mínims quadrats</b>.','Entrena amb els mateixos quatre dies i compara els dos errors.','L’error mínim és '+number(mse(rows,best))+' kWh². '+(Math.abs(mse(rows,manual)-mse(rows,best))<.00001?'Has trobat la mateixa recta!':'La recta verda és la que té menys error quadràtic mitjà entre totes les rectes.')+' Ara falta provar-la amb un altre dia.','L’animació il·lustra com canvia l’error. El càlcul final troba directament la millor recta.');
        controls=act('Entrena el model');break;
      case 13:set('Què ha après exactament?','La màquina ha trobat dos nombres. A 0 °C preveu <b>37,5 kWh</b>. Per cada grau que puja la temperatura, resta <b>1,2 kWh</b>. Són els dos paràmetres de la recta.','Fes coincidir la recta verda amb la lila ajustant els dos nombres.','El primer nombre mou la recta amunt i avall. El segon en canvia la inclinació. Ara podem calcular el consum a qualsevol temperatura i preguntar-nos si té sentit.','Posa el primer control a 37,5 i el segon a 1,2.');
        controls=slide('intercept','Consum a 0 °C',30,40,.5,' kWh')+slide('drop','Disminució per grau',0,1.5,.1,' kWh')+act('Compara les rectes');break;
      case 14:set('Arriba divendres!','Tornem al principi. Avui esperem 12 °C. Busca el 12 a l’eix horitzontal i imagina per on passa la recta a aquesta temperatura.','Segueix el camí des del 12 fins a la recta i després cap a l’esquerra.','El model prediu 23,1 kWh. Desplega «Per què?» per veure la multiplicació i la resta. Encara ens falta la lectura real del comptador.','Substitueix la temperatura per 12. Primer multiplica 1,2 per 12 i després resta el resultat de 37,5.');
        controls=act('Prediu el consum');break;
      case 15:{
        const delta=Math.abs(v.guess-24);
        set('Qui s’hi ha acostat més?','Guardàvem una cinquena mesura. Com que el model no l’ha utilitzat per aprendre, podem fer-la servir per comprovar la predicció. És una <b>dada de prova</b>.','Obre el comptador de divendres.','Hem mesurat 24 kWh. La màquina s’ha desviat 0,9 kWh. '+(v.done[2]?(Math.abs(delta-.9)<1e-6?'Heu empatat!':delta<.9?'T’hi has acostat més tu!':'El model s’hi ha acostat més.'):'Fes el pas 3 per comparar-hi la teva predicció.')+' Un sol dia és poca informació per jutjar un model.','Compara la distància que separa cada predicció del consum mesurat.');
        controls=act('Descobreix el consum real');break;
      }
      case 16:set('Entre dos dies coneguts','La franja verda va de 5 a 20 °C, les temperatures més baixa i més alta de l’entrenament. Fer una estimació dins d’aquest interval s’anomena <b>interpolar</b>.','Situa el control a 17,5 °C. Entre quins dies estem fent la predicció?','17,5 °C queda entre dimecres (15 °C) i dijous (20 °C). El model estima 16,5 kWh. Podem interpolar sense haver mesurat aquest dia.','Mou el control a mig camí entre 15 i 20.');
        controls=slide('probe','Temperatura',5,20,.5,' °C')+act('Comprova la predicció');break;
      case 17:set('Energia negativa?','I si un dia fa molta calor? Quan sortim de la franja de dades conegudes estem <b>extrapolant</b>. Observa què passa quan la línia baixa per sota de zero.','Puja fins a 35 °C. Pot ser real aquest consum de calefacció?','El càlcul dona −4,5 kWh. És impossible que els radiadors consumeixin menys de zero. El model ha allargat una tendència més enllà de les dades que coneixia.','Arriba a 35 °C i mira el signe del resultat. Si apaguem la calefacció, quant consumeix?');
        quiz(['Sí','No'],1);controls=slide('outside','Temperatura',5,40,1,' °C')+controls;break;
      case 18:set('Un sensor avariat','Un sensor ha registrat 60 kWh dimarts en comptes de 25. Canvia només aquesta dada. El model es torna a entrenar amb cada moviment.','Porta el consum de dimarts a 60 kWh i observa la predicció per a divendres.','Un sol valor ha desplaçat la recta sencera. Una dada que s’allunya molt de les altres s’anomena <b>valor atípic</b>. Cal investigar-la abans de corregir-la. Podria ser un dia excepcional.','Compara les dues prediccions a 12 °C. La línia discontínua conserva el resultat inicial.');
        controls=slide('bad','Consum a 10 °C',25,60,1,' kWh')+act('Compara els resultats');break;
      case 19:set('Sempre ha de ser una recta?','Ara mesurem una planta. A mesura que passen els dies, creix més de pressa. La recta sempre suma el mateix per dia. Una <b>corba quadràtica</b> pot canviar el ritme.','Entrena les dues opcions. Quina s’ajusta millor a aquestes mesures?','La corba té menys error amb aquestes dades. Per saber com prediu el creixement en altres dies, necessitem més mesures.','Prem els dos botons i compara els errors. Guanya el més petit.');
        controls=group(['Entrena una recta','Entrena una corba'],'rgModel',v.seen?v.curve:-1)+group(['Guanya la recta','Guanya la corba']);break;
      case 20:set('Aprendre o memoritzar?','Tenim una altra sèrie de mesures de la planta, amb petites imprecisions. El tercer model uneix tots els punts. Té zero error d’entrenament.','Tria el model que creus que encertarà millor els dies que hem amagat. Després revela les mesures.','Has triat «'+(types[v.choice]||'')+'». La corba ha obtingut l’error més petit a la prova. Unir tots els punts copia també les imprecisions. Això és <b>sobreajustament</b>. En altres conjunts pot guanyar un model diferent.','Toca cada model per veure la seva línia. Què passa si una mesura és massa alta o massa baixa?');
        controls=group(types,'rgChoice',v.choice)+act('Revela els dies de prova');break;
      case 21:{
        const [name,input,output]=tasks[v.topic];
        set('El teu projecte de predicció',[
          'Tria un repte amb dades simulades. A la primera columna hi ha la dada que coneixes. A la segona, la mesura que voldràs predir.',
          'Hem dibuixat les dades de la taula. Mira com estan repartits els punts abans de triar el model.',
          'Ja tens el model entrenat. Utilitza’l per fer dues prediccions abans d’obrir les dades de prova.',
          'Les prediccions ja estan fetes. Ara podràs veure els dos valors que havíem reservat.',
          'Compara els errors. Pensa si les dues proves són suficients i què passaria fora de l’interval conegut.'
        ][v.stage],['Quina dada vols predir?','Quin model vols entrenar?','Quins resultats esperes?','S’hi haurà acostat?','En quin cas et refiaries del resultat? Quan en dubtaries?'][v.stage],
        'Has completat el repte «'+name+'». Has entrenat un model, comprovat prediccions amb dades noves i explicat els seus límits. Desa el projecte per conservar la teva reflexió.',
        'Busca una mesura que t’hagi sorprès. Explica què canviaries per comprovar si el model funciona en més situacions.');
        if(v.stage===0)controls=select('rgTopic','Repte',tasks.map(t=>t[0]),v.topic)+group(v.topic%2?[output,input]:[input,output],'rgTarget');
        if(v.stage===1&&!v.plotted){
          b='Mira la fila que hem triat de la taula. Llegeix el primer nombre a l’eix horitzontal i el segon al vertical.';
          q='Quin dels tres punts representa aquesta mesura?';
          controls=group(['A','B','C'],'rgPoint');
        }else if(v.stage===1)controls=group(['Recta','Corba quadràtica'],'rgDegree',v.degree-1)+act('Entrena el model');
        if(v.stage===2)controls=act('Fes dues prediccions');
        if(v.stage===3)controls=act('Compara amb les mesures reals');
        if(v.stage===4)controls='<textarea id="rgNote" aria-label="Conclusió" rows="3" maxlength="1200" placeholder="Em refiaria del model quan…">'+esc(v.note)+'</textarea>'+act('Acaba el repte');
        if(v.stage>0)controls+=btn('rgAgain','reset','Tria un altre model o repte');
        break;
      }
    }
    return {h,b,q,f,hint,controls,answers,correct};
  }
  function showHelp(){
    help(title('book','Podem predir el futur?')+'<p>Fes primer la teva predicció al pas 3. Els dies de dilluns a dijous serveixen per entrenar. Divendres és la primera prova.</p>'+
      '<h3>Què vol dir cada paraula?</h3><p><b>Model</b> · Una regla que transforma una dada que coneixes en una estimació.</p><p><b>Regressió</b> · Predir una quantitat, com ara el consum.</p><p><b>Error absolut</b> · Distància entre la predicció i la mesura.</p><p><b>Error quadràtic mitjà</b> · Mitjana de les distàncies al quadrat. Els errors grans hi pesen més.</p>'+
      '<h3>Com ho provo?</h3><p>Tria un bloc o continua pas a pas. Pots arrossegar les etiquetes o tocar-les i triar on van. Als gràfics també pots utilitzar els controls i les fletxes del teclat.</p><p>Les dades són simulades. Desa la feina amb el disquet o, si has entrat des del quadern, torna-hi i prem «Desa el quadern».</p>');
  }
  function paint(){
    const opened=$('rgScene').querySelector('details[open]');
    $('rgScene').innerHTML=board();
    const details=$('rgScene').querySelector('details');
    if(opened&&details){details.open=true;details.classList.add('rgUpdated')}
  }
  function train(){
    if(timer)return;
    $('rgAct').disabled=true;
    const steps=matchMedia('(prefers-reduced-motion: reduce)').matches?1:12;
    let n=0;
    timer=setInterval(()=>{
      n++;
      if(n===steps){stop();finish();return}
      const t=n/steps;
      candidate=x=>manual(x)*(1-t)+best(x)*t;
      paint();message('Recta candidata '+n+' de '+steps);
    },170);
  }
  function place(bin){
    const tag=selection;
    if(tag==null)return message('Primer tria una targeta.');
    if(v.step===4){
      if(cases[tag][1]!==bin)return message('Pensa en la resposta. Necessitaràs un nom o un nombre?');
      if(!v.sorted.includes(tag))v.sorted.push(tag);
      if(v.sorted.length===4)return finish();
    }else{
      if(bin!==v.axis||1-tag!==bin)return message('Comença per la temperatura a baix. Després col·loca el consum a l’eix vertical.');
      v.axis++;if(v.axis===2)return finish();
    }
    render();
  }
  function bindBoard(){
    const scene=$('rgScene'),k=v.step;
    scene.querySelectorAll('[data-tag]').forEach(el=>{
      function choose(){
        selection=+el.dataset.tag;
        scene.querySelectorAll('[data-tag]').forEach(e=>e.classList.toggle('active',e===el));
        message('Ara tria on va aquesta targeta.');
      }
      el.onclick=choose;el.ondragstart=e=>{choose();e.dataTransfer.setData('text/plain',el.dataset.tag)};
    });
    scene.querySelectorAll('[data-bin]').forEach(el=>{
      el.onclick=()=>place(+el.dataset.bin);
      el.ondragover=e=>e.preventDefault();
      el.ondrop=e=>{e.preventDefault();place(+el.dataset.bin)};
    });
    if(done()||![6,7,9,11].includes(k))return;
    const coords=e=>{const svg=scene.querySelector('svg');return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())};
    const clamp=(n,m)=>Math.max(0,Math.min(m,n));
    function set(id,n){const el=$('rg'+id);el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))}
    function update(e){
      const p=coords(e),y=clamp(40*(317-p.y)/260,40);
      if(k<9){set('x',clamp(Math.round(25*(p.x-62)/445),25));set('y',Math.round(y))}
      else set(drag?'Right':'Left',Math.round(y*2)/2);
    }
    scene.onpointerdown=e=>{
      if(!e.target.closest('svg')||e.button!==0)return;
      if(k>=9&&!e.target.hasAttribute('data-end'))return;
      drag=+(e.target.dataset.end||0);scene.setPointerCapture(e.pointerId);update(e);
    };
    scene.onpointermove=e=>{if(drag!==null&&scene.hasPointerCapture(e.pointerId))update(e)};
    scene.onpointerup=scene.onlostpointercapture=scene.onpointercancel=()=>{drag=null};
  }
  function bind(c){
    const k=v.step;
    bindBoard();
    document.querySelectorAll('#fruitLesson input[type=range]').forEach(el=>el.oninput=e=>{
      const key=e.target.id.slice(2),n=+e.target.value;
      if(key==='Left'||key==='Right'){v.ends[Number(key==='Right')]=n;v.touched=true}
      else v[key]=n;
      if(k===1){if(n===0)v.cold=true;if(n===20)v.warm=true}
      message('');paint();
    });
    if(k===4||k===5)return;
    for(let i=0;i<4;i++){
      on('rgPick'+i,()=>{
        if(k===1&&(!v.cold||!v.warm))return message('Abans de respondre, prova els dos extrems del termòmetre.');
        if(k===17&&v.outside!==35)return message('Primer porta el control a 35 °C.');
        if(k===19&&v.seen!==3)return message('Entrena la recta i la corba abans de comparar-les.');
        if(i!==(k===19?1:c.correct))return message(c.hint);
        finish();
      });
      on('rgDay'+i,()=>{if(v.errorRow===i)return message('Prova un altre dia.');v.errorRow=i;finish()});
      on('rgModel'+i,()=>{v.curve=i;v.seen|=1<<i;render()});
      on('rgChoice'+i,()=>{v.choice=i;render()});
      on('rgTarget'+i,()=>{if(i!==1-v.topic%2)return message('Aquesta dada és la que ja coneixem. Busca la mesura de la segona columna.');v.stage=1;render()});
      on('rgPoint'+i,()=>{if(i!==v.topic%3)return message('Compara la posició del punt amb els dos nombres de la fila.');v.plotted=true;render()});
      on('rgDegree'+i,()=>{v.degree=i+1;render()});
    }
    on('rgTopic',e=>{v.topic=+e.target.value;render()},'change');
    on('rgNote',e=>{v.note=e.target.value},'input');
    on('rgAgain',()=>{v.stage=0;v.plotted=false;render()});
    on('rgAct',()=>{
      if(k===6||k===7){
        const index=k===6?0:Math.min(v.placed,3),[x,y]=rows[index];
        if(v.x!==x)return message('Revisa el valor horitzontal. Busca '+x+' °C.');
        if(v.y!==y)return message('Ja tens la temperatura. Ara busca '+y+' kWh a l’eix vertical.');
        v.placed=index+1;
        if(k===7&&v.placed<4){render();return}
      }
      if(k===9&&(!v.touched||v.ends[0]<=v.ends[1]))return message('Necessitem una recta que baixi. Puja l’extrem esquerre o abaixa el dret.');
      if(k===11&&mse(rows,manual)>5)return message(c.hint);
      if(k===12)return train();
      if(k===13&&(v.intercept!==37.5||v.drop!==1.2))return message(c.hint);
      if(k===16&&v.probe!==17.5||k===18&&v.bad!==60)return message(c.hint);
      if(k===20&&v.choice<0)return message('Tria primer un dels tres models.');
      if(k===21){
        if(v.stage<4){v.stage++;render();return}
        if(!v.note.trim())return message('Escriu què has après comparant les dues prediccions.');
      }
      finish();
    });
  }
  function render(){
    stop();
    const k=v.step,b=starts.findLastIndex(i=>i<=k),c=page(),ok=done();
    $('fruitLesson').innerHTML=`<div class="fruitHeading"><h1>Podem predir el futur?</h1>
      <div class="fruitProgress"><div class="row"><span>Pas ${k} de 21</span><span>${blocks[b]}</span></div>
      <div class="steps">${v.done.map((d,i)=>'<i class="'+(k===i+1?'present':d?'past':'')+'"></i>').join('')}</div></div></div>
      <nav class="nnNav" aria-label="Blocs">${blocks.map((t,i)=>btn('rgBlock'+i,'',(i+1)+'. '+t,t,i===b?'active':'')).join('')}${btn('rgHelp','book','Guia')}</nav>
      <div class="fruitDesk"><div class="fruitBoard"><div class="boardTitle">${icon(k<=4?'data':'chart')}${k===21?tasks[v.topic][0]:k>=19?'Creixement d’una planta':'Calefacció de l’institut'} · Simulació</div>
      <div id="rgScene" class="${!ok&&[6,7,9,11].includes(k)?'rgInteractive':''}">${board()}</div></div>
      <div class="fruitText"><h2>${c.h}</h2>${ok?
        '<div class="explanation" role="status"><strong>'+icon('bulb')+(k===21?'Repte superat!':'Què hem descobert?')+'</strong><p>'+c.f+'</p></div>'+
        (k===21?'<p class="rgConclusion">'+esc(v.note)+'</p>':'')+act(k===21?'Ves a Experimenta':'Continua','rgNext'):
        '<p>'+c.b+'</p><div class="fruitTask"><b>'+c.q+'</b>'+c.controls+'<p class="fruitRetry" id="rgRetry" role="status"></p><details><summary>Necessito una pista</summary><p>'+c.hint+'</p></details></div>'}
      </div></div><div class="fruitFoot">${k===1?'<span></span>':btn('rgPrev','prev','Enrere')}<small>Bloc ${b+1} de 5 · ${blocks[b]}</small>${btn('rgRepeat','reset','Repeteix el pas','Repeteix el pas','plain')}</div>`;
    if(!ok)bind(c);
    starts.forEach((start,i)=>on('rgBlock'+i,()=>move(start)));
    on('rgHelp',showHelp);on('rgRepeat',repeat);on('rgPrev',()=>move(k-1));
    on('rgNext',()=>{if(k===21)$('basic').click();else move(k+1)});
    Notebook.guideRendered(k===21?'rgNext':null);
  }
  return {render,stop,save,restore,validate,defaults,progress:o=>o.done,showHelp};
})();

