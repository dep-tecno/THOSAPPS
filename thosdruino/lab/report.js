const $=id=>document.getElementById('report-'+id);
export const labs=['I','II','III','IV','V','VI','VII'];
export const fields=['Procediment','Càlculs','Resposta','Conclusions'];
export function showReport(book,rows,persist){
  const dialog=$('dialog'),family=$('family'),list=$('list'),status=$('status');
  $('owner').textContent=[book.owner,book.group,new Date().toLocaleDateString('ca-ES')].filter(Boolean).join('   ·   ');
  family.replaceChildren(new Option('Tots els LABS',''));
  for(const n of new Set(rows.map(r=>r.lab)))family.add(new Option('LABS '+labs[n],String(n)));
  const selected=new Set(rows);
  const visible=()=>rows.filter(r=>!family.value||r.lab===Number(family.value));
  function count(){
    status.textContent=selected.size+' de '+rows.length+' activitats';
    $('preview').disabled=$('download').disabled=!selected.size;
  }
  function display(){
    list.replaceChildren();
    for(const row of visible()){
      const item=document.createElement('article'),check=document.createElement('input');
      const detail=document.createElement('details'),summary=document.createElement('summary');
      check.type='checkbox';check.checked=selected.has(row);
      check.onchange=()=>{check.checked?selected.add(row):selected.delete(row);count()};
      summary.textContent='LABS '+labs[row.lab]+'  /  '+row.title+'  /  '+row.name;
      check.setAttribute('aria-label',summary.textContent);
      detail.append(summary);
      detail.ontoggle=()=>{
        if(!detail.open||detail.children.length>1)return;
        const goal=document.createElement('p');
        goal.textContent=row.goal;detail.append(goal);
        if(!row.entry)return;
        fields.forEach((field,j)=>{
          const label=document.createElement('label'),area=document.createElement('textarea');
          label.textContent=field;
          area.rows=2;area.maxLength=1600;
          area.value=typeof row.entry.notes?.[j]==='string'?row.entry.notes[j]:'';
          area.oninput=()=>{
            if(!Array.isArray(row.entry.notes))row.entry.notes=[];
            row.entry.notes[j]=area.value;
          };
          area.onchange=persist;
          label.append(area);detail.append(label);
        });
      };
      item.append(check,detail);list.append(item);
    }
    count();
  }
  family.onchange=()=>{selected.clear();visible().forEach(r=>selected.add(r));display()};
  $('all').onclick=()=>{visible().forEach(r=>selected.add(r));display()};
  $('none').onclick=()=>{selected.clear();display()};
  $('close').onclick=()=>dialog.close();
  dialog.onclose=()=>{persist();list.replaceChildren()};
  async function generate(preview){
    const target=preview?window.open('about:blank','_blank'):null;
    if(preview&&!target){status.textContent='Permet les finestres emergents o descarrega el PDF.';return}
    if(target){target.opener=null;target.document.body.textContent='Preparant l’informe…'}
    const picked=rows.filter(r=>selected.has(r));
    list.inert=true;
    const controls=dialog.querySelectorAll('button,select');
    controls.forEach(b=>b.disabled=true);
    dialog.oncancel=e=>e.preventDefault();
    try {
      persist();
      status.textContent='Preparant el PDF…';
      const {buildReport}=await import('./report-pdf.js');
      const data=await buildReport(book,picked,n=>status.textContent='Preparant '+n+' de '+picked.length+'…');
      const url=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));
      if(target)target.location.replace(url);
      else {
        const a=document.createElement('a');
        a.href=url;
        a.download='THOSDRUINO-'+book.owner.replace(/[^\p{L}\p{N} _-]/gu,'_')+'.pdf';
        a.click();
      }
      setTimeout(()=>URL.revokeObjectURL(url),120000);
      count();
    }catch(error){
      target?.close();console.error(error);status.textContent='No s’ha pogut generar el PDF. Torna-ho a provar.';
    }finally{
      controls.forEach(b=>b.disabled=false);list.inert=false;dialog.oncancel=null;
    }
  }
  $('preview').onclick=()=>generate(true);
  $('download').onclick=()=>generate(false);
  display();dialog.showModal();
}
