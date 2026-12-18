'use strict';
const FruitLesson=(()=>{
  // Each row is a weight in grams, a height in cm and the known fruit (0 apple, 1 pear).
  const examples=[[160,8,0],[160,12,1],[120,6,0],[140,7,0],[180,8,0],[190,9,0],
    [210,8,0],[115,10,1],[135,11,1],[175,13,1],[195,12,1],[210,14,1]];
  const mystery=[180,12,1];
  const exam=[[130,7,0],[170,8,0],[150,12,1],[130,8,1],[200,9,0]];
  const mistakes=[0,4,5];
  const names=['Poma','Pera'];
  const normalize=([g,cm])=>({x:(g-160)/12,y:cm-10});
  const label=(i,wrong)=>wrong&&mistakes.includes(i)?1:examples[i][2];
  function train(wrong,rounds=45){
    const model={method:'linear',seed:7,classes:2,rate:.15,
      points:examples.map((r,i)=>({...normalize(r),c:label(i,wrong),test:false}))};
    ML.reset(model);
    ML.advance(model,rounds);
    return model;
  }
  function predict(model,row){
    const {x,y}=normalize(row);
    return ML.winner(ML.predict(model,x,y));
  }
  const score=model=>exam.filter(r=>predict(model,r)===r[2]).length;
  const result=model=>score(model)+' de '+exam.length;
  const numberOfSteps=14;
  let step=0,phase=0,guess=null,interval=null,frame=null;
  const multiple=[9,10,11];
  const maxPhase=i=>multiple.includes(i)?2:1;
  const save=()=>({step,phase,guess});
  function stop(){
    clearInterval(interval);interval=null;frame=null;
  }
  const defaults=()=>({step:0,phase:0,guess:null});
  const progress=v=>Array.from({length:numberOfSteps},(_,i)=>i<v.step||i===v.step&&v.phase===maxPhase(i));
  function validate(v){
    return Number.isInteger(v.step)&&v.step>=0&&v.step<numberOfSteps&&
       Number.isInteger(v.phase)&&v.phase>=0&&v.phase<=maxPhase(v.step)&&
       [null,0,1].includes(v.guess)&&!(v.step===9&&v.phase>0&&v.guess===null);
  }
  function restore(v){
    if(!validate(v))throw Error('Pas incorrecte');
    stop();step=v.step;phase=v.phase;guess=v.guess;
  }
  const art=`<defs>
    <radialGradient id="skinA" cx=".28" cy=".2" r=".83">
      <stop stop-color="#ffab70"/><stop offset=".37" stop-color="#ff5c48"/><stop offset=".76" stop-color="#de2b44"/><stop offset="1" stop-color="#9f1f3a"/>
    </radialGradient>
    <radialGradient id="skinP" cx=".3" cy=".34" r=".84">
      <stop stop-color="#f6f69a"/><stop offset=".45" stop-color="#c1df49"/><stop offset=".78" stop-color="#8abc36"/><stop offset="1" stop-color="#5a9329"/>
    </radialGradient>
    <linearGradient id="leaf" x2=".8" y2="1"><stop stop-color="#9de66d"/><stop offset="1" stop-color="#23a964"/></linearGradient>
    <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#b9cbdf"/><stop offset=".5" stop-color="#7087a1"/><stop offset="1" stop-color="#3e546c"/></linearGradient>
    <linearGradient id="case" x2="0" y2="1"><stop stop-color="#4d617a"/><stop offset="1" stop-color="#26354a"/></linearGradient>
    <g id="stem">
      <path d="M0 5Q-1-16-13-31" fill="none" stroke="#92542e" stroke-width="8" stroke-linecap="round"/>
      <path d="M-1 0Q-2-22-12-33" fill="none" stroke="#d89552" stroke-width="3" stroke-linecap="round"/>
      <path d="M-2-10Q5-40 45-38Q38-7-2-10" fill="url(#leaf)"/>
      <path d="M-2-10L29-30" stroke="#377c47" stroke-width="2"/>
    </g>
    <g id="redApple">
      <path d="M0-145 C-52-183-110-145-96-77 C-88-29-58 12-19-3 Q0-10 18-3 C61 12 95-51 97-95 C102-160 43-174 0-145Z" fill="url(#skinA)"/>
      <path d="M-26-144Q0-126 26-144Q-2-113-26-144" fill="#ab2534" opacity=".8"/>
      <use href="#stem" y="-135"/>
      <path d="M-72-93 Q-72-121-51-130" stroke="#fff4d8" stroke-width="12" opacity=".55" fill="none" stroke-linecap="round"/>
      <path d="M63-41Q78-60 82-85" fill="none" stroke="#fc8a86" stroke-width="5" stroke-linecap="round" opacity=".45"/>
    </g>
    <g id="greenPear">
      <path d="M0-240 C-47-242-33-182-59-140 C-125-51-81 0 0 0 C87 0 116-62 62-138 C28-185 48-238 0-240Z" fill="url(#skinP)"/>
      <use href="#stem" y="-235"/>
      <path d="M-57-79Q-57-102-37-126" stroke="#fffbd0" stroke-width="12" opacity=".58" fill="none" stroke-linecap="round"/>
      <path d="M30-86h1m15 15h1m-47 15h1m35 18h1m-19-66h1m-42 40h1m-6 28h1" stroke="#849729" stroke-width="4" stroke-linecap="round"/>
    </g>
  </defs>`;
  function svg(body,desc){
    return `<svg class="boardArt" viewBox="0 0 600 400" role="img" aria-label="${desc}">${body}</svg>`;
  }
  function scale(){
    const measured=step===1||phase;
    const marks=Array.from({length:21},(_,i)=>`<path d="M431 ${283-i*10}h${i%2?10:21}" stroke="#c4d2e7" stroke-width="2"/>${i%2?'':`<text x="466" y="${289-i*10}" fill="${i===16?'#46e3b2':'#cfdaed'}" font-size="17">${i/2}</text>`}`).join('');
    return svg(art+`
      <ellipse cx="300" cy="362" rx="209" ry="15" fill="#080d16" opacity=".5"/>
      <g transform="translate(${step?255:300} 0)">
        <rect x="-131" y="350" width="38" height="15" rx="6" fill="#0c101c"/>
        <rect x="93" y="350" width="38" height="15" rx="6" fill="#0c101c"/>
        <path d="M-138 278H138L161 331Q165 355 149 355H-149Q-165 355-161 331Z" fill="url(#case)" stroke="#667d96" stroke-width="2"/>
        <rect x="-172" y="274" width="344" height="18" rx="9" fill="url(#steel)"/>
        <rect x="-173" y="272" width="346" height="8" rx="4" fill="#c6d6e5"/>
        <rect x="-76" y="301" width="152" height="45" rx="8" fill="#0a2226" stroke="#8293a5" stroke-width="2"/>
        <text x="0" y="334" font-family="Consolas,monospace" font-size="32" fill="#62f3be" text-anchor="middle">${measured?'160 g':'– – – g'}</text>
        <circle cx="117" cy="325" r="13" fill="#1e3341" stroke="#93a7ba" stroke-width="2"/>
        <path d="M117 316v9m-5-5a7 7 0 1 0 10 0" fill="none" stroke="#46e3b2" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="-117" cy="325" r="5" fill="${measured?'#46e3b2':'#7d92ac'}"/>
        <ellipse cx="0" cy="272" rx="94" ry="6" fill="#0e162a" opacity=".35"/>
        <use href="#redApple" y="272"/>
      </g>
      ${step===1?`<g transform="translate(0 -11)"><rect x="430" y="63" width="70" height="230" rx="7" stroke="#587187" fill="#24374c"/>${marks}
      <text x="465" y="49" font-size="18" fill="#c4d4ed" text-anchor="middle">cm</text>
      <path stroke="#46e3b2" stroke-width="2" stroke-dasharray="6 4" d="M197 123H465M345 283H465"/></g>`:''}`,
      step?'El cos de la poma arriba a la ratlla dels 8 cm.':measured?'La balança indica 160 grams.':'Una poma vermella sobre una balança amb la pantalla en blanc.');
  }
  function compare(){
    const rows=step===3?'<text x="300" y="348" fill="#d2e0f5" font-size="24">160 g · 8 cm</text>':
      '<text x="155" y="342" fill="#f3f6ff" font-size="21">160 g · 8 cm</text><text x="445" y="342" fill="#f3f6ff" font-size="21">160 g · 12 cm</text>';
    return svg(art+`<g text-anchor="middle" font-weight="600">
      ${step===3?`<use href="#redApple" transform="translate(300 275) scale(1.13)"/>`:
        `<path d="M44 288H556" stroke="#465b74" stroke-width="2"/>
        <use href="#redApple" x="155" y="288"/><use href="#greenPear" x="445" y="288"/>
        <path d="M48 128H299M300 48H508" stroke="#8da5c4" stroke-width="2" stroke-dasharray="5 6"/>`}
      ${rows}</g>`,step===3?'Poma de 160 g i 8 cm':'Poma de 160 g i 8 cm. Pera de 160 g i 12 cm.');
  }
  const X=w=>72+(w-100)*4;
  const Y=h=>340-(h-5)*29;
  const plotColor=['#59acff','#ffa055'];
  function point(g,h,c,mark=false){
    const x=X(g),y=Y(h),col=plotColor[c];
    return (mark?`<circle cx="${x}" cy="${y}" r="16" stroke="#ff7997" stroke-width="2.5" fill="none" stroke-dasharray="4 2"/>`:'')+
      (c===0?`<circle cx="${x}" cy="${y}" r="9" fill="${col}" stroke="white" stroke-width="1.5"/>`:
      `<path d="M${x} ${y-11}l11 11-11 11-11-11Z" fill="${col}" stroke="white" stroke-width="1.5"/>`);
  }
  // With two linear outputs the boundary is where both logits have the same value.
  function boundary(model){
    const [a,b]=model.model.net[0];
    const v=(x,y)=>(a[0]-b[0])*(x-312)/240+(a[1]-b[1])*(195-y)/145+a[2]-b[2];
    const corners=[[72,50],[552,50],[552,340],[72,340]],fill=[],edge=[];
    corners.forEach((p,i)=>{
      const q=corners[(i+1)%4],u=v(...p),w=v(...q);
      if(u>=0)fill.push(p);
      if((u>=0)!==(w>=0)){
        const cross=p.map((n,k)=>n+(q[k]-n)*u/(u-w));fill.push(cross);edge.push(cross);
      }
    });
    return `<rect x="72" y="50" width="480" height="290" fill="#884925" opacity=".58"/>
      ${fill.length?`<polygon points="${fill.join(' ')}" fill="#224774"/>`:''}
      ${edge.length===2?`<polyline points="${edge.join(' ')}" fill="none" stroke="white" stroke-width="3"/>`:''}`;
  }
  function graph(model,wrong=false){
    let body=model?boundary(model):'';
    for(let w=100;w<=220;w+=20){
      const x=X(w);
      body+=`<path d="M${x} 50V340" stroke="#aec7e944"/><text x="${x}" y="363" fill="${w===160&&step<7?'#46e3b2':'#ced8ea'}">${w}</text>`;
    }
    for(let cm=5;cm<=15;cm++){
      const y=Y(cm);
      body+=`<path d="M72 ${y}H552" stroke="#aec7e944"/><text x="48" y="${y+6}" fill="#ced8ea">${cm}</text>`;
    }
    body+='<path d="M72 50V340H552" stroke="#aabed9" fill="none" stroke-width="2"/><g fill="#e1e9fa" font-weight="600"><text x="102" y="28">Alçada (cm)</text><text x="312" y="392">Pes (g)</text></g>';
    const count=step<5?0:step===5?phase:step===6?1+phase:step===7&&!phase?2:12;
    if(step<7&&(step>4||phase)){
      body+='<path d="M312 50V340" stroke="#46e3b2" stroke-width="3" stroke-dasharray="6 5"/>';
      if(step>4&&phase)body+=`<path d="M72 ${Y(step===5?8:12)}H312" stroke="#46e3b2" stroke-dasharray="5 4" stroke-width="3"/>`;
    }
    examples.slice(0,count).forEach(([w,h],i)=>{
      body+=point(w,h,label(i,wrong),wrong&&mistakes.includes(i));
      if(count<=2)body+=`<text x="341" text-anchor="start" y="${Y(h)+6}" fill="${plotColor[i]}">${names[i]}</text>`;
    });
    if(step===9){
      const x=X(180),y=Y(12);
      body+=`<path d="M72 ${y}H${x}V340" fill="none" stroke="#d9e7fc" stroke-dasharray="5 4"/>
        <circle cx="${x}" cy="${y}" r="16" stroke="white" stroke-width="2" fill="#111827"/>
        <text x="${x}" y="${y+7}" font-weight="bold" fill="#fff" font-size="21">${phase===2?'✓':'?'}</text>`;
    }
    return svg(`<g font-size="18" text-anchor="middle">${body}</g>`,`Gràfic del pes i l’alçada amb ${count} exemples. ${model?'La línia separa les prediccions.':''}`);
  }
  function report(model){
    return `<div class="report"><table><caption>Cinc fruites que la màquina no ha vist</caption>
    <thead><tr><th>Pes</th><th>Alçada</th><th>Predicció</th><th>Realitat</th></tr></thead>
    <tbody>${exam.map(r=>{
      const c=predict(model,r),bad=c!==r[2];
      return `<tr class="${bad?'incorrect':''}"><td>${r[0]} g</td><td>${r[1]} cm</td><td>${names[c]}</td><td>${names[r[2]]} ${bad?'✕':'✓'}</td></tr>`;
    }).join('')}</tbody></table>
    <div class="summary">${result(model)} encerts · ${pct(score(model)/exam.length)}</div></div>`;
  }
  function comparison(dirty,clean){
    const prediction=(model,row)=>{
      const c=predict(model,row),ok=c===row[2];
      return `<td class="${ok?'mint':'missed'}">${names[c]} ${ok?'✓':'✕'}</td>`;
    };
    return `<div class="report"><table><caption>Les mateixes cinc fruites</caption>
      <thead><tr><th>Fruita real</th><th>Abans</th><th>Després</th></tr></thead>
      <tbody>${exam.map(r=>`<tr><td>${names[r[2]]} · ${r[0]} g</td>${prediction(clean,r)}${prediction(dirty,r)}</tr>`).join('')}</tbody>
      <tfoot><tr><th>Encerts</th><td>${result(clean)}</td><td>${result(dirty)}</td></tr></tfoot></table>
      <p>Les columnes mostren les prediccions abans i després de canviar tres etiquetes. Cada creu és un error.</p></div>`;
  }
  const legend='<div class="fruitKey"><span><i></i>Poma</span><span><i></i>Pera</span></div>';
  const hints=[
    'Prem el botó verd. La pantalla de la balança et mostrarà el pes en grams. La lletra g vol dir grams.',
    'Comença a la ratlla del 0. Mira la línia de dalt de la poma i segueix-la cap a la dreta. Fixa’t en el número que toca.',
    'Compara els nombres que porten una g. Són iguals? Ara compara els que porten cm.',
    'Mira la fruita vermella. Ara tu fas de mestre. Has de dir a la màquina com es diu la fruita.',
    'Comença al 100 de la part de baix. Cada marca suma 20 grams. Compta de 20 en 20 fins a 160.',
    'La poma feia 8 cm. Mira els nombres de l’esquerra. Des del 8, segueix la línia horitzontal fins a la línia verda.',
    'El pes és el mateix que el de la poma. Com que la pera fa 12 cm, el seu punt quedarà més amunt.',
    'Amb una sola poma i una sola pera, encara no sabem com són altres pomes i peres. Afegeix més exemples.',
    'Observa la línia blanca mentre es mou. El model intenta que cada marca quedi sobre el fons del seu color.',
    'Busca la marca d’interrogació. Mira quin color de fons l’envolta i recorda quina fruita representa aquest color.',
    'Busca una fila on la predicció sigui diferent de la realitat. La creu assenyala una resposta equivocada.',
    'Els tres cercles discontinus marquen pomes que ara hem etiquetat com a peres. Fixa’t en les zones de color abans i després d’entrenar.',
    'Per fer una comparació justa, només corregirem les tres etiquetes. Les cinc fruites de l’examen continuaran sent les mateixes.',
    'Si ja haguessis vist totes les preguntes i respostes abans d’un examen, què demostraria la nota?'
  ];
  function content(){
    const clean=step>=9?train(false):null,dirty=step>=11?train(true):null;
    let heading,body,question,visual,action,options,correct,feedback,retry,caption,showKey=false;
    const prompt=(h,b,q)=>{heading=h;body=b;question=q};
    const choose=(items,index,reason)=>{options=items;correct=index;retry=reason};
    switch(step){
      case 0:
        prompt('Pesem la poma','Imagina que treballes en una fruiteria. Vols ensenyar una màquina a separar pomes i peres. Tu veus la fruita, però la màquina només rep nombres.','Què podem saber amb una balança?');
        action='Pesa la poma';visual=scale();caption='Balança digital';
        feedback='La poma pesa <b>160 grams</b>. Ho escrivim <b>160 g</b>. Ja tenim la primera dada. Una dada és una informació que podem guardar i fer servir.';
        break;
      case 1:
        prompt('Mesurem l’alçada','Ara posem un regle al costat de la poma. El zero coincideix amb la base. Mesurem fins a la part de dalt de la fruita, sense comptar la cua ni la fulla.','Quants centímetres fa la poma?');
        visual=scale();caption='Regle en centímetres (cm)';
        choose(['6 cm','8 cm','10 cm'],1,'La línia de baix marca el zero. Segueix la línia verda de dalt fins al regle i torna-ho a provar.');
        feedback='Fa <b>8 centímetres</b>, que escrivim <b>8 cm</b>. Ara la màquina pot guardar dues dades de la mateixa poma, el pes i l’alçada.';
        break;
      case 2:
        prompt('Comparem dues fruites','Hem pesat i mesurat una pera. La poma és a l’esquerra i la pera, a la dreta. Primer mira el pes de totes dues fruites. Després mira’n l’alçada.','Quina mesura permet distingir aquestes dues fruites?');
        visual=compare();caption='Poma i pera a la mateixa escala';
        choose(['El pes','L’alçada'],1,'Les dues pesen 160 g. Si la màquina només rep el pes, rep el mateix nombre en tots dos casos.');
        feedback='La poma fa <b>8 cm</b> i la pera, <b>12 cm</b>. En aquest cas, l’alçada ens ajuda. Altres fruites poden tenir mesures semblants.';
        break;
      case 3:
        prompt('Posem nom a l’exemple','La màquina rep «160 g» i «8 cm». Perquè pugui aprendre, també li hem de dir quina fruita hem mesurat. Aquest nom és l’<b>etiqueta</b>.','Quina etiqueta hi poses?');
        visual=compare();caption='Primera fitxa de la màquina';
        choose(['Poma','Pera'],0,'És la primera fruita que hem pesat. Si li diem «pera», la màquina aprendrà d’un exemple equivocat.');
        feedback='Hem creat un <b>exemple</b>. Les dades són 160 g i 8 cm. L’etiqueta és «poma». Separar les fruites en grups segons el seu nom és <b>classificar</b>.';
        break;
      case 4:
        prompt('Busquem el pes','Dibuixarem la poma amb un sol punt. El gràfic té dues línies numerades, els <b>eixos</b>. La línia de baix indica el pes. Els pesos més grans queden més a la dreta.','La poma pesa 160 g. On hem de començar?');
        visual=graph();caption='Primer, el pes';
        choose(['120 g','160 g','200 g'],1,'Recupera el nombre que mostrava la balança. Busca aquest nombre a la part de baix del gràfic.');
        feedback='Partim del <b>160</b> i seguim la línia verda cap amunt. Totes les fruites que pesin 160 g quedaran en aquesta línia.';
        break;
      case 5:
        prompt('Situem la poma','La línia numerada de l’esquerra indica l’alçada. Com més alta és la fruita, més amunt situem el punt. Recorda que la poma fa <b>8 cm</b>.','A quina alçada ens hem d’aturar?');
        visual=graph();caption='Ara, l’alçada';
        choose(['8 cm','10 cm','12 cm'],0,'Mira les mesures de la poma. Ja tenim el pes. Ara cal buscar el nombre de centímetres a l’esquerra.');
        feedback='On es creuen les dues línies hi ha la nostra poma. El <b>punt blau</b> significa «poma de 160 g i 8 cm». El blau és un codi que hem triat nosaltres.';
        break;
      case 6:
        prompt('Ara et toca situar la pera','La pera pesa <b>160 g</b>, igual que la poma. Seguim la mateixa línia verda. Aquesta vegada l’alçada és de <b>12 cm</b>.','Quina alçada tries per a la pera?');
        visual=graph();caption='Dues fruites del mateix pes';showKey=true;
        choose(['6 cm','8 cm','12 cm'],2,'Si triem 8 cm, quedarà damunt de la poma. La pera fa 4 cm més. Suma 4 a 8.');
        feedback='La pera queda <b>més amunt</b> perquè és més alta. La marquem amb un rombe taronja. Així ja podem llegir el gràfic sense dibuixar cada fruita.';
        break;
      case 7:
        prompt('Ampliem la mostra','Totes les pomes pesen 160 g? Podem trobar peres més petites? Perquè la màquina conegui més varietat, hem mesurat i etiquetat deu fruites més.','Afegeix-les i mira com s’agrupen.');
        visual=graph();caption=phase?'12 exemples':'2 exemples';showKey=true;
        action='Afegeix 10 fruites';
        feedback='Tenim <b>6 pomes i 6 peres</b>. En aquesta mostra, les pomes solen quedar més avall. Aquests 12 exemples serviran per ensenyar la màquina.';
        break;
      case 8:
        prompt('Ensenyem la màquina','La màquina provarà una línia per separar els dos grups. Mirarà quines fruites ha classificat malament i mourà la línia per intentar millorar. Repetir aquest procés és <b>entrenar</b>.','Prem «Entrena» i observa com es mou la línia.');
        visual=graph(frame||(phase?train(false):null));caption='Entrenament amb 12 exemples';showKey=true;
        action='Entrena';
        feedback='La línia blanca és la <b>frontera</b>. A la zona blava, la màquina dirà «poma». A la taronja, «pera». Aquesta regla que ha après és el <b>model</b>. Ha encertat els 12 exemples que ja coneixia. I si li donem una fruita nova?';
        break;
      case 9:{
        const answer=predict(clean,mystery);
        prompt('Una fruita misteriosa','Tenim una fruita nova de <b>180 g i 12 cm</b>. El signe d’interrogació mostra on és. Intentar endevinar de quina fruita es tracta amb les dades que tenim és fer una <b>predicció</b>.','Quina fruita creus que és?');
        visual=graph(clean);caption='Fruita nova · 180 g · 12 cm';showKey=true;
        if(!phase)options=names;
        else{
          body=`Tu has triat <b>${names[guess].toLowerCase()}</b>. La màquina prediu <b>${names[answer].toLowerCase()}</b> perquè el punt cau a la zona ${answer?'taronja':'blava'}. Encara ens falta veure la fruita.`;
          question='La predicció és correcta?';action='Descobreix la fruita';
        }
        if(phase===2){visual=svg(art+'<use href="#greenPear" transform="translate(300 350) scale(1.13)"/>','Una pera de 180 g i 12 cm');showKey=false}
        feedback=`Era una <b>pera</b>! ${guess===1?'Tu també ho has encertat.':'És normal tenir dubtes amb només dues mesures.'} La màquina ${answer===1?'l’ha encertada':'s’ha equivocat'}. Una sola prova ens diu ben poc. Provem-ne més.`;
        break;
      }
      case 10:{
        prompt('Fem un examen al model','Hem reservat cinc fruites que la màquina no ha vist mentre aprenia. Li donarem el pes i l’alçada. Després compararem cada predicció amb la fruita real.','Quantes creus que encertarà?');
        if(!phase){visual=graph(clean);caption='Model entrenat';showKey=true;action='Fes la prova'}
        else{
          visual=report(clean);caption='Resultats de la prova';
          body='La columna «Predicció» diu què ha respost la màquina. La columna «Realitat» mostra la fruita que teníem. Busca la fila en què no coincideixen.';
          question='Quina fruita ha confós?';
          const candidates=[exam[1],exam[3],exam[2]];
          choose(candidates.map(([g,cm])=>g+' g i '+cm+' cm'),candidates.findIndex(r=>predict(clean,r)!==r[2]),'En aquesta fila, la màquina ha encertat. Busca una creu i compara el pes i l’alçada d’aquella fila.');
        }
        feedback=`La pera de 130 g i 8 cm cau a la zona de les pomes. El model ha encertat <b>${result(clean)}</b>. Dividim ${score(clean)} entre 5 i multipliquem per 100. Això dona un <b>${pct(score(clean)/5)}</b> en aquesta prova.`;
        break;
      }
      case 11:
        prompt('I si li ensenyem dades equivocades?','Farem un experiment. Triarem tres pomes i direm a la màquina que són peres. Mantindrem exactament el mateix pes i la mateixa alçada.','Canvia només les etiquetes.');
        visual=graph(frame||(phase===0?clean:phase===2?dirty:null),phase>0);caption='Experiment amb etiquetes';showKey=true;
        action='Canvia 3 etiquetes';
        if(phase){
          body='Els tres punts encerclats són pomes que hem marcat com a peres. La màquina confia en les nostres etiquetes. Ara aprendrà de nou i repetirà el mateix examen.';
          question='Creus que millorarà o empitjorarà?';action='Torna a entrenar i fes la prova';
        }
        feedback=`Amb les dades correctes havia encertat <b>${result(clean)}</b>. Ara n’encerta <b>${result(dirty)}</b>. Les etiquetes equivocades han desplaçat la frontera. Al pas següent veurem quines respostes han canviat.`;
        break;
      case 12:
        prompt('Reparem l’error','Ara encerta la pera de 130 g, però confon dues pomes amb peres. A l’examen hi ha les mateixes fruites. Només hem canviat les etiquetes dels exemples que li hem donat per aprendre.','Què passa si corregim els tres noms i entrenem de nou?');
        visual=phase?report(clean):comparison(dirty,clean);caption=phase?'Després de corregir les etiquetes':'Abans de corregir les etiquetes';
        action='Corregeix i torna a entrenar';
        feedback=`Tornem a tenir <b>${result(clean)} encerts</b>. El model encara confon una pera. Potser el pes i l’alçada no són suficients. Què ens aportaria mesurar també l’amplada?`;
        break;
      case 13:
        prompt('Què has après?','Ara vols ensenyar una màquina a separar taronges de mandarines. Ja li has donat exemples amb les mesures i el nom de cada fruita.','Com comprovaries si ha après a classificar fruites noves?');
        visual=graph(clean);caption=phase?'Model amb les etiquetes corregides':'Recorda el que has fet';showKey=true;
        choose(['Repetiria els exemples de l’entrenament','La provaria amb altres fruites que ja he identificat'],1,'Si repeteixes els exemples, potser només comproves si els recorda. Necessites saber què farà quan arribi fruita nova.');
        feedback='Exacte! Has après a <b>mesurar</b>, <b>etiquetar</b>, <b>entrenar</b> i <b>comprovar</b>. Quan passis a Experimenta, els punts plens seran els exemples per aprendre i els cercles buits, els de la prova.';
        break;
    }
    return {heading,body,question,visual,caption,showKey,action,options,correct,retry,feedback};
  }
  function advance(){
    stop();phase++;render(true);
  }
  function animate(wrong){
    frame=train(wrong,0);
    const rounds=[1,2,3,4,5,6,8,10,14,20,30,45];
    render();
    let i=0;
    interval=setInterval(()=>{
      ML.advance(frame,rounds[i]-frame.model.steps);
      $('drawing').innerHTML=graph(frame,wrong);
      const n=Math.round(ML.measure(frame)[0].acc*examples.length);
      $('trainingCount').textContent='Coincideixen amb les etiquetes '+n+' de 12 exemples.';
      if(++i===rounds.length)advance();
    },200);
  }
  function render(focus=false){
    const c=content(),done=phase===maxPhase(step),final=step===numberOfSteps-1;
    const sections=['Mesurem','Dibuixem','Entrenem','Comprovem'];
    const section=step<4?0:step<7?1:step<9?2:3;
    const answerButtons=c.options?.map((t,i)=>btn('pick'+i,'',t)).join('');
    const task=done?`<div class="explanation" role="status"><strong>${icon('bulb')}${final?'Repte superat!':'Què hem descobert?'}</strong><p>${c.feedback}</p></div>
        ${btn('fruitNext','next',final?'Ves a Experimenta':'Continua',final?'Ves a Experimenta':'Continua','primary')}`:
      frame?'<div role="status" class="explanation"><strong>La màquina està aprenent…</strong><p id="trainingCount">Prova una primera línia.</p></div>':
      `<div class="fruitTask"><b>${c.question}</b>
      <div class="fruitChoices ${final?'vertical':''}">${answerButtons||btn('fruitAction',step===8?'play':'',c.action,c.action,'primary')}</div>
      <p class="fruitRetry" id="fruitRetry" role="status" hidden></p>
      <details><summary>Necessito una pista</summary><p>${hints[step]}</p></details></div>`;
    $('fruitLesson').innerHTML=`
      <div class="fruitHeading"><h1>Poma o pera?</h1>
        <div class="fruitProgress"><div class="row"><span>Pas ${step+1} de ${numberOfSteps}</span><span>${sections[section]}</span></div>
        <div class="steps">${Array.from({length:numberOfSteps},(_,i)=>'<i class="'+(i<step||i===step&&done?'past':i===step?'present':'')+'"></i>').join('')}</div></div>
      </div>
      <div class="fruitDesk">
        <div class="fruitBoard"><div class="boardTitle">${icon(step<4?'data':step>=10?'result':'map')}${c.caption}</div>
          <div id="drawing">${c.visual}</div>${c.showKey?legend:''}
        </div>
        <div class="fruitText">
          <h2 tabindex="-1" id="fruitHeading">${c.heading}</h2>
          ${!done||step===0?'<p>'+c.body+'</p>':''}
          ${task}
        </div>
      </div>
      <div class="fruitFoot">
        ${step||phase?btn('fruitBack','prev','Enrere'):'<span></span>'}
        <small>Pràctica amb dades d’exemple</small>
        ${btn('fruitReset','reset','Reinicia','Torna al primer pas','plain')}
      </div>`;
    if(focus)$('fruitHeading').focus({preventScroll:true});
    on('fruitNext',()=>{
      if(final){$('basic').click();return}
      step++;phase=0;render(true);
      if(window.innerWidth<781)$('fruitLesson').scrollIntoView({block:'start'});
    });
    Notebook.guideRendered(final?'fruitNext':null);
    on('fruitBack',()=>{
      const active=!!frame;stop();
      if(!active){
        if(phase)phase--;
        else{step--;phase=maxPhase(step)-1}
      }
      render(true);
    });
    on('fruitReset',()=>{
      stop();render();
      help(title('reset','Vols tornar al principi?')+'<p>Es perdrà el progrés d’aquesta pràctica. Si el vols conservar, tanca aquesta finestra i prem el disquet.</p><div class="row answers">'+btn('stay','','Continua la pràctica')+btn('startOver','','Reinicia')+'</div>');
      on('stay',()=>document.querySelector('dialog').close());
      on('startOver',()=>{document.querySelector('dialog').close();step=phase=0;guess=null;render(true)});
    });
    on('fruitAction',()=>{
      if(step===8||step===11&&phase===1)animate(step===11);
      else advance();
    });
    c.options?.forEach((_,i)=>on('pick'+i,()=>{
      if(step===9){guess=i;advance();return}
      if(i===c.correct){advance();return}
      $('pick'+i).classList.add('tryAgain');
      $('fruitRetry').textContent=c.retry;
      $('fruitRetry').hidden=false;
    }));
  }
  function showHelp(){
    help(title('book','Poma o pera?')+`<p>La màquina ha de dir quina fruita té al davant a partir de dues mesures. Primer li ensenyaràs exemples. Després descobriràs si pot classificar fruites que no ha vist mai.</p>
    <h3>Pas ${step+1} · ${content().heading}</h3><p>${hints[step]}</p>
    <h3>Al teu ritme</h3><p>Pots tornar enrere i repetir una acció. Si t’equivoques, llegeix la pista i torna-ho a provar. No hi ha límit de temps ni es posa cap nota.</p>
    <p>El disquet desa el pas actual en un fitxer. Obre’l amb la carpeta per continuar un altre dia. Si tanques la pàgina sense desar, perdràs el progrés.</p>
    <p>«Experimenta» obre el mapa lliure amb altres dades. Si tornes a «Aprèn» durant la sessió, conservaràs el pas on eres.</p>`);
  }
  return {render,stop,save,restore,validate,defaults,progress,showHelp,examples,exam,mystery,art};
})();
