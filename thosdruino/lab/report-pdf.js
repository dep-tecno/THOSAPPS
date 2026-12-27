import {PDFDocument,StandardFonts,rgb,PDFName} from './pdf-lib.esm.min.js';
import {picture} from './report-circuit.js';
import {labs,fields} from './report.js';

const navy='102D43',mint='8CF1D4',white='FFFFFF',muted='486476',teal='006F68';
const colors=[teal,'145795','964810','603D91','9E3656','1A5883','276341'];
const W=595.28,H=841.89;
const color=hex=>rgb(...hex.match(/../g).map(part=>parseInt(part,16)/255));
const clean=t=>String(t??'').normalize().replace(/\t/g,'    ').replace(/[^\x20-\x7e\xa0-\xff€’‘“”–—…•]/gu,
  ch=>({'→':'->','←':'<-','↔':'<->','Ω':'ohm','−':'-','★':'','≥':'>=','≤':'<=','\u202f':' '}[ch]??'?'));
function wrap(value,font,size,width,verbatim=false){
  const lines=[];
  for(let rest of String(value).split(/\r\n?|\n/).map(clean)){
    // Limit the measured prefix even for long unbroken lines in imported sketches.
    while(rest.length>400||font.widthOfTextAtSize(rest,size)>width){
      let lo=1,hi=Math.min(400,rest.length);
      while(lo<hi){
        const mid=Math.ceil((lo+hi)/2);
        if(font.widthOfTextAtSize(rest.slice(0,mid),size)>width)hi=mid-1;else lo=mid;
      }
      const split=verbatim?lo:(rest.lastIndexOf(' ',lo-1)+1||lo);
      lines.push(rest.slice(0,split));rest=rest.slice(split);
    }
    lines.push(rest);
  }
  return lines;
}
export async function buildReport(book,rows,progress=()=>{}){
  const pdf=await PDFDocument.create();
  pdf.setTitle('THOSDRUINO · Informe de pràctiques');pdf.setAuthor(book.owner);
  const regular=await pdf.embedFont(StandardFonts.Helvetica);
  const bold=await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono=await pdf.embedFont(StandardFonts.Courier);
  let page=pdf.addPage([W,H]);
  const cover=page;
  const box=(x,y,w,h,hex)=>page.drawRectangle({x,y:H-y-h,width:w,height:h,color:color(hex)});
  const line=(x,y,u,v,hex,thickness=1)=>page.drawLine({start:{x,y:H-y},end:{x:u,y:H-v},color:color(hex),thickness});
  const dot=(x,y,r,hex)=>page.drawCircle({x,y:H-y,size:r,color:color(hex)});
  function label(x,y,value,size=11,font=regular,hex=navy,width=530,right=false){
    const text=clean(value);
    if(!text)return;
    const units=font.widthOfTextAtSize(text,1);
    size=Math.min(size,width/units);
    page.drawText(text,{x:right?x-size*units:x,y:H-y,font,size,color:color(hex)});
  }
  function link(x,y,w,h,target){
    const ref=pdf.context.register(pdf.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,H-y-h,x+w,H-y],
      Border:[0,0,0],Dest:[target.ref,PDFName.of('Fit')]}));
    page.node.addAnnot(ref);
  }
  const date=new Date().toLocaleDateString('ca-ES');
  const indices=Array.from({length:Math.ceil(rows.length/24)},()=>pdf.addPage([W,H]));
  const challenges=rows.filter(r=>r.challenge).length;
  box(0,0,W,H,navy);box(0,0,W,7,mint);
  label(42,65,'THOSDRUINO',19,bold,white);
  label(553,63,'QUADERN DE PRÀCTIQUES',10,bold,mint,200,true);
  line(42,87,553,87,'34566A');
  label(40,170,'Informe',52,bold,white);
  label(40,229,'de pràctiques',52,bold,mint);
  label(43,280,book.owner,21,bold,white,505);
  label(43,306,[book.group,date].filter(Boolean).join('     /     '),14,regular,mint,505);
  const families=[...new Set(rows.map(r=>r.lab))];
  for(let i=0;i<14;i++){
    const y=388+i*15;
    line(53,y,108,y,'387185',2);dot(53,y,3,mint);
    for(const x of [89,243])box(x,y-4,22,8,'B1D0DB');
  }
  box(106,371,141,230,'081D30');box(113,378,127,216,'193F54');
  dot(176,375,12,navy);dot(128,396,4,mint);
  label(135,480,'LABS',28,bold,white);
  label(135,505,'THOSDRUINO',13,mono,mint);
  families.forEach((lab,i)=>{
    const y=485+(i-(families.length-1)/2)*44;
    const pin=388+15*Math.round((i+1)*13/(families.length+1));
    line(265,pin,301,pin,mint,2);line(301,pin,355,y,mint,2);line(355,y,411,y,mint,2);
    dot(411,y,4,mint);label(428,y+5,'LABS '+labs[lab],14,bold,white);
  });
  label(43,657,'Parts guiades   '+(rows.length-challenges)+'      /      Reptes   '+challenges,14,regular,white);
  box(42,693,178,42,mint);label(59,720,'Obre l’índex     >',15,bold);
  link(42,693,178,42,indices[0]);
  line(42,766,553,766,'34566A');
  label(42,797,'INSTITUT THOS I CODINA',10,bold,white);
  label(553,797,'Departament de Tecnologia',10,regular,mint,200,true);
  const images=new Map(),starts=[],back=new Map();
  for(const [index,row] of rows.entries()){
    progress(index+1);
    if(index%5===0)await new Promise(resolve=>setTimeout(resolve,0));
    const {entry,lab}=row,col=colors[lab];
    const validated=typeof entry?.result?.code==='string';
    const result=validated?entry.result:entry;
    const name=clean(row.name).trim();
    let y,part=0;
    function next(){
      page=pdf.addPage([W,H]);
      if(!part)starts.push(page);
      back.set(page,indices[Math.floor(index/24)]);
      box(0,0,W,5,col);label(32,35,'THOSDRUINO',14,bold);
      label(562,34,book.owner,10,bold,teal,350,true);
      label(32,60,'LABS '+labs[lab]+'   /   '+row.title.toUpperCase(),10,bold,col,435);
      label(562,60,row.challenge?'REPTE':'PART GUIADA',9,bold,col,90,true);
      label(32,89,name,19,bold,navy,520);y=112;
      if(part++){label(562,108,'Continuació '+part,8,bold,muted,100,true);y+=16}
    }
    function ensure(h){if(y+h>785)next()}
    function paragraph(value,font=regular,hex=navy){
      for(const text of wrap(value,font,11,525)){ensure(15);label(33,y,text,11,font,hex);y+=15}
      y+=4;
    }
    function section(title){
      ensure(50);box(32,y-9,3,13,col);label(42,y+1,title,10,bold,col);y+=20;
    }
    function listing(title,source){
      const lines=wrap(source,mono,9.5,488,true);
      for(let pos=0;pos<lines.length;){
        ensure(25+Math.min(4,lines.length-pos)*13);
        box(32,y-9,531,22,navy);label(41,y+6,title+(pos?'   /   continuació':''),10,bold,white);
        y+=23;
        while(pos<lines.length&&y<782){
          const t=lines[pos++];
          box(32,y-10,531,13,pos%2?'EEF4F7':'F8FAFC');
          label(58,y,pos,8,mono,muted,23,true);
          label(67,y,t,9.5,mono,t.trim().startsWith('//')?teal:navy);
          y+=13;
        }
        y+=14;
      }
    }
    next();
    paragraph(row.goal,bold);
    for(const req of row.requirements??[])paragraph('• '+req);
    if(entry?.circuit?.boards?.length){
      const key=JSON.stringify(entry.circuit, (k,v)=>k==='view'?undefined:v);
      if(!images.has(key)){
        const url=await picture(entry.circuit);
        images.set(key,url?await pdf.embedJpg(url):null);
      }
      const image=images.get(key);
      if(image){
        const {width,height}=image.scaleToFit(514,198);
        ensure(height+12);
        page.drawImage(image,{x:(W-width)/2,y:H-y-height,width,height});
        y+=height+15;
      }
    }
    ensure(45);
    box(32,y-10,531,26,'E8F6F2');
    label(42,y+7,'SUPERADA'+(validated&&result.date?'   /   '+result.date:''),10,bold,teal,226);
    label(553,y+7,validated?'Codi de l’execució superada':'Versió desada al quadern',10,regular,teal,265,true);
    y+=35;
    for(const [i,key] of ['code','codeB','codeC'].entries()){
      if(typeof result?.[key]==='string'&&result[key].trim())
        listing((lab>=5?'ESP32':'UNO R3')+'    /    '+(result.codeB?'Placa '+'ABC'[i]:'Programa'),result[key]);
    }
    if(!result?.code)paragraph('No hi ha codi desat per a aquesta activitat.',regular,muted);
    if(result?.prediction) {section('Predicció');paragraph(result.prediction)}
    const ms=result?.clockExperiment?.readings;
    if(Array.isArray(ms)&&ms.some(Number.isFinite)){
      section('Períodes mesurats');
      paragraph(ms.map((v,i)=>(i+1)+'. '+(Number.isFinite(v)?v+' ms':'—')).join('     '));
    }
    if(typeof result?.serial==='string'&&result.serial){
      listing('Monitor sèrie   /   Últimes lectures',result.serial);
      const data=result.serial.trim().split(/\r?\n/).map(t=>t.trim());
      if(data.length>=3&&data.every(t=>/^-?\d+(\.\d+)?$/.test(t)&&Math.abs(Number(t))<1e12)){
        const values=data.map(Number),hi=Math.max(...values),lo=Math.min(...values);
        ensure(128);section('Monitor sèrie   /   Valors per ordre de lectura');
        const point=i=>[100+440*i/(values.length-1),y+68-(hi===lo?34:68*(values[i]-lo)/(hi-lo))];
        for(const v of new Set([hi,lo])){
          const h=point(values.indexOf(v))[1];
          line(98,h,545,h,'CEDCE2');label(91,h+3,v,9,mono,muted,57,true);
        }
        values.forEach((v,i)=>{
          if(i)line(...point(i-1),...point(i),col,1.5);
          dot(...point(i),2.6,col);
        });
        label(99,y+84,'1',9,mono,muted);label(537,y+84,values.length,9,mono,muted);
        y+=106;
      }
    }
    fields.forEach((field,j)=>{
      const value=entry?.notes?.[j];
      if(typeof value==='string'&&value.trim()){section(field);paragraph(value);y+=8}
    });
  }
  indices.forEach((p,k)=>{
    page=p;box(0,0,W,6,teal);
    label(33,46,'THOSDRUINO     /     ACTIVITATS SUPERADES',10,bold,teal);
    label(32,96,'Índex de pràctiques',30,bold);
    label(562,94,(k+1)+' / '+indices.length,11,bold,muted,70,true);
    rows.slice(24*k,24*k+24).forEach((row,j)=>{
      const i=k*24+j,y=122+j*26,col=colors[row.lab];
      box(32,y,531,25,j%2?'F8FAFC':'EDF4F7');
      label(39,y+16,'LABS '+labs[row.lab],9,bold,col);
      label(100,y+16,row.title,10,bold,navy,173);
      label(285,y+16,clean(row.name).trim(),10,regular,navy,237);
      label(552,y+16,pdf.getPages().indexOf(starts[i])+1,10,bold,col,26,true);
      link(32,y,531,25,starts[i]);
    });
    if(k+1<indices.length){
      label(558,773,'Índex següent   >',10,bold,teal,110,true);
      link(440,755,123,24,indices[k+1]);
    }
  });
  const pages=pdf.getPages();
  pages.slice(1).forEach((p,i)=>{
    page=p;line(32,799,563,799,'CEDCE2');
    label(32,818,'INSTITUT THOS I CODINA    /    TECNOLOGIA',8,bold,muted);
    const target=back.get(p)??cover;
    label(357,818,target===cover?'Portada':'Torna a l’índex',9,bold,teal);
    link(350,801,115,23,target);
    label(562,818,(i+2)+'   /   '+pages.length,9,bold,muted,86,true);
  });
  return pdf.save();
}
