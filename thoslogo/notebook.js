const logoBook = (() => {
    const {items} = logoPractice;
    const format = 'THOSLOGO-QUADERN';
    const levels = [
        {id:'hint', name:'Pista', threshold:0},
        {id:'scaffold', name:'Ajuda', threshold:2},
        {id:'solution', name:'Solució', threshold:4}
    ];
    function create(name, group) {
        if (typeof name !== 'string' || !name.trim() || name.length > 50 ||
            typeof group !== 'string' || group.length > 30) throw Error('Revisa el nom i el grup.');
        return {format, version: 1, name: name.trim(), group: group.trim(), last: items[0].id,
            lastWin: null, pages: Object.create(null)};
    }
    function page(book, id) {
        return book.pages[id] ??= {code:'', stars:0, attempts:0, failures:0, aids:[], firstWin:null};
    }
    function consult(entry, id) {
        const level = levels.find(l=>l.id === id);
        if (!level || entry.failures < level.threshold || entry.aids.includes(id)) return false;
        entry.aids.push(id);
        return true;
    }
    function record(book, id, stars) {
        const entry = page(book,id);
        if (!stars) {
            entry.failures++;
            return levels.find(l=>l.threshold === entry.failures);
        }
        if (!entry.stars) entry.firstWin = entry.aids.length ? 'supported' : 'independent';
        entry.stars = Math.max(entry.stars,stars);
        book.lastWin = id;
    }
    function read(raw) {
        const data = JSON.parse(raw);
        if (data?.format !== format || data.version !== 1 || !data.pages ||
            typeof data.pages !== 'object' || Array.isArray(data.pages)) throw Error('Format de quadern desconegut.');
        const book = create(data.name, data.group);
        for (const [id,p] of Object.entries(data.pages)) {
            if (!items.some(item=>item.id === id) || typeof p?.code !== 'string' ||
                !Number.isSafeInteger(p.attempts) || p.attempts < 0 ||
                !Number.isInteger(p.stars) || p.stars < 0 || p.stars > 3 || (p.stars && !p.attempts))
                throw Error('Hi ha una pràctica amb dades incorrectes.');
            // Older files counted stopped runs too, so attempts cannot stand in for failures.
            const {failures=0, aids=[], firstWin=null} = p;
            if (!Number.isSafeInteger(failures) || failures < 0 || failures > p.attempts - (p.stars ? 1 : 0) ||
                !Array.isArray(aids) || aids.length > levels.length || new Set(aids).size !== aids.length ||
                !aids.every(a=>levels.some(l=>l.id===a && failures>=l.threshold)) ||
                ![null,'independent','supported'].includes(firstWin) || (firstWin && !p.stars) ||
                (firstWin === 'supported' && !aids.length)) throw Error('Les dades de les ajudes no són vàlides.');
            book.pages[id] = {code:p.code, stars:p.stars, attempts:p.attempts, failures, aids, firstWin};
            logoReport.read(p,book.pages[id]);
        }
        if (typeof data.last !== 'string' || !book.pages[data.last] ||
            (data.lastWin !== null && (typeof data.lastWin !== 'string' || !book.pages[data.lastWin]?.stars)))
            throw Error('No es pot recuperar la darrera pràctica.');
        book.last = data.last;
        book.lastWin = data.lastWin;
        return book;
    }
    function totals(book, list = items) {
        const stars = list.map(item => book.pages[item.id]?.stars || 0);
        return {done:stars.filter(Boolean).length, stars:stars.reduce((a,b)=>a+b,0)};
    }
    function next(book) {
        const {order} = logoPractice;
        const index = order.findIndex(item => item.id === book.last);
        const block = order[index].block;
        const pending = order.slice(index+1).concat(order.slice(0,index)).filter(item => !book.pages[item.id]?.stars);
        return pending.find(item => item.block === block) || pending[0];
    }
    const commands = list => list.reduce((sum,c) => sum + 1 + (c.body ? commands(c.body) : 0), 0);
    function attempt(list) {
        const used = new Set();
        const letters = {DRETA:'E', ESQUERRA:'O', AMUNT:'N', AVALL:'S'};
        function track(action,stack,state) {
            if (action.type === 'CLEAR') used.clear();
            if (action.type === 'PEN') used.add(action.down ? 'down' : 'up');
            if (action.type === 'TURN' && action.deg > 0) used.add('turn');
            if (action.type === 'TEXT') {
                for (const {condition} of stack) {
                    if (condition && (action.text === letters[condition] || (condition === 'AVALL' && action.text === 'Fred')))
                        used.add(condition);
                }
            }
            if (!state.penDown || state.erasing) return;
            if (!(action.type === 'MOVE' && action.dist || action.type === 'GOTO' && (action.x !== state.x || action.y !== state.y))) return;
            if (action.type === 'GOTO') used.add('xy');
            if (action.dist < 0) used.add('back');
            const depth = stack.filter(f => f.repeat).length;
            if (depth) used.add('loop');
            if (depth >= 2) used.add('nested');
        }
        return {count:commands(list), track, used};
    }

    // Project the ink fragments onto each model segment. Their union must cover
    // the whole segment, independently of direction, order or animation speed.
    function checkDrawing(item, marks) {
        const tolerance = 0.6;
        const segments = [], labels = [];
        for (const path of item.paths) {
            if (path.text) { labels.push(path); continue; }
            path.points.slice(1).forEach(([x2,y2],i) => {
                const [x,y] = path.points[i], len = Math.hypot(x2-x,y2-y);
                segments.push({x,y,dx:(x2-x)/len,dy:(y2-y)/len,len,path,intervals:[]});
            });
        }
        for (const m of marks) {
            if (m.erasing) return 'Per comparar els traços, refés el dibuix sense GOMA.';
            if (m.type === 'TEXT') {
                const i = labels.findIndex(p => p.text === m.text && Math.hypot(p.x-m.x,p.y-m.y) <= tolerance);
                if (i < 0) return 'Revisa el text, les majúscules i el punt on escrius.';
                labels.splice(i,1);
                continue;
            }
            if (Math.hypot(m.x2-m.x1,m.y2-m.y1) < 1e-8) continue;
            let found = false;
            for (const s of segments) {
                const ax=m.x1-s.x, ay=m.y1-s.y, bx=m.x2-s.x, by=m.y2-s.y;
                if (Math.abs(ax*s.dy-ay*s.dx)>tolerance || Math.abs(bx*s.dy-by*s.dx)>tolerance) continue;
                const a=ax*s.dx+ay*s.dy, b=bx*s.dx+by*s.dy;
                const from=Math.min(a,b), to=Math.max(a,b);
                if (from < -tolerance || to > s.len+tolerance) continue;
                if (s.path.color && s.path.color !== m.color.toLowerCase()) continue;
                if (s.path.width && s.path.width !== m.thickness) continue;
                s.intervals.push([from,to]);
                found = true;
            }
            if (!found) return 'Revisa el traç prop de (' + Math.round(m.x1) + ', ' + Math.round(m.y1) + '). ' +
                (item.paths.some(p => p.color) ? 'Comprova també el color i el gruix.' : 'Comprova les mides i els girs.');
        }
        for (const s of segments) {
            let end = 0;
            for (const [a,b] of s.intervals.sort((a,b)=>a[0]-b[0])) {
                if (a > end + tolerance) break;
                end = Math.max(end,b);
            }
            if (end < s.len - tolerance)
                return 'Falta un tram a partir de (' + Math.round(s.x+end*s.dx) + ', ' + Math.round(s.y+end*s.dy) + ').';
        }
        if (labels.length) return 'Falta escriure «' + labels[0].text + '».';
    }
    function grade(item, run, marks, state) {
        const error = checkDrawing(item,marks);
        if (error) return {stars:0, message:error};
        const used = run.used;
        if (used.has('up') && used.has('down')) used.add('pen');
        if (Math.abs(state.angle % 360) > 1e-6) used.delete('back');
        const need = {back:'Retrocedeix amb RE i acaba mirant amunt.', turn:'Gira amb GD.', xy:'Fes servir VESXY.',
            pen:'Aixeca i abaixa el llapis.', loop:'Repeteix un traç amb REPETEIX.', nested:'Fes un traç dins de dos bucles niats.'};
        for (const rule of item.rule.split(' ')) {
            if (rule && !used.has(rule)) return {stars:0, message:'El dibuix coincideix! ' + (need[rule] || 'Escriu el text dins de SI ' + rule + '.')};
        }
        const stars = run.count <= item.budget ? 3 : run.count <= item.budget + 2 ? 2 : 1;
        return {stars, message: 'Pràctica superada! ' + run.count + (run.count === 1 ? ' ordre.' : ' ordres.') +
            (stars === 3 ? '' : ' Prova de reduir el codi per guanyar més estrelles.')};
    }
    return {create, page, read, totals, next, attempt, grade, levels, consult, record};
})();

