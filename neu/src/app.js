import qrcode from 'qrcode-generator';
import { net, openGroup, deriveUser, setUser, guest, put, all, store, randomCode, tail, wipe, okCode } from './net.js';
import { ALL, idx, item } from './lists.js';
import * as W from '../../src/wolf.js';
import * as F from '../../src/face.js';
import { IC } from '../../src/icons.js';
import * as T from './texte.js';
const NAME = 'Bunte Runde'; // Arbeitstitel
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const ui = { screen: 'start', tab: 'spiele', sheet: null, err: '', busy: false, draft: {}, code: '', tv: false, lastR: null, art: [], col: 0, wid: 0, fresh: null, sel: [], hist: [], cast: false };

/* ---------- gemeinsamer Zustand ---------- */
const G0 = { rev: 0, r: '', game: 'home', phase: '', host: '', d: {}, scores: {}, used: {}, reveal: false };
function G() { let b = G0; for (const x of all('g')) if (x.v.rev > b.rev || (x.v.rev === b.rev && (x.v.ts || 0) > (b.ts || 0))) b = x.v; return b; }
// Einstellungen der Gruppe: nur die Leitung darf sie ändern
const S0 = { name: '', age: 'teens', event: 'normal', off: [], pray: true, miss: true, only: false, extra: [], kicked: [], round: 0 };
const S = () => ({ ...S0, ...(all('s')[0]?.v || {}) });
const isLead = () => !ui.tv && !!net.pk && all('s')[0]?.pk === net.pk;
const setS = fn => { const s = structuredClone(S()); fn(s); return put('s', s); };
const it = (name, i) => item(name, i, S());
const everyone = () => [...all('p').filter(x => x.v.name).map(x => ({ pk: x.pk, ...x.v })), ...S().extra.map(x => ({ pk: x.id, name: x.name, missions: [], x: 1 }))];
const players = () => { const k = S().kicked; return everyone().filter(p => !k.includes(p.pk)).sort((a, b) => a.name.localeCompare(b.name)); };
const real = () => players().filter(p => !p.x); // mit eigenem Handy
const P = pk => everyone().find(p => p.pk === pk) || { name: 'Jemand', face: '❔', missions: [] };
const me = () => all('p').find(x => x.pk === net.pk && x.v.name)?.v;
const known = () => !!all('s')[0];
const may = () => !S().only || isLead(); // Wer darf Spiele starten?
const silv = () => S().event === 'silvester';
const mark = () => silv() ? '<span data-mini></span>' : `<span>${esc(S().name)}</span>`;
const isHost = () => !ui.tv && G().host === net.pk;
function setG(fn) { const g = structuredClone(G()); if (fn(g) === false) return; g.rev++; g.ts = Date.now(); return put('g', g); }
const setMe = fn => { const m = structuredClone(me()); fn(m); const r = put('p', m); remember(); return r; };
// Eigenen Stand auf dem Handy merken, falls beim Neuladen das Netz schwach ist.
const remember = () => { const x = all('p').find(y => y.pk === net.pk); if (x) ls.set('show:' + ui.code, { sk: [...net.sk], pk: net.pk, p: x.v, at: x.at, ...(isLead() ? { s: S() } : {}) }); };
const key = (g = G()) => g.r + '/' + g.phase + (g.d.i ?? '');
const answer = v => put('a', { k: key(), v });
function answers() { const k = key(), o = {}; const act = real().map(p => p.pk); for (const a of all('a')) if (a.v.k === k && act.includes(a.pk)) o[a.pk] = a.v.v; return o; }
const mine = () => answers()[net.pk];
function draw(g, name) { const ok = idx(name, S()); let u = g.used[name] || [], free = ok.filter(i => !u.includes(i)); if (!free.length) { u = []; free = ok; } const i = pick(free); g.used[name] = [...u, i]; return i; }
const add = (g, pk, n) => { g.scores[pk] = (g.scores[pk] || 0) + n; };
const tally = (o) => { const c = {}; Object.values(o).forEach(v => c[v] = (c[v] || 0) + 1); return c; };
// Jede Etappe bringt 1 Punkt, die komplette Mission 5 extra.
const goal = m => ALL.mission[m.i][0], full = m => (m.c || 0) >= goal(m);
const mPts = m => !m.p || m.s === 'swap' ? 0 : (m.c || 0) + (full(m) ? 5 : 0);
function missionScore(pk) {
  let s = 0;
  for (const p of players()) for (const m of p.missions || []) { if (p.pk === pk) s += mPts(m); if (m.p && m.s === 'caught' && m.by === pk) s += 3; }
  return s;
}

/* ---------- Bausteine ---------- */
// Überschrift aus ausgeschnittenen Buchstaben
const cut = t => { const w = t.split(' '), l = Math.max(...w.map(x => x.length)); let i = 0; return `<span class="cut" style="--l:${l}" aria-label="${t}">${w.map(x => `<span aria-hidden="true">${[...x].map(c => `<i class="k${i++ % 5}">${c}</i>`).join('')}</span>`).join(' ')}</span>`; };
const ICON = { wolf: 'wolf', wer: 'hand', werwars: 'war', karaoke: 'bild', bluff: 'buch', maulwurf: 'maul', stuhl: 'stuhl', bombe: 'bombe', rad: 'rad', finale: 'uhr', tabu: 'tabu', mime: 'mime', nie: 'nie', fragen: 'fragen' };
const icon = k => `<svg class="ic" viewBox="-4 -4 108 108" aria-hidden="true">${IC[ICON[k]]}</svg>`;
const artOf = pk => { const d = all('f').find(x => x.pk === pk)?.v.d; return F.valid(d) ? d : null; };
const face = p => { const d = p.pk && artOf(p.pk); return d ? `<i class="pic1"><img src="${F.url(d)}" alt=""></i>` : `<i>${esc(p.face || (p.name || '?')[0])}</i>`; };
const who = (p, extra = '') => `<span class="who">${face(p)}<b>${esc(p.name)}</b>${extra}</span>`;
const btn = (label, a, v = '', cls = '') => `<button class="btn ${cls}" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const choose = (list, sel, dis = {}) => `<div class="grid">${list.map(p => `<button class="pickp ${sel === p.pk ? 'on' : ''}" data-a="ans" data-v="${p.pk}" aria-pressed="${sel === p.pk}" ${dis[p.pk] ? 'disabled' : ''}>${face(p)}${esc(p.name)}</button>`).join('')}</div>`;
function waiting(ids = real().map(p => p.pk)) {
  ids = ids.filter(i => !P(i).x);
  const a = answers(), miss = ids.filter(i => !(i in a));
  return `<p class="wait">${miss.length ? `${ids.length - miss.length} von ${ids.length} fertig. Es fehlen: ${miss.map(i => esc(P(i).name)).join(', ')}` : 'Alle sind fertig!'}</p>`;
}
const ctl = (...b) => ui.tv ? '' : isHost() ? `<div class="ctl">${b.join('')}${b.join('').includes('data-a="home"') ? '' : '<button class="link" data-a="home">Spiel abbrechen</button>'}</div>` : `<p class="lead">${esc(P(G().host).name)} leitet diese Runde. ${may() ? '<button class="link" data-a="takeover">Übernehmen</button>' : ''}</p>`;
const again = (l = 'Nächste Runde') => ctl(btn(l, 'next', '', 'main'), G().game === 'wolf' ? btn('Zurück zu den Spielen', 'home', '', 'ghost') : btn('Spiel beenden und Sieger küren', 'champ', '', 'ghost'));
const voteBar = (label, n, max, win) => `<div class="vb ${win ? 'win' : ''}"><span>${label}</span><em style="--w:${max ? n / max * 100 : 0}%"></em><b>${n}</b></div>`;
const hold = (inner, label = 'Gedrückt halten zum Anschauen') => `<div class="hold" data-hold tabindex="0" role="button" aria-label="${label}"><div class="cover">${cut('GEHEIM')}<span>${label}</span></div><div class="secret">${inner}</div></div>`;
const area = (id, ph, max = 90) => `<textarea data-d="${id}" maxlength="${max}" rows="2" placeholder="${ph}" aria-label="${ph}">${esc(ui.draft[id] || '')}</textarea>`;
const audience = x => real().filter(p => p.pk !== x).map(p => p.pk);

/* ---------- Folien ---------- */
function folie(f) {
  let b = '';
  if (f.k === 'bar') b = `<div class="bars">${f.d.map(([l, v]) => `<div><em style="height:${v}%"></em><span>${l}</span></div>`).join('')}</div>`;
  if (f.k === 'pie') { let a = 0; const cs = ['#e4312b', '#ffc21a', '#0b8074']; b = `<div class="pie"><i style="background:conic-gradient(${f.d.map(([, v], i) => { const s = a; a += v; return `${cs[i]} ${s}% ${a}%`; }).join(',')})"></i><ul>${f.d.map(([l, v], i) => `<li><u style="background:${cs[i]}"></u>${l} (${v} %)</li>`).join('')}</ul></div>`; }
  if (f.k === 'line') b = `<div class="linec"><svg viewBox="0 0 200 100" role="img" aria-label="${f.t}"><path d="M10 4V92H196" fill="none" stroke="#1b1840" stroke-width="2"/><polyline points="${f.p.map((v, i) => `${16 + i * 34},${90 - v * .85}`).join(' ')}" fill="none" stroke="#e4312b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg><p>${f.y} ↑ &nbsp; ${f.x} →</p></div>`;
  if (f.k === 'num') b = `<div class="num"><b>${f.n}</b><span>${f.s}</span></div>`;
  if (f.k === 'quote') return `<div class="slide q"><h3>${f.t}</h3><span>${f.s}</span></div>`;
  if (f.k === 'list') b = `<ol>${f.d.map(x => `<li>${x}</li>`).join('')}</ol>`;
  if (f.k === 'pair') b = `<div class="pair"><i>${f.a}</i><i>${f.b}</i></div>`;
  if (f.k === 'pic') b = `<div class="pic">${f.e}</div>`;
  if (f.k === 'flow') b = `<div class="flow">${f.d.map(x => `<span>${x}</span>`).join('<b>→</b>')}</div>`;
  return `<div class="slide"><h3>${f.t}</h3>${b}</div>`;
}

