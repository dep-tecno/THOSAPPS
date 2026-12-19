'use strict';

(() => {
  const $=id=>document.getElementById(id);
  const lab=$('properties')?'traccio':document.querySelector('[data-test][aria-current]')?.dataset.test;
  const {fields,formulas,groups}=labMath;
  const labs={traccio:'Tracció',compressio:'Compressió',flexio:'Flexió',torsio:'Torsió',duresa:'Duresa',impacte:'Impacte'};
  const api=lab==='traccio'?null:{compressio:compressionLab,flexio:flexionLab,torsio:torsionLab,duresa:hardnessLab,impacte:impactLab}[lab];
  const fmt=(n,d=5)=>n!==0 && Math.abs(n)<10**-d?n.toExponential(3).replace('.',','):
    new Intl.NumberFormat('ca-ES',{maximumFractionDigits:d}).format(n);
  const valueText=n=>Number.isFinite(n)?String(Number(n.toPrecision(13))).replace('.',','):'';
  const displayName=key=>key==='nodular'?materials.castiron.name:key==='castiron'?models.castiron.name:
    materials[key]?.name||models[key]?.name||hardnessSamples[key].name;
  const currentKey=()=>lab==='traccio' && $('material').value==='castiron'?'nodular':$('material').value;
  const sheet=document.createElement('dialog');
  sheet.id='labResource';sheet.setAttribute('aria-labelledby','lrTitle');
  sheet.innerHTML=`<div class="lr-head"><div><small>THOSMATERIAL · ${labs[lab]}</small><h2 id="lrTitle"></h2></div>
    <button id="lrClose" aria-label="Tanca i torna a l’assaig">×</button></div><div id="lrBody"></div>`;
  document.body.append(sheet);
  $('lrClose').onclick=()=>sheet.close();
  function open(title) {
    if($('play').textContent.includes('Pausa')) $('play').click();
    $('lrTitle').textContent=title;
    $('lrBody').replaceChildren();
    sheet.showModal();sheet.scrollTop=0;
  }
  function button(label,title,callback) {
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.className='lr-link';b.title=title;
    b.setAttribute('aria-haspopup','dialog');b.onclick=callback;
    return b;
  }
  // Il·lustracions esquemàtiques dels formats habituals, no fotografies ni micrografies.
  function sample(c) {
    const block=`<path fill="url(#lrMetal)" d="M17 37L88 15l53 17v43L70 99 17 80Z"/>
      <path d="M17 37l53 18 71-23M70 55v44"/><path fill="#fff" opacity=".17" d="M17 37L88 15l53 17-71 23Z"/>`;
    const ring=`<path fill="url(#lrMetal)" d="M24 40a56 25 0 0 1 112 0v30a56 25 0 0 1-112 0Z"/>
      <ellipse cx="80" cy="40" rx="56" ry="25" fill="currentColor"/><ellipse cx="80" cy="40" rx="34" ry="14" fill="#112d3c"/>`;
    const shapes={
      ring,block,
      wood:block+'<path d="M74 66l64-21m-64 28q25 1 64-20m-64 30 64-21M26 50q38 14 29 32M23 60q21 6 22 17"/>',
      brick:block+[46,62,78,94].map(x=>`<path fill="#583d39" d="M${x} ${44-x*.3}l10-3 21 7-10 3Z"/>`).join(''),
      rod:'<path fill="url(#lrMetal)" d="M28 48l86-30c26-3 41 36 16 48L42 96Z"/><ellipse cx="35" cy="72" rx="18" ry="25" transform="rotate(-18 35 72)" fill="currentColor"/>',
      sheet:[35,17,0].map(y=>`<path transform="translate(0 ${y})" fill="url(#lrMetal)" d="M14 39l73-25 59 20-73 26Z"/>`).join(''),
      coil:ring+'<path d="M24 48a56 25 0 0 0 112 0M24 55a56 25 0 0 0 112 0M24 63a56 25 0 0 0 112 0"/><path stroke-width="4" d="M81 95q38 13 68-7"/>'
    };
    return `<svg viewBox="0 0 160 112" style="color:${c.color}" aria-hidden="true">
      <defs><linearGradient id="lrMetal" x1="0%" y1="0%" x2="95%" y2="35%"><stop stop-color="currentColor"/>
        <stop offset=".42" stop-color="currentColor" stop-opacity=".48"/><stop offset="1" stop-color="currentColor"/></linearGradient></defs>
      <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">${shapes[c.shape]}</g></svg>`;
  }
  function showCard(key) {
    const c=labLibrary[key],t=key==='castiron'?null:materials[key==='nodular'?'castiron':key],
      base=models[key],hard=hardnessSamples[key],impact=impactSamples[key];
    const panels=[];
    const sourceLabel=key==='lightalloy'?'Exemple de metall lleuger · Alumini':c.source[0];
    const row=(name,value)=>`<dt>${name}</dt><dd>${value}</dd>`;
    function group(id,title,info,rows) {
      panels.push({id,title,info,rows});
    }
    if(t) group('traccio','Tracció','Referència docent · taula de tracció de la unitat 6, «Propietats i assaigs». La corba entre punts és una reconstrucció didàctica.'+
      (t.id==='rubber'?' El valor imprès de 4,60 GPa és dubtós per a aquesta resposta i no intervé en el model.':''),
      row('Mòdul de Young',t.Eg==null?'Variable · corba no lineal':fmt(t.Eg)+' GPa')+
      row('Límit elàstic',t.yieldMPa?fmt(t.yieldMPa)+' MPa':'Sense dada')+
      row('Resistència màxima del model',fmt(t.ultimate)+' MPa')+
      (c.interval?row('Allargament de la taula',c.interval.map(v=>fmt(v)).join(' – ')+' %'):'')+
      row('Allargament a ruptura simulat',fmt(t.elong)+' %'));
    if(base) {
      group('compressio','Compressió','Paràmetres orientatius del model. '+(base.brittle?'La branca de fractura és esquemàtica.':key==='wood'?'Càrrega paral·lela a les fibres.':'La geometria pot provocar vinclament abans d’arribar al llindar.'),
        row('Mòdul E de referència',fmt(base.E/1000)+' GPa')+
        row(base.brittle?'Resistència a compressió':key==='wood'?'Referència de les fibres':'Llindar del model',fmt(base.yield)+' MPa'));
      if(!base.brittle && key!=='wood') {
        group('flexio','Flexió','Biga amb dos suports i força centrada. El tram postelàstic és qualitatiu.',
          row('Mòdul E',fmt(base.E/1000)+' GPa')+row('Llindar orientatiu',fmt(base.yield)+' MPa'));
        group('torsio','Torsió','Estimació del simulador amb ν = 0,30. G = E / [2(1 + ν)].',
          row('Mòdul G estimat',fmt(base.E/2600,2)+' GPa')+row('Límit de cisallament',key==='pvc'?'Només tram lineal':fmt(base.yield/Math.sqrt(3),2)+' MPa · estimat'));
      }
    }
    if(hard) group('duresa','Duresa','Mostres sintètiques independents. Les lectures del microscopi s’arrodoneixen. Cada escala té el seu propi procediment.',
      Object.entries(hardnessMethods).filter(([,spec])=>spec.materials.includes(key)).map(([method,spec])=>
        row(spec.name,method==='probe'?fmt(base.probeForce)+' N a 3 mm':hard[method])).join(''));
    if(impact) group('impacte','Impacte','Energia de ruptura fictícia per a 80 mm² amb entalla en V. L’efecte de la secció és proporcional per hipòtesi.',
      impactTemperatures.map((temp,i)=>row(temp+' °C',fmt(impact.values[i])+' J')).join(''));
    panels.sort((a,b)=>Number(b.id===lab)-Number(a.id===lab));
    $('lrCard').innerHTML=`<div class="lr-intro">${sample(c)}<div>
      <small>${c.family}${c.density?' · ρ = '+fmt(c.density)+' kg/m³ (taula docent)':''}</small>
      <h3>${displayName(key)}</h3><p>${c.composition}${key==='steel'?' A tracció i duresa es representa un acer baix en carboni. Els altres bancs només especifiquen «acer».':''}</p></div></div>
      <dl class="lr-facts">${row('Aplicació',c.use)}${row('Punt fort',c.benefit)}${row('Què cal tenir present?',c.limit)}</dl>
      <h4>Com es comporta als assaigs?</h4>
      ${panels.map(({id,title,info,rows},i)=>`<details ${i===0?'open':''}><summary>${title}${id===lab?' · Laboratori actual':''}</summary>
        <dl class="lr-props">${rows}</dl><p>${info}</p></details>`).join('')}
      <p class="lr-note">Les dades descriuen els casos de l’app. Cada assaig pot representar una mostra diferent. Per a un ús real cal la fitxa del grau i el tractament concrets.</p>
      <a href="${c.source[1]}" target="_blank" rel="noopener noreferrer">Amplia la informació · ${sourceLabel} ↗</a>`;
  }
  function library() {
    open('Fitxa del material');
    const key=currentKey();
    $('lrBody').innerHTML=`<label for="lrBrowse">Consulta un altre material sense canviar l’assaig</label>
      <select id="lrBrowse"></select><div id="lrCard"></div>`;
    for(const family of new Set(Object.values(labLibrary).map(c=>c.family))) {
      const opt=document.createElement('optgroup');opt.label=family;
      for(const c of Object.values(labLibrary).filter(c=>c.family===family)) opt.append(new Option(displayName(c.key),c.key));
      $('lrBrowse').append(opt);
    }
    $('lrBrowse').value=key;
    $('lrBrowse').onchange=()=>showCard($('lrBrowse').value);
    showCard(key);
  }

  // Les lectures s’agafen abans de l’arrodoniment. Els resultats inexistents es deixen en blanc.
  function snapshot() {
    if(lab==='traccio') {
      const s=currentStress();
      return {data:{d:diameter,A:area(),F:s*area(),s,L:length0,dl:eps*length0,e:eps,E:m.E},
        linear:m.kind==='metal' && !release && eps<=m.anchors[1],phase:$('zoneName').textContent};
    }
    const {model:q,r,p,cycle,pair}=api.snapshot();
    const snap={phase:r.phase};
    if(lab==='compressio') {
      snap.data={d:q.d,A:q.area,F:r.force*1000,s:r.stress,L:q.L,dl:r.shortening,e:r.strain,
        E:q.m.E,I:q.I,cr:q.criticalForce*1000,sc:q.criticalStress};
      snap.linear=!cycle && (q.buckles || !q.wood && !q.brittle) && p<=q.threshold;
      snap.buckles=q.buckles;
    } else if(lab==='flexio') {
      snap.data={L:q.L,b:q.b,h:q.h,I:q.I,E:q.m.E,k:q.k,F:r.F,def:r.delta,R:r.R,M:r.M*1000,s:r.stress,e:r.strain};
      snap.linear=!cycle && r.p<=q.limit;
    } else if(lab==='torsio') {
      snap.data={L:q.L,D:q.D,bore:q.d,J:q.J,G:q.G,E:q.m.E,nu:.3,T:r.T*1000,
        theta:r.angle*Math.PI/180,r:q.R,gamma:r.strain,tau:r.stress,
        yieldShear:q.metal?q.yieldTau:null,yieldNormal:q.metal?q.m.yield:null};
      snap.linear=!cycle && r.p<=q.limit;
      snap.metal=q.metal;
    } else if(lab==='duresa') {
      snap.method=q.method;
      snap.data=q.probe?{F:r.F,deep:r.h,peak:q.Fmax}:q.rock?
        {start:q.h0,finish:r.p===1?r.h:null,step:r.result?.depth,[q.method]:r.result?.value}:
        {P:q.kg,ball:q.hb?q.D:null,F:q.Fmax,K:q.hb?q.load:null,d1:pair?.[0],d2:pair?.[1],mean:r.result?.d,[q.hb?'hb':'hv']:r.result?.value};
      snap.provisional=r.result?.provisional;
    } else {
      snap.data={mass:q.cfg.mass,height:r.h,radius:q.cfg.length,alpha:Math.abs(r.angle)*Math.PI/180,
        v:r.speed,ep:r.potential,ec:r.kinetic,initial:q.initial,end:r.p===1?r.potential:null,
        loss:q.lost,abs:r.p>=.52?r.energy:null,index:r.index,
        ...(!q.empty&&!q.control?{S:q.area,width:q.cfg.width,a:q.cfg.notch}:{})};
      snap.allowIndex=r.index!=null;snap.finished=r.p===1;
      snap.sample=!q.empty && !q.control;
    }
    return snap;
  }

  const units=k=>fields[k][2];
  const baseUnit=k=>Object.keys(units(k))[0];
  const symbol=k=>fields[k][0];
  const label=k=>symbol(k)+' · '+fields[k][1];
  const equation=(s,show)=>s.expr.replace(/\{(\w+)\}/g,(_,k)=>show(k));
  function unavailable(id,snap) {
    if(['young','deflect','torque','tau'].includes(id) && !snap.linear)
      return 'Cal una lectura del tram elàstic lineal de càrrega. Aquesta expressió no descriu el punt seleccionat.';
    if(['euler','critical'].includes(id) && !snap.buckles)
      return 'En aquest muntatge el model no preveu vinclament d’Euler. Pots estudiar un cas ideal amb l’exemple.';
    if(id==='mises' && !snap.metal) return 'El banc no assigna un llindar de cisallament al PVC.';
    if(lab==='duresa') {
      const byMethod={hb:['brinell','ratio','mean'],hv:['vickers','mean'],rb:['rb','depth'],rc:['rc','depth'],probe:['probe']};
      if(!byMethod[snap.method].includes(id)) return 'La fórmula pertany a un altre mètode de duresa.';
      if(['brinell','vickers','mean'].includes(id) && snap.data.mean==null) return 'Porta el cicle fins a Fi i ajusta les dues guies al microscopi.';
      if(['depth','rb','rc'].includes(id) && snap.data.step==null) return 'Cal arribar a Fi per mesurar l’increment amb la precàrrega aplicada.';
    }
    if(id==='balance' && !snap.finished) return 'Arriba a Fi per comparar les energies en repòs.';
    if(id==='section' && !snap.sample) return 'Cal una proveta Charpy amb entalla.';
    if(id==='index' && !snap.allowIndex) return 'Només es pot importar una lectura amb ruptura al muntatge Charpy.';
    return '';
  }
  function numeric(text) {
    const raw=text.trim().replace(',','.');
    return /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)?Number(raw):NaN;
  }
  function unitChoice(k,chosen) {
    const sel=document.createElement('select');
    for(const unit of Object.keys(units(k))) sel.add(new Option(unit,unit));
    sel.value=chosen||baseUnit(k);
    sel.setAttribute('aria-label','Unitat de '+fields[k][1]);
    sel.disabled=sel.length===1;
    return sel;
  }
  function calculator(initialId) {
    open('Formulari interactiu');
    const snap=snapshot();
    $('lrBody').innerHTML=`<div class="lr-selection"><div><label for="lrWhat">Fórmula</label><select id="lrWhat"></select></div>
      <div><label for="lrUnknown">Calcula</label><select id="lrUnknown"></select></div></div>
      <div id="lrEquation"></div><p id="lrHelp"></p>
      <div class="lr-tools"><button id="lrLive">Dades de l’assaig</button><button id="lrExample">Exemple resolt</button></div>
      <p class="lr-note" id="lrState"></p><form id="lrForm">
        <div id="lrInputs"></div><div class="lr-tools lr-go"><button type="submit">Calcula</button>
        <span>Resultat en</span><span id="lrUnit"></span></div>
      </form><div id="lrAnswer" role="status"></div>
      <small>Escriu els valors sense separador de milers. La calculadora no modifica la proveta ni el quadern.</small>`;
    const what=$('lrWhat'),unknown=$('lrUnknown'),inputs=$('lrInputs'),result=$('lrAnswer'),state=$('lrState');
    for(const id of groups[lab].split(' ')) what.add(new Option(formulas[id].name,id));
    what.value=initialId;
    let formula,solution,controls,output,source,blocked;
    function error(msg) {result.className='lr-warning';result.textContent=msg;}
    function clear() {result.className='';result.replaceChildren();}
    function solve() {
      const data={},steps=[];
      for(const {k,input,unit} of controls) {
        const n=numeric(input.value),factor=units(k)[unit.value],v=n*factor;
        if(!Number.isFinite(v) || (v===0 && !fields[k][4])) {
          error(label(k)+' · Introdueix un nombre '+(fields[k][4]?'positiu o zero.':'més gran que zero.'));
          input.focus();return;
        }
        data[k]=v;
        if(factor!==1) steps.push(symbol(k)+' = '+fmt(n,7)+' '+unit.value+' = '+fmt(v,8)+' '+baseUnit(k));
      }
      const problem=formula.guard?.(data);
      if(problem) return error(problem);
      const k=solution.out;
      let v=solution.fn(data);
      if(formula.id==='balance' && Math.abs(v)<1e-9) v=0;
      if(!Number.isFinite(v)) return error('No es pot aïllar aquesta incògnita amb les dades actuals. Revisa si estàs dividint per zero.');
      if(v<0 || (v===0 && !fields[k][4])) return error('Les dades no són compatibles amb aquesta expressió. Revisa les unitats i l’ordre de les lectures.');
      const converted=v/units(k)[output.value];
      if(!Number.isFinite(converted)) return error('Revisa la magnitud de les dades.');
      if(!steps.length) steps.push('Les dades ja són en les unitats de la fórmula.');
      if(formula.id==='round' && data.d) steps.push('Secció circular · A₀ ≈ '+fmt(Math.PI*data.d**2/4)+' mm²');
      steps.push('Substitueix · '+symbol(k)+' = '+equation(solution,key=>fmt(data[key],8)));
      steps.push('Calcula · '+symbol(k)+' ≈ '+fmt(v,7)+' '+baseUnit(k));
      if(output.value!==baseUnit(k)) steps.push('Converteix a '+output.value+' dividint per '+fmt(units(k)[output.value],9)+'.');
      let extra='';
      if(formula.id==='brinell') {
        const ratio=data.mean/data.ball;
        extra='d/D ≈ '+fmt(ratio,4)+(ratio<.24||ratio>.60?' · Fora de rang. El resultat és només aritmètic. Canvia la bola o la càrrega.':' · Dins del rang geomètric del banc.');
      }
      if(formula.id==='strain') extra='En percentatge, ε ≈ '+fmt(100*(k==='e'?v:data.e))+' %.';
      if(formula.id==='stress'||formula.id==='round') extra='Recorda que 1 N/mm² equival a 1 MPa.';
      if(formula.id==='balance' && source==='live' && !snap.allowIndex) extra='La diferència d’energia en aquest muntatge no permet obtenir un índex de ruptura per secció.';
      const invalid=formula.id==='brinell' && (data.mean/data.ball<.24 || data.mean/data.ball>.60);
      result.className=invalid?'lr-warning':'lr-ok';
      result.innerHTML=`<strong>${symbol(k)} ≈ ${fmt(converted,6)} ${output.value}</strong>
        ${extra?'<p>'+extra+'</p>':''}<ol>${steps.map(step=>'<li>'+step+'</li>').join('')}</ol>`;
    }
    function loadValues(kind) {
      source=kind;
      const live=kind==='live';
      const data=live?snap.data:formula.example;
      const desc=lab==='torsio' && ['tau','gamma'].includes(formula.id)?' · Fibra exterior':'';
      state.textContent=live?'Lectura de l’assaig · '+$('selectedMaterial').textContent+' · '+snap.phase+desc+
        (snap.provisional?' · Guies provisionals. Revisa les dues lectures.':''):
        (blocked?blocked+' ':'')+'Exemple independent de la lectura actual.';
      $('lrLive').setAttribute('aria-pressed',String(live));
      $('lrExample').setAttribute('aria-pressed',String(!live));
      for(const {k,input,unit} of controls) {
        const value=live?data[k]:(data[k]??fields[k][3]);
        input.value=Number.isFinite(value)?valueText(value/units(k)[unit.value]):'';
      }
      clear();
      if(!live) solve();
    }
    function setUnknown() {
      solution=formula.solutions[+unknown.value];
      $('lrEquation').textContent=symbol(solution.out)+' = '+equation(solution,symbol);
      $('lrHelp').textContent=formula.note;
      inputs.replaceChildren();
      controls=solution.inputs.map(k=>{
        const row=document.createElement('div');row.className='lr-input';
        const tag=document.createElement('label'),input=document.createElement('input');
        input.id='lrField-'+k;input.inputMode='decimal';input.autocomplete='off';input.maxLength=35;
        tag.htmlFor=input.id;tag.textContent=label(k);
        const unit=unitChoice(k,({theta:'°',alpha:'°',M:'N·m',T:'N·m',E:'GPa',G:'GPa',e:'%'})[k]);
        let old=unit.value;
        unit.onchange=()=>{
          const n=numeric(input.value);
          if(Number.isFinite(n)) input.value=valueText(n*units(k)[old]/units(k)[unit.value]);
          old=unit.value;clear();
        };
        input.oninput=()=>{
          clear();source='custom';state.textContent='Valors editats · Pots recuperar les dades de l’assaig o carregar un exemple.';
          $('lrLive').setAttribute('aria-pressed','false');$('lrExample').setAttribute('aria-pressed','false');
        };
        row.append(tag,input,unit);inputs.append(row);return {k,input,unit};
      });
      const k=solution.out;
      output=unitChoice(k,({theta:'°',alpha:'°',M:'N·m',T:'N·m',E:'GPa',G:'GPa',e:'%'})[k]);
      $('lrUnit').replaceChildren(output);
      output.onchange=()=>{if(result.className==='lr-ok') solve();else clear();};
      blocked=unavailable(formula.id,snap);
      if(!blocked && solution.inputs.some(k=>!Number.isFinite(snap.data[k])))
        blocked='Falten lectures de l’assaig per calcular aquesta incògnita.';
      if(!blocked && formula.id==='young' && k==='E' && snap.data.e===0)
        blocked='A l’origen, σ i ε valen zero. Avança fins a un punt del tram proporcional per obtenir el pendent.';
      $('lrLive').disabled=!!blocked;
      loadValues(blocked || source==='example'?'example':'live');
    }
    function selectFormula() {
      formula=formulas[what.value];source='live';unknown.replaceChildren();
      formula.solutions.forEach(({out},i)=>unknown.add(new Option(label(out),String(i))));
      unknown.disabled=unknown.length===1;
      setUnknown();
    }
    what.onchange=selectFormula;unknown.onchange=setUnknown;
    $('lrLive').onclick=()=>loadValues('live');
    $('lrExample').onclick=()=>loadValues('example');
    $('lrForm').onsubmit=e=>{e.preventDefault();solve();};
    selectFormula();
  }

  const more=button('ⓘ  Més informació','Consulta la fitxa i la biblioteca de materials',library);
  more.classList.add('lr-more');
  if(lab==='impacte') $('ipSample').append(more);
  else if(lab==='duresa') $('material').after(more);
  else ($('properties')||$('materialReference')).after(more);

  function linkFormula(text,id) {
    const b=button(text,'Calcula · '+formulas[id].name,()=>calculator(id));
    b.classList.add('lr-formula');return b;
  }
  if(lab==='traccio') {
    const keys=['stress','strain','area','young'];
    document.querySelectorAll('.formulas code').forEach((code,i)=>code.replaceWith(linkFormula(code.textContent,keys[i])));
    return;
  }
  const shortcuts={
    compressio:[['A₀ = πd² / 4','area'],['σ = F / A₀','stress'],['ε = ΔL / L₀','strain'],
      ['I = πd⁴ / 64','circleI'],['Fcr = π²EI / L₀²','euler'],['σcr = Fcr / A₀','critical'],['σ = E · ε','young']],
    flexio:[['I = bh³/12','rectI'],['k = 48EI/L³','stiff'],['δ = F/k','deflect'],['M = FL/4','moment'],
      ['σ = 3FL/(2bh²)','bend'],['ε = 6hδ/L²','bendStrain']],
    torsio:[['J = π(D⁴ − d⁴)/32','polar'],['G = E/[2(1 + ν)]','shear'],['γ(r) = rθ/L','gamma'],
      ['τ(r) = Gγ(r)','tau'],['T = GJθ/L','torque'],['τ límit = σ límit / √3','mises']],
    impacte:[['h = L(1 − cos θ)','height'],['mgh','potential'],['mv²/2','kinetic']],
    duresa:[['HBW = 2P / [πD(D − √(D² − d²))]','brinell'],['HV ≈ 0,1891 F / d²','vickers'],
      ['HRBW = 130 − Δh / 0,002','rb'],['HRC = 100 − Δh / 0,002','rc']]
  };
  function decorate(el) {
    // Conserva l’explicació original. Només les expressions matemàtiques són interactives.
    for(const node of [...el.childNodes]) {
      if(node.nodeType!==Node.TEXT_NODE) continue;
      const parts=[],raw=node.textContent;
      let pos=0;
      while(pos<raw.length) {
        let start=raw.length,key,token;
        for(const [text,id] of shortcuts[lab]) {
          const i=raw.indexOf(text,pos);
          if(i>=0 && i<start) {start=i;key=id;token=text;}
        }
        if(!key) break;
        parts.push(raw.slice(pos,start),linkFormula(token,key));pos=start+token.length;
      }
      if(parts.length) node.replaceWith(...parts,raw.slice(pos));
    }
  }
  const details=$('fxMath')||$('tsMath')||$('hdExplanation')||$('ipMath');
  if(details) {
    for(const el of details.querySelectorAll('p:not([id]),#formula')) decorate(el);
    const quick=button('ƒ  Formulari interactiu','Calcula amb les lectures del laboratori',()=>{
      const key=lab==='duresa'?({hb:'brinell',hv:'vickers',rb:'rb',rc:'rc',probe:'probe'})[$('hdMethod').value]:
        lab==='impacte'?(api.snapshot().r.p===1?'balance':'potential'):lab==='torsio'?'polar':'moment';
      calculator(key);
    });
    quick.classList.add('lr-quick');details.before(quick);
  }
  if(lab==='compressio' || lab==='duresa') {
    const el=$('formula');
    const watch=new MutationObserver(refresh);
    function refresh() {
      watch.disconnect();decorate(el);watch.observe(el,{childList:true});
    }
    refresh();
  }
})();