// Only the built-in geometric models are inserted as SVG. Student data stays in text nodes.
function practiceImage(item, mode, origin) {
    const overlay = mode === 'guide';
    const large = mode === 'large';
    const points = [[0,0], ...item.paths.flatMap(p => p.points || [[p.x,p.y],[p.x+p.text.length*11,p.y+18]])];
    const xs = points.map(p=>p[0]), ys = points.map(p=>p[1]);
    const w = Math.max(...xs)-Math.min(...xs), h = Math.max(...ys)-Math.min(...ys);
    const side = Math.max(70,w+30,h+30);
    const view = large ? '-200 -175 400 350' :
        [(Math.max(...xs)+Math.min(...xs)-side)/2,(-Math.max(...ys)-Math.min(...ys)-side)/2,side,side].join(' ');
    const svg = overlay ? '<svg width="100%" height="100%"><g transform="translate('+ origin.join(' ') +')">' :
        '<svg width="100%" height="100%" viewBox="'+view+'"><g>';
    let drawing = '';
    if (large) {
        for (let i=-200;i<=200;i+=50) {
            drawing += '<path d="M'+i+' -175v350 M-200 '+i+'h400" stroke="'+(i?'#293954':'#526886')+'" stroke-width="1"/>';
        }
    }
    for (const path of item.paths) {
        const color = overlay ? '#fef3a5' : path.color || '#22d3ee';
        if (path.text) drawing += '<text x="'+path.x+'" y="'+(-path.y)+'" fill="'+color+'" font-size="18">'+path.text+'</text>';
        else drawing += '<polyline points="'+path.points.map(([x,y])=>x+','+(-y)).join(' ')+'" fill="none" stroke="'+color+
            '" stroke-linejoin="round" stroke-width="'+(overlay?2:path.width || (large?2.5:side/40))+'"'+ (overlay?' stroke-dasharray="4 5"':'') +'/>';
    }
    if (!overlay) drawing += '<circle r="'+(large?3:side/32)+'" stroke="#020617" stroke-width="1" fill="#fff"/>';
    return svg+drawing+'</g></svg>';
}

