import { docxReader, FontRegistry, isEncryptedPackage, renderStyledPdf } from 'reamkit';
import { docReader } from 'legacy-doc-reader';

async function loadFamily(name) {
  const faces = ['400Regular', '700Bold', '400Regular_Italic', '700Bold_Italic'];
  const [regular, bold, italic, boldItalic] = await Promise.all(faces.map(async face => {
    const response = await fetch(`./${name}_${face}.ttf`);
    if (!response.ok) throw new Error('font');
    return new Uint8Array(await response.arrayBuffer());
  }));
  return FontRegistry.fromBytes({ regular, bold, italic, boldItalic });
}

self.onmessage = async ({ data: file }) => {
  let error = 'invalid';
  try {
    // Same compressed package limit as Reamkit's OPC reader, before allocating the buffer.
    if (file.size > 128 * 1024 * 1024) return self.postMessage({ error: 'size' });
    const bytes = new Uint8Array(await file.arrayBuffer());
    // A binary Word file and an encrypted DOCX both use an OLE container.
    const reader = docxReader.sniff(bytes) ? docxReader : docReader;
    if (reader === docReader && !docReader.sniff(bytes)) {
      return self.postMessage({ error: isEncryptedPackage(bytes) ? 'protected' : 'invalid' });
    }
    const { doc, losses } = reader.read(bytes);
    if (reader === docReader && losses.some(loss => loss.feature === 'text' && loss.severity === 'dropped')) {
      return self.postMessage({ error: 'protected' });
    }

    error = 'fonts';
    const [sans, serif] = await Promise.all([loadFamily('Carlito'), loadFamily('Tinos')]);
    error = 'layout';
    // The reader has already applied styles and numbering. Keep the sections,
    // pictures, headers and notes, but omit review comments and file metadata.
    const { body, styles, numbering, info, comments, ...layout } = doc;
    const pdf = renderStyledPdf(body, {
      ...layout,
      styles: { defaultRunProperties: {}, defaultParagraphProperties: {}, styles: new Map() },
      layoutProfile: 'word',
      registry: sans,
      // Reamkit falls back to the first family for unrecognised fonts.
      registriesByFamily: new Map([['carlito', sans], ['tinos', serif], ['caladea', serif]]),
    });
    self.postMessage({ pdf }, [pdf.buffer]);
  } catch (cause) {
    if (cause.message?.startsWith('OPC archive')) error = 'size';
    self.postMessage({ error });
  }
};