/* ---------- Wolf im Schafspelz ---------- */
const wasRole = (d, p) => R[d.role[p]].n + (d.turned === p ? ' (übergelaufener Verräter)' : '');
const mayorTag = (d, p) => d.mayor === p ? '<small>🎖️ Bürgermeister</small>' : '';
const R = W.ROLLEN, nm = p => esc(P(p).name), names = a => a.map(nm).join(' und ');
const holder = (d, r) => W.alive(d).filter(p => d.role[p] === r);
// Anleitung für den Erzähler: say = laut vorlesen, todo = nur für ihn, n = Anzahl Personen antippen
const roleTag = id => `${R[id].e} ${R[id].n}`;
const STEP = {
  schlaf: d => ({ t: d.round === 1 ? 'Die erste Nacht' : `Nacht ${d.round}`, say: 'Es wird Nacht in Bethanien. Die ganze Herde schläft ein. Alle schließen die Augen.', todo: 'Warte, bis wirklich alle die Augen zuhaben.' }),
  jonathan: d => ({ t: 'Friedensstifter', role: 'jonathan', say: 'Friedensstifter, wach auf. Zeig mir zwei Leute, die einen Bund der Freundschaft schließen.', todo: 'Tipp die beiden an, auf die er zeigt. Er darf auch sich selbst nehmen. Der Friedensstifter ist nur heute Nacht dran.', n: 2, from: W.alive(d), end: 'Friedensstifter, schließ die Augen.' }),
  bund: d => ({ t: 'Die Bundesfreunde', say: 'Ich gehe jetzt herum und tippe die beiden Bundesfreunde an. Öffnet kurz die Augen, schaut euch an, und schlaft wieder ein.', todo: `Tipp ${names(d.pair)} auf die Schulter. Auch das kommt nur in der ersten Nacht.` }),
  nathan: d => ({ t: 'Prophet', role: 'nathan', say: 'Prophet, wach auf. Von wem willst du die Wahrheit wissen?', todo: 'Tipp die Person an, auf die er zeigt.', n: 1, from: W.alive(d).filter(p => d.role[p] !== 'nathan') }),
  nathan2: d => ({ t: 'Zeig ihm dein Handy', big: roleTag(d.role[d.look]), todo: `Das ist die Rolle von ${nm(d.look)}. Dreh dein Handy stumm zum Propheten.`, say: 'Prophet, schließ die Augen.' }),
  verraeter: d => ({ t: 'Verräter', role: 'verraeter', say: 'Verräter, wach auf. Wen nimmst du dir zum Vorbild?', todo: 'Tipp die Person an. Der Verräter ist nur heute Nacht dran. Fliegt sein Vorbild raus, sagt dir die App Bescheid.', n: 1, from: W.alive(d).filter(p => d.role[p] !== 'verraeter'), end: 'Verräter, schließ die Augen.' }),
  samariter: d => ({ t: 'Barmherziger Samariter', role: 'samariter', say: 'Samariter, wach auf. Wen willst du heute Nacht beschützen?', todo: 'Tipp die Person an. Er darf sich selbst schützen.' + (d.last ? ` ${nm(d.last)} geht nicht, das war letzte Nacht.` : ''), n: 1, from: W.alive(d).filter(p => p !== d.last), end: 'Samariter, schließ die Augen.' }),
  engel: d => ({ t: 'Engel', role: 'engel', say: 'Engel, wach auf. Wer soll morgen verstummen?', todo: 'Tipp die Person an.' + (d.lastMute ? ` ${nm(d.lastMute)} geht nicht, das war letzte Nacht.` : ''), n: 1, from: W.alive(d).filter(p => p !== d.lastMute && d.role[p] !== 'engel'), end: 'Engel, schließ die Augen.' }),
  wolf: d => ({ t: 'Die Wölfe', role: 'wolf', say: (d.round === 1 ? 'Wölfe im Schafspelz, wacht auf und erkennt euch.' : 'Wölfe im Schafspelz, wacht auf.') + (d.greet && holder(d, 'wolf').includes(d.greet) ? ' Ihr habt Zuwachs bekommen, begrüßt euch.' : '') + ' Wen wollt ihr heute Nacht reißen?', todo: 'Tipp die Person an, auf die sie sich einigen.' + (d.greet && holder(d, 'wolf').includes(d.greet) ? ` Neu im Rudel ist ${nm(d.greet)}, der Verräter. Falls er nicht aufwacht, tipp ihn an.` : '') + (holder(d, 'zachaeus').length ? ' Der Zöllner darf jetzt heimlich blinzeln. Lass dir nichts anmerken.' : ''), n: 1, from: W.alive(d).filter(p => d.role[p] !== 'wolf'), end: 'Wölfe, schließt die Augen.' }),
  eliaHeal: d => ({ t: 'Wundertäter: Auferwecken', role: 'elia', say: 'Wundertäter, wach auf. Diese Person wurde gerissen. Willst du sie auferwecken?', todo: `Zeig stumm auf ${nm(d.bite)}. Diese Kraft hat er nur einmal im ganzen Spiel.`, yes: 'Ja, auferwecken', no: 'Nein', end: d.usedFire ? 'Wundertäter, schließ die Augen.' : '' }),
  eliaFire: d => ({ t: 'Wundertäter: Feuer vom Himmel', role: 'elia', say: (d.steps.includes('eliaHeal') ? '' : 'Wundertäter, wach auf. ') + 'Willst du Feuer vom Himmel fallen lassen? Dann zeig auf eine Person.', todo: 'Will er nicht, geh einfach ohne Auswahl weiter. Diese Kraft hat er nur einmal im ganzen Spiel.', n: 1, opt: 'Kein Feuer', from: W.alive(d).filter(p => d.role[p] !== 'elia'), end: 'Wundertäter, schließ die Augen.' })
};
const roleSheet = id => { const x = R[id]; return `<h2>${x.e} ${x.n}</h2><p><b>${x.k}</b></p><p>${x.t}</p><p>${x.z}</p><p class="note">${x.b}</p>`; };
const selGrid = (list, d, showRole) => `<div class="grid">${list.map(p => `<button class="pickp ${ui.sel.includes(p) ? 'on' : ''}" data-a="wpick" data-v="${p}" aria-pressed="${ui.sel.includes(p)}">${face(P(p))}<span>${nm(p)}${showRole ? `<small>${R[d.role[p]].n}</small>` : ''}</span></button>`).join('')}</div>`;
const say = t => t ? `<div class="say"><span>Laut vorlesen</span><p>„${t}“</p></div>` : '';
const abort = '<button class="link" data-a="sheet" data-v="abort">Spiel abbrechen</button>';
const backB = () => ui.hist.length ? btn('Einen Schritt zurück', 'wback', '', 'ghost') : '';
const fellText = d => d.fell.map(p => `<li>${who(P(p))}<p>war ${wasRole(d, p)}</p></li>`).join('');
const muted = d => d.mute && !d.out.includes(d.mute) ? d.mute : null;
const wolfPublic = (g, d) => {
  const a = W.alive(d);
  const top = g.phase === 'night' ? `<p class="tag">Nacht ${d.round}</p><h2 class="big">Die Herde schläft</h2>${ui.tv ? '' : '<p class="lead">Augen zu, Handy umgedreht hinlegen.</p>'}`
    : g.phase === 'dawn' ? `<h2 class="big">${d.fell.length ? 'Am Morgen fehlt jemand' : 'Am Morgen sind alle da'}</h2><ul class="log">${fellText(d)}</ul>`
    : g.phase === 'mayor' ? '<h2 class="big">Wählt euren Bürgermeister</h2><p class="lead">Bei Gleichstand gewinnt immer die Seite, für die er stimmt.</p>'
    : g.phase === 'heir' ? '<h2 class="big">Der Bürgermeister bestimmt seinen Nachfolger</h2>'
    : g.phase === 'vote' ? '<h2 class="big">Wer ist ein Wolf?</h2><p class="lead">Diskutiert und zeigt auf drei gleichzeitig auf eine Person.</p>'
    : `<h2 class="big">${d.fell.length ? 'Die Herde hat entschieden' : 'Heute muss keiner gehen'}</h2><ul class="log">${fellText(d)}</ul>`;
  return top + (['dawn', 'mayor', 'heir', 'vote'].includes(g.phase) && g.d.next !== 'night' && muted(d) ? `<p class="mute">🤫 ${nm(d.mute)} ist heute stumm.</p>` : '') + (g.phase === 'dusk' && d.saved ? `<p class="mute">🐑 Der Hirte hat ${nm(d.saved)} gerettet.</p>` : '') + `<h2>Noch dabei: ${a.length}</h2><div class="chips">${a.map(p => who(P(p), mayorTag(d, p))).join('')}</div>` + (d.out.length ? `<h2>Raus</h2><div class="chips">${d.out.map(p => who(P(p), `<small>${wasRole(d, p)}</small>`)).join('')}</div>` : '');
};
const turnNote = d => d.newWolf ? `<p class="mute">Nur für dich: Das Vorbild des Verräters ist raus. ${nm(d.newWolf)} ist ab jetzt ein Wolf. Sag das nicht laut.</p>` : '';
function narrator(g, d) {
  if (g.phase === 'roles') return `<p class="tag">Du bist der Erzähler</p><h2 class="big">Alle schauen ihre Rolle an</h2><p class="lead">Warte, bis alle bereit sind. Dann sollen die Handys umgedreht auf den Tisch.</p>${waiting(Object.keys(d.role))}<div class="ctl">${btn('Erste Nacht beginnen', 'wnext', '', 'main')}${abort}</div>` + castList(d);
  let h = '', c = '';
  if (g.phase === 'night') {
    const s = STEP[d.steps[d.st]](d), need = s.n && ui.sel.length !== s.n;
    h = `<p class="tag">Nacht ${d.round} · Schritt ${d.st + 1} von ${d.steps.length}</p><h2 class="big">${s.t}</h2>${s.role ? `<p class="actor">Wach: <b>${names(holder(d, s.role))}</b></p>` : ''}${s.big ? `<div class="thumb">${s.big}</div>` : ''}${say(s.say)}<p class="todo">${s.todo}</p>${s.n ? selGrid(s.from, d) : ''}${s.end ? say(s.end) : ''}`;
    c = s.yes ? btn(s.yes, 'wnext', 'ja', 'main') + btn(s.no, 'wnext', 'nein') : `<button class="btn main" data-a="wnext" ${need && !(s.opt && !ui.sel.length) ? 'disabled' : ''}>${s.opt && !ui.sel.length ? s.opt : 'Weiter'}</button>`;
  } else if (d.simson) {
    h = `<h2 class="big">Das letzte Urteil</h2>${say((g.phase === 'dawn' ? 'Die Sonne geht auf. Alle öffnen die Augen. ' : '') + `${nm(d.fell.find(p => d.role[p] === 'simson'))} war Richter. Richter, wen nimmst du mit dir?`)}<p class="todo">Tipp die Person an, die er wählt.</p>${selGrid(W.alive(d), d)}`;
    c = `<button class="btn main" data-a="wnext" ${ui.sel.length !== 1 ? 'disabled' : ''}>Weiter</button>`;
  } else if (g.phase === 'dawn') {
    h = `<h2 class="big">Der Morgen</h2>${say((d.woke ? '' : 'Die Sonne geht auf über Bethanien. Alle öffnen die Augen. ') + (d.fell.length ? d.fell.map(p => `${nm(p)} ist nicht mehr da. ${nm(p)} war ${wasRole(d, p)}.`).join(' ') : 'Und welch ein Wunder: Niemand fehlt!') + (muted(d) && !d.simson ? ` ${nm(d.mute)} ist verstummt und darf bis zur nächsten Nacht kein Wort sagen.` : ''))}<p class="todo">Wer raus ist, schaut ab jetzt nur noch zu und verrät nichts.</p>${turnNote(d)}`;
    c = btn('Weiter', 'wnext', '', 'main');
  } else if (g.phase === 'mayor') {
    h = `<h2 class="big">Bürgermeisterwahl</h2>${say('Bevor ihr abstimmt, braucht ihr einen Bürgermeister. Wer möchte, stellt sich kurz vor. Auf drei zeigen alle auf ihren Favoriten. Bei Gleichstand gewinnt ab jetzt immer die Seite des Bürgermeisters.')}<p class="todo">Tipp den Gewinner an. Bei Gleichstand wählt ihr noch einmal.</p>${selGrid(W.alive(d), d)}`;
    c = `<button class="btn main" data-a="wnext" ${ui.sel.length !== 1 ? 'disabled' : ''}>Zum Bürgermeister ernennen</button>`;
  } else if (g.phase === 'heir') {
    h = `<h2 class="big">Neuer Bürgermeister</h2>${say(`${nm(d.mayor)}, du warst Bürgermeister. Wer soll dein Nachfolger sein?`)}<p class="todo">Tipp die Person an, die er bestimmt.</p>${selGrid(W.alive(d), d)}`;
    c = `<button class="btn main" data-a="wnext" ${ui.sel.length !== 1 ? 'disabled' : ''}>Zum Bürgermeister ernennen</button>`;
  } else if (g.phase === 'vote') {
    h = `<h2 class="big">Die Abstimmung</h2>${say('Diskutiert, wer ein Wolf ist. Auf drei zeigen alle gleichzeitig auf eine Person.')}<p class="todo">Tipp die Person mit den meisten Stimmen an. Bei Gleichstand gewinnt die Seite von Bürgermeister ${nm(d.mayor)}.${holder(d, 'hirte').length && !d.usedHirte ? ' Frag dann: „Hat der Hirte etwas dagegen?“ Er muss selbst aufstehen, verrate ihn nicht.' : ''}</p>${selGrid(W.alive(d), d)}`;
    c = `<button class="btn main" data-a="wnext">${ui.sel.length ? 'Diese Person muss gehen' : 'Keiner muss gehen'}</button>` + (ui.sel.length && holder(d, 'hirte').length && !d.usedHirte ? btn('Der Hirte rettet diese Person', 'wnext', 'hirte') : '');
  } else {
    h = `<h2 class="big">Die Entscheidung</h2>${say(d.fell.length ? d.fell.map(p => `${nm(p)} muss gehen. ${nm(p)} war ${wasRole(d, p)}.`).join(' ') : d.saved ? `Der Hirte hat sich für ${nm(d.saved)} eingesetzt. Alle dürfen bleiben.` : 'Heute muss niemand die Herde verlassen.')}${turnNote(d)}`;
    c = btn('Nächste Nacht', 'wnext', '', 'main');
  }
  return h + `<div class="ctl">${c}${backB()}${abort}</div>` + castList(d);
}
const castList = d => `<button class="link" data-a="wcast">${ui.cast ? 'Rollen verstecken' : 'Wer ist was? (nur für dich)'}</button>` + (ui.cast ? `<ul class="log cast">${Object.keys(d.role).map(p => `<li class="${d.out.includes(p) ? 'gone' : ''}">${who(P(p))}<p>${R[d.role[p]].e} ${wasRole(d, p)}${d.mayor === p ? ', Bürgermeister' : ''}${d.idol === p ? ', Vorbild des Verräters' : ''}${d.out.includes(p) ? ', raus' : ''}${d.pair?.includes(p) ? ', Bundesfreund' : ''}</p></li>`).join('')}</ul>` : '');
const WIN = { herde: ['Die Herde ist gerettet!', 'Alle Wölfe sind entlarvt.'], wolf: ['Die Wölfe haben gewonnen!', 'Der Schafspelz hat gehalten. '], bund: ['Der Bund hat gesiegt!', 'Zwei ungleiche Freunde haben alle überlebt.'], keiner: ['Keiner ist übrig!', 'Diese Runde gewinnt niemand.'] };
const wolfGame = { n: 'Wolf im Schafspelz', c: 'dark', wide: true, min: 3, s: 'Werwolf mit biblischen Figuren. Handys weg, Augen zu!',
  how: 'Unter der Herde sind Wölfe versteckt. Nachts reißen sie jemanden, tagsüber diskutiert ihr und stimmt ab, wer gehen muss. Am ersten Tag wählt ihr einen Bürgermeister, dessen Seite bei Gleichstand gewinnt. Fast jeder hat eine besondere Rolle. Der Erzähler bekommt auf seinem Handy Schritt für Schritt angezeigt, was er sagen muss. Die anderen brauchen ihr Handy nur kurz für ihre Rolle. Richtig gut ab 7 Leuten.',
  init(g) { g.phase = 'setup'; g.d = { cards: W.deck(Math.max(0, real().length - 1), shuffle) }; },
  view(g) {
    const d = g.d;
    if (g.phase === 'setup') return `<h2 class="big">Wer ist der Erzähler?</h2>` + (isHost() ? `<div class="grid">${real().map(p => `<button class="pickp" data-a="wstart" data-v="${p.pk}">${face(p)}${esc(p.name)}</button>`).join('')}</div><div class="ctl">${btn('Erzähler auslosen', 'wstart', '', 'main')}</div><h2>Rollen in dieser Runde</h2><div class="chips">${d.cards.map(x => `<span>${R[x].e} ${R[x].n}</span>`).join('')}</div><div class="ctl">${btn('Rollen neu mischen', 'wmix')}${abort}</div>` : `<p class="lead">${nm(g.host)} wählt gerade aus.</p>`);
    if (g.phase === 'end') return `<div class="reveal"><h2 class="big">${WIN[d.win][0]}</h2><p>${WIN[d.win][1]}</p></div><ul class="log">${Object.keys(d.role).map(p => `<li>${who(P(p))}<p>${R[d.role[p]].e} ${wasRole(d, p)}</p></li>`).join('')}</ul>` + again('Neue Runde');
    if (ui.tv) return g.phase === 'roles' ? `<h2 class="big">Schaut eure Rolle an</h2><p>${nm(g.host)} erzählt.</p>${waiting(Object.keys(d.role))}` : wolfPublic(g, d);
    if (isHost()) return narrator(g, d);
    const my = d.role[net.pk]; if (!my) return wolfPublic(g, d) + '<p class="note">Diese Runde läuft schon. Bei der nächsten bist du dabei.</p>';
    const friend = d.pair?.includes(net.pk) ? d.pair.find(p => p !== net.pk) : null, x = R[my];
    const mates = my === 'wolf' ? Object.keys(d.role).filter(p => p !== net.pk && d.role[p] === 'wolf') : [];
    const card = hold(`<i class="re">${x.e}</i><b>${x.n}</b><p>${x.k}</p>${mates.length ? `<p>Mit dir im Rudel: ${names(mates)}</p>` : ''}${my === 'verraeter' && d.idol ? `<p>Dein Vorbild: ${nm(d.idol)}</p>` : ''}${d.turned === net.pk ? '<p>Dein Vorbild ist raus. Du bist jetzt ein Wolf!</p>' : ''}${friend ? `<p>Dein Bundesfreund: ${nm(friend)}</p>` : ''}`, 'Gedrückt halten für deine Rolle') + `<div class="ctl">${btn('Meine Rolle erklären', 'sheet', 'myrole')}${btn('Alle Rollen ansehen', 'sheet', 'roles', 'ghost')}</div>`;
    if (g.phase === 'roles') return `<h2 class="big">Deine geheime Rolle</h2>${card}${mine() ? '<p class="mine">Bereit! Handy umgedreht auf den Tisch.</p>' : btn('Ich kenne meine Rolle', 'ans', 'ok', 'main')}${waiting(Object.keys(d.role))}<p class="note">${nm(g.host)} erzählt.</p>`;
    return wolfPublic(g, d) + (d.out.includes(net.pk) ? '<p class="mine">Du bist raus. Augen auf, aber nichts verraten!</p>' : `<h2>Deine Rolle</h2>${card}`);
  } };
