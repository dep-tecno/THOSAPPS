import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { zipSync, strToU8 } from 'fflate';
import { convertWord } from '../word.mjs';
import { openPdf, drawPage, compressPage } from '../pdf.mjs';
import { MAX_FRAME_BYTES } from '../session.mjs';

// Run the shipped browser worker in a separate Node thread. Only bundled
// font requests can succeed, even when the DOCX references a remote image.
if (!isMainThread) {
  globalThis.self = globalThis;
  globalThis.postMessage = (data, transfer) => parentPort.postMessage(data, transfer);
  globalThis.fetch = async path => {
    assert.match(path, /^\.\/(Carlito|Tinos)_\w+\.ttf$/);
    return new Response(await readFile(new URL(path, workerData)));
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
}

function fixture(body) {
  const ns = 'http://schemas.openxmlformats.org';
  const rels = ns + '/officeDocument/2006/relationships';
  const word = ns + '/wordprocessingml/2006/main';
  const square = createCanvas(32, 32);
  const ctx = square.getContext('2d');
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(0, 0, 32, 32);
  const zip = zipSync({
    '[Content_Types].xml': strToU8(`<Types xmlns="${ns}/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Default Extension="png" ContentType="image/png"/>
      <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
    </Types>`),
    '_rels/.rels': strToU8(`<Relationships xmlns="${ns}/package/2006/relationships">
      <Relationship Id="rId1" Type="${rels}/officeDocument" Target="word/document.xml"/>
    </Relationships>`),
    'word/_rels/document.xml.rels': strToU8(`<Relationships xmlns="${ns}/package/2006/relationships">
      <Relationship Id="rId1" Type="${rels}/comments" Target="comments.xml"/>
      <Relationship Id="rId2" Type="${rels}/image" Target="media/square.png"/>
      <Relationship Id="rId3" Type="${rels}/image" TargetMode="External" Target="https://example.invalid/image"/>
    </Relationships>`),
    'word/media/square.png': square.toBuffer('image/png'),
    'word/comments.xml': strToU8(`<w:comments xmlns:w="${word}"><w:comment w:id="0" w:author="Docent">
      <w:p><w:r><w:t>COMENTARI PRIVAT</w:t></w:r></w:p></w:comment></w:comments>`),
    'word/document.xml': strToU8(`<w:document xmlns:w="${word}" xmlns:r="${rels}"
      xmlns:wp="${ns}/drawingml/2006/wordprocessingDrawing" xmlns:a="${ns}/drawingml/2006/main"
      xmlns:pic="${ns}/drawingml/2006/picture"><w:body>${body}
      <w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>`),
  });
  return new File([zip], 'Tecnologia.DOCX');
}

async function textOf(page) {
  return (await page.getTextContent()).items.map(item => item.str).join('');
}

if (isMainThread) {
  const samples = process.env.THOSBOARD_OFFICE97;
  if (samples) test('DOC binari amb salt de pàgina', async t => {
    const file = new Blob([await readFile(join(samples, 'prova.doc'))]);
    const source = openPdf(await convertWord(file, new AbortController().signal));
    t.after(() => source.close());
    const pdf = await source.document;
    assert.equal(pdf.numPages, 2);
    assert.match(await textOf(await pdf.getPage(1)), /Prova DOC/);
    assert.match(await textOf(await pdf.getPage(2)), /Energia/);
  });

  test('DOCX → PDF.js → imatge comprimida de la pàgina actual', async t => {
    const word = fixture(`
      <w:p><w:commentRangeStart w:id="0"/><w:r><w:rPr><w:b/><w:rFonts w:ascii="Calibri"/></w:rPr>
        <w:t>Introducció a l’energia</w:t></w:r><w:commentRangeEnd w:id="0"/>
        <w:r><w:commentReference w:id="0"/></w:r></w:p>
      <w:tbl><w:tblGrid><w:gridCol w:w="4200"/></w:tblGrid><w:tr><w:tc><w:p><w:r>
        <w:t>Potència</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
      <w:p><w:r><w:br w:type="page"/></w:r></w:p>
      <w:p><w:r><w:rPr><w:i/><w:rFonts w:ascii="Times New Roman"/></w:rPr><w:t>Solucions</w:t></w:r></w:p>
      <w:p><w:r><w:drawing><wp:inline><wp:extent cx="914400" cy="914400"/>
        <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>
        <pic:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
        <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="914400" cy="914400"/></a:xfrm>
        <a:prstGeom prst="rect"/></pic:spPr></pic:pic></a:graphicData></a:graphic>
      </wp:inline></w:drawing></w:r></w:p>`);
    const blob = await convertWord(word, new AbortController().signal);
    assert.equal(blob.type, 'application/pdf');
    const source = openPdf(blob);
    t.after(() => source.close());
    const doc = await source.document;
    assert.equal(doc.numPages, 2);
    const pdfText = Buffer.from(await blob.arrayBuffer()).toString('latin1');
    assert.match(pdfText, /Carlito/);
    assert.match(pdfText, /Tinos/);
    const first = await textOf(await doc.getPage(1));
    const second = await doc.getPage(2);
    assert.match(first, /Introducció a l’energia/);
    assert.match(first, /Potència/);
    assert.doesNotMatch(first, /Solucions/);
    assert.match(await textOf(second), /Solucions/);
    assert.doesNotMatch(first + await textOf(second), /PRIVAT/);
    const canvas = createCanvas(1, 1);
    await drawPage(second, canvas).promise;
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    assert.ok(pixels.some((v, i) => i % 4 === 0 && v > 230 && pixels[i + 1] < 30 && pixels[i + 2] < 30));
    const image = await compressPage(canvas);
    assert.match(image.type, /^image\/(webp|jpeg)$/);
    assert.ok(image.size > 0 && image.size <= MAX_FRAME_BYTES);
  });

  test('Un Word llarg es pagina sense salts manuals', async t => {
    const word = fixture('<w:p><w:r><w:t>Paràgraf</w:t></w:r></w:p>'.repeat(120) +
      '<w:p><w:r><w:t>Final</w:t></w:r></w:p>');
    const source = openPdf(await convertWord(word, new AbortController().signal));
    t.after(() => source.close());
    const doc = await source.document;
    assert.ok(doc.numPages > 1);
    assert.match(await textOf(await doc.getPage(doc.numPages)), /Final/);
  });

  test('Word invàlid, capçalera OLE truncada i cancel·lació durant la conversió', async () => {
    const controller = new AbortController();
    await assert.rejects(convertWord(new Blob(['incorrecte']), controller.signal), /docx vàlid/);
    await assert.rejects(convertWord(new Blob([Uint8Array.of(0xd0, 0xcf, 0x11, 0xe0)]), controller.signal), /docx vàlid/);
    const conversion = convertWord(fixture('<w:p/>'), controller.signal);
    controller.abort();
    await assert.rejects(conversion, { name: 'AbortError' });
  });
}
