(() => {
  const {escape:e,blocks:code,page}=window.robotDocument;
  const dialog=byId('report'), form=byId('report-fields'), preview=byId('report-preview');
  const field=k=>form.elements.namedItem(k);
  const keys=['student','group','date','setup','steps','math','answer','conclusion'];
  const num=n=>n.toLocaleString('ca-ES',{maximumFractionDigits:2});
  const drafts=new Map();
  let shot,photo='',photoId=0,timer;
  const notes=()=>Object.fromEntries(keys.map(k=>[k,field(k).value]));
  function graph(seconds,{points,cm}) {
    if(!seconds)return '<p>Executa el programa per registrar el recorregut.</p>';
    const top=Math.max(1,Math.ceil(cm));
    const path=[...points,[seconds,cm]].map(([t,d])=>(56+t/seconds*460).toFixed(2)+','+(148-d/top*120).toFixed(2)).join(' ');
    const signal=(index,y)=>points.map((sample,i)=>{
      if(!sample[index])return '';
      const x=150+sample[0]/seconds*366;
      const end=150+(points[i+1]?.[0]??seconds)/seconds*366;
      return `<rect x="${x}" y="${y}" width="${end-x+.15}" height="12" fill="#3264ad"/>`;
    }).join('');
    return `<figure><svg viewBox="0 0 570 190" role="img" aria-label="Distància acumulada en centímetres segons el temps en segons">
    <g fill="#415d70" font-size="15"><text x="56" y="16">Distància (cm)</text>
    ${[0,.5,1].map(f=>`<path d="M56 ${148-f*120}h460" stroke="#c8d8dd"/><text x="49" y="${153-f*120}" text-anchor="end">${num(top*f)}</text><text x="${56+460*f}" y="168" text-anchor="middle">${num(seconds*f)}</text>`).join('')}
    <text x="286" y="187" text-anchor="middle">Temps (s)</text></g>
    <polygon points="56,148 ${path} 516,148" fill="#24be9e" opacity=".14"/>
    <polyline points="${path}" fill="none" stroke="#07816d" stroke-width="3"/></svg>
    <figcaption>Distància acumulada pel centre del robot. Els trams plans indiquen que el centre no es desplaça.</figcaption></figure>
    <figure><svg viewBox="0 0 570 88" role="img" aria-label="Activitat dels sensors al llarg del temps">
    <g fill="#415d70" font-size="15"><text x="0" y="24">Línia negra</text><text x="0" y="49">Obstacle</text>
    <path d="M150 19h366 M150 44h366" stroke="#e0e9f1" stroke-width="12"/>
    ${signal(2,13)}${signal(3,38)}<text x="150" y="72">0 s</text><text x="516" y="72" text-anchor="end">${num(seconds)} s</text></g></svg>
    <figcaption>En blau, els intervals amb detecció segons les mostres del simulador.</figcaption></figure>`;
  }
  function report() {
    const n=notes(), m=reset.metrics, t=pose.seconds||0;
    const heading=(i,title)=>`<h2><span>0${i}</span>${title}</h2>`;
    const stat=(label,value)=>`<div>${label}<b>${e(value)}</b></div>`;
    const text=k=>`<p>${e(n[k].trim()||'Pendent de completar')}</p>`;
    const result=m.score?stars(m.score):m.done?'Assolida':!t?'Sense executar':current?'En curs':trafficProgram?'1 de 2':'No assolida';
    return page('Informe · '+mission.label,`
      <header><div class="eyebrow">THOSROBOT &nbsp; / &nbsp; ${e(model.boardFor(map).label)}</div>
      <h1>${e(mission.label)}</h1>${e(n.student||'Nom pendent')} &nbsp; · &nbsp; ${e(n.group||'Grup pendent')} &nbsp; · &nbsp; ${e(n.date.split('-').reverse().join('/'))}</header>
      <article><div class="stats">${stat('Resultat actual',result)}${stat('Blocs / objectiu',countBlocks(program)+' / '+(mission.budget||'—'))}${stat('Temps',num(t)+' s')}${stat('Recorregut',num(m.cm)+' cm')}${book?stat('Intents',book.pages[selectedScene]?.attempts||0):''}</div>
      ${heading(1,'Enunciat')}<p>${e(mission.objective)}</p>
      <div class="columns"><div>${heading(2,'Pista simulada')}<figure><img alt="Estat de la pista" src="${shot}"><figcaption>${e(byId('status').textContent)}</figcaption></figure></div><div>${heading(3,'Programa')}${code(program,commands)}</div></div>
      <section>${heading(4,'Lectures del simulador')}
      <div class="box">Línia · ${model.detectsLine(pose,map)?'negre':'blanc'} &nbsp; / &nbsp; Obstacle · ${model.detectsObstacle(pose,map)?'sí':'no'} &nbsp; / &nbsp; LED esquerre · ${pose.led?'encès':'apagat'} &nbsp; / &nbsp; LED dret · ${pose.rightLed?'encès':'apagat'}</div>
      ${graph(t,m)}</section>
      ${n.setup||photo?heading(5,'Muntatge i mesures reals')+(photo?'<img alt="Muntatge de l’alumne" src="'+photo+'">':'')+'<p>'+e(n.setup)+'</p>':heading(5,'Muntatge real')+'<p>Sense evidències del robot físic.</p>'}
      ${heading(6,'Procediment')}${text('steps')}
      ${heading(7,'Càlculs')}${t?`<p>Rapidesa mitjana simulada · ${num(m.cm)} cm ÷ ${num(t)} s ≈ ${num(m.cm/t)} cm/s</p>`:''}${text('math')}
      ${heading(8,'Resposta')}${text('answer')}${heading(9,'Conclusions')}${text('conclusion')}
      <footer>THOSROBOT &nbsp; / &nbsp; Informe de pràctica · ${e(mission.label)}</footer></article>`);
  }
  function refresh(){clearTimeout(timer);preview.srcdoc=report()}
  function save() {
    const n=notes();
    if(book){
      delete n.student;delete n.group;
      notebooks.page(book,selectedScene).report=n;
      persistProject();
    }else drafts.set(selectedScene,n);
  }
  byId('result-report').addEventListener('click',()=>{
    results.close();
    byId('report-open').click();
  });
  byId('report-open').addEventListener('click',()=>{
    if(!mission||playing)return;
    const draft=book?book.pages[selectedScene]?.report:drafts.get(selectedScene);
    form.reset();
    for(const k of keys)field(k).value=draft?.[k]||'';
    for(const k of keys.slice(3))field(k).maxLength=3000;
    field('student').readOnly=field('group').readOnly=!!book;
    if(book){field('student').value=book.name;field('group').value=book.group}
    const now=new Date();
    if(!field('date').value)field('date').value=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    byId('report-note').textContent=(book?'Els textos es guarden al quadern. ':'Els textos duren fins que recarreguis la pàgina. ')+'Exporta abans de tancar. La foto i les lectures només es conserven al document exportat.';
    draw();
    shot=byId('canvas').toDataURL('image/png');
    clearPhoto();
    dialog.showModal();
    dialog.scrollTop=form.scrollTop=0;
    refresh();
  });
  form.addEventListener('submit',ev=>ev.preventDefault());
  form.addEventListener('input',ev=>{
    if(ev.target.type==='file')return;
    clearTimeout(timer);
    timer=setTimeout(()=>{save();refresh()},300);
  });
  function busy(value){
    byId('report-download').disabled=byId('report-print').disabled=value;
  }
  function clearPhoto(){
    photoId++; photo='';field('photo').value='';busy(false);
    byId('remove-photo').hidden=true;byId('photo-status').textContent='';
  }
  byId('remove-photo').addEventListener('click',()=>{clearPhoto();refresh()});
  form.addEventListener('change',async ev=>{
    if(ev.target.type!=='file')return;
    const file=ev.target.files[0],id=++photoId;
    photo='';busy(true);byId('remove-photo').hidden=false;
    try{
      if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>16000000)throw Error();
      const img=await createImageBitmap(file);
      if(id!==photoId){img.close();return}
      const c=document.createElement('canvas'),s=Math.min(1,1400/Math.max(img.width,img.height));
      c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s));
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();
      photo=c.toDataURL('image/jpeg',.84);byId('photo-status').textContent='';
    }catch{
      if(id!==photoId)return;
      clearPhoto();byId('photo-status').textContent='Tria una imatge JPG, PNG o WebP de fins a 16 MB.';
    }
    busy(false);refresh();
  });
  dialog.addEventListener('close',()=>{clearTimeout(timer);save();clearPhoto();shot='';preview.srcdoc=''});
  byId('report-close').addEventListener('click',()=>dialog.close());
  byId('report-print').addEventListener('click',()=>{
    preview.onload=()=>{preview.onload=null;if(dialog.open)preview.contentWindow.print()};
    refresh();
  });
  byId('report-download').addEventListener('click',()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([report()],{type:'text/html;charset=utf-8'}));
    a.download=('Informe-'+mission.id+'-'+field('student').value).replace(/[^\p{L}\p{N}-]+/gu,'_')+'.html';
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  });
})();
