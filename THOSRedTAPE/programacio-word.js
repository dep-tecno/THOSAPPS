'use strict';
const ProgramacioWord = (() => {
  const enc = new TextEncoder();
  const bookmarks = {gestio:100, versio:101, control:102, punt1:103, punt2:104, punt3:105, punt4:106, punt5:107, punt6:108, punt7:109, punt8:110, punt9:111, punt10:112};
  const xml = value => String(value ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  function p(value, kind = '', pageBreakBefore = false, bookmark = '') {
    const format = kind === 'title' ? '<w:spacing w:before="300" w:after="180"/><w:rPr><w:b/><w:sz w:val="38"/></w:rPr>' :
      kind === 'h1' ? '<w:pStyle w:val="Heading1"/><w:keepNext/><w:spacing w:before="300" w:after="130"/><w:rPr><w:b/><w:sz w:val="27"/><w:color w:val="155C50"/></w:rPr>' :
      kind === 'h2' ? '<w:pStyle w:val="Heading2"/><w:keepNext/><w:spacing w:before="200" w:after="90"/><w:rPr><w:b/><w:sz w:val="22"/></w:rPr>' :
      kind === 'list-label' ? '<w:keepNext/><w:spacing w:before="50" w:after="70"/><w:rPr><w:b/></w:rPr>' :
      '<w:spacing w:after="90"/>';
    const runFormat = kind === 'list-label' ? '<w:rPr><w:b/></w:rPr>' : '';
    return `<w:p><w:pPr>${pageBreakBefore ? '<w:pageBreakBefore/>' : ''}${format}</w:pPr>${bookmark ? `<w:bookmarkStart w:id="${bookmarks[bookmark]}" w:name="${bookmark}"/>` : ''}${String(value ?? '').split('\n').map((line, i) => `${i ? '<w:r><w:br/></w:r>' : ''}<w:r>${runFormat}<w:t xml:space="preserve">${xml(line)}</w:t></w:r>`).join('')}${bookmark ? `<w:bookmarkEnd w:id="${bookmarks[bookmark]}"/>` : ''}</w:p>`;
  }
  function indexXml(units) {
    const entries = [
      ['Gestió del document','gestio'], ['Versió actual','versio',true], ['Control de versions','control',true],
      ['1. Fitxa de la programació','punt1'], ['2. Competències específiques','punt2'],
      [(units?'3. Relació de sabers a cada UD':'3. Relació de sabers a cada SA'),'punt3'], ['4. Seqüenciació','punt4'],
      ['5. Avaluació, qualificació i recuperació','punt5'], ['6. Metodologia i organització','punt6'],
      ['7. Inclusió','punt7'], ['8. Espais, equipaments i recursos','punt8'],
      [(units?'9. Desenvolupament de les unitats didàctiques':'9. Desenvolupament de les SA'),'punt9'], ['10. Bibliografia web i documentació de referència','punt10']
    ];
    const line = ([label, anchor, nested]) => `<w:p><w:pPr><w:spacing w:before="0" w:after="110"/><w:ind w:left="${nested ? 360 : 0}"/><w:tabs><w:tab w:val="right" w:pos="9000"/></w:tabs><w:pBdr><w:bottom w:val="single" w:sz="4" w:color="D9E5E0"/></w:pBdr></w:pPr><w:hyperlink w:anchor="${anchor}" w:history="1"><w:r><w:rPr><w:color w:val="155C50"/><w:sz w:val="21"/>${nested ? '' : '<w:b/>'}</w:rPr><w:t>${xml(label)}</w:t></w:r></w:hyperlink><w:r><w:tab/></w:r><w:fldSimple w:instr=" PAGEREF ${anchor} \\h "><w:r><w:rPr><w:color w:val="45665A"/></w:rPr><w:t> </w:t></w:r></w:fldSimple></w:p>`;
    return p('Índex', 'h1') + entries.map(line).join('');
  }
  function saberBullet(value) {
    return `<w:p><w:pPr><w:keepLines/><w:spacing w:after="70"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:ind w:left="720" w:hanging="360"/></w:pPr><w:r><w:t xml:space="preserve">${xml(value)}</w:t></w:r></w:p>`;
  }
  function vectorBlock(title, body) {
    const heading = `<w:p><w:pPr><w:keepNext/><w:spacing w:before="100" w:after="40"/><w:pBdr><w:bottom w:val="single" w:sz="4" w:color="D9E5E0"/></w:pBdr></w:pPr><w:r><w:rPr><w:b/><w:color w:val="155C50"/><w:sz w:val="21"/></w:rPr><w:t>${xml(title)}</w:t></w:r></w:p>`;
    const text = `<w:p><w:pPr><w:keepLines/><w:spacing w:after="70"/><w:ind w:left="180"/></w:pPr><w:r><w:rPr><w:sz w:val="21"/></w:rPr><w:t xml:space="preserve">${xml(body)}</w:t></w:r></w:p>`;
    return heading + text;
  }
  function link(label, url) {
    let safe;
    try {
      const parsed = new URL(url);
      if (!['http:','https:'].includes(parsed.protocol)) return p(label);
      safe = xml(parsed.href);
    } catch { return p(label); }
    return `<w:p><w:fldSimple w:instr=" HYPERLINK &quot;${safe}&quot; "><w:r><w:rPr><w:color w:val="07594C"/><w:u w:val="single"/></w:rPr><w:t>${xml(label)}</w:t></w:r></w:fldSimple></w:p>`;
  }
  function table(headers, rows, widths, fullGrid = false) {
    const cell = (value, heading, i) => `<w:tc><w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/><w:tcBorders><w:bottom w:val="single" w:sz="4" w:color="C8D6D0"/></w:tcBorders>${heading ? '<w:shd w:fill="E5EFEB"/>' : ''}</w:tcPr>${p(value)}</w:tc>`;
    const row = (cells, heading) => `<w:tr><w:trPr>${heading ? '<w:cantSplit/><w:tblHeader/>' : ''}</w:trPr>${cells.map((value, i) => cell(value, heading, i)).join('')}</w:tr>`;
    const border = side => `<w:${side} w:val="single" w:sz="6" w:color="91A99F"/>`;
    const borders = fullGrid ? ['top','bottom','left','right','insideH','insideV'].map(border).join('') : '<w:top w:val="single" w:sz="4" w:color="C8D6D0"/><w:bottom w:val="single" w:sz="4" w:color="C8D6D0"/>';
    return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${borders}</w:tblBorders></w:tblPr><w:tblGrid>${widths.map(width => `<w:gridCol w:w="${width}"/>`).join('')}</w:tblGrid>${row(headers, true)}${rows.map(values => row(values, false)).join('')}</w:tbl>`;
  }
  function managementTable(m) {
    const widths = [1500,1250,1250,1250,1250,1250,1250];
    const cell = (value, span = 1, heading = false) => `<w:tc><w:tcPr><w:tcW w:w="${span === 1 ? 1500 : span * 1250}" w:type="dxa"/>${span > 1 ? `<w:gridSpan w:val="${span}"/>` : ''}${heading ? '<w:shd w:fill="DCEBE5"/>' : ''}</w:tcPr>${cellParagraph(value, heading)}</w:tc>`;
    const row = cells => `<w:tr>${cells.map(([value,span,heading]) => cell(value,span,heading)).join('')}</w:tr>`;
    const people = [m.actualitzatPer, m.revisatPer, m.aprovatPer];
    const titles = [m.carrecActualitzacio, m.carrecRevisio, m.carrecAprovacio];
    const rows = [
      [['',1,false],['Actualització realitzada per',2,true],['Revisat per',2,true],['Aprovat per',2,true]],
      [['Nom i cognoms',1,true],...people.map(value => [value,2,false])],
      [['Càrrec',1,true],...titles.map(value => [value,2,false])],
      [['Data',1,true],[m.dataActualitzacio,2,false],['',2,false],['',2,false]],
      [['Modificacions',1,true],[m.modificacions,6,false]],
      [['Distribució',1,true],[m.distribucio.join(' · '),3,false],['UC Departament',3,false]]
    ];
    const borders = ['top','bottom','left','right','insideH','insideV'].map(side => `<w:${side} w:val="single" w:sz="5" w:color="91A99F"/>`).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>${borders}</w:tblBorders></w:tblPr><w:tblGrid>${widths.map(width => `<w:gridCol w:w="${width}"/>`).join('')}</w:tblGrid>${rows.map(row).join('')}</w:tbl>`;
  }
  function cellParagraph(value, bold = false, color = '') {
    const properties = `${bold ? '<w:b/>' : ''}${color ? `<w:color w:val="${color}"/>` : ''}`;
    return `<w:p><w:pPr><w:spacing w:after="70"/></w:pPr><w:r>${properties ? `<w:rPr>${properties}</w:rPr>` : ''}<w:t xml:space="preserve">${xml(value)}</w:t></w:r></w:p>`;
  }
  function fillTemplateRow(row, contents) {
    let index = 0;
    return row.replace(/<w:tc(?:\s[^>]*)?>[\s\S]*?<\/w:tc>/g, cell => {
      const propertyEnd = cell.indexOf('</w:tcPr>');
      if (propertyEnd < 0) throw Error('La taula de la plantilla no conté les propietats de la cel·la.');
      return cell.slice(0, propertyEnd + 9) + (contents[index++] || '<w:p/>') + '</w:tc>';
    });
  }
  function shadeSaRow(row, colors) {
    let index = 0;
    return row.replace(/<w:tc(?:\s[^>]*)?>[\s\S]*?<\/w:tc>/g, cell => {
      const color = colors[Math.min(index++, colors.length - 1)];
      return cell.replace(/<w:tcPr>([\s\S]*?)<\/w:tcPr>/, (_, properties) => {
        const clean = properties.replace(/<w:shd\b[^>]*\/>/g, '');
        const shading = `<w:shd w:val="clear" w:fill="${color}"/>`;
        return `<w:tcPr>${clean.includes('<w:tcMar') ? clean.replace('<w:tcMar', `${shading}<w:tcMar`) : clean + shading}</w:tcPr>`;
      });
    });
  }
  function softenSaBorders(table) {
    return table.replace(/<w:(?:top|bottom|left|right|insideH|insideV)\b[^>]*\/>/g, border =>
      border.includes('w:color=') ? border.replace(/w:color="[^"]*"/, 'w:color="8997A1"') : border.replace('/>', ' w:color="8997A1"/>'));
  }
  function sectionSA(project, sa, i, rows) {
    const allCE = new Map(project.curriculum.competencies.map(ce => [ce.id, ce]));
    const allSabers = new Map(project.curriculum.sabers.map(saber => [saber.id, saber]));
    const identity=project.identificacio, optative=identity.tipusMateria==='optativa-centre';
    const template = ProgramacioPlantilla.saTable;
    let result = p(`9.${i + 1} ${sa.titol} · ${sa.horesPrevistes} h`, 'h2', i > 0);
    let content = `<w:tbl>${template.properties}${template.grid}`;
    content += shadeSaRow(fillTemplateRow(template.rows[0], [cellParagraph(`${project.planificacio.organitzacio==='UD'?'Unitat didàctica':'Situació d’Aprenentatge'} ${i + 1}: ${sa.titol}`, true, '20465E')]), ['D2E3F0']);
    const units=project.planificacio.organitzacio==='UD';
    // El pla compartit té l'ordre definitiu i els reptes que el docent ha activat.
    const origins=sa.contingutsOrigen?.length?sa.contingutsOrigen:[sa.contingutOrigen];
    const topics=[...new Set(origins.map(t=>t.trim()).filter(t=>t&&t!==sa.titol.trim()))];
    const introduction=optative
      ?`${sa.titol} forma part de l’optativa ${identity.materia}, vinculada a ${identity.materiaMare}, per al curs ${identity.nivell} ${identity.etapa}, amb una planificació de quatre mesos.`
      :`${sa.titol} forma part de la programació de ${identity.materia} de ${identity.nivell} ${identity.etapa}.`;
    const challenges=ProgramacioMotor.integratedChallenges(project,sa);
    const justification = [
      cellParagraph('Justificació:', true),
      ...challenges.map((text,j)=>cellParagraph('Situació d’aprenentatge integrada'+(challenges.length>1?' '+(j+1):''),true)
        +text.split('\n').map(line=>cellParagraph(line)).join('')),
      cellParagraph(introduction),
      topics.length?cellParagraph((topics.length===1?'Contingut de partida: ':'Continguts de partida: ')+topics.join(' · ')):'',
      cellParagraph(`Aquesta ${units?'unitat':'situació'} articula ${sa.saberIds.length===1?'un saber seleccionat':sa.saberIds.length+' sabers seleccionats'}: ${sa.saberIds.map(id => allSabers.get(id).enunciat).join(' ')}`),
      cellParagraph(`${sa.competenciaIds.length===1?'Competència específica treballada':'Competències específiques treballades'}: ${sa.competenciaIds.join(', ')}. Els objectius i criteris següents concreten aquests aprenentatges.`)
    ].join('');
    content += shadeSaRow(fillTemplateRow(template.rows[1], [justification]), ['FFFFFF']);
    content += shadeSaRow(fillTemplateRow(template.rows[2], [cellParagraph('Competències específiques', true) + cellParagraph(units?'En aquesta unitat es treballen les competències següents.':'En aquesta situació es treballen les competències següents.')]), ['F4F5F6']);
    for (const ceId of sa.competenciaIds) {
      const ce = allCE.get(ceId);
      content += shadeSaRow(fillTemplateRow(template.rows[3], [cellParagraph(`${ceId}. ${ce.enunciat}`, true, '20465E')]), ['E8F0F6']);
      for (const [rowIndex, row] of rows.filter(item => item.ceId === ceId).entries()) {
        const criterionRow = template.rows[4].replace(/<w:vMerge(?:\s[^>]*)?\/>/g, '');
        const keepWithNext = rowXml => rowXml.replace(/<w:p\/>/g, '<w:p><w:pPr><w:keepNext/></w:pPr></w:p>').replace(/<w:pPr>(?!<w:keepNext\/>)/g, '<w:pPr><w:keepNext/>');
        content += shadeSaRow(keepWithNext(fillTemplateRow(criterionRow, ['<w:p/>', cellParagraph(`Criteri d’avaluació ${row.criteriId}: ${row.criteri}`)])), [rowIndex % 2 ? 'F4F6F7' : 'F7F8F9']);
        // Cada criteri té una capçalera pròpia, sense continuar la fusió vertical de la plantilla.
        const levelsRow = template.rows[5].replace(/<w:vMerge(?:\s[^>]*)?\/>/g, '');
        content += shadeSaRow(keepWithNext(fillTemplateRow(levelsRow, [
          cellParagraph('Objectius d’aprenentatge', true) + cellParagraph('CAPACITAT + SABER + FINALITAT'),
          cellParagraph('ASSOLIMENT SATISFACTORI', true),
          cellParagraph('ASSOLIMENT NOTABLE', true),
          cellParagraph('ASSOLIMENT EXCEL·LENT', true)
        ])), ['F1F2F3']);
        content += shadeSaRow(fillTemplateRow(template.rows[6], [
          cellParagraph(row.objectiu), cellParagraph(row.nivells.AS), cellParagraph(row.nivells.AN), cellParagraph(row.nivells.AE)
        ]), [rowIndex % 2 ? 'FCFCFC' : 'FFFFFF']);
      }
    }
    content += '</w:tbl>';
    content = softenSaBorders(content);
    content = content.replace(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g, (run, inner) => {
      const size = '<w:sz w:val="18"/><w:szCs w:val="18"/>';
      return `<w:r>${inner.includes('<w:rPr>') ? inner.replace(/<w:rPr>([\s\S]*?)<\/w:rPr>/, (_, props) => `<w:rPr>${props.replace(/<w:sz(?:Cs)?\b[^>]*\/>/g, '')}${size}</w:rPr>`) : `<w:rPr>${size}</w:rPr>${inner}`}</w:r>`;
    });
    result += content;
    result += p('Vectors', 'h2', true);
    for (const [title, body] of ProgramacioPlantilla.vectors) result += vectorBlock(title, body);
    result += p('Activitats d’ensenyament i aprenentatge', 'h2');
    result += project.programacio.moodleCursUrl ? link('Moodle del curs', project.programacio.moodleCursUrl) : p('Enllaç al Moodle del curs (afegir l’enllaç)');
    return result;
  }
  function bibliography(project) {
    const defaultUrls = [
      'https://xtec.gencat.cat/ca/curriculum/eso/curriculum-175-2022/',
      'https://projectes.xtec.cat/nou-curriculum/educacio-basica/situacions-aprenentatge/',
      'https://xtec.gencat.cat/ca/curriculum/diversitat-i-inclusio/projectes-educatius-inclusius/disseny-universal-per-a-laprenentatge/',
      'https://xtec.gencat.cat/ca/curriculum/diversitat-i-inclusio/mesures-i-suports/universals/',
      'https://xtec.gencat.cat/ca/curriculum/diversitat-i-inclusio/mesures-i-suports/addicionals/',
      'https://projectes.xtec.cat/nou-curriculum/educacio-basica/els-sis-vectors/'
    ];
    const references = ProgramacioPlantilla.references.map((title, i) => ({titol:title, url:defaultUrls[i]})).filter((_, i) => project.identificacio.etapa === 'ESO' || i >= 2);
    references.unshift({titol:`Currículum de ${project.identificacio.materiaMare||project.identificacio.materia} · ${project.curriculum.normativa}`, url:project.curriculum.font});
    references.push(...(project.planificacio.bibliografia || []), ...(project.programacio.bibliografiaAddicional || []));
    const seen = new Set();
    return references.filter(ref => {
      if (!ref.titol || /Buidatge Currículum Ed\. Bàsica/i.test(ref.titol)) return false;
      const key = ref.url || ref.titol;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map(ref => link(ref.titol, ref.url)).join('');
  }
  function sectionProperties(orientation = 'portrait') {
    let section = ProgramacioPlantilla.section.replace(/(<w:sectPr[^>]*>)/, '$1<w:footerReference w:type="default" r:id="rId8"/>');
    if (orientation === 'landscape') {
      section = section.replace(/<w:pgSz\b[^>]*\/>/, '<w:pgSz w:h="11906" w:w="16838" w:orient="landscape"/>');
    }
    return section;
  }
  function sectionBreak(orientation) {
    return `<w:p><w:pPr>${sectionProperties(orientation)}</w:pPr></w:p>`;
  }
  function documentXml(project, rowsBySA) {
    const units=project.planificacio.organitzacio==='UD';
    const {identificacio:id, curriculum:cv, planificacio:plan, programacio:prog} = project;
    const optative=id.tipusMateria==='optativa-centre';
    const management = prog.gestioDocumental;
    let cover = ProgramacioPlantilla.coverXml;
    const coverValues = {
      'XXX0000':id.codiCentre,
      'Programació 0000':`Programació ${id.cursAcademic}`,
      'Nom de la matèria':id.materia,
      'ESO/BAT Xxxxx':`${id.nivell} ${id.etapa}${optative?` · Proposta de quatre mesos`:''}`,
      'Institut Thos i Codina':id.centre,
      'Mataró':id.municipi
    };
    cover = cover.replace(/(<w:t(?:\s[^>]*)?>)([^<]*)(<\/w:t>)/g, (whole, open, value, close) =>
      open + xml(coverValues[value] ?? value) + close);
    let body = p('Gestió del document', 'h1', true, 'gestio');
    body += p('Versió actual', 'h2', false, 'versio');
    body += managementTable(management);
    body += p('Control de versions', 'h2', false, 'control');
    body += table(['Data','Versió','Resum','Nom i cognoms'], management.historial.map(x => [x.data,x.versio,x.resum,x.responsable]), [1600,1100,3900,2400]);
    body += p('1. Fitxa de la programació', 'h1', true, 'punt1');
    body += table(['Camp','Valor'], [['Àmbit',prog.ambit],['Matèria',id.materia],['Nivell',`${id.nivell} ${id.etapa}`],...(optative?[['Matèria mare',id.materiaMare],['Durada de la proposta','4 mesos']]:[]),['Codi de la programació',id.codiCentre]], [3000,6000]);
    body += p('2. Competències específiques', 'h1', false, 'punt2');
    body += p(`Referència curricular: ${cv.normativa}`);
    const ceIds = cv.competencies.map(ce => ce.id);
    body += table([units?'Unitat didàctica':'Situació d’aprenentatge', ...ceIds], plan.situacions.map((sa,i) => [`${i+1}. ${sa.titol}`, ...ceIds.map(ceId => sa.competenciaIds.includes(ceId) ? '×' : '')]), [3000, ...ceIds.map(() => Math.floor(6000/ceIds.length))], true);
    body += p((units?'3. Relació de sabers a cada UD':'3. Relació de sabers a cada SA'), 'h1', true, 'punt3');
    const saberById = new Map(cv.sabers.map(x => [x.id,x]));
    for (const [i,sa] of plan.situacions.entries()) {
      body += p(`${units?'UD':'SA'}${i+1} · ${sa.titol} · ${sa.horesPrevistes} h`, 'h2');
      body += p('Sabers', 'list-label');
      for (const saberId of sa.saberIds) {
        const saber = saberById.get(saberId);
        body += saberBullet(`${saber.enunciat}${saber.bloc ? ` (Bloc: ${saber.bloc})` : ''}`);
      }
    }
    body += p('4. Seqüenciació', 'h1', true, 'punt4');
    body += table([optative?'Durada':'Trim','Núm',units?'Títol de la UD':'Títol de la SA','Data Inici (aproximat)'], plan.situacions.map((sa,i) => [optative?'4 mesos':sa.trimestre,i+1,sa.titol,sa.dataInici]), [optative?1600:900,900, optative?4500:5200,2000]);
    body += p('5. Avaluació, qualificació i recuperació', 'h1', false, 'punt5');
    body += p(prog.avaluacioText);
    body += table(['Instrument','Ponderació'], plan.avaluacio.instruments.filter(x => Number(x.pes)>0).map(x => [x.nom,`${x.pes} %`]), [6500,2500]);
    body += p(prog.recuperacioText);
    body += p('6. Metodologia i organització', 'h1', true, 'punt6');
    body += p(prog.metodologiaText);
    body += p('7. Inclusió', 'h1', true, 'punt7');
    for (const paragraph of ProgramacioPlantilla.inclusion) if (!paragraph.startsWith('Radiografia de la inclusió')) body += p(paragraph);
    body += prog.radiografiaInclusioUrl ? link('Radiografia de la inclusió del nivell',prog.radiografiaInclusioUrl) : p('Radiografia de la inclusió del nivell (afegir l’enllaç)');
    body += p('8. Espais, equipaments i recursos', 'h1', false, 'punt8');
    for (const space of prog.espaisCentre.filter(x => prog.espaisConfirmatsIds.includes(x.id))) body += p(`${space.nom}. ${space.usHabitual || ''} ${space.equipament || ''} ${space.condicionsUs || ''}`);
    if (prog.espaisText) body += p(prog.espaisText);
    if (prog.recursosConfirmats.length) body += p(`Recursos: ${prog.recursosConfirmats.join(', ')}.`);
    body += sectionBreak('portrait');
    body += p((units?'9. Desenvolupament de les unitats didàctiques':'9. Desenvolupament de les SA'), 'h1', false, 'punt9');
    plan.situacions.forEach((sa,i) => { body += sectionSA(project,sa,i,rowsBySA[i]); });
    body += sectionBreak('landscape');
    body += p('10. Bibliografia web i documentació de referència', 'h1', false, 'punt10');
    body += bibliography(project);
    return ProgramacioPlantilla.rootStart + cover + indexXml(units) + body + sectionProperties() + '</w:body></w:document>';
  }
  function build(project, rowsBySA) {
    const files = Object.entries(ProgramacioPlantilla.assets).map(([name, base64]) => [name, Uint8Array.from(atob(base64), c => c.charCodeAt(0))]);
    const footer = files.find(([name]) => name === 'word/footer1.xml');
    if (footer) {
      const source = new TextDecoder().decode(footer[1]);
      const updated = source.replace('XXX0000 Prog Programació', `${xml(project.identificacio.codiCentre)} Prog Programació`).replace('19/9/26', xml(project.programacio.gestioDocumental.versioActual));
      footer[1] = enc.encode(updated);
    }
    const settings = files.find(([name]) => name === 'word/settings.xml');
    if (settings) {
      const source = new TextDecoder().decode(settings[1]);
      settings[1] = enc.encode(source.replace('</w:settings>', '<w:updateFields w:val="true"/></w:settings>'));
    }
    files.push(['word/document.xml',enc.encode(documentXml(project,rowsBySA))]);
    return new Blob([FitxaProjecte.zip(files)], {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }
  return {build, documentXml};
})();
if (typeof module !== 'undefined') module.exports = ProgramacioWord;
