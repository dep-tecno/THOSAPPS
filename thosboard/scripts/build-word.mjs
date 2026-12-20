import { build } from 'esbuild';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const output = 'vendor/word';
const { metafile } = await build({
  entryPoints: ['word-worker.mjs'],
  // Reamkit 1.38 only exposes the binary reader through its full converter.
  // Bundle just that reader, without the spreadsheet, slides and PDF readers.
  alias: {
    'legacy-doc-reader': fileURLToPath(new URL('word/doc/doc-reader.js', import.meta.resolve('reamkit'))),
  },
  outfile: `${output}/worker.js`,
  bundle: true,
  minify: true,
  // Escape newlines in PDF strings so Git's CRLF conversion cannot change the bytes.
  supported: { 'template-literal': false },
  legalComments: 'inline',
  metafile: true,
});

const notices = [];
const dependencies = new Set(Object.keys(metafile.outputs[`${output}/worker.js`].inputs)
  .map(path => path.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)\//)?.[1]).filter(Boolean));
for (const name of [...dependencies].sort()) {
  // @nodable/entities declares MIT but ships without a separate license file.
  const license = name === '@nodable/entities'
    ? 'MIT · Amit Gupta (https://github.com/nodable/val-parsers)\n' +
      (await readFile('node_modules/fast-xml-parser/LICENSE', 'utf8')).replace(/^[\s\S]*?(?=Permission is hereby)/, '')
    : await readFile(`node_modules/${name}/LICENSE`, 'utf8');
  notices.push(name + '\n' + license.trim());
}

for (const family of ['Carlito', 'Tinos']) {
  const dir = `node_modules/@expo-google-fonts/${family.toLowerCase()}`;
  for (const style of ['400Regular', '700Bold', '400Regular_Italic', '700Bold_Italic']) {
    const file = `${family}_${style}.ttf`;
    await copyFile(`${dir}/${style}/${file}`, `${output}/${file}`);
  }
  notices.push(family + '\n' + (await readFile(`${dir}/LICENSE_FONT`, 'utf8')).trim());
}
await writeFile(`${output}/LICENSES.txt`, notices.join('\n\n').replace(/[ \t]+$/gm, '') + '\n');
