'use strict';
// Format compartit i portable. Sense xarxa ni dependències.
const FitxaProjecte = (() => {
  const FORMAT = 'thosredtape-project';
  const clone = value => JSON.parse(JSON.stringify(value));
  const uuid = () => crypto.randomUUID();
  async function hash(value) {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b=>b.toString(16).padStart(2,'0')).join('');
  }
  const number = value => value === '' || value == null ? null : Number(value);
  const code = (text, ce, index) => text.match(/^\s*(\d+(?:\.\d+)+)/)?.[1] || ce+'.criteri-'+(index+1);
  function assert(ok, message) { if (!ok) throw new Error(message); }
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const string = value => typeof value === 'string' && value.length <= 200000;
  const validDate = value => typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
  function fourMonthEnd(start){if(!validDate(start))return '';const [year,month,day]=start.split('-').map(Number),targetMonth=month-1+4,targetYear=year+Math.floor(targetMonth/12),monthIndex=targetMonth%12,lastDay=new Date(Date.UTC(targetYear,monthIndex+1,0)).getUTCDate(),end=new Date(Date.UTC(targetYear,monthIndex,Math.min(day,lastDay)));end.setUTCDate(end.getUTCDate()-1);return end.toISOString().slice(0,10);}
  const numeric = (v, max=100000) => v === null || (typeof v === 'number' && Number.isFinite(v) && v>=0 && v<=max);
  const index = (n, length) => Number.isInteger(n) && n>=0 && n<length;
  const unique = values => new Set(values).size === values.length;
  function safeTree(value, depth=0) {
    assert(depth<35, 'El JSON té una estructura massa profunda.');
    if (object(value) || Array.isArray(value)) for (const key of Object.keys(value)) {
      assert(!['__proto__','constructor','prototype'].includes(key), 'El JSON conté camps no admesos.');
      safeTree(value[key],depth+1);
    }
  }
  // La versió del contingut és independent de l'esquema JSON v1.
  const catalogVersion=digest=>'cv1-'+digest.slice(0,12);
  function catalogNotice(project){
    return project.curriculum.catalogVersion
      ? 'Versió del catàleg '+project.curriculum.catalogVersion+'.'
      : 'Projecte anterior al versionament del catàleg. Es conserven els textos del JSON.';
  }
  function curricularIssue(units,competencies,label){
    const criteria=new Map(competencies.map(c=>[c.id,c.criteris]));
    if(!units.length)return 'Falta la planificació del pas 4 de la Fitxa.';
    for(const [i,unit] of units.entries()){
      const where=label+' '+(i+1)+' · '+unit.titol;
      if(!unit.saberIds.length)return where+' — Selecciona almenys un saber al pas 4 de la Fitxa.';
      const ids=unit.competenciaIds.filter(id=>criteria.has(id));
      if(!ids.length)return where+' — Selecciona almenys una competència al pas 4 de la Fitxa.';
      if(unit.contingutsSenseCorrespondencia?.length&&!unit.correspondenciaComprovada)
        return where+' — Revisa els continguts pendents al pas 4 de la Fitxa.';
      const missing=ids.find(id=>!criteria.get(id)?.length);
      if(missing)return where+' — Selecciona un criteri de '+missing+' al pas 3 de la Fitxa.';
      if(unit.saberIds.length===1&&ids.length===1&&criteria.get(ids[0]).length===1)
        return where+' — Per generar dos objectius, marca un altre criteri de '+ids[0]+' al pas 3 o amplia els sabers o les competències al pas 4.';
    }
    return '';
  }
  function planIssue(project){
    const p=project.planificacio;
    return curricularIssue(p.situacions,project.curriculum.competencies,p.organitzacio==='UD'?'UD':'SA');
  }
  // El camp compartit és la font del Word. Les targetes només aporten
  // els límits entre reptes si reprodueixen exactament el text exportat.
  function integratedChallenges(project,unit){
    const text=unit.repteIntegrat?.trim();
    if(!text)return [];
    const cards=project.fitxa.state.sa.find(a=>a.id===unit.id)?.proposals;
    if(Array.isArray(cards)){
      const selected=cards.filter(p=>p?.selected===true&&typeof p.text==='string')
        .map(p=>p.text.trim()).filter(Boolean);
      if(selected.join('\n')===text)return selected;
    }
    return [text];
  }
  // Camps opcionals del JSON v1 que comparteixen els dos tràmits derivats.
  function validatePlanFields(project){
    const plan=project.planificacio;
    if(plan.organitzacio!=null&&!['SA','UD'].includes(plan.organitzacio))throw Error('Organització de la planificació desconeguda.');
    for(const entry of plan.situacions){
      if(entry.contingutsOrigen!=null&&(!Array.isArray(entry.contingutsOrigen)||entry.contingutsOrigen.some(t=>typeof t!=='string')))
        throw Error('Continguts d’origen incorrectes a «'+entry.titol+'».');
      if(entry.repteIntegrat!=null&&typeof entry.repteIntegrat!=='string')
        throw Error('Repte integrat incorrecte a «'+entry.titol+'».');
    }
  }
  async function create(editor, previous=null) {
    const e = clone(editor), s=e.state, cat=e.catalog;
    const centerOptative=s.subject==='__optativa_centre__';
    if(centerOptative){e.state.group='';e.state.quatrimestre=null;}
    const saberIds = await Promise.all(cat.sab.map(async text=>'saber-'+await hash(text)));
    // Repeticions literals del catàleg comparteixen identificador, independent de la posició.
    const catalogHash=await hash(cat);
    const base=previous || {};
    const oldCE=new Map((base.curriculum?.competencies||[]).map(x=>[x.id,x]));
    const oldSaber=new Map((base.curriculum?.sabers||[]).map(x=>[x.id,x]));
    const oldSA=new Map((base.planificacio?.situacions||[]).map(a=>[a.id,a]));
    const selectedCE=cat.ces.filter((c,i)=>s.ce[i]).map(c=>c.id);
    const situations=s.sa.map(a=>({
      ...oldSA.get(a.id), id:a.id, titol:a.title, repteIntegrat:(a.proposals?a.proposals.filter(p=>p.selected&&p.text.trim()).map(p=>p.text.trim()).join('\n'):a.challenge)||undefined,
      origen:a.esoOrigin||(a.orientationGroup?'proposta-orientacions':a.sourceTopics?.length?'fusionada':a.topic===undefined||e.customTopics.some(([id])=>id===a.topic)?'contingut-propi':'proposta-catalog'),
      contingutOrigen:a.sourceTitle || e.profiles[a.topic]?.[0] || a.title,
      contingutsOrigen:a.contentTexts?.length?[...a.contentTexts]:[a.sourceTitle || e.profiles[a.topic]?.[0] || a.title],
      contingutsSenseCorrespondencia:[...(a.unmatchedTexts||[])],correspondenciaComprovada:!!a.unmatchedResolved,
      horesPrevistes:number(a.hours), trimestre:centerOptative?null:Number(a.trim), quatrimestre:null, dataInici:a.date,
      saberIds:[...new Set(a.sab.map(i=>saberIds[i]))],
      competenciaIds:(a.competenciaIds||[]).filter(id=>selectedCE.includes(id)),
      dataFixada:!!a.fixedDate, trimestreFixat:!!a.fixedTerm
    }));
    const used=new Set(situations.flatMap(a=>a.saberIds));
    const competencies=cat.ces.flatMap((c,i)=>s.ce[i]?[{
      ...oldCE.get(c.id),id:c.id, enunciat:c.text, fraseAlumnat:c.textAlumnat,
      criteris:c.criteria.flatMap((text,j)=>s.criteria[i][j]?[{id:code(text,c.id,j),enunciat:s.criterionTexts[i][j]}]:[])
    }]:[]);
    const seen=new Set();
    const sabers=cat.sab.flatMap((text,i)=>{
      if(!used.has(saberIds[i])||seen.has(saberIds[i]))return [];
      seen.add(saberIds[i]);return [{...oldSaber.get(saberIds[i]),id:saberIds[i],enunciat:text}];
    });
    e.saberIds=saberIds;
    return {
      ...base, format:FORMAT, schemaVersion:1, projectId:base.projectId||uuid(),savedAt:new Date().toISOString(),
      identificacio:{...base.identificacio,centre:s.centre,codiCentre:s.centreCode||'',municipi:s.town,professor:s.teacher,
        departament:s.department||'',cursAcademic:s.academic,etapa:s.stage,nivell:s.year,materia:centerOptative?s.optativeName.trim():s.subject,codiDocumental:s.code,
        tipusMateria:centerOptative?'optativa-centre':'curricular',materiaMare:centerOptative?s.motherSubject:'',materiaMareFitxa:centerOptative?s.motherSheet:'',
        grup:undefined,quatrimestre:null,quatrimestreInici:centerOptative?s.quatrimestreStart:'',quatrimestreFi:centerOptative?s.quatrimestreEnd:''},
      curriculum:{...base.curriculum,catalogId:[s.stage,s.year,centerOptative?s.motherSheet+':'+s.motherSubject:s.subject,e.sheet?.normativa||''].join(':'),
        materiaMare:centerOptative?s.motherSubject:'',materiaMareFitxa:centerOptative?s.motherSheet:'',normativa:e.sheet?.normativa|| (s.stage==='ESO'?'Decret 175/2022':''),font:e.font,catalogHash,catalogVersion:catalogVersion(catalogHash),competencies,sabers},
      planificacio:{...base.planificacio,organitzacio:e.profiles[0]?.[9]?.challenge?'UD':undefined,unitatTemporal:centerOptative?'quatrimestre':'anual',horesSetmanals:number(s.hours),setmanesEstimades:number(s.weeks),horesMarge:number(s.margin),
        periode:centerOptative?{tipus:'quatrimestre',numero:null,duradaLectivaMesos:4,inici:s.quatrimestreStart,fi:s.quatrimestreEnd,grup:undefined}:null,
        situacions:situations,avaluacio:{...base.planificacio?.avaluacio,instruments:e.instruments.map((nom,i)=>({nom,pes:number(s.weights[i])})),
          text:s.assessment,recuperacio:s.recovery},bibliografia:s.bib.split('\n').map(titol=>({titol})),bibliografiaText:s.bib},
      programacio:base.programacio??null,seguiments:base.seguiments||[],fitxa:e,
      orientacions:e.orientationSource??base.orientacions??null
    };
  }
  async function validate(project) {
    safeTree(project);
    assert(object(project)&&project.format===FORMAT,'Aquest fitxer no és un projecte THOSRedTAPE.');
    assert(project.schemaVersion===1,'Versió de projecte no compatible amb aquesta Fitxa.');
    assert(string(project.projectId)&&project.projectId.length>0,'Falta l’identificador del projecte.');
    const e=project.fitxa, id=project.identificacio, p=project.planificacio, c=project.curriculum;
    assert(object(e)&&object(e.state)&&object(e.catalog)&&object(id)&&object(p)&&object(c),'El projecte està incomplet: falten dades de la Fitxa.');
    assert(['','ESO','BATX'].includes(id.etapa)&&['','1r','2n','3r','4t'].includes(id.nivell)&&!(id.etapa==='BATX'&&['3r','4t'].includes(id.nivell)), 'Etapa o nivell no vàlid.');
    for(const key of ['centre','codiCentre','municipi','professor','cursAcademic','materia','codiDocumental'])assert(string(id[key]),'Identificació incompleta: '+key+'.');
    const centerOptative=id.tipusMateria==='optativa-centre';
    assert([undefined,'curricular','optativa-centre'].includes(id.tipusMateria),'Tipus de matèria no vàlid.');
    if(centerOptative){
      assert(id.etapa==='ESO','Les optatives pròpies del centre planificades en quatre mesos només estan disponibles per a ESO.');
      for(const key of ['materiaMare','materiaMareFitxa','quatrimestreInici','quatrimestreFi'])assert(string(id[key]),'Dades de l’optativa incompletes: '+key+'.');
      assert(id.quatrimestre===null||[1,2].includes(id.quatrimestre),'Unitat temporal de l’optativa no vàlida.');
      assert(!id.quatrimestreInici&&!id.quatrimestreFi||validDate(id.quatrimestreInici)&&validDate(id.quatrimestreFi)&&fourMonthEnd(id.quatrimestreInici)===id.quatrimestreFi,'La planificació de l’optativa ha de tenir una durada de quatre mesos.');
      if(id.quatrimestreInici&&id.quatrimestreFi)assert(/^\d{4}[–-]\d{4}$/.test(id.cursAcademic)&&id.quatrimestreInici>=id.cursAcademic.slice(0,4)+'-09-01'&&id.quatrimestreFi<=id.cursAcademic.slice(-4)+'-08-31','La planificació de quatre mesos queda fora del curs acadèmic.');
      if(id.materiaMare)assert(e.sheet?.sheet===id.materiaMareFitxa&&e.sheet.names.includes(id.materiaMare),'La matèria mare no coincideix amb el registre curricular carregat.');
      assert(p.unitatTemporal==='quatrimestre'&&object(p.periode)&&p.periode.tipus==='quatrimestre'&&p.periode.numero===id.quatrimestre&&(p.periode.duradaLectivaMesos===4||id.quatrimestre!==null)&&p.periode.inici===id.quatrimestreInici&&p.periode.fi===id.quatrimestreFi,'Durada de l’optativa no vàlida.');
    }
    const cat=e.catalog;
    assert(Array.isArray(cat.ces)&&cat.ces.length>0&&cat.ces.length<100&&Array.isArray(cat.sab)&&cat.sab.length<5000,'Catàleg no vàlid.');
    assert(cat.sab.every(string)&&cat.ces.every(x=>object(x)&&string(x.id)&&string(x.text)&&string(x.textAlumnat)&&Array.isArray(x.criteria)&&x.criteria.every(string)), 'Textos del catàleg incomplets.');
    assert(unique(cat.ces.map(x=>x.id)), 'Codis de competència duplicats.');
    assert(c.catalogHash===await hash(cat), 'La còpia curricular del fitxer està alterada o incompleta.');
    assert(c.catalogVersion===undefined||c.catalogVersion===catalogVersion(c.catalogHash),'La versió no correspon al catàleg del projecte.');
    assert(Array.isArray(e.saberIds)&&e.saberIds.length===cat.sab.length,'Falten els identificadors dels sabers.');
    const expected=await Promise.all(cat.sab.map(async text=>'saber-'+await hash(text)));
    assert(expected.every((v,i)=>v===e.saberIds[i]),'Identificadors de sabers incoherents.');
    assert(string(e.font)&&/^https?:\/\//.test(e.font),'La referència curricular no és vàlida.');
    if(e.sheet!==null)assert(object(e.sheet)&&Array.isArray(e.sheet.years)&&e.sheet.years.every(v=>['1','2','3','4'].includes(v)),'Metadades de curs no vàlides.');
    const s=e.state;
    if(centerOptative)assert(s.subject==='__optativa_centre__'&&s.optativeName.trim()===id.materia&&s.motherSubject===id.materiaMare&&s.motherSheet===id.materiaMareFitxa&&(!id.grup||s.group.trim()===id.grup)&&(!id.quatrimestre||Number(s.quatrimestre)===id.quatrimestre)&&s.quatrimestreStart===id.quatrimestreInici&&s.quatrimestreEnd===id.quatrimestreFi,'La identificació de l’optativa no coincideix amb l’estat desat de la Fitxa.');
    assert(Array.isArray(s.ce)&&s.ce.length===cat.ces.length&&s.ce.every(v=>typeof v==='boolean'),'Selecció de competències no vàlida.');
    for(const name of ['criteria','criterionTexts']) assert(Array.isArray(s[name])&&s[name].length===cat.ces.length&&s[name].every((row,i)=>Array.isArray(row)&&row.length===cat.ces[i].criteria.length&&row.every(name==='criteria'?v=>typeof v==='boolean':string)), 'Selecció de criteris no vàlida.');
    assert(Array.isArray(e.profiles)&&e.profiles.every(row=>Array.isArray(row)&&string(row[0])&&string(row[1])&&Array.isArray(row[2])&&row[2].every(n=>index(n,cat.sab.length))), 'Continguts del catàleg no vàlids.');
    assert(Array.isArray(e.aliases)&&e.aliases.every(row=>Array.isArray(row)&&index(row[0],cat.sab.length)&&string(row[1])), 'Correspondències de contingut no vàlides.');
    assert(Array.isArray(e.customTopics)&&e.customTopics.every(row=>Array.isArray(row)&&Number.isInteger(row[0])&&row[0]>=e.profiles.length&&string(row[1]))&&unique(e.customTopics.map(row=>row[0])), 'Continguts propis no vàlids.');
    const topics=new Set([...e.profiles.map((_,i)=>i),...e.customTopics.map(([i])=>i)]);
    assert(Array.isArray(e.selectedTopics)&&e.selectedTopics.every(i=>topics.has(i)), 'Selecció de continguts no vàlida.');
    assert(Array.isArray(e.topicSabers)&&e.topicSabers.every(row=>Array.isArray(row)&&topics.has(row[0])&&Array.isArray(row[1])&&row[1].every(i=>index(i,cat.sab.length))), 'Sabers dels continguts no vàlids.');
    assert(Number.isInteger(e.nextTopicId)&&e.nextTopicId>=e.profiles.length&&e.customTopics.every(([i])=>i<e.nextTopicId),'Numeració de continguts no vàlida.');
    assert(index(e.step,7)&&typeof e.identification==='boolean'&&typeof e.choosingTopics==='boolean','Pas de l’assistent no vàlid.');
    assert(Array.isArray(c.competencies)&&unique(c.competencies.map(x=>x.id))&&Array.isArray(c.sabers)&&unique(c.sabers.map(x=>x.id)), 'Selecció curricular duplicada o incompleta.');
    for(const ce of c.competencies){
      const source=cat.ces.find(x=>x.id===ce.id);
      assert(source&&ce.enunciat===source.text&&ce.fraseAlumnat===source.textAlumnat&&Array.isArray(ce.criteris),'Competència desconeguda o incoherent.');
      const codes=source.criteria.map((t,i)=>code(t,source.id,i));
      assert(unique(ce.criteris.map(x=>x.id))&&ce.criteris.every(x=>codes.includes(x.id)&&string(x.enunciat)),'Criteri curricular desconegut.');
    }
    assert(c.sabers.every(x=>e.saberIds.includes(x.id)&&cat.sab[e.saberIds.indexOf(x.id)]===x.enunciat),'Saber curricular desconegut.');
    assert([p.horesSetmanals,p.setmanesEstimades,p.horesMarge].every(v=>numeric(v)), 'Hores o setmanes no vàlides.');
    if(e.step===4)assert(p.horesSetmanals>0&&/^\d{4}[–-]\d{4}$/.test(id.cursAcademic)&&Number(id.cursAcademic.slice(0,4))>=1900&&Number(id.cursAcademic.slice(0,4))<=2200,'La seqüenciació necessita un curs acadèmic i hores vàlids.');
    assert(Array.isArray(p.situacions)&&p.situacions.length<1000&&unique(p.situacions.map(a=>a.id)), 'Situacions duplicades o no vàlides.');
    const ceIds=new Set(c.competencies.map(x=>x.id)), sabIds=new Set(c.sabers.map(x=>x.id));
    for(const a of p.situacions){
      assert(string(a.id)&&a.id.length>0&&string(a.titol)&&string(a.contingutOrigen)&&numeric(a.horesPrevistes)&&(centerOptative?a.trimestre===null&&([null,1,2].includes(a.quatrimestre)):([1,2,3].includes(a.trimestre)))&&string(a.dataInici),'Dades de SA no vàlides.');
      assert(a.dataInici===''||validDate(a.dataInici),'Data de SA no vàlida.');
      if(centerOptative&&id.quatrimestreInici&&id.quatrimestreFi&&a.dataInici)assert(a.dataInici>=id.quatrimestreInici&&a.dataInici<=id.quatrimestreFi&&(!id.quatrimestre||a.quatrimestre===id.quatrimestre),'Data de SA fora de la planificació automàtica de quatre mesos.');
      assert(Array.isArray(a.saberIds)&&unique(a.saberIds)&&a.saberIds.every(x=>sabIds.has(x))&&Array.isArray(a.competenciaIds)&&unique(a.competenciaIds)&&a.competenciaIds.every(x=>ceIds.has(x)),'Una SA apunta a sabers o competències inexistents.');
    }
    assert(Array.isArray(s.sa)&&s.sa.length===p.situacions.length&&s.sa.every(a=>object(a)&&p.situacions.some(x=>x.id===a.id)&&(a.topic===undefined||topics.has(a.topic))), 'Estat de les SA incomplet.');
    assert(object(p.avaluacio)&&Array.isArray(p.avaluacio.instruments)&&p.avaluacio.instruments.length===5&&p.avaluacio.instruments.every(x=>string(x.nom)&&numeric(x.pes,100))&&string(p.avaluacio.text)&&string(p.avaluacio.recuperacio),'Avaluació no vàlida.');
    assert(Array.isArray(p.bibliografia)&&p.bibliografia.every(x=>object(x)&&string(x.titol))&&string(p.bibliografiaText),'Bibliografia no vàlida.');
    assert(Array.isArray(project.seguiments)&&(project.programacio===null||object(project.programacio)),'Dades dels altres tràmits no vàlides.');
    if(project.orientacions!=null)assert(object(project.orientacions)&&string(project.orientacions.file)
      &&/^[0-9a-f]{64}$/.test(project.orientacions.sha256)&&Number.isInteger(project.orientacions.version),
      'Referència de les orientacions no vàlida.');
    return project;
  }
  function restore(project) {
    const e=clone(project.fitxa),p=project.planificacio,id=project.identificacio,c=project.curriculum, s=e.state;
    const centerOptative=id.tipusMateria==='optativa-centre';
    Object.assign(s,{stage:id.etapa,year:id.nivell,subject:centerOptative?'__optativa_centre__':id.materia,optativeName:centerOptative?id.materia:'',motherSubject:centerOptative?id.materiaMare||'':'',motherSheet:centerOptative?id.materiaMareFitxa||'':'',group:centerOptative?id.grup||'':'',quatrimestre:centerOptative?String(id.quatrimestre||1):'1',quatrimestreStart:centerOptative?id.quatrimestreInici||'':'',quatrimestreEnd:centerOptative?id.quatrimestreFi||'':'',teacher:id.professor,centre:id.centre,centreCode:id.codiCentre,department:id.departament||'',town:id.municipi,academic:id.cursAcademic,code:id.codiDocumental,
      hours:p.horesSetmanals??'',weeks:p.setmanesEstimades??'',margin:p.horesMarge??'',assessment:p.avaluacio.text,recovery:p.avaluacio.recuperacio,bib:p.bibliografiaText,weights:p.avaluacio.instruments.map(x=>x.pes??'')});
    s.ce=e.catalog.ces.map(ce=>c.competencies.some(x=>x.id===ce.id));
    // Conservar també les seleccions dels criteris d'una CE desmarcada.
    e.catalog.ces.forEach((ce,i)=>{
      const selected=c.competencies.find(x=>x.id===ce.id);if(!selected)return;
      s.criteria[i]=ce.criteria.map((t,j)=>selected.criteris.some(x=>x.id===code(t,ce.id,j)));
      selected.criteris.forEach(cr=>{const j=ce.criteria.findIndex((t,k)=>code(t,ce.id,k)===cr.id);s.criterionTexts[i][j]=cr.enunciat;});
    });
    s.sa=p.situacions.map(a=>({...s.sa.find(x=>x.id===a.id),id:a.id,title:a.titol,challenge:a.repteIntegrat,hours:a.horesPrevistes??'',trim:a.trimestre??null,quatrimestre:a.quatrimestre??(centerOptative?Number(id.quatrimestre):null),date:a.dataInici,
      sab:a.saberIds.map(x=>e.saberIds.indexOf(x)),competenciaIds:[...a.competenciaIds],
      contentTexts:a.contingutsOrigen?.length?[...a.contingutsOrigen]:[a.contingutOrigen],
      unmatchedTexts:[...(a.contingutsSenseCorrespondencia||[])],unmatchedResolved:!!a.correspondenciaComprovada,
      fixedDate:!!a.dataFixada,fixedTerm:!!a.trimestreFixat}));
    e.instruments=p.avaluacio.instruments.map(x=>x.nom);
    return e;
  }
  function zip(files) {
    const chunks=[],central=[];let offset=0;
    const record=(size,fields)=>{const bytes=new Uint8Array(size),v=new DataView(bytes.buffer);for(const [p,n,x] of fields)v[n===2?'setUint16':'setUint32'](p,x,true);return bytes;};
    for(const [file,bytes] of files){
      const name=new TextEncoder().encode(file);let crc=-1;
      for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}crc=(~crc)>>>0;
      chunks.push(record(30,[[0,4,0x04034b50],[4,2,20],[6,2,2048],[14,4,crc],[18,4,bytes.length],[22,4,bytes.length],[26,2,name.length]]),name,bytes);
      central.push(record(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,2048],[16,4,crc],[20,4,bytes.length],[24,4,bytes.length],[28,2,name.length],[42,4,offset]]),name);
      offset+=30+name.length+bytes.length;
    }
    return new Blob([...chunks,...central,record(22,[[0,4,0x06054b50],[8,2,files.length],[10,2,files.length],[12,4,central.reduce((sum,b)=>sum+b.length,0)],[16,4,offset]])],{type:'application/zip'});
  }
  return {create,validate,restore,hash,uuid,zip,catalogVersion,catalogNotice,curricularIssue,planIssue,integratedChallenges,validatePlanFields};
})();
if(typeof module!=='undefined')module.exports=FitxaProjecte;
