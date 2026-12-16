// Compare individual example statements without treating that comparison as compilation.
const clean=s=>s.split('//')[0].trim();
const normalize=s=>clean(s).replace(/\s+/g,' ').replace(/\s*([(),;{}])\s*/g,'$1');
const words=['void','setup','loop','pinMode','digitalWrite','delay','tone','noTone','digitalRead','INPUT','INPUT_PULLUP','OUTPUT','HIGH','LOW'];

function hint(code) {
  const call=code.match(/\b(serial)\s*\.\s*(\w+)\s*\(/i);
  if(call){
    const method=['begin','print','println','available','read','readStringUntil','write'].find(name=>
      name.toLowerCase()===call[2].toLowerCase());
    if(method && (call[1]!=='Serial' || call[2]!==method))
      return 'Revisa les majúscules. Escriu Serial.'+method+'.';
    if(/^Serial\.(?:begin|print|println|write)\s*\(.*\)$/.test(code))
      return 'Afegeix un punt i coma després del parèntesi final.';
  }
  if(/^#\s*define\s+\w+\s+\d+\s*;$/.test(code))
    return 'Treu el punt i coma del final de #define.';
  const macro=code.match(/^#\s*define\s+(\w+)\s*=\s*(\d+);?$/);
  if(macro)return 'Escriu #define '+macro[1]+' '+macro[2]+' sense el signe igual ni el punt i coma.';
  if(/^const\s+int\s*=/.test(code))return 'Falta el nom de la constant entre int i el signe igual.';
  if(!/^(?:void\b|pinmode\b|digitalwrite\b|tone\b|notone\b|delay\b)/i.test(code))return '';
  for(const token of code.match(/[a-zA-Z_]\w*/g)??[]) {
    const correct=words.find(w=>w.toLowerCase()===token.toLowerCase());
    if(correct && correct!==token)return 'Revisa les majúscules. Escriu '+correct+' en lloc de '+token+'.';
  }
  if(/^(pinMode|digitalWrite|delay|tone|noTone)\s*\(.*\)$/.test(code))return 'Afegeix un punt i coma després del parèntesi final.';
  if(/^(pinMode|digitalWrite|delay|tone|noTone)\s*\([^()]*;$/.test(code))return 'Tanca el parèntesi abans del punt i coma.';
  if(/^(pinMode|digitalWrite|tone)\s*\(\w+\s+\w+\)\s*;$/.test(code))return 'Separa els dos arguments amb una coma.';
  return '';
}

export function feedback(editor,gutter,notice) {
  let timer;
  function show(row,message) {
    notice.hidden=false;
    notice.textContent='Línia '+row+' · '+message;
    notice.onclick=()=>{
      const lines=editor.value.split('\n');
      const start=lines.slice(0,row-1).reduce((sum,line)=>sum+line.length+1,0);
      editor.focus();
      editor.setSelectionRange(start,start+(lines[row-1]?.length||0));
      editor.scrollTop=Math.max(0,12+(row-1)*22-editor.clientHeight/2);
    };
  }
  function update(example) {
    clearTimeout(timer);
    notice.hidden=true;
    const expected=new Set(example.split('\n').map(normalize).filter(Boolean));
    const fragment=document.createDocumentFragment();
    let issue;
    editor.value.split('\n').forEach((raw,i)=>{
      const row=document.createElement('span');
      row.textContent=String(i+1);
      const code=clean(raw);
      if(code && expected.has(normalize(code)))row.className='matches';
      else if(code && !issue) {
        const message=hint(code);
        if(message)issue={row,i,message};
      }
      fragment.append(row);
    });
    gutter.replaceChildren(fragment);
    gutter.scrollTop=editor.scrollTop;
    if(issue)timer=setTimeout(()=>{
      issue.row.className='mistake';
      show(issue.i+1,issue.message);
    },600);
  }
  function diagnostic(log) {
    clearTimeout(timer);
    const match=log.match(/\.ino:(\d+):(?:\d+:)?\s*(?:fatal )?error:\s*([^\n]+)/);
    if(!match)return;
    const lines=editor.value.split('\n');
    let row=Number(match[1]);
    const problem=lines.map(line=>hint(clean(line))).findIndex(Boolean);
    if(problem>=0 && problem<row)row=problem+1;
    const text=match[2];
    let message=hint(clean(lines[row-1]||''));
    if(!message) {
      if(text.includes('was not declared'))message='Comprova el nom, les majúscules i si l’has definit abans de fer-lo servir.';
      else if(text.includes("expected ';'"))message='Comprova si falta un punt i coma a la instrucció anterior.';
      else if(text.includes("expected '}'"))message='Comprova si falta una clau de tancament }.';
      else if(text.includes("expected ')'"))message='Comprova els parèntesis de la instrucció.';
      else message='Revisa aquesta línia i l’anterior. Consulta el missatge del compilador.';
    }
    const node=gutter.children[row-1];
    if(node)node.className='mistake';
    show(row,message);
  }
  return {update,diagnostic};
}
