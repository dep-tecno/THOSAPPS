// THOSsCAN — una pestanya per taula. Scribe.js 0.17.0 (AGPL-3.0).
import ocr from 'scribe.js-ocr/js/objects/ocrObjects.js';
import { LayoutDataColumn, LayoutDataTable } from 'scribe.js-ocr/js/objects/layoutObjects.js';
import { fixXlsxDimensions } from './xlsx-dimensions.js';

async function checkpoint(signal) {
  signal?.throwIfAborted();
  await new Promise(resolve=>setTimeout(resolve,0));
  signal?.throwIfAborted();
}
function richCell(words) {
  const lines=[];
  for(const word of [...words].sort((a,b)=>a.bbox.top-b.bbox.top||a.bbox.left-b.bbox.left)) {
    let line=lines.find(line=>Math.min(line.bottom,word.bbox.bottom)-Math.max(line.top,word.bbox.top)
      >Math.min(line.bottom-line.top,word.bbox.bottom-word.bbox.top)*0.5);
    if(!line){line={top:word.bbox.top,bottom:word.bbox.bottom,words:[]};lines.push(line);}
    line.words.push(word);
  }
  const runs=[];
  lines.forEach((line,li)=>{
    line.words.sort((a,b)=>a.bbox.left-b.bbox.left);
    line.words.forEach((word,wi)=>{
      const segments=ocr.getWordStyleSegments(word)||[{start:0,end:word.text.length,style:word.style}];
      segments.forEach((seg,si)=>runs.push({
        text:(!si?(wi?' ':li?'\n':''):'')+word.text.slice(seg.start,seg.end),style:{...seg.style},
      }));
    });
  });
  return {text:runs.map(run=>run.text).join(''),runs};
}
const normalizeRow=row=>row.map(cell=>cell.text.replace(/\s+/g,' ').trim().toLowerCase()).join('\u001f');

function excelRowHeight(row) {
  let height = 15;
  for (const cell of row) {
    if (!cell.text) continue;
    const fontSize = cell.runs.reduce((largest, run) => {
      const size = run.style.size ? Math.min(36, Math.max(6, run.style.size * 72 / 300)) : 11;
      return Math.max(largest, size);
    }, 11);
    const lines = cell.text.split('\n').length;
    height = Math.max(height, 2 + Math.ceil(fontSize * 1.25 * lines));
  }
  return Math.min(409, height);
}

function gridRowBounds(table, shapes) {
  if (table.detectionMethod !== 'grid-strong' || !shapes?.paths?.length) return table.rowBounds;
  const {left, top} = table.boxes[0].coords;
  const {right, bottom} = table.boxes.at(-1).coords;
  const width = right - left;
  const edgeTolerance = Math.max(2, width * 0.005);
  const rules = [];
  for (const path of shapes.paths) {
    for (const site of path.sites ?? []) {
      const thickness = site.bottom - site.top;
      const center = (site.bottom + site.top) / 2;
      // Accept only rules spanning the whole table, including both outer edges.
      if (Math.abs(site.left - left) > edgeTolerance || Math.abs(site.right - right) > edgeTolerance ||
          thickness > edgeTolerance || center < top - edgeTolerance || center > bottom + edgeTolerance) continue;
      rules.push(center);
    }
  }
  rules.sort((a, b) => a - b);
  // PDF generators can paint the same rule more than once.
  const edges = rules.filter((rule, index) => index === 0 || rule - rules[index - 1] > 2);
  if (edges.length < 3 || Math.abs(edges[0] - top) > edgeTolerance ||
      Math.abs(edges.at(-1) - bottom) > edgeTolerance) return table.rowBounds;
  return edges.slice(1);
}

