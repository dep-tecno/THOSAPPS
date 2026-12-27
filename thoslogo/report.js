// Desem els segments reals en coordenades LOGO i no una captura amb la guia.
const logoReport = (() => {
    const questions = [
        ['procedure','Procediment','Quins passos has seguit per construir la figura?'],
        ['math','Càlculs','Explica els girs, les distàncies o les coordenades que has calculat.'],
        ['answer','Resposta','Quin resultat has obtingut? Coincideix amb el model?'],
        ['reflection','Conclusions','Què has après? Què canviaries si ho tornessis a fer?']
    ];
    const round = x => Math.round(x*1000)/1000;
    const dateToday = () => {
        const d=new Date();
        return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    };
    function collect(entry,marks,state,count,result) {
        const scores = entry.scores ??= [];
        scores.push([entry.attempts,result.stars]);
        if (scores.length>10) scores.shift();
        const ink=[];
        let length=0;
        for (const mark of marks) {
            const {x1,y1,x2,y2,color,thickness,erasing} = mark;
            if (mark.type==='TEXT') {
                ink.push([mark.x,mark.y,mark.text,color,!!erasing]);
                continue;
            }
            const dx=x2-x1, dy=y2-y1;
            if (!erasing) length += Math.hypot(dx,dy);
            const prev=ink.at(-1);
            // Agrupa només fragments consecutius amb la mateixa direcció i estil.
            if (prev?.length===7 && prev[2]===x1 && prev[3]===y1 && prev[4]===color &&
                prev[5]===thickness && prev[6]===!!erasing &&
                Math.abs((x1-prev[0])*dy-(y1-prev[1])*dx)<1e-8 &&
                (x1-prev[0])*dx+(y1-prev[1])*dy>0) {
                prev[2]=x2; prev[3]=y2;
            } else ink.push([x1,y1,x2,y2,color,thickness,!!erasing]);
        }
        entry.evidence={day:dateToday(),x:round(state.x),y:round(state.y),
            angle:round((state.angle%360+360)%360)%360,length:round(length),count,
            message:result.message,ink:ink.map(row=>row.map(v=>typeof v==='number'?round(v):v))};
    }
    function read(source,entry) {
        const fail=()=>{throw Error('Informe de pràctica no vàlid.');};
        if (source.notes!==undefined) {
            if (!source.notes || typeof source.notes!=='object' || Array.isArray(source.notes)) fail();
            entry.notes={};
            for(const [key] of questions) {
                const text=source.notes[key] ?? '';
                if(typeof text!=='string') fail();
                entry.notes[key]=text;
            }
        }
        if (source.scores!==undefined) {
            const rows=source.scores;
            if(!Array.isArray(rows) || rows.length>10 ||
                !rows.every((r,i)=>Array.isArray(r)&&r.length===2&&Number.isSafeInteger(r[0])&&
                    r[0]>(i?rows[i-1][0]:0)&&r[0]<=entry.attempts&&Number.isInteger(r[1])&&r[1]>=0&&r[1]<=entry.stars)) fail();
            entry.scores=rows;
        }
        if(source.evidence===undefined) return;
        const e=source.evidence;
        if(!e || entry.scores?.at(-1)?.[0]!==entry.attempts || typeof e.day!=='string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(e.day) || ![e.x,e.y,e.angle,e.length].every(Number.isFinite) ||
            !Number.isSafeInteger(e.count)||e.count<1||typeof e.message!=='string'||!Array.isArray(e.ink)||
            !e.ink.every(r=>Array.isArray(r)&&r.slice(0,2).every(Number.isFinite)&&typeof r.at(-1)==='boolean'&&
                ((r.length===5&&typeof r[2]==='string'&&typeof r[3]==='string')||
                (r.length===7&&r.slice(2,4).every(Number.isFinite)&&typeof r[4]==='string'&&Number.isFinite(r[5]))))) fail();
        entry.evidence=e;
    }

    function draw(canvas,ink) {
        const ctx=canvas.getContext('2d');
        let left=-150,right=150,top=125,bottom=-125;
        function include(x,y) {
            left=Math.min(left,x); right=Math.max(right,x); top=Math.max(top,y); bottom=Math.min(bottom,y);
        }
        for(const row of ink) {
            include(row[0],row[1]);
            if(row.length===5) include(row[0]+row[2].length*11,row[1]+18);
            else include(row[2],row[3]);
        }
        const scale=Math.min(canvas.width/(right-left+55),canvas.height/(top-bottom+55));
        const X=x=>canvas.width/2+(x-(left+right)/2)*scale;
        const Y=y=>canvas.height/2-(y-(bottom+top)/2)*scale;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.lineCap='round';
        for(const [a,b,c,d,e,w,erase] of ink) {
            if (typeof c==='string') {
                ctx.globalCompositeOperation=e?'destination-out':'source-over';
                ctx.fillStyle=d; ctx.font=18*scale+'px monospace'; ctx.fillText(c,X(a),Y(b));
            } else {
                ctx.globalCompositeOperation=erase?'destination-out':'source-over';
                ctx.beginPath(); ctx.strokeStyle=e; ctx.lineWidth=w*scale;
                ctx.moveTo(X(a),Y(b)); ctx.lineTo(X(c),Y(d)); ctx.stroke();
            }
        }
        ctx.globalCompositeOperation='destination-over';
        const stride=50*Math.max(1,Math.ceil(25/(50*scale)));
        ctx.lineWidth=1.5;
        for(let i=-30;i<=30;i++) {
            ctx.beginPath(); ctx.strokeStyle=i?'#233951':'#47607e';
            ctx.moveTo(X(i*stride),0); ctx.lineTo(X(i*stride),canvas.height);
            ctx.moveTo(0,Y(i*stride)); ctx.lineTo(canvas.width,Y(i*stride)); ctx.stroke();
        }
        ctx.fillStyle='#0c192e'; ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.globalCompositeOperation='source-over';
    }

    function show(book,item,entry,save) {
        const $=id=>document.getElementById(id);
        const dialog=$('reportDialog'), sheet=$('reportSheet'), e=entry.evidence;
        function el(parent,tag,cls,text='') {
            const child=document.createElement(tag);
            child.className=cls; child.textContent=text; parent.append(child); return child;
        }
        const num=n=>n.toLocaleString('ca-ES',{maximumFractionDigits:2});
        sheet.replaceChildren();
        const head=el(sheet,'div','rp-top');
        el(head,'b','','THOSLOGO');
        el(head,'span','','INFORME DE PRÀCTICA   /   '+String(item.number).padStart(3,'0'));
        el(sheet,'h2','',item.title).id='reportTitle';
        el(sheet,'p','rp-family',logoPractice.chapters[item.block-1].title);
        const who=el(sheet,'div','rp-who');
        const pair=(parent,key,val)=>{
            const cell=el(parent,'div','');
            el(cell,'small','',key); el(cell,'strong','',val);
        };
        pair(who,'Alumne/a',book.name); pair(who,'Grup',book.group||'Sense grup');
        pair(who,e?'Data de l’execució':'Data',(e?.day||dateToday()).split('-').reverse().join('/'));
        el(sheet,'h3','','Enunciat');
        el(sheet,'p','',item.goal);
        const summary=el(sheet,'section','rp-data');
        if (e) {
            const [number,stars]=entry.scores.at(-1);
            const graph=el(summary,'div','rp-graph');
            el(graph,'h3','','Dibuix obtingut');
            const canvas=el(graph,'canvas','');
            canvas.width=1080; canvas.height=660;
            draw(canvas,e.ink);
            const data=el(summary,'div','');
            el(data,'h3','','Lectures de la tortuga');
            const table=el(data,'div','rp-readings');
            pair(table,'X final',num(e.x)); pair(table,'Y final',num(e.y)); pair(table,'Angle',num(e.angle)+'°');
            pair(table,'Traç en passos',num(e.length)); pair(table,'Ordres',String(e.count)); pair(table,'Intent',String(number));
            el(data,'p','rp-caption','Estrelles per intent completat');
            const chart=el(data,'div','rp-chart');
            for(const [attempt,score] of entry.scores) {
                const bar=el(chart,'div','rp-bar');
                el(bar,'b','',String(score));
                el(bar,'i','').style.height=(score*9+2)+'px';
                el(bar,'small','','#'+attempt);
            }
            const grade=el(sheet,'section','rp-grade');
            el(grade,'strong','','Intent '+number+' · '+stars+'/3 estrelles');
            el(grade,'span','','Millor puntuació · '+entry.stars+'/3');
            el(grade,'p','',e.message);
            const support=logoBook.levels.filter(l=>entry.aids.includes(l.id)).map(l=>l.name.toLowerCase());
            el(grade,'p','rp-caption','Ajudes consultades al quadern · '+(support.join(', ')||'Cap registrada'));
        } else {
            el(sheet,'p','rp-missing','Pots preparar les respostes. Per incloure el dibuix i imprimir, torna a l’editor i executa el codi fins al final.');
        }
        el(sheet,'h3','','Codi de l’alumne');
        el(sheet,'pre','rp-code',entry.code || 'Encara no hi ha codi.');
        for(const [key,title,prompt] of questions) {
            const section=el(sheet,'section','rp-answer');
            const label=el(section,'label','',title);
            const field=el(section,'textarea','');
            field.id='rp-'+key; label.htmlFor=field.id;
            field.placeholder=prompt; field.rows=3;
            field.value=entry.notes?.[key]||'';
            const paper=el(section,'p','rp-paper',field.value||'Sense resposta');
            field.oninput=()=>{
                entry.notes ??= {};
                entry.notes[key]=field.value;
                paper.textContent=field.value||'Sense resposta';
                save();
            };
        }
        $('printReport').disabled=!e;
        $('printReport').onclick=()=>{
            if(!e) return;
            const title=document.title;
            document.title='THOSLOGO - '+item.number+' - '+item.title+' - '+book.name;
            document.body.classList.add('printing-report');
            // Fora del diàleg, la impressió pot continuar en diverses pàgines.
            const parent=sheet.parentElement;
            dialog.close();
            document.body.append(sheet);
            function restore() {
                window.removeEventListener('afterprint',restore);
                document.title=title;
                document.body.classList.remove('printing-report');
                parent.append(sheet);
                dialog.showModal();
            }
            window.addEventListener('afterprint',restore);
            try { window.print(); }
            catch (err) { restore(); throw err; }
        };
        $('closeReport').onclick=()=>dialog.close();
        dialog.showModal();
        dialog.scrollTop=0;
    }
    return {read,collect,show};
})();