function setupNotebook({codeArea, log, updateHighlighting, resize, reset, origin}) {
    const {items, chapters, original} = logoPractice;
    const key = 'thoslogo_notebook_v1';
    const $ = id => document.getElementById(id);
    const dialog = $('bookDialog');
    const previewHints = new Set();
    const stars = n => '★'.repeat(n) + '☆'.repeat(3-n);
    const num = n => String(n).padStart(2,'0');
    let book, current, run, freeCode, dirty = false, guided = false;
    const page = () => logoBook.page(book,current.id);
    function save() {
        dirty = true;
        try {
            sessionStorage.setItem(key,JSON.stringify(book));
            $('saveIndicator').textContent = 'A LA PESTANYA';
            $('saveIndicator').style.opacity = '1';
        } catch {
            $('saveIndicator').textContent = 'DESA EL FITXER';
            $('saveIndicator').style.opacity = '1';
            log('No es pot guardar la còpia temporal. Desa el fitxer.', 'error');
        }
    }
    function download() {
        const file = new Blob([JSON.stringify(book)],{type:'application/json'});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file);
        a.download = 'THOSLOGO-' + book.name.replace(/[^\p{L}\p{N}_-]+/gu,'-') + '.thoslogo';
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        dirty = false;
        log('Descàrrega del quadern sol·licitada.', 'success');
    }
    function guide() {
        $('targetGuide').innerHTML = current && guided ? practiceImage(current,'guide',origin()) : '';
    }
    function progress() {
        const {stars:best} = page();
        if (selected === current && $('detail').open) refreshAids();
        $('nextPractice').hidden = !best;
        $('nextPractice').textContent = logoBook.next(book) ? 'Següent →' : 'Diploma';
    }
    function editCode(code) {
        run = null;
        $('reportButton').disabled=false;
        reset();
        codeArea.readOnly = false;
        codeArea.value = code;
        codeArea.scrollTop = codeArea.scrollLeft = 0;
        updateHighlighting();
        resize();
        guide();
        codeArea.focus();
    }
    function open(item, showGuide = item.block <= 3) {
        dialog.close();
        current = item;
        book.last = item.id;
        guided = showGuide;
        $('practice').hidden = false;
        document.body.classList.add('practising');
        $('model').textContent = num(item.number) + ' · ' + item.title + ' ↗';
        $('model').title = item.goal + ' Prem per veure el model i les ajudes.';
        progress();
        editCode(page().code);
        log(item.goal,'sys');
        save();
    }
    function activate(data, showGuide) {
        freeCode = codeArea.value;
        book = data;
        open(items.find(i=>i.id===book.last),showGuide);
    }
    function close() {
        if (dirty && !confirm('Hi ha canvis sense descarregar. Vols tancar el quadern i eliminar la còpia temporal?')) return;
        try { sessionStorage.removeItem(key); } catch {}
        book = current = null;
        dialog.close();
        document.body.classList.remove('practising');
        $('practice').hidden = true;
        $('saveIndicator').textContent = 'GUARDAT';
        $('saveIndicator').style.opacity = '0';
        editCode(freeCode);
        for (const id of ['owner','chapters','totals','award']) $(id).replaceChildren();
        $('createBook').reset();
        log('Has tornat al programa lliure.', 'sys');
    }
    let selected, previewGuide, selectedFamily;
    let vertices = [], vertex = 0;
    function showVertex(index) {
        vertex = (index+vertices.length)%vertices.length;
        const [x,y] = vertices[vertex];
        const dot = $('vertexDot');
        dot.setAttribute('cx',x);
        dot.setAttribute('cy',-y);
        $('vertexReadout').textContent = 'Punt '+(vertex+1)+'/'+vertices.length+' · ('+x+', '+y+')';
    }
    function prepareVertices(item) {
        const model = $('largeModel');
        $('modelPoint').hidden = !item.inspect;
        model.classList.toggle('measurable',!!item.inspect);
        if (!item.inspect) return;
        vertices = [...new Map(item.paths.flatMap(path=>path.points).map(p=>[p.join(','),p])).values()];
        const svg = model.querySelector('svg');
        const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
        dot.id='vertexDot';
        dot.setAttribute('r','5');
        svg.append(dot);
        svg.onclick = event => {
            const point = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
            const distances = vertices.map(([x,y])=>Math.hypot(x-point.x,y+point.y));
            showVertex(distances.indexOf(Math.min(...distances)));
        };
        showVertex(0);
    }
    $('previousVertex').onclick = () => showVertex(vertex-1);
    $('nextVertex').onclick = () => showVertex(vertex+1);
    function detail(item) {
        selected = item;
        previewGuide = item === current ? guided : item.block <= 3;
        $('detailTitle').textContent = num(item.number)+' · '+item.title;
        $('largeModel').innerHTML = practiceImage(item,'large');
        prepareVertices(item);
        $('detailGoal').textContent = item.goal;
        showAid(null);
        $('toggleGuide').setAttribute('aria-pressed',String(previewGuide));
        $('toggleGuide').title = 'Traç discontinu sobre la quadrícula de treball';
        $('criteria').textContent = '★ Resol el repte · ★★ Fins a ' + (item.budget+2) + ' ordres · ★★★ ' + item.budget +
            (item.budget===1?' ordre.':' ordres o menys.') + ' Cada ordre escrita compta una vegada, inclosos REPETEIX i SI.';
        $('createBook').hidden = !!book;
        $('startPractice').hidden = !book;
        $('createError').textContent = '';
        $('dismissDetail').setAttribute('aria-label',dialog.open ? 'Torna a la família' : 'Torna a l’editor');
        refreshAids();
        $('detail').showModal();
        $('detail').scrollTop = 0;
    }
    function refreshAids() {
        const entry = book?.pages[selected.id];
        const failures = entry?.failures || 0;
        const locks = [];
        for (const {id,name,threshold} of logoBook.levels) {
            const button = $(id);
            button.disabled = failures < threshold;
            button.title = button.disabled ? 'Disponible després de ' + threshold + ' intents fallits' : name;
            if (button.disabled) locks.push(name + ' a partir de ' + threshold);
        }
        $('aidStatus').textContent = failures + (failures === 1 ? ' intent fallit' : ' intents fallits') +
            ' · ' + (locks.join(' · ') || 'Totes les ajudes disponibles');
        $('practiceStats').textContent = entry ? [stats(entry),historyLabel(entry)].filter(Boolean).join(' · ') : '';
    }
    function showAid(id) {
        for (const level of logoBook.levels) {
            $(level.id).setAttribute('aria-expanded',String(level.id===id));
        }
        const code = $('aidCode');
        $('aidPanel').hidden = !id;
        code.replaceChildren();
        code.hidden = !id || id==='hint';
        $('aidTitle').textContent = '';
        if (!id) return;
        if (id === 'hint') {
            $('aidTitle').textContent = selected.hint;
            return;
        }
        $('aidTitle').textContent = id === 'scaffold' ? 'Substitueix cada ? per una ordre o un valor.' : 'Una solució pas a pas';
        const example = logoSolutions.get(selected.id)[id];
        example.split(/(;[^\n]*|\?)/g).forEach(part => {
            if (part === '?') node('mark',part,code);
            else if (part.startsWith(';')) node('span',part,code);
            else code.append(part);
        });
        code.scrollTop = 0;
    }
    function historyLabel(entry) {
        const result = entry.stars ? ({independent:'Autònoma',supported:'Amb suport'})[entry.firstWin] || 'Sense registre anterior' : '';
        const viewed = logoBook.levels.filter(l=>entry.aids.includes(l.id)).map(l=>l.name);
        const label = entry.firstWin === 'independent' ? 'Consultes posteriors' : 'Consultes';
        return [result, viewed.length ? label+' · '+viewed.join(', ') : ''].filter(Boolean).join(' · ');
    }
    function updateCard(card,item) {
        const entry = book?.pages[item.id];
        card.querySelector('small').textContent = entry ? stats(entry) : 'Comença →';
        const history = card.querySelector('em');
        history.textContent = entry ? historyLabel(entry) : '';
        history.hidden = !history.textContent;
    }
    function stats(entry) {
        return stars(entry.stars) + ' · ' + entry.attempts + (entry.attempts === 1 ? ' intent' : ' intents');
    }
    function node(tag, value, parent) {
        const el = document.createElement(tag);
        el.textContent = value;
        parent.append(el);
        return el;
    }
    function cards(chapter) {
        const list = $('chapters');
        list.replaceChildren();
        $('familyNav').hidden = !chapter;
        $('welcome').hidden = !!book || !!chapter;
        $('summary').hidden = !book || !!chapter;
        const grid = node('div','',list);
        grid.className = chapter ? 'nb-grid exercises' : 'nb-grid families';
        if (chapter) $('familyName').textContent = chapter.title;
        const covers = [5,4,5,5,4,5,4,5,5,5];
        (chapter ? chapter.items : chapters).forEach((group,i) => {
            const item = chapter ? group : group.items[group.cover ?? covers[i]];
            const card = node('button','',grid);
            const active = chapter ? current === item : current?.block === i+1;
            if (active) card.setAttribute('aria-current','true');
            const preview = node('div','',card);
            preview.innerHTML = practiceImage(item,'thumb');
            node('span',num(chapter ? item.number : i+1),preview);
            node('b',group.title,card);
            if (chapter) {
                card.dataset.page = item.id;
                node('small','',card);
                node('em','',card);
                updateCard(card,item);
                card.onclick = () => detail(item);
            } else {
                const done = book ? logoBook.totals(book,group.items).done : 0;
                const initial = group.items.filter(p=>original.includes(p));
                const baseWon = book && initial.length && logoBook.totals(book,initial).done===initial.length;
                node('small',book ? done + '/' + group.items.length + ' superades' +
                    (done === group.items.length ? ' 🏅' : baseWon ? ' · 🏅 Inicial' : '') : group.items.length + ' pràctiques →',card);
                card.onclick = () => { selectedFamily = i; cards(group); $('families').focus(); };
            }
        });
        list.scrollTop = dialog.scrollTop = 0;
    }
    function catalog() {
        previewHints.clear();
        $('bookError').textContent = '';
        if (book) {
            const total = logoBook.totals(book);
            $('owner').textContent = [book.name,book.group].filter(Boolean).join(' · ');
            $('totals').textContent = total.done + '/' + items.length + ' superades · ' + total.stars + '/' + items.length*3 + ' ★';
            $('printAward').hidden = total.done !== items.length;
            $('baseAward').hidden = logoBook.totals(book,original).done !== original.length;
            $('lastWin').hidden = !book.lastWin;
        }
        cards();
        dialog.showModal();
        dialog.scrollTop = 0;
    }
    function printAward(list) {
        const badges = new Set(list.map(item=>item.block)).size;
        const award = $('award');
        award.replaceChildren();
        node('p','THOSLOGO   /   PROGRAMACIÓ I GEOMETRIA',award);
        node('div','',award).innerHTML = practiceImage(list.at(-1),'thumb');
        node('h1','Diploma de pràctiques',award);
        node('h2',book.name,award);
        if (book.group) node('p',book.group,award);
        node('p','Ha superat les ' + list.length + ' pràctiques'+(list===original?' inicials':'')+' de programació amb la tortuga LOGO.',award);
        node('strong',badges + ' insígnies   ·   ' + logoBook.totals(book,list).stars + ' de ' + list.length*3 + ' estrelles',award);
        dialog.close();
        document.body.classList.add('printing-award');
        window.print();
        document.body.classList.remove('printing-award');
    }

    $('bookButton').onclick = catalog;
    $('families').onclick = () => {
        cards();
        $('chapters').querySelectorAll('button')[selectedFamily].focus();
    };
    $('resume').onclick = $('dismissBook').onclick = () => dialog.close();
    $('dismissDetail').onclick = () => $('detail').close();
    $('model').onclick = () => detail(current);
    $('reportButton').onclick = () => logoReport.show(book,current,page(),save);
    $('reportDialog').addEventListener('close',()=>{
        if (!$('reportDialog').open && !document.body.classList.contains('printing-report')) $('reportSheet').replaceChildren();
    });
    for (const {id,threshold} of logoBook.levels) {
        $(id).onclick = () => {
            if ($(id).getAttribute('aria-expanded') === 'true') return showAid(null);
            if ((book?.pages[selected.id]?.failures || 0) < threshold) return;
            if (!book) previewHints.add(selected.id);
            else if (logoBook.consult(logoBook.page(book,selected.id),id)) {
                save();
                const card = $('chapters').querySelector('[data-page="'+selected.id+'"]');
                if (card) updateCard(card,selected);
            }
            showAid(id);
            refreshAids();
            $('aidButtons').scrollIntoView({block:'nearest'});
        };
    }
    $('exportBook').onclick = download;
    $('closeBook').onclick = close;
    $('printAward').onclick = () => printAward(items);
    $('baseAward').onclick = () => printAward(original);
    $('lastWin').onclick = () => open(items.find(i => i.id === book.lastWin));
    $('toggleGuide').onclick = () => {
        previewGuide = !previewGuide;
        if (selected === current) { guided = previewGuide; guide(); }
        $('toggleGuide').setAttribute('aria-pressed',String(previewGuide));
    };
    $('nextPractice').onclick = () => {
        const next = logoBook.next(book);
        if (next) detail(next);
        else catalog();
    };
    $('startPractice').onclick = () => {
        $('detail').close();
        if (selected !== current) open(selected,previewGuide);
        else { dialog.close(); codeArea.focus(); }
    };
    $('createBook').onsubmit = event => {
        event.preventDefault();
        const fields = event.target.elements;
        try {
            const data = logoBook.create(fields.student.value,fields.group.value);
            data.last = selected.id;
            for (const id of previewHints) logoBook.consult(logoBook.page(data,id),'hint');
            previewHints.clear();
            $('detail').close();
            activate(data,previewGuide);
        } catch (e) { $('createError').textContent = e.message; }
    };
    $('loadBook').onclick = () => $('bookFile').click();
    $('bookFile').onchange = async event => {
        const [file] = event.target.files;
        event.target.value = '';
        if (!file) return;
        try {
            const loaded = logoBook.read(await file.text());
            if (!book && dialog.open) {
                activate(loaded);
                dirty = false;
            }
        } catch {
            $('bookError').textContent = 'No s’ha pogut obrir. Tria un quadern .thoslogo vàlid.';
        }
    };
    window.addEventListener('resize',guide);
    new ResizeObserver(() => {resize(); guide();}).observe($('mainCanvas').parentElement);

    return {
        get active() { return !!book; },
        restore() {
            try {
                const saved = sessionStorage.getItem(key);
                if (saved) activate(logoBook.read(saved));
            } catch { log('No s’ha pogut recuperar la còpia temporal.', 'error'); }
        },
        edit() {
            if (page().code!==codeArea.value) delete page().evidence;
            page().code = codeArea.value;
            save();
        },
        start(list) {
            run = logoBook.attempt(list);
            $('reportButton').disabled=true;
            delete page().evidence;
            page().code=codeArea.value;
            page().attempts++;
            codeArea.readOnly = true;
            progress();
            save();
        },
        track(action,stack,state) { run.track(action,stack,state); },
        stop() {
            $('reportButton').disabled=false;
            codeArea.readOnly = false;
            run = null;
        },
        finish(marks,state) {
            if (!run) return;
            const result = logoBook.grade(current,run,marks,state);
            logoReport.collect(page(),marks,state,run.count,result);
            this.stop();
            const unlocked = logoBook.record(book,current.id,result.stars);
            progress();
            save();
            log((result.stars ? stars(result.stars)+' ' : '') + result.message, result.stars ? 'success' : 'info');
            if (unlocked) log('Ja tens disponible «'+unlocked.name+'». Prem el títol de la pràctica per consultar-la.','sys');
        }
    };
}