function wolfNext(g, v) {
  const d = g.d, sel = [...ui.sel];
  if (g.phase === 'roles') { W.startNight(d); g.phase = 'night'; return; }
  if (g.phase === 'night') {
    const s = d.steps[d.st];
    if (s === 'jonathan') d.pair = sel; if (s === 'nathan') d.look = sel[0]; if (s === 'samariter') d.prot = sel[0]; if (s === 'wolf') d.bite = sel[0]; if (s === 'engel') d.mute = sel[0]; if (s === 'verraeter') d.idol = sel[0];
    if (s === 'eliaHeal' && v === 'ja') d.heal = d.usedHeal = true; if (s === 'eliaFire' && sel[0]) { d.fire = sel[0]; d.usedFire = true; }
    if (d.st + 1 < d.steps.length) d.st++; else { W.dawn(d); g.phase = 'dawn'; } return;
  }
  if (d.simson) { d.simson = false; d.woke = g.phase === 'dawn'; W.fall(d, sel[0]); if (!W.alive(d).length) d.simson = false; W.settle(d); return; }
  if (g.phase === 'mayor') { d.mayor = sel[0]; g.phase = 'vote'; return; }
  if (g.phase === 'heir') { d.mayor = sel[0]; if (d.next === 'night') { W.startNight(d); g.phase = 'night'; } else g.phase = 'vote'; d.next = null; return; }
  if (g.phase === 'vote') { d.fell = []; if (v === 'hirte') { d.saved = sel[0]; d.usedHirte = true; g.phase = 'dusk'; return; } W.fall(d, sel[0]); if (!W.alive(d).length) d.simson = false; W.settle(d); g.phase = 'dusk'; return; }
  const w = W.winner(d);
  if (w) { d.win = w; g.phase = 'end'; return; }
  if (d.mayor && d.out.includes(d.mayor)) { d.next = g.phase === 'dawn' ? 'vote' : 'night'; g.phase = 'heir'; return; }
  if (g.phase === 'dawn') g.phase = d.mayor ? 'vote' : 'mayor'; else { W.startNight(d); g.phase = 'night'; }
}

/* ---------- Teamspiele und Gesprächsrunden ohne Dauer-Handy ---------- */
const TCOL = ['Rot', 'Gelb', 'Grün'], SECS = 60;
const actor = d => { const t = d.teams[d.turn % d.teams.length]; return t[Math.floor(d.turn / d.teams.length) % t.length]; };
const drives = g => !ui.tv && (actor(g.d) === net.pk || isHost() && P(actor(g.d)).x);
const teamGame = (key, o) => ({ ...o, min: 4,
  init(g) { const p = shuffle(players().map(x => x.pk)), k = p.length >= 6 ? 3 : 2; g.phase = 'ready'; g.d = { turn: 0, teams: Array.from({ length: k }, (_, i) => p.filter((_, j) => j % k === i)), pt: Array(k).fill(0), n: 0, w: 0 }; },
  view(g) {
    const d = g.d, a = actor(d), t = d.turn % d.teams.length, list = d.teams.map((m, i) => `<li><p><b>Team ${TCOL[i]}: ${d.pt[i]}</b></p><div class="chips">${m.map(p => who(P(p))).join('')}</div></li>`).join('');
    if (g.phase === 'win') { const m = Math.max(...d.pt), i = d.pt.indexOf(m); return `<div class="champ"><p>Sieger bei ${o.n}</p><b>Team ${TCOL[i]}</b><div class="chips">${d.teams[i].map(p => who(P(p))).join('')}</div></div>` + ctl(btn('Neue Runde', 'next', '', 'main'), btn('Zurück zu den Spielen', 'home', '', 'ghost')); }
    if (g.phase === 'act') {
      const clock = `<div class="clock" data-left></div>`, card = o.card(it(key, d.w));
      if (drives(g)) return `${clock}<div class="word">${card}</div><div class="ctl">${btn('Erraten!', 'tok', '', 'main')}${btn('Überspringen', 'tskip')}</div><p class="wait">Schon ${d.n} geschafft</p>${isHost() ? '<button class="link" data-a="sheet" data-v="abort">Spiel abbrechen</button>' : ''}`;
      const guard = o.guard && !ui.tv && !d.teams[t].includes(net.pk);
      return `<p class="tag">Team ${TCOL[t]} rät</p><h2 class="big">${nm(a)} ${o.verb}</h2>${clock}${guard ? `<p class="lead">Ihr passt auf:</p><div class="word">${card}</div>` : ''}<p class="wait">Schon ${d.n} geschafft</p>` + (isHost() ? ctl(btn('Zeit beenden', 'tstop', '', 'ghost')) : '');
    }
    return `<p class="tag">${d.turn ? `Letzte Runde: ${d.n} erraten` : 'Die Teams stehen'}</p><h2 class="big">${nm(a)} ist dran für Team ${TCOL[t]}</h2>` + (drives(g) || isHost() ? `<div class="ctl">${btn('60 Sekunden starten', 'tgo', '', 'main')}</div>` : '<p class="lead">Handys weg, hinschauen!</p>') + `<ul class="log">${list}</ul>` + (isHost() ? ctl(btn('Spiel beenden', 'home', '', 'ghost')) : '');
  } });
const teamStop = () => setG(g => { if (g.phase !== 'act') return false; const d = g.d; d.pt[d.turn % d.teams.length] += d.n; d.turn++; const m = Math.max(...d.pt); g.phase = d.turn >= d.teams.length * 2 && d.turn % d.teams.length === 0 && d.pt.filter(x => x === m).length === 1 ? 'win' : 'ready'; });
const nextWord = g => { g.d.w = draw(g, g.game); };
let turnT = null;
function teamClock(g) {
  const on = g.phase === 'act' && GAMES[g.game]?.list, k = on ? g.r + g.d.turn : null;
  if (turnT?.k !== k) { clearTimeout(turnT?.t); turnT = on ? { k, t0: Date.now() } : null; if (on && drives(g)) turnT.t = setTimeout(() => { beep(300, .8, 'sawtooth', .4); navigator.vibrate?.(500); teamStop(); }, SECS * 1000); }
  if (turnT) document.querySelectorAll('[data-left]').forEach(e => { e.innerHTML = `<b>${Math.max(0, Math.ceil(SECS - (Date.now() - turnT.t0) / 1000))}</b>`; });
}
const talkGame = (key, o) => ({ ...o, min: 2,
  init(g) { g.phase = 'talk'; const p = players().filter(x => x.pk !== g.d?.x); g.d = { q: draw(g, key), x: o.one ? pick(p).pk : null }; },
  view(g) { if (g.phase === 'crown') return `<h2 class="big">${o.crown}</h2>` + (isHost() ? `<div class="grid">${players().map(p => `<button class="pickp" data-a="crownp" data-v="${p.pk}">${face(p)}${esc(p.name)}</button>`).join('')}</div>` : '<p class="lead">Der Spielleiter tippt den Sieger an.</p>') + ctl();
    return (g.d.x ? `<p class="tag">Diese Frage geht an</p>${who(P(g.d.x))}` : '') + `<h2 class="big task">${it(key, g.d.q)}</h2><p class="lead">${o.hint}</p>` + ctl(btn(o.next, 'next', '', 'main'), btn('Beenden und Sieger küren', 'crown', '', 'ghost')); } });