function findSparseGridContinuation(page, shapes, template, pageLayout) {
  const templateBoxes = [...template.boxes].sort((a, b) => a.coords.left - b.coords.left);
  const internalEdges = templateBoxes.slice(0, -1).map(box => box.coords.right);
  const width = templateBoxes.at(-1).coords.right - templateBoxes[0].coords.left;
  const edgeTolerance = Math.max(12, width * 0.005);
  const verticalSites = (shapes?.paths ?? []).flatMap(path => path.sites ?? [])
    .filter(site => site.bottom - site.top > 30 && site.right - site.left <= 8);

  const alignedVerticals = internalEdges.map(edge => verticalSites
    .filter(site => Math.abs((site.left + site.right) / 2 - edge) <= edgeTolerance));
  if (alignedVerticals.some(sites => !sites.length)) return null;

  const gridTop = Math.max(...alignedVerticals.map(sites => Math.min(...sites.map(site => site.top))));
  const gridBottom = Math.min(...alignedVerticals.map(sites => Math.max(...sites.map(site => site.bottom))));
  if (gridBottom - gridTop < 50) return null;

  const horizontalSites = (shapes?.paths ?? []).flatMap(path => path.sites ?? [])
    .filter(site => site.right - site.left > width * 0.2 && site.bottom - site.top <= 8 &&
      (site.top + site.bottom) / 2 >= gridTop - 8 && (site.top + site.bottom) / 2 <= gridBottom + 8)
    .sort((a, b) => (a.top + a.bottom) - (b.top + b.bottom));
  const rules = [];
  for (const site of horizontalSites) {
    const y = (site.top + site.bottom) / 2;
    const prior = rules.at(-1);
    if (prior && y - prior.y <= 8) {
      prior.intervals.push([site.left, site.right]);
    } else {
      rules.push({y, intervals: [[site.left, site.right]]});
    }
  }

  const fullRules = rules.filter(rule => {
    const intervals = rule.intervals.map(([left, right]) => [Math.max(left, templateBoxes[0].coords.left - edgeTolerance),
      Math.min(right, templateBoxes.at(-1).coords.right + edgeTolerance)]).filter(([left, right]) => right > left)
      .sort((a, b) => a[0] - b[0]);
    let covered = 0;
    let rightmost = -Infinity;
    for (const [left, right] of intervals) {
      covered += Math.max(0, right - Math.max(left, rightmost));
      rightmost = Math.max(rightmost, right);
    }
    return covered >= width * 0.85;
  }).map(rule => ({
    y: rule.y,
    left: Math.min(...rule.intervals.map(interval => interval[0])),
    right: Math.max(...rule.intervals.map(interval => interval[1])),
  }));
  if (fullRules.length < 3) return null;

  const tableLeft = Math.min(...fullRules.map(rule => rule.left));
  const tableRight = Math.max(...fullRules.map(rule => rule.right));
  const gridEdges = [tableLeft];
  for (let index = 0; index < internalEdges.length; index++) {
    const matchingSites = alignedVerticals[index];
    gridEdges.push(matchingSites.reduce((sum, site) => sum + (site.left + site.right) / 2, 0) / matchingSites.length);
  }
  gridEdges.push(tableRight);

  const table = new LayoutDataTable(pageLayout);
  table.detectionMethod = 'grid-strong';
  table.continuesPrev = true;
  table.headerRows = 0;
  table.rowBounds = fullRules.slice(1).map(rule => rule.y);
  table.skipLeadingRows = 1;
  for (let index = 0; index < gridEdges.length - 1; index++) {
    table.boxes.push(new LayoutDataColumn({
      left: gridEdges[index],
      top: fullRules[0].y,
      right: gridEdges[index + 1],
      bottom: fullRules.at(-1).y,
    }, table));
  }
  return table;
}

export async function exportExcelTables(doc,scribe,{signal,onProgress}={}) {
  await checkpoint(signal);
  const layoutPages=doc.layoutDataTables.pages.map(page => page ? {...page,tables:[...page.tables]} : page);
  for(let n=1;n<layoutPages.length;n++) {
    if(!layoutPages[n]) continue;
    const previousPage=layoutPages[n-1];
    const previousTable=[...(previousPage?.tables ?? [])].reverse().find(table=>table.boxes.length>=10);
    if(!previousTable) continue;
    if(layoutPages[n].tables.some(table=>table.boxes.length===previousTable.boxes.length)) continue;
    const continuation=findSparseGridContinuation(doc.ocr.active[n],doc.fillShapes?.pages[n],
      previousTable,layoutPages[n]);
    if(continuation) layoutPages[n].tables.push(continuation);
  }
  const chains=scribe.tableChains(layoutPages);
  const sheets=[];
  for(let i=0;i<chains.length;i++) {
    await checkpoint(signal);
    const chain=chains[i],rows=[];
    const headerRows=Math.max(0,chain[0].table.headerRows??1);
    for(const {table,n} of chain) {
      await checkpoint(signal);
      const page=doc.ocr.active[n];
      if(!page||!table.boxes.length)continue;
      const rowBounds=gridRowBounds(table,doc.fillShapes?.pages[n]);
      const extracted=scribe.utils.extractSingleTableContent(page,table.boxes,rowBounds);
      let fragment=extracted.rowWordArr.map(row=>row.map(richCell));
      if(table.skipLeadingRows)fragment=fragment.slice(table.skipLeadingRows);
      // Only Scribe-linked continuation fragments may share/deduplicate headers.
      if(rows.length&&headerRows&&fragment.length>=headerRows&&rows.length>=headerRows) {
        const header=rows.slice(0,headerRows).map(normalizeRow);
        if(header.join('').length>=6&&fragment.slice(0,headerRows).every((row,h)=>normalizeRow(row)===header[h]))fragment=fragment.slice(headerRows);
      }
      rows.push(...fragment);
    }
    if(rows.some(row=>row.some(cell=>cell.text.trim())))sheets.push({
      name:`Taula ${sheets.length+1}`,rows,columnWidths:'auto',
      tableRanges:[{start:0,rowCount:rows.length,headerRows:Math.min(headerRows,rows.length),grid:true}],
    });
    onProgress?.({stage:'tables',completed:i+1,total:chains.length});
  }
  if(!sheets.length)throw new Error('No s’ha detectat cap taula. Desmarca «Una taula per pestanya» per provar la conversió habitual.');
  signal?.throwIfAborted();
  onProgress?.({stage:'packaging',total:sheets.length});
  signal?.throwIfAborted();
  const bytes=await scribe.utils.writeXlsxFromSheets(sheets);
  return fixXlsxDimensions(bytes, { signal, rowHeights: sheets.map(sheet => sheet.rows.map(excelRowHeight)) });
}
