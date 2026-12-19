'use strict';
const ReinforcementLesson=(()=>{
  const G=QGame;
  const blocks=['Tu jugues','El robot','La memòria','Entrenem','Els reptes'],starts=[1,5,9,14,19];
  const arrows=['→','↓','←','↑'],names=['Dreta','Avall','Esquerra','Amunt'];
  const themes=['Magatzem','Explorador de Mart','Ratolí i formatge','Robot aspirador','Robot de rescat'];
  const concepts=['Agent','Entorn','Estat','Acció','Recompensa'];
  const definitions=['El moviment que tria','El robot','Els punts que rep','La casella on és','El laberint'];
  const cycle=['Observa','Decideix','Actua','Rep punts','Aprèn'];
  const examples=['Xoc gratuït','Pas gratuït','Pas amb premi'],presets=[{hit:0},{cost:0},{cost:12}];
  const raceRates=[0,25,100],palette=['#71bcff','#4ce3b1','#ffae62'];
  const route=G.shortest(G.walls),custom=()=>G.fresh({walls:[6,7,8,16,17,18]});
  const defaults=()=>({
    step:1,done:Array(21).fill(false),human:Array.from({length:4},()=>G.fresh()),best:null,
    matched:[],phase:0,rookie:G.fresh({explore:100}),seen:[],selected:0,wave:0,inspected:[],
    student:G.fresh(),bet:-1,racers:[],rounds:0,exam:false,rules:[],rule:0,settings:[100,-20,-1],
    changed:null,blocked:false,adapted:false,project:custom(),theme:0,edited:false,checked:false,note:''
  });
  let v=defaults(),job=null,clock=null,watch=false,tag=null,focusRace=1,flash=false;
  const save=()=>structuredClone(v);
  function validate(o){
    const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
    const finite=n=>Number.isFinite(n)&&Math.abs(n)<1e6;
    const bool=b=>typeof b==='boolean',cell=p=>int(p,0,24),dir=a=>int(a,0,3);
    const list=(l,max,fn)=>Array.isArray(l)&&l.length<=max&&l.every(fn);
    const arr=(l,n,fn)=>list(l,n,fn)&&l.length===n;
    const score=r=>r&&int(r.turn,1,100)&&int(r.hits,0,r.turn)&&finite(r.score)&&bool(r.success);
    const last=t=>t&&cell(t.from)&&cell(t.to)&&dir(t.a)&&[t.reward,t.future,t.target,t.after].every(finite)&&arr(t.before,4,finite)&&['manual','test','explore','tie','best'].includes(t.reason);
    const agent=m=>m&&list(m.walls,23,n=>int(n,1,23))&&int(m.hit,-50,0)&&int(m.goal,10,200)&&int(m.cost,-10,15)&&int(m.explore,0,100)&&
      int(m.seed,0,4294967295)&&arr(m.q,25,l=>arr(l,4,finite))&&int(m.episodes,0,1e8)&&list(m.log,100,score)&&(!m.first||score(m.first))&&
      (!m.last||last(m.last))&&cell(m.pos)&&finite(m.score)&&int(m.turn,0,100)&&int(m.hits,0,m.turn)&&arr(m.path,m.turn+1,cell);
    return o&&int(o.step,1,21)&&arr(o.done,21,bool)&&arr(o.human,4,agent)&&(o.best===null||finite(o.best))&&list(o.matched,5,i=>int(i,0,4))&&
      int(o.phase,0,5)&&agent(o.rookie)&&cell(o.selected)&&list(o.seen,25,cell)&&list(o.inspected,25,cell)&&int(o.wave,0,14)&&agent(o.student)&&
      int(o.bet,-1,2)&&(arr(o.racers,3,agent)||arr(o.racers,0,agent))&&int(o.rounds,0,1e6)&&bool(o.exam)&&list(o.rules,4,m=>m===null||agent(m))&&
      int(o.rule,0,3)&&arr(o.settings,3,finite)&&int(o.settings[0],10,200)&&int(o.settings[1],-50,0)&&int(o.settings[2],-10,15)&&
      (!o.changed||agent(o.changed))&&bool(o.blocked)&&bool(o.adapted)&&agent(o.project)&&int(o.theme,0,4)&&bool(o.edited)&&bool(o.checked)&&
      typeof o.note==='string'&&o.note.length<=1200;
  }
  function stop(){
    clearInterval(clock);clock=null;job=null;tag=null;flash=false;
    document.removeEventListener('keydown',keys);
  }
  function restore(o){if(!validate(o))throw Error('Projecte del robot incorrecte');stop();watch=false;focusRace=1;v=structuredClone(o)}
  const done=()=>v.done[v.step-1];
  function finish(){v.done[v.step-1]=true;render()}
  function move(n){
    stop();v.step=n;watch=false;
    if(n===13&&!v.inspected.length)v.selected=0;
    render();
    if(innerWidth<781)$('fruitLesson').scrollIntoView();
  }
  function repeat(){
    const k=v.step,d=defaults();
    stop();v.done[k-1]=false;
    if(k<=4)v.human[k-1]=G.fresh();
    const reset={5:['matched'],6:['phase'],7:['rookie'],9:['seen','selected'],12:['wave'],13:['inspected','selected'],14:['student','exam'],16:[],17:['racers','bet'],18:['exam'],19:['rules','rule','settings'],20:['changed','blocked','adapted'],21:['checked']};
    for(const key of reset[k]||[])v[key]=d[key];
    if(k===14){v.done[14]=v.done[17]=false}
    render();
  }
  const position=p=>'ABCDE'[p%5]+(1+Math.floor(p/5));
  const signed=x=>(x>0?'+':'')+fmt(x);
  const episode=m=>m.episodes+' intents';
  const tally=m=>m.log.filter(r=>r.success).length;
  const success=m=>m.pos===24;
  const result=m=>success(m)?m.turn+' passos · '+signed(m.score)+' punts':'Sense meta · '+signed(m.score)+' punts';
  const action=(t,id='rlAct',primary=true)=>btn(id,'',t,t,primary?'primary':'');
  const group=(a,id='rlPick',selected=-1)=>'<div class="nnGroup">'+a.map((t,i)=>btn(id+i,'',t,t,i===selected?'active':'')).join('')+'</div>';
  const badge=(name,value)=>'<div><small>'+name+'</small><b>'+value+'</b></div>';
  const metrics=(...m)=>'<div class="rlMetrics">'+m.join('')+'</div>';
  const note=t=>'<div class="rlNote">'+t+'</div>';
  const table=(head,rows)=>'<table class="neurTable rlTable"><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  function say(t){if($('rlMsg'))$('rlMsg').textContent=t}
  function demonstration(k){
    const m=G.fresh();
    if(k===6){
      G.resetRun(m,0);
      if(v.phase>=3){G.walk(m,0,v.phase===5);if(v.phase<5)m.last.after=0}
    }else if(k===8||k===10){G.resetRun(m,7);if(k===8||done())G.walk(m,2)}
    else if(k===11){G.resetRun(m,23);if(done())G.walk(m,0)}
    else if(k===12||k===13){
      // Replay real updates on one demonstrated route, from start to finish.
      for(let j=0;j<(k===12?v.wave:14);j++){
        G.resetRun(m);
        for(let i=1;i<route.length;i++)G.walk(m,[1,5,-1,-5].indexOf(route[i]-route[i-1]));
      }
      G.resetRun(m);
    }
    return m;
  }
  function changed(){
    if(!v.changed){v.changed=G.fresh();G.train(v.changed,100);G.resetRun(v.changed)}
    return v.changed;
  }
  function model(){
    const k=v.step;
    if(job?.preview)return job.preview;
    if(job?.training)return job.training;
    if(k<=4)return v.human[k-1];
    if(k===7)return v.rookie;
    if(k<=13)return demonstration(k);
    if(k===17)return v.racers[focusRace]||G.fresh({explore:raceRates[focusRace]});
    if(k===18&&v.exam)return G.probe(v.student);
    if(k===19)return v.rules[v.rule]?G.probe(v.rules[v.rule]):G.fresh();
    if(k===20)return v.blocked?G.probe(changed()):changed();
    if(k===21)return v.checked?G.probe(v.project):v.project;
    return v.student;
  }
  function bot(theme=0){
    const fill=['#5fe9c0','#ffab62','#c2adff','#84cbff','#ff888e'][theme];
    const svg=art=>'<svg class="rlBot" viewBox="0 0 64 64" aria-hidden="true" fill="'+fill+'">'+art+'</svg>';
    if(theme===2)return svg('<circle cx="15" cy="17" r="13"/><circle cx="49" cy="17" r="13"/><path d="M8 28Q32 -8 56 28L37 55Q32 61 27 55Z"/><g fill="#132336"><circle cx="23" cy="30" r="4"/><circle cx="41" cy="30" r="4"/><circle cx="32" cy="48" r="5"/></g>');
    if(theme===3)return svg('<circle cx="32" cy="32" r="28"/><circle fill="#193953" cx="32" cy="32" r="22"/><rect x="19" y="12" width="26" height="9" rx="4"/><circle cx="32" cy="36" r="8"/>');
    return svg(`<path d="M32 17V8" stroke="${fill}" stroke-width="4"/><circle cx="32" cy="6" r="4"/>
      <rect x="1" y="26" width="62" height="17" rx="6"/><rect x="7" y="14" width="50" height="39" rx="12"/>
      <rect x="12" y="20" width="40" height="22" rx="9" fill="#132337"/><rect x="20" y="26" width="6" height="10" rx="3"/><rect x="38" y="26" width="6" height="10" rx="3"/>
      <path d="M25 46Q32 51 39 46" fill="none" stroke="#17334b" stroke-width="2.5"/><g fill="#91acc5"><rect x="10" y="52" width="16" height="7" rx="3"/><rect x="38" y="52" width="16" height="7" rx="3"/></g>
      ${theme===1?'<circle cx="16" cy="54" r="8"/><circle cx="48" cy="54" r="8"/>':theme===4?'<path d="M11 11H25M18 4V18" stroke="white" stroke-width="5"/>':''}`);
  }
  const flag='<svg class="rlFlag" viewBox="0 0 48 48" aria-hidden="true"><path d="M10 43V7" stroke="#d7f0ff" stroke-width="4" stroke-linecap="round"/><path fill="#ffc15d" d="M12 7H42L34 16L42 26H12Z"/><path stroke="#d7f0ff" stroke-width="3" d="M4 43H17"/></svg>';
  function maze(m,opts={}){
    const {fog=false,mini=false,edit=false,inspect=false,guide=false,path=false,theme=0,highlight=[],positive=false}=opts;
    const gap=mini?2:5;
    const cells=Array.from({length:25},(_,p)=>{
      const wall=m.walls.includes(p),hide=fog&&p!==m.pos,visited=path&&m.path.includes(p);
      const classes=['rlCell',hide?'fog':wall?'wall':p===24?'goal':visited?'trail':'',highlight.includes(p)?'mark':'',inspect&&p===v.selected?'selected':''];
      let content='';
      if(hide)content='·';
      else if(p===24)content=theme===2?'<span>🧀</span>':flag;
      else if(!wall){
        const q=m.q[p],best=Math.max(...q);
        if(guide&&(positive?best>0:q.some(n=>n!==0))&&q.filter(n=>n===best).length===1)content='<span class="rlArrow">'+arrows[q.indexOf(best)]+'</span>';
        else if(p===0&&m.pos!==0)content='<span class="rlStart">S</span>';
      }
      if(inspect&&!wall&&p!==24)content+='<small class="rlCoord">'+position(p)+'</small>';
      const selectable=(edit&&p>0&&p<24)||(inspect&&!wall&&p!==24);
      const elem=selectable?'button':'div';
      return '<'+elem+' class="'+classes.join(' ')+'" '+(selectable?'id="rlCell'+p+'" data-cell="'+p+'" aria-label="'+position(p)+(wall?' · paret':' · lliure')+'"':'')+'>'+content+'</'+elem+'>';
    }).join('');
    const collision=m.last&&m.last.from===m.last.to;
    const delta=m.last?m.last.reward:0;
    return `<div class="rlMaze theme${theme} ${mini?'mini':''}" style="--gap:${gap}px" role="group" aria-label="Laberint. Robot a ${position(m.pos)}. Meta a E5.">
      ${cells}
      <div class="rlToken ${collision?'bump':''}" ${inspect?'hidden':''} style="--x:${m.pos%5};--y:${Math.floor(m.pos/5)};--dx:${m.last?m.last.from%5-m.pos%5:0};--dy:${m.last?Math.floor(m.last.from/5)-Math.floor(m.pos/5):0}">${bot(theme)}
        ${flash&&!mini&&m.last&&v.step>=3&&v.step!==6?'<b class="rlPop '+(delta<0?'minus':'')+'">'+signed(delta)+'</b>':''}</div>
    </div>`;
  }
  const stats=(m,scores=true)=>metrics(badge('Moviments',m.turn),badge('Xocs',m.hits),...(scores?[badge('Punts',signed(m.score))]:[]));
  function lastMove(m,scores=true){
    const t=m.last;
    if(!t)return 'Sortida · A1. La meta és a E5, a baix a la dreta.';
    return arrows[t.a]+' '+names[t.a]+' · '+(t.from===t.to?'Xoc! Continues a '+position(t.from):t.to===24?'Has arribat!':position(t.from)+' → '+position(t.to))+(scores?' · '+signed(t.reward)+' punts':'');
  }
  function values(p,q,a=-1){
    return '<div class="rlCross">'+q.map((x,i)=>'<div class="d'+i+(i===a?' picked':'')+'"><small>'+arrows[i]+' '+names[i]+'</small><b>'+fmt(x,2)+'</b></div>').join('')+'<strong>'+position(p)+'</strong></div>';
  }
  function brain(m){
    const t=m.last;
    const tips={manual:'El moviment l’hem triat nosaltres.',test:'A la prova sempre trio el valor més alt. Si hi ha empat, segueixo l’ordre → ↓ ← ↑.',explore:'Exploro. He triat a l’atzar entre les quatre direccions.',tie:'Hi ha un empat. He triat a l’atzar entre els valors més alts.',best:'Aprofito el que he après. He triat la direcció amb el valor més alt.'};
    const detail=t?'<p>Abans de moure’m des de <b>'+position(t.from)+'</b></p>'+values(t.from,t.before,t.a)+'<p><b>'+names[t.a]+'</b> · '+tips[t.reason]+'</p><p>'+lastMove(m,v.step>=3&&(v.step!==6||v.phase>=4))+'</p>'+
      (t.reason==='test'||v.step<=4||v.step===6&&v.phase<5?'':'<p>Valor de la direcció · '+fmt(t.before[t.a])+' → <b>'+fmt(t.after)+'</b></p>'):
      '<p>Encara no he fet cap moviment en aquest intent.</p>'+values(m.pos,m.q[m.pos]);
    return '<details id="rlMind" class="rlWhy" '+(watch?'open':'')+'><summary>Què està pensant el robot?</summary>'+detail+'</details>';
  }
  function chart(m){
    if(!m.log.length)return '';
    const ys=m.log.map(r=>r.score),lo=Math.min(...ys,0),hi=Math.max(...ys,1);
    const pts=ys.map((n,i)=>[55+398*i/Math.max(1,ys.length-1),15+77*(hi-n)/(hi-lo)]);
    return '<svg class="rlChart" viewBox="0 0 470 119" role="img" aria-label="Punts per intent. Del '+(m.episodes-ys.length+1)+' al '+m.episodes+'."><g font-size="14" fill="#b9c9df"><text x="1" y="20">'+hi+'</text><text x="1" y="94">'+lo+'</text><text x="54" y="114">Intent '+(m.episodes-ys.length+1)+'</text><text x="454" y="114" text-anchor="end">'+m.episodes+'</text></g><path d="M55 15V92H453" stroke="#506278" fill="none"/><polyline fill="none" stroke="#70d8ff" stroke-width="2" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+(m.log[i].success?'#50e5ac':'#ff9678')+'"/>').join('')+'</svg>';
  }
  function racetrack(){
    const racing=v.racers.length>0;
    const runners=racing?v.racers:raceRates.map(explore=>G.fresh({explore}));
    return '<div class="rlTracks">'+runners.map((m,i)=>{
      const test=racing&&!job?G.probe(m):null;
      return '<div style="--racer:'+palette[i]+'"><b>'+m.explore+' %</b>'+maze(test||m,{mini:true,guide:true,path:!!test})+
        '<small>'+tally(m)+' de '+m.log.length+' arribades</small></div>';
    }).join('')+'</div>'+
    (racing&&!job?table(['Exploració','Punts per intent¹','Prova sense atzar'],runners.map(m=>{
      const test=G.probe(m);
      return [m.explore+' %',fmt(m.log.reduce((n,r)=>n+r.score,0)/m.log.length,1),success(test)?test.turn+' passos':'Sense meta'];
    }))+'<small>¹ Mitjana durant l’entrenament. Els mapes mostren la prova final. Tria un robot per inspeccionar la seva última decisió d’entrenament.</small>'+group(['0 %','25 %','100 %'],'rlRace',focusRace):note('Mateix laberint, mateixes regles. Només canvia la probabilitat d’explorar.'));
  }
  function board(m){
    const k=v.step,ok=done();
    if(k<=4)return maze(m,{fog:k===2&&!ok,path:k!==2||ok})+stats(m,k>=3)+note(lastMove(m,k>=3));
    if(k===5){
      return '<div class="rlTerms">'+concepts.map((t,i)=>v.matched.includes(i)?'':'<button id="rlTag'+i+'" draggable="true">'+t+'</button>').join('')+'</div><div class="rlDefs">'+definitions.map((t,i)=>{
        const id=[3,0,4,2,1][i],yes=v.matched.includes(id);
        return '<button id="rlBin'+i+'" '+(yes?'disabled':'')+'><span>'+t+'</span><b>'+(yes?concepts[id]:'?')+'</b></button>';
      }).join('')+'</div>';
    }
    if(k===6)return maze(m)+
      '<div class="rlCycle">'+cycle.map((t,i)=>'<span class="'+(v.phase===i+1?'here':i<v.phase?'past':'')+'">'+t+'</span>').join('')+'</div>'+
      note(['Abans del moviment, el robot és a A1.','Soc a la casella A1.','Provaré d’anar a la dreta.','Ara soc a B1.','He fet un pas normal. Rebo −1 punt.','Actualitzo la memòria de la casella A1. Ara torno a observar des de B1.'][v.phase]);
    if(k<=8)return maze(m,{path:true})+stats(m)+note(lastMove(m));
    if(k===9||k===13){
      const q=m.q[v.selected];
      return maze(m,{guide:k===13,inspect:true,positive:true})+values(v.selected,q)+
        note(k===9?'Caselles consultades · '+v.seen.length+' de 2':'Caselles consultades · '+v.inspected.length+' de 3. '+(Math.max(...q)>0?'La direcció preferida és '+names[q.indexOf(Math.max(...q))].toLowerCase()+'.':'Aquí cap direcció té un valor positiu.'))+
        (k===13?'<details class="rlWhy rlQ"><summary>Mostra tota la taula Q</summary>'+table(['Casella','↑','→','↓','←'],m.q.flatMap((r,i)=>i===24||m.walls.includes(i)?[]:[[position(i),...[3,0,1,2].map(a=>fmt(r[a]))]]))+'</details>':'');
    }
    if(k===10||k===11){
      const p=k===10?7:23,a=k===10?2:0;
      return maze(m,{highlight:[p]})+values(p,m.q[p],a)+(ok?note(lastMove(m)):'');
    }
    if(k===12){
      const field=route.filter(p=>Math.max(...m.q[p])>0);
      return maze(m,{positive:true,guide:true,highlight:field})+metrics(badge('Recorreguts',v.wave+' / 14'),badge('Caselles amb valor positiu',field.length))+
        note(v.wave?'La llum arriba fins a '+position(field[0])+'. Millor valor en aquesta casella · '+fmt(Math.max(...m.q[field[0]])):'Segueix la bandera. Il·luminarem cada casella quan una acció tingui valor positiu.');
    }
    if(k===14||k===15){
      const last=m.log.at(-1);
      return maze(m,{guide:true,path:k===14})+metrics(badge('Intents acabats',m.episodes),badge('Moviments',m.turn),badge('Xocs',m.hits),badge('Punts',signed(m.score)))+
        (k===14?note(lastMove(m)):chart(m)+(last?note('Primer intent · '+m.first.score+' punts. Últim · '+last.score+' punts. Arribades · '+tally(m)+' de '+m.log.length+' intents recents.'):''));
    }
    if(k===16)return '<div class="rlIce">'+['Xocolata','Festuc'].map((t,i)=>'<div><svg viewBox="0 0 120 155" aria-hidden="true"><path fill="#edb370" d="M22 62H98L60 150Z"/><path stroke="#b87742" stroke-width="3" d="M37 68L75 112M31 83L64 122M83 68L46 112M89 83L56 122"/><circle cx="60" cy="48" r="44" fill="'+(i?'#adce73':'#a1664a')+'"/><path d="M30 43Q38 20 57 20" fill="none" stroke="#fff6" stroke-width="8" stroke-linecap="round"/><text x="60" y="61" fill="white" text-anchor="middle" font-size="32">'+(i?'?':'♥')+'</text></svg><b>'+t+'</b><small>'+(i?'Encara no l’has tastat':'Saps que t’agrada')+'</small></div>').join('')+'</div>';
    if(k===17)return racetrack();
    if(k===18)return maze(m,{path:true,guide:true})+stats(m)+note(v.exam?'Prova · '+result(m):job?lastMove(m):'Entrenament acumulat · '+episode(v.student));
    if(k===19){
      const results=v.rules.flatMap((agent,i)=>agent?[[examples[i]||'Les teves regles',tally(agent)+' / '+agent.log.length,result(G.probe(agent))]]:[]);
      return maze(m,{guide:true,path:true})+(job?note(lastMove(m)):results.length?table(['Regles','Arribades entrenant','Prova final'],results):note('Començarem cada experiment amb la memòria buida.'))+
        (v.rules[v.rule]&&!job?note('Meta '+signed(m.goal)+' · Xoc '+signed(m.hit)+' · Pas '+signed(m.cost)+'. '+(success(m)?'Ha arribat a la meta.':'Repeteix moviments fins al límit de 100.')):'');
    }
    if(k===20){
      const fresh=m.walls.length===G.walls.length;
      const path=G.probe(m).path;
      const available=fresh?path.filter(p=>p&&p!==24&&G.shortest([...m.walls,p])):[];
      return maze(m,{guide:true,edit:fresh&&!job,highlight:available,path:v.blocked})+stats(m)+note(fresh?'Toca una casella il·luminada per posar-hi una paret.':job?lastMove(m):v.blocked?'Prova amb la paret nova · '+result(m):'El laberint ha canviat. La memòria continua igual.');
    }
    const possible=G.shortest(v.project.walls);
    return maze(m,{theme:v.theme,edit:!job&&!ok,guide:true,path:v.checked||!!job?.preview})+stats(m)+note(!possible?'La meta està aïllada. Retira alguna paret.':job?lastMove(m):v.checked?'Prova sense exploració · '+result(m):'Hi ha camí. Entrenament · '+episode(m)+'. Toca una casella clara per posar-hi una paret o una paret per treure-la.');
  }
  function knobs(m,prefix){
    return '<div class="rlKnobs">'+range(prefix+'goal','Arribar a la meta',m.goal,10,200,10)+range(prefix+'hit','Xocar',m.hit,-50,0)+range(prefix+'cost','Fer un pas',m.cost,-10,15)+(prefix==='rlOwn'?range(prefix+'explore','Explorar',m.explore,0,100,5,' %'):'')+'</div>';
  }
  function rules(){return {goal:v.settings[0],hit:v.settings[1],cost:v.settings[2]}}
  const why=(...lines)=>'<details class="rlWhy"><summary>Per què?</summary>'+lines.map(t=>'<p>'+t+'</p>').join('')+'</details>';
  function lesson(m){
    const k=v.step,ok=done();
    let h,b,q,f,hint,controls='',extra='',more='';
    const set=(...a)=>{[h,b,q,f,hint]=a};
    switch(k){
      case 1:set('Primer, tu ets el robot','Tens una missió. Has de portar el robot verd fins a la bandera. Els blocs grisos són parets.','Fes servir els quatre botons o les fletxes del teclat.','Hi has arribat en '+m.turn+' moviments. Has pogut veure el laberint sencer abans de moure’t. Què passaria si només veiessis la teva casella?','Comença amb dos passos cap a la dreta i busca una obertura cap avall.');break;
      case 2:set('I si hi hagués boira?','La bandera continua a baix a la dreta. Ara només veus on ets. Si xoques, et quedes a la mateixa casella.','Arriba a la bandera recordant on has trobat parets.','Amb boira has necessitat '+m.turn+' moviments.'+(v.done[0]?' Amb el mapa en vas fer '+v.human[0].turn+'.':'')+' Potser recordaves part del camí. El robot també necessitarà memòria.','Des de la sortida prova → → ↓ ↓ → → ↓ ↓. Si et perds, torna a començar.');break;
      case 3:set('Ara comptem punts','Cada acció té una conseqüència. Arribar a la bandera dona <b>+100</b>. Xocar amb una paret o un límit costa <b>20</b>. Un pas normal costa <b>1</b>.','Arriba a la bandera i mira el marcador després de cada moviment.','Has fet '+(m.turn-m.hits-1)+' passos normals i '+m.hits+' xocs. El moviment final val +100. Total · '+signed(m.score)+' punts. Aquests punts són les <b>recompenses</b>.','Els xocs compten com a moviments. A la meta reps només el premi final.');break;
      case 4:set('Supera el teu rècord','Ara interessa arribar amb molts punts. Pots repetir la prova tantes vegades com vulguis.','Arriba a la bandera. Després explica per què cada pas normal costa un punt.','Amb menys passos i menys xocs conserves més punts. El millor recorregut aquí fa vuit moviments. Set passos costen 7 punts i arribar dona 100. El màxim és 93.','Segueix el camí curt i evita els xocs. Pensa què passaria si poguessis caminar de franc.');
        if(success(m)&&!ok){q='Què aconseguim restant un punt per pas?';controls=group(['Afavorir els camins curts','Fer que el robot camini més'])}
        if(ok)more=action('Torna a jugar','rlRetry',false);
        break;
      case 5:set('Posem nom al joc','L’agent pren decisions dins d’un entorn. Observa en quin estat es troba, fa una acció i rep una recompensa.','Arrossega cada paraula al seu significat o toca la paraula i després la definició.','Aquí l’estat és la posició del robot. L’acció és la direcció escollida. La recompensa indica què ha passat després.','Comença per l’agent. Qui pren la decisió de moure’s?');break;
      case 6:set('El cicle de l’aprenentatge','Vegem un sol moviment a càmera lenta. Per a aquest exemple, provarem d’anar a la dreta.','Avança fase a fase. Fixa’t en quin moment rep els punts.','Un cop ha après de l’acció, observa on ha acabat. El cicle torna a començar des de la casella nova.','Primer observa on és. Després tria cap on anar. La recompensa arriba després del moviment.');
        controls=action(cycle[v.phase]||'Fet');break;
      case 7:set('Un robot sense experiència','Comença amb la memòria buida. En aquesta prova el deixem explorar al 100 %. Tria cada moviment a l’atzar, fins i tot si abans ha xocat.','Observa sis moviments. Obre el panell de pensament per entendre cada decisió.','Ha fet '+m.turn+' moviments i ha xocat '+m.hits+' vegades. Pot guardar informació encara que de moment decideixi a l’atzar.','Prem sis vegades el botó. Si repeteix una acció, observa si ha canviat el resultat.');
        controls=action('Un moviment · '+m.turn+'/6');break;
      case 8:set('Un xoc que ens ensenya','Som a C2. El robot ha provat d’anar a l’esquerra i ha topat amb una paret. Ha perdut 20 punts.','Què li convé recordar?','Cal relacionar el lloc amb l’acció. Anar a l’esquerra pot ser una bona decisió en una altra casella.','Fixa’t en la casella del xoc. Hi ha parets a l’esquerra de totes les caselles?');
        controls=group(['A C2, anar a l’esquerra em perjudica','Mai he d’anar a l’esquerra']);break;
      case 9:set('Quatre records per casella','Cada casella té quatre valors. Un per cada direcció. Estimen quants punts ens pot aportar aquella decisió, tenint en compte també el futur.','Toca dues caselles lliures i mira els seus quatre valors.','Totes les direccions comencen a zero. Això indica que encara no tenim experiència en aquestes caselles.','Les lletres indiquen les columnes d’esquerra a dreta. Els nombres compten les files des de dalt.');break;
      case 10:set('Com recorda el xoc?','Tornem a C2 amb la memòria a zero. A cada experiència incorporem un 35 % de la diferència entre el valor antic i el que acabem de descobrir.','Prova d’anar a l’esquerra. Mira quin dels quatre valors canvia.','El xoc val −20. En aquesta primera prova el valor de l’esquerra passa de 0 a −7. Les altres direccions es mantenen a 0.','El 35 % de 20 és 7. El signe és negatiu perquè hem perdut punts.');
        controls=action('← Prova l’esquerra');extra=why('El millor valor futur encara és 0.','0 + 0,35 × (−20 − 0) = −7','Aquest 35 % és el ritme d’aprenentatge.');break;
      case 11:set('Una bona decisió','Situem el robot a D5, al costat de la bandera. Encara no té cap experiència aquí.','Fes l’últim moviment. Què passarà amb el valor de la dreta?','Al marcador sumem 100 punts. A la memòria de D5 anotem 35 per a la dreta. La puntuació i la memòria són dues coses diferents.','L’episodi s’acaba a la bandera. Per tant, aquí només compta el premi final.');
        controls=action('Arriba a la bandera →');extra=why('Després de la meta no hi ha cap moviment més.','0 + 0,35 × (100 − 0) = 35');break;
      case 12:set('El premi viatja enrere','Repetim un camí de vuit moviments. Quan el robot arriba a una casella, consulta la millor opció que hi recorda. Així una acció que costa un punt pot acabar sent molt valuosa.','Fes 14 passades, una a una o seguides. Observa on apareix la llum després de cada passada.','El robot ha caminat de la sortida a la meta. La informació sobre el premi ha anat en sentit contrari, cap a la sortida. Algunes caselles necessiten diverses passades per superar el cost dels passos.','A la primera passada només s’il·lumina E4, just abans de la meta. A la segona també s’il·lumina E3.');
        controls=action('Fes el recorregut '+(v.wave+1))+action('Completa les passades','rlAuto',false);more=why('A la primera passada, baixar des d’E4 obté un valor de 35. A E3, baixar havia quedat a −0,35.','A la segona passada comptem el 93 % del millor valor futur. Els premis llunyans pesen una mica menys.','Nou objectiu a E3 · −1 + 0,93 × 35 = 31,55','Actualització · −0,35 + 0,35 × (31,55 + 0,35) ≈ 10,82');break;
      case 13:set('La taula Q','Totes aquestes memòries juntes formen la <b>taula Q</b>. Cada fila correspon a una casella. Les quatre columnes corresponen a les accions. En diem <b>Q-learning</b>.','Consulta tres caselles. Compara’n una amb fletxa i una fora del camí.','La fletxa indica la millor opció apresa en aquella casella. Fora del recorregut que hem ensenyat, els valors segueixen a zero.','Toca A1, E4 i A5. La bandera no necessita cap decisió.');break;
      case 14:set('Què és un episodi?','Ara comencem amb un robot nou. Cada intent complet és un <b>episodi</b>. Comença a A1 i acaba a la bandera o quan el robot ha fet 100 moviments.','Avança pas a pas o inicia l’intent. Pots posar-lo en pausa i mirar com ha pres la darrera decisió.','Primer intent · '+(m.first?.turn??0)+' moviments. '+(m.first?.success?'Ha arribat a la meta.':'S’han esgotat els moviments.')+' El marcador torna a zero al pròxim intent. La taula Q es conserva.','Les fletxes apareixen quan hi ha una única direcció amb el valor més alt.');
        controls=action('Un moviment','rlOne',false)+action('Completa l’intent');break;
      case 15:set('Millora amb la pràctica?','En cada intent el robot aprofita la memòria i també prova accions a l’atzar. El gràfic representa els punts de cada intent. Com més amunt, més punts.','Entrena’l fins a acumular almenys 10 intents. Compara el primer i l’últim.','Pot haver-hi baixades. Un moviment a l’atzar pot provocar un xoc encara que el robot conegui el camí. Cada punt verd del gràfic indica una arribada.','Prova deu intents i després cinquanta més. Busca si els últims intents solen quedar més amunt.');
        more=group(['+1 intent','+10','+50','+100'],'rlTrain');break;
      case 16:set('Xocolata o festuc?','A la gelateria sempre tries xocolata perquè t’agrada. Això és <b>aprofitar</b> el que saps. El festuc podria agradar-te encara més, però mai l’has tastat.','Què faries si volguessis explorar?','Tastar el festuc és explorar. Al laberint, un 25 % d’exploració vol dir que en cada moviment hi ha una possibilitat entre quatre de triar a l’atzar. També pot sortir la direcció preferida.','Explorar vol dir obtenir informació nova.');
        controls=group(['Repetir xocolata','Tastar festuc']);break;
      case 17:set('La cursa dels tres robots','Els tres robots comencen de zero. Un explora el 0 % de les vegades, un altre el 25 % i l’últim el 100 %. Si hi ha empat entre les millors opcions, poden decidir a l’atzar.','Quin arribarà més vegades a la bandera durant 50 intents? Tria’n un i inicia la cursa.','Has triat el '+raceRates[v.bet]+' %. '+raceResult()+' A la prova final tots tres aprofiten la memòria sense explorar. Fixa’t si el guanyador de l’entrenament també guanya la prova.','Un robot pot aprendre durant l’exploració encara que faci molts moviments inútils. Mira també el nombre de passos de la prova.');
        more=group(['Blau · 0 %','Verd · 25 %','Taronja · 100 %'],'rlBet',v.bet)+action(ok?'Nova cursa':'Inicia la cursa');break;
      case 18:set('Ara, sense ajuda','Recuperem el robot que has entrenat. Congelem la memòria i traiem l’exploració. A cada casella seguirà la millor opció que recorda.','Fes la prova i compara la puntuació amb el teu rècord.','Robot · '+result(m)+'. '+(v.best===null?'Juga el pas 4 per enregistrar el teu rècord.':'El teu rècord és de '+v.best+' punts. '+(v.best===m.score?'Heu empatat!':v.best>m.score?'Has guanyat tu!':'Ha guanyat el robot.'))+' Durant aquesta prova no hem canviat cap valor de la taula Q.','Si s’encalla, entrena’l més. A la prova, un empat es resol sempre en el mateix ordre.');
        controls=(v.student.episodes?action('Prova el camí'):'')+action('Entrena 50 intents més','rlMore',!v.student.episodes);break;
      case 19:set('I si premiem cada pas?','El robot busca recompenses. En cada experiment comença de zero i fa 50 intents amb un 25 % d’exploració. Després prova el camí sense explorar.','Prova les tres regles. On aconsegueix punts sense haver d’arribar a la bandera?','Sense cost per xocar, quedar-se quiet pot ser preferible a perdre un punt. Un pas gratuït elimina el cost directe. Amb +12 per pas, donar voltes pot ser més rendible que acabar.','Compara la puntuació i les arribades. Si caminar dona 12 punts, quant sumen 100 passos normals?');
        more=group(examples.map((t,i)=>(v.rules[i]?'✓ ':'')+t),'rlRule',v.rule)+
          '<small>1. Xoc a 0 · 2. Pas a 0 · 3. Pas a +12. La resta de regles es mantenen.</small>'+
          '<details class="rlWhy"><summary>Prova les teves recompenses</summary>'+knobs(rules(),'rlSet')+action('Entrena amb aquestes regles','rlCustom')+'</details>';break;
      case 20:{
        const added=changed().walls.length>G.walls.length;
        set('Una paret nova','Aquest robot ja ha entrenat 100 intents. Canviarem una paret sense esborrar-li la memòria. El seu camí preferit deixarà de funcionar.',
          !added?'Toca una casella il·luminada per tancar el pas.':!v.blocked?'Què farà amb la memòria antiga? Posa’l a prova.':'Ara deixa’l entrenar 100 intents més. Tornarà a trobar la bandera?',
          'Amb la memòria anterior repetia el mateix xoc. Després d’explorar de nou ha trobat una altra ruta de '+m.turn+' moviments. El que havia après depenia de l’entorn.',
          'Les caselles il·luminades són a la ruta apresa i permeten deixar oberta una altra sortida.');
        if(added)controls=action(!v.blocked?'Prova el camí antic':'Torna a entrenar i comprova');break;
      }
      case 21:set('Dissenya el teu propi món','Tria un escenari, modifica almenys una paret i posa les teves regles. Canviar el mapa o les recompenses reinicia la memòria. Les ordres de moviment són les mateixes en tots els escenaris.',
        !v.edited?'Toca una casella per afegir o treure una paret.':!v.project.episodes?'Comprova que hi ha camí i entrena el robot.':!v.checked?'Fes una prova sense exploració.':'El robot ha après a arribar a la meta o a aconseguir punts? És sempre el mateix?',
        'Has dissenyat un entorn, entrenat un robot i comprovat què fan les teves regles. Una puntuació alta només és útil si les recompenses representen bé la missió.',
        'Si s’encalla, prova un premi de 100 a la meta, −20 per xoc, −1 per pas i un 25 % d’exploració. Explica què canviaries si només fes voltes.');
        controls=select('rlTheme','Escenari',themes,v.theme)+knobs(v.project,'rlOwn')+
          '<div class="nnGroup">'+action('Entrena 100 intents','rlOwnTrain')+(v.project.episodes?action('Fes la prova','rlOwnTest',false):'')+'</div>'+
          (v.checked?'<label class="field">Què volies aconseguir? Què ha passat i per què?<textarea id="rlNote" maxlength="1200" rows="3" placeholder="He donat… punts perquè…">'+esc(v.note)+'</textarea></label>'+action('Acaba el repte'):'');
        if(ok)extra='<p class="rlReflection">'+esc(v.note)+'</p>';break;
    }
    if(k<=4&&!ok&&!success(m)){
      controls='<div class="rlPad">'+names.map((t,i)=>btn('rlDir'+i,'',arrows[i],t,'d'+i)).join('')+'</div>'+action('Torna a la sortida','rlRetry',false);
    }
    if(k===4&&v.best!==null)more=note('Rècord personal · '+v.best+' punts')+more;
    return {h,b,q,f,hint,controls,extra,more};
  }
  function raceResult(){
    if(!v.racers.length)return '';
    const scores=v.racers.map(tally),n=Math.max(...scores),winners=raceRates.filter((_,i)=>scores[i]===n);
    return (winners.length>1?'Empat · ':'Guanya el ')+winners.map(r=>r+' %').join(' i ')+' amb '+n+' arribades.';
  }
  function render(){
    document.removeEventListener('keydown',keys);
    const k=v.step,b=starts.findLastIndex(i=>i<=k),ok=done(),m=model(),c=lesson(m);
    const thinking=![5,9,12,13,16].includes(k);
    const running=job?'<p role="status">'+job.label+'</p>'+action(clock?'Pausa':'Continua la simulació','rlPause')+action('Atura','rlStop',false):'';
    $('fruitLesson').innerHTML=`<div class="fruitHeading"><h1>Pot aprendre tot sol?</h1>
      <div class="fruitProgress"><div class="row"><span>Pas ${k} de 21</span><span>${blocks[b]}</span></div>
      <div class="steps">${v.done.map((d,i)=>'<i class="'+(k===i+1?'present':d?'past':'')+'"></i>').join('')}</div></div></div>
      <nav class="nnNav" aria-label="Blocs">${blocks.map((t,i)=>btn('rlBlock'+i,'',(i+1)+'. '+t,t,i===b?'active':'')).join('')}${btn('rlHelp','book','Guia')}</nav>
      <div class="fruitDesk"><div class="fruitBoard"><div class="boardTitle">${icon('grid')}${k===21?themes[v.theme]:k===17?'Exploració a l’atzar':k===16?'La gelateria':k===5?'Cinc conceptes':'Troba la bandera'}</div>
        <div id="rlScene">${board(m)}</div>${thinking?brain(m):''}</div>
        <div class="fruitText"><h2>${c.h}</h2>${ok&&!job?'<div class="explanation" role="status"><strong>'+icon('bulb')+(k===21?'Repte superat!':'Què hem descobert?')+'</strong><p>'+c.f+'</p></div>'+c.extra:'<p>'+c.b+'</p>'}
        <div class="fruitTask">${job?running:(ok?'':'<b>'+c.q+'</b>'+c.controls)+c.more}
          <p class="fruitRetry" id="rlMsg" role="status"></p>
          ${ok||job?'':'<details><summary>Necessito una pista</summary><p>'+c.hint+'</p></details>'}</div>
        ${ok&&!job?action(k===21?'Ves a Experimenta':'Continua','rlNext'):''}</div></div>
      <div class="fruitFoot">${k===1?'<span></span>':btn('rlPrev','prev','Enrere')}<small>Bloc ${b+1} de 5 · ${blocks[b]}</small>${btn('rlRepeat','reset','Repeteix el pas','Repeteix el pas','plain')}</div>`;
    flash=false;
    const pad=document.querySelector('.rlPad');
    if(pad&&innerWidth<=780)$('rlScene').after(pad);
    starts.forEach((start,i)=>on('rlBlock'+i,()=>move(start)));
    on('rlHelp',showHelp);on('rlRepeat',repeat);on('rlPrev',()=>move(k-1));
    on('rlNext',()=>{if(k===21)$('basic').click();else move(k+1)});
    on('rlMind',e=>{watch=e.target.open},'toggle');
    on('rlPause',pauseJob);on('rlStop',()=>{stop();render()});
    if(!job)bind(m);
    Notebook.guideRendered(k===21?'rlNext':null);
  }
  function updateBoard(){
    const m=model();
    $('rlScene').innerHTML=board(m);
    if($('rlMind')){
      const tmp=document.createElement('template');tmp.innerHTML=brain(m);
      $('rlMind').innerHTML=tmp.content.firstElementChild.innerHTML;
    }
    flash=false;
  }
  function run(label,ms,tick,preview=null,training=null){
    stop();job={label,ms,tick,preview,training};clock=setInterval(tick,ms);render();
  }
  function pauseJob(){
    if(!job)return;
    if(clock){clearInterval(clock);clock=null}else clock=setInterval(job.tick,job.ms);
    render();
  }
  function endJob(pass=false){
    stop();if(pass)v.done[v.step-1]=true;render();
  }
  function train(m,count,after){
    const target=m.episodes+count;
    run('Entrenament · fins a '+target+' intents',70,()=>{
      G.train(m,Math.min(target-m.episodes,Math.max(1,Math.ceil(count/30))));
      if(m.episodes===target){stop();after()}else updateBoard();
    },null,m);
  }
  function test(m,after){
    const p=G.fresh(m);p.q=m.q;
    run('Prova sense exploració ni aprenentatge',245,()=>{
      const t=G.walk(p,null,false);
      flash=true;
      if(G.ended(p)||p.path.slice(0,-1).includes(t.to)){
        // A frozen policy resolves every tie the same way, so a repeated state will loop.
        while(!G.ended(p))G.walk(p,null,false);
        stop();after(p);
      }else updateBoard();
    },p);
  }
  function human(a){
    const k=v.step,m=model();
    if(k>4||done()||success(m))return;
    if(m.turn===100){G.resetRun(m);render();say('Has fet 100 moviments. Comencem un altre intent.');return}
    G.walk(m,a,false);flash=true;
    if(success(m)){
      if(k>=3)v.best=Math.max(v.best??-Infinity,m.score);
      if(k<4)return finish();
    }
    render();
  }
  function keys(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||document.querySelector('dialog[open]')||!learning()||lab!==4)return;
    const a=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
    if(a>=0&&!e.target.matches('input,select,textarea')){e.preventDefault();human(a)}
  }
  function bind(m){
    const k=v.step;
    if(k<=4&&!done()){
      document.addEventListener('keydown',keys);
      names.forEach((_,i)=>on('rlDir'+i,()=>human(i)));
    }
    on('rlRetry',()=>{G.resetRun(m);v.done[k-1]=false;render()});
    definitions.forEach((_,i)=>{
      const el=$('rlTag'+i);
      if(el){
        const choose=()=>{tag=i;document.querySelectorAll('.rlTerms button').forEach(t=>t.classList.toggle('active',t===el));say('Tria el significat de «'+concepts[i]+'».')};
        el.onclick=choose;el.ondragstart=e=>{choose();e.dataTransfer.setData('text/plain',i)};
      }
      const bin=$('rlBin'+i);
      if(!bin||bin.disabled)return;
      const place=()=>{
        if(tag===null)return say('Tria primer una paraula.');
        if(tag!==[3,0,4,2,1][i])return say('Torna-ho a provar. '+concepts[tag]+' té un altre significat.');
        v.matched.push(tag);tag=null;if(v.matched.length===5)finish();else render();
      };
      bin.onclick=place;bin.ondragover=e=>e.preventDefault();bin.ondrop=e=>{e.preventDefault();place()};
    });
    for(let i=0;i<3;i++){
      on('rlPick'+i,()=>{if(i===(k===16?1:0))finish();else say(lesson(m).hint)});
      on('rlBet'+i,()=>{v.bet=i;render()});
      on('rlRace'+i,()=>{focusRace=i;watch=true;render()});
      on('rlRule'+i,()=>experiment(i,presets[i]));
    }
    on('rlAct',()=>{
      if(k===6){if(++v.phase===5)finish();else render()}
      if(k===7){G.walk(v.rookie);flash=true;if(v.rookie.turn>=6)finish();else render()}
      if(k===10||k===11){flash=true;finish()}
      if(k===12){if(++v.wave>=14)finish();else render()}
      if(k===14)run('Primer episodi · 100 moviments com a màxim',95,()=>{
        G.walk(v.student);if(G.ended(v.student))endJob(true);else updateBoard();
      });
      if(k===17){
        if(v.bet<0)return say('Tria un dels tres robots abans de començar.');
        v.rounds++;v.racers=raceRates.map(explore=>G.fresh({explore,seed:41+v.rounds}));
        let frame=0;
        run('Entrenament en paral·lel · 50 intents per robot',90,()=>{
          frame++;
          v.racers.forEach(r=>{
            if(frame<=12)G.walk(r);
            else for(let j=0;j<90&&r.episodes<50;j++)G.walk(r);
          });
          if(v.racers.every(r=>r.episodes===50))endJob(true);else updateBoard();
        });
      }
      if(k===18)test(v.student,p=>{v.exam=true;if(success(p))finish();else{render();say('S’ha encallat. Completem els moviments repetits fins a 100. Entrena’l una mica més.')}});
      if(k===20){
        if(!v.blocked)test(changed(),()=>{v.blocked=true;render()});
        else train(changed(),100,()=>test(changed(),p=>{v.adapted=success(p);if(v.adapted)finish();else{render();say('Encara necessita més intents.')}}));
      }
      if(k===21){if(!v.note.trim())return say('Explica com han influït les recompenses en el resultat.');finish()}
    });
    on('rlAuto',()=>run('Seguim el camí una vegada i una altra',430,()=>{if(++v.wave>=14)endJob(true);else updateBoard()}));
    on('rlOne',()=>{G.walk(v.student);flash=true;if(G.ended(v.student))finish();else render()});
    [1,10,50,100].forEach((n,i)=>on('rlTrain'+i,()=>{v.exam=false;v.done[17]=false;train(v.student,n,()=>{if(v.student.episodes>=10)finish();else render()})}));
    on('rlMore',()=>{v.exam=false;train(v.student,50,render)});
    on('rlCustom',()=>experiment(3,rules()));
    function experiment(i,config){
      v.rule=i;const r=G.fresh(config);G.train(r,50);
      test(r,()=>{v.rules[i]=r;if([0,1,2].every(j=>v.rules[j]))finish();else render()});
    }
    document.querySelectorAll('#rlScene [data-cell]').forEach(el=>el.onclick=()=>{
      const p=+el.dataset.cell;
      if(k===9||k===13){
        const list=k===9?v.seen:v.inspected;
        v.selected=p;if(!list.includes(p))list.push(p);
        if(list.length>=(k===9?2:3))finish();else render();
      }
      if(k===20){
        const agent=changed();
        if(!G.probe(agent).path.includes(p)||!G.shortest([...agent.walls,p]))return say('Tria una casella il·luminada que deixi oberta una altra ruta.');
        agent.walls.push(p);render();
      }
      if(k===21){
        const walls=v.project.walls;
        v.project=G.fresh({...v.project,walls:walls.includes(p)?walls.filter(n=>n!==p):[...walls,p],seed:42});
        v.edited=true;v.checked=false;render();
      }
    });
    on('rlTheme',e=>{v.theme=+e.target.value;render()},'change');
    for(const [i,key] of ['goal','hit','cost','explore'].entries()){
      on('rlSet'+key,e=>v.settings[i]=+e.target.value,'input');
      on('rlOwn'+key,e=>{
        v.project=G.fresh({...v.project,[key]:+e.target.value,seed:42});v.checked=false;
        $('rlOwnTest')?.remove();$('rlNote')?.closest('label')?.remove();$('rlAct')?.remove();
        $('rlScene').querySelector('.rlNote').textContent='Regles noves. Torna a entrenar el robot.';
      },'input');
      on('rlOwn'+key,render,'change');
    }
    on('rlOwnTrain',()=>{
      if(!v.edited)return say('Canvia almenys una paret del mapa.');
      if(!G.shortest(v.project.walls))return say('La sortida està bloquejada. Retira una paret.');
      v.checked=false;train(v.project,100,render);
    });
    on('rlOwnTest',()=>test(v.project,()=>{v.checked=true;render()}));
    on('rlNote',e=>v.note=e.target.value,'input');
  }
  function showHelp(){
    if(clock)pauseJob();
    help(title('book','Pot aprendre tot sol?')+
      '<p>Mou el robot amb les fletxes o els botons. A és la columna esquerra, E la dreta. La fila 1 és a dalt. La meta sempre és a E5. La S marca la sortida.</p>'+
      '<h3>Què guarda la memòria?</h3><p>La taula Q conté un valor per a cada parella de casella i acció. Després de moure’s, el robot pren la recompensa i hi suma el 93 % del millor valor de la casella següent. A la meta no suma res més. El valor antic avança un 35 % cap a aquest objectiu.</p>'+
      '<h3>Per què tria aquest camí?</h3><p>Durant l’entrenament explora a l’atzar o tria una de les millors accions. En cas d’empat pot triar a l’atzar. La prova final sempre desfà els empats en l’ordre → ↓ ← ↑. Si entra en un bucle, acabem els moviments repetits fins a 100 de manera instantània.</p>'+
      '<p>La memòria es conserva entre intents. Al repte, canviar una paret o una regla la reinicia. Desa el projecte amb el disquet o torna al quadern per desar totes les pràctiques.</p>');
  }
  return {render,stop,save,restore,validate,defaults,progress:o=>o.done,showHelp,pause:()=>{if(clock)pauseJob()}};
})();