/* ---------- Spiele ---------- */
const GAMES = {
  wolf: wolfGame,
  tabu: teamGame('tabu', { n: 'Sag’s nicht!', c: 'yellow', s: 'Erklären ohne die verbotenen Wörter', list: true, guard: true, verb: 'erklärt', card: c => `<b>${c[0]}</b><p>Verboten: ${c.slice(1).join(', ')}</p>`,
    how: 'Die App lost Teams aus. Einer erklärt seinem Team 60 Sekunden lang Begriffe, darf aber die verbotenen Wörter nicht sagen. Die anderen Teams sehen die Karte und passen auf. Nur eine Person braucht ihr Handy. Nach zwei Durchgängen gewinnt das Team mit den meisten Begriffen.' }),
  mime: teamGame('mime', { n: 'Pantomime', c: 'teal', s: 'Zeigen statt reden, in Teams', list: true, verb: 'spielt stumm vor', card: c => `<b>${c}</b>`,
    how: 'Die App lost Teams aus. Einer sieht den Begriff und spielt ihn 60 Sekunden lang vor, ohne zu reden. Nur sein Team rät. Nach zwei Durchgängen gewinnt das Team mit den meisten Begriffen.' }),
  nie: talkGame('nie', { n: 'Ich hab noch nie', c: 'pink', s: 'Zehn Finger hoch, Handys weg', next: 'Nächste Aussage', hint: 'Wer das schon mal gemacht hat, nimmt einen Finger runter.', crown: 'Wer hat noch die meisten Finger oben?',
    how: 'Alle halten zehn Finger hoch. Einer liest vor. Wer das schon mal gemacht hat, nimmt einen Finger runter, und wer mag, erzählt die Geschichte dazu. Sieger ist, wer am Ende die meisten Finger oben hat.' }),
  fragen: talkGame('fragen', { n: 'Raus damit!', c: 'red', s: 'Ehrliche Fragen für gute Gespräche', one: true, next: 'Nächste Frage', hint: 'Laut antworten. Wer nicht mag, gibt die Frage weiter.', crown: 'Wer hatte die beste Antwort?',
    how: 'Die App zieht eine Person und eine Frage. Sie antwortet laut, die anderen dürfen nachfragen. Am Ende einigt ihr euch, wer die beste Antwort hatte.' }),
  wer: { n: 'Wer von uns …?', c: 'red', wide: true, min: 3, s: 'Heimlich abstimmen, wer am besten passt',
    how: 'Eine Frage, alle stimmen heimlich ab. Wer mit der Mehrheit stimmt, bekommt 1 Punkt. Sieger ist am Ende, wer die Gruppe am besten einschätzt.',
    init(g) { g.phase = 'vote'; g.d = { q: draw(g, 'wer') }; },
    view(g) {
      const q = `<h2 class="big">${it('wer', g.d.q)}</h2>`;
      if (g.phase === 'vote') return q + (ui.tv ? '' : choose(players(), mine())) + waiting() + ctl(btn('Auflösen', 'step', '', 'main'));
      const c = g.d.c, m = Math.max(0, ...Object.values(c));
      return q + `<div class="res">${Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => voteBar(who(P(k)), n, m, n === m)).join('') || '<p>Keiner hat abgestimmt.</p>'}</div>` + again('Nächste Frage');
    },
    step(g, a) { g.d.c = tally(a); const m = Math.max(0, ...Object.values(g.d.c)); for (const [pk, v] of Object.entries(a)) if (g.d.c[v] === m) add(g, pk, 1); g.phase = 'res'; } },
  werwars: { n: 'Wer war’s?', c: 'teal', min: 3, s: 'Anonyme Geständnisse raten',
    how: 'Alle schreiben anonym etwas zum selben Thema. Dann ratet ihr bei jedem Text, von wem er ist. Richtig geraten: 1 Punkt. Bleibst du unerkannt: 2 Punkte.',
    init(g) { g.phase = 'write'; g.d = { q: draw(g, 'werwars') }; },
    view(g) {
      const t = `<p class="tag">Thema</p><h2 class="big">${it('werwars', g.d.q)}</h2>`;
      if (g.phase === 'write') return t + (ui.tv ? '' : mine() ? `<p class="mine">Dein Text: „${esc(mine())}“</p>` : area('w', 'Schreib’s ehrlich auf') + btn('Abschicken', 'send', 'w', 'main')) + waiting() + ctl(btn('Alle Texte einsammeln', 'step', '', 'main'));
      const x = g.d.t[g.d.i]; const h = `<p class="tag">${it('werwars', g.d.q)} · ${g.d.i + 1} von ${g.d.t.length}</p><blockquote>${esc(x.t)}</blockquote>`;
      if (g.phase === 'guess') return h + (ui.tv ? '' : x.by === net.pk ? '<p class="mine">Das ist deiner. Bleib unauffällig und tipp irgendwen an.</p>' + choose(real(), mine()) : choose(real(), mine())) + waiting() + ctl(btn('Auflösen', 'step', '', 'main'));
      return h + `<div class="reveal">${who(P(x.by))}<p>${g.d.ok.length ? 'Erkannt von ' + g.d.ok.map(p => esc(P(p).name)).join(', ') : 'Unerkannt geblieben! 2 Punkte.'}</p></div>` + (g.d.i + 1 < g.d.t.length ? ctl(btn('Nächster Text', 'step', '', 'main')) : again('Neues Thema'));
    },
    step(g, a) {
      if (g.phase === 'write') { const t = Object.entries(a).filter(([, v]) => v).map(([by, t]) => ({ by, t })); if (t.length < 2) return toast('Mindestens zwei Texte braucht ihr.'), false; g.d.t = shuffle(t); g.d.i = 0; g.phase = 'guess'; }
      else if (g.phase === 'guess') { const x = g.d.t[g.d.i]; g.d.ok = Object.keys(a).filter(p => p !== x.by && a[p] === x.by); g.d.ok.forEach(p => add(g, p, 1)); if (!g.d.ok.length) add(g, x.by, 2); g.phase = 'ok'; }
      else { g.d.i++; g.phase = 'guess'; }
    } },
  karaoke: { n: 'Folien-Karaoke', c: 'yellow', min: 2, s: 'Vortrag halten, ohne die Folien zu kennen',
    how: 'Eine Person hält einen todernsten Vortrag zu einem Thema mit acht passenden Folien, die sie noch nie gesehen hat. Danach geben alle 1 bis 10 Punkte. Am Fernseher am besten.',
    init(g) { g.phase = 'pick'; g.d = {}; },
    view(g) {
      if (g.phase === 'pick') return `<h2 class="big">Wer hält den Vortrag?</h2>` + (isHost() ? `<div class="grid">${players().map(p => `<button class="pickp" data-a="speaker" data-v="${p.pk}">${face(p)}${esc(p.name)}</button>`).join('')}</div>` : '') + ctl(btn('Zufällig auslosen', 'speaker', '', 'main'));
      const sp = P(g.d.x), all6 = it('decks', g.d.q)[1];
      if (g.phase === 'title') return `<div class="slide title"><span>Ein Vortrag von ${esc(sp.name)}</span><h3>${it('decks', g.d.q)[0]}</h3></div>` + drv(g, 'Vortrag starten');
      if (g.phase === 'slides') return folie(all6[g.d.i]) + `<p class="tag">Folie ${g.d.i + 1} von ${all6.length} · ${esc(sp.name)} trägt vor</p>` + drv(g, g.d.i + 1 < all6.length ? 'Nächste Folie' : 'Vortrag beenden');
      const h = `<p class="tag">${it('decks', g.d.q)[0]}</p>`;
      if (g.phase === 'rate') return h + `<h2 class="big">Wie gut war ${esc(sp.name)}?</h2>` + (ui.tv ? '' : g.d.x === net.pk ? '<p class="mine">Verbeugen und hoffen.</p>' : `<div class="nums">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button data-a="ans" data-v="${n}" class="${mine() == n ? 'on' : ''}" aria-pressed="${mine() == n}">${n}</button>`).join('')}</div>`) + waiting(audience(g.d.x)) + ctl(btn('Wertung zeigen', 'step', '', 'main'));
      return h + `<div class="reveal"><strong class="huge">${g.d.avg}</strong>${who(sp)}<p>Durchschnitt der Jury. Der beste Vortrag gewinnt.</p></div>` + again('Nächster Vortrag');
    },
    step(g, a) {
      if (g.phase === 'title') { g.phase = 'slides'; g.d.i = 0; }
      else if (g.phase === 'slides') { if (g.d.i + 1 < it('decks', g.d.q)[1].length) g.d.i++; else { g.phase = 'rate'; delete g.d.i; } }
      else if (g.phase === 'rate') { const v = Object.entries(a).filter(([k]) => k !== g.d.x).map(([, v]) => +v); const m = v.length ? v.reduce((x, y) => x + y) / v.length : 0; g.d.avg = m.toFixed(1).replace('.', ','); g.scores[g.d.x] = Math.max(g.scores[g.d.x] || 0, Math.round(m * 10)); g.phase = 'res'; }
    } },
  bluff: { n: 'Bluff-Lexikon', c: 'blue', wide: true, min: 3, s: 'Erfinde die glaubwürdigste Erklärung oder wisse es wirklich',
    how: 'Es kommt ein echtes, aber seltsames Wort. Jeder erfindet eine Bedeutung. Dann sucht ihr die echte: 2 Punkte. Für jeden, der auf deinen Text reinfällt, bekommst du 1 Punkt. Kennst du das Wort wirklich und schreibst die richtige Bedeutung, gibt es sogar 3 Punkte. Wer dann deinen Text statt des Originals antippt, bekommt nichts.',
    init(g) { g.phase = 'write'; g.d = { q: draw(g, 'bluff') }; },
    view(g) {
      const h = `<p class="tag">Was bedeutet</p><h2 class="big word">${it('bluff', g.d.q)[0]}</h2>`;
      if (g.phase === 'write') return h + (ui.tv ? '' : mine() ? `<p class="mine">Dein Text: „${esc(mine())}“</p>` : area('b', 'Schreib die echte Bedeutung oder eine gute Lüge') + btn('Abgeben', 'send', 'b', 'main')) + waiting() + ctl(btn('Alle Texte einsammeln', 'step', '', 'main'));
      const m = mine();
      if (g.phase === 'vote') return h + `<div class="opts">${g.d.o.map((o, i) => `<button data-a="ans" data-v="${i}" class="${m == i && m !== undefined ? 'on' : ''}" ${ui.tv || o.by === net.pk ? 'disabled' : ''}>${esc(o.t)}${o.by === net.pk ? '<small>Dein Text</small>' : ''}</button>`).join('')}</div>` + waiting() + ctl(btn('Auflösen', 'step', '', 'main'));
      return h + `<div class="opts done">${g.d.o.map((o, i) => `<div class="${o.by ? o.ok ? 'knew' : '' : 'win'}">${esc(o.t)}<small>${o.by ? (o.ok ? 'Auch richtig! 3 Punkte für ' : 'Gelogen von ') + esc(P(o.by).name) : 'Das ist das Original!'}${g.d.v[i]?.length ? ' · getippt von ' + g.d.v[i].map(p => esc(P(p).name)).join(', ') : ''}</small>${o.by && isHost() ? `<button class="link" data-a="judge" data-v="${i}">${o.ok ? 'Doch nicht richtig' : 'War auch richtig (+3)'}</button>` : ''}</div>`).join('')}</div>` + again('Nächstes Wort');
    },
    step(g, a) {
      if (g.phase === 'write') { const o = Object.entries(a).filter(([, v]) => v).map(([by, t]) => ({ by, t })); if (o.length < 2) return toast('Mindestens zwei Texte braucht ihr.'), false; g.d.o = shuffle([...o, { by: '', t: it('bluff', g.d.q)[1] }]); g.phase = 'vote'; }
      else { const ks = it('bluff', g.d.q)[2].split(';').map(k => new RegExp(k, 'i')); g.d.o.forEach(o => { if (o.by && ks.every(k => k.test(o.t))) { o.ok = 1; add(g, o.by, 3); } }); g.d.v = {}; for (const [p, i] of Object.entries(a)) { const o = g.d.o[i]; if (!o || o.by === p) continue; (g.d.v[i] ||= []).push(p); if (o.by) add(g, o.by, 1); else add(g, p, 2); } g.phase = 'res'; }
    } },
  maulwurf: { n: 'Der Maulwurf', c: 'pink', min: 3, s: 'Einer kennt das Wort nicht',
    how: 'Alle sehen dasselbe Wort, nur der Maulwurf nicht. Reihum sagt jeder laut einen Hinweis, nicht zu deutlich. Zwei Runden, dann Abstimmung. Erwischt: 1 Punkt für alle anderen. Entkommen: 3 Punkte für den Maulwurf.',
    init(g) { const p = real(); g.phase = 'word'; g.d = { q: draw(g, 'maulwurf'), x: pick(p).pk, s: pick(p).pk }; },
    view(g) {
      const [cat, w] = it('maulwurf', g.d.q);
      if (g.phase === 'word') return `<h2 class="big">Kategorie: ${cat}</h2>` + (ui.tv ? '' : hold(g.d.x === net.pk ? `<b>Du bist der Maulwurf</b><p>Kategorie: ${cat}. Bluff dich durch!</p>` : `<b>${w}</b><p>Verrat es nicht zu deutlich.</p>`)) + `<p class="lead">${esc(P(g.d.s).name)} fängt mit dem ersten Hinweis an.</p>` + ctl(btn('Zur Abstimmung', 'step', '', 'main'));
      if (g.phase === 'vote') return `<h2 class="big">Wer ist der Maulwurf?</h2>` + (ui.tv ? '' : choose(real(), mine(), { [net.pk]: 1 })) + waiting() + ctl(btn('Auflösen', 'step', '', 'main'));
      return `<div class="reveal">${who(P(g.d.x))}<h2 class="big">${g.d.hit ? 'Erwischt!' : 'Entkommen!'}</h2><p>Das Wort war „${w}“. ${g.d.hit ? 'Alle anderen bekommen 1 Punkt.' : '3 Punkte für den Maulwurf.'}</p></div>` + again();
    },
    step(g, a) { if (g.phase === 'word') g.phase = 'vote'; else { const c = tally(a), m = Math.max(0, ...Object.values(c)), top = Object.keys(c).filter(k => c[k] === m); g.d.hit = top.length === 1 && top[0] === g.d.x; if (g.d.hit) players().forEach(p => p.pk !== g.d.x && add(g, p.pk, 1)); else add(g, g.d.x, 3); g.phase = 'res'; } } },
  stuhl: { n: 'Heißer Stuhl', c: 'teal', min: 2, s: 'Wie gut kennt ihr euch?',
    how: 'Eine Person sitzt auf dem heißen Stuhl und entscheidet heimlich zwischen zwei Dingen. Alle anderen raten, was sie nimmt. Richtig: 1 Punkt.',
    init(g) { const p = real(); const last = g.d.x; g.phase = 'vote'; g.d = { q: draw(g, 'stuhl'), x: pick(p.filter(y => y.pk !== last)).pk }; },
    view(g) {
      const o = it('stuhl', g.d.q), x = P(g.d.x), m = mine();
      const h = `<p class="tag">Auf dem heißen Stuhl</p>${who(x)}<h2 class="big">${g.d.x === net.pk ? 'Was nimmst du?' : `Was nimmt ${esc(x.name)}?`}</h2>`;
      if (g.phase === 'vote') return h + `<div class="duel">${o.map((t, i) => `<button data-a="ans" data-v="${i}" class="${m == i && m !== undefined ? 'on' : ''}" ${ui.tv ? 'disabled' : ''}>${t}</button>`).join('<span>oder</span>')}</div>` + waiting() + ctl(btn('Auflösen', 'step', '', 'main'));
      return h + `<div class="reveal"><strong class="mid">${o[g.d.w]}</strong><p>${g.d.ok.length ? 'Gewusst: ' + g.d.ok.map(p => esc(P(p).name)).join(', ') : 'Keiner hat’s gewusst. Kennt ihr euch überhaupt?'}</p></div>` + again('Nächste Person');
    },
    step(g, a) { if (!(g.d.x in a)) return toast(`${P(g.d.x).name} muss noch antworten.`), false; g.d.w = +a[g.d.x]; g.d.ok = Object.keys(a).filter(p => p !== g.d.x && +a[p] === g.d.w); g.d.ok.forEach(p => add(g, p, 1)); g.phase = 'res'; } },
  bombe: { n: 'Die Bombe', c: 'red', min: 2, s: 'Schnell antworten, schnell weitergeben',
    how: 'Die Bombe springt von Handy zu Handy. Hast du sie, sag laut einen Begriff zur Kategorie und tipp auf Weitergeben. Bei wem sie hochgeht, der geht leer aus. Alle anderen bekommen 1 Punkt.',
    init(g) { g.phase = 'tick'; g.d = { q: draw(g, 'bombe'), x: pick(real()).pk, left: 25000 + rnd(35000) }; },
    view(g) {
      const h = `<p class="tag">Kategorie</p><h2 class="big">${it('bombe', g.d.q)}</h2>`;
      if (g.phase === 'tick') return h + (g.d.x === net.pk && !ui.tv ? `<button class="bomb hot" data-a="pass"><b>Du hast die Bombe!</b><span>Begriff sagen, dann hier tippen</span></button>` : `<div class="bomb"><b>${esc(P(g.d.x).name)}</b><span>hat die Bombe</span></div>`) + ctl(btn('Abbrechen', 'home', '', 'ghost'));
      return h + `<div class="reveal boom"><strong class="huge">Bumm!</strong>${who(P(g.d.x))}<p>Alle anderen bekommen 1 Punkt.</p></div>` + again();
    } },
  rad: { n: 'Das Chaos-Rad', c: 'yellow', min: 2, s: 'Einer wird gezogen und muss liefern',
    how: 'Das Rad zieht eine Person und eine Aufgabe. Danach stimmen die anderen ab, ob sie bestanden hat: 3 Punkte.',
    init(g) { const last = g.d.x, p = players(); g.phase = 'do'; g.d = { q: draw(g, 'rad'), x: pick(p.filter(y => y.pk !== last)).pk }; },
    view(g) {
      const x = P(g.d.x);
      if (ui.spin === g.r) return `<h2 class="big">Und es trifft …</h2><div class="spin" id="spin"></div>`;
      const h = `${who(x)}<h2 class="big task">${it('rad', g.d.q)}</h2>`;
      if (g.phase === 'do') return h + (ui.tv ? '' : g.d.x === net.pk ? '<p class="mine">Du bist dran. Los!</p>' : `<div class="duel"><button data-a="ans" data-v="1" class="${mine() == 1 ? 'on' : ''}">Bestanden</button><button data-a="ans" data-v="0" class="${mine() === '0' ? 'on' : ''}">Durchgefallen</button></div>`) + waiting(audience(g.d.x)) + ctl(btn('Urteil verkünden', 'step', '', 'main'));
      return h + `<div class="reveal"><strong class="mid">${g.d.ok ? 'Bestanden!' : 'Durchgefallen!'}</strong><p>${g.d.ok ? '3 Punkte.' : 'Keine Punkte, aber Respekt.'}</p></div>` + again('Nochmal drehen');
    },
    step(g, a) { const v = Object.entries(a).filter(([k]) => k !== g.d.x).map(([, v]) => +v); g.d.ok = v.length > 0 && v.reduce((x, y) => x + y, 0) * 2 >= v.length; if (g.d.ok) add(g, g.d.x, 3); g.phase = 'res'; } },
  finale: { get n() { return silv() ? 'Mitternacht' : 'Das Finale'; }, c: 'pink', wide: true, min: 1, get s() { return silv() ? 'Countdown, Feuerwerk, Meisteragent' : 'Missionen aufdecken, Meisteragent küren'; },
    get how() { return !silv() ? 'Der Schlusspunkt eures Treffens: Alle Geheimmissionen werden aufgedeckt und der Meisteragent wird gekürt.' : 'Startet am besten kurz vor zwölf: alle Handys zählen gemeinsam runter. Danach werden alle Geheimmissionen aufgedeckt und der Meisteragent des Abends gekürt.'; },
    init(g) { g.phase = 'count'; g.d = {}; },
    view(g) {
      if (g.phase === 'count') return (silv() ? '<div class="clock" data-clock></div>' : '<h2 class="big">Alle da? Dann kommt jetzt raus, wer heute heimlich unterwegs war.</h2>') + ctl(btn('Missionen aufdecken und Sieger küren', 'step', '', 'main'), btn('Zurück zu den Spielen', 'home', '', 'ghost'));
      return missionChamp() + `<p class="lead">Alle Missionen stehen jetzt offen unter „Mission“.</p>` + ctl(btn('Zurück zu den Spielen', 'home', '', 'main'));
    },
    step(g) { g.phase = 'win'; g.reveal = true; } }
};
const drv = (g, l) => ui.tv ? '' : (g.d.x === net.pk || isHost()) ? `<div class="ctl">${btn(l, 'step', '', 'main')}${isHost() ? '<button class="link" data-a="home">Spiel abbrechen</button>' : ''}</div>` : `<p class="lead">${esc(P(g.d.x).name)} blättert selbst weiter.${may() ? ' <button class="link" data-a="takeover">Übernehmen</button>' : ''}</p>`;
// Pro Spiel genau ein Sieger. Bei Gleichstand gibt es ein Stechen.
const best = f => { const l = players().map(p => ({ p, n: f(p.pk) })), m = Math.max(0, ...l.map(x => x.n)); return m ? l.filter(x => x.n === m).map(x => x.p) : []; };
const crown = (w, title) => `<div class="champ"><p>${title}</p>${w.map(p => `${face(p)}<b>${esc(p.name)}</b>`).join('')}</div>`;
function champView(g) {
  const w = best(pk => g.scores[pk] || 0);
  if (!w.length) return `<h2 class="big">Diesmal hat keiner gewonnen</h2>` + ctl(btn('Noch eine Runde', 'next', '', 'main'), btn('Zurück zu den Spielen', 'home', '', 'ghost'));
  if (w.length > 1) return `<h2 class="big">Gleichstand!</h2><div class="chips">${w.map(p => who(p)).join('')}</div><p class="lead">Es kann nur einen Sieger geben. Spielt noch eine Runde als Stechen.</p>` + ctl(btn('Stechen starten', 'next', '', 'main'), btn('Ohne Sieger beenden', 'home', '', 'ghost'));
  return crown(w, `Sieger bei ${GAMES[g.game].n}`) + ctl(btn('Zurück zu den Spielen', 'home', '', 'main'));
}
const stage = g => g.phase === 'champ' ? champView(g) : GAMES[g.game].view(g);

/* ---------- Missionen ---------- */
const mText = m => esc(it('mission', m.i)[1].replace('{X}', m.x ? P(m.x).name : 'jemanden'));
function drawMission(m) {
  const usedAll = players().flatMap(p => (p.missions || []).map(y => y.i)), own = (m.missions || []).map(y => y.i), others = players().filter(p => p.pk !== net.pk);
  let pool = idx('mission', S()).filter(i => !own.includes(i) && (others.length || !ALL.mission[i][1].includes('{X}')));
  const fresh = pool.filter(i => !usedAll.includes(i)); if (fresh.length) pool = fresh; if (!pool.length) return;
  m.round = S().round; if (!S().miss) return;
  const i = pick(pool); m.missions.push({ i, s: 'open', a: Date.now(), p: 1, ...(ALL.mission[i][1].includes('{X}') ? { x: pick(others).pk } : {}) });
}
const missionChamp = () => { const w = best(missionScore); return w.length ? crown(w, w.length > 1 ? 'Gleichstand bei den Geheimmissionen' : 'Meisteragent des Abends') : '<p class="lead">Keiner hat bei den Missionen gepunktet.</p>'; };
const renew = () => { const us = players().flatMap(p => p.missions.map(y => y.i)); if (S().miss && idx('mission', S()).some(i => !us.includes(i)) && me().missions.some(x => !x.p || x.s === 'open' && !G().reveal && players().some(o => o.pk < net.pk && o.missions.some(y => y.s === 'open' && y.i === x.i)))) setMe(m => { m.missions = []; drawMission(m); }); };
// Neues Treffen: Missionen und Anliegen vom letzten Mal verschwinden auf jedem Handy.
function sync() { if (ui.screen !== 'app' || ui.tv || !known() || !me() || S().gone || (me().round || 0) >= S().round) return; setMe(m => { m.missions = []; drawMission(m); m.round = S().round; }); if (wishOf(net.pk)) put('b', { t: '' }); }
function missionView() {
  const m = me(), open = m.missions.find(x => x.s === 'open'), g = G(), swaps = m.missions.filter(x => x.s === 'swap').length;
  const log = players().flatMap(p => p.missions.filter(x => x.p && x.s !== 'swap' && (x.s !== 'open' || g.reveal)).map(x => ({ p, x }))).sort((a, b) => (b.x.t || 0) - (a.x.t || 0));
  return (g.reveal ? missionChamp() : '') + `<h1>${cut('Deine Mission')}</h1>` + (open ? hold(`<p class="mt">${mText(open)}</p>`) + `${g.reveal ? '<p class="mine">Die Missionen sind aufgedeckt. Du wurdest nicht erwischt!</p>' : `<div class="prog"><p><b>${open.c || 0} von ${goal(open)}</b> Etappen</p><div class="steps">${Array.from({ length: goal(open) }, (_, k) => `<i class="${k < (open.c || 0) ? 'on' : ''}"></i>`).join('')}</div>${full(open) ? '<p class="mine">Mission erfüllt! Jetzt nur nicht auffliegen.</p>' : btn('Etappe geschafft', 'mstep', '', 'main')}${open.c ? '<button class="link" data-a="mback">Eine Etappe zurück</button>' : ''}</div><p class="note">Du hast den ganzen Abend Zeit. Jede Etappe bringt 1 Punkt, die komplette Mission 5 extra. Wer errät, was du vorhast, bekommt 3 Punkte, und du ziehst eine neue Mission. Beim Aufdecken gewinnt der beste Agent.</p><div class="ctl">${btn('Ich wurde erwischt', 'mcaught', '')}${swaps < 2 ? btn(`Andere Mission (noch ${2 - swaps}×)`, 'mswap', '', 'ghost') : ''}</div>`}` : `<p class="note">Du hast gerade keine offene Mission.</p>${btn('Neue Mission ziehen', 'mnew', '', 'main')}`)
    + `<h2>Aufgedeckt</h2>` + (log.length ? `<ul class="log">${log.map(({ p, x }) => `<li>${who(p)}<p>${mText(x)}</p><small class="${x.s}">${x.s === 'caught' ? 'Erwischt von ' + esc(P(x.by).name) : 'Nie erwischt!'} · ${x.c || 0} von ${goal(x)} Etappen · ${mPts(x)} ${mPts(x) === 1 ? 'Punkt' : 'Punkte'}</small></li>`).join('')}</ul>` : '<p class="note">Noch wurde keiner erwischt. Achtet darauf, wer etwas im Schilde führt.</p>')
    + (g.reveal || !isLead() ? '' : btn('Alle Missionen aufdecken', 'sheet', 'reveal', 'ghost'));
}

/* ---------- Gebetsanliegen ---------- */
const wishOf = pk => all('b').find(x => x.pk === pk)?.v.t || '';
const wishCard = p => `<li>${who(p)}<p>${wishOf(p.pk) ? esc(wishOf(p.pk)) : '<span class="none">Noch nichts eingetragen</span>'}</p></li>`;
function prayView() {
  const own = wishOf(net.pk), others = players().filter(p => p.pk !== net.pk && wishOf(p.pk));
  return `<h1>${cut('Gebetsanliegen')}</h1>` + (own && !ui.editG ? `<ul class="log">${wishCard(P(net.pk))}</ul>${btn('Ändern', 'editwish', '', 'ghost')}${btn('Löschen', 'delwish', '', 'ghost')}` : `<p class="lead">Wofür dürfen die anderen beten?</p>${area('g', 'Dein Anliegen', 300)}${btn('Eintragen', 'wish', '', 'main')}<p class="note">Freiwillig. Dein Name steht dabei, und alle in dieser Gruppe können es lesen. Schreib nichts über andere, was sie nicht wollen. Mit „Eintragen“ bist du damit einverstanden. Löschen geht jederzeit.</p>`)
    + `<h2>Von den anderen</h2>` + (others.length ? `<ul class="log">${others.map(wishCard).join('')}</ul>` : '<p class="note">Noch keine Anliegen da.</p>') + btn('Kleine Gruppen bilden', 'sheet', 'pray', own ? 'main' : '');
}
GAMES.gebet = { n: 'Gebet', c: 'blue', hidden: true,
  init(g) { const n = g.d.n || 3, p = shuffle(players().map(x => x.pk)), k = Math.max(1, Math.floor(p.length / n)); g.phase = 'groups'; g.d = { n, gr: Array.from({ length: k }, (_, i) => p.filter((_, j) => j % k === i)) }; },
  view(g) {
    const list = a => `<ul class="log">${a.map(x => wishCard(P(x))).join('')}</ul>`;
    if (ui.tv) return `<div class="groups">${g.d.gr.map((a, i) => `<div><h2>Gruppe ${i + 1}</h2>${list(a)}</div>`).join('')}</div>`;
    const i = g.d.gr.findIndex(a => a.includes(net.pk));
    return (i < 0 ? '<h2 class="big">Such dir eine Gruppe aus</h2>' + g.d.gr.map((a, k) => `<h2>Gruppe ${k + 1}</h2>${list(a)}`).join('') : `<p class="tag">Gruppe ${i + 1}</p><h2 class="big">Deine Gruppe</h2>${list(g.d.gr[i])}`) + ctl(btn('Neu mischen', 'next', '', 'main'), btn('Beenden', 'home', '', 'ghost'));
  } };

/* ---------- Seiten ---------- */
const site = () => location.origin + location.pathname, link = () => site() + '#' + ui.code;
function qr() { const q = qrcode(0, 'M'); q.addData(link()); q.make(); return `<div class="qr">${q.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}</div>`; }
const logo = `<div class="logo"><span>Spiele für Jugend, Hauskreis und Freizeit</span>${cut(NAME.toUpperCase())}</div>`;
function sheet() {
  const s = ui.sheet; if (!s) return ''; let b = '';
  if (GAMES[s]) { const x = GAMES[s], few = (TAG[s] === 'alle' ? real() : players()).length < x.min; b = `<h2>${x.n}</h2><p>${x.how}</p><p><b>${phones(s)}</b></p>${few ? `<p class="note">Dafür braucht ihr mindestens ${x.min} Leute${TAG[s] === 'alle' ? ' mit Handy' : ''}.</p>` : may() ? btn('Für alle starten', 'start', s, 'main') : '<p class="note">In dieser Gruppe startet nur die Leitung die Spiele.</p>'}`; }
  if (s === 'abort') b = `<h2>Spiel wirklich abbrechen?</h2><p>Die Runde ist dann für alle vorbei.</p>${btn('Ja, abbrechen', 'home', '', 'main')}`;
  if (s === 'myrole') { const id = G().d.role?.[net.pk]; b = id && G().d.turned === net.pk ? `<p class="mute">Dein Vorbild ist raus, du bist zu den Wölfen übergelaufen.</p>` + roleSheet(id) : id ? roleSheet(id) + '<p class="note">Pass auf, dass keiner mitliest.</p>' : ''; }
  if (s === 'roles') { const inGame = [...Object.values(G().d.role || {}), ...(G().d.turned ? ['verraeter'] : [])]; b = `<h2>Alle Rollen in dieser Runde</h2>${Object.keys(R).filter(x => inGame.includes(x)).map(x => `<div class="rolei"><b>${R[x].e} ${R[x].n}</b><p>${R[x].t}</p></div>`).join('')}`; }
  if (s === 'how' && GAMES[G().game]) b = `<h2>${GAMES[G().game].n}</h2><p>${GAMES[G().game].how}</p>`;
  if (s === 'invite') b = `<h2>Leute einladen</h2><p>QR-Code scannen oder Link schicken. Wer den Link hat, kann mitmachen. Teil ihn deshalb nur in eurer Gruppe und nicht öffentlich.</p>${qr()}<p class="note">Code zum Abtippen: <b>${ui.code.match(/.{6}/g).join(' ')}</b></p>${btn('Link teilen', 'share', '', 'main')}`;
  if (s === 'tv') b = `<h2>Auf den Fernseher</h2><p>Öffne am Laptop diese Adresse und schließ ihn an den Fernseher an:</p><p class="url">${esc(link())}-TV</p>${btn('Dieses Gerät als Fernseher nutzen', 'gotv', '', 'main')}`;
  if (s === 'reveal') b = `<h2>Alle Missionen aufdecken?</h2><p>Dann sehen alle, wer was gemacht hat, und es gibt keine weiteren Missionspunkte. Das ist fürs Finale gedacht.</p>${btn('Ja, aufdecken', 'reveal', '', 'main')}`;
  if (s === 'caught') b = `<h2>Wer hat dich erwischt?</h2><div class="grid">${players().filter(p => p.pk !== net.pk).map(p => `<button class="pickp" data-a="caughtby" data-v="${p.pk}">${face(p)}${esc(p.name)}</button>`).join('')}</div>`;
  if (s === 'pray') b = `<h2>Kleine Gruppen bilden</h2><p>Alle werden zufällig aufgeteilt. Jeder sieht auf dem Handy seine Gruppe mit den Anliegen, der Fernseher zeigt alle Gruppen.</p>${[2, 3, 4].map(n => btn(`${n}er-Gruppen`, 'pray', n, 'main')).join('')}`;
  if (T.INFO[s]) b = T.INFO[s];
  if (s === 'rules') b = `<h2>So läuft ein Treffen</h2>${T.LEITFADEN}<h2>Alle Spiele</h2>${Object.entries(GAMES).filter(([k, x]) => !x.hidden && !S().off.includes(k)).map(([k, x]) => `<div class="rolei"><b>${x.n}</b><p>${x.how}</p><p class="note">${phones(k)}</p></div>`).join('')}`;
  if (s === 'round') b = `<h2>Neues Treffen starten?</h2><p>Alle bekommen eine neue Mission, und die Gebetsanliegen vom letzten Mal werden gelöscht. Fragen und Begriffe, die schon dran waren, kommen erst wieder, wenn alle durch sind.</p>${btn('Ja, neues Treffen', 'round', '', 'main')}`;
  if (s === 'end') b = `<h2>Gruppe für alle beenden?</h2><p>Auf jedem Handy werden die Daten dieser Gruppe gelöscht, sobald es die Seite das nächste Mal öffnet. Das lässt sich nicht rückgängig machen.</p>${btn('Ja, Gruppe beenden', 'end', '', 'main')}`;
  if (s === 'leave') b = `<h2>Gruppe verlassen?</h2><p>Dein Name, deine Zeichnung, deine Mission und dein Anliegen werden gelöscht.</p>${btn('Ja, alles von mir löschen', 'leave', '', 'main')}`;
  if (s.startsWith('kick:')) { const p = P(s.slice(5)); b = `<h2>${esc(p.name)} entfernen?</h2><p>Die Person ist dann aus allen Spielen raus. Willst du jemanden sicher aussperren, gründe eine neue Gruppe und teil den neuen Link.</p>${btn('Entfernen', 'kick', s.slice(5), 'main')}`; }
  return `<div class="back" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true">${b}${btn('Schließen', 'close', '', 'ghost')}</div>`;
}
// Wie viele Handys braucht ein Spiel?
const TAG = { wolf: 'alle', tabu: 'eins', mime: 'eins', nie: 'eins', fragen: 'eins', wer: 'alle', werwars: 'alle', karaoke: 'eins', bluff: 'alle', maulwurf: 'alle', stuhl: 'alle', bombe: 'alle', rad: 'eins', finale: 'eins' };
const phones = k => `Ab ${GAMES[k].min} ${GAMES[k].min === 1 ? 'Person' : 'Leuten'}, ${TAG[k] === 'eins' ? 'ein Handy reicht' : k === 'wolf' ? 'jeder braucht sein Handy nur kurz' : 'jeder mit Handy'}`;
const open = () => Object.entries(GAMES).filter(([k, x]) => !x.hidden && !S().off.includes(k) && (k !== 'finale' || S().miss || silv()));
const foot = () => `<p class="foot"><button class="link" data-a="sheet" data-v="rules">Anleitung</button><button class="link" data-a="sheet" data-v="privacy">Datenschutz</button><button class="link" data-a="sheet" data-v="imprint">Impressum</button><button class="link" data-a="sheet" data-v="credits">Lizenzen</button></p>`;
function home() {
  return `<h1>${cut('Was spielen wir?')}</h1><div class="cards">${open().map(([k, x]) => `<button class="card ${x.c} ${x.wide ? 'wide' : ''}" data-a="sheet" data-v="${k}">${icon(k)}<b>${x.n}</b><span>${x.s}</span></button>`).join('')}</div><div class="ctl">${btn('Leute einladen', 'sheet', 'invite')}${btn('Auf den Fernseher', 'sheet', 'tv')}</div>${foot()}`;
}
const peopleView = () => `<h1>${cut('Wer ist dabei?')}</h1><ul class="rank plain">${players().map(p => `<li>${who(p, p.pk === net.pk ? '<small>du</small>' : p.x ? '<small>ohne Handy</small>' : '')}${isLead() && p.pk !== net.pk ? `<button class="x" data-a="sheet" data-v="kick:${p.pk}" aria-label="${esc(p.name)} entfernen">×</button>` : ''}</li>`).join('')}</ul><div class="ctl">${isLead() ? btn('Gruppe einstellen', 'tab', 'set', 'main') : ''}${btn('Leute einladen', 'sheet', 'invite')}${btn('Mich neu zeichnen', 'redraw')}${btn('Andere Gruppe', 'groups', '', 'ghost')}${isLead() ? '' : btn('Gruppe verlassen', 'sheet', 'leave', 'ghost')}</div>${foot()}`;
/* ---------- Einstellungen der Leitung ---------- */
const opt = (k, v, l, d = '') => `<button class="pickp ${S()[k] === v ? 'on' : ''}" data-a="set" data-v="${k}:${v}" aria-pressed="${S()[k] === v}">${l}${d ? `<small>${d}</small>` : ''}</button>`;
const sw = (on, a, v, l, d = '') => `<button class="sw ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-a="${a}" data-v="${v}"><span><b>${l}</b>${d ? `<small>${d}</small>` : ''}</span><i></i></button>`;
function setView() {
  const s = S(), gone = everyone().filter(p => s.kicked.includes(p.pk));
  return `<h1>${cut('Gruppe einstellen')}</h1><h2>Alter</h2><div class="grid three">${Object.entries(T.AGE).map(([k, [l, d]]) => opt('age', k, l, d)).join('')}</div>
<h2>Anlass</h2><div class="grid three two">${opt('event', 'normal', 'Ganzes Jahr')}${opt('event', 'silvester', 'Silvester', 'mit Countdown')}</div>
<h2>Was ist dabei?</h2>${sw(s.miss, 'flip', 'miss', 'Geheimmissionen', 'Jeder hat eine heimliche Aufgabe')}${sw(s.pray, 'flip', 'pray', 'Gebetsanliegen', 'Alle in der Gruppe können sie lesen')}${sw(s.only, 'flip', 'only', 'Nur ich starte Spiele', 'Praktisch bei Kindern und großen Gruppen')}
<h2>Spiele</h2>${Object.entries(GAMES).filter(([k, x]) => !x.hidden && k !== 'finale').map(([k, x]) => sw(!s.off.includes(k), 'game', k, x.n, phones(k))).join('')}
<h2>Leute ohne Handy</h2><p class="lead">Sie kommen in Teams, können gezogen und gewählt werden.</p><input data-d="extra" maxlength="14" placeholder="Name" aria-label="Name der Person ohne Handy" value="${esc(ui.draft.extra || '')}">${btn('Hinzufügen', 'extra')}
${gone.length ? `<h2>Entfernt</h2><ul class="rank plain">${gone.map(p => `<li>${who(p)}<button class="link" data-a="unkick" data-v="${p.pk}">Wieder rein</button></li>`).join('')}</ul>` : ''}
<h2>Aufräumen</h2><div class="ctl">${btn('Neues Treffen starten', 'sheet', 'round')}${btn('Gruppe für alle beenden', 'sheet', 'end', 'ghost')}${btn('Fertig', 'tab', 'rang', 'main')}</div>`;
}
/* ---------- Startseite ---------- */
const mine4 = () => ls.get('runde:groups') || [];
const field = (k, ph, x = '') => `<input data-d="${k}" autocomplete="off" placeholder="${ph}" aria-label="${ph}" value="${esc(ui.draft[k] || '')}" ${x}>`;
const check = (k, l) => `<button class="sw chk ${ui.draft[k] ? 'on' : ''}" role="checkbox" aria-checked="${!!ui.draft[k]}" data-a="tick" data-v="${k}"><i></i><span>${l}</span></button>`;
const err = () => ui.err ? `<p class="err" role="alert">${ui.err}</p>` : '';
const startPage = () => `<main class="start">${logo}<p class="trial">Testversion</p>${ui.err ? `<div class="panel">${err()}</div>` : ''}${mine4().length ? `<div class="panel"><h2>Deine Gruppen</h2>${mine4().map(x => btn(esc(x.name), 'go', x.code, 'main')).join('')}</div>` : ''}<div class="panel"><h2>Neue Gruppe</h2><p>13 Spiele, Geheimmissionen und Gebetsanliegen. Du gründest die Gruppe, die anderen kommen per QR-Code dazu.</p>${btn('Gruppe gründen', 'create', '', 'main')}</div><div class="panel"><h2>Mitspielen</h2><p>Am einfachsten mit dem Link oder QR-Code deiner Gruppe. Sonst tipp den Code ein.</p>${field('code', 'Code', 'autocapitalize="characters" maxlength="24"')}${btn('Zur Gruppe', 'join', '', 'main')}</div>${foot()}</main>${sheet()}`;
const createPage = () => `<main class="start">${logo}<div class="panel"><h2>Gruppe gründen</h2>${field('gname', 'Name der Gruppe', 'maxlength="24"')}<h3>Für wen?</h3><div class="grid three">${Object.entries(T.AGE).map(([k, [l, d]]) => `<button class="pickp ${ui.age === k ? 'on' : ''}" data-a="age" data-v="${k}" aria-pressed="${ui.age === k}">${l}<small>${d}</small></button>`).join('')}</div><h3>Du leitest</h3>${field('name', 'Dein Name', 'maxlength="14"')}<input type="password" data-d="pw" autocomplete="new-password" placeholder="Passwort, mindestens 8 Zeichen" aria-label="Passwort, mindestens 8 Zeichen" value="${esc(ui.draft.pw || '')}"><p class="note">Mit Name und Passwort kannst du die Gruppe auch von einem anderen Gerät leiten. Zurücksetzen kann es niemand, also merk es dir gut.</p>${check('adult', 'Ich bin mindestens 18. Bei Teilnehmern unter 16 hole ich vorher das Einverständnis der Eltern ein.')}${check('ok', 'Ich habe die Datenschutzhinweise gelesen.')}<button class="link" data-a="sheet" data-v="privacy">Datenschutzhinweise lesen</button>${err()}${btn(ui.busy ? 'Moment …' : 'Gruppe gründen', 'found', '', 'main')}${btn('Zurück', 'groups', '', 'ghost')}</div></main>${sheet()}`;
function page() {
  const g = G(), run = g.game !== 'home' && GAMES[g.game];
  if (ui.screen === 'load') return `<main class="start">${logo}<p class="lead">${ui.slow ? 'Keine Verbindung. Prüf dein Internet. Manche WLANs sperren solche Seiten, dann hilft mobiles Netz.' : 'Verbinde …'}</p></main>`;
  if (ui.screen === 'start') return startPage();
  if (ui.screen === 'create') return createPage();
  if (ui.screen === 'login') return `<main class="start">${logo}<div class="panel"><h2>Du kommst zu „${esc(S().name)}“</h2>${field('name', 'Vorname oder Spitzname', 'maxlength="14"')}${ui.lead ? `<input type="password" data-d="pw" autocomplete="current-password" placeholder="Passwort der Leitung" aria-label="Passwort der Leitung" value="${esc(ui.draft.pw || '')}">` : `${field('pin', 'Vier Ziffern ausdenken', 'inputmode="numeric" maxlength="4"')}<p class="note">Mit Name und Ziffern kommst du auch auf einem anderen Handy wieder rein.</p>${check('ok', 'Ich bin mindestens 16, oder meine Eltern sind einverstanden. Die Datenschutzhinweise habe ich gelesen.')}<button class="link" data-a="sheet" data-v="privacy">Datenschutzhinweise lesen</button>`}${err()}${btn(ui.busy ? 'Moment …' : 'Weiter', 'login', '', 'main')}<button class="link" data-a="lead">${ui.lead ? 'Ich leite die Gruppe nicht' : 'Ich leite diese Gruppe'}</button></div>${foot()}</main>${sheet()}`;
  if (ui.screen === 'draw') return `<main class="draw"><h1>${cut('Zeichne dich selbst')}</h1><p>Mal eine Mini-Version von dir. So sehen dich alle im Spiel.</p><canvas id="pad" width="800" height="800" aria-label="Zeichenfläche"></canvas><div class="cols" role="group" aria-label="Farbe">${F.COL.map((c, i) => `<button data-a="col" data-v="${i}" class="${ui.col === i ? 'on' : ''}" style="--c:${c}" aria-label="${F.COLN[i]}" aria-pressed="${ui.col === i}"></button>`).join('')}</div><div class="tools"><div role="group" aria-label="Stiftbreite">${['Dünn', 'Mittel', 'Dick'].map((l, i) => `<button data-a="wid" data-v="${i}" class="${ui.wid === i ? 'on' : ''}" aria-label="${l}" aria-pressed="${ui.wid === i}"><u style="--w:${[5, 12, 26][i]}px"></u></button>`).join('')}</div><button class="link" data-a="undo">Zurück</button><button class="link" data-a="wipe">Alles weg</button></div>${btn('Fertig, das bin ich!', 'drawn', '', 'main')}${ui.fresh ? '' : btn('Abbrechen', 'nodraw', '', 'ghost')}</main>`;
  if (ui.tv) return `<main class="tv ${run ? run.c : ''}">${run ? `<header><b>${run.n}</b>${mark()}</header><section class="stage">${stage(g)}</section>` : `<header><b>${esc(S().name)}</b>${silv() ? mark() : ''}</header><section class="lobby"><div>${logo}<p>Zum Mitmachen den QR-Code scannen.</p>${qr()}</div><div><h2>Schon dabei: ${players().length}</h2><div class="chips">${players().map(p => who(p)).join('')}</div></div></section>`}</main>`;
  if (S().kicked.includes(net.pk)) return `<main class="start">${logo}<div class="panel"><h2>Du bist gerade nicht dabei</h2><p>Die Leitung kann dich wieder reinholen.</p>${btn('Meine Daten löschen', 'leave', '', 'main')}${btn('Andere Gruppe', 'groups', '', 'ghost')}</div></main>`;
  const t = ui.tab === 'mission' && !S().miss || ui.tab === 'gebet' && !S().pray ? 'spiele' : ui.tab, body = t === 'mission' ? missionView() : t === 'gebet' ? prayView() : t === 'set' && isLead() ? setView() : t === 'rang' || t === 'set' ? peopleView() : run ? stage(g) + (run.how ? '<button class="link rules" data-a="sheet" data-v="how">So geht das Spiel</button>' : '') : home();
  const tab = (k, l, n = '') => `<button data-a="tab" data-v="${k}" class="${t === k || k === 'rang' && t === 'set' ? 'on' : ''}" ${t === k ? 'aria-current="page"' : ''}>${l}${n}</button>`;
  return `<header class="top"><b>${t === 'spiele' && run ? run.n : esc(S().name)}</b><span class="${net.online ? '' : 'off'}">${net.online ? silv() ? '<span data-mini></span>' : t === 'spiele' && run ? esc(S().name) : '' : 'Verbinde …'}</span></header><main class="${t === 'spiele' && run ? 'stage ' + run.c : ''}">${body}</main><nav>${tab('spiele', run ? 'Läuft' : 'Spiele')}${S().miss ? tab('mission', 'Mission') : ''}${S().pray ? tab('gebet', 'Gebet') : ''}${tab('rang', 'Leute')}</nav>${sheet()}`;
}

let lastHtml = '', queued = false, holding = false;
function render() { if (!queued) { queued = true; setTimeout(paint, 30); } }
function paint() {
  queued = false; if (holding) return; if (ui.code && known() && S().gone && ui.screen !== 'start') return void gone(); sync(); const g = G();
  if (ui.screen === 'app' && g.r !== ui.lastR) { if (['abort', 'how', 'myrole', 'roles'].includes(ui.sheet)) ui.sheet = null; if (g.game !== 'home') { ui.tab = 'spiele'; ui.sheet = null; if (g.game !== 'home') navigator.vibrate?.(80); if (g.game === 'rad' && g.phase === 'do') startSpin(g); } ui.lastR = g.r; ui.draft.w = ui.draft.b = ''; }
  const h = page(); if (h === lastHtml) return; lastHtml = h;
  const f = document.activeElement?.dataset?.d, pos = document.activeElement?.selectionStart, sc = document.scrollingElement.scrollTop, k = ui.screen + ui.tab + key(g) + (g.d.st ?? '');
  app.innerHTML = h;
  if (f) { const e = app.querySelector(`[data-d="${f}"]`); if (e) { e.value = ui.draft[f] || ''; e.focus({ preventScroll: true }); try { e.setSelectionRange(pos, pos); } catch {} } }
  const pad = $('#pad'); if (pad) F.paintTo(pad, ui.art);
  document.scrollingElement.scrollTop = k === ui.view ? sc : 0; ui.view = k; tickClock(); effects(g);
}
net.onchange = render;

/* ---------- Effekte: Ton, Bombe, Rad, Feuerwerk ---------- */
let ac; const beep = (f = 880, d = .06, type = 'square', v = .12) => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), n = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); if (type === 'sawtooth') o.frequency.exponentialRampToValueAtTime(30, ac.currentTime + d); n.gain.setValueAtTime(v, ac.currentTime); n.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(n).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch {} };
let bomb = null, fxKey = '';
function effects(g) {
  const mineB = g.game === 'bombe' && g.phase === 'tick' && g.d.x === net.pk && !ui.tv;
  if (mineB && bomb?.rev !== g.rev) { clearTimeout(bomb?.t); bomb = { rev: g.rev, t0: Date.now(), left: g.d.left }; navigator.vibrate?.(120); const tick = () => { const l = bomb.left - (Date.now() - bomb.t0); if (l <= 0) { bomb = null; setG(x => { if (x.game !== 'bombe' || x.phase !== 'tick') return false; x.phase = 'boom'; players().forEach(p => p.pk !== x.d.x && add(x, p.pk, 1)); }); return; } beep(700); bomb.t = setTimeout(tick, Math.min(l, 180 + l / 45)); }; tick(); }
  if (!mineB && bomb) { clearTimeout(bomb.t); bomb = null; }
  teamClock(g);
  const k = g.r + g.phase; if (k !== fxKey) { const first = !fxKey; fxKey = k; if (first) return; if (g.phase === 'boom') { beep(300, .9, 'sawtooth', .4); navigator.vibrate?.([200, 60, 400]); } if (g.phase === 'win' || g.phase === 'champ' && best(x => g.scores[x] || 0).length === 1) fireworks(9000); }
}
function startSpin(g) { ui.spin = g.r; const names = players(); let n = 0; const go = () => { const e = $('#spin'); if (e) e.innerHTML = who(names[n % names.length]); beep(500 + n * 12, .04); if (n++ < 20) setTimeout(go, 50 + n * 9); else { ui.spin = null; render(); } }; setTimeout(go, 80); }
const cv = $('#fx'), cx = cv.getContext('2d'); let sparks = [], until = 0, raf = 0;
function fireworks(ms) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; until = Date.now() + ms; cv.width = innerWidth; cv.height = innerHeight; if (!raf) raf = requestAnimationFrame(fly); }
function fly() {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (Date.now() < until && Math.random() < .07) { const x = Math.random() * cv.width, y = cv.height * (.1 + Math.random() * .45), c = pick(['#ffc21a', '#ff5a4f', '#ff9ec2', '#5fe0d0', '#fff3dc']); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28, s = 2 + Math.random() * 3.5; sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, c }); } }
  sparks = sparks.filter(p => p.l > 0); for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.vy += .05; p.vx *= .985; p.l -= .014; cx.globalAlpha = Math.max(0, p.l); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 2.6, 0, 7); cx.fill(); } cx.globalAlpha = 1;
  raf = sparks.length || Date.now() < until ? requestAnimationFrame(fly) : 0;
}
const target = () => { const n = new Date(); return n.getMonth() === 0 && n.getDate() < 3 ? null : new Date(n.getFullYear() + 1, 0, 1); };
let hadTarget = target() !== null;
function tickClock() {
  if (turnT) teamClock(G()); if (!silv()) return;
  const t = target(); let s = '', big = '';
  if (!t) { s = 'Frohes neues Jahr!'; big = `<b>${new Date().getFullYear()}</b><span>Frohes neues Jahr!</span>`; if (hadTarget) { hadTarget = false; fireworks(45000); beep(1046, .8, 'triangle', .3); navigator.vibrate?.([300, 100, 300, 100, 600]); } }
  else { const d = Math.max(0, Math.ceil((t - Date.now()) / 1000)), p = x => String(x).padStart(2, '0'); s = `${p(Math.floor(d / 3600))}:${p(Math.floor(d / 60) % 60)}:${p(d % 60)}`; big = d <= 60 ? `<b class="last">${d}</b>` : `<span>Noch</span><b>${s}</b>`; if (d <= 10 && G().game === 'finale') beep(660, .12); }
  document.querySelectorAll('[data-mini]').forEach(e => e.textContent = t ? 'noch ' + s : s); document.querySelectorAll('[data-clock]').forEach(e => { if (e.innerHTML !== big) e.innerHTML = big; });
}
setInterval(tickClock, 1000); setInterval(render, 30000);
let tt; function toast(m) { const e = $('#toast'); e.textContent = m; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 2600); }

