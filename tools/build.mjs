// Builds the game, or a demo, into one self-contained HTML file that runs from file://. For a demo, give its folder and the file to write.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';

const [root = '.', out = 'dist/procurement-wizard.html'] = process.argv.slice(2),
  dir = path.resolve(root === '.' ? 'dist/site' : 'dist/demo');
await build({
  configFile: false,
  root,
  base: './',
  logLevel: 'warn',
  build: { outDir: dir, emptyOutDir: true, assetsInlineLimit: 1e6, modulePreload: false, target: 'es2022' },
});
const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
const html = read('index.html')
  .replace(
    /<script type="module" crossorigin src="\.\/(assets\/[^"]+)"><\/script>/,
    (_, f) => `<script type="module">${read(f).replace(/<\/script/gi, '<\\/script')}</script>`,
  )
  .replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+)"[^>]*>/, (_, f) => `<style>${read(f)}</style>`);
if (/\.\/assets\//.test(html)) throw new Error('unresolved asset reference left in single-file build');
fs.writeFileSync(out, html);
console.log(`single-file build: ${out} (${(html.length / 1024).toFixed(1)} KB)`);
