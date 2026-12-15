const $=id=>document.getElementById(id);
const sessionKey='THOSDRUINO-QUADERN';
const empty=()=>({boards:[],components:[],texts:[],wires:[]});
function validate(book) {
  const check=ok=>{if(!ok) throw Error('Format de quadern no vàlid.')};
  const index=i=>Number.isInteger(i)&&i>=0&&i<4;
  check(book?.format===sessionKey && book.version===1 && typeof book.owner==='string' &&
    typeof book.group==='string' && Array.isArray(book.parts) && book.parts.length===4 &&
    index(book.current) && Array.isArray(book.passed) && book.passed.every(index) &&
    new Set(book.passed).size===book.passed.length);
  for(const entry of book.parts) {
    if(entry===null) continue;
    check(typeof entry.code==='string');
    const d=entry.circuit;
    for(const key of Object.keys(empty())) {
      check(Array.isArray(d[key]) && d[key].length<=5000);
      for(const item of d[key]) {
        check(Number.isSafeInteger(item.id)&&item.id>=0 && item.id<1e8);
        if(key!=='wires') check(Number.isFinite(item.x)&&Number.isFinite(item.y));
        if(item.label!=null) check(typeof item.label==='string');
        if(key==='texts') check(typeof item.text==='string');
        if(key==='components') check(Object.hasOwn(COMPS,item.type) &&
          (!item.mount || (Array.isArray(item.mount.holes)&&item.mount.holes.every(id=>typeof id==='string'))));
        if(key==='boards') check(Object.hasOwn(BOARDS,item.type));
        if(key==='wires') {
          for(const pin of [item.from,item.to]) check(['board','comp'].includes(pin.kind) &&
            Number.isInteger(pin.id) && typeof pin.pin==='string' && !/[<>]/.test(pin.pin));
          check(!item.points || Array.isArray(item.points)&&item.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
        }
      }
    }
  }
  return book;
}
function restore(circuit) {
  cancelWire();
  select(null);
  const d=structuredClone(circuit);
  for(const [key,counter] of Object.entries({boards:'boardId',components:'compId',wires:'wireId',texts:'textId'})) {
    state[key]=d[key];
    state[counter]=Math.max(0,...d[key].map(item=>item.id+1));
  }
  if(d.view && [d.view.x,d.view.y,d.view.s].every(Number.isFinite) && d.view.s>0) state.view=d.view;
  hist.length=0;
  histIdx=-1;
  updateView();
  renderAll();
  snapshot();
}
export function notebook({loadPart,open,stop}) {
  const modal=$('book'), stage=$('stage');
  let book=null, free, switching=false;
  const capture=()=>({...JSON.parse(stateSnap()),view:{...state.view}});
  function save() {
    if(!book || switching) return;
    book.parts[book.current]={code:$('sketch').value,circuit:capture()};
    try {sessionStorage.setItem(sessionKey,JSON.stringify(book))}
    catch {$('storage').textContent='No s’ha pogut desar la sessió. Descarrega el quadern.'}
  }
  function display() {
    $('create').hidden=!!book;
    for(const id of ['active','exit-book','save-book']) $(id).hidden=!book;
    $('catalog').replaceChildren();
    $('notebook').textContent=book?'Quadern � '+book.passed.length+'/4':'Quadern';
    $('from-code').textContent=$('notebook').textContent;
    if(book) {
      $('identity').textContent=[book.owner,book.group].filter(Boolean).join(' · ');
      $('total').textContent=book.passed.length+' de 4 parts superades';
      $('meter').value=book.passed.length;
      $('resume').disabled=!book.passed.length;
    }
    Array.from(stage.options).forEach((option,i)=>{
      const button=document.createElement('button');
      const passed=book?.passed.includes(i);
      button.textContent=(passed?'✓ ':'')+option.textContent;
      button.classList.toggle('passed',!!passed);
      button.disabled=!book;
      button.onclick=()=>{change(i);modal.close();if(!$('lab').open)open()};
      $('catalog').append(button);
    });
  }
  function change(i,initial=false) {
    if(!book) return false;
    if(!initial) save();
    switching=true;
    book.current=i;
    stage.selectedIndex=i;
    const entry=book.parts[i];
    loadPart(entry?.code ?? null);
    if(entry || initial) restore(entry?.circuit??empty());
    switching=false;
    save();
    display();
    return true;
  }
  function activate(next) {
    if(!book) free={circuit:capture(),stage:stage.selectedIndex,code:$('sketch').value};
    book=next;
    document.body.dataset.notebook='active';
    change(book.current,true);
  }
  $('create').onsubmit=e=>{
    e.preventDefault();
    const owner=$('owner').value.trim();
    if(!owner) return;
    activate({format:sessionKey,version:1,owner,group:$('group').value.trim(),current:0,parts:Array(4).fill(null),passed:[]});
    $('create').reset();
  };
  $('notebook').onclick=$('from-code').onclick=()=>{
    stop();
    display();
    $('book-error').textContent='';
    modal.showModal();
  };
  $('book-back').onclick=()=>modal.close();
  $('resume').onclick=()=>$('catalog').children[book.passed.at(-1)].click();
  $('exit-book').onclick=()=>{
    if(!confirm('Has desat el quadern? Es tancarà la còpia temporal.'))return;
    book=null;
    try {sessionStorage.removeItem(sessionKey)} catch {}
    delete document.body.dataset.notebook;
    stage.selectedIndex=free.stage;
    loadPart(free.code);
    restore(free.circuit);
    display();
  };
  $('save-book').onclick=()=>{
    save();
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:'application/json'}));
    a.download='Quadern-'+book.owner+'.thosdruino';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  $('load-book').onclick=()=>$('book-file').click();
  $('book-file').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file)return;
    try {
      if(file.size>16*1024*1024)throw Error('Fitxer massa gran.');
      const next=validate(JSON.parse(await file.text()));
      if(book&&!confirm('Vols substituir el quadern actiu? Desa primer els canvis.'))return;
      activate(next);
      $('book-error').textContent='';
    } catch {$('book-error').textContent='No s’ha pogut obrir el quadern. Tria un fitxer .thosdruino vàlid.'}
  };
  try {
    const saved=sessionStorage.getItem(sessionKey);
    if(saved) activate(validate(JSON.parse(saved)));
  } catch {$('storage').textContent='No s’ha pogut recuperar la sessió. Obre el fitxer del quadern.'}
  window.addEventListener('pagehide',save);
  return {change,save,active:()=>!!book,pass(){
    if(!book || book.passed.includes(book.current))return;
    book.passed.push(book.current);
    save();
    display();
  }};
}
