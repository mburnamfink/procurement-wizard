// Build the spiral prototype, the current version, into one self-contained HTML file.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';

const dir = path.resolve('dist/spiral');
await build({
  root: path.resolve('prototype/spiral'),
  configFile: false,
  base: './',
  logLevel: 'warn',
  build: { outDir: dir, emptyOutDir: true, assetsInlineLimit: 1e6, modulePreload: false, target: 'es2022' },
});
const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
const html = read('index.html')
  .replace(/<script type="module" crossorigin src="\.\/(assets\/[^"]+)"><\/script>/, (_, f) => `<script type="module">${read(f).replace(/<\/script/gi, '<\\/script')}</script>`)
  .replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+)"[^>]*>/, (_, f) => `<style>${read(f)}</style>`);
if (/\.\/assets\//.test(html)) throw new Error('unresolved asset reference left in single-file build');
fs.writeFileSync('dist/spiral-prototype.html', html);
console.log(`single-file build: dist/spiral-prototype.html (${(html.length / 1024).toFixed(1)} KB)`);
