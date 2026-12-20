import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveObjectURL } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createCanvas, Image, loadImage } from '@napi-rs/canvas';
import { zipSync, strToU8 } from 'fflate';
import { moveSlide, openPowerPoint } from '../pptx.mjs';
import { compressPage } from '../page-image.mjs';
import { MAX_FRAME_BYTES } from '../session.mjs';

// Use the built worker, a real SVG decoder and the classroom image encoder.
if (!isMainThread) {
  globalThis.self = globalThis;
  globalThis.postMessage = data => parentPort.postMessage(data);
  globalThis.OffscreenCanvas = class { constructor() { return createCanvas(1, 1); } };
  const fetchBlob = globalThis.fetch;
  globalThis.fetch = async url => {
    assert.ok(url.startsWith('blob:'));
    const response = await fetchBlob(url);
    const blob = await response.blob();
    return { ok: response.ok, blob: () => blob.arrayBuffer() };
  };
  globalThis.FileReaderSync = class {
    readAsDataURL(bytes) { return 'data:image/png;base64,' + Buffer.from(bytes).toString('base64'); }
  };
  await import(workerData);
  parentPort.on('message', data => self.onmessage({ data }));
} else {
  globalThis.Worker = class extends Worker {
    constructor(url) {
      super(new URL(import.meta.url), { workerData: url.href });
      this.on('message', data => this.onmessage({ data }));
      this.on('error', error => this.onerror(error));
    }
  };
  globalThis.document = { createElement: () => createCanvas(1, 1) };
  globalThis.Image = class extends Image {
    set src(url) {
      resolveObjectURL(url).arrayBuffer().then(data => { super.src = Buffer.from(data); });
    }
  };
}

const ns = 'http://schemas.openxmlformats.org';
const rel = ns + '/officeDocument/2006/relationships';
function relationships(items) {
  return `<Relationships xmlns="${ns}/package/2006/relationships">${items.map(([type, target], i) =>
    `<Relationship Id="rId${i + 1}" Type="${rel}/${type}" Target="${target}"/>`).join('')}</Relationships>`;
}

