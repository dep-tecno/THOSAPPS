'use strict';
const NeuralLesson=(()=>{
  const {examples,exam,mystery,art}=FruitLesson;
  const blocks=['La neurona','Els pesos','La xarxa','Com aprèn','El repte'];
  const starts=[1,5,9,13,19];
  const glossary={
    'Neurona':['Petita calculadora que combina els senyals que rep i en produeix un de nou.','Una neurona pot detectar si una fruita arriba als 10 cm.'],
    'Entrada':['Nombre que donem a una neurona o a la xarxa.','L’alçada de la pera és una entrada.'],
    'Sortida':['Resposta que envia una neurona o una xarxa.','Les dues sortides finals indiquen quina fruita creu que és.'],
    'Llindar':['Valor que cal assolir per activar una neurona de tipus interruptor.','Si el llindar és 10, un 9 no arriba i un 10 sí.'],
    'Activació':['Resposta de la neurona després de transformar la suma que ha calculat.','Un interruptor només té dos estats. Un regulador pot donar moltes intensitats.'],
    'Pes':['Nombre que multiplica un senyal. El signe indica el sentit de l’aportació i la magnitud n’indica la força.','Un pes de 3 converteix 0,8 en 2,4. Un pes de 0 anul·la el senyal.'],
    'Biaix':['Nombre que s’afegeix a la suma de les aportacions. També es pot aprendre.','Comparar la suma amb 2 equival a sumar un biaix de −2 i comparar amb zero.'],
    'Capa oculta':['Grup de neurones entre les dades d’entrada i la resposta final.','Combinen massa i alçada per crear noves pistes. No els donem l’etiqueta que ha de produir cadascuna.'],
    'Predicció':['Resposta que proposa el model amb les dades que rep.','Pot proposar «poma» encara que la fruita sigui una pera.'],
    'Error':['Mesura de com de lluny queda la predicció de la resposta correcta.','Si és una pera, assignar-li un 10 % penalitza més que assignar-li un 40 %. Aquí fem servir l’entropia creuada.'],
    'Retropropagació':['Càlcul que recorre la xarxa enrere per saber com influeix cada pes i cada biaix en l’error.','Després, l’algorisme aprofita aquest càlcul per ajustar els pesos i els biaixos.'],
    'Època':['Una volta completa per tots els exemples d’entrenament.','Amb 12 fruites, una època recorre les 12. Aquí es fa una correcció conjunta al final de cada volta.'],
    'Ritme d’aprenentatge':['Nombre que regula la mida de les correccions.','Amb la mateixa informació de l’error, un ritme més alt fa un pas més gran.'],
    'Validació':['Prova amb exemples que no han servit per ajustar els pesos.','Reservem cinc fruites per observar si la xarxa sap classificar fruites noves.'],
    'Sobreajustament':['El model aprèn detalls dels exemples coneguts que li fan perdre capacitat de generalitzar.','Si l’error d’entrenament baixa però el de validació puja, en tenim un indici.']
  };
  const hints=[
    'Obre la caixa. Mira d’on ve la informació i cap a on va.',
    'Arrossega el control de l’alçada fins que indiqui 12 cm.',
    'Comença amb 8 cm. Puja fins a 10 i mira quan s’encén la neurona.',
    'Compara 8 amb 10. Arriba als 10 cm?',
    'Totes dues pesen 160 g. Mira quina mesura és diferent.',
    'Desplaça el primer control fins a zero. Després porta el de l’alçada fins a 3.',
    'Segueix una operació cada vegada. Multiplicar per 3 és sumar tres vegades el mateix nombre.',
    'Mou el control a l’esquerra del zero i observa el signe del resultat.',
    'Una segona neurona pot combinar les mateixes dades amb uns pesos diferents.',
    'Construeix les connexions d’esquerra a dreta. Fixa’t en quin grup rep els nombres.',
    'Toca els tres noms sota l’esquema per descobrir què fa cada capa.',
    'Fes avançar les dades una etapa cada vegada. Al final, compara les dues barres.',
    'Recorda la fruita de la primera pantalla. La fotografia ens dona la resposta real.',
    'Mou el control del 40 % al 10 %. Si és una pera, reduir el percentatge de pera empitjora la resposta.',
    'Comença a les sortides. Després torna cap a les entrades. Les fletxes indiquen el sentit del càlcul.',
    'Una època acaba quan hem passat per totes les fruites una vegada.',
    'Fes una volta i després deu. També pots deixar que la màquina continuï sola.',
    'Prova les tres mides de pas. Mira quina arriba més a prop del fons de la vall.',
    'Prova les tres xarxes amb les mateixes dades i el mateix nombre de voltes.',
    'Compara la línia verda amb la lila. Fixa’t sobretot en les cinc fruites noves.',
    'Prova una capa amb dues neurones i 40 èpoques. Anota el resultat. Canvia només una cosa i compara.'
  ];
  const initial=()=>({step:1,phases:Array(21).fill(0),height:8,thresholdHeight:8,mass:2,tall:1,signed:2,
    confidence:40,layer:0,seen:0,epochs:1,speeds:0,speed:1,widths:0,width:2,
    depth:1,size:2,rate:.25,rounds:40,trials:[],note:'',pace:1});
  let state=initial(),clock=null;
  const save=()=>structuredClone(state);
  const maxPhases=[2,1,1,1,1,1,4,1,1,3,1,4,1,1,3,1,1,1,1,1,1];
  const progress=v=>v.phases.map((p,i)=>p===maxPhases[i]);
  function validate(data){
    const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
    const validConfig=v=>integer(v.depth,1,3)&&[2,4,8].includes(v.size)&&[.01,.05,.25,.5,2].includes(v.rate)&&integer(v.rounds,1,200);
    const v=Object.fromEntries(Object.keys(initial()).map(k=>[k,data[k]]));
    if(!integer(v.step,1,21)||!Array.isArray(v.phases)||v.phases.length!==21||!v.phases.every((p,i)=>integer(p,0,maxPhases[i]))||
      !integer(v.height,6,15)||!integer(v.thresholdHeight,6,15)||![v.mass,v.tall].every(n=>integer(n,0,3))||!integer(v.signed,-3,3)||
      !integer(v.confidence,1,99)||!integer(v.layer,0,2)||![v.seen,v.speeds,v.widths].every(n=>integer(n,0,7))||
      !integer(v.epochs,1,200)||!integer(v.speed,0,2)||![2,4,8].includes(v.width)||!validConfig(v)||
      !Array.isArray(v.trials)||v.trials.length>6||!v.trials.every(validConfig)||typeof v.note!=='string'||v.note.length>1200||
      ![.5,1,2].includes(v.pace))return false;
    return true;
  }
  function restore(data){
    if(!validate(data))throw Error('Projecte de neurones incorrecte');
    stop();state=structuredClone(Object.fromEntries(Object.keys(initial()).map(k=>[k,data[k]])));
  }
  function stop(){clearInterval(clock);clock=null}
  const phase=()=>state.phases[state.step-1];
  const setPhase=p=>state.phases[state.step-1]=p;
  const done=()=>phase()===maxPhases[state.step-1];
  const block=()=>starts.findLastIndex(i=>state.step>=i);
  const terms=Object.keys(glossary);
  const word=name=>`<button class="term" data-term="${terms.indexOf(name)}">${name.toLocaleLowerCase('ca')}</button>`;
  function dictionary(idx=0){
    if(clock){stop();render()}
    const html=title('book','Diccionari')+select('termPicker','Concepte',terms,idx)+
      '<div id="definition"></div>';
    help(html);
    const draw=()=>{const t=terms[+$('termPicker').value];$('definition').innerHTML='<h3>'+t+'</h3><p>'+glossary[t][0]+'</p><p>'+glossary[t][1]+'</p>'};
    $('termPicker').value=idx;draw();on('termPicker',draw,'change');
  }
  // Scaling is the same as in the hand calculation. ML.forward divides x and y by five.
  const input=([g,cm,c],test=false)=>({x:g/60,y:cm/3,c,test});
  const all=[...examples.map(r=>input(r)),...exam.map(r=>input(r,true))];
  const fresh=(size=2,depth=1,rate=.25,single=false)=>{
    const s={seed:62,classes:2,hidden:Array(depth).fill(size),method:'network',rate,
      points:single?[input(mystery)]:all};
    ML.reset(s);return s;
  };
  const cache=new Map();
  function trained(n=0,size=2,depth=1,rate=.25,single=false){
    const key=[n,size,depth,rate,single].join('/');
    if(!cache.has(key)){
      const s=fresh(size,depth,rate,single);
      ML.advance(s,n);if(cache.size>=30)cache.delete(cache.keys().next().value);
      cache.set(key,s);
    }
    return cache.get(key);
  }
  const activations=m=>ML.forward(m.model.net,3,4);
  const probabilities=m=>activations(m).at(-1);
  const measures=m=>m.model.history.at(-1);
  const color=['#66b8ff','#ffa45c'];
  const mint='#46e3b2',purple='#bc9dff',muted='#c2cfe3';
  const textAt=(x,y,t,fill=muted,size=19)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${fill}">${t}</text>`;
  const line=(x,y,u,v,stroke=mint,w=3)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
  const pulse=(x,y,u,v)=>`<circle r="6" fill="#ffffdf" class="signal"><animateMotion dur="${1.45/state.pace}s" repeatCount="indefinite" path="M${x} ${y}L${u} ${v}"/></circle>`;
  const svg=(label,h,body)=>`<svg role="img" aria-label="${label}" class="netArt" viewBox="0 0 560 ${h}">${body}</svg>`;
  const fruit=(pear,x,y,k)=>`<use href="#${pear?'greenPear':'redApple'}" transform="translate(${x} ${y}) scale(${k})"/>`;
  const box=(x,y,w,h,body,col='#637b94')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#162435" stroke="${col}" stroke-width="2"/>${body}`;
  function node(x,y,t,col=mint,r=34){
    return `<circle cx="${x}" cy="${y}" r="${r+5}" fill="${col}" fill-opacity=".09"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="#142436" stroke="${col}" stroke-width="3"/>${textAt(x,y+6,t,col,Math.min(22,r*.55))}`;
  }
  function machine(){
    let pins='';
    for(let i=0;i<6;i++)for(const p of [70,260]){
      const x=184+21+i*22;
      pins+=line(x,p,x,p+16,'#7794af',7);
    }
    return svg('Dues mesures entren a la caixa. La resposta és una pera.',328,art+
      line(100,125,203,125)+line(100,210,203,210)+line(350,166,455,166)+
      pulse(136,125,195,125)+pulse(136,210,195,210)+pulse(362,166,444,166)+pins+
      box(14,96,123,58,textAt(76,132,'180 g','#e4f0ff',24))+
      box(14,181,123,58,textAt(76,217,'12 cm','#e4f0ff',24))+
      box(182,90,183,170,box(196,104,155,142,textAt(274,202,'?',mint,81),'#317363'),mint)+
      fruit(1,474,234,.62)+textAt(75,310,'Mesures')+textAt(273,310,'Màquina',mint)+textAt(474,310,'Pera','#c5dc68'));
  }
  function brain(){
    let paths='';
    for(let i=0;i<9;i++){
      const angle=1+i*.54,dx=Math.cos(angle),dy=Math.sin(angle),x=115+61*dx,y=152+61*dy;
      paths+=line(115,152,x,y,purple,6);
      for(const sign of [-1,1])paths+=line(x,y,x+35*dx+sign*dy*21,y+35*dy-sign*dx*21,purple,3);
    }
    return svg('Neurona biològica esquemàtica i calculadora artificial',313,paths+
      line(115,152,242,152,purple,6)+pulse(115,152,242,152)+node(115,152,'',purple,29)+
      '<circle cx="115" cy="152" r="15" fill="#ad8eef"/>'+
      line(308,100,414,152)+line(308,204,414,152)+line(414,152,538,152)+
      pulse(308,100,414,152)+pulse(308,204,414,152)+pulse(414,152,538,152)+
      node(308,100,'1',mint,25)+node(308,204,'2',mint,25)+node(414,152,'+',mint,41)+
      textAt(130,290,'Neurona biològica',purple)+textAt(415,290,'Neurona artificial',mint));
  }
  function pair(){
    return svg('Les dues fruites pesen 160 g. La poma fa 8 cm i la pera en fa 12.',338,art+
      fruit(0,141,239,.77)+fruit(1,419,239,.77)+line(30,240,530,240,'#7892ad',2)+
      textAt(141,282,'Poma',color[0],23)+textAt(419,282,'Pera',color[1],23)+
      textAt(141,320,'160 g · 8 cm')+textAt(419,320,'160 g · 12 cm'));
  }
  function threshold(cm,active){
    const lit=cm>=10;
    return svg('Alçada de '+cm+' cm. '+(active?(lit?'Activada':'Apagada'):''),287,art+
      fruit(1,92,233,cm/18)+line(15,234,170,234,muted,2)+textAt(92,269,cm+' cm','white',24)+
      line(159,157,273,157)+pulse(159,157,273,157)+node(282,157,active?'≥ 10':cm+' cm',mint,54)+
      textAt(282,67,active?'Llindar':'Entrada',mint)+
      (active?line(338,157,455,157,lit?mint:muted)+node(463,157,lit?'1':'0',lit?mint:muted,38)+
        textAt(463,234,lit?'Activada':'Apagada',lit?mint:muted,22):''));
  }
  function weights(a,b){
    const edge=(x,y,v)=>{
      const col=v===0?'#687a90':v>0?mint:color[1];
      return line(x,y,361,140,col,1+3*Math.abs(v))+
        (v?pulse(x,y,361,140):'')+box(198,y<140?36:206,76,38,textAt(236,y<140?62:232,'× '+v,col),col);
    };
    return svg('Pesos de la massa i de l’alçada',283,edge(123,63,a)+edge(123,218,b)+
      textAt(74,69,'Massa','white',22)+textAt(74,225,'Alçada','white',22)+
      node(361,140,'+',mint,42)+line(403,140,445,140)+textAt(496,147,'Suma',mint,21));
  }
  function net(m,{columns=3,focus=-1,flow=-1,reverse=false,show=false}={}){
    const acts=activations(m),layers=m.model.net,depth=acts.length;
    const H=Math.max(254,Math.max(...acts.map(a=>a.length))*48+50);
    const X=l=>68+424*l/(depth-1),Y=(l,j)=>36+(H-39)*(j+.5)/acts[l].length;
    let edges='',nodes='';
    for(let l=0;l<Math.min(columns,depth);l++){
      const active=focus===-1||focus===l;
      const title=l===0?'Entrades':l===depth-1?'Sortides':depth===3?'Capa oculta':'Capa '+l;
      nodes+=textAt(X(l),23,title,active?mint:muted,depth>3?16:19);
      acts[l].forEach((value,j)=>{
        const x=X(l),y=Y(l,j),col=l===depth-1?color[j]:mint;
        if(l)acts[l-1].forEach((_,i)=>{
          const u=X(l-1),v=Y(l-1,i),w=layers[l-1][j][i];
          edges+=line(u,v,x,y,w>0?'#47dbb4a8':'#ff995eb0',1+3*Math.abs(w));
          if(flow===l)edges+=reverse?pulse(x,y,u,v):pulse(u,v,x,y);
        });
        const t=l===0?(show?fmt(value,1):['Massa','Alçada'][j]):l===depth-1?(show?pct(value):['Poma','Pera'][j]):show?fmt(value,2):'N'+(j+1);
        const r=acts[l].length>4?19:acts[l].length>2?26:depth>3?39:45;
        nodes+=`<g opacity="${active?1:.4}">${node(x,y,t,col,r)}</g>`;
      });
    }
    return svg('Xarxa amb '+m.hidden.join(', ')+' neurones a les capes ocultes',H,edges+nodes);
  }
  const bars=m=>`<div class="neurBars">${probabilities(m).map((v,i)=>bar(i?'Pera':'Poma',v,color[i])).join('')}</div>`;
  const formula=html=>'<div class="formula">'+html+'</div>';
  function rows(data,labels){
    return '<table class="neurTable"><thead><tr>'+labels.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+data.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  function graph(m,validation=false){
    const hist=m.model.history,top=Math.max(1,...hist.map(pair=>Math.max(...pair.map(g=>g.loss))));
    const X=i=>61+471*i/Math.max(1,hist.length-1),Y=n=>223-173*n/top;
    let body=textAt(69,26,'Error',muted,17);
    for(let i=0;i<=4;i++){
      const y=Y(i*top/4);
      body+=line(61,y,532,y,'#48566a',1)+textAt(30,y+5,fmt(i*top/4),muted,15);
    }
    const ticks=Math.min(5,hist.length-1);
    for(let i=0;i<=ticks;i++){
      const n=Math.round(i*(hist.length-1)/(ticks||1));
      body+=textAt(X(n),247,n,muted,16);
    }
    for(let k=0;k<=(validation?1:0);k++)body+=`<polyline points="${hist.map((g,i)=>X(i)+','+Y(g[k].loss)).join(' ')}" fill="none" stroke="${k?purple:mint}" stroke-width="3.5" stroke-linejoin="round"/>`;
    return svg('Error per època',284,body+textAt(290,276,'Èpoques',muted,17))+
      '<div class="legend">'+key('Entrenament','var(--mint)')+(validation?key('Validació','var(--purple)'):'')+'</div>';
  }
  function batch(){
    return svg('Les dotze fruites d’entrenament',232,art+examples.map(([g,h,c],i)=>{
      const x=50+(i%6)*92,y=74+Math.floor(i/6)*115;
      return fruit(c,x,y,c?.24:.32)+textAt(x,y+25,i+1,done()?mint:muted,17);
    }).join(''));
  }
  const rates=[.01,.25,2],widths=[2,4,8];
  function valley(){
    const k=state.speed,sizes=[.84,.36,-1.02],points=[-.8];
    for(let i=0;i<6;i++)points.push(points.at(-1)*sizes[k]);
    const pos=v=>[280+242*v,144-118*v*v];
    const path=Array.from({length:51},(_,i)=>pos(i/25-1)).join(' ');
    return svg('Analogia del descens a una vall',166,`<polyline points="${path}" fill="none" stroke="#7186a4" stroke-width="3"/>
      <polyline points="${points.map(pos).join(' ')}" fill="none" stroke="${mint}" stroke-width="2" stroke-dasharray="6 4"/>`+
      points.map((v,i)=>`<circle cx="${pos(v)[0]}" cy="${pos(v)[1]}" r="${i===6?8:4}" fill="${i===6?color[1]:mint}"/>`).join('')+textAt(280,33,'Sis passos per la vall',muted,17));
  }
  function metrics(m){
    const [tr,te]=measures(m);
    return rows([['Entrenament',Math.round(12*tr.acc)+' / 12',fmt(tr.loss,3)],['Validació',Math.round(5*te.acc)+' / 5',fmt(te.loss,3)]],['Grup','Encerts','Error']);
  }
  function config(v){return trained(v.rounds,v.size,v.depth,v.rate)}
  function calculation(){
    const m=trained(),a=activations(m);
    const lines=m.model.net[0].map(([w1,w2,b],i)=>{
      const sum=.6*w1+.8*w2+b;
      return '<h3>Neurona N'+(i+1)+'</h3><p>Massa · 0,6 × ('+fmt(w1,3)+') = '+fmt(.6*w1,3)+
        '<br>Alçada · 0,8 × ('+fmt(w2,3)+') = '+fmt(.8*w2,3)+'<br>Biaix · '+fmt(b,3)+
        '</p><p>La suma dona <b>'+fmt(sum,3)+'</b>. La neurona transforma aquesta suma en una resposta de <b>'+fmt(a[1][i],2)+'</b>.</p>';
    });
    help(title('settings','Com surten aquests nombres?')+'<p>Les dues neurones reben els mateixos nombres. Els multipliquen per pesos diferents i hi sumen el biaix. Després una funció anomenada tanh limita la resposta entre −1 i 1.</p>'+lines.join('')+'<p>Hem arrodonit els nombres de la pantalla. La xarxa conserva tots els decimals.</p>');
  }
  const configRow=v=>{
    const [a,b]=measures(config(v));
    return [v.depth+' × '+v.size,fmt(v.rate),v.rounds,Math.round(a.acc*12)+'/12',Math.round(b.acc*5)+'/5'];
  };
  function picture(){
    const p=phase(),s=state,k=s.step,base=trained();
    switch(k){
      case 1:return p?brain():machine();
      case 2:return threshold(s.height,false);
      case 3:return threshold(s.thresholdHeight,true);
      case 4:return threshold(8,done());
      case 5:return pair();
      case 6:return weights(s.mass,s.tall)+formula('Massa × '+s.mass+' &nbsp; + &nbsp; Alçada × '+s.tall);
      case 7:return rows([['Massa','180 ÷ 300 = 0,6','× 1',p?'0,6':'?'],['Alçada','12 ÷ 15 = 0,8','× 3',p?'2,4':'?']],['Dada','Transformació','Pes','Aportació'])+
        (p>=2?formula('0,6 + 2,4 = 3'):'')+(p>=3?formula('3 ≥ 2 &nbsp; ✓'):'')+(p>=4?formula('Activació = 1'):'');
      case 8:return weights(0,s.signed)+formula('0,8 × ('+s.signed+') = '+fmt(.8*s.signed));
      case 9:return svg('Una o dues neurones',275,line(86,75,405,75)+line(86,211,405,75)+
        (p?line(86,75,405,211)+line(86,211,405,211,color[1])+node(405,211,'N2',purple,44):'')+
        node(86,75,'Massa',mint,46)+node(86,211,'Alçada',mint,46)+node(405,75,'N1',mint,44));
      case 10:return p?net(base,{columns:p}):pair();
      case 11:return net(base,{focus:s.layer})+formula(['Les dues mesures','Combinacions de pistes','Una resposta per fruita'][s.layer]);
      case 12:return net(base,{show:p>=1,columns:Math.min(p+1,3),flow:p===2?1:p>=3?2:-1})+
        (p>=3?bars(base):formula(p?'180 ÷ 300 = 0,6 &nbsp; · &nbsp; 12 ÷ 15 = 0,8':'180 g &nbsp; · &nbsp; 12 cm'));
      case 13:return svg('Predicció poma i fruita real pera',240,art+fruit(0,142,171,.76)+fruit(1,418,171,.59)+textAt(142,213,'Predicció',color[0])+textAt(418,213,'Realitat',color[1]))+bars(base);
      case 14:return barsForError(s.confidence);
      case 15:{
        const after=trained(1,2,1,.25,true);
        const changes=[['Massa → N1',0,0,0],['Alçada → N1',0,0,1],['N1 → Pera',1,1,0]].map(([t,l,j,i])=>[t,fmt(base.model.net[l][j][i],3),p===3?fmt(after.model.net[l][j][i],3):'…']);
        return net(p===3?after:base,{flow:p===1?2:p===2?1:-1,reverse:true})+
          rows(changes,['Connexió','Abans','Després'])+(p===3?formula('Pera · '+pct(probabilities(base)[1])+' → '+pct(probabilities(after)[1])):'');
      }
      case 16:return batch()+formula(done()?'12 exemples · 1 època':'12 exemples · 0 èpoques');
      case 17:{
        const m=trained(s.epochs);
        return graph(m)+formula(s.epochs+' '+(s.epochs===1?'època':'èpoques')+' · Error '+fmt(measures(m)[0].loss,3));
      }
      case 18:{
        const m=trained(40,2,1,rates[s.speed]);
        return valley()+graph(m)+formula('Ritme '+fmt(rates[s.speed])+' · Error final '+fmt(measures(m)[0].loss,3));
      }
      case 19:return net(trained(40,s.width))+rows(widths.map((w,i)=>{
        const [tr,te]=measures(trained(40,w));
        return s.widths&(1<<i)?[w,Math.round(tr.acc*12)+'/12',Math.round(te.acc*5)+'/5']:[w,'—','—'];
      }),['Neurones','Conegudes','Noves']);
      case 20:{
        const m=trained(p?180:35);
        return graph(m,true)+metrics(m);
      }
      case 21:return net(s.trials.length?config(s.trials.at(-1)):fresh(s.size,s.depth),{columns:s.depth+2})+
        (s.trials.length?rows(s.trials.map(configRow),['Capes × N','Ritme','Voltes','Coneix','Noves']):formula('Construeix la teva xarxa'));
    }
  }
  function barsForError(n){
    const loss=-Math.log(n/100);
    return '<div class="neurBars">'+bar('Poma',(100-n)/100,color[0])+bar('Pera · resposta correcta',n/100,color[1])+'</div>'+
      formula('Error = '+fmt(loss,3))+`<div class="bar"><div style="width:${100*loss/Math.log(100)}%;--c:#ff8b79"></div></div>`;
  }
  const slider=(id,desc,lo,hi,unit='')=>range('nn'+id,desc,state[id],lo,hi,1,unit);
  const checkButton=(label='Comprova-ho')=>btn('nnAct','',label,label,'primary');
  function page(){
    const s=state,p=phase();
    let heading,body,ask,success,controls='',answers,answer,wrong;
    const prompt=(h,b,q,f)=>{heading=h;body=b;ask=q;success=f};
    const quiz=(a,i,f)=>{answers=a;answer=i;wrong=f};
    switch(s.step){
      case 1:
        if(!p){
          prompt('Què hi ha dins la màquina?','A la fruiteria hem mesurat una fruita de <b>180 g i 12 cm</b>. El model del primer laboratori ha dit «pera». Avui provarem una altra manera d’arribar a una resposta.','Com pot una màquina combinar dos nombres per triar una fruita?','');
          controls=checkButton('Obre la màquina');
        }else{
          prompt('Coneix la neurona','Les neurones del cervell es comuniquen mitjançant senyals. Aquesta idea va inspirar una calculadora molt senzilla, la '+word('Neurona')+' artificial. Rep nombres, els combina i envia una resposta.','Què rep la neurona artificial d’aquest dibuix?','Rep dos nombres i els combina. El dibuix del cervell és una comparació. Les neurones biològiques són molt més complexes.');
          quiz(['Dos nombres','Una fotografia'],0,'Mira les dues connexions de la dreta. Porten un 1 i un 2.');
        }break;
      case 2:
        prompt('Donem-li una dada','Una '+word('Entrada')+' és un nombre que arriba a la neurona. Comencem només amb l’alçada. Mou el control i mira com canvien la pera i el nombre.','Fes que la pera arribi als 12 cm.','Ara la neurona rep un 12. Encara li falta una regla per saber què n’ha de fer.');
        controls=slider('height','Alçada',6,15,' cm')+checkButton();wrong='Mira el nombre al costat del control. Mou-lo fins que marqui 12 cm.';break;
      case 3:
        prompt('Un interruptor per a l’alçada','Decidim que una fruita és alta si arriba als 10 cm. Aquest límit és el '+word('Llindar')+'. Amb menys de 10, la neurona dona 0. Amb 10 o més, dona 1. Aquesta resposta és l’'+word('Activació')+'.','Prova una fruita baixa i deixa el control just on s’encén.','Quan arriba als 10 cm, la neurona s’activa. El signe ≥ vol dir «més gran o igual que».');
        controls=slider('thresholdHeight','Alçada',6,15,' cm')+checkButton();wrong='Busca el primer valor que dona un 1. Comença a 8 cm i puja d’un en un.';break;
      case 4:
        prompt('Prediu la resposta','La poma fa 8 cm. Mantenim el llindar de 10 cm. La '+word('Sortida')+' és el nombre que envia la neurona.','Quina sortida esperes?','8 és més petit que 10. La neurona envia un 0. Només ha decidit si la fruita és alta. Encara no sap si és poma o pera.');
        quiz(['1 · Activada','0 · Apagada'],1,'Per activar-se hauria d’arribar als 10 cm. A la poma li falten 2 cm.');break;
      case 5:
        prompt('Quina pista ens ajuda?','Recuperem dues fruites conegudes. La balança ens diu la massa en grams. El regle ens diu l’alçada en centímetres.','Quina dada permet distingir aquesta parella?','En aquesta parella l’alçada és més útil. En una altra mostra, la massa també podria ser una bona pista.');
        quiz(['La massa','L’alçada'],1,'Totes dues tenen la mateixa massa. Si només rebem 160 g, com podríem distingir-les?');break;
      case 6:
        prompt('Donem força a cada pista','Cada connexió té un '+word('Pes')+', un nombre que multiplica la dada que hi passa. El pes de la connexió no es mesura en grams. Amb un pes de 0, la dada no aporta res.','Anul·la la massa i fes que l’alçada compti el triple.','La línia més gruixuda multiplica per 3. La massa continua sent una entrada, però amb pes 0 no modifica la suma.');
        controls=slider('mass','Pes de la connexió de massa',0,3)+slider('tall','Pes de la connexió d’alçada',0,3)+checkButton();wrong='Vols que la massa aporti zero i que cada unitat d’alçada compti tres vegades.';break;
      case 7:
        prompt('Fem el càlcul junts',[
          'Tornem a la pera de 180 g i 12 cm. Per treballar amb nombres de mida semblant, dividim els grams per 300 i els centímetres per 15. Són les referències que hem triat. Ara provarem pesos 1 i 3.',
          'La massa aporta 0,6 × 1. L’alçada aporta 0,8 × 3, és a dir, 0,8 + 0,8 + 0,8.',
          'La suma és 3. Per a aquest exemple, escollim un llindar de 2.',
          'La suma arriba al llindar. Recorda què feia l’interruptor.'
        ][p],['Què aporta cada dada?','Ara ajuntem les dues aportacions.','El 3 arriba al 2?','Quina resposta envia?'][p],
        'S’activa perquè 3 és més gran que 2. També podríem sumar −2 al resultat i comparar amb zero. Aquest terme que afegim és el '+word('Biaix')+'.');
        if(p<3)controls=checkButton(['Multiplica','Suma','Compara amb el llindar'][p]);else quiz(['0 · Apagada','1 · Activada'],1,'El 3 supera el llindar de 2. Això activa la neurona.');break;
      case 8:
        prompt('I si el pes és negatiu?','Deixem només el senyal de l’alçada, que val 0,8. Si el multipliques per un pes positiu, suma. Amb un pes negatiu, resta. El verd indica un pes positiu i el taronja, un de negatiu.','Quin pes converteix 0,8 en −1,6?','0,8 × (−2) = −1,6. El gruix de la connexió ens diu la força. El color ens diu el signe.');
        controls=slider('signed','Pes de la connexió',-3,3)+checkButton();wrong='Dues vegades 0,8 fan 1,6. El pes ha de tenir signe negatiu.';break;
      case 9:
        prompt('Una neurona més','Una sola neurona combina les mesures d’una manera. Una segona neurona pot rebre les mateixes dades i valorar-les amb uns altres pesos.','Afegeix una segona calculadora.','Ara tenim N1 i N2. Totes dues reben les mateixes entrades. Els pesos poden ser diferents i, per tant, les respostes també.');
        controls=checkButton('Afegeix una neurona');break;
      case 10:
        prompt('Construïm la xarxa',['Recuperem la massa i l’alçada. Dibuixarem la xarxa per parts.','Aquests dos punts representen les mesures. Connectem-los a les dues neurones.','N1 i N2 han de poder enviar les seves respostes. Afegim una sortida per a cada fruita.'][p],
          ['Per on entren les dades?','Quines neurones combinaran les mesures?','On veurem la predicció?'][p],
          'Ja tenim una xarxa neuronal. Cada línia és una connexió amb un pes. Aquests pesos inicials s’han triat a l’atzar. Encara no ha après.');
        controls=checkButton(['Afegeix les entrades','Connecta N1 i N2','Afegeix les sortides'][p]);break;
      case 11:
        prompt('Què és una capa?','Cada columna agrupa elements que fan una feina semblant. El grup del mig s’anomena '+word('Capa oculta')+' perquè ni li donem directament les mesures des de fora ni en llegim la decisió final.','Explora les tres columnes, una a una.','Les entrades reben dades, la capa oculta les transforma i les sortides donen una resposta. Les neurones del mig poden respondre gradualment, com un regulador de llum.');
        controls=group(['Entrades','Oculta','Sortides'],s.seen)+
          (s.seen?'<p>'+['Hi entren la massa i l’alçada transformades.','Les dues neurones calculen sumes amb pesos i biaixos. La funció tanh les converteix en valors entre −1 i 1.','Transformem els dos resultats en percentatges que sumen 100. La sortida més alta indica la predicció.'][s.layer]+'</p>':'');break;
      case 12:
        prompt('El viatge de les dades',[
          'Enviem a la xarxa sense entrenar la pera de 180 g i 12 cm. Observa els impulsos lluminosos.',
          'Els dos nombres d’entrada són 0,6 i 0,8. Ara cada neurona multiplica, suma i transforma el resultat.',
          'N1 i N2 han combinat les mateixes entrades amb pesos diferents. Una resposta negativa és possible. Les sortides combinaran aquestes dues respostes per donar un percentatge a cada fruita.',
          'La barra més llarga és la resposta que proposa ara la xarxa.'
        ][p],['Preparem les mesures.','Fem treballar la capa oculta.','Enviem els resultats a les sortides.','Quina fruita prediu la xarxa?'][p],
        'La xarxa tria poma. Però recordes quina fruita estàvem mesurant?');
        if(p<3)controls=checkButton(['Envia les dades','Calcula les activacions','Mira les sortides'][p]);else quiz(['Poma','Pera'],0,'La pregunta és què diu la màquina. Mira quin percentatge és més alt.');break;
      case 13:
        prompt('La màquina s’ha equivocat','La '+word('Predicció')+' és «poma». Però tenim una pera a les mans. Nosaltres en sabem el nom perquè l’hem vista. La xarxa només n’ha rebut dos nombres.','Quina etiqueta li hem de donar per ajudar-la a corregir-se?','La resposta correcta és «pera». Ara podem comparar la predicció amb la realitat. Aquesta diferència ens ajudarà a aprendre.');
        quiz(['Poma','Pera'],1,'L’etiqueta ha de descriure la fruita que hem mesurat, encara que la màquina digui una altra cosa.');break;
      case 14:
        prompt('Fins a quin punt falla?','L’'+word('Error')+' penalitza la xarxa quan dona poca confiança a la fruita correcta. Simula dues prediccions. Mira la barra vermella mentre canvies el percentatge de pera.','Prova un 40 % i després deixa la pera al 10 %.','En tots dos casos tria poma. Però al 10 % de pera està molt més segura de la resposta equivocada. Per això l’error és més gran.');
        controls=slider('confidence','Percentatge per a la pera',1,99,' %')+checkButton();wrong='Desplaça el control fins al 10 % de pera. També pots fer servir les fletxes del teclat.';break;
      case 15:
        prompt('Aprenem de l’error',[
          'Recuperem la predicció real. La '+word('Retropropagació')+' calcula com influeix cada connexió en l’error. Comencem per les sortides.',
          'El càlcul avança enrere. Ara busquem com hi han contribuït els pesos de la capa oculta.',
          'Ja tenim les indicacions per corregir els pesos i els biaixos. La taula mostra tres connexions de la xarxa.'
        ][p],['Seguim el camí de tornada.','Continuem fins a les entrades.','Fem una correcció amb aquesta pera.'][p],
        'Ara la xarxa tria pera. Observa els tres pesos abans i després. Una correcció ha ajudat amb aquesta fruita. Què passarà amb les altres?');
        controls=checkButton(['Revisa les sortides','Revisa la capa oculta','Ajusta els pesos'][p]);break;
      case 16:
        prompt('Una volta sencera','Per comparar els experiments, tornem a la xarxa inicial. Aquest cop li donem 12 fruites etiquetades. Calcularem els errors de totes i farem una correcció conjunta. Una volta completa és una '+word('Època')+'.','Passa per les 12 fruites una vegada.',
          'Has completat una època. Ara encerta '+Math.round(measures(trained(1))[0].acc*12)+' de 12 fruites conegudes. Cada nova volta és una oportunitat de corregir els pesos.');
        controls=checkButton('Entrena una època');break;
      case 17:
        prompt('Llegim la gràfica','A baix comptem les èpoques. A l’esquerra mesurem l’error mitjà. Com més baixa és la línia, millor respon la xarxa als exemples que li ensenyem.','Arriba a 30 èpoques o més. Pots fer-ho al teu ritme.',
          'L’error inicial era '+fmt(measures(trained())[0].loss,3)+'. Després de '+s.epochs+' voltes és '+fmt(measures(trained(s.epochs))[0].loss,3)+'. Ara caldrà veure si funciona amb dades noves.');
        controls='<div class="nnGroup">'+btn('one','','+1 època')+btn('ten','','+10 èpoques')+btn('auto',clock?'pause':'play',clock?'Pausa':'Automàtic')+'</div>';break;
      case 18:
        prompt('Quina mida de pas convé?','Imagina que baixes al fons d’una vall. Un pas curt et fa avançar poc. Un pas massa llarg pot dur-te a l’altre vessant. El '+word('Ritme d’aprenentatge')+' regula la mida de les correccions.','Prova els tres ritmes. A sota de la vall veuràs l’error real en 40 èpoques.',
        'En aquest experiment el ritme 0,25 ha funcionat millor. Amb 0,01 avança poc. Amb 2 l’error fa salts. El ritme adequat depèn del problema.');
        controls=group(['Curt · 0,01','Mitjà · 0,25','Llarg · 2'],s.speeds);break;
      case 19:
        prompt('Més neurones, més encerts?','Comparem una capa oculta de 2, 4 i 8 neurones. Totes tenen les mateixes 12 fruites, el mateix ritme i 40 èpoques. En reservem cinc per a la '+word('Validació')+'.','Entrena les tres xarxes i compara la columna «Noves».',
        'Aquí les tres xarxes encerten quatre fruites noves de cinc. Afegir neurones no garanteix més encerts. Amb tan poques fruites, convé repetir la prova amb més exemples.');
        controls=group(widths.map(n=>n+' neurones'),s.widths);break;
      case 20:
        prompt('Aprèn o memoritza?','Pots memoritzar les solucions dels deures i fallar problemes nous. A una xarxa li pot passar una cosa semblant. En diem '+word('Sobreajustament')+'. A les 35 èpoques, mira l’error de validació de color lila.','Entrena més i compara les dues línies.',
        'L’error verd continua baixant, però el lila passa de '+fmt(measures(trained(35))[1].loss,3)+' a '+fmt(measures(trained(180))[1].loss,3)+'. Encara encerta quatre de cinc, però té més confiança quan falla. És un indici de sobreajustament.');
        controls=checkButton('Arriba a 180 èpoques');break;
      case 21:
        prompt('Construeix la teva xarxa','Tria quantes capes ocultes vols i quantes neurones hi haurà a cadascuna. Entrena la xarxa. Després canvia una sola cosa per investigar quin efecte té.','Compara dues configuracions i explica què has descobert.',
          'Has construït, entrenat i comparat xarxes. El disquet desa els teus resultats i la reflexió. A Experimenta podràs dibuixar exemples i modificar cada connexió.');
        controls=challenge();break;
    }
    return {heading,body,ask,success,controls,answers,answer,wrong};
  }
  function group(labels,mask){
    return '<div class="nnGroup">'+labels.map((t,i)=>btn('nnGroup'+i,'',(mask&(1<<i)?'✓ ':'')+t,t,mask&(1<<i)?'active':'')).join('')+'</div>';
  }
  function challenge(){
    const s=state;
    return '<div class="nnFields">'+select('nnDepth','Capes ocultes',{1:1,2:2,3:3},s.depth)+
      select('nnSize','Neurones per capa',{2:2,4:4,8:8},s.size)+
      select('nnRate','Ritme',{'.01':'0,01','.05':'0,05','.25':'0,25','.5':'0,5','2':'2'},s.rate)+
      slider('rounds','Èpoques',1,200)+'</div>'+btn('nnTrain','play','Entrena i compara','Entrena i compara','primary')+
      (s.trials.length>1?`<label class="field">Què has canviat? Què ha passat amb les fruites noves?
      <textarea id="nnNote" rows="3" maxlength="1200" placeholder="He canviat… He observat…">${esc(s.note)}</textarea></label>`+checkButton('Acaba el repte'):'');
  }
  function draw(){
    $('nnScene').innerHTML=picture();
  }
  function move(n){
    stop();state.step=n;render(true);
    if(innerWidth<781)$('fruitLesson').scrollIntoView({block:'start'});
  }
  function finish(){stop();setPhase(maxPhases[state.step-1]);render(true)}
  function retry(msg){
    $('nnRetry').textContent=msg;$('nnRetry').hidden=false;
  }
  function again(){
    const s=state,k=s.step;
    stop();setPhase(0);
    if(k===11)s.seen=0;
    if(k===17)s.epochs=1;
    if(k===18)s.speeds=0;
    if(k===19)s.widths=0;
    if(k===21){s.note='';s.trials=[]}
    render();
  }
  function presentStep(c){
    const k=state.step;
    const repeatable=[11,17,18,19].includes(k);
    let controls=c.controls;
    if(c.answers)controls='<div class="nnGroup">'+c.answers.map((t,i)=>btn('nnAnswer'+i,'',t)).join('')+'</div>';
    const feedback=`<div class="explanation" role="status"><strong>${icon('bulb')}${k===21?'Repte superat!':'Què hem descobert?'}</strong><p>${c.success}</p></div>`;
    return `<h2 tabindex="-1" id="nnHeading">${c.heading}</h2>
      ${done()?'':'<p>'+c.body+'</p>'}
      ${done()&&!repeatable?'':`<div class="fruitTask">${done()?'':'<b>'+c.ask+'</b>'}${controls}
      <p class="fruitRetry" id="nnRetry" role="status" hidden></p>
      ${done()?'':'<details><summary>Necessito una pista</summary><p>'+hints[k-1]+'</p></details>'}</div>`}
      ${done()?feedback+btn('nnNext','next',k===21?'Ves a Experimenta':'Continua',k===21?'Ves a Experimenta':'Continua','primary'):''}`;
  }
  function render(focus=false){
    const s=state,k=s.step,b=block(),p=phase(),c=page();
    const titles=['La caixa misteriosa','Una entrada','El llindar','Fes una predicció','Dues pistes','El pes de la connexió','Quatre operacions','Pes positiu o negatiu','Dues neurones','Construcció de la xarxa','Les tres capes','De les dades a la resposta','Predicció i realitat','La confiança importa','Correcció dels pesos','Les 12 fruites','Error d’entrenament','La vall i la xarxa','Comparació de xarxes','Entrenament i validació','Les teves proves'];
    $('fruitLesson').innerHTML=`<div class="fruitHeading"><h1>Dins la xarxa neuronal</h1>
      <div class="fruitProgress"><div class="row"><span>Pas ${k} de 21</span><span>${blocks[b]}</span></div>
        <div class="steps">${s.phases.map((v,i)=>'<i class="'+(k===i+1?'present':v===maxPhases[i]?'past':'')+'"></i>').join('')}</div>
      </div></div>
      <nav class="nnNav" aria-label="Blocs de la pràctica">${blocks.map((t,i)=>btn('block'+i,'',(i+1)+'. '+t,t,i===b?'active':'')).join('')}
        ${btn('nnGlossary','book','Diccionari')}</nav>
      <div class="fruitDesk"><div class="fruitBoard">
        <div class="boardTitle">${icon(k<9?'bulb':k<16?'data':'chart')}${k===1&&p?'Del cervell a la calculadora':titles[k-1]}</div>
        <div id="nnScene">${picture()}</div>
        ${k===12&&p>=2?btn('nnMath','settings','Veure els càlculs de N1 i N2'):''}
        ${[12,15].includes(k)?'<div class="nnPace">'+btn('nnReplay','reset','Repeteix')+(k===12&&p>=2||k===15&&p>0&&p<3?btn('nnFreeze','pause','','Pausa els impulsos'):'')+select('nnPace','Velocitat',{'.5':'Lenta',1:'Normal',2:'Ràpida'},s.pace)+'</div>':''}
        ${k===21?'<small>Es mostren les últimes sis proves. N indica les neurones de cada capa. L’esquema correspon a l’última prova feta.</small>':''}
        </div><div class="fruitText">${presentStep(c)}</div>
      </div><div class="fruitFoot">${k>1||p?btn('nnBack','prev','Enrere'):'<span></span>'}
      <small>Bloc ${b+1} de 5 · ${blocks[b]}</small>
      ${btn('nnRestart','reset',k===21?'Reinicia el repte':'Repeteix el pas','Repeteix el pas','plain')}</div>`;
    if(focus)$('nnHeading').focus({preventScroll:true});
    document.querySelectorAll('.term').forEach(el=>el.onclick=()=>dictionary(+el.dataset.term));
    on('nnGlossary',()=>dictionary());
    starts.forEach((v,i)=>on('block'+i,()=>move(v)));
    on('nnNext',()=>{if(k===21)$('basic').click();else move(k+1)});
    Notebook.guideRendered(k===21?'nnNext':null);
    on('nnRestart',()=>{
      if(k!==21||!s.trials.length)return again();
      help(title('reset','Vols esborrar les proves i la reflexió?')+'<div class="row answers">'+btn('keep','','Conserva-les')+btn('eraseTrial','','Esborra-les')+'</div>');
      on('keep',()=>document.querySelector('dialog').close());
      on('eraseTrial',()=>{document.querySelector('dialog').close();again()});
    });
    on('nnReplay',again);
    on('nnMath',calculation);
    on('nnFreeze',()=>{
      const stage=$('nnScene').querySelector('svg');
      if(stage.animationsPaused())stage.unpauseAnimations();else stage.pauseAnimations();
      const paused=stage.animationsPaused(),label=paused?'Reprèn els impulsos':'Pausa els impulsos';
      $('nnFreeze').innerHTML=icon(paused?'play':'pause');
      $('nnFreeze').title=label;$('nnFreeze').setAttribute('aria-label',label);
    });
    on('nnPace',e=>{s.pace=+e.target.value;render()},'change');
    on('nnBack',()=>{
      stop();
      if(p){setPhase(p-1);render(true)}
      else if(k>1)move(k-1);
    });
    c.answers?.forEach((_,i)=>on('nnAnswer'+i,()=>{
      if(i===c.answer)finish();
      else{$('nnAnswer'+i).classList.add('tryAgain');retry(c.wrong)}
    }));
    for(const id of ['height','thresholdHeight','mass','tall','signed','confidence','rounds']){
      on('nn'+id,e=>{s[id]=+e.target.value;$('nnRetry').hidden=true;if(k!==21)draw()},'input');
    }
    on('nnAct',()=>{
      const goals={2:s.height===12,3:s.thresholdHeight===10,6:s.mass===0&&s.tall===3,8:s.signed===-2,14:s.confidence===10};
      if(goals[k]===false)return retry(c.wrong);
      if(k===21&&s.note.trim().length===0)return retry('Escriu què ha canviat entre les proves. No cal que les dues xarxes tinguin resultats diferents.');
      setPhase(p+1);render(true);
    });
    for(let i=0;i<3;i++)on('nnGroup'+i,()=>{
      const prop=k===11?'seen':k===18?'speeds':'widths';
      s[prop]|=1<<i;
      if(k===11)s.layer=i;
      if(k===18)s.speed=i;
      if(k===19)s.width=widths[i];
      if(s[prop]===7)setPhase(1);
      render();
    });
    const advance=n=>{
      const completed=done();
      s.epochs=Math.min(200,s.epochs+n);
      if(s.epochs>=30)setPhase(1);
      if(s.epochs>=200||clock&&s.epochs>=60)stop();
      if(clock&&completed===done()){
        draw();
        if(completed)$('fruitLesson').querySelector('.explanation p').innerHTML=page().success;
      }else render();
    };
    on('one',()=>{stop();advance(1)});on('ten',()=>{stop();advance(10)});
    on('auto',()=>{
      if(clock)stop();
      else clock=setInterval(()=>advance(1),130);
      render();
    });
    if(k===17){
      $('one').disabled=$('ten').disabled=s.epochs>=200;
      $('auto').disabled=s.epochs>=60;
    }
    for(const id of ['Depth','Size','Rate'])on('nn'+id,e=>{
      s[id.toLowerCase()]=+e.target.value;
      if(!s.trials.length)draw();
    },'change');
    on('nnNote',e=>s.note=e.target.value,'input');
    on('nnTrain',()=>{
      const {depth,size,rate,rounds}=s;
      if(s.trials.length){
        const prev=s.trials.at(-1),delta=[depth!==prev.depth,size!==prev.size,rate!==prev.rate,rounds!==prev.rounds].filter(Boolean).length;
        if(!delta)return retry('Aquesta configuració ja és la de l’última prova. Canvia un sol paràmetre.');
        if(delta>1)return retry('Has canviat diverses coses. Per saber quina influeix, canvia’n només una respecte de l’última prova.');
      }
      s.trials.push({depth,size,rate,rounds});s.trials=s.trials.slice(-6);render();
    });
  }
  function showHelp(){
    if(clock){stop();render()}
    help(title('book','Dins la xarxa neuronal')+`<p>Segueix els 21 passos o tria un dels cinc blocs. Pots demanar una pista, repetir el pas i tocar les paraules subratllades per consultar el diccionari.</p>
    <h3>Pas ${state.step} · ${page().heading}</h3><p>${hints[state.step-1]}</p>
    <h3>Com treballa el model?</h3><p>Primer fem operacions a mà amb una neurona que té un llindar. A partir del tercer bloc treballem amb una xarxa que admet respostes graduals. Les mesures de la fruita es divideixen per 300 i 15.</p>
    <p>Les pràctiques independents parteixen dels mateixos pesos inicials per a una mateixa estructura. El pas 15 mostra una correcció amb una sola pera. A partir del 16 entrenem amb els 12 exemples i reservem cinc fruites per avaluar.</p>
    <p>El disquet desa els passos, les proves i el text del repte en un fitxer JSON. La carpeta permet recuperar-los. Desa abans de tancar.</p>`);
  }
  return {render,stop,save,restore,validate,defaults:initial,progress,showHelp};
})();
