// Hängt eine Prüfsumme an app.js und style.css, damit Handys nach Updates nie alte Dateien zeigen.
import { readFileSync, writeFileSync } from 'fs'; import { createHash } from 'crypto';
let h = readFileSync('index.html', 'utf8');
for (const f of ['app.js', 'style.css']) h = h.replace(new RegExp(f.replace('.', '\\.') + '(\\?v=\\w+)?"'), f + '?v=' + createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8) + '"');
writeFileSync('index.html', h);