function box(id, y, ...lines) {
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Box${id}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
    <p:spPr><a:xfrm><a:off x="360000" y="${y}"/><a:ext cx="6000000" cy="1800000"/></a:xfrm>
    <a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/>
    ${lines.map(t => `<a:p><a:r><a:rPr sz="2400"/><a:t>${t}</a:t></a:r></a:p>`).join('')}
    </p:txBody></p:sp>`;
}

function slide(elements, effects = [], hidden = false) {
  const timing = effects.map(([id, kind, paragraph, trigger = 'clickEffect'], i) => `
    <p:par><p:cTn id="${3 + 2*i}" presetClass="${kind}" presetID="1" nodeType="${trigger}" fill="hold">
    <p:childTnLst><p:animEffect transition="${kind === 'entr' ? 'in' : 'out'}" filter="fade">
    <p:cBhvr><p:cTn id="${4 + 2*i}" dur="350"/><p:tgtEl><p:spTgt spid="${id}">
    ${paragraph === undefined ? '' : `<p:txEl><p:pRg st="${paragraph}" end="${paragraph}"/></p:txEl>`}
    </p:spTgt></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>`).join('');
  return `<p:sld xmlns:p="${ns}/presentationml/2006/main" xmlns:a="${ns}/drawingml/2006/main"
    xmlns:r="${rel}" show="${hidden ? 0 : 1}"><p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>
    ${elements}</p:spTree></p:cSld><p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" nodeType="tmRoot">
    <p:childTnLst><p:seq><p:cTn id="2" nodeType="mainSeq"><p:childTnLst>${timing}</p:childTnLst>
    </p:cTn></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing></p:sld>`;
}

function fixture(slides, assets = {}) {
  const files = {
    '[Content_Types].xml': strToU8(`<Types xmlns="${ns}/package/2006/content-types">
      <Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
      ${slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('')}
    </Types>`),
    '_rels/.rels': strToU8(relationships([['officeDocument','ppt/presentation.xml']])),
    'ppt/presentation.xml': strToU8(`<p:presentation xmlns:p="${ns}/presentationml/2006/main" xmlns:r="${rel}">
      <p:sldIdLst>${slides.map((_,i) => `<p:sldId id="${256+i}" r:id="rId${1+i}"/>`).join('')}</p:sldIdLst>
      <p:sldSz cx="9144000" cy="6858000"/></p:presentation>`),
    'ppt/_rels/presentation.xml.rels': strToU8(relationships(slides.map((_,i) => ['slide',`slides/slide${i+1}.xml`]))),
    ...assets,
  };
  slides.forEach((s,i) => { files[`ppt/slides/slide${i+1}.xml`] = strToU8(s); });
  return new File([zipSync(files)], 'Energia.PPTX');
}

// Count distinct lines of text in the decoded image students would receive.
async function lines(canvas) {
  const image = await compressPage(canvas);
  assert.ok(image.size > 0 && image.size <= MAX_FRAME_BYTES);
  assert.match(image.type, /^image\/(webp|jpeg)$/);
  const ctx = createCanvas(960, 720).getContext('2d');
  ctx.drawImage(await loadImage(Buffer.from(await image.arrayBuffer())), 0, 0, 960, 720);
  const pixels = ctx.getImageData(0, 0, 960, 720).data;
  const rows = [];
  let last = -10;
  for (let y = 0; y < 720; y++) {
    for (let x = 0; x < 960; x++) {
      if (pixels[4 * (y * 960 + x)] >= 140) continue;
      if (y - last > 6) rows.push(y);
      last = y;
      break;
    }
  }
  return rows;
}

if (isMainThread) {
  const samples = process.env.THOSBOARD_OFFICE97;
  if (samples) test('PPT binari amb text del tema i resposta al primer clic', async t => {
    const file = new Blob([await readFile(join(samples, 'prova.ppt'))]);
    const { deck, first } = await openPowerPoint(file, new AbortController().signal);
    t.after(deck.close);
    assert.deepEqual(deck.clicks, [1, 0]);
    const initial = await lines(first);
    assert.equal(initial.length, 1);
    const revealed = await lines(await deck.draw(1, 1));
    assert.equal(revealed.length, 2);
    assert.equal((await lines(await deck.draw(2, 0))).length, 1);
    assert.deepEqual(await lines(await deck.draw(1, 1)), revealed);
    assert.deepEqual(await lines(await deck.draw(1, 0)), initial);
  });

  test('Passos, grups, desaparicions, llistes, diapositives ocultes i marxa enrere', async t => {
    const title = box(2, 200000, 'Circuit');
    const file = fixture([
      slide(title + box(3, 1800000, 'Pila') + box(4, 3400000, 'Cable') + box(5, 4600000, 'Bombeta'),
        [[2,'entr',undefined,'afterEffect'], [3,'entr'], [4,'entr'], [5,'entr',undefined,'withEffect'], [3,'exit']]),
      slide(box(2, 200000, 'Solucions'), [], true),
      slide(title + box(3, 1800000, 'Primera', 'Segona'), [[3,'entr',0], [3,'entr',1]]),
      slide(title),
    ]);
    const { deck, first } = await openPowerPoint(file, new AbortController().signal);
    t.after(deck.close);
    assert.deepEqual(deck.clicks, [3, 2, 0]);
    assert.equal((await lines(first)).length, 1);
    let position = [1, 0];
    assert.equal(moveSlide(deck.clicks, ...position, -1), undefined);
    const frames = [];
    for (const [page, step, count] of [[1,1,2], [1,2,4], [1,3,3], [2,0,1], [2,1,2], [2,2,3], [3,0,1]]) {
      position = moveSlide(deck.clicks, ...position, 1);
      assert.deepEqual(position, [page, step]);
      const rows = await lines(await deck.draw(...position));
      assert.equal(rows.length, count, `Diapositiva ${page}, pas ${step}`);
      frames.push(rows);
    }
    assert.equal(moveSlide(deck.clicks, ...position, 1), undefined);
    for (const rows of frames.reverse().slice(1)) {
      position = moveSlide(deck.clicks, ...position, -1);
      assert.deepEqual(await lines(await deck.draw(...position)), rows);
    }
  });

  test('Imatge incrustada i efecte després de l’anterior apareixen amb el mateix clic', async t => {
    const square = createCanvas(40,40);
    square.getContext('2d').fillRect(0,0,40,40);
    const picture = `<p:pic><p:nvPicPr><p:cNvPr id="4" name="Pila"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
      <p:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
      <p:spPr><a:xfrm><a:off x="360000" y="3500000"/><a:ext cx="900000" cy="900000"/></a:xfrm>
      <a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
    const file = fixture([slide(box(2, 200000, 'Circuit') + box(3, 1800000, 'Pila') + picture,
      [[3, 'entr'], [4, 'entr', undefined, 'afterEffect']])], {
      'ppt/slides/_rels/slide1.xml.rels': strToU8(relationships([['image','../media/pila.png']])),
      'ppt/media/pila.png': square.toBuffer('image/png'),
    });
    const { deck, first } = await openPowerPoint(file, new AbortController().signal);
    t.after(deck.close);
    assert.deepEqual(deck.clicks, [1]);
    assert.equal((await lines(first)).length, 1);
    const frame = await deck.draw(1,1);
    assert.equal((await lines(frame)).length, 3);
    const pixel = frame.getContext('2d').getImageData(frame.width * .08, frame.height * .57, 1, 1).data;
    assert.equal(pixel[0], 0);
  });

  test('PowerPoint malmès, capçalera OLE truncada, diapositives ocultes i cancel·lació', async () => {
    const controller = new AbortController();
    await assert.rejects(openPowerPoint(new Blob(['bad']), controller.signal), /pptx vàlid/);
    await assert.rejects(openPowerPoint(new Blob([Uint8Array.of(0xd0,0xcf)]), controller.signal), /pptx vàlid/);
    await assert.rejects(openPowerPoint(fixture([slide('', [], true)]), controller.signal), /cap diapositiva/);
    const opening = openPowerPoint(fixture([slide('')]), controller.signal);
    controller.abort();
    await assert.rejects(opening, { name: 'AbortError' });
  });
}
