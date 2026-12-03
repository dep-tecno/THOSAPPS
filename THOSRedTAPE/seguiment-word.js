'use strict';

const SeguimentWord = (() => {
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const CT = 'http://schemas.openxmlformats.org/package/2006/content-types';
  const WP = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
  const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
  const PIC = 'http://schemas.openxmlformats.org/drawingml/2006/picture';
  const XMLNS = 'http://www.w3.org/2000/xmlns/';
  const PATH = 'word/document.xml';
  const REL_PATH = 'word/_rels/document.xml.rels';
  const TYPES_PATH = '[Content_Types].xml';
  const create = (doc, tag) => doc.createElementNS(W, 'w:' + tag);
  const createNs = (doc, uri, prefix, tag) => doc.createElementNS(uri, prefix + ':' + tag);
  const children = (node, tag) => [...node.children].filter(child => child.localName === tag);
  const bytes = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
  const textBytes = value => new TextEncoder().encode(value);
  const decodeXml = value => new DOMParser().parseFromString(new TextDecoder().decode(value), 'application/xml');

  // Direct formatting is deliberate: imported template styles contain indents,
  // justification and heading spacing that do not suit generated variable text.
  function properties(node, tag) {
    let result = children(node, tag)[0];
    if (!result) {
      result = create(node.ownerDocument, tag);
      if (node.localName === 'pPr' && tag === 'rPr') node.append(result);
      else node.insertBefore(result, node.firstChild);
    }
    return result;
  }

  function setProperty(parent, tag, attributes = {}) {
    children(parent, tag).forEach(node => node.remove());
    const node = create(parent.ownerDocument, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttributeNS(W, 'w:' + name, String(value));
    parent.append(node);
    const orders = {
      pPr:'pStyle keepNext keepLines pageBreakBefore widowControl numPr pBdr tabs spacing ind jc rPr sectPr',
      rPr:'rStyle rFonts b bCs i iCs caps smallCaps strike dstrike outline shadow emboss imprint noProof snapToGrid vanish webHidden color spacing w kern position sz szCs highlight u effect bdr shd fitText vertAlign rtl cs em lang',
      tblPr:'tblStyle tblpPr tblOverlap bidiVisual tblStyleRowBandSize tblStyleColBandSize tblW jc tblCellSpacing tblInd tblBorders shd tblLayout tblCellMar tblLook',
      tcPr:'cnfStyle tcW gridSpan hMerge vMerge tcBorders shd noWrap tcMar textDirection tcFitText vAlign hideMark',
      trPr:'cnfStyle divId gridBefore gridAfter wBefore wAfter cantSplit trHeight tblHeader tblCellSpacing jc hidden'
    };
    const order = orders[parent.localName]?.split(' ');
    if (order) [...parent.children].sort((a, b) => {
      const rank = item => order.includes(item.localName) ? order.indexOf(item.localName) : order.length;
      return rank(a) - rank(b);
    }).forEach(child => parent.append(child));
    return node;
  }

  function formatParagraph(p, {size = 22, bold = false, color = '202B33', align = 'left', before = 0,
    after = 120, keepNext = false, heading = '', breakBefore = false} = {}) {
    const pr = properties(p, 'pPr');
    for (const tag of ['tabs', 'numPr', 'pBdr', 'framePr', 'contextualSpacing']) {
      children(pr, tag).forEach(node => node.remove());
    }
    setProperty(pr, 'pStyle', {val:heading || 'Normal'});
    setProperty(pr, 'keepNext', {val:keepNext ? 1 : 0});
    setProperty(pr, 'keepLines', {val:heading ? 1 : 0});
    setProperty(pr, 'pageBreakBefore', {val:breakBefore ? 1 : 0});
    setProperty(pr, 'widowControl');
    setProperty(pr, 'spacing', {before, after, line:276, lineRule:'auto'});
    setProperty(pr, 'ind', {left:0, right:0, firstLine:0});
    setProperty(pr, 'jc', {val:align});
    // Paragraph-mark formatting must agree with the text runs.
    const runProperties = [properties(pr, 'rPr'), ...[...p.getElementsByTagNameNS(W, 'r')].map(run => properties(run, 'rPr'))];
    for (const rPr of runProperties) {
      setProperty(rPr, 'rFonts', {ascii:'Arial', hAnsi:'Arial', cs:'Arial', eastAsia:'Arial'});
      setProperty(rPr, 'sz', {val:size});
      setProperty(rPr, 'szCs', {val:size});
      setProperty(rPr, 'b', {val:bold ? 1 : 0});
      setProperty(rPr, 'bCs', {val:bold ? 1 : 0});
      setProperty(rPr, 'i', {val:0});
      setProperty(rPr, 'spacing', {val:0});
      setProperty(rPr, 'position', {val:0});
      setProperty(rPr, 'vertAlign', {val:'baseline'});
      setProperty(rPr, 'color', {val:color});
      setProperty(rPr, 'lang', {val:'ca-ES'});
    }
    // Keep links recognisable after applying the body text formatting.
    for (const link of p.getElementsByTagNameNS(W, 'hyperlink')) {
      for (const run of link.getElementsByTagNameNS(W, 'r')) {
        const rPr = properties(run, 'rPr');
        setProperty(rPr, 'color', {val:'1D5CA8'});
        setProperty(rPr, 'u', {val:'single'});
      }
    }
  }

  function pageContentWidth(doc) {
    const section = [...doc.getElementsByTagNameNS(W, 'sectPr')].at(-1);
    const size = section && children(section, 'pgSz')[0];
    const margins = section && children(section, 'pgMar')[0];
    const measurement = (node, key, fallback) => Number(node?.getAttributeNS(W, key)) || fallback;
    return Math.round(measurement(size, 'w', 11906) - measurement(margins, 'left', 1440)
      - measurement(margins, 'right', 1440));
  }

  function layoutTable(table, key, availableWidth) {
    const doc = table.ownerDocument;
    const rows = children(table, 'tr');
    const count = children(rows[0], 'tc').length;
    // Units and observations need prose space; statistical columns need enough
    // room for the longer Batxillerat labels as well as ESO categories.
    const weights = key === 'identitat' ? [25, 75] : key === 'hores' ? [34, 13, 13, 40]
      : key === 'resultats' ? [23, 12, 13, 13, 15, 12, 12]
      : key === 'grups' ? [22, 17, 14, 25, 22]
      : key === 'coverage' ? [70, 30]
      : key === 'distribution' ? [54, 23, 23]
      : [15, 13, 14, 14, 18, 13, 13];
    const total = weights.slice(0, count).reduce((sum, value) => sum + value, 0);
    const widths = weights.slice(0, count).map(value => Math.floor(availableWidth * value / total));
    widths[widths.length - 1] += availableWidth - widths.reduce((sum, value) => sum + value, 0);
    const pr = properties(table, 'tblPr');
    children(pr, 'tblpPr').forEach(node => node.remove());
    setProperty(pr, 'tblW', {w:availableWidth, type:'dxa'});
    setProperty(pr, 'tblInd', {w:0, type:'dxa'});
    setProperty(pr, 'jc', {val:'left'});
    setProperty(pr, 'tblLayout', {type:'fixed'});
    const borders = setProperty(pr, 'tblBorders');
    for (const side of ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']) {
      setProperty(borders, side, {val:'single', sz:4, color:'CCD5D9'});
    }
    const margins = setProperty(pr, 'tblCellMar');
    for (const side of ['top', 'left', 'bottom', 'right']) {
      setProperty(margins, side, {w:side === 'top' || side === 'bottom' ? 95 : 100, type:'dxa'});
    }
    children(table, 'tblGrid').forEach(node => node.remove());
    const grid = create(doc, 'tblGrid');
    grid.append(...widths.map(width => {
      const col = create(doc, 'gridCol');
      col.setAttributeNS(W, 'w:w', String(width));
      return col;
    }));
    table.insertBefore(grid, rows[0]);
    rows.forEach((row, rowIndex) => {
      const identity = key === 'identitat';
      const header = !identity && rowIndex === 0;
      const rowPr = properties(row, 'trPr');
      children(rowPr, 'trHeight').forEach(node => node.remove());
      children(rowPr, 'tblHeader').forEach(node => node.remove());
      children(rowPr, 'cantSplit').forEach(node => node.remove());
      if (header) setProperty(rowPr, 'tblHeader');
      if (row.textContent.length < 650) setProperty(rowPr, 'cantSplit');
      const cells = children(row, 'tc');
      const label = cells[0]?.textContent.trim();
      const summary = !header && ['Total', 'Final'].includes(label);
      cells.forEach((cell, cellIndex) => {
        const cellPr = properties(cell, 'tcPr');
        for (const tag of ['tcBorders', 'tcMar', 'noWrap', 'tcFitText']) children(cellPr, tag).forEach(node => node.remove());
        setProperty(cellPr, 'tcW', {w:widths[cellIndex], type:'dxa'});
        setProperty(cellPr, 'vAlign', {val:header ? 'center' : 'top'});
        setProperty(cellPr, 'textDirection', {val:'lrTb'});
        setProperty(cellPr, 'shd', {val:'clear', fill:header || (identity && cellIndex === 0) ? 'E4ECE9'
          : summary ? 'EFF4F2' : !identity && rowIndex % 2 === 0 ? 'F7F9F8' : 'FFFFFF'});
        for (const p of children(cell, 'p')) formatParagraph(p, {
          size:identity ? 22 : key === 'hores' ? 21 : 20,
          bold:header || summary || (identity && cellIndex === 0), after:20,
          align:identity || cellIndex === 0 || (key === 'hores' && cellIndex === 3) ? 'left' : 'center',
          keepNext:header
        });
      });
    });
  }

  function layoutBody(body) {
    let first = true;
    for (const p of children(body, 'p')) {
      const text = p.textContent.trim();
      const hasDrawing = p.getElementsByTagNameNS(W, 'drawing').length > 0;
      if (!text && !hasDrawing && !p.getElementsByTagNameNS(W, 'sectPr').length) {
        p.remove();
        continue;
      }
      const section = text.match(/^(\d+)\.(?:(\d+)\s+|\s*)(?=[A-ZÀ-Ü])/);
      const heading = section && Number(section[1]) <= 11;
      const style = children(children(p, 'pPr')[0] || p, 'pStyle')[0]?.getAttributeNS(W, 'val');
      if (first) {
        formatParagraph(p, {size:34, bold:true, color:'155C50', after:320, keepNext:true, heading:'Title'});
      } else if (heading) {
        const subsection = !!section[2];
        formatParagraph(p, {size:subsection ? 23 : 26, bold:true, color:'155C50', before:subsection ? 240 : 360,
          after:180, keepNext:true, heading:subsection ? 'Heading3' : 'Heading2',
          breakBefore:!subsection && [4, 6, 7].includes(Number(section[1]))});
        if (!subsection) {
          const border = setProperty(properties(p, 'pPr'), 'pBdr');
          setProperty(border, 'bottom', {val:'single', sz:4, space:5, color:'C8D9D2'});
        }
      } else if (style === 'Caption') {
        formatParagraph(p, {size:21, bold:true, color:'445A50', before:180, after:60, keepNext:true, heading:'Caption'});
      } else {
        formatParagraph(p, {align:hasDrawing ? 'center' : 'left', after:hasDrawing ? 100 : 120, keepNext:hasDrawing});
      }
      first = false;
    }
    for (const table of children(body, 'tbl')) {
      const introduction = table.previousElementSibling;
      if (introduction?.localName === 'p') setProperty(properties(introduction, 'pPr'), 'keepNext');
    }
  }

  function identityTable(doc, value) {
    const table = create(doc, 'tbl');
    for (const line of String(value || '').split(/\r?\n/).filter(line => line.trim())) {
      const separator = line.indexOf(':');
      const values = separator < 0 ? ['', line] : [line.slice(0, separator), line.slice(separator + 1).trim()];
      const row = create(doc, 'tr');
      for (const value of values) {
        const cell = create(doc, 'tc');
        cell.append(paragraph(doc, value, null));
        row.append(cell);
      }
      table.append(row);
    }
    if (children(table, 'tr').length) layoutTable(table, 'identitat', pageContentWidth(doc));
    return table;
  }

  function paragraph(doc, value, sample, copyRunProperties = true) {
    const p = create(doc, 'p');
    const sourcePPr = sample && children(sample, 'pPr')[0];
    if (sourcePPr) p.append(sourcePPr.cloneNode(true));
    const r = create(doc, 'r');
    const sourceRun = sample && children(sample, 'r')[0];
    const sourceRPr = copyRunProperties && sourceRun && children(sourceRun, 'rPr')[0];
    if (sourceRPr) r.append(sourceRPr.cloneNode(true));
    const t = create(doc, 't');
    t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
    t.textContent = String(value ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g, '');
    r.append(t);
    p.append(r);
    return p;
  }

  function replaceCellText(cell, value) {
    const sample = children(cell, 'p')[0];
    const replacement = paragraph(cell.ownerDocument, value, sample);
    children(cell, 'p').forEach(p => p.remove());
    cell.append(replacement);
  }

  function setTableHeaders(header, labels) {
    if (labels?.length) {
      const current = children(header, 'tc');
      current.slice(labels.length).forEach(cell => cell.remove());
      for (let index = current.length; index < labels.length; index++) header.append(current.at(-1).cloneNode(true));
    }
    const cells = children(header, 'tc');
    cells.forEach((cell, index) => {
      if (labels?.[index] !== undefined) replaceCellText(cell, labels[index]);
    });
    let headerPr = children(header, 'trPr')[0];
    if (!headerPr) {
      headerPr = create(header.ownerDocument, 'trPr');
      header.insertBefore(headerPr, header.firstChild);
    }
    if (!children(headerPr, 'tblHeader').length) headerPr.append(create(header.ownerDocument, 'tblHeader'));
  }

  function dataCell(doc, templateCell, value, sampleParagraph) {
    const tc = create(doc, 'tc');
    const tcPr = children(templateCell, 'tcPr')[0];
    if (tcPr) {
      const cloned = tcPr.cloneNode(true);
      children(cloned, 'shd').forEach(shading => shading.remove());
      tc.append(cloned);
    }
    const paragraphSample = children(templateCell, 'p')[0] || sampleParagraph;
    for (const line of String(value ?? '').split(/\r?\n/)) {
      tc.append(paragraph(doc, line, paragraphSample, false));
    }
    return tc;
  }

  function dataRow(doc, header, values) {
    const tr = create(doc, 'tr');
    const trPr = create(doc, 'trPr');
    trPr.append(create(doc, 'cantSplit'));
    tr.append(trPr);
    const cells = children(header, 'tc');
    const sampleParagraph = cells[0] && children(cells[0], 'p')[0];
    cells.forEach((cell, index) => tr.append(dataCell(doc, cell, values[index], sampleParagraph)));
    return tr;
  }

  function statisticsTable(doc, key, headers, rows) {
    const table = create(doc, 'tbl');
    const header = create(doc, 'tr');
    for (const label of headers) {
      const cell = create(doc, 'tc');
      cell.append(paragraph(doc, label, null));
      header.append(cell);
    }
    table.append(header);
    rows.forEach(values => table.append(dataRow(doc, header, values)));
    layoutTable(table, key, pageContentWidth(doc));
    return table;
  }

  function nextRelationshipId(rels) {
    const ids = [...rels.documentElement.children]
      .map(node => Number((node.getAttribute('Id') || '').match(/^rId(\d+)$/)?.[1] || 0));
    return 'rId' + (Math.max(0, ...ids) + 1);
  }

  function addRelationship(rels, type, target, external = false) {
    const id = nextRelationshipId(rels);
    const relation = rels.createElementNS(REL, 'Relationship');
    relation.setAttribute('Id', id);
    relation.setAttribute('Type', type);
    relation.setAttribute('Target', target);
    if (external) relation.setAttribute('TargetMode', 'External');
    rels.documentElement.append(relation);
    return id;
  }

  function ensureDefaultType(types, extension, contentType) {
    const exists = [...types.documentElement.children].some(node =>
      node.localName === 'Default' && node.getAttribute('Extension') === extension
    );
    if (exists) return;
    const entry = types.createElementNS(CT, 'Default');
    entry.setAttribute('Extension', extension);
    entry.setAttribute('ContentType', contentType);
    const firstOverride = [...types.documentElement.children].find(node => node.localName === 'Override');
    if (firstOverride) types.documentElement.insertBefore(entry, firstOverride);
    else types.documentElement.append(entry);
  }

  function hyperlinkParagraph(doc, sample, link, relationshipId) {
    const p = paragraph(doc, '', sample, false);
    const rPr = create(doc, 'rPr');
    const style = create(doc, 'rStyle');
    style.setAttributeNS(W, 'w:val', 'Hyperlink');
    rPr.append(style);
    const hyperlink = create(doc, 'hyperlink');
    hyperlink.setAttributeNS(R, 'r:id', relationshipId);
    const run = create(doc, 'r');
    run.append(rPr);
    const t = create(doc, 't');
    t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
    t.textContent = String(link.url);
    run.append(t);
    hyperlink.append(run);
    children(p, 'r').forEach(node => node.remove());
    p.append(hyperlink);
    return p;
  }

  async function svgToPng(svg, width = 570, height = 278) {
    const source = URL.createObjectURL(new Blob([svg], {type:'image/svg+xml;charset=utf-8'}));
    try {
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error('No s’ha pogut preparar la gràfica.'));
        image.src = source;
      });
      const canvas = document.createElement('canvas');
      canvas.width = width * 2;
      canvas.height = height * 2;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No s’ha pogut preparar la gràfica.');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!png) throw new Error('No s’ha pogut preparar la gràfica.');
      return new Uint8Array(await png.arrayBuffer());
    } finally {
      URL.revokeObjectURL(source);
    }
  }

  function addImageParagraph(doc, relationshipId, altText, sample, options = {}) {
    const p = paragraph(doc, '', sample, false);
    const pPr = children(p, 'pPr')[0] || create(doc, 'pPr');
    if (!children(pPr, 'jc').length) {
      const alignment = create(doc, 'jc');
      alignment.setAttributeNS(W, 'w:val', 'center');
      pPr.append(alignment);
    }
    if (!children(p, 'pPr').length) p.insertBefore(pPr, p.firstChild);

    const drawing = create(doc, 'drawing');
    const inline = createNs(doc, WP, 'wp', 'inline');
    inline.setAttribute('distT', '0');
    inline.setAttribute('distB', '0');
    inline.setAttribute('distL', '0');
    inline.setAttribute('distR', '0');
    const extent = createNs(doc, WP, 'wp', 'extent');
    const chartWidth = Math.min(5486400, pageContentWidth(doc) * 635);
    const chartHeight = Math.round(chartWidth * (options.height || 278) / (options.width || 570));
    extent.setAttribute('cx', String(chartWidth));
    extent.setAttribute('cy', String(chartHeight));
    inline.append(extent);
    const existingIds = [...doc.getElementsByTagNameNS(WP, 'docPr')]
      .map(node => Number(node.getAttribute('id')) || 0);
    const docPr = createNs(doc, WP, 'wp', 'docPr');
    docPr.setAttribute('id', String(Math.max(0, ...existingIds) + 1));
    docPr.setAttribute('name', options.caption || 'Gràfica de tendència trimestral');
    docPr.setAttribute('descr', altText || 'Gràfica de tendència trimestral d’aprovats i destacats.');
    inline.append(docPr);
    const frameProperties = createNs(doc, WP, 'wp', 'cNvGraphicFramePr');
    const frameLocks = createNs(doc, A, 'a', 'graphicFrameLocks');
    frameLocks.setAttribute('noChangeAspect', '1');
    frameProperties.append(frameLocks);
    inline.append(frameProperties);

    const graphic = createNs(doc, A, 'a', 'graphic');
    const graphicData = createNs(doc, A, 'a', 'graphicData');
    graphicData.setAttribute('uri', PIC);
    const picture = createNs(doc, PIC, 'pic', 'pic');
    const nonVisual = createNs(doc, PIC, 'pic', 'nvPicPr');
    const nonVisualProperties = createNs(doc, PIC, 'pic', 'cNvPr');
    nonVisualProperties.setAttribute('id', '0');
    nonVisualProperties.setAttribute('name', options.filename || 'seguiment-tendencia.png');
    nonVisual.append(nonVisualProperties);
    nonVisual.append(createNs(doc, PIC, 'pic', 'cNvPicPr'));
    picture.append(nonVisual);
    const fill = createNs(doc, PIC, 'pic', 'blipFill');
    const blip = createNs(doc, A, 'a', 'blip');
    blip.setAttributeNS(R, 'r:embed', relationshipId);
    fill.append(blip);
    const stretch = createNs(doc, A, 'a', 'stretch');
    stretch.append(createNs(doc, A, 'a', 'fillRect'));
    fill.append(stretch);
    picture.append(fill);
    const shape = createNs(doc, PIC, 'pic', 'spPr');
    const transform = createNs(doc, A, 'a', 'xfrm');
    const offset = createNs(doc, A, 'a', 'off');
    offset.setAttribute('x', '0');
    offset.setAttribute('y', '0');
    const size = createNs(doc, A, 'a', 'ext');
    size.setAttribute('cx', String(chartWidth));
    size.setAttribute('cy', String(chartHeight));
    transform.append(offset, size);
    shape.append(transform);
    const geometry = createNs(doc, A, 'a', 'prstGeom');
    geometry.setAttribute('prst', 'rect');
    geometry.append(createNs(doc, A, 'a', 'avLst'));
    shape.append(geometry);
    picture.append(shape);
    graphicData.append(picture);
    graphic.append(graphicData);
    inline.append(graphic);
    drawing.append(inline);
    const run = create(doc, 'r');
    run.append(drawing);
    p.append(run);
    return p;
  }

  function ensureDrawingNamespaces(doc) {
    const root = doc.documentElement;
    for (const [prefix, namespace] of [['wp', WP], ['a', A], ['pic', PIC], ['r', R]]) {
      if (root.lookupNamespaceURI(prefix) !== namespace) {
        root.setAttributeNS(XMLNS, 'xmlns:' + prefix, namespace);
      }
    }
  }

  function normalizeSectionMeasurements(doc) {
    for (const tag of ['pgMar', 'pgSz']) {
      for (const element of doc.getElementsByTagNameNS(W, tag)) {
        const names = tag === 'pgMar'
          ? ['top', 'right', 'bottom', 'left', 'header', 'footer', 'gutter']
          : ['w', 'h'];
        for (const name of names) {
          const value = element.getAttributeNS(W, name);
          if (value === '') continue;
          const numeric = Number(value);
          if (Number.isFinite(numeric) && !Number.isInteger(numeric)) {
            element.setAttributeNS(W, 'w:' + name, String(Math.round(numeric)));
          }
        }
      }
    }
  }

  function adaptFooterStage(template, stage) {
    if (stage !== 'BATX') return;
    for (const path of Object.keys(template).filter(name => /^word\/footer\d+\.xml$/.test(name))) {
      const footer = decodeXml(template[path]);
      for (const text of footer.getElementsByTagNameNS(W, 't')) {
        text.textContent = text.textContent.replace(/\bESO\b/g, 'Batx');
      }
      template[path] = textBytes(new XMLSerializer().serializeToString(footer));
    }
  }

  function applyPageSpacing(doc) {
    for (const margins of doc.getElementsByTagNameNS(W, 'pgMar')) {
      const top = Number(margins.getAttributeNS(W, 'top')) || 1440;
      const header = Number(margins.getAttributeNS(W, 'header')) || 720;
      // Approximately 3.2 cm above the body and 1.5 cm above the header.
      margins.setAttributeNS(W, 'w:top', String(Math.max(top, 1800)));
      margins.setAttributeNS(W, 'w:header', String(Math.max(header, 840)));
    }
  }

  function replacePlaceholders(doc, content, relationships) {
    const body = doc.getElementsByTagNameNS(W, 'body')[0];
    let statsTable = null;
    let groupTable = null;
    let timingTable = null;
    for (const p of children(body, 'p')) {
      const match = p.textContent.match(/^\{\{([\w]+)\}\}$/);
      if (!match) continue;
      const key = match[1];
      const value = content[key];
      if (Array.isArray(value)) {
        const table = p.nextElementSibling;
        if (!table || table.localName !== 'tbl') throw new Error('Falta una taula de la plantilla.');
        const header = children(table, 'tr')[0];
        if (!header) throw new Error('La taula de la plantilla no té cap capçalera.');
        if (key !== 'hores') setTableHeaders(header, content.headers?.[key]);
        if (key === 'grups') {
          // Objectives are explicit in the new table; drop the old repeated
          // threshold introduction from the retained institutional template.
          let previous = p.previousElementSibling;
          while (previous?.localName === 'p'
            && /^(?:S.han establert els següents nivells d.acceptació|Aprovats\s*[≥>=]|Destacats\s*[≥>=])/i.test(previous.textContent.trim())) {
            const earlier = previous.previousElementSibling;
            previous.remove();
            previous = earlier;
          }
        }
        for (const row of children(table, 'tr').slice(1)) row.remove();
        for (const row of value) table.append(dataRow(doc, header, row));
        layoutTable(table, key, pageContentWidth(doc));
        if (key === 'resultats') statsTable = table;
        if (key === 'grups') groupTable = table;
        if (key === 'hores') timingTable = table;
      } else if (key === 'identitat') {
        p.before(identityTable(doc, value));
      } else if (key === 'pi' && content.piLink?.url) {
        const relationshipId = addRelationship(
          relationships,
          R + '/hyperlink',
          content.piLink.url,
          true
        );
        const label = paragraph(doc, content.piLink.text || 'Carpeta de Diversitat del grup', p);
        p.before(label, hyperlinkParagraph(doc, p, content.piLink, relationshipId));
      } else {
        for (const line of String(value ?? '').split(/\r?\n/)) p.before(paragraph(doc, line, p));
      }
      p.remove();
    }
    return {body, statsTable, groupTable, timingTable};
  }

  async function build(content) {
    const template = Object.fromEntries(Object.entries(SeguimentPlantilla).map(([name, value]) => [name, bytes(value)]));
    const doc = decodeXml(template[PATH]);
    const relationships = decodeXml(template[REL_PATH]);
    const contentTypes = decodeXml(template[TYPES_PATH]);
    const {body, statsTable, groupTable, timingTable} = replacePlaceholders(doc, content, relationships);
    normalizeSectionMeasurements(doc);
    adaptFooterStage(template, content.stage);
    ensureDrawingNamespaces(doc);
    const extraFiles = [];

    if (content.chart?.svg && statsTable) {
      ensureDefaultType(contentTypes, 'png', 'image/png');
      const chartBytes = await svgToPng(content.chart.svg);
      const relationshipId = addRelationship(relationships, R + '/image', 'media/seguiment-tendencia.png');
      const imageParagraph = addImageParagraph(
        doc,
        relationshipId,
        'Tendència trimestral. Final del curs: ' + (content.finalSummary || 'pendent.'),
        null
      );
      const caption = paragraph(doc, 'Evolució trimestral del grup', null);
      setProperty(properties(caption, 'pPr'), 'pStyle', {val:'Caption'});
      const finalParagraph = paragraph(doc, content.finalSummary || '', null);
      statsTable.after(caption, imageParagraph);
      if (imageParagraph.nextSibling) body.insertBefore(finalParagraph, imageParagraph.nextSibling);
      else body.append(finalParagraph);
      extraFiles.push(['word/media/seguiment-tendencia.png', chartBytes]);
    }

    const panelImages = [];
    const chartBlocks = [
      {table:timingTable, charts:content.timingCharts, prefix:'seguiment-temporitzacio',
        description:'Hores programades i realitzades de cada unitat; diferències en hores.'},
      {table:groupTable, charts:content.goalCharts, prefix:'seguiment-objectius',
        description:'Resultats finals del grup respecte dels objectius del 70% d’aprovats i del 30% de destacats.',
        statistics:content.finalStatistics}
    ];
    for (const block of chartBlocks) {
      if (!block.table || !block.charts?.length) continue;
      ensureDefaultType(contentTypes, 'png', 'image/png');
      let insertionPoint = block.table;
      for (const [index, chart] of block.charts.entries()) {
        const filename = block.prefix + '-' + (index + 1) + '.png';
        const png = await svgToPng(chart.svg, chart.width, chart.height);
        const relationshipId = addRelationship(relationships, R + '/image', 'media/' + filename);
        const caption = paragraph(doc, chart.caption, null);
        setProperty(properties(caption, 'pPr'), 'pStyle', {val:'Caption'});
        const imageParagraph = addImageParagraph(doc, relationshipId,
          chart.caption + '. ' + block.description,
          null, {...chart, filename});
        insertionPoint.after(caption, imageParagraph);
        insertionPoint = imageParagraph;
        panelImages.push(imageParagraph);
        extraFiles.push(['word/media/' + filename, png]);
      }
      if (block.statistics) {
        const statistics = block.statistics;
        const sections = [
          {key:'coverage', caption:'Cobertura de les dades i estadístiques finals', headers:['Dada','Valor'], rows:statistics.coverage},
          {key:'distribution', caption:'Distribució de les qualificacions finals',
            headers:['Qualificació','Alumnat','Percentatge'], rows:statistics.distribution}
        ];
        for (const section of sections) {
          const caption = paragraph(doc, section.caption, null);
          setProperty(properties(caption, 'pPr'), 'pStyle', {val:'Caption'});
          const table = statisticsTable(doc, section.key, section.headers, section.rows);
          insertionPoint.after(caption, table);
          insertionPoint = table;
        }
        insertionPoint.after(paragraph(doc, statistics.note, null));
      }
    }
    layoutBody(body);
    applyPageSpacing(doc);
    for (const link of doc.getElementsByTagNameNS(W, 'hyperlink')) {
      const label = link.parentNode.previousElementSibling;
      if (label?.localName === 'p') setProperty(properties(label, 'pPr'), 'keepNext');
    }
    // Each chart panel may flow to the next page independently.
    for (const image of panelImages) setProperty(properties(image, 'pPr'), 'keepNext', {val:0});
    if (template['word/settings.xml']) {
      const settings = decodeXml(template['word/settings.xml']);
      setProperty(settings.documentElement, 'updateFields', {val:'true'});
      template['word/settings.xml'] = textBytes(new XMLSerializer().serializeToString(settings));
    }
    const encoder = new XMLSerializer();
    template[PATH] = textBytes(encoder.serializeToString(doc));
    template[REL_PATH] = textBytes(encoder.serializeToString(relationships));
    template[TYPES_PATH] = textBytes(encoder.serializeToString(contentTypes));
    const files = Object.entries(template).concat(extraFiles);
    return new Blob([FitxaProjecte.zip(files)], {
      type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
  }

  return {build};
})();
