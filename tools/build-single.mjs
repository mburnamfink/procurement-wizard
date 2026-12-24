// Inline the Vite build into one self-contained HTML file that runs from file://.
import fs from 'node:fs';
import path from 'node:path';

const dist = 'dist';
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
html = html.replace(
  /<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/g,
  (_, file) => {
    const js = fs.readFileSync(path.join(dist, file), 'utf8').replace(/<\/script/gi, '<\\/script');
    return `<script type="module">\n${js}\n</script>`;
  },
);
html = html.replace(
  /<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g,
  (_, file) => `<style>${fs.readFileSync(path.join(dist, file), 'utf8')}</style>`,
);
if (/src="\.\/assets\//.test(html)) throw new Error('unresolved asset reference left in single-file build');
const out = path.join(dist, 'procurement-wizard.html');
fs.writeFileSync(out, html);
console.log(`single-file build: ${out} (${(html.length / 1024).toFixed(1)} KB)`);