/* ---------- Aktionen ---------- */
const url = (code, tv) => location.pathname + location.search + (code ? '#' + code + (tv ? '-TV' : '') : '');
const fromUrl = () => { const [c, t] = location.hash.slice(1).split('-'); return { code: c.toUpperCase(), tv: t === 'TV' }; };
const keep = () => ls.set('runde:groups', [{ code: ui.code, name: S().name }, ...mine4().filter(x => x.code !== ui.code)].slice(0, 12));
const drop = code => { ls.set('runde:groups', mine4().filter(x => x.code !== code)); try { localStorage.removeItem('show:' + code); localStorage.removeItem('art:' + code + net.pk); } catch {} };
const toStart = msg => { try { if (msg) sessionStorage.setItem('runde:msg', msg); } catch {} history.replaceState(null, '', url()); location.reload(); };
// Die Leitung hat die Gruppe beendet: eigene Daten löschen und raus.
let going = false; async function gone() { if (going) return; going = true; if (net.pk && !ui.tv && me()) await wipe(); drop(ui.code); setTimeout(() => toStart('Diese Gruppe wurde von der Leitung beendet. Deine Daten sind gelöscht.'), 1200); }
async function enter(code, tv) {
  ui.code = code; ui.tv = tv; ui.err = ''; ui.screen = 'load'; render(); history.replaceState(null, '', url(code, tv));
  await openGroup(code); await net.ready;
  const own = ls.get('show:' + code); if (own?.s && !known()) store('s', own.pk, 1, own.s);
  if (!known()) { if (!net.online) { ui.slow = true; render(); while (!known()) await new Promise(f => setTimeout(f, 1000)); ui.slow = false; } else return toStart('Diese Gruppe gibt es nicht oder nicht mehr. Frag nach einem neuen Link.'); }
  if (S().gone) return void gone();
  if (tv) { setUser(guest()); ui.screen = 'app'; ui.lastR = G().r; return render(); }
  const s = ls.get('show:' + code);
  if (s) { setUser({ sk: Uint8Array.from(s.sk), pk: s.pk }); if (s.p) store('p', s.pk, s.at || 1, s.p); if (me()) { ui.screen = 'app'; if (net.online && !net.got.has('p:' + net.pk)) put('p', me()); renew(); keep(); if (isLead() && (!net.got.has('s:' + net.pk) || Date.now() / 1000 - all('s')[0].at > 3 * 86400)) put('s', S()); remember(); needArt(); return render(); } }
  ui.screen = 'login'; render();
}
// Wer noch keine Zeichnung hat, malt sich jetzt. Die eigene Zeichnung liegt zusätzlich auf dem Handy.
const artKey = () => 'art:' + ui.code + net.pk;
function needArt() { if (artOf(net.pk)) return; const d = ls.get(artKey()); if (F.valid(d)) return void put('f', { d }); ui.art = []; ui.fresh = 'old'; ui.screen = 'draw'; }

