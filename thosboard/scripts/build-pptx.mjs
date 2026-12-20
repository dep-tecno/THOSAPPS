import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const output = 'vendor/pptx';
await build({
  entryPoints: ['pptx-worker.mjs'],
  outfile: `${output}/worker.js`,
  bundle: true,
  minify: true,
  supported: { 'template-literal': false },
  legalComments: 'inline',
});

const notices = await Promise.all(['@web-ppt/core', 'fflate'].map(async name =>
  name + '\n' + (await readFile(`node_modules/${name}/LICENSE`, 'utf8')).trim()));
await writeFile(`${output}/LICENSES.txt`, notices.join('\n\n') + '\n');
