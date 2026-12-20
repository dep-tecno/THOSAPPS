import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const output = 'vendor/pptx';
// Web-PPT 0.8.0 reads binary PPT text colors as shape colors. In a text
// ColorIndexStruct the scheme index is in the high byte (0..7), whereas
// Escher stores it in the low byte. Preserve literal RGB and shape colors.
// https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-ppt/5d6b0509-f3c7-435f-9bf4-6f1fc5f8293c
const pptTextColors = {
  name: 'ppt-text-colors',
  setup(builder) {
    builder.onLoad({ filter: /[\\/]@web-ppt[\\/]core[\\/]dist[\\/]core\.js$/ }, async ({ path }) => {
      const source = await readFile(path, 'utf8');
      const original = 'color:o!==void 0?Xi(o,r.scheme):"rgb(0,0,0)",fonts:i';
      if (source.split(original).length !== 2) throw new Error('Revisa els colors del text PPT en actualitzar Web-PPT.');
      const fixed = original.replace('Xi(o,', 'Xi((o>>>24)<=7 ? 0x08000000 | (o>>>24) : o,');
      return { contents: source.replace(original, fixed) };
    });
  },
};

await build({
  entryPoints: ['pptx-worker.mjs'],
  plugins: [pptTextColors],
  outfile: `${output}/worker.js`,
  bundle: true,
  minify: true,
  supported: { 'template-literal': false },
  legalComments: 'inline',
});

const notices = await Promise.all(['@web-ppt/core', 'fflate'].map(async name =>
  name + '\n' + (await readFile(`node_modules/${name}/LICENSE`, 'utf8')).trim()));
await writeFile(`${output}/LICENSES.txt`, notices.join('\n\n') + '\n');
