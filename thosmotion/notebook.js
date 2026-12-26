(function(root){
 'use strict';
 const T=root.ThosMotion,{model:M,practices:P}=T;
 const {items,blocks}=P;
 const format='thosmotion-quadern',key=format+':v1';
 const empty=()=>({format,version:1,name:'',group:'',current:0,records:{}});
 const progress=(book,id)=>book.records[id]?.best||0;
 const stats=(book,list=items)=>({
  points:list.reduce((s,x)=>s+progress(book,x.id),0),
  done:list.filter(x=>progress(book,x.id)===3).length
 });
 function record(book,item){
  return book.records[item.id]??={project:structuredClone(item.starter),answer:'',attempts:0,hints:0,best:0};
 }
 function assess(item,r){
  const result=P.grade(item,r.project,r.answer);
  r.attempts++;
  if(result.points>r.best){
   r.best=result.points;r.evidence={project:structuredClone(r.project),answer:r.answer};
  }
  return result;
 }
 function restore(data){
  const fail=()=>{throw Error('El fitxer no és un quadern vàlid de THOSMOTION.');};
  const text=(s,n)=>{if(typeof s!=='string'||s.length>n)fail();return s;};
  const count=(n,max)=>{if(!Number.isInteger(n)||n<0||n>max)fail();return n;};
  if(data?.format!==format||data.version!==1||!data.records||typeof data.records!=='object'||Array.isArray(data.records))fail();
  const book=empty();
  book.name=text(data.name,60);book.group=text(data.group,24);book.current=count(data.current,items.length);
  const pair=r=>{
   const project=M.validate(r.project);
   T.connections.revalidate(project);
   return {project,answer:text(r.answer,24)};
  };
  for(const [id,r]of Object.entries(data.records)){
   const item=items[Number(id)-1];
   if(!item||String(item.id)!==id||!r)fail();
   const clean={...pair(r),attempts:count(r.attempts,1e7),hints:count(r.hints,2),best:0};
   if(r.evidence&&clean.attempts){
    clean.evidence=pair(r.evidence);
    clean.best=P.grade(item,clean.evidence.project,clean.evidence.answer).points;
   }
   book.records[id]=clean;
  }
  if(book.current&&!book.records[book.current])fail();
  return book;
 }
 const next=(book,item)=>items.slice(item.id).concat(items.slice(0,item.id-1)).find(x=>progress(book,x.id)<3);
 if(typeof module!=='undefined')module.exports={empty,restore,record,assess,stats,next};
 if(!root.document)return;

 const $=id=>document.getElementById(id);
 function node(tag,cls='',text=''){
  const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;
 }
 function button(text,fn,cls='',title=''){
  const b=node('button',cls,text);b.type='button';b.onclick=fn;
  if(title){b.title=title;b.setAttribute('aria-label',title);}
  return b;
 }
 const row=(...children)=>{const box=node('div','nb-row');box.append(...children);return box;};
 const num=i=>String(i).padStart(2,'0');
 function input(title,initial,max,fn){
  const n=node('input');n.value=initial;n.placeholder=title;n.maxLength=max;n.setAttribute('aria-label',title);
  n.oninput=()=>fn(n.value);return n;
 }
 function preview(item){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),world=document.createElementNS(ns,'g');
  const p=item.reference;
  svg.append(world);svg.setAttribute('class','nb-preview');svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Model orientatiu de la pràctica '+item.id+' · '+item.title);
  const renderer=new T.renderer.Renderer(world);
  renderer.rebuild(p,null,T.solver.solve(p),T.renderer.phases(p));
  world.querySelectorAll('.annotation,.halo').forEach(n=>n.remove());
  world.querySelectorAll('.component').forEach(n=>{
   for(const k of ['class','tabindex','data-id','role'])n.removeAttribute(k);
  });
  const box=p.components.map(c=>{
   const b=M.bounds(c),motor=c.type==='motor';
   const e=motor&&p.connections.find(e=>e.type==='shaft'&&(e.a===c.id||e.b===c.id));
   const partner=e&&p.components.find(x=>x.id===(e.a===c.id?e.b:e.a));
   const x=c.position.x+b.offsetX-(partner?M.radius(partner)+45:0),y=c.position.y+b.offsetY;
   return [x-b.halfWidth,y-b.halfHeight,x+b.halfWidth,y+b.halfHeight];
  });
  const left=Math.min(...box.map(b=>b[0]))-10,top=Math.min(...box.map(b=>b[1]))-10;
  const w=Math.max(...box.map(b=>b[2]))+10-left,h=Math.max(...box.map(b=>b[3]))+10-top;
  svg.setAttribute('viewBox',[left,top,w,h].join(' '));
  return svg;
 }
 function materials(item){
  const counts=new Map();
  for(const c of item.reference.components)counts.set(P.label(c),(counts.get(P.label(c))||0)+1);
  const parts=[...counts].map(([label,n])=>(n>1?n+' × ':'')+label);
  for(const e of item.reference.connections){
   if(e.type==='belt')parts.push(e.crossed?'Corretja creuada':'Corretja oberta');
   if(e.type==='chain')parts.push('Cadena');
  }
  return parts.join(' · ');
 }
 function init(editor){
  const dialog=$('nbDialog'),dock=$('nbDock'),bookButton=$('notebook');
  let book=empty(),active=null,notice='',storageError=false;
  try{
   const json=sessionStorage.getItem(key);
   if(json)book=restore(JSON.parse(json));
  }catch{notice='No s’ha pogut recuperar la sessió. Pots obrir un quadern desat.';}
  const persist=()=>{
   try{sessionStorage.setItem(key,JSON.stringify(book));storageError=false;}
   catch{storageError=true;}
   for(const n of document.querySelectorAll('.nb-storage'))n.hidden=!storageError;
  };
  const warning=()=>{const n=node('p','nb-storage','No hi ha espai per a la còpia temporal. Desa el fitxer abans de sortir.');n.hidden=!storageError;return n;};
  const resume=()=>book.current?items[book.current-1]:null;
  const currentRecord=()=>record(book,active);
  const groupItems=i=>items.filter(x=>x.block===i);
  function save(){
   const blob=new Blob([JSON.stringify(book)],{type:'application/json'});
   const a=node('a');a.href=URL.createObjectURL(blob);a.download='quadern.thosmotion';a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  }
  function show(title,back){
   editor.pause();
   const header=node('div','nb-header'),bar=row(),page=node('div','nb-page');
   if(back)header.append(button('←',back,'','Enrere'));
   header.append(node('h2','',title));
   const {done,points}=stats(book);
   bar.append(node('span','nb-total',done+'/100 · '+points+'/300 ★'),button('Desa',save,'','Desa el quadern'),button('×',()=>dialog.close(),'','Tanca la finestra'));
   header.append(bar);
   dialog.replaceChildren(header,page);
   if(active)page.append(button('Torna a la pràctica '+num(active.id),()=>dialog.close(),'nb-back'));
   if(notice){page.append(node('p','nb-note',notice));notice='';}
   page.append(warning());
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;header.querySelector('button').focus({preventScroll:true});
   return page;
  }
  function leave(){
   if(!active)return;
   active=null;dock.hidden=true;document.body.classList.remove('nb-working');editor.leave();
  }
  function confirmReplace(message,fn){
   if(!Object.keys(book.records).length)return fn();
   const page=show('Canvia de quadern',home);
   page.append(node('p','',message+' Desa abans el quadern actual si el vols conservar. El muntatge lliure es mantindrà.'),
    row(button('Cancel·la',home),button('Desa una còpia',save),button('Continua',fn,'primary')));
  }
  const file=$('nbFile');
  file.onchange=async()=>{
   const f=file.files[0];file.value='';if(!f)return;
   try{
    if(f.size>32000000)throw Error('El quadern supera els 32 MB.');
    const restored=restore(JSON.parse(await f.text()));
    confirmReplace('Se substituirà la còpia temporal d’aquesta pestanya.',()=>{
     leave();book=restored;persist();notice='Quadern obert. Pots reprendre la darrera pràctica.';home();
    });
   }catch{notice='No s’ha pogut obrir el quadern. Tria un fitxer .thosmotion vàlid de fins a 32 MB. El quadern actual es conserva.';home();}
  };
  function home(){
   const page=show('Quadern de pràctiques');
   const name=input('Nom o àlies',book.name,60,s=>{book.name=s;persist();});
   const group=input('Grup',book.group,24,s=>{book.group=s;persist();});
   const tools=row(name,group,button('Obre un quadern',()=>file.click()));
   if(resume())tools.append(button('Reprèn · '+num(book.current),()=>start(resume()),'primary'));
   tools.append(button('Mode lliure',()=>{leave();dialog.close();}));
   page.append(tools,node('p','nb-muted','100 pràctiques · 2 estrelles pel muntatge i 1 per la resposta. Es conserva la millor puntuació de cada repte.'));
   const grid=node('div','nb-grid');
   blocks.forEach(([title,desc],i)=>{
    const list=groupItems(i),score=stats(book,list);
    const card=button('',()=>block(i),'nb-card');
    const bar=node('progress');bar.max=10;bar.value=score.done;
    bar.setAttribute('aria-label','Pràctiques completades');
    const representative=[4,3,5,4,6,9,6,8,8,9][i];
    card.append(row(node('strong','nb-num',num(i+1)),node('span','nb-score',score.done===10?'✓ Complet':score.done+' / 10')),
     preview(list[representative]),node('b','',title),node('span','nb-muted',desc),bar);
    grid.append(card);
   });
   page.append(grid,node('p','nb-muted','El nom i el grup són opcionals. El progrés es guarda en aquesta pestanya. Desa el fitxer per continuar un altre dia.'),
    row(button('Tanca el quadern',()=>confirmReplace('S’esborrarà el progrés temporal.',()=>{
     leave();book=empty();try{sessionStorage.removeItem(key);}catch{}dialog.close();
    }))));
  }
  function block(i){
   const page=show(num(i+1)+' · '+blocks[i][0],home),grid=node('div','nb-grid');
   page.append(node('p','nb-muted',blocks[i][1]+' Tria una pràctica per veure el model i les condicions.'),grid);
   for(const item of groupItems(i)){
    const card=button('',()=>detail(item),'nb-card'),score=progress(book,item.id);
    card.append(row(node('strong','nb-num',num(item.id)),node('span','nb-stars','★'.repeat(score)+'☆'.repeat(3-score))),
     preview(item),node('b','',item.title),node('span','nb-muted',score===3?'✓ Resolta':book.records[item.id]?'En curs':'Per començar'));
    grid.append(card);
   }
  }
  function detail(item){
   const page=show(num(item.id)+' · '+item.title,()=>block(item.block));
   const layout=node('div','nb-detail'),box=node('div'),image=node('div','nb-model');
   image.append(preview(item),node('p','nb-muted','Model orientatiu · Pots canviar la posició de les peces.'));
   box.append(node('strong','nb-num','Muntatge'),node('p','',item.task),node('strong','nb-num','Material'),node('p','',materials(item)),
    node('strong','nb-num','Pregunta'),node('p','',item.question+' ('+item.unit+')'),
    button(book.records[item.id]?'Continua la pràctica':'Comença la pràctica',()=>start(item),'primary'));
   layout.append(image,box);page.append(layout);
  }
  function start(item){
   if(active===item){dialog.close();return;}
   const first=!active;
   active=item;book.current=item.id;
   const r=currentRecord();persist();
   dialog.close();dock.hidden=false;document.body.classList.add('nb-working');
   dock.classList.remove('nb-mini');
   drawDock();
   editor.enter(first,structuredClone(r.project),item.focus);
   dock.scrollTop=0;
  }
  function drawDock(){
   const item=active,r=currentRecord();
   const title=node('h3','',num(item.id)+' · '+item.title);
   const mini=button('‹',()=>{
    const small=dock.classList.toggle('nb-mini');
    mini.textContent=small?'›':'‹';mini.title=small?'Mostra la pràctica':'Plega la pràctica';
    mini.setAttribute('aria-label',mini.title);editor.fit();
   },'nb-mini-toggle','Plega la pràctica');
   const body=node('div','nb-work');
   const score=node('span','nb-stars'),hint=node('p','nb-tip'),result=node('div','nb-result');
   result.setAttribute('role','status');
   const answer=input('Resposta numèrica',r.answer,24,s=>{r.answer=s;result.replaceChildren();persist();});
   answer.inputMode='decimal';
   const hintButton=button('',()=>{r.hints=Math.min(2,r.hints+1);update();persist();hint.scrollIntoView({block:'nearest'});});
   function update(){
    score.textContent='★'.repeat(r.best)+'☆'.repeat(3-r.best)+' · '+r.attempts+(r.attempts===1?' intent':' intents');
    hintButton.textContent=r.hints<2?'Pista '+(r.hints+1)+'/2':'Pistes 2/2';
    hintButton.disabled=r.hints===2;
    hint.textContent=item.hints.slice(0,r.hints).join('\n');hint.hidden=!r.hints;
   }
   const check=button('Comprova',()=>{
    editor.pause();
    const g=assess(item,r);persist();update();
    result.classList.toggle('nb-pass',g.points===3);
    result.replaceChildren(node('strong','',g.points===3?'✓ Pràctica resolta':g.points+' de 3 estrelles'),
     node('p','',g.issue||'✓ Muntatge correcte.'),
     node('p','',g.correct?'✓ Resposta correcta.':!g.valid?'Escriu un nombre sense unitats.':'Revisa el càlcul, el signe i les unitats.'));
    if(g.points===3){
     const n=next(book,item);
     result.append(button(n?'Següent →':'Resultats del quadern',()=>n?start(n):home(),'primary'));
    }
    result.scrollIntoView({block:'nearest'});
   },'primary');
   answer.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check.click();}};
   const tools=row(button('Pràctiques',()=>block(item.block)),button('Desa',save,'','Desa el quadern'));
   const pieces=node('select');pieces.id='nbPieces';pieces.setAttribute('aria-label','Selecciona una peça del muntatge');
   pieces.onchange=()=>{if(pieces.value)editor.select(pieces.value);pieces.value='';};
   const restart=button('Torna a començar',()=>editor.reset(structuredClone(item.starter),item.focus),'nb-back');
   restart.title='Restaura les peces inicials. Pots desfer el canvi.';
   const partsHelp=node('small','nb-muted','Pots triar aquí la segona peça d’una unió si queda tapada.');
   partsHelp.hidden=item.block!==9;
   body.append(tools,title,score,node('p','',item.task),
    row(button('Model',()=>detail(item)),hintButton),hint,pieces,partsHelp,
    node('p','',item.question),row(answer,node('span','',item.unit)),node('small','nb-muted','Arrodoneix a dos decimals si cal.'),
    check,result,restart,button('Mode lliure',leave,'nb-back'),warning());
   dock.replaceChildren(mini,body);update();pieceList();
  }
  function pieceList(){
   const list=$('nbPieces');if(!active||!list)return;
   list.replaceChildren(new Option('Selecciona una peça…',''));
   currentRecord().project.components.forEach((c,i)=>{
    const p=c.properties;
    list.add(new Option((i+1)+' · '+P.label(c)+(p.teeth?' Z'+p.teeth:p.diameter?' Ø'+p.diameter:''),c.id));
   });
  }
  function changed(project){
   if(!active)return;
   currentRecord().project=structuredClone(project);persist();pieceList();
   dock.querySelector('.nb-result')?.replaceChildren();
  }
  bookButton.onclick=home;
  return {changed,save,active:()=>!!active,open:()=>dialog.open};
 }
 T.notebook={init};
})(globalThis);
