'use strict';

// Llegeix només les parts necessàries del paquet OOXML. Tot queda en memòria.
const SeguimentExcel = (() => {
  const LIMIT = 32 * 1024 * 1024;
  const decoder = new TextDecoder();
  const elements = (node, name) => [...node.getElementsByTagNameNS('*', name)];

  async function open(file) {
    if (file.size > LIMIT) throw Error('El fitxer Excel supera els 32 MB.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    const view = new DataView(bytes.buffer);
    const u16 = at => view.getUint16(at, true);
    const u32 = at => view.getUint32(at, true);
    let end = bytes.length - 22;
    for (; end >= Math.max(0, bytes.length - 65557); end--) {
      if (u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === bytes.length) break;
    }
    if (end < Math.max(0, bytes.length - 65557) || u16(end + 4) || u16(end + 6)) {
      throw Error('Tria un fitxer .xlsx vàlid i sense contrasenya.');
    }
    const parts = new Map();
    const count = u16(end + 10);
    for (let i = 0, pos = u32(end + 16); i < count; i++) {
      if (pos + 46 > end || u32(pos) !== 0x02014b50) throw Error('El paquet Excel està malmès.');
      const nameLength = u16(pos + 28);
      parts.set(decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLength)), {
        flags:u16(pos + 8), method:u16(pos + 10), compressed:u32(pos + 20),
        size:u32(pos + 24), offset:u32(pos + 42)
      });
      pos += 46 + nameLength + u16(pos + 30) + u16(pos + 32);
    }

    async function xml(path) {
      const part = parts.get(path);
      if (!part || part.size > LIMIT || part.offset + 30 > end || part.flags & 1 || u32(part.offset) !== 0x04034b50) {
        throw Error('No es pot llegir una part del fitxer Excel.');
      }
      const start = part.offset + 30 + u16(part.offset + 26) + u16(part.offset + 28);
      if (start + part.compressed > end) throw Error('El paquet Excel està malmès.');
      let data = bytes.subarray(start, start + part.compressed);
      if (part.method === 8) {
        const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
        data = new Uint8Array(part.size);
        let cursor = 0;
        try {
          while (true) {
            const {done, value} = await reader.read();
            if (done) break;
            if (cursor + value.length > part.size) throw Error('La mida del full no és vàlida.');
            data.set(value, cursor);
            cursor += value.length;
          }
          if (cursor !== part.size) throw Error('El full està incomplet.');
        } finally {
          await reader.cancel();
        }
      } else if (part.method !== 0 || data.length !== part.size) {
        throw Error('La compressió d’aquest Excel no és compatible.');
      }
      const source = decoder.decode(data);
      if (/<!DOCTYPE/i.test(source)) throw Error('El fitxer Excel conté una estructura no admesa.');
      const doc = new DOMParser().parseFromString(source, 'application/xml');
      if (elements(doc, 'parsererror').length) throw Error('El fitxer Excel conté XML no vàlid.');
      return doc;
    }

    const workbook = await xml('xl/workbook.xml');
    const relationships = await xml('xl/_rels/workbook.xml.rels');
    const targets = new Map(elements(relationships, 'Relationship')
      .filter(rel => rel.getAttribute('Type')?.endsWith('/worksheet') && rel.getAttribute('TargetMode') !== 'External')
      .map(rel => [rel.getAttribute('Id'), rel.getAttribute('Target')]));
    const shared = parts.has('xl/sharedStrings.xml') ? elements(await xml('xl/sharedStrings.xml'), 'si').map(stringValue) : [];
    const sheets = elements(workbook, 'sheet').flatMap(sheet => {
      const id = [...sheet.attributes].find(attribute => attribute.localName === 'id')?.value;
      const target = targets.get(id);
      if (!target) return [];
      const path = target.startsWith('/') ? target.slice(1) : 'xl/' + target;
      return [{name:sheet.getAttribute('name'), path}];
    });
    if (!sheets.length) throw Error('El fitxer no conté fulls de càlcul compatibles.');

    async function read(index) {
      const doc = await xml(sheets[index].path);
      return elements(doc, 'row').flatMap(row => {
        const cells = {};
        for (const cell of elements(row, 'c')) {
          const column = cell.getAttribute('r')?.match(/^[A-Z]+/)?.[0];
          if (!column) continue;
          const type = cell.getAttribute('t');
          const raw = elements(cell, 'v')[0]?.textContent ?? '';
          const value = type === 'inlineStr' ? stringValue(cell) : type === 's' && raw !== '' ? shared[Number(raw)] : raw;
          if (value?.trim()) cells[column] = value.trim();
        }
        return Object.keys(cells).length ? [cells] : [];
      });
    }
    return {sheets, read};
  }

  function stringValue(node) {
    return elements(node, 't').filter(run => run.parentElement?.localName !== 'rPh').map(run => run.textContent).join('');
  }
  return {open};
})();