const A = {
  async login() {
    const name = (ui.draft.name || '').trim(), pin = ui.lead ? ui.draft.pw || '' : ui.draft.pin || ''; if (ui.busy) return;
    if (name.length < 2) return void (ui.err = 'Gib deinen Namen ein, mindestens zwei Buchstaben.'); if (!ui.lead && !/^\d{4}$/.test(pin)) return void (ui.err = 'Denk dir genau vier Ziffern aus.');
    if (!ui.lead && !ui.draft.ok) return void (ui.err = 'Setz noch den Haken zum Einverständnis.');
    if (!net.online) return void (ui.err = 'Gerade keine Verbindung. Prüf dein Internet und versuch es gleich nochmal.');
    ui.busy = true; ui.err = ''; render(); beep(660, .05); const u = await deriveUser(name, pin); ui.busy = false;
    if (ui.lead && await tail(ui.code.slice(0, 10), u.pk) !== ui.code.slice(10)) { ui.err = 'Name oder Passwort der Leitung stimmt nicht.'; return render(); }
    const same = everyone().find(p => p.name.toLowerCase() === name.toLowerCase());
    if (same && same.pk !== u.pk) { ui.err = `${esc(name)} gibt es hier schon. Falls du das bist, stimmen die Ziffern nicht. Sonst nimm einen Spitznamen.`; return render(); }
    setUser(u); ui.draft.pw = ''; keep();
    if (me()) { renew(); remember(); ui.screen = 'app'; ui.tab = 'spiele'; ui.lastR = null; needArt(); return render(); }
    ui.newName = name; ui.art = []; ui.fresh = 'new'; ui.screen = 'draw'; render();
  },
  col(v) { ui.col = +v; }, wid(v) { ui.wid = +v; }, undo() { ui.art.pop(); F.paintTo($('#pad'), ui.art); }, wipe() { ui.art = []; F.paintTo($('#pad'), ui.art); },
  redraw() { ui.art = structuredClone(artOf(net.pk) || []); ui.fresh = null; ui.screen = 'draw'; }, nodraw() { ui.screen = 'app'; },
  async drawn() {
    if (ui.busy) return; if (!F.valid(ui.art)) return toast('Mal erst etwas auf die Fläche.');
    ui.busy = true; const isNew = ui.fresh === 'new', d = ui.art; ls.set(artKey(), d); await put('f', { d });
    if (isNew) { const m = { name: ui.newName, missions: [] }; drawMission(m); await put('p', m); remember(); ui.tab = isLead() ? 'set' : S().miss ? 'mission' : 'spiele'; ui.lastR = G().game === 'home' ? G().r : null; }
    ui.busy = false; ui.fresh = null; ui.screen = 'app'; render();
  },
  tick(k) { ui.draft[k] = !ui.draft[k]; ui.err = ''; }, age(k) { ui.age = k; }, lead() { ui.lead = !ui.lead; ui.err = ''; },
  create() { ui.screen = 'create'; ui.err = ''; ui.age = ''; }, groups() { toStart(); },
  go(c) { location.hash = c; }, join() { const raw = (ui.draft.code || '').trim(), c = (raw.includes('#') ? raw.split('#').pop() : raw).replace(/-TV$/i, '').replace(/[\s-]/g, '').toUpperCase(); if (!okCode(c)) return void (ui.err = 'Der Code hat 18 Zeichen. Schau nochmal genau hin.'); location.hash = c; },
  async found() {
    const d = ui.draft, gname = (d.gname || '').trim(), name = (d.name || '').trim(); if (ui.busy) return;
    ui.err = gname.length < 2 ? 'Gib deiner Gruppe einen Namen.' : !ui.age ? 'Wähl aus, für wen die Gruppe ist.' : name.length < 2 ? 'Gib deinen Namen ein, mindestens zwei Buchstaben.' : (d.pw || '').length < 8 ? 'Das Passwort braucht mindestens 8 Zeichen.' : !d.adult || !d.ok ? 'Setz noch beide Haken.' : ''; if (ui.err) return;
    ui.busy = true; render(); const rand = randomCode(); net.code = rand; const u = await deriveUser(name, d.pw), code = rand + await tail(rand, u.pk);
    d.pw = ''; ui.code = code; await openGroup(code); setUser(u);
    for (let i = 0; i < 40 && !net.online; i++) await new Promise(f => setTimeout(f, 250));
    ui.busy = false; if (!net.online) { ui.code = ''; ui.err = 'Gerade keine Verbindung. Lade die Seite neu und versuch es nochmal.'; return render(); }
    const kids = ui.age === 'kids'; await put('s', { ...S0, name: gname, age: ui.age, only: kids, pray: !kids, off: kids ? ['wolf'] : [] });
    history.replaceState(null, '', url(code)); keep(); ui.newName = name; ui.art = []; ui.fresh = 'new'; ui.screen = 'draw'; render();
  },
  set(v) { const [k, x] = v.split(':'); setS(s => { s[k] = x; if (k === 'age' && x === 'kids') { s.only = true; s.pray = false; s.off = [...new Set([...s.off, 'wolf'])]; } }); remember(); if (v === 'age:kids') toast('Kindermodus: Gebetsanliegen und Werwolf sind aus.'); }, flip(k) { setS(s => { s[k] = !s[k]; }); remember(); },
  game(k) { setS(s => { s.off = s.off.includes(k) ? s.off.filter(x => x !== k) : [...s.off, k]; }); remember(); },
  extra() { const n = (ui.draft.extra || '').trim(); if (n.length < 2) return toast('Gib einen Namen ein.'); if (everyone().some(p => p.name.toLowerCase() === n.toLowerCase())) return toast('Den Namen gibt es schon.'); ui.draft.extra = ''; setS(s => { s.extra.push({ id: 'x' + Date.now().toString(36), name: n }); }); remember(); },
  unkick(v) { setS(s => { s.kicked = s.kicked.filter(x => x !== v); }); remember(); },
  round() { ui.sheet = null; setS(s => { s.round = Date.now(); }); setG(g => { g.scores = {}; g.reveal = false; g.game = 'home'; g.phase = ''; g.d = {}; g.r = Date.now().toString(36); }); remember(); toast('Neues Treffen gestartet.'); },
  async end() { ui.sheet = null; await put('g', { ...structuredClone(G0), rev: G().rev + 1, ts: Date.now() }); await setS(s => { Object.assign(s, { gone: true, extra: [], kicked: [], name: '' }); }); render(); },
  async leave() { ui.sheet = null; going = true; if (all('g').some(x => x.pk === net.pk)) await put('g', G() === all('g').find(x => x.pk === net.pk).v ? { ...structuredClone(G0), used: G().used, rev: G().rev + 1, ts: Date.now() } : { rev: 0 }); await wipe(); drop(ui.code); setTimeout(() => toStart('Du hast die Gruppe verlassen. Deine Daten sind gelöscht.'), 1200); },
  tab(v) { ui.tab = v; ui.sheet = null; }, sheet(v) { ui.sheet = v; }, close() { ui.sheet = null; },
  start(k) { ui.sheet = null; if (!may()) return; setG(g => { g.game = k; g.scores = {}; g.host = net.pk; g.r = Date.now().toString(36) + rnd(999); GAMES[k].init(g); }); },
  next() { setG(g => { if (g.phase === 'vote') return false; g.host = net.pk; g.r = Date.now().toString(36) + rnd(999); GAMES[g.game].init(g); }); },
  home() { setG(g => { g.game = 'home'; g.phase = ''; g.d = {}; g.r = Date.now().toString(36); }); },
  step() { const a = answers(); setG(g => GAMES[g.game]?.step?.(g, a)); },
  champ() { setG(g => { g.phase = 'champ'; }); },
  tgo() { setG(g => { if (g.phase !== 'ready') return false; g.phase = 'act'; g.d.n = 0; nextWord(g); }); beep(880, .15); },
  tok() { setG(g => { if (g.phase !== 'act') return false; g.d.n++; nextWord(g); }); beep(1000, .08); }, tskip() { setG(g => { if (g.phase !== 'act') return false; nextWord(g); }); }, tstop: teamStop,
  crown() { setG(g => { g.phase = 'crown'; }); }, crownp(v) { setG(g => { g.scores = { [v]: 1 }; g.phase = 'champ'; }); },
  takeover() { setG(g => { g.host = net.pk; }); },
  speaker(v) { setG(g => { if (g.phase !== 'pick') return false; g.d = { x: v || pick(players()).pk, q: draw(g, 'decks') }; g.phase = 'title'; }); },
  ans(v) { answer(v); beep(520, .04); },
  send(id) { const t = (ui.draft[id] || '').trim(); if (!t) return toast('Schreib erst etwas rein.'); ui.draft[id] = ''; answer(t); },
  pass() { const b = bomb; if (!b) return; setG(g => { if (g.phase !== 'tick' || g.d.x !== net.pk) return false; g.d.left = Math.max(1, b.left - (Date.now() - b.t0)); const o = real().filter(p => p.pk !== net.pk); g.d.x = pick(o).pk; }); },
  mstep() { let f; setMe(m => { const x = m.missions.find(y => y.s === 'open'); if (full(x)) return; x.c = (x.c || 0) + 1; f = full(x); }); if (f) { toast('Mission erfüllt! 5 Punkte extra.'); fireworks(2500); } },
  mback() { setMe(m => { const x = m.missions.find(y => y.s === 'open'); x.c = Math.max(0, (x.c || 0) - 1); }); },
  wstart(v) { ui.hist = []; ui.sel = []; ui.cast = false; setG(g => { if (g.phase !== 'setup') return false; const n = v || pick(real()).pk, rest = shuffle(real().map(p => p.pk).filter(p => p !== n)), cards = g.d.cards?.length === rest.length ? g.d.cards : W.deck(rest.length, shuffle); g.host = n; g.d = { role: Object.fromEntries(rest.map((p, i) => [p, cards[i]]).sort((a, b) => P(a[0]).name.localeCompare(P(b[0]).name))), out: [], fell: [], round: 0 }; g.phase = 'roles'; }); },
  wmix() { setG(g => { if (g.phase !== 'setup') return false; g.d.cards = W.deck(Math.max(0, real().length - 1), shuffle); }); },
  wpick(p) { const g = G(), n = g.phase === 'night' ? STEP[g.d.steps[g.d.st]](g.d).n : 1; ui.sel = ui.sel.includes(p) ? ui.sel.filter(x => x !== p) : [...ui.sel, p].slice(-n); },
  wnext(v) { const old = G(); ui.hist.push(structuredClone({ phase: old.phase, d: old.d })); setG(g => { wolfNext(g, v); }); ui.sel = []; if (G().phase === 'end') ui.hist = []; },
  wback() { const h = ui.hist.pop(); ui.sel = []; if (h) setG(g => { g.phase = h.phase; g.d = h.d; }); },
  wcast() { ui.cast = !ui.cast; },
  judge(i) { setG(g => { const o = g.phase === 'res' && g.game === 'bluff' && g.d.o[i]; if (!o || !o.by) return false; o.ok = o.ok ? 0 : 1; add(g, o.by, o.ok ? 3 : -3); }); },
  wish() { const t = (ui.draft.g || '').trim(); ui.editG = false; put('b', { t }); toast(t ? 'Dein Anliegen ist drin.' : 'Dein Anliegen ist gelöscht.'); },
  delwish() { ui.draft.g = ''; ui.editG = false; put('b', { t: '' }); toast('Dein Anliegen ist gelöscht.'); },
  editwish() { ui.draft.g = wishOf(net.pk); ui.editG = true; },
  pray(n) { ui.sheet = null; setG(g => { g.game = 'gebet'; g.host = net.pk; g.r = Date.now().toString(36) + rnd(999); g.d = { n: +n }; GAMES.gebet.init(g); }); },
  mcaught() { ui.sheet = 'caught'; },
  caughtby(v) { ui.sheet = null; setMe(m => { const x = m.missions.find(y => y.s === 'open'); x.s = 'caught'; x.by = v; x.t = Date.now(); drawMission(m); }); toast('Erwischt! Neue Mission, neues Glück.'); },
  mswap() { setMe(m => { m.missions.find(y => y.s === 'open').s = 'swap'; drawMission(m); }); toast('Neue Mission liegt bereit.'); },
  mnew() { setMe(drawMission); },
  reveal() { ui.sheet = null; setG(g => { g.reveal = true; }); },
  kick(v) { ui.sheet = null; setS(s => { if (v[0] === 'x') s.extra = s.extra.filter(x => x.id !== v); else s.kicked.push(v); }); remember(); },
  async share() { const d = { title: NAME, text: `Komm in unsere Gruppe „${S().name}“:`, url: link() }; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.url); toast('Link kopiert'); } } catch {} },
  gotv() { location.hash = ui.code + '-TV'; }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; A[b.dataset.a](b.dataset.v); render(); });
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-hold]'); if (h) { holding = true; h.classList.add('open'); }
});
// Zeichnen mit Finger, Stift oder Maus
let line = null; const at = (e, r) => [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
const used = () => ui.art.reduce((n, x) => n + x[2].length, 0);
document.addEventListener('pointerdown', e => {
  if (e.target.id !== 'pad' || line) return; e.preventDefault(); if (used() > F.MAX - 40 || ui.art.length > 390) return toast('Mehr passt nicht drauf. Nimm etwas zurück.');
  const q = at(e, e.target.getBoundingClientRect()); line = { id: e.pointerId, s: [ui.col, ui.wid, F.enc(...q)], q }; ui.art.push(line.s); F.paintTo(e.target, ui.art);
});
document.addEventListener('pointermove', e => {
  if (!line || e.pointerId !== line.id) return; const pad = $('#pad'); if (!pad) return void (line = null); const r = pad.getBoundingClientRect();
  for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const q = at(x, r); if (Math.hypot(q[0] - line.q[0], q[1] - line.q[1]) < .012 || used() > F.MAX - 4) continue; line.s[2] += F.enc(...q); line.q = q; }
  F.paintTo(pad, ui.art);
});
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => { if (line && e.pointerId === line.id) line = null; }));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.sheet) { ui.sheet = null; render(); } if ((e.key === ' ' || e.key === 'Enter') && e.target.matches?.('[data-hold]')) { e.preventDefault(); e.target.classList.toggle('open'); } if (e.key === 'Enter' && e.target.matches?.('.panel input')) ((ui.screen === 'login' ? A.login() : ui.screen === 'create' ? A.found() : document.activeElement?.dataset.d === 'code' && A.join()), render()); });
const release = () => { if (holding) { holding = false; document.querySelectorAll('.hold.open').forEach(x => x.classList.remove('open')); render(); } };
['pointerup', 'pointercancel', 'blur'].forEach(t => addEventListener(t, release));
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });
document.addEventListener('input', e => { const d = e.target.dataset?.d; if (d) ui.draft[d] = e.target.value; });
addEventListener('hashchange', () => { const u = fromUrl(); if (u.code !== ui.code || u.tv !== ui.tv) location.reload(); });
window.__show = { G, S, players, real, net, ui, me, isLead };
const u0 = fromUrl(); try { ui.err = sessionStorage.getItem('runde:msg') || ''; sessionStorage.removeItem('runde:msg'); } catch {}
if (okCode(u0.code)) enter(u0.code, u0.tv); else { if (u0.code) ui.err = 'Der Link ist unvollständig. Lass ihn dir nochmal schicken.'; render(); }
