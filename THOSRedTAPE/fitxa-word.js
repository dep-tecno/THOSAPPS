'use strict';
// Textos exclusius de la Fitxa de l'alumnat. La clau és la selecció de sabers,
// independent de l'ordre de les unitats, el títol i la versió del projecte.
const fitxaTEI={
  '0,1,2,3,4,5,6,7,8':'Organigrames, planificació amb Gantt, PERT i CPM, logística i control de qualitat.',
  '21,25,36,38':'Càlcul del treball, la potència, el consum i el rendiment de les màquines.',
  '0,1,36,37,38':'Fonts d’energia, producció elèctrica, mercat energètic i lectura de factures.',
  '5,38,39,40,41':'Electricitat, aigua, climatització, domòtica i estalvi energètic a casa.',
  '2,3,11,12':'Propietats dels materials i com triar-los segons l’ús i el cicle de vida del producte.',
  '4,13,14,17,18':'Processos de fabricació, ús segur de la maquinària i control de les mides de les peces.',
  '5,6,9,10,13,15,16,18':'Disseny amb CAD, modelatge 3D, fabricació i millora de prototips.',
  '5,19,20,21':'Engranatges, politges, relacions de transmissió i càlcul de velocitats.',
  '8,19,20,21':'Com les lleves, les excèntriques i el sistema biela-manovella transformen el moviment.',
  '17,18,22,23,24':'Llei d’Ohm, circuits en sèrie i en paral·lel, potència i mesures elèctriques.',
  '4,22,23,24,25':'Motors de corrent continu, components electrònics i circuits analògics.',
  '9,10,26,27,28,29':'Algorismes, programació de sensors i actuadors i control de processos.',
  '7,8,30,31,32,33,34,35':'Programació de robots, comunicacions, seguiment de dades i aplicacions de la IA.'
};
const fitxaConceptesTEI=[
  'gestió de projectes','recerca i generació d’idees','cicle de vida del producte','logística i distribució',
  'mesura i control de qualitat','croquis i esquemes','disseny amb CAD','creativitat','resolució de problemes',
  'iniciativa personal','aprenentatge a partir dels errors','materials tècnics','selecció de materials',
  'fabricació digital','processos industrials','prototipatge ràpid','producció personalitzada','seguretat laboral',
  'treball segur al taller','transmissió i transformació del moviment','geometria dels mecanismes',
  'càlcul i muntatge de mecanismes','circuits de corrent continu','esquemes elèctrics','muntatge i mesures',
  'motors elèctrics','programació textual','automatització','sistemes de control','modelització de sistemes',
  'IA aplicada al control','anàlisi de programes d’IA','telemetria','internet de les coses','moviments de robots',
  'programació de trajectòries','mercat energètic','fonts d’energia','estalvi energètic','subministraments domèstics',
  'instal·lacions de l’habitatge','energies renovables a casa'
];
function fitxaConcepte(text){
  const first=text.replace(/^[-• ]+/,'').split(/[.;:]\s|, (?:a partir|mitjançant|amb |per |en )/)[0]
    .replace(/\s+(?:a partir de|mitjançant|per tal de|amb la finalitat de|en el context de|en situacions de)\s.+$/i,'')
    .replace(/[.,;: ]+$/,'');
  if(first.length<=105)return first;
  const short=first.split(/, |\s(?:per |amb |en |que |com a )/)[0];
  if(short.length>=15&&short.length<=100)return short;
  return first.slice(0,100).replace(/\s+\S*$/,'').replace(/\s+(de|dels?|i|a|la|les|els|en|amb|per)$/i,'')+'…';
}
function fitxaResum(a,catalog,subject){
  const texts=[...new Set(a.sab.map(i=>catalog.sab[i]).filter(Boolean))];
  if(!texts.length)return 'Sabers pendents de concretar.';
  if(s.stage==='ESO'){
    const summary=FitxaSabersESO.summarize(a,catalog,texts);
    if(summary)return summary;
  }
  // El resum viatja al JSON amb la proposta. Si canvien els sabers,
  // el text es torna a obtenir a partir de la selecció real.
  const profile=profiles[a.topic];
  if(profile?.[9]?.summary&&profile[2].length===a.sab.length&&profile[2].every(i=>a.sab.includes(i)))return profile[9].summary;
  const tei=subject==='TECNOLOGIA I ENGINYERIA I'&&typeof catalegBATX!=='undefined'
    &&catalegBATX.find(x=>x.names.includes(subject));
  const ids=tei?texts.map(t=>tei.sab.indexOf(t)):[];
  const summary=tei&&fitxaTEI[[...ids].sort((a,b)=>a-b).join(',')];
  if(summary)return summary;
  // En una fusió, dona prioritat a un concepte de cada unitat d'origen.
  const groups=(a.sourceTopics||[]).map(id=>profiles[id]?.[2]||[]);
  const priority=groups.map(group=>group.find(i=>a.sab.includes(i)&&!groups.some(other=>other!==group&&other.includes(i))))
    .filter(i=>i!==undefined).map(i=>catalog.sab[i]);
  const concepts=[...new Set([...priority,...texts])].map(t=>fitxaConceptesTEI[ids[texts.indexOf(t)]]||fitxaConcepte(t));
  const picked=[];
  for(const term of concepts){
    if(!term||picked.some(p=>p.toLowerCase()===term.toLowerCase()))continue;
    if([...picked,term].join(' · ').length<=122)picked.push(term);
    if(picked.length===4)break;
  }
  const line=picked.join(' · ')||fitxaConcepte(texts[0]);
  return line.charAt(0).toUpperCase()+line.slice(1)+(/[.!?…]$/.test(line)?'':'.');
}
function fitxaDocumentXml(state, data) {
  const xml = v => String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const para = value => String(value).split('\n').map(line=>'<w:p><w:r><w:t xml:space="preserve">'+xml(line)+'</w:t></w:r></w:p>').join('');
  function saberLines(rows){
    return rows.map(([title,summary,hours])=>
      '<w:p><w:pPr><w:keepLines/><w:spacing w:after="80"/></w:pPr>'+
      '<w:r><w:rPr><w:b/></w:rPr><w:t>'+xml(title)+' ('+xml(hours)+')</w:t></w:r>'+
      '<w:r><w:t xml:space="preserve"> — '+xml(summary)+'</w:t></w:r></w:p>').join('');
  }
  function table(headers, rows, widthOverride) {
    const widths=widthOverride||{2:[3100,5800],3:[1250,5700,1950],4:[850,850,5200,2000]}[headers.length];
    const row=(cells,heading)=>'<w:tr><w:trPr><w:cantSplit/>'+(heading?'<w:tblHeader/>':'')+'</w:trPr>'+cells.map((c,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[i]+'" w:type="dxa"/>'+(heading?'<w:shd w:fill="E4E8E7"/>':'')+'</w:tcPr>'+para(c)+'</w:tc>').join('')+'</w:tr>';
    return '<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="0" w:type="auto"/></w:tblPr><w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>'+row(headers,true)+rows.map(c=>row(c,false)).join('')+'</w:tbl>';
  }
  const optative=state.tipusMateria==='optativa-centre';
  const blocks={CE:table(['Competència','Què aprendré a fer?','Criteris'],data.CE),SA:saberLines(data.SA),SEQ:table([optative?'Unitat':'Trim','Núm',state.units?'Títol de la UD':'Títol de la SA',optative?'Data Inici (aproximada)':'Data Inici'],data.SEQ,optative?[1500,700,4800,2000]:undefined),EVAL:para(state.assessment)+table(['Instrument','Ponderació'],data.EVAL)+para(state.recovery),BIB:para(state.bib)};
  const fields={...state,level:state.year+' '+state.stage+' · '+state.academic+(optative?' · Proposta de quatre mesos · Matèria mare: '+state.materiaMare:'') ,date:new Date().toLocaleDateString('ca'),duration:state.hours+' h setmanals · '+state.hours*state.weeks+(optative?' h estimades en quatre mesos · '+state.weeks+' setmanes lectives':' h anuals estimades')+' · '+state.margin+' h de marge'};
  let doc=new TextDecoder().decode(Uint8Array.from(atob(plantilla['word/document.xml']),c=>c.charCodeAt(0)));
  // El marcador {{SA}} identifica la taula també quan es treballa per UD.
  if(state.units)doc=doc
    .replaceAll('Seqüenciació de les SA','Seqüenciació de les UD');
  doc=doc.replace(/<w:p(?=[\s>])[^>]*>(?:(?!<w:p[\s>])[\s\S])*?<\/w:p>/g,p=>{
    const marker=p.match(/\{\{(\w+)\}\}/);if(!marker)return p;
    return blocks[marker[1]]??p.replace(marker[0],()=>xml(fields[marker[1]]));
  });
  return doc;
}

// Projecció de només lectura del mateix XML que s'inclou al DOCX.
// No inserim mai l'XML del document com a HTML.
function fitxaPreview(state,data){
  const doc=new DOMParser().parseFromString(fitxaDocumentXml(state,data),'application/xml');
  const body=doc.getElementsByTagName('w:body')[0];
  if(!body)return '<p>No s’ha pogut preparar la vista prèvia.</p>';
  const all=(node,tag)=>Array.from(node.getElementsByTagName('w:'+tag));
  function content(node){
    return all(node,'r').map(run=>{
      const text=all(run,'t').map(t=>esc(t.textContent)).join('');
      return all(run,'b').length?'<strong>'+text+'</strong>':text;
    }).join('');
  }
  let cover=true,html='<div class="paper-cover">';
  for(const node of body.children){
    if(node.localName==='p'){
      const value=content(node);
      if(!value.trim())continue;
      if(cover&&value.trim()==='Índex'){cover=false;html+='</div>';continue;}
      const heading=all(node,'pStyle')[0]?.getAttribute('w:val')?.startsWith('Heading');
      html+=heading?'<h3>'+value+'</h3>':'<p>'+value+'</p>';
    }
    if(node.localName==='tbl'){
      html+='<div class="paper-scroll" tabindex="0"><table>'+all(node,'tr').map(row=>{
        const tag=all(row,'tblHeader').length?'th':'td';
        return '<tr>'+all(row,'tc').map(cell=>'<'+tag+'>'+all(cell,'p').map(content).join('<br>')+'</'+tag+'>').join('')+'</tr>';
      }).join('')+'</table></div>';
    }
  }
  return html+(cover?'</div>':'');
}
function buildWord(state, data) {
  const enc = new TextEncoder();
  const entries=Object.entries(plantilla).map(([name,base64])=>{
    const bytes=name==='word/document.xml'?enc.encode(fitxaDocumentXml(state,data)):Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    return [enc.encode(name),bytes];
  });
  const chunks=[], central=[];let offset=0;
  function record(length, fields){const a=new Uint8Array(length),v=new DataView(a.buffer);for(const [pos,size,num] of fields)v[size===2?'setUint16':'setUint32'](pos,num,true);return a;}
  for(const [name,bytes] of entries){
    let crc=-1;for(const byte of bytes){crc^=byte;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}crc=(~crc)>>>0;
    const n=bytes.length;
    chunks.push(record(30,[[0,4,0x04034b50],[4,2,20],[14,4,crc],[18,4,n],[22,4,n],[26,2,name.length]]),name,bytes);
    central.push(record(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[16,4,crc],[20,4,n],[24,4,n],[28,2,name.length],[42,4,offset]]),name);
    offset+=30+name.length+n;
  }
  return new Blob([...chunks,...central,record(22,[[0,4,0x06054b50],[8,2,entries.length],[10,2,entries.length],[12,4,central.reduce((a,b)=>a+b.length,0)],[16,4,offset]])],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
function exportWord(state,data){
  const url=URL.createObjectURL(buildWord(state,data)),a=document.createElement('a');
  a.href=url;a.download=('Fitxa inici - '+state.subject+' - '+state.year+' '+state.stage).replace(/[<>:"/\\|?*\x00-\x1f]/g,'-')+'.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
