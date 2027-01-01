// Baut die App, versieht Dateien mit einer Versionsnummer und schreibt die Offline-Liste
import { build } from 'esbuild'; import { createHash } from 'node:crypto'; import { readFileSync as r, writeFileSync as w, readdirSync } from 'node:fs';
const d = new URL('./', import.meta.url).pathname;
await build({ entryPoints: [d + 'src/app.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: d + 'app.js', logLevel: 'error' });
const a = readdirSync(d + 'a').filter(x => x.includes('.')).map(x => 'a/' + x), fo = readdirSync(d + 'a/f').map(x => 'a/f/' + x), h = createHash('sha1'); for (const f of ['app.js', 'style.css', ...a, ...fo]) h.update(r(d + f)); const v = h.digest('hex').slice(0, 8);
w(d + 'index.html', r(d + 'index.html', 'utf8').replace(/(style\.css|app\.js)(\?v=\w+)?"/g, `$1?v=${v}"`));
w(d + 'sw.js', `const V='camissio-${v}',L=${JSON.stringify(['./', `style.css?v=${v}`, `app.js?v=${v}`, 'manifest.webmanifest', ...a])},F=${JSON.stringify(fo)};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('camissio-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>caches.open(V)).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{}))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(e.request.mode==='navigate'?fetch(e.request).catch(()=>caches.match('./')):caches.match(e.request).then(r=>r||fetch(e.request)))});
`); console.log('Version', v);
