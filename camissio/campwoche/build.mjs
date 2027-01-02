// Baut die Verbindung der Campwoche und versieht die Dateien mit einer Versionsnummer
import { build } from 'esbuild'; import { createHash } from 'node:crypto'; import { readFileSync as r, writeFileSync as w } from 'node:fs';
const d = new URL('./', import.meta.url).pathname, L = ['bilder.js', 'daten.js', 'regeln.js', 'fx.js', 'netz.js', 'spiel.js'];
await build({ entryPoints: [d + 'src/netz.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: d + 'netz.js', logLevel: 'error' });
w(d + 'index.html', r(d + 'index.html', 'utf8').replace(/src="(\w+\.js)(\?v=\w+)?"/g, (m, f) => L.includes(f) ? `src="${f}?v=${createHash('sha1').update(r(d + f)).digest('hex').slice(0, 8)}"` : m)); console.log('Campwoche gebaut');
