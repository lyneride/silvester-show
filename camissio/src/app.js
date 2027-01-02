import confetti from 'canvas-confetti';
import * as W from '../../src/wolf.js';
import { IC } from './icons.js';
import { RI } from './rollen.js';
import { MEHR, CHAOS, PLAN } from './mehr.js';
import { THEMEN, RAHMEN, UEBER, PAARE, DIA, SCHLUSS } from './vortrag.js';
import { FOTOS } from './fotos.js';
import * as Ton from './ton.js';
import { net, openGroup, randomCode, tail, okCode, setUser, guest, put, all as docs } from '../../neu/src/net.js';
import { getPublicKey } from 'nostr-tools/pure';
import qrcode from 'qrcode-generator';
const { ton } = Ton;

/* ---------- Grundlagen ---------- */
const app = document.getElementById('app'), $ = (q, e = app) => e.querySelector(q), $$ = (q, e = app) => [...e.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zuf = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const misch = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = zuf(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const brumm = p => { try { navigator.vibrate?.(p); } catch (e) { /* egal */ } };
const KEY = 'camissio-spiele';
let S = { leute: [], stumm: false, alt: {}, eigen: {}, letzt: '', m: null, g: null, t: 0, netz: null, tz: 0 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* leer */ }
// Neuer Kartensatz: alte Nummern passen nicht mehr
if (S.satz !== 2) { S.satz = 2; S.alt = {}; S.g = null; }
let gast = false;
const merk = () => { S.g = gast ? null : G; S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* privat */ } if (S.netz?.host) sende(); };
let G = null, wo = 'start', uhr = 0, raf = 0, folge = [], spur = null, schloss = null;
const basis = n => MEHR[n] || [];
// Reihenfolge: feste Karten zuerst, eigene Karten am Ende
const vorrat = n => [...basis(n), ...(S.eigen[n] || []).map(x => n === 'maulwurf' ? ['Von euch', esc(x)] : esc(x))];
// Zieht etwas, das auf diesem Handy schon länger nicht dran war
function zieh(n, k = 1) {
  const l = vorrat(n), a = S.alt[n] = (S.alt[n] || []).filter(i => i < l.length); let r = [];
  while (r.length < k) { let f = l.map((_, i) => i).filter(i => !a.includes(i) && !r.includes(i)); if (!f.length) { a.length = 0; f = l.map((_, i) => i).filter(i => !r.includes(i)); if (!f.length) break; } const ei = f.filter(i => i >= l.length - (S.eigen[n] || []).length); if (ei.length && zuf(2)) f = ei; const i = f[zuf(f.length)]; r.push(i); a.push(i); }
  return k === 1 ? l[r[0]] : r.map(i => l[i]);
}
const nm = i => S.leute[i] ?? '?', N = i => esc(nm(i)), alle = () => S.leute.map((_, i) => i);
const und = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l.at(-1);
const spaeter = (f, ms) => { const t = setTimeout(f, ms); folge.push(t); return t; };
function halt() { clearInterval(uhr); cancelAnimationFrame(raf); folge.forEach(clearTimeout); folge = []; spur?.stop(); spur = null; }
async function wach(an) { try { if (an && !schloss && document.visibilityState === 'visible') { schloss = await navigator.wakeLock.request('screen'); schloss.onrelease = () => { schloss = null; }; } else if (!an) { await schloss?.release(); } } catch (e) { /* geht hier nicht */ } }

/* ---------- Bausteine ---------- */
const INK = '#20343c', FA = ['#ff6e3e', '#a6d6cb', '#f6dd5b', '#b4d88b', '#babfff', '#f5ac99'];
const C = { or: '#ff6e3e', mi: '#a6d6cb', ye: '#f6dd5b', gr: '#b4d88b', li: '#babfff', la: '#f5ac99', na: '#1c4554', pe: '#007d99', grei: '#f0f2ed' };
const DUNKEL = [C.na, C.pe];
let sid = 0;
function stick(name, farbe, px, dreh = 0, kl = '') {
  const id = 'q' + ++sid, L = Math.max(name.length, 3), fs = Math.min(54, 185 / (.66 * L)), B = 'font-family="Bebas,Impact,sans-serif" letter-spacing="1.5" text-anchor="middle" font-size="32"';
  return `<svg class="st ${kl}" viewBox="0 0 200 200" width="${px}" height="${px}" role="img" aria-label="${esc(name)}" style="rotate:${dreh}deg"><clipPath id="${id}"><circle cx="100" cy="100" r="88"/></clipPath><circle cx="100" cy="100" r="97" fill="#fff" stroke="${INK}" stroke-width="4"/><g clip-path="url(#${id})"><path fill="${farbe}" d="M0 0h200v200H0z"/><path fill="#fff" d="M0 66h200v68H0z"/><path d="M0 66h200v5H0zM0 129h200v5H0z" fill="${INK}" opacity=".9"/><path d="M170 0C196 90 150 176 40 182v20h170V0z" fill="${INK}" opacity=".13"/></g><text x="100" y="54" ${B} fill="${INK}">CAMISSIO</text><text x="100" y="166" ${B} fill="${INK}">LET’S GO</text><text x="100" y="${(101 + fs * .35).toFixed(0)}" font-size="${fs.toFixed(0)}" font-family="Marker,cursive" fill="${INK}" text-anchor="middle">${esc(name)}</text><path d="M24 82C30 50 52 28 84 21" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/></svg>`;
}
const st = (i, px, dreh = -5, kl = '') => stick(nm(i), FA[i % 6], px, dreh, kl);
const ic = (k, px, l = IC) => `<svg viewBox="0 0 100 100" width="${px}" height="${px}" aria-hidden="true" style="flex:none">${l[k]}</svg>`;
const b = (t, a, o = {}) => `<button class="btn ${o.c || ''} ${o.g ? 'g' : ''}" data-a="${a}" ${o.v != null ? `data-v="${esc(o.v)}"` : ''} ${o.t ? `data-t="${o.t}"` : ''} ${o.aus ? 'disabled' : ''}>${t}</button>`;
const lautB = () => `<button class="i" data-a="laut" aria-label="${S.stumm ? 'Ton einschalten' : 'Ton ausschalten'}"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10v6h4l6 5V5l-6 5z" fill="${INK}"/>${S.stumm ? '<path d="M17.500 10l6 6m0-6l-6 6"/>' : '<path d="M17 9.500q3 3.500 0 7M20.500 6.500q5.500 6.500 0 13"/>'}</svg></button>`;
const kopf = (t, a = 'raus') => `<div class="k"><button class="i" data-a="${a}" data-t="back" aria-label="Zurück"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M14 3L6 11l8 8" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="b">${t}</div>${S.netz && S.m && S.m.l.some(x => x.n === S.netz.ich) && G?.k !== 'zettel' ? `<button class="i" data-a="mblatt" aria-label="Meine Geheimmission">${ic('zettel', 34)}</button>` : ''}${lautB()}</div>`;
const mitte = (h, kl = '') => `<div class="m ${kl}">${h}</div>`;
const fuss = (...l) => `<div class="f">${l.filter(Boolean).join('')}</div>`;
const gitter = (l, a, o = {}) => { const an = o.an || []; return `<div class="gitter ${an.length ? 'hat' : ''}">${l.map((i, n) => `<button class="p ${an.includes(i) ? 'an' : ''}" style="--n:${n}" data-a="${a}" data-v="${i}" data-t="slap2" aria-pressed="${an.includes(i)}" ${(o.zu || []).includes(i) ? 'disabled' : ''}>${st(i, 110, [-5, 4, -2, 6, -4][n % 5])}${o.sub ? o.sub(i) : ''}</button>`).join('')}</div>`; };
const karte = (t, kl = '', sub = '') => `<div class="karte p ${kl}">${sub ? `<p class="gross">${sub}</p>` : ''}<div class="b" lang="de">${t}</div></div>`;

/* ---------- Bildschirmwechsel ---------- */
let punkt = [innerWidth / 2, innerHeight * .8];
function zeig(html, bg, art = 'wisch') {
  const alt = $('.s:last-of-type'), neu = document.createElement('main');
  neu.className = 's' + (DUNKEL.includes(bg) ? ' d' : '') + (art === 'still' ? '' : ' neu'); neu.style.setProperty('--bg', bg); neu.innerHTML = html;
  if (art === 'still' && alt) { neu.scrollTop = 0; const y = alt.scrollTop; $$('.s').forEach(x => x.remove()); app.append(neu); neu.scrollTop = y; return neu; }
  $$('.zaehl,.peng,.schl').forEach(x => x.remove()); confetti.reset(); const weg = $$('.s'); app.append(neu);
  if (alt && !ruhig.matches) {
    const r = app.getBoundingClientRect(), [x, y] = [punkt[0] - r.left, punkt[1] - r.top], R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 10;
    weg.forEach(w => { w.inert = true; });
    neu.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration: 460, easing: 'cubic-bezier(.5,0,.15,1)' }).finished.catch(() => {}).then(() => weg.forEach(w => w.remove()));
  } else weg.forEach(w => w.remove());
  const h = $('h1,h2', neu); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  document.querySelector('meta[name=theme-color]').content = bg;
  return neu;
}
const wackel = (s = 1) => { if (!ruhig.matches) app.animate([0, 1, 2, 3, 4, 5, 6].map(i => ({ transform: i === 6 ? 'none' : `translate(${(i % 2 ? -1 : 1) * 9 * s * (1 - i / 7)}px,${(i % 3 - 1) * 7 * s * (1 - i / 7)}px) rotate(${(i % 2 ? 1 : -1) * .7 * s}deg)` })), { duration: 330 * Math.sqrt(s) }); };
// Sticker, die aufklatschen: Ton und Ruck genau beim Aufprall
function klatschen(e) { $$('.klatsch', e).forEach((x, n) => { const w = .2 + n * .16; x.style.setProperty('--w', w + 's'); spaeter(() => { ton(n % 2 ? 'slap2' : 'slap', { r: 1 + n * .06 }); brumm(18); wackel(.45); }, w * 1000 + 190); }); }
const regen = (n = 130) => { if (ruhig.matches) return; const o = { colors: [...FA, '#007d99', '#fff'], disableForReducedMotion: true, zIndex: 40, shapes: ['square', 'circle'], scalar: 1.25, ticks: 260 }; confetti({ ...o, particleCount: n, spread: 100, startVelocity: 52, origin: { x: .5, y: .62 } }); for (const s of [0, 1]) spaeter(() => confetti({ ...o, particleCount: n / 2 | 0, angle: s ? 120 : 60, spread: 60, startVelocity: 62, origin: { x: s, y: .8 } }), 260 + s * 200); };
function zaehl(fertig) {
  halt(); const F = [C.pe, C.or, C.na, C.gr], T = ['1', '2', '3', 'JETZT!']; let i = 0;
  const schritt = () => {
    $('.zaehl')?.remove(); if (i === 4) return fertig();
    const e = document.createElement('div'); e.className = 'zaehl'; e.style.background = F[i]; e.innerHTML = `<b class="${i === 3 ? 'j' : ''}">${T[i]}</b>`; e.setAttribute('role', 'status'); app.append(e);
    ton(i === 3 ? 'now' : 'count', { r: 1 + i * .1 }); brumm(i === 3 ? [60, 40, 120] : 45); wackel(i === 3 ? 2 : .8); i++; spaeter(schritt, i === 4 ? 1500 : 800);
  }; schritt();
}
function sagAn(t) { $('.ansage')?.remove(); const e = document.createElement('div'); e.className = 'ansage'; e.setAttribute('role', 'status'); e.textContent = t; app.append(e); setTimeout(() => e.remove(), 2600); }
function blatt(h) { $('.schl')?.remove(); const e = document.createElement('div'); e.className = 'schl'; e.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; app.append(e); $('button', e)?.focus({ preventScroll: true }); }

/* ---------- Wiederkehrende Abläufe ---------- */
// Handy geht rum: erst der Name, dann gedrückt halten, dann weitergeben
const gibBild = (i, geheim, ico, o = {}) => mitte(`<h2 class="a">GIB DAS HANDY AN</h2><div>${st(i, 'min(46vw,25dvh,210px)', -5, 'klatsch')}</div>`, 'c gibm') + `<div style="padding:0 20px;flex:1 1 220px;display:flex">${haltB(geheim, ico)}</div>` + fuss(b(o.t || 'WEITERGEBEN', o.a || 'weiter', { c: 'or', g: 1, t: 'whoosh', aus: !ui.sah }));
const haltB = (geheim, ico) => `<button class="halt" data-halt aria-label="Gedrückt halten zum Anschauen"><span class="geheim" aria-live="off">${geheim}</span><span class="deckel"><span class="top">STRENG GEHEIM</span>${ico}<span class="b">GEDRÜCKT HALTEN</span></span></button>`;
let ui = {};
function kuer(l, text, team) { // l = Gewinner (einer oder Gleichstand)
  if (l.length > 1 && !team) { G.ph = 'stechen'; G.d = { l, text }; } else { G.ph = 'sieger'; G.d = { l, text, team }; } mal();
}
const beste = pt => { const m = Math.max(...pt); return m > 0 ? pt.map((p, i) => p === m ? i : -1).filter(i => i >= 0) : []; };
const ende = (pt, text) => { const l = beste(pt); if (!l.length) { sagAn('Spielt erst eine Runde zu Ende'); return; } kuer(l, text); };
const runden = (n, w) => `nach ${['null', 'einer', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'][n] || n} ${n === 1 ? w[0] : w[1]}`;
const KRONE = `<svg class="krone p" viewBox="0 0 120 70" aria-hidden="true"><path d="M14 60L6 18l28 18L60 6l26 30 28-18-8 42z" fill="#ff6e3e" stroke="#20343c" stroke-width="5" stroke-linejoin="round"/><path d="M14 60l-2-12h96l-2 12z" fill="#20343c" opacity=".22"/><g fill="#fff" stroke="#20343c" stroke-width="4"><circle cx="7" cy="16" r="5"/><circle cx="60" cy="7" r="5"/><circle cx="113" cy="16" r="5"/></g><circle cx="60" cy="42" r="6" fill="#007d99" stroke="#20343c" stroke-width="3.500"/></svg>`;
const PREIS = {"maul": "Die goldene Spürnase", "wer": "Das goldene Namensschild", "sag": "Das goldene Funkgerät", "bombe": "Das trockene Handtuch", "mime": "Die goldene Trillerpfeife", "buch": "Der goldene Kugelschreiber", "stuhl": "Die goldene Bierbank", "nie": "Die weiße Warnweste", "folie": "Das goldene Headset", "rad": "Der goldene Besen", "zettel": "Die goldene Fundkiste"};
const ALLG = {
  sieger: { v(d) { const t = d.team ? `TEAM ${d.team}` : N(d.l[0]).toUpperCase(); return [C.ye, '<div class="glanz" aria-hidden="true"></div>' + kopf(SP[G.k].n) + mitte(`${KRONE}<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px">${d.team ? d.l.map((i, n) => st(i, Math.min(130, 330 / Math.min(3, d.l.length)), n % 2 ? 5 : -5, 'klatsch')).join('') : st(d.l[0], 'min(72vw,38dvh,286px)', -5, 'klatsch')}</div><h1 class="a" style="--n:5">${t} GEWINNT</h1><p class="a" style="--n:7;font-size:19px">${d.text}</p>${PREIS[G.k] ? `<div class="preis p" style="--n:9"><small>Der Preis</small>${PREIS[G.k]}</div>` : ''}`, 'c') + fuss(b('NOCH EINE RUNDE', 'nochmal', { c: 'or', g: 1, t: 'whoosh' }), b('ANDERES SPIEL', 'heim'))]; },
    nach() { ton('fanfare', { w: .1 }); spaeter(() => { ton('cheer', { v: .8 }); regen(); brumm([40, 40, 40, 40, 160]); }, 420); } },
  stechen: { v(d) { return [C.or, kopf(SP[G.k].n) + mitte(`<h1 class="a">GLEICHSTAND</h1><p class="gross a" style="--n:1">${esc(und(d.l.map(nm)))} spielen Schnick, Schnack, Schnuck. Tippt den Gewinner an.</p>${gitter(d.l, 'stich')}`) + fuss()]; }, nach() { ton('gong'); } }
};
const TEAMS = [['ORANGE', C.or], ['GRÜN', C.gr], ['LILA', C.li]];

/* ---------- Die Spiele ---------- */
const reim = t => t.length > 12 ? `style="font-size:${Math.max(30, 60 - (t.length - 12) * 2.6)}px"` : '';
function teamSpiel(o) {
  const dran = d => { const t = d.t[d.z % d.t.length]; return t[Math.floor(d.z / d.t.length) % t.length]; };
  const teams = () => { const p = misch(alle()), k = p.length >= 9 ? 3 : 2; return Array.from({ length: k }, (_, i) => p.filter((_, j) => j % k === i)); };
  return { ...o, dran,
    start() { G.ph = 'teams'; G.d = { t: teams(), z: 0, pt: [], n: 0, r: 3 }; G.d.pt = G.d.t.map(() => 0); },
    ph: {
      teams: { v: d => [o.c, kopf(o.n) + mitte(`<h2 class="a">EURE TEAMS</h2>${d.t.map((t, i) => `<div class="teamk a" style="--n:${i + 1};background:${i === 0 && o.c !== C.or ? C.or : TEAMS[i][1]}"><div class="b">TEAM ${TEAMS[i][0]}</div><div class="team">${t.map(p => st(p, t.length > 3 ? 66 : 88, p % 2 ? 4 : -4, 'klatsch')).join('')}</div></div>`).join('')}`) + fuss(b('PASST SO', 'los', { c: 'or', g: 1, t: 'start' }), b('NEU MISCHEN', 'neu', { t: 'whoosh' }))], nach(d, e) { klatschen(e); } },
      bereit: { v: d => { const t = d.z % d.t.length; return [o.c, kopf(o.n) + mitte(`<div>${st(dran(d), 'min(62vw,32dvh,250px)', -5, 'klatsch')}</div><h1 class="a" style="--n:3">${N(dran(d)).toUpperCase()} ${o.tut}</h1><p class="gross a" style="--n:4">Team ${TEAMS[t][0].toLowerCase().replace(/^./, c => c.toUpperCase())} rät. ${o.hin}</p>`, 'c') + fuss(b('ZEIT STARTEN', 'zeit', { c: 'or', g: 1, t: 'start' }))]; }, nach(d, e) { klatschen(e); } },
      lauf: { v: d => [o.c, kopf(o.n) + `<div class="uhr"><div><i></i></div><span class="b">60</span></div>` + mitte(`<div class="karte" style="width:100%" data-karte><div class="b" lang="de" ${reim(d.w[0])}>${d.w[0].toUpperCase()}</div>${d.w.length > 1 ? `<div class="verb" aria-label="Verbotene Wörter">${d.w.slice(1).map(x => `<span>${x}</span>`).join('')}</div>` : ''}</div>`, 'c') + fuss(b('GERATEN', 'ja', { c: 'gr', g: 1, t: 'good' }), `<div class="z">${b('WEITER', 'nein', { t: 'skip' })}${o.verbot ? b('VERBOTEN', 'nein', { c: 'la', t: 'fail' }) : ''}</div>`)],
        nach(d) { clearInterval(uhr); let letzt = 99; const tick = () => { const r = Math.max(0, d.ende - Date.now()), s = Math.ceil(r / 1000), u = $('.s:last-of-type .uhr'); if (!u) return; $('i', u).style.transform = `scaleX(${r / 6e4})`; $('.b', u).textContent = s; u.classList.toggle('eng', s <= 10); if (s !== letzt) { if (s <= 10 && s > 0 && letzt !== 99) { ton('tock', { v: 1, r: s % 2 ? 1 : 1.15 }); ton('click', { v: 1, r: s % 2 ? 1 : 1.2 }); brumm(20); } letzt = s; } if (!r) { clearInterval(uhr); ton('end'); brumm([200, 80, 200]); punkt = [innerWidth / 2, 120]; G.ph = 'aus'; mal(); wackel(1.6); } }; uhr = setInterval(tick, 100); tick(); } },
      aus: { v: d => [o.c, kopf(o.n) + mitte(`<h2 class="a">ZEIT IST UM</h2><div class="zahl p"><b style="font-size:min(50vw,210px)">+${d.n}</b></div><div class="z a" style="--n:3;width:100%">${d.pt.map((p, i) => `<div class="teamk" style="background:${i === 0 && o.c !== C.or ? C.or : TEAMS[i][1]}"><div class="b" style="margin:0">${TEAMS[i][0]}</div><div class="b" style="font-size:64px;margin:0">${p}</div></div>`).join('')}</div>`, 'c') + fuss(b('NÄCHSTES TEAM', 'next', { c: 'or', g: 1, t: 'whoosh' }))], nach(d) { if (d.n) spaeter(() => ton('ovation', { v: .7 }), 700); } }
    },
    tu(a, v, d) {
      if (a === 'neu') { d.t = teams(); d.pt = d.t.map(() => 0); return mal(); }
      if (a === 'los') { G.ph = 'bereit'; return mal(); }
      if (a === 'zeit') { d.w = [zieh(o.liste)].flat(); d.n = 0; d.ende = Date.now() + 6e4; G.ph = 'lauf'; return mal(); }
      if (a === 'ja' || a === 'nein') {
        if (ui.fliegt) return; if (a === 'ja') { d.n++; d.pt[d.z % d.t.length]++; } d.w = [zieh(o.liste)].flat(); merk();
        const k = $('.s:last-of-type [data-karte]'), r = a === 'ja' ? 1 : -1, neu = () => { ui.fliegt = 0; if (G?.ph !== 'lauf') return; mal('still'); if (!ruhig.matches) $('.s:last-of-type [data-karte]')?.animate([{ transform: 'translateY(60px) scale(.7)', opacity: 0 }, { transform: 'scale(1.05)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
        if (ruhig.matches || !k) return neu(); ui.fliegt = 1; k.animate([{ transform: 'none' }, { transform: `translate(${r * 130}%,-50px) rotate(${r * 26}deg)` }], { duration: 190, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).finished.then(neu, neu); return;
      }
      if (a === 'next') { d.z++; if (d.z >= d.t.length * d.r) { const l = beste(d.pt); if (l.length === 1) return kuer(d.t[l[0]], `mit ${d.pt[l[0]]} ${d.pt[l[0]] === 1 ? 'Punkt' : 'Punkten'}`, TEAMS[l[0]][0]); d.r++; sagAn('Gleichstand! Eine Runde geht noch.'); } G.ph = 'bereit'; mal(); }
    } };
}
// Roulette über die Namen, wird langsamer und klatscht auf
function roulette(l, ziel, fertig) {
  const e = $('.s:last-of-type .roul'); let n = 0; const K = ruhig.matches ? 1 : 22;
  const s = () => { if (!e.isConnected) return; if (n >= K) { e.innerHTML = st(ziel, 236, -5, 'klatsch'); $('.klatsch', e).style.setProperty('--w', '0s'); spaeter(() => { ton('slap'); ton('secret', { v: .7 }); wackel(1.2); brumm(60); }, 190); spaeter(fertig, 950); return; }
    e.innerHTML = st(l[n % l.length], 236, n % 2 ? 4 : -4); ton('click', { r: 1 + n * .02 }); n++; spaeter(s, 50 + Math.pow(n / K, 3.2) * 330); }; s();
}
const zweiter = (i, n) => (i + 1) % n;
const SP = {
  maul: { n: 'DER MAULWURF', ab: 3, min: 5, c: C.mi, w: 1, r: ['Im Team steckt ein Maulwurf. Alle sehen dasselbe Camp-Wort, nur er nicht.', 'Reihum sagt jeder einen Hinweis zum Wort.', 'Nach zwei Runden stimmt ihr ab, wer es ist.'],
    start() { const p = G.pt?.length === S.leute.length ? G.pt : alle().map(() => 0); G.ph = 'gib'; const [kat, wort] = zieh('maulwurf'); G.d = { i: 0, wort, kat, m: zuf(S.leute.length), a: zuf(S.leute.length), pt: p, n: (G.rn || 0) + 1 }; },
    ph: {
      gib: { v: d => [C.mi, kopf('DER MAULWURF') + gibBild(d.i, d.i === d.m ? `<p>Du kennst das Wort nicht</p><span class="b">DU BIST DER MAULWURF</span>${ic('maul', 84)}<p>Hinweis: ${d.kat}</p>` : `<p>Das Wort ist</p><span class="b" ${reim(d.wort)}>${d.wort.toUpperCase()}</span><p>${d.kat}</p>`, ic('maul', 112))], nach(d, e) { klatschen(e); } },
      reihum: { v: d => [C.mi, kopf('DER MAULWURF') + mitte(`<h1 class="a">REIHUM EIN HINWEIS</h1><p class="a" style="--n:1;font-size:20px">Nicht zu deutlich, sonst weiß der Maulwurf Bescheid. Nach zwei Runden zeigt ihr auf drei auf den Maulwurf.</p><div style="display:flex;align-items:center;gap:16px;margin-top:auto">${st(d.a, 130, -5, 'klatsch')}<h2 class="a" style="--n:3">${N(d.a).toUpperCase()} FÄNGT AN</h2></div>`) + fuss(b('ABSTIMMEN', 'zaehl', { c: 'or', g: 1 }))], nach(d, e) { klatschen(e); } },
      wahl: { v: d => [C.mi, kopf('DER MAULWURF') + mitte(`<h2 class="a">WER HAT DIE MEISTEN FINGER?</h2><p>Tippt die Person an.</p>${gitter(alle(), 'klage')}`) + fuss(b('NOCH MAL ZEIGEN', 'zaehl'))] },
      auf: { v: d => [C.mi, kopf('DER MAULWURF') + mitte(`<h2 class="a">${N(d.v).toUpperCase()} IST …</h2><div>${st(d.v, 'min(60vw,32dvh,240px)', -4, 'wipp')}</div>`, 'c') + fuss()], nach() { spur = ton('roll'); let n = 0; const h = () => { ton('heart', { r: 1 + n * .03 }); brumm(25); if (n++ < 4) spaeter(h, 520 - n * 30); }; h(); spaeter(() => { punkt = [innerWidth / 2, innerHeight * .4]; G.ph = 'da'; mal(); wackel(1.8); }, 2500); } },
      da: { v: d => { const e = d.v === d.m; return [e ? C.gr : C.la, kopf('DER MAULWURF') + mitte(`<h1 class="a">${e ? 'ERWISCHT!' : 'FALSCHE SPUR!'}</h1><div style="position:relative">${st(d.m, 'min(56vw,29dvh,220px)', -5, 'klatsch')}<div class="p" style="position:absolute;right:-34px;bottom:-16px;--n:6">${ic('maul', 104)}</div></div><h2 class="a" style="--n:4">${N(d.m).toUpperCase()} WAR DER MAULWURF</h2><p class="gross a" style="--n:5">Das Wort war ${d.wort}. ${e ? 'Alle anderen bekommen einen Punkt.' : `${N(d.m)} bekommt drei Punkte.`}</p>`, 'c') + fuss(b('NÄCHSTE RUNDE', 'next', { c: 'or', g: 1, t: 'whoosh' }), b('SIEGER KÜREN', 'ende'))]; }, nach(d, e) { ton(d.v === d.m ? 'boom' : 'fail'); klatschen(e); if (d.v === d.m) spaeter(() => { ton('cheer', { v: .6 }); regen(70); }, 500); else spaeter(() => ton('joke'), 900); } }
    },
    tu(a, v, d) {
      if (a === 'weiter') { if (++d.i >= S.leute.length) G.ph = 'reihum'; return mal(); }
      if (a === 'zaehl' && S.netz) { G.ph = 'wahl'; return mal(); }
      if (a === 'zaehl') return zaehl(() => { G.ph = 'wahl'; mal('weg'); });
      if (a === 'klage') { d.v = +v; if (d.v === d.m) d.pt.forEach((_, i) => { if (i !== d.m) d.pt[i]++; }); else d.pt[d.m] += 3; G.ph = 'auf'; return mal(); }
      if (a === 'next') { G.pt = d.pt; G.rn = d.n; SP.maul.start(); return mal(); }
      if (a === 'ende') ende(d.pt, `${runden(d.n, ['Runde', 'Runden'])} Maulwurf`);
    } },
  wer: { n: 'WER VON UNS?', ab: 3, min: 5, c: C.or, r: ['Einer liest vor, wen aus dem Team wir suchen.', 'Auf drei zeigen alle auf eine Person.', 'Wer die meisten Finger hat, sammelt die Karte.'],
    start() { G.ph = 'an'; G.d = { q: zieh('wer'), pt: alle().map(() => 0), n: 0 }; },
    ph: {
      an: { v: d => [C.or, kopf('WER VON UNS?') + mitte(`<p class="gross">Auf drei zeigen alle auf eine Person</p><div class="karte p schief" style="flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;max-height:420px"><div class="b" lang="de">${d.q}</div></div>`) + fuss(b('EINS, ZWEI, DREI', 'zaehl', { c: 'gr', g: 1 }), b('ANDERE FRAGE', 'andere', { t: 'whoosh' }))], nach() { ton('slap2', { w: .15 }); } },
      wahl: { v: d => [C.or, kopf('WER VON UNS?') + mitte(`<h2 class="a">WER HAT DIE MEISTEN FINGER?</h2>${gitter(alle(), 'bekommt')}`) + fuss(b('NOCH MAL ZEIGEN', 'zaehl'))] },
      da: { v: d => [C.or, kopf('WER VON UNS?') + mitte(`<div>${st(d.v, 'min(66vw,34dvh,260px)', -5, 'klatsch')}</div><div class="karte a schief" style="--n:3;padding:16px 18px"><div class="b" style="font-size:30px">${d.q}</div></div>`, 'c') + fuss(b('NÄCHSTE FRAGE', 'next', { c: 'gr', g: 1, t: 'whoosh' }), b('SIEGER KÜREN', 'ende'))], nach(d, e) { klatschen(e); spaeter(() => { ton('ovation', { v: .6 }); regen(50); }, 500); } }
    },
    tu(a, v, d) {
      if (a === 'andere') { d.q = zieh('wer'); return mal(); }
      if (a === 'zaehl') return zaehl(() => { G.ph = 'wahl'; mal('weg'); });
      if (a === 'bekommt') { d.v = +v; d.pt[d.v]++; d.n++; G.ph = 'da'; return mal(); }
      if (a === 'next') { d.q = zieh('wer'); G.ph = 'an'; return mal(); }
      if (a === 'ende') { const m = Math.max(...d.pt); ende(d.pt, `mit ${m} ${m === 1 ? 'Karte' : 'Karten'}`); }
    } },
  sag: teamSpiel({ n: 'SAG’S NICHT!', ab: 4, min: 8, c: C.ye, liste: 'tabu', verbot: 1, tut: 'ERKLÄRT', hin: 'Die Gegner schauen mit aufs Handy und passen auf.', r: ['Einer erklärt seinem Team einen Camp-Begriff.', 'Die durchgestrichenen Wörter sind verboten.', '60 Sekunden, drei Runden pro Team.'] }),
  bombe: { n: 'WASSERBOMBE', ab: 2, min: 5, c: C.li, r: ['Die Wasserbombe wird immer voller. Nennt reihum etwas, das zum Thema passt.', 'Erst antworten, dann schnell weitergeben.', 'Bei wem sie platzt, der ist nass und raus.'],
    start() { G.ph = 'bereit'; const n = S.leute.length; G.d = { l: alle().map(() => n <= 4 ? 2 : 1), i: zuf(n), t: zieh('bombe'), n: 0 }; },
    ph: {
      bereit: { v: d => [C.li, kopf('WASSERBOMBE') + mitte(`<p class="gross">Das Thema</p>${karte(d.t, 'schief')}<div class="held fuell"><span>${ic('bombe', 'min(40vw,20dvh,165px)')}</span></div><div style="display:flex;align-items:center;gap:16px;margin-top:auto">${st(d.i, 120, -5, 'klatsch')}<h2 class="a" style="--n:3">${N(d.i).toUpperCase()} FÄNGT AN</h2></div>`) + fuss(b('WASSER MARSCH!', 'zuend', { c: 'or', g: 1, t: 'wasser' }), b('ANDERES THEMA', 'thema', { t: 'whoosh' }))], nach(d, e) { klatschen(e); } },
      lauf: { v: d => [C.or, kopf('WASSERBOMBE') + mitte(`<div class="karte" style="padding:16px 18px;width:100%"><div class="b" style="font-size:36px">${d.t}</div></div><div class="bombe"><svg viewBox="-2 -2 104 104" aria-label="Die Wasserbombe wird voller">${IC.bombe}</svg></div><p class="gross">Antworten und weitergeben</p>`, 'c') + fuss()],
        nach(d, e) { const t0 = Date.now(), ges = d.ende - t0, B = $('.bombe', e); let k = 0; const tick = () => { const r = d.ende - Date.now(); if (r <= 0) return; const q = 1 - r / ges; ton('gluck', { v: .8 + q * .5, r: (k++ % 2 ? .9 : 1.15) + q * .35 }); if (k % 2) ton('click', { v: .5 }); if (k % 4 === 0) { ton('heart', { v: .35 + q * .5 }); brumm(12); } const X = $('.s:last-of-type .bombe') || B; X.style.setProperty('--p', 1 - q * .62 + 's'); X.style.setProperty('--t', .2 - q * .1 + 's'); X.style.scale = .78 + Math.min(1, (Date.now() - t0) / 55000) * .42; spaeter(tick, 520 - q * 330 + Math.random() * 30); }; tick();
          spaeter(() => { punkt = [innerWidth / 2, innerHeight / 2]; G.ph = 'peng'; mal('weg'); ton('boom', { v: .8 }); ton('platsch', { v: 1.4 }); ton('platsch2', { v: 1.3, w: .12 }); ton('platsch', { v: .7, r: .7, w: .35 }); if (!ruhig.matches) for (const x of [.3, .5, .7]) confetti({ particleCount: 60, spread: 170, startVelocity: 50, gravity: 1.5, scalar: 1.7, ticks: 160, shapes: ['circle'], colors: ['#4fb6d3', '#a8e0ef', '#1d88a8', '#fff'], origin: { x, y: .5 }, zIndex: 40, disableForReducedMotion: true }); brumm([500]); wackel(4); const p = document.createElement('div'); p.className = 'peng'; const P = [...Array(28)].map((_, i) => { const r = i % 2 ? 58 : 97, w = i * Math.PI / 14; return `${100 + r * Math.sin(w)},${100 - r * Math.cos(w)}`; }).join(' '); p.innerHTML = `<svg class="stern" viewBox="0 0 200 200" aria-hidden="true"><polygon points="${P}" fill="#1d88a8" stroke="${INK}" stroke-width="3"/><polygon points="${P}" fill="#8ed6ea" stroke="${INK}" stroke-width="4" transform="translate(100 100) scale(.66) rotate(8) translate(-100 -100)"/><text x="100" y="117" text-anchor="middle" font-family="Bebas,Impact" font-size="33" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">PLATSCH!</text></svg>`; app.append(p); p.animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }).finished.then(() => p.remove(), () => p.remove()); if (S.netz?.host) spaeter(() => SP.bombe.tu('traf', G.d.i, G.d), 2300); }, ges); } },
      peng: { v: d => [C.or, kopf('WASSERBOMBE') + mitte(`<h1>WER HÄLT DAS HANDY?</h1>${gitter(alle().filter(i => d.l[i] > 0), 'traf', { sub: i => S.leute.length <= 4 ? pkt(d.l[i], 2) : '' })}`) + fuss()] },
      raus: { v: d => [C.li, kopf('WASSERBOMBE') + mitte(`<div>${st(d.v, 'min(62vw,32dvh,250px)', -5, 'klatsch')}</div><h1 class="a" style="--n:3">${d.l[d.v] ? 'NUR NOCH EIN HANDTUCH' : N(d.v).toUpperCase() + ' IST NASS'}</h1><p class="gross a" style="--n:4">Noch dabei: ${d.l.filter(x => x > 0).length}</p>`, 'c') + fuss(b('NÄCHSTE RUNDE', 'next', { c: 'or', g: 1, t: 'whoosh' }))], nach(d, e) { klatschen(e); spaeter(() => { ton('fail'); const s = $('.klatsch', e); if (!d.l[d.v] && s && !ruhig.matches) s.animate([{ transform: 'none' }, { transform: 'translateY(-50px) rotate(20deg)', offset: .25 }, { transform: 'translate(70px,120vh) rotate(260deg)' }], { duration: 1100, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' }); }, 850); } }
    },
    tu(a, v, d) {
      const leb = () => alle().filter(i => d.l[i] > 0);
      if (a === 'thema') { d.t = zieh('bombe'); return mal(); }
      if (a === 'reich') { if (G.ph !== 'lauf') return; do d.i = zweiter(d.i, S.leute.length); while (!d.l[d.i]); ton('slap2'); return mal('still'); }
      if (a === 'zuend') { d.ende = Date.now() + (window.__kurz || 18000 + zuf(37000)); G.ph = 'lauf'; return mal(); }
      if (a === 'traf') { d.v = +v; d.l[d.v]--; d.n++; if (leb().length === 1) return kuer(leb(), `${runden(d.n, ['Wasserbombe', 'Wasserbomben'])} überstanden`); G.ph = 'raus'; return mal(); }
      if (a === 'next') { let i = d.v; if (!d.l[i]) do i = zweiter(i, S.leute.length); while (!d.l[i]); d.i = i; d.t = zieh('bombe'); G.ph = 'bereit'; return mal(); }
    } },
  mime: teamSpiel({ n: 'PANTOMIME', ab: 4, min: 8, c: C.gr, liste: 'mime', tut: 'SPIELT VOR', hin: 'Kurz aufs Handy schauen, dann loslegen. Ohne ein Wort.', r: ['Einer spielt eine Szene aus dem Camp vor, ohne ein Wort.', 'Sein Team rät, so viel es schafft.', '60 Sekunden, drei Runden pro Team.'] }),
  buch: { n: 'CAMP-LEXIKON', ab: 3, min: 10, c: C.la, r: ['Ein seltsames Wort von Bühne, Küche oder Zeltplatz, das kaum einer kennt.', 'Jeder tippt heimlich eine Bedeutung ein, die echt klingt.', 'Danach sucht jeder die echte. Gute Bluffs geben Punkte.'],
    start() { const [w, e, s] = zieh('bluff'); const pt = G.pt?.length === S.leute.length ? G.pt : alle().map(() => 0); G.ph = 'wort'; G.d = { w, e, s, t: {}, v: {}, i: 0, pt, n: (G.rn || 0) + 1 }; },
    ph: {
      wort: { v: d => [C.la, kopf('CAMP-LEXIKON') + mitte(`<p class="gross">Was bedeutet</p>${karte(d.w.toUpperCase() + '?', 'schief')}<p style="font-size:19px" class="a">Das Handy geht rum. Jeder erfindet eine Bedeutung. Wer die echte kennt, schreibt sie hin und bekommt drei Punkte.</p>`) + fuss(b('LOS', 'weiter', { c: 'or', g: 1, t: 'whoosh' }))], nach() { ton('magic', { w: .1 }); } },
      gib: { v: d => [C.la, kopf('CAMP-LEXIKON') + mitte(`<h2 class="a">GIB DAS HANDY AN</h2><div>${st(d.i, 'min(66vw,36dvh,260px)', -5, 'klatsch')}</div>`, 'c') + fuss(b('ICH BIN ’S', 'da', { c: 'or', g: 1 }))], nach(d, e) { klatschen(e); } },
      text: { v: d => [C.la, kopf('CAMP-LEXIKON') + mitte(`<h1 style="font-size:54px">${d.w.toUpperCase()}</h1><label class="gross" for="tx">${N(d.i)}, was bedeutet das?</label><textarea id="tx" rows="3" maxlength="90" placeholder="Zum Beispiel: Ein Werkzeug für …"></textarea>`) + fuss(b('VERDECKT ABGEBEN', 'ab', { c: 'or', g: 1, t: 'whoosh' }))], nach(d, e) { setTimeout(() => $('#tx', e)?.focus({ preventScroll: true }), 480); } },
      lesen: { v: d => [C.la, kopf('CAMP-LEXIKON') + mitte(`<h2 class="a">EINER LIEST ALLES VOR</h2><p class="gross">${d.w} bedeutet …</p><div class="liste">${d.o.map((o, n) => `<div class="a" style="--n:${n + 1}"><span class="b">${n + 1}</span><span>${esc(txt(d, o))}</span></div>`).join('')}</div>`) + fuss(b('ABSTIMMEN', 'wahl', { c: 'or', g: 1, t: 'whoosh' }))] },
      gib2: { v: d => [C.la, kopf('CAMP-LEXIKON') + mitte(`<h2 class="a">GIB DAS HANDY AN</h2><div>${st(d.i, 'min(66vw,36dvh,260px)', -5, 'klatsch')}</div>`, 'c') + fuss(b('ICH BIN ’S', 'da', { c: 'or', g: 1 }))], nach(d, e) { klatschen(e); } },
      stimm: { v: d => [C.la, kopf('CAMP-LEXIKON') + mitte(`<h2>${N(d.i).toUpperCase()}, WAS IST ECHT?</h2><div class="liste">${d.o.map((o, n) => `<button class="a" style="--n:${n}" data-a="stimme" data-v="${o}" data-t="whoosh" ${o === d.i ? 'disabled' : ''}><span class="b">${n + 1}</span><span>${esc(txt(d, o))}${o === d.i ? ' (deins)' : ''}</span></button>`).join('')}</div>`) + fuss()] },
      auf: { v: d => { const k = ui.k ?? 0, l = [...d.o.filter(o => o !== 'e'), 'e']; return [C.la, kopf('CAMP-LEXIKON') + mitte(`<h2>${d.w.toUpperCase()}</h2><div class="liste">${l.slice(0, k).map((o, n) => { const s = alle().filter(i => String(d.v[i]) === String(o)), r = o !== 'e' && d.ok.includes(o); return `<div class="${o === 'e' ? 'an' : ''} ${n === k - 1 ? 'kommt' : ''}" style="flex-wrap:wrap"><span style="flex:1 1 60%">${o === 'e' ? '<span class="b">ECHT: </span>' : ''}${esc(txt(d, o))}<br><small>${o === 'e' ? '' : r ? `${N(o)} wusste es` : `Bluff von ${N(o)}`}${s.length ? `${o === 'e' ? '' : '. '}Gewählt von ${esc(und(s.map(nm)))}` : o === 'e' ? 'Das hat keiner gefunden.' : ''}</small></span>${o !== 'e' && (r || s.length) ? `<span class="plus">+${r ? 3 : s.length}</span>` : o === 'e' && s.length ? '<span class="plus">je +2</span>' : ''}</div>`; }).join('')}</div>`) + (k >= l.length ? fuss(b('NÄCHSTES WORT', 'next', { c: 'or', g: 1, t: 'whoosh' }), b('SIEGER KÜREN', 'ende')) : fuss())]; },
        nach(d, e) { if (ui.k == null) { ui.k = 0; spaeter(zeigNaechste, 600); } } }
    },
    tu(a, v, d) {
      const n = S.leute.length;
      if (a === 'weiter') { d.i = 0; G.ph = 'gib'; return mal(); }
      if (a === 'da') { G.ph = G.ph === 'gib2' ? 'stimm' : 'text'; return mal(); }
      if (a === 'ab') { const t = $('#tx').value.trim(); if (t.length < 2) return sagAn('Schreib erst eine Bedeutung hin'); d.t[d.i] = t; if (++d.i < n) G.ph = 'gib'; else buchTexte(d); return mal(); }
      if (a === 'wahl') { d.i = 0; G.ph = 'gib2'; return mal(); }
      if (a === 'stimme') { d.v[d.i] = v; if (++d.i < n) G.ph = 'gib2'; else buchWert(d); return mal(); }
      if (a === 'next') { G.pt = d.pt; G.rn = d.n; SP.buch.start(); return mal(); }
      if (a === 'ende') ende(d.pt, `mit ${Math.max(...d.pt)} Punkten beim Bluffen`);
    } },
  stuhl: { n: 'HEISSER STUHL', ab: 2, min: 6, c: C.mi, r: ['Zwei Camp-Schicksale. Einer sitzt auf dem heißen Stuhl und wählt heimlich.', 'Die anderen raten, was er nimmt.', 'Wer richtig liegt, bekommt einen Punkt.'],
    start() { G.ph = 'geh'; G.d = { i: zuf(S.leute.length), p: zieh('stuhl'), ok: [], pt: alle().map(() => 0), n: 0 }; },
    ph: {
      geh: { v: d => [C.mi, kopf('HEISSER STUHL') + mitte(`<div style="display:flex;align-items:center;gap:14px">${st(d.i, 120, -5, 'klatsch')}<div><h2 class="a" style="--n:2;font-size:38px">${N(d.i).toUpperCase()}, WÄHL HEIMLICH</h2><p>Die anderen schauen weg.</p></div></div><div class="ab">${d.p.map((x, n) => `<button class="p" style="--n:${n + 3};background:${[C.or, C.li][n]}" data-a="nimm" data-v="${n}" data-t="secret">${x}</button>`).join('')}</div>`) + fuss(b('ANDERE FRAGE', 'andere', { t: 'whoosh' }))], nach(d, e) { klatschen(e); } },
      rat: { v: d => [C.mi, kopf('HEISSER STUHL') + mitte(`<h2 class="a">WAS NIMMT ${N(d.i).toUpperCase()}?</h2><div class="ab">${d.p.map((x, n) => `<div class="p" style="--n:${n + 1};background:${[C.or, C.li][n]}"><div>${x}<br><small>${n ? 'Rechte Hand hoch' : 'Linke Hand hoch'}</small></div></div>`).join('')}</div>`) + fuss(b('EINS, ZWEI, DREI', 'zaehl', { c: 'gr', g: 1 }))], nach() { ton('secret'); } },
      auf: { v: d => [C.mi, kopf('HEISSER STUHL') + mitte(`<div class="karte p" style="background:${[C.or, C.li][d.w]};text-align:center"><p class="gross">${N(d.i)} nimmt</p><div class="b">${d.p[d.w]}</div></div><p class="gross">Tippt alle an, die richtig lagen</p>${gitter(alle().filter(i => i !== d.i), 'ok', { an: d.ok })}`) + fuss(b('NÄCHSTER', 'next', { c: 'or', g: 1, t: 'whoosh' }), b('SIEGER KÜREN', 'ende'))] }
    },
    tu(a, v, d) {
      const buch = () => { d.ok.forEach(i => { d.pt[i]++; }); d.ok = []; d.n++; };
      if (a === 'andere') { d.p = zieh('stuhl'); return mal(); }
      if (a === 'nimm') { d.w = +v; G.ph = 'rat'; punkt = [innerWidth / 2, innerHeight / 2]; return mal(); }
      if (a === 'zaehl') return zaehl(() => { G.ph = 'auf'; mal('weg'); ton('gong'); });
      if (a === 'ok') { d.ok = d.ok.includes(+v) ? d.ok.filter(x => x !== +v) : [...d.ok, +v]; return mal('still'); }
      if (a === 'next') { buch(); d.i = zweiter(d.i, S.leute.length); d.p = zieh('stuhl'); G.ph = 'geh'; return mal(); }
      if (a === 'ende') { const p = [...d.pt]; d.ok.forEach(i => p[i]++); const m = Math.max(...p); ende(p, `mit ${m} ${m === 1 ? 'richtigen Tipp' : 'richtigen Tipps'}`); }
    } },
  nie: { n: 'ICH HAB NOCH NIE', ab: 2, min: 8, c: C.ye, r: ['Jeder hat fünf Leben. Einer liest den Satz vor.', 'Wer es doch schon gemacht hat, wird angetippt und verliert ein Leben.', 'Wer als Letzter übrig bleibt, gewinnt.'],
    start() { G.ph = 'an'; G.d = { l: alle().map(() => 5), j: [], q: zieh('nie'), n: 0 }; },
    ph: { an: { v: d => [C.ye, kopf('ICH HAB NOCH NIE') + mitte(`${karte(d.q, 'schief nk')}<p class="gross">Wer hat schon?</p>${gitter(alle(), 'hat', { an: d.j, zu: alle().filter(i => !d.l[i]), sub: i => pkt(d.l[i] - (d.j.includes(i) ? 1 : 0), 5) })}`) + fuss(b('NÄCHSTER SATZ', 'next', { c: 'or', g: 1, t: 'whoosh' }))], nach() { ton('slap2', { w: .12 }); } },
      zeig: { v: d => SP.nie.ph.an.v(d), nach(d) { ton(d.j.length ? 'boom' : 'joke'); if (d.j.length) wackel(1.2); } } },
    tu(a, v, d) {
      if (a === 'hat') { const i = +v; d.j = d.j.includes(i) ? d.j.filter(x => x !== i) : [...d.j, i]; ton('skip'); return mal('still'); }
      if (a === 'next') { const vor = alle().filter(i => d.l[i] > 0); d.j.forEach(i => { d.l[i]--; }); d.j = []; d.n++; const r = alle().filter(i => d.l[i] > 0), weg = vor.filter(i => !r.includes(i)); if (r.length <= 1) return kuer(r.length ? r : weg, `${runden(d.n, ['Satz', 'Sätzen'])} noch im Spiel`); if (weg.length) { sagAn(`${und(weg.map(nm))} ${weg.length > 1 ? 'sind' : 'ist'} raus`); ton('fail'); wackel(1.2); } d.q = zieh('nie'); G.ph = 'an'; return mal(); }
    } },
  folie: { n: 'FOLIEN-KARAOKE', ab: 2, min: 10, c: C.or, r: ['Einer bekommt ein Camp-Thema und hält einen Vortrag zu Folien, die er noch nie gesehen hat.', 'Die Bilder passen nicht. Erklär sie trotzdem, als wäre alles genau so geplant. Alle 20 Sekunden kommt die nächste Folie.', 'Am Ende wählt ihr den besten Vortrag.'],
    start() { G.ph = 'los'; G.d = { i: -1, k: null, f: 0, w: [] }; lose(G.d); },
    ph: {
      los: { v: () => [C.or, kopf('FOLIEN-KARAOKE') + mitte('<h2 class="a">WER HÄLT DEN VORTRAG?</h2><div class="roul"></div>', 'c') + fuss()], nach(d) { roulette(misch(alle()), d.i, () => { d.k = vortrag(d.i); d.f = 0; G.ph = 'titel'; punkt = [innerWidth / 2, innerHeight / 2]; mal(); }); } },
      titel: { v: d => [C.or, kopf('FOLIEN-KARAOKE') + mitte(`<div style="display:flex;align-items:center;gap:14px">${st(d.i, 120, -5, 'klatsch')}<h2 class="a" style="--n:2">BÜHNE FREI FÜR ${N(d.i).toUpperCase()}</h2></div>${karte(d.k[0], 'schief', 'Dein Thema')}`) + fuss(b('VORTRAG STARTEN', 'auf', { c: 'gr', g: 1, t: 'start' }), b('ANDERES THEMA', 'andere', { t: 'whoosh' }))], nach(d, e) { klatschen(e); } },
      folie: { v: d => [C.na, `<div class="lw">${folie(d.k[1][d.f])}<div class="lz"><i></i></div></div>` + fuss(`<div class="z">${b('ZURÜCK', 'vor', { v: -1, t: 'shutter', aus: !d.f })}${b(d.f + 1 < d.k[1].length ? 'WEITER' : 'FERTIG', 'vor', { v: 1, c: 'or', t: 'shutter' })}</div>`)],
        nach(d, e) { if (!ruhig.matches) $('.fo', e).animate([{ transform: 'scale(1.06)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' }); const t = FOLZEIT * 1000; $('.lz i', e).animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: t, fill: 'forwards' }); for (const n of [3, 2, 1]) spaeter(() => ton('tock', { v: .6 }), t - n * 1000); if (!gast) spaeter(() => { ton('shutter'); SP.folie.tu('vor', 1, d); }, t); } },
      klatsch: { v: d => [C.ye, kopf('FOLIEN-KARAOKE') + mitte(`<div>${st(d.i, 'min(62vw,32dvh,250px)', -5, 'klatsch')}</div><h1 class="a" style="--n:3">APPLAUS FÜR ${N(d.i).toUpperCase()}</h1>`, 'c') + fuss(b('NÄCHSTER VORTRAG', 'next', { c: 'or', g: 1, t: 'whoosh' }), b('SIEGER KÜREN', 'ende'))], nach(d, e) { klatschen(e); ton('ovation'); ton('cheer', { w: .5, v: .8 }); regen(90); } },
      wahl: { v: d => [C.or, kopf('FOLIEN-KARAOKE') + mitte(`<h2 class="a">WER WAR AM BESTEN?</h2><p class="gross">Zeigt alle auf eine Person und tippt sie an.</p>${gitter([...new Set(d.w)].sort((x, y) => x - y), 'best')}`) + fuss(b('EINS, ZWEI, DREI', 'zaehl'))] }
    },
    tu(a, v, d) {
      if (a === 'andere') { d.k = vortrag(d.i); return mal(); }
      if (a === 'auf') { d.f = 0; G.ph = 'folie'; return mal(); }
      if (a === 'vor') { d.f += +v; if (d.f >= d.k[1].length) { G.ph = 'klatsch'; d.f = 0; return mal(); } return mal('weg'); }
      if (a === 'next') { lose(d); G.ph = 'los'; return mal(); }
      if (a === 'ende') { if (new Set(d.w).size === 1) return kuer([d.w[0]], 'mit dem einzigen Vortrag'); G.ph = 'wahl'; return mal(); }
      if (a === 'zaehl') return zaehl(() => mal('weg'));
      if (a === 'best') kuer([+v], 'mit dem besten Vortrag');
    } },
  rad: { n: 'DIENST-RAD', ab: 2, min: 8, c: C.la, r: ['Dreht das Rad. Es teilt die Dienste ein.', 'Wen es trifft, der bekommt einen Camp-Dienst oder eine Frage.', 'Geschafft gibt einen Punkt, kneifen nichts.'],
    start() { G.ph = 'dreh'; G.d = { w: 0, i: -1, q: '', pt: alle().map(() => 0), n: 0 }; },
    ph: {
      dreh: { v: d => [C.la, kopf('DIENST-RAD') + mitte(`<div class="radw p"><svg class="zeiger" viewBox="0 0 50 60" aria-hidden="true"><path d="M5 5h40v20L25 56 5 25z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>${radBild(d.w)}</div><h2 class="a" style="text-align:center;--n:2">WER HAT DIENST?</h2>`) + fuss(b('DREHEN', 'dreh', { c: 'or', g: 1 }))], nach(d, e) { radGreif(d, $('.radw', e)); } },
      auf: { v: d => [C.la, kopf('DIENST-RAD') + mitte(`<div style="display:flex;align-items:center;gap:14px">${st(d.i, 120, -5, 'klatsch')}<h2 class="a" style="--n:2">${N(d.i).toUpperCase()} HAT DIENST</h2></div>${karte(d.q, 'schief nk')}`) + fuss(b('GESCHAFFT', 'ja', { c: 'gr', g: 1 }), `<div class="z">${b('GEKNIFFEN', 'nein', { c: 'la', t: 'fail' })}${b('ANDERE', 'andere', { t: 'whoosh' })}</div>`)], nach(d, e) { klatschen(e); } },
      da: { v: d => [d.ja ? C.gr : C.la, kopf('DIENST-RAD') + mitte(`<div>${st(d.i, 'min(62vw,32dvh,250px)', -5, 'klatsch')}</div><h1 class="a" style="--n:3">${d.ja ? 'GESCHAFFT!' : 'GEKNIFFEN!'}</h1>`, 'c') + fuss(b('WEITERDREHEN', 'next', { c: 'or', g: 1, t: 'whoosh' }), b('SIEGER KÜREN', 'ende'))], nach(d, e) { klatschen(e); if (d.ja) { ton('ovation', { v: .7 }); regen(60); } } }
    },
    tu(a, v, d) {
      if (a === 'dreh') return radLos(d, +v || 13 + zuf(700) / 100);
      if (a === 'andere') { d.q = zieh('rad'); return mal(); }
      if (a === 'ja' || a === 'nein') { d.ja = a === 'ja'; d.n++; if (d.ja) d.pt[d.i]++; G.ph = 'da'; return mal(); }
      if (a === 'next') { G.ph = 'dreh'; d.om = 0; return mal(); }
      if (a === 'ende') { const m = Math.max(...d.pt); ende(d.pt, `mit ${m} ${m === 1 ? 'geschafften Aufgabe' : 'geschafften Aufgaben'}`); }
    } }
};
const buchTexte = d => { d.ok = alle().filter(i => d.s.split(';').every(x => new RegExp(x, 'i').test(d.t[i]))); d.o = misch([...alle(), 'e']); G.ph = 'lesen'; };
const buchWert = d => { d.ok.forEach(i => { d.pt[i] += 3; }); alle().forEach(i => { const x = d.v[i]; if (x == null) return; if (x === 'e') d.pt[i] += 2; else if (!d.ok.includes(+x)) d.pt[+x]++; }); G.ph = 'auf'; };
const txt = (d, o) => o === 'e' ? d.e : d.t[o];
const pkt = (n, v) => `<span class="pkt" role="img" aria-label="${n} von ${v}">${[...Array(v)].map((_, k) => `<i class="${k < n ? 'v' : ''}"></i>`).join('')}</span>`;
function lose(d) { let f = alle().filter(i => !d.w.includes(i)); if (!f.length) f = alle().filter(i => i !== d.i); if (d.w.length >= S.leute.length) f = alle().filter(i => d.w.filter(x => x === i).length === Math.min(...alle().map(k => d.w.filter(x => x === k).length)) && i !== d.i); if (!f.length) f = alle(); d.i = f[zuf(f.length)]; d.w.push(d.i); }
function zeigNaechste() { if (G?.ph !== 'auf' || G.k !== 'buch') return; const d = G.d, n = d.o.length; ui.k++; const k = ui.k, l = [...d.o.filter(o => o !== 'e'), 'e'], o = l[k - 1]; mal('still'); const e = $('.s:last-of-type .kommt'); if (e && !ruhig.matches) e.animate([{ transform: 'translateY(40px) scale(.8)', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 380 }); const s = $('.s:last-of-type'); s.scrollTo({ top: 9999, behavior: 'smooth' }); ton(o === 'e' ? 'now' : 'slap2'); if (o === 'e') { wackel(1.5); brumm(90); if (Object.values(d.v).includes('e')) spaeter(() => ton('ovation', { v: .6 }), 500); } if (k < n) spaeter(zeigNaechste, k === n - 1 ? 1700 : 1050); }
const FOLZEIT = 20;
function vortrag(i) {
  const g = (k, l) => { const a = S.alt[k] = (S.alt[k] || []).filter(x => x < l.length); let f = l.map((_, n) => n).filter(n => !a.includes(n)); if (!f.length) { a.length = 0; f = l.map((_, n) => n); } const n = f[zuf(f.length)]; a.push(n); return l[n]; };
  const b = () => g('foto', FOTOS), u = () => g('ueber', UEBER), d = () => g('dia', DIA), t = g('thema', THEMEN), p = g('paar', PAARE);
  return [t, [{ k: 'titel', t, s: g('rahmen', RAHMEN), n: nm(i), f: b() }, { k: 'foto', f: b() }, { k: 'foto', f: b(), t: u() }, d(), { k: 'foto', f: b() }, { k: 'paar', d: p, f: b(), g: b() }, d(), { k: 'foto', f: b(), t: u() }, { k: 'foto', f: b() }, { k: 'foto', f: b(), t: g('schluss', SCHLUSS), z: 1 }]];
}
function folie(f) {
  const F = ['#2f6db5', '#e07b2e', '#8a8f94', '#e6b422', '#4f9a52'], bi = n => `<img src="a/f/${n}.webp" alt="" draggable="false">`; let h = '';
  if (f.k === 'foto') return `<div class="fo bild1 ${f.z ? 'ende' : ''}">${bi(f.f)}${f.z ? '' : `<span class="gz">${bi(f.f)}</span>`}${f.t ? `<h3>${f.t}</h3>` : ''}</div>`;
  if (f.k === 'titel') return `<div class="fo tit">${bi(f.f)}<div><h3>${f.t}</h3><p>${f.s}</p><p><b>Prof. Dr. ${esc(f.n)}</b></p></div></div>`;
  if (f.k === 'paar') return `<div class="fo paar2">${[f.f, f.g].map((x, i) => `<div>${bi(x)}<h3>${f.d[i]}</h3></div>`).join('')}</div>`;
  if (f.k === 'bar') h = `<div class="saeulen">${f.d.map(([l, v], i) => `<div><em style="height:${Math.max(3, v * .86)}%;background:${F[0]};animation-delay:${i * .1 + .1}s"></em><span>${l}</span></div>`).join('')}</div>`;
  if (f.k === 'line') { const q = f.p.map((v, i) => `${20 + i * 34},${120 - v * 1.1}`).join(' '); h = `<svg viewBox="0 0 210 146" role="img" aria-label="Kurve"><g stroke="#d5d9dc" stroke-width="1">${[10, 38, 65, 92].map(y => `<path d="M12 ${y}H206"/>`).join('')}</g><path d="M12 4V122H206" fill="none" stroke="#555" stroke-width="2"/><polyline points="${q}" fill="none" stroke="${F[1]}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><g font-family="Calibri,Carlito,Arial,sans-serif" font-size="11" fill="#555"><text x="206" y="138" text-anchor="end">${f.x}</text><text x="17" y="13">${f.y}</text></g></svg>`; }
  if (f.k === 'pie') { let a = 0; h = `<div class="torte"><i style="background:conic-gradient(${f.d.map(([, v], i) => { const s = a; a += v; return `${F[i]} ${s}% ${a}%`; }).join(',')})"></i><ul>${f.d.map(([l, v], i) => `<li><u style="background:${F[i]}"></u>${l} ${v} %</li>`).join('')}</ul></div>`; }
  if (f.k === 'venn') h = `<svg viewBox="0 0 220 200" role="img" aria-label="Drei Kreise, die sich überschneiden">${[[78, 72, F[0]], [142, 72, F[1]], [110, 128, F[4]]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="62" fill="${c}" opacity=".55"/>`).join('')}<g font-family="Calibri,Carlito,Arial,sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="#1d1d1d"><text x="58" y="58">${f.d[0]}</text><text x="162" y="58">${f.d[1]}</text><text x="110" y="162">${f.d[2]}</text></g><path d="M110 92m-5 0h10m-5-5v10" stroke="#c00" stroke-width="3.500"/></svg>`;
  if (f.k === 'matrix') h = `<svg viewBox="0 0 220 200" role="img" aria-label="Vier Felder"><path d="M110 16V184M14 100H206" stroke="#555" stroke-width="2"/><g font-family="Calibri,Carlito,Arial,sans-serif" font-size="12" fill="#555" text-anchor="middle"><text x="110" y="12">${f.d[0]}</text><text x="110" y="197">${f.d[1]}</text><text x="32" y="94">${f.d[2]}</text><text x="184" y="94">${f.d[3]}</text></g>${[[160, 48], [62, 150], [176, 160]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="10" fill="${F[i ? 2 : 1]}"/><text x="${x}" y="${y + 25}" font-family="Calibri,Carlito,Arial,sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#1d1d1d">${f.p[i]}</text>`).join('')}</svg>`;
  if (f.k === 'kreis') h = `<svg viewBox="0 0 220 210" role="img" aria-label="Kreislauf"><circle cx="110" cy="105" r="72" fill="none" stroke="${F[2]}" stroke-width="9" opacity=".5"/>${f.d.map((x, i) => { const w = i * Math.PI / 2 - Math.PI / 2, X = 110 + 72 * Math.cos(w), Y = 105 + 78 * Math.sin(w); return `<rect x="${X - 41}" y="${Y - 16}" width="82" height="32" rx="6" fill="${F[0]}"/><text x="${X}" y="${Y + 4.5}" font-family="Calibri,Carlito,Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">${x}</text>`; }).join('')}</svg>`;
  if (f.k === 'org') h = `<div class="org"><b>${f.d[0]}</b><i></i><div>${f.d.slice(1).map(x => `<b>${x}</b>`).join('')}</div></div>`;
  if (f.k === 'num') h = `<div class="zahl2"><b>${f.n}</b><span>${f.s}</span></div>`;
  if (f.k === 'tab') h = `<table>${f.d.map((z, i) => `<tr>${z.map(x => `<t${i ? 'd' : 'h'}>${x}</t${i ? 'd' : 'h'}>`).join('')}</tr>`).join('')}</table>`;
  if (f.k === 'zitat') return `<div class="fo zit"><h3>${f.t}</h3><p>${f.s}</p></div>`;
  return `<div class="fo ppt"><h3>${f.t}</h3><div class="in">${h}</div><footer><span>Vertraulich</span><span>Seite ${3 + f.t.length % 5} von 212</span></footer></div>`;
}
/* Rad: echte Drehung mit Reibung, Klick an jeder Kante, auch mit dem Finger anschiebbar */
const felder = () => { const n = S.leute.length, k = n <= 2 ? 4 : n <= 4 ? 2 : 1; return [...Array(n * k)].map((_, i) => i % n); };
function radBild(w) {
  const f = felder(), a = Math.PI * 2 / f.length, p = (r, t) => `${(100 + r * Math.sin(t)).toFixed(2)} ${(100 - r * Math.cos(t)).toFixed(2)}`;
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Glücksrad mit allen Namen"><circle cx="100" cy="100" r="98" fill="${INK}"/><g data-rad style="transform-origin:100px 100px;transform:rotate(${w}rad)">${f.map((i, n) => { const g = (n + .5) * 360 / f.length, L = Math.max(nm(i).length, 3), fs = Math.min(19, 62 / (.66 * L), 130 * Math.sin(a / 2)), c = f.length % 6 === 1 && n === f.length - 1 ? '#fff' : FA[n % 6]; return `<path d="M100 100L${p(92, n * a)}A92 92 0 0 1 ${p(92, (n + 1) * a)}Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g transform="rotate(${g} 100 100)"><text x="100" y="52" transform="rotate(-90 100 52)" text-anchor="middle" dominant-baseline="central" font-family="Marker,cursive" font-size="${fs.toFixed(1)}" fill="${INK}">${esc(nm(i))}</text></g>`; }).join('')}</g><circle cx="100" cy="100" r="17" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="100" cy="100" r="6" fill="${C.or}"/></svg>`;
}
function radLos(d, om) {
  if (ui.dreht) return; if (gast && !d.om) return akt('dreh', om); ui.dreht = 1; if (S.netz?.host) { d.om = om; merk(); } const g = $('.s:last-of-type [data-rad]'), z = $('.s:last-of-type .zeiger'), f = felder(), a = Math.PI * 2 / f.length; const kn = $('.s:last-of-type [data-a=dreh]'); if (kn) kn.disabled = true;
  ton('whoosh'); if (ruhig.matches) om = 3; let t = performance.now(), kante = Math.floor(d.w / a), klick = 0;
  const lauf = n => { const dt = Math.min(.05, (n - t) / 1000); t = n; om -= Math.sign(om) * (1.1 + Math.abs(om) * .42) * dt; d.w += om * dt; if (!g.isConnected) return; g.style.transform = `rotate(${d.w}rad)`;
    const k = Math.floor(d.w / a); if (k !== kante) { kante = k; if (n - klick > 38) { klick = n; ton('click', { r: .9 + Math.min(.5, Math.abs(om) * .03) }); brumm(6); } z.animate([{ transform: `rotate(${om > 0 ? -24 : 24}deg)` }, { transform: 'none' }], { duration: 120 }); }
    if (Math.abs(om) > .12) raf = requestAnimationFrame(lauf); else { const m = ((-d.w % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); d.i = f[Math.floor(m / a) % f.length]; d.w %= 2 * Math.PI; d.q = zieh('rad'); ton('gong'); wackel(1); brumm(80); punkt = [innerWidth / 2, innerHeight * .2]; spaeter(() => { G.ph = 'auf'; mal(); }, 750); } };
  raf = requestAnimationFrame(lauf);
}
function radGreif(d, e) {
  let an = null, v = 0, lt = 0; const g = $('[data-rad]', e), w = ev => { const r = e.getBoundingClientRect(); return Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2); };
  e.onpointerdown = ev => { if (ui.dreht) return; an = w(ev); v = 0; lt = ev.timeStamp; try { e.setPointerCapture(ev.pointerId); } catch (x) { /* egal */ } };
  e.onpointermove = ev => { if (an == null) return; const n = w(ev); let q = n - an; if (q > Math.PI) q -= 2 * Math.PI; if (q < -Math.PI) q += 2 * Math.PI; an = n; const dt = Math.max(1, ev.timeStamp - lt) / 1000; lt = ev.timeStamp; v = v * .5 + q / dt * .5; d.w += q; g.style.transform = `rotate(${d.w}rad)`; };
  e.onpointerup = e.onpointercancel = ev => { if (an == null) return; an = null; if (Math.abs(v) > 1.5 && ev.timeStamp - lt < 90) radLos(d, Math.sign(v) * Math.min(22, Math.max(8, Math.abs(v)))); };
}

/* ---------- Camp-Chaos: alle zusammen durch einen Camp-Tag ---------- */
const zeitText = h => String(h).padStart(2, '0') + ':00', himmel = h => h < 9 ? C.la : h < 15 ? C.mi : h < 17 ? C.ye : C.li;
const herz = v => `<svg viewBox="0 0 32 30" width="34" height="32" class="${v ? '' : 'leer'}" aria-hidden="true"><path d="M16 27C5 19 2 14 2 9c0-8 11-9 14-1 3-8 14-7 14 1 0 5-3 10-14 18z" fill="${v ? '#e8503f' : '#fff'}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/></svg>`;
const tafel = d => `<div class="tafel"><span class="digi" aria-label="Uhrzeit">${zeitText(d.h)}</span><span class="mi2"><b>${PLAN[d.h]}</b><span class="tag" aria-hidden="true">${[...Array(12)].map((_, i) => `<i class="${i < d.h - 7 ? 'v' : i === d.h - 7 ? 'j' : ''}"></i>`).join('')}</span></span><span class="herzen" role="img" aria-label="${d.n} von 3 Nerven übrig">${[0, 1, 2].map(i => herz(i < d.n)).join('')}</span></div>`;
function lage(d) {
  const a = S.alt.chaos = S.alt.chaos || [], p = CHAOS.map((c, i) => i).filter(i => CHAOS[i][0] <= d.h && d.h <= CHAOS[i][1] && !d.u.includes(i)); let f = p.filter(i => !a.includes(i)); if (!f.length) { S.alt.chaos = a.filter(i => !p.includes(i)); f = p; }
  d.q = f[zuf(f.length)]; d.u.push(d.q); S.alt.chaos.push(d.q); d.x = d.h > 7 && zuf(5) < 3 ? zuf(CHAOS[d.q][3].length) : -1; d.i = d.o[(d.h - 7) % d.o.length];
}
SP.camp = { n: 'CAMP-CHAOS', ab: 2, min: 8, c: C.gr, r: ['Ihr leitet zusammen einen Camp-Tag von 7 bis 19 Uhr. Jede Stunde geht etwas schief.', 'Reihum hat jeder 10 Sekunden für eine Lösung. Dann stimmt ihr mit dem Daumen ab.', 'Ihr habt drei Nerven. Sind sie weg, versinkt das Camp im Chaos.'],
  start() { G.ph = 'lage'; G.d = { h: 7, n: 3, o: misch(alle()), u: [], pt: alle().map(() => 0) }; lage(G.d); },
  ph: {
    lage: { v: d => [himmel(d.h), kopf('CAMP-CHAOS') + mitte(`${tafel(d)}${karte(CHAOS[d.q][2], 'schief nk')}${d.x >= 0 ? `<div class="hand a" style="--n:3"><span class="b">ERSCHWERT</span>${CHAOS[d.q][3][d.x]}</div>` : ''}<div style="display:flex;align-items:center;gap:16px;margin-top:auto">${st(d.i, 116, -5, 'klatsch')}<h2 class="a" style="--n:4">${N(d.i).toUpperCase()}, WAS TUST DU?</h2></div>`) + fuss(b('10 SEKUNDEN', 'los', { c: 'or', g: 1, t: 'start' }))], nach(d, e) { if (d.h === 7) ton('hahn', { w: .1 }); else ton('gong', { v: .7 }); klatschen(e); } },
    zehn: { v: d => [C.or, kopf('CAMP-CHAOS') + mitte(`<div class="karte nk" style="width:100%"><div class="b">${CHAOS[d.q][2]}</div></div>${d.x >= 0 ? `<div class="hand"><span class="b">ERSCHWERT</span>${CHAOS[d.q][3][d.x]}</div>` : ''}<div class="zehn" role="timer">10</div>`, 'c') + fuss(b('FERTIG', 'um', { t: 'good' }))],
      nach(d, e) { let n = 10; const z = $('.zehn', e), t = () => { if (n === 0) { ton('end'); brumm([160, 60, 160]); punkt = [innerWidth / 2, innerHeight / 2]; G.ph = 'urteil'; return mal(); } z.textContent = n; if (!ruhig.matches) z.animate([{ transform: 'scale(1.5) rotate(-6deg)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); ton('tock', { r: n < 4 ? 1.35 : 1 }); if (n < 4) ton('count', { r: 1.5 - n * .1, v: .7 }); brumm(15); n--; spaeter(t, 1000); }; spaeter(t, 350); } },
    urteil: { v: d => [himmel(d.h), kopf('CAMP-CHAOS') + mitte(`${tafel(d)}<h2 class="a">DAUMEN HOCH ODER RUNTER?</h2><p>Alle stimmen gleichzeitig ab. Bei Gleichstand gilt die Lösung.</p><div class="ab">${[['GERETTET', C.gr, 'ja'], ['DAS WIRD CHAOS', C.la, 'nein']].map(([t, c, a], n) => `<button class="p" style="--n:${n + 1};background:${c}" data-a="${a}"><span><svg viewBox="0 0 60 60" width="62" height="62" style="display:block;margin:0 auto 6px${n ? ';transform:scaleY(-1)' : ''}" aria-hidden="true"><path d="M8 28h10v26H8zM18 30l11-24c8 0 9 7 5 17h15c5 0 6 5 4 9l-7 19c-1 3-3 3-6 3H18z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>${t}</span></button>`).join('')}</div>`) + fuss(b('EINS, ZWEI, DREI', 'zaehl'))] },
    da: { v: d => [d.ja ? C.gr : C.la, kopf('CAMP-CHAOS') + mitte(`<h1 class="a">${d.ja ? 'GERETTET!' : 'CHAOS!'}</h1><div>${st(d.i, 'min(54vw,28dvh,220px)', -5, 'klatsch')}</div><div class="herzen hg">${[0, 1, 2].map(i => `<span class="${!d.ja && i === d.n ? 'bricht' : ''}">${herz(i < d.n || (!d.ja && i === d.n))}</span>`).join('')}</div><p class="gross a" style="--n:4">${d.n ? (d.h === 18 ? 'Das war die letzte Stunde.' : `Es ist gleich ${d.h + 1} Uhr.`) : 'Eure Nerven sind aufgebraucht.'}</p>`, 'c') + fuss(b(d.n && d.h < 18 ? 'NÄCHSTE STUNDE' : 'WIE GING’S AUS?', 'next', { c: 'or', g: 1, t: 'whoosh' }))], nach(d, e) { klatschen(e); if (d.ja) { ton('ovation', { v: .7 }); regen(50); } else { ton('thunder', { v: .8 }); wackel(2.2); brumm([80, 40, 200]); } } },
    aus: { v: d => { const g = d.n > 0; return [g ? C.ye : C.na, (g ? '<div class="glanz" aria-hidden="true"></div>' : '') + kopf('CAMP-CHAOS') + mitte(`<div class="p">${ic('camp', 'min(46vw,20dvh,190px)')}</div><h1 class="a" style="--n:2">${g ? 'CAMP-TAG GESCHAFFT!' : 'CAMP IM CHAOS'}</h1><p class="a" style="--n:3;font-size:19px">${g ? `19 Uhr, alle Kinder sind abgeholt. Nerven übrig: ${d.n} von 3.` : `Ihr habt bis ${d.h} Uhr durchgehalten.`}</p>`, 'c') + fuss(b('NOCH EIN CAMP-TAG', 'nochmal', { c: 'or', g: 1, t: 'whoosh' }), Math.max(...d.pt) ? b('HELD DES TAGES', 'held') : '', b('ANDERES SPIEL', 'heim'))]; }, nach(d) { if (d.n) { ton('fanfare'); spaeter(() => { ton('cheer', { v: .8 }); regen(); }, 400); } else { ton('fail'); ton('thunder', { w: .3 }); wackel(2); } } }
  },
  tu(a, v, d) {
    if (a === 'los') { G.ph = 'zehn'; return mal(); }
    if (a === 'um') { G.ph = 'urteil'; return mal(); }
    if (a === 'zaehl') return zaehl(() => mal('weg'));
    if (a === 'ja' || a === 'nein') { if (G.ph !== 'urteil') return; d.ja = a === 'ja'; if (d.ja) d.pt[d.i]++; else d.n--; G.ph = 'da'; return mal(); }
    if (a === 'next') { if (!d.n || d.h >= 18) { G.ph = 'aus'; return mal(); } d.h++; lage(d); G.ph = 'lage'; return mal(); }
    if (a === 'held') { const m = Math.max(...d.pt); ende(d.pt, `mit ${m} ${m === 1 ? 'geretteten Stunde' : 'geretteten Stunden'}`); }
  } };

/* ---------- Leute kommen und gehen, Punkte bleiben ---------- */
function umbau() {
  const alt = G.alt, { k, d } = G, n = S.leute.length, arr = (a, neu) => S.leute.map(x => { const j = alt.indexOf(x); return j >= 0 ? a[j] ?? neu : neu; }), neuI = i => S.leute.indexOf(alt[i]);
  if (alt.join('|') === S.leute.join('|')) { G.alt = null; if (G.ph === 'zehn') G.ph = 'lage'; if (G.ph === 'lauf' && k !== 'zettel') G.ph = 'bereit'; return mal(); }
  if (n < SP[k].ab) { G = null; start(); sagAn(`Dafür braucht ihr mindestens ${SP[k].ab} Leute`); return; }
  G = { k }; const s = () => SP[k].start();
  if (k === 'maul' || k === 'buch') { G.pt = arr(d.pt, 0); G.rn = Math.max(0, d.n - 1); s(); }
  else if (k === 'wer' || k === 'stuhl' || k === 'rad') { const p = arr(d.pt, 0), r = d.n; s(); G.d.pt = p; G.d.n = r; }
  else if (k === 'sag' || k === 'mime') {
    const t = d.t.map(l => l.map(neuI).filter(i => i >= 0)), drin = t.flat(), gr = f => t.reduce((a, x) => f(x.length, a.length) ? x : a); alle().filter(i => !drin.includes(i)).forEach(i => gr((x, y) => x < y).push(i));
    while (gr((x, y) => x > y).length - gr((x, y) => x < y).length > 1) gr((x, y) => x < y).push(gr((x, y) => x > y).pop()); G.ph = 'bereit'; G.d = { ...d, t, n: 0 };
  } else if (k === 'bombe' || k === 'nie') { const l = arr(d.l, Math.max(...d.l)); if (l.filter(x => x > 0).length < 2) s(); else { s(); G.d.l = l; G.d.n = d.n; if (k === 'bombe') G.d.i = misch(alle().filter(i => l[i] > 0))[0]; } }
  else if (k === 'folie') { const w = (G.ph === 'los' ? d.w.slice(0, -1) : d.w).map(neuI).filter(i => i >= 0); G.d = { i: -1, k: null, f: 0, w }; lose(G.d); G.ph = 'los'; }
  else if (k === 'camp') { const o = d.o.map(neuI).filter(i => i >= 0); alle().forEach(i => { if (!o.includes(i)) o.push(i); }); G.ph = 'lage'; G.d = { ...d, o, pt: arr(d.pt, 0) }; G.d.i = o[(G.d.h - 7) % o.length]; }
  else if (k === 'zettel') { G.ph = 'lauf'; G.d = { i: 0 }; }
  else s();
  mal(); sagAn('Weiter geht’s, die Punkte bleiben');
}

/* ---------- Geheimmission: läuft nebenher weiter ---------- */
const auftrag = (i, m) => ({ n: nm(i), z: m[0], t: esc(m[1].replaceAll('{X}', nm(misch(alle().filter(k => k !== i))[0]))), s: 0 });
SP.zettel = { n: 'GEHEIMMISSION', ab: 3, min: 0, c: C.na, w: 1, r: ['Jeder bekommt eine eigene geheime Mission.', 'Sie läuft nebenher, während ihr andere Spiele spielt.', 'Am Ende deckt ihr auf. Wer seine Mission schafft, kann gewinnen.'],
  start() { const m = zieh('mission', S.leute.length); S.m = { l: S.leute.map((n, i) => auftrag(i, m[i])) }; G.ph = 'gib'; G.d = { i: 0 }; },
  ph: {
    gib: { v: d => [C.na, kopf('GEHEIMMISSION') + gibBild(d.i, `<p>Deine Mission</p><span class="t" style="font-size:19px;font-weight:800">${S.m.l[d.i].t}</span>`, ic('zettel', 104))], nach(d, e) { klatschen(e); } },
    lauf: { v: () => [C.na, kopf('GEHEIMMISSION', 'heim') + mitte(`<h2 class="a">WER WILL SEINE MISSION SEHEN?</h2><p>Die Missionen laufen weiter, auch wenn ihr etwas anderes spielt.</p>${gitter(alle(), 'mein')}`) + fuss(b('ALLE AUFDECKEN', 'aufl', { c: 'or', g: 1, t: 'start' }), b('ANDERES SPIEL', 'heim'))] },
    mein: { v: d => { const m = S.m.l[d.i]; return [C.na, kopf('GEHEIMMISSION', 'zu') + mitte(`<div style="display:flex;align-items:center;gap:16px">${st(d.i, 112, -5, 'klatsch')}<h2 class="a">DEINE MISSION</h2></div><div style="flex:1;display:flex">${haltB(`<span class="t" style="font-size:19px;font-weight:800">${m.t}</span>`, ic('zettel', 104))}</div><div><div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px"><span class="b" style="font-size:34px">${m.s} VON ${m.z}</span><span>${m.s >= m.z ? 'Geschafft!' : 'Läuft weiter'}</span></div><div class="balken">${[...Array(m.z)].map((_, k) => `<i class="${k < m.s ? 'v' : ''} ${k === m.s - 1 && ui.neu ? 'neu' : ''}"></i>`).join('')}</div></div>`) + fuss(b('EINS MEHR', 'plus', { c: 'gr', g: 1, aus: m.s >= m.z }), `<div class="z">${b('EINS WENIGER', 'minus', { t: 'skip', aus: !m.s })}${b('VERDECKEN', 'zu', { t: 'whoosh' })}</div>`)]; }, nach(d, e) { klatschen(e); } },
    aufd: { v: d => { const m = S.m.l[d.i], ok = m.s >= m.z; return [ok ? C.gr : C.la, kopf('GEHEIMMISSION') + mitte(`<div style="display:flex;align-items:center;gap:14px">${st(d.i, 120, -5, 'klatsch')}<h2 class="a" style="--n:2">${ok ? 'GESCHAFFT!' : `${m.s} VON ${m.z}`}</h2></div><div class="karte p schief"><p style="font-size:21px;font-weight:800;line-height:1.3">${m.t}</p></div>`) + fuss(b(d.i + 1 < S.m.l.length ? 'NÄCHSTE MISSION' : 'SIEGER KÜREN', 'vor', { c: 'or', g: 1, t: 'whoosh' }))]; }, nach(d, e) { klatschen(e); const m = S.m.l[d.i]; if (m.s >= m.z) spaeter(() => { ton('ovation', { v: .7 }); regen(60); }, 420); else spaeter(() => ton('joke', { v: .8 }), 420); } },
    wahl: { v: d => [C.na, kopf('GEHEIMMISSION') + mitte(`<h2 class="a">WELCHE MISSION WAR DIE BESTE?</h2><p class="gross">Diese Leute haben es geschafft. Zeigt alle auf eine Person und tippt sie an.</p>${gitter(d.l, 'best')}`) + fuss(b('EINS, ZWEI, DREI', 'zaehl'))] }
  },
  tu(a, v, d) {
    if (a === 'weiter') { if (++d.i >= S.leute.length) { G.ph = 'lauf'; } return mal(); }
    if (a === 'mein') { d.i = +v; G.ph = 'mein'; return mal(); }
    if (a === 'zu') { G.ph = 'lauf'; return mal(); }
    const m = S.m?.l[d.i];
    if (a === 'plus') { m.s++; ui.neu = 1; const f = m.s >= m.z; ton(f ? 'fanfare' : 'good', f ? {} : { r: 1 + m.s * .06 }); mal('still'); if (f) regen(); return; }
    if (a === 'minus') { m.s--; ui.neu = 0; return mal('still'); }
    if (a === 'aufl') { d.i = 0; G.ph = 'aufd'; return mal(); }
    if (a === 'vor') { if (++d.i < S.m.l.length) return mal(); const q = S.m.l.map(x => x.s / x.z), mx = Math.max(...q), l = q.map((x, i) => x === mx ? i : -1).filter(i => i >= 0); S.m = null; if (!mx) { G = null; wo = 'start'; start(); sagAn('Keiner hat seine Mission angefangen. Diesmal gewinnt niemand.'); return; } if (l.length === 1) return kuer(l, mx >= 1 ? 'mit der geschafften Mission' : 'war am nächsten dran'); if (mx < 1) return kuer(l, 'war am nächsten dran'); G.d = { l }; G.ph = 'wahl'; return mal(); }
    if (a === 'zaehl') return zaehl(() => mal('weg'));
    if (a === 'best') kuer([+v], 'mit der besten Mission');
  } };

/* ---------- Wolf im Schafspelz ---------- */
const R = W.ROLLEN, mond = '<i class="mond"></i>', sterne = `<div class="nacht" aria-hidden="true">${[...Array(26)].map((_, i) => `<i style="left:${(i * 37) % 97}%;top:${(i * 53) % 88}%;animation-delay:-${i % 7 * .4}s;scale:${.5 + i % 3 * .4}"></i>`).join('')}</div>`;
const inh = (d, r) => W.alive(d).filter(p => d.role[p] === r), war = (d, p) => R[d.role[p]].n + (d.turned === p ? ' (übergelaufener Verräter)' : ''), nn = a => esc(und(a.map(nm)));
const stummer = d => d.mute && !d.out.includes(d.mute) ? d.mute : null;
const SCHRITT = {
  schlaf: d => ({ t: d.round === 1 ? 'Die erste Nacht' : `Nacht ${d.round}`, say: 'Es wird Nacht. Die ganze Herde schläft ein. Alle schließen die Augen.', todo: 'Warte, bis wirklich alle die Augen zuhaben.' }),
  jonathan: d => ({ t: 'Friedensstifter', role: 'jonathan', say: 'Friedensstifter, wach auf. Zeig mir zwei Leute, die einen Bund der Freundschaft schließen.', todo: 'Tipp die beiden an, auf die er zeigt. Er darf auch sich selbst nehmen. Er ist nur heute Nacht dran.', n: 2, from: W.alive(d), end: 'Friedensstifter, schließ die Augen.' }),
  bund: d => ({ t: 'Die Bundesfreunde', say: 'Ich gehe jetzt herum und tippe die beiden Bundesfreunde an. Öffnet kurz die Augen, schaut euch an, und schlaft wieder ein.', todo: `Tipp ${nn(d.pair)} auf die Schulter.` }),
  nathan: d => ({ t: 'Prophet', role: 'nathan', say: 'Prophet, wach auf. Von wem willst du die Wahrheit wissen?', todo: 'Tipp die Person an, auf die er zeigt.', n: 1, from: W.alive(d).filter(p => d.role[p] !== 'nathan') }),
  nathan2: d => ({ t: 'Zeig ihm das Handy', big: d.role[d.look], todo: `Das ist die Rolle von ${N(d.look)}. Dreh das Handy stumm zum Propheten.`, say: 'Prophet, schließ die Augen.' }),
  verraeter: d => ({ t: 'Verräter', role: 'verraeter', say: 'Verräter, wach auf. Wen nimmst du dir zum Vorbild?', todo: 'Tipp die Person an. Der Verräter ist nur heute Nacht dran. Fliegt sein Vorbild raus, sagt dir die App Bescheid.', n: 1, from: W.alive(d).filter(p => d.role[p] !== 'verraeter'), end: 'Verräter, schließ die Augen.' }),
  samariter: d => ({ t: 'Barmherziger Samariter', role: 'samariter', say: 'Samariter, wach auf. Wen willst du heute Nacht beschützen?', todo: 'Tipp die Person an. Er darf sich selbst schützen.' + (d.last ? ` ${N(d.last)} geht nicht, das war letzte Nacht.` : ''), n: 1, from: W.alive(d).filter(p => p !== d.last), end: 'Samariter, schließ die Augen.' }),
  engel: d => ({ t: 'Engel', role: 'engel', say: 'Engel, wach auf. Wer soll morgen verstummen?', todo: 'Tipp die Person an.' + (d.lastMute ? ` ${N(d.lastMute)} geht nicht, das war letzte Nacht.` : ''), n: 1, from: W.alive(d).filter(p => p !== d.lastMute && d.role[p] !== 'engel'), end: 'Engel, schließ die Augen.' }),
  wolf: d => { const z = d.greet && inh(d, 'wolf').includes(d.greet); return { t: 'Die Wölfe', role: 'wolf', say: (d.round === 1 ? 'Wölfe im Schafspelz, wacht auf und erkennt euch.' : 'Wölfe im Schafspelz, wacht auf.') + (z ? ' Ihr habt Zuwachs bekommen, begrüßt euch.' : '') + ' Wen wollt ihr heute Nacht reißen?', todo: 'Tipp die Person an, auf die sie sich einigen.' + (z ? ` Neu im Rudel ist ${N(d.greet)}, der Verräter. Falls er nicht aufwacht, tipp ihn an.` : '') + (inh(d, 'zachaeus').length ? ' Der Zöllner darf jetzt heimlich blinzeln. Lass dir nichts anmerken.' : ''), n: 1, from: W.alive(d).filter(p => d.role[p] !== 'wolf'), end: 'Wölfe, schließt die Augen.' }; },
  eliaHeal: d => ({ t: 'Wundertäter: Auferwecken', role: 'elia', say: 'Wundertäter, wach auf. Diese Person wurde gerissen. Willst du sie auferwecken?', todo: `Zeig stumm auf ${N(d.bite)}. Diese Kraft hat er nur einmal im ganzen Spiel.`, yes: 'JA, AUFERWECKEN', no: 'NEIN', end: d.usedFire ? 'Wundertäter, schließ die Augen.' : '' }),
  eliaFire: d => ({ t: 'Wundertäter: Feuer', role: 'elia', say: (d.steps.includes('eliaHeal') ? '' : 'Wundertäter, wach auf. ') + 'Willst du Feuer vom Himmel fallen lassen? Dann zeig auf eine Person.', todo: 'Will er nicht, geh ohne Auswahl weiter. Diese Kraft hat er nur einmal im ganzen Spiel.', n: 1, opt: 'KEIN FEUER', from: W.alive(d).filter(p => d.role[p] !== 'elia'), end: 'Wundertäter, schließ die Augen.' })
};
const sag = t => t ? `<div class="sag"><span>LAUT VORLESEN</span>${t}</div>` : '', tu = t => `<p class="tu">${t}</p>`;
const wg = (l, d) => gitter(l, 'pick', { an: ui.sel || [] });
const verr = d => d.newWolf ? `<div class="zeigm"><p>Nur für dich, nicht laut sagen: Das Vorbild des Verräters ist raus. ${N(d.newWolf)} ist ab jetzt ein Wolf.</p></div>` : '';
const WIN = { herde: ['DIE HERDE IST GERETTET', 'Alle Wölfe sind entlarvt.'], wolf: ['DIE WÖLFE GEWINNEN', 'Der Schafspelz hat gehalten.'], bund: ['DER BUND HAT GESIEGT', 'Zwei ungleiche Freunde haben alle überlebt.'], keiner: ['KEINER IST ÜBRIG', 'Diese Runde gewinnt niemand.'] };
const wf = (h, kn, bg, nacht, d) => [bg, (nacht ? sterne.replace('</div>', (d.steps?.[d.st] === 'schlaf' ? mond : '') + '</div>') : '') + kopf('WOLF IM SCHAFSPELZ') + mitte(h) + fuss(kn, `<div class="z">${d.h?.length ? b('ZURÜCK', 'undo', { t: 'back' }) : ''}${b('WER IST WAS?', 'wer')}</div>`)];
SP.wolf = { n: 'WOLF IM SCHAFSPELZ', ab: 7, min: 25, c: C.li, w: 1, r: ['Unter der Herde sind Wölfe. Nachts reißen sie jemanden, am Tag stimmt ihr ab.', 'Fast jeder hat eine geheime Rolle mit eigener Fähigkeit.', 'Einer erzählt. Das Handy sagt ihm Schritt für Schritt, was zu tun ist.'],
  start() { G.ph = 'erz'; G.d = { c: W.deck(S.leute.length - 1, misch) }; },
  ph: {
    erz: { v: d => [C.li, kopf('WOLF IM SCHAFSPELZ') + mitte(`<h2 class="a">WER ERZÄHLT?</h2><p>Tippt die Person an. Sie spielt diese Runde nicht mit.</p>${gitter(alle(), 'erz')}<p class="gross">Diese Rollen sind dabei</p><p>${esc([...new Set(d.c)].map(x => { const n = d.c.filter(y => y === x).length; return (n > 1 ? n + '× ' : '') + R[x].n; }).join(', '))}</p>`) + fuss(b('AUSLOSEN', 'erz', { c: 'or', g: 1, v: 'x', t: 'start' }), b('ROLLEN NEU MISCHEN', 'mix', { t: 'whoosh' }))] },
    gib: { v: d => { const p = d.r[d.i], r = d.role[p], m = Object.keys(d.role).filter(x => x !== p && r === 'wolf' && d.role[x] === 'wolf'); return [C.li, kopf('WOLF IM SCHAFSPELZ') + gibBild(p, `<span style="display:flex;align-items:center;gap:10px">${ic(r, 64, RI)}<span class="b" style="font-size:${R[r].n.length > 12 ? 32 : 40}px;text-align:left">${R[r].n.toUpperCase()}</span></span><span class="t">${R[r].t}</span>${m.length ? `<p>Mit dir im Rudel: ${nn(m)}</p>` : ''}`, ic('wolf', 112))]; }, nach(d, e) { klatschen(e); } },
    bereit: { v: d => [C.li, kopf('WOLF IM SCHAFSPELZ') + mitte(`<h2 class="a">GIB DAS HANDY AN</h2><div>${st(d.e, 'min(62vw,32dvh,250px)', -5, 'klatsch')}</div><p class="gross a" style="--n:3">${N(d.e)} erzählt und behält das Handy bis zum Schluss. Alle anderen gucken ab jetzt nicht mehr drauf.</p>`, 'c') + fuss(b('ERSTE NACHT', 'n', { c: 'or', g: 1 }))], nach(d, e) { klatschen(e); } },
    night: { v: d => { const s = SCHRITT[d.steps[d.st]](d), se = ui.sel || [], f = s.n && se.length !== s.n; return wf(`<p>Nacht ${d.round}, Schritt ${d.st + 1} von ${d.steps.length}</p><h2 class="a">${s.t.toUpperCase()}</h2>${s.role ? `<p class="gross">Wach: ${nn(inh(d, s.role))}</p>` : ''}${s.big ? `<div class="zeigm p">${ic(s.big, 110, RI)}<div class="b">${R[s.big].n.toUpperCase()}</div></div>` : ''}${sag(s.say)}${tu(s.todo)}${s.n ? wg(s.from, d) : ''}${s.end ? sag(s.end) : ''}`, s.yes ? `<div class="z">${b(s.yes, 'n', { v: 'ja', c: 'gr' })}${b(s.no, 'n', { v: 'nein' })}</div>` : b(s.opt && !se.length ? s.opt : 'WEITER', 'n', { c: 'or', g: 1, aus: f && !(s.opt && !se.length) }), C.na, 1, d); }, nach(d) { const s = d.steps[d.st]; if (s === 'schlaf') ton('night'); if (s === 'wolf') ton('howl', { w: .2 }); } },
    sim: { v: d => wf(`<h2 class="a">DAS LETZTE URTEIL</h2>${sag((d.morgen ? 'Die Sonne geht auf. Alle öffnen die Augen. ' : '') + `${N(d.fell.find(p => d.role[p] === 'simson'))} war Richter. Richter, wen nimmst du mit dir?`)}${tu('Tipp die Person an, die er wählt.')}${wg(W.alive(d), d)}`, b('WEITER', 'n', { c: 'or', g: 1, aus: (ui.sel || []).length !== 1 }), C.la, 0, d), nach(d) { ton(d.morgen ? 'hahn' : 'gong'); } },
    dawn: { v: d => wf(`<h1 class="a">DER MORGEN</h1>${d.fell.length ? `<div class="team">${d.fell.map(p => st(p, 120, -5, 'klatsch')).join('')}</div>` : ''}${sag((d.woke ? '' : 'Die Sonne geht auf. Alle öffnen die Augen. ') + (d.fell.length ? d.fell.map(p => `${N(p)} ist nicht mehr da. ${N(p)} war ${war(d, p)}.`).join(' ') : 'Und welch ein Wunder: Niemand fehlt!') + (stummer(d) ? ` ${N(d.mute)} ist verstummt und darf bis zur nächsten Nacht kein Wort sagen.` : ''))}${tu('Wer raus ist, schaut ab jetzt nur noch zu und verrät nichts.')}${verr(d)}`, b('WEITER', 'n', { c: 'or', g: 1 }), C.ye, 0, d), nach(d, e) { if (!d.woke) ton('hahn', { w: .15 }); spaeter(() => klatschen(e), 500); } },
    mayor: { v: d => wf(`<h2 class="a">BÜRGERMEISTERWAHL</h2>${sag('Bevor ihr abstimmt, braucht ihr einen Bürgermeister. Wer möchte, stellt sich kurz vor. Auf drei zeigen alle auf ihren Favoriten. Bei Gleichstand gewinnt ab jetzt immer die Seite des Bürgermeisters.')}${tu('Tipp den Gewinner an. Bei Gleichstand wählt ihr noch einmal.')}${wg(W.alive(d), d)}`, b('ZUM BÜRGERMEISTER', 'n', { c: 'or', g: 1, aus: (ui.sel || []).length !== 1, t: 'start' }) + b('EINS, ZWEI, DREI', 'zaehl', { c: 'gr' }), C.mi, 0, d) },
    heir: { v: d => wf(`<h2 class="a">NEUER BÜRGERMEISTER</h2>${sag(`${N(d.mayor)}, du warst Bürgermeister. Wer soll dein Nachfolger sein?`)}${tu('Tipp die Person an, die er bestimmt.')}${wg(W.alive(d), d)}`, b('ZUM BÜRGERMEISTER', 'n', { c: 'or', g: 1, aus: (ui.sel || []).length !== 1, t: 'start' }), C.mi, 0, d) },
    vote: { v: d => { const s = ui.sel || [], h = inh(d, 'hirte').length && !d.usedHirte; return wf(`<h2 class="a">WER IST EIN WOLF?</h2>${stummer(d) ? `<p class="gross">${N(d.mute)} ist heute stumm.</p>` : ''}${sag('Diskutiert, wer ein Wolf ist. Auf drei zeigen alle gleichzeitig auf eine Person.')}${tu(`Tipp die Person mit den meisten Stimmen an. Bei Gleichstand gewinnt die Seite von Bürgermeister ${N(d.mayor)}.${h ? ' Frag dann: „Hat der Hirte etwas dagegen?“ Er muss selbst aufstehen, verrate ihn nicht.' : ''}`)}${wg(W.alive(d), d)}`, b(s.length ? 'DIESE PERSON GEHT' : 'KEINER GEHT', 'n', { c: 'or', g: 1 }) + (s.length && h ? b('DER HIRTE RETTET SIE', 'n', { v: 'hirte', c: 'gr' }) : '') + b('EINS, ZWEI, DREI', 'zaehl', { c: 'gr' }), C.or, 0, d); } },
    dusk: { v: d => wf(`<h2 class="a">DIE ENTSCHEIDUNG</h2>${d.fell.length ? `<div class="team">${d.fell.map(p => st(p, 120, -5, 'klatsch')).join('')}</div>` : ''}${sag(d.fell.length ? d.fell.map(p => `${N(p)} muss gehen. ${N(p)} war ${war(d, p)}.`).join(' ') : d.saved ? `Der Hirte hat sich für ${N(d.saved)} eingesetzt. Alle dürfen bleiben.` : 'Heute muss niemand die Herde verlassen.')}${verr(d)}`, b('WEITER', 'n', { c: 'or', g: 1 }), C.li, 0, d), nach(d, e) { ton(d.fell.length ? 'gong' : 'magic'); klatschen(e); } },
    end: { v: d => { const wolf = d.win === 'wolf'; return [wolf ? C.na : C.ye, (wolf ? sterne : '') + kopf('WOLF IM SCHAFSPELZ') + mitte(`<div class="p" style="text-align:center">${ic('wolf', 130)}</div><h1 class="a" style="text-align:center">${WIN[d.win][0]}</h1><p class="a" style="text-align:center;font-size:19px">${WIN[d.win][1]}</p><div class="liste">${Object.keys(d.role).map(p => `<div style="padding:6px 12px">${ic(d.role[p], 40, RI)}<span><b>${N(p)}</b><br><small>${war(d, p)}</small></span></div>`).join('')}</div>`) + fuss(b('NOCH EINE RUNDE', 'nochmal', { c: 'or', g: 1, t: 'whoosh' }), b('ANDERES SPIEL', 'heim'))]; }, nach(d) { if (d.win === 'wolf') { ton('howl'); ton('thunder', { v: .7 }); wackel(2); } else { ton('fanfare'); spaeter(() => ton('cheer', { v: .8 }), 400); regen(); } } }
  },
  tu(a, v, d) {
    if (a === 'mix') { d.c = W.deck(S.leute.length - 1, misch); return mal(); }
    if (a === 'erz') { const e = v === 'x' ? zuf(S.leute.length) : +v, l = alle().filter(i => i !== e).map(String), c = misch(d.c); G.d = { e, r: l, i: 0, role: Object.fromEntries(l.map((p, i) => [p, c[i]])), out: [], fell: [], h: [] }; G.ph = 'gib'; return mal(); }
    if (a === 'weiter') { if (++d.i >= d.r.length) G.ph = 'bereit'; return mal(); }
    if (a === 'pick') { const s = ui.sel || [], m = G.ph === 'night' ? SCHRITT[d.steps[d.st]](d).n : 1; ui.sel = s.includes(v) ? s.filter(x => x !== v) : m === 1 ? [v] : [...s, v].slice(-m); return mal('still'); }
    if (a === 'zaehl') return zaehl(() => mal('weg'));
    if (a === 'undo') { const x = JSON.parse(d.h.pop()), h = d.h; G = x; G.d.h = h; ui.sel = []; return mal(); }
    if (a === 'wer') return blatt(`<h2>WER IST WAS?</h2><p>Nur für den Erzähler.</p><div class="liste">${Object.keys(d.role).map(p => `<div style="padding:6px 12px;${d.out.includes(p) ? 'opacity:.45' : ''}">${ic(d.role[p], 40, RI)}<span><b>${N(p)}</b><br><small>${[war(d, p), d.mayor === p && 'Bürgermeister', d.idol === p && 'Vorbild des Verräters', d.pair?.includes(p) && 'Bundesfreund', d.out.includes(p) && 'raus'].filter(Boolean).join(', ')}</small></span></div>`).join('')}</div>${b('SCHLIESSEN', 'zuB', { c: 'or' })}`);
    if (a === 'n') { const { h, ...rest } = d; d.h = [...(h || []), JSON.stringify({ ...G, d: rest })].slice(-15); wolfWeiter(d, v); ui.sel = []; mal(); }
  } };
function wolfWeiter(d, v) {
  const s = [...(ui.sel || [])], nacht = () => { W.startNight(d); G.ph = 'night'; };
  const urteil = nach => { if (d.simson) { d.morgen = nach === 'dawn'; d.nach = nach; G.ph = 'sim'; } else G.ph = nach; };
  if (G.ph === 'bereit') return nacht();
  if (G.ph === 'night') {
    const k = d.steps[d.st]; if (k === 'jonathan') d.pair = s; if (k === 'nathan') d.look = s[0]; if (k === 'samariter') d.prot = s[0]; if (k === 'wolf') d.bite = s[0]; if (k === 'engel') d.mute = s[0]; if (k === 'verraeter') d.idol = s[0];
    if (k === 'eliaHeal' && v === 'ja') d.heal = d.usedHeal = true; if (k === 'eliaFire' && s[0]) { d.fire = s[0]; d.usedFire = true; }
    if (d.st + 1 < d.steps.length) { d.st++; return; } W.dawn(d); return urteil('dawn');
  }
  if (G.ph === 'sim') { d.simson = false; d.woke = d.nach === 'dawn'; W.fall(d, s[0]); if (!W.alive(d).length) d.simson = false; W.settle(d); return urteil(d.nach); }
  if (G.ph === 'mayor') { d.mayor = s[0]; G.ph = 'vote'; return; }
  if (G.ph === 'heir') { d.mayor = s[0]; if (d.next === 'night') nacht(); else G.ph = 'vote'; d.next = null; return; }
  if (G.ph === 'vote') { d.fell = []; if (v === 'hirte') { d.saved = s[0]; d.usedHirte = true; G.ph = 'dusk'; return; } W.fall(d, s[0]); if (!W.alive(d).length) d.simson = false; W.settle(d); return urteil('dusk'); }
  const w = W.winner(d); if (w) { d.win = w; G.ph = 'end'; return; }
  if (d.mayor && d.out.includes(d.mayor)) { d.next = G.ph === 'dawn' ? 'vote' : 'night'; G.ph = 'heir'; return; }
  if (G.ph === 'dawn') G.ph = d.mayor ? 'vote' : 'mayor'; else nacht();
}

/* ---------- Mehrere Handys ----------
   Ein Handy führt das Spiel und schickt den Stand verschlüsselt an alle anderen.
   Geheimes, Tippen und Abstimmen passiert auf jedem Handy selbst, der Rest läuft überall gleich. */
let letztG = '', ansage = '', sTimer = 0, sLetzt = '', nTimer = 0, antw = { t: -1, m: {} }, bereitNetz = null;
const ichI = () => S.leute.indexOf(S.netz?.ich), hex = a => [...a].map(x => x.toString(16).padStart(2, '0')).join(''), unhex = s => Uint8Array.from(s.match(/../g), x => parseInt(x, 16));
function sende() { clearTimeout(sTimer); sTimer = setTimeout(() => {
  const g = G && { ...G, d: G.d && { ...G.d, h: G.k === 'wolf' ? undefined : G.d.h } }, v = { l: S.leute, pl: S.netz.pl, h: S.netz.ich, g, m: S.m, w: wo === 'intro' ? ui.k : null }, j = JSON.stringify(v); if (j === sLetzt || !net.sk) return; sLetzt = j; put('s', v); }, 40); }
function akt(a, v) { const n = S.netz; n.qi = (n.qi || 0) + 1; n.ql = [...(n.ql || []), { id: n.qi, t: G?.t, a, v, s: ui.sel }].slice(-5); put('q', { l: n.ql }); }
function tue(a, v) {
  if (a === 'ant') return antworte(v);
  if (a === 'anttx') { const t = $('#tx').value.trim(); return t.length < 2 ? sagAn('Schreib erst eine Bedeutung hin') : antworte(t); }
  if (a === 'ohne') return pruef(true);
  if (gast) { if (a === 'pick') return SP[G.k].tu(a, v, G.d); if (a === 'wer' && G.k === 'wolf') return SP.wolf.tu(a, v, G.d); if (a === 'zaehl' && G.k !== 'maul') return zaehl(() => {}); return akt(a, v); }
  SP[G.k].tu(a, v, G.d);
}
// Antworten einsammeln, bis alle fertig sind
const persW = (p, d) => p.wer ? p.wer(d) : alle();
function antworte(x) { ui.x = x; if (gast) { put('a', { t: G.t, x }); return mal('still'); } sammle(ichI(), x); }
function sammle(i, x) { if (!G || i < 0) return; if (antw.t !== G.t) antw = { t: G.t, m: {} }; if (i in antw.m) return; antw.m[i] = x; G.da = Object.keys(antw.m).map(Number); pruef(); }
function pruef(los) {
  const p = PERS[G.k + '.' + G.ph]; if (!p) return; const w = persW(p, G.d), m = antw.t === G.t ? antw.m : {};
  if (los || w.every(i => i in m)) return p.alle(G.d, m); merk(); if (ui.x !== undefined || !w.includes(ichI())) mal('still');
}
function stimmen(d, A, dann) {
  const z = {}; Object.values(A).forEach(x => { z[x] = (z[x] || 0) + 1; }); const k = Object.keys(z); if (!k.length) return sagAn('Es hat noch niemand abgestimmt');
  const m = Math.max(...Object.values(z)), top = k.filter(x => z[x] === m); if (top.length > 1 && !d.gl) { d.gl = 1; ansage = 'Gleichstand! Stimmt noch einmal ab.'; return mal(); } d.gl = 0; const t = top[zuf(top.length)]; ansage = `${N(+t)}: ${m} ${m === 1 ? 'Stimme' : 'Stimmen'}`; dann(t);
}
const alsIch = (k, ph, d, i, ...er) => { let [bg, h] = SP[k].ph[ph].v({ ...d, i }); h = h.replace('GIB DAS HANDY AN', 'NUR FÜR DICH').replace('WEITERGEBEN', 'VERSTANDEN').replaceAll('data-a="weiter"', 'data-a="ant" data-v="1"'); for (const [a, c] of er) h = h.replaceAll(a, c); return [bg, h]; };
const wahlBild = (k, t, l, i, oben = '', unten = '') => [SP[k].c, kopf(SP[k].n) + mitte(`${oben}<h2 class="a">${t}</h2><p>Jeder stimmt auf seinem Handy ab. Keiner sieht, wen du nimmst.</p>${gitter(l.filter(x => x !== i), 'ant')}`) + fuss(unten)];
const PERS = {
  'maul.gib': { v: (d, i) => alsIch('maul', 'gib', d, i), alle() { G.ph = 'reihum'; mal(); } },
  'maul.wahl': { v: (d, i) => wahlBild('maul', 'WER IST DER MAULWURF?', alle(), i), alle: (d, A) => stimmen(d, A, t => SP.maul.tu('klage', t, d)) },
  'wer.an': { v: (d, i) => wahlBild('wer', 'WEN NIMMST DU?', alle(), i, karte(d.q, 'schief nk'), b('ANDERE FRAGE', 'andere', { t: 'whoosh' })), alle: (d, A) => stimmen(d, A, t => SP.wer.tu('bekommt', t, d)) },
  'buch.gib': { v: (d, i) => alsIch('buch', 'text', d, i, ['data-a="ab"', 'data-a="anttx"']), alle(d, A) { alle().forEach(i => { d.t[i] = A[i] || 'Keine Ahnung'; }); buchTexte(d); mal(); } },
  'buch.gib2': { v: (d, i) => alsIch('buch', 'stimm', d, i, ['data-a="stimme"', 'data-a="ant"']), alle(d, A) { d.v = { ...A }; buchWert(d); mal(); } },
  'stuhl.geh': { wer: d => [d.i], w: d => `${N(d.i)} wählt gerade`, v: (d, i) => alsIch('stuhl', 'geh', d, i, ['data-a="nimm"', 'data-a="ant"'], ['Die anderen schauen weg.', 'Die anderen sehen es nicht.']), alle(d, A) { if (A[d.i] == null) return sagAn('Erst muss gewählt werden'); SP.stuhl.tu('nimm', A[d.i], d); } },
  'stuhl.rat': { wer: d => alle().filter(i => i !== d.i), w: () => 'Die anderen raten, was du nimmst', v: d => [C.mi, kopf('HEISSER STUHL') + mitte(`<h2 class="a">WAS NIMMT ${N(d.i).toUpperCase()}?</h2><div class="ab">${d.p.map((x, n) => `<button class="p" style="--n:${n + 1};background:${[C.or, C.li][n]}" data-a="ant" data-v="${n}">${x}</button>`).join('')}</div>`) + fuss()], alle(d, A) { d.ok = Object.keys(A).filter(i => +A[i] === d.w).map(Number); G.ph = 'auf'; mal(); ton('gong'); } },
  'nie.an': { wer: d => alle().filter(i => d.l[i] > 0), w: () => 'Du bist schon raus. Schau zu.', v: d => [C.ye, kopf('ICH HAB NOCH NIE') + mitte(`${karte(d.q, 'schief')}<div class="ab">${[['HAB ICH SCHON', C.or, 1], ['HAB ICH NOCH NIE', C.gr, 0]].map(([t, c, v], n) => `<button class="p" style="--n:${n + 2};background:${c}" data-a="ant" data-v="${v}">${t}</button>`).join('')}</div>`) + fuss()], alle(d, A) { d.j = Object.keys(A).filter(i => +A[i] === 1).map(Number); G.ph = 'zeig'; mal(); } },
  'camp.urteil': { wer: d => alle().filter(i => i !== d.i), w: () => 'Die anderen stimmen über dich ab', v: (d, i) => { const [bg, h] = SP.camp.ph.urteil.v(d); return [bg, h.replace('data-a="ja"', 'data-a="ant" data-v="1"').replace('data-a="nein"', 'data-a="ant" data-v="0"').replace(/<div class="f">.*$/s, '').replace('Alle stimmen gleichzeitig ab. ', '')]; }, alle(d, A) { const l = Object.values(A), j = l.filter(x => +x).length; ansage = `${j} hoch, ${l.length - j} runter`; SP.camp.tu(j * 2 >= l.length ? 'ja' : 'nein', 0, d); } },
  'folie.wahl': { v: (d, i) => wahlBild('folie', 'WER WAR AM BESTEN?', [...new Set(d.w)], i), alle: (d, A) => stimmen(d, A, t => SP.folie.tu('best', t, d)) },
  'zettel.gib': { v: (d, i) => alsIch('zettel', 'gib', d, i), alle() { G = null; start(); sagAn('Die Missionen laufen. Sucht jetzt ein Spiel aus.'); } },
  'zettel.wahl': { v: (d, i) => wahlBild('zettel', 'WELCHE MISSION WAR DIE BESTE?', d.l, i), alle: (d, A) => stimmen(d, A, t => SP.zettel.tu('best', t, d)) },
  'wolf.gib': { wer: d => d.r.map(Number), w: () => 'Du erzählst. Die anderen lesen gerade ihre Rolle.', v: (d, i) => alsIch('wolf', 'gib', d, d.r.indexOf(String(i))), alle() { G.ph = 'bereit'; mal(); } }
};
const ratet = (d, sp, t) => [sp.c, kopf(sp.n) + `<div class="uhr"><div><i></i></div><span class="b">60</span></div>` + mitte(`<div>${st(sp.dran(d), 'min(54vw,28dvh,220px)')}</div><h1>${t}</h1><div class="zahl"><b>${d.n}</b></div>`, 'c') + fuss()];
function sicht() {
  const d = G.d, i = ichI(), k = G.k, ph = G.ph, p = PERS[k + '.' + ph], sp = SP[k]; if (ALLG[ph]) return null;
  if (p) {
    const w = persW(p, d), da = G.da || []; if (w.includes(i) && ui.x === undefined && !da.includes(i)) { const v = p.v(d, i); return { v }; }
    const f = w.filter(x => !da.includes(x) && !(x === i && ui.x !== undefined));
    return { v: [sp.c, kopf(sp.n) + mitte(`<h2 class="a">${w.includes(i) ? 'ALLES KLAR!' : 'MOMENT NOCH'}</h2><p class="gross">${w.includes(i) ? (f.length ? 'Es fehlen noch' : 'Gleich geht’s weiter') : p.w ? p.w(d) : ''}</p><div class="team">${f.map(x => st(x, 92, x % 2 ? 4 : -4)).join('')}</div>`, 'c') + fuss(!gast && f.length ? b('OHNE WARTEN WEITER', 'ohne') : '')] };
  }
  if ((k === 'sag' || k === 'mime') && ph === 'lauf') {
    const wer = sp.dran(d), t = d.t[d.z % d.t.length]; if (i === wer) return null; const nach = sp.ph.lauf.nach;
    if (k === 'mime' || t.includes(i)) return { v: ratet(d, sp, t.includes(i) ? 'RATET!' : 'NUR ZUSCHAUEN'), nach };
    const [bg, h] = sp.ph.lauf.v(d); return { v: [bg, h.replace(/<div class="f">.*$/s, '') + fuss(`<p class="gross" style="text-align:center">Ihr passt auf. Verbotenes Wort gehört?</p>`, b('VERBOTEN!', 'nein', { c: 'la', g: 1, t: 'fail' }))], nach };
  }
  if (k === 'bombe' && ph === 'lauf') {
    const ich = i === d.i; let n = d.i; do n = zweiter(n, S.leute.length); while (!d.l[n]); const [bg, h] = sp.ph.lauf.v(d);
    return { v: [ich ? bg : C.li, ich ? h.replace('Antworten und weitergeben', 'Sag etwas Passendes, dann weg damit!').replace(/<div class="f">.*$/s, '') + fuss(b(`WEG DAMIT, AN ${N(n).toUpperCase()}`, 'reich', { c: 'gr', g: 1, t: 'whoosh' })) : h.replace('class="bombe"', 'class="bombe" style="width:min(36vw,150px)"').replace('<p class="gross">Antworten und weitergeben</p>', `<div>${st(d.i, 'min(46vw,24dvh,190px)')}</div><h2>${N(d.i).toUpperCase()} HAT DIE WASSERBOMBE</h2>`)], nach: sp.ph.lauf.nach };
  }
  if (k === 'bombe' && ph === 'peng') return { v: [C.or, kopf(sp.n) + mitte(`<div>${st(d.i, 'min(60vw,30dvh,240px)')}</div><h1>${N(d.i).toUpperCase()}!</h1>`, 'c') + fuss()] };
  if (k === 'folie' && ph === 'folie' && i !== d.i) { const [bg, h] = sp.ph.folie.v(d); return { v: [bg, h.replace(/<div class="f">.*$/s, '') + fuss(`<p style="text-align:center">${N(d.i)} blättert</p>`)], nach: sp.ph.folie.nach }; }
  if (k === 'zettel' && (ph === 'lauf' || ph === 'mein')) return { v: [C.na, kopf(sp.n, 'heim') + mitte(`<div class="p">${ic('zettel', 'min(44vw,24dvh,180px)')}</div><h2 class="a">DIE MISSIONEN LAUFEN</h2><p>Jeder sieht seine Mission auf dem eigenen Handy.</p>`, 'c') + fuss(b('ALLE AUFDECKEN', 'aufl', { c: 'or', g: 1, t: 'start' }), b('MEINE MISSION', 'mblatt'))] };
  if (k === 'wolf' && i !== d.e && !['erz', 'end'].includes(ph) && d.role) {
    const o = d.out.includes(String(i)), n = ph === 'night' || ph === 'bereit', r = d.role[i];
    return { v: [n ? C.na : ph === 'vote' ? C.or : C.mi, (n ? sterne.replace('</div>', mond + '</div>') : '') + kopf(sp.n) + mitte(`<h1>${o ? 'DU BIST RAUS' : ph === 'bereit' ? 'GLEICH GEHT’S LOS' : n ? 'AUGEN ZU' : 'ES IST TAG'}</h1><p class="gross">${o ? 'Schau zu und verrate nichts.' : `Leg das Handy hin und hör auf ${N(d.e)}.`}</p>${o || !r ? '' : `<div style="flex:1;display:flex;margin-top:${n ? '30vh' : 0}">${haltB(`<span style="display:flex;align-items:center;gap:10px">${ic(r, 60, RI)}<span class="b" style="font-size:32px;text-align:left">${R[r].n.toUpperCase()}</span></span><span class="t">${R[r].t}</span>`, ic('wolf', 84))}</div>`}`) + fuss()], nach() { if (ph === 'dawn' && !d.woke) ton('hahn'); } };
  }
  return null;
}
// Hauptgerät: neue Leute, Antworten und Tipps der anderen Handys verarbeiten
function neuer() { const n = S.netz; if (!n?.host || !n.warte?.length) return false; n.warte.forEach(x => { if (S.leute.includes(x)) return; S.leute.push(x); if (S.m) S.m.l.push(auftrag(S.leute.length - 1, zieh('mission'))); }); n.warte = []; return true; }
function netzNeu() {
  const n = S.netz; if (!n) return;
  if (gast) { const s = docs('s')[0]; if (s && s.at !== n.sAt) { n.sAt = s.at; uebernimm(s.v); } return; }
  let neu = false;
  for (const { pk, v } of docs('p')) {
    if (v.n && !n.pl[pk] && !(n.raus || []).includes(pk)) { let x = v.n, z = 2; const voll = Object.values(n.pl).map(y => y.toLowerCase()); while (voll.includes(x.toLowerCase())) x = v.n.slice(0, 8) + ' ' + z++; n.pl[pk] = x; (n.warte = n.warte || []).push(x); neu = true; if (G) sagAn(`${x} ist da und macht beim nächsten Spiel mit`); else { neuer(); ton('slap'); } }
    if (!v.n && n.pl[pk]) { weg(pk); neu = true; }
  }
  if (neu) { merk(); if (wo === 'lobby') lobby('still'); else if (wo === 'start') start('still'); }
  if (G) for (const { pk, v } of docs('a')) if (G && v.t === G.t && n.pl[pk]) sammle(S.leute.indexOf(n.pl[pk]), v.x);
  n.q = n.q || {}; for (const { pk, v } of docs('q')) for (const q of v.l || []) if (q.id > (n.q[pk] || 0)) {
    n.q[pk] = q.id; const i = S.leute.indexOf(n.pl[pk]); if (i < 0) continue;
    if (q.a === 'mission') { const m = S.m?.l[i]; if (m) { m.s = Math.max(0, Math.min(m.z, m.s + q.v)); merk(); } continue; }
    if (!G || q.t !== G.t || $('.zaehl')) continue; punkt = [innerWidth / 2, innerHeight / 2]; if (q.a === 'reich' && i !== G.d.i) continue;
    if (['nochmal', 'stich', 'heim'].includes(q.a)) A[q.a](q.v); else { if (q.s) ui.sel = q.s; SP[G.k].tu(q.a, q.v, G.d); }
  }
}
function weg(pk) { const n = S.netz, x = n.pl[pk], i = S.leute.indexOf(x); delete n.pl[pk]; n.warte = (n.warte || []).filter(y => y !== x); if (i < 0) return; if (G && (G.k === 'wolf' || ALLG[G.ph])) return sagAn(`${x} ist weg`); if (G) G.alt = [...S.leute]; S.leute.splice(i, 1); S.m?.l.splice(i, 1); if (G) { ansage = `${x} ist raus`; umbau(); } }
// Andere Handys: Stand übernehmen
function uebernimm(v) {
  const n = S.netz; n.pl = v.pl; n.chef = v.h; const ich = v.pl[net.pk]; S.m = v.m; S.leute = v.l; n.ich = ich || n.ich; letztG = v.g ? JSON.stringify(v.g) : '';
  if (!ich) { if (n.dabei) { trenne(true); return; } G = null; return gastLobby(); } n.dabei = 1;
  if (!v.l.includes(ich)) { G = null; return gastLobby('still'); }
  if (!v.g) { const vor = G; G = null; if (v.w) return introGast(v.w); return gastLobby(vor || wo !== 'lobby' ? 'wisch' : 'still'); }
  const neu = !G || G.t !== v.g.t, p = PERS[v.g.k + '.' + v.g.ph]; G = JSON.parse(letztG);
  if (!neu && p && ui.x === undefined && persW(p, G.d).includes(ichI())) return; // beim Tippen nicht stören
  punkt = [innerWidth / 2, innerHeight / 2]; mal(neu ? (v.g.r || 'wisch') : 'still', true);
}
const link = () => `${location.origin}${location.pathname}#${S.netz.code}`;
function nameFrage(code) { halt(); wo = 'nname'; ui = { code }; const e = zeig(`<div class="oben">${code ? `<div class="k"><div class="b">CAMISSIO SPIELE</div>${lautB()}</div>` : kopf('SPIELE', 'heim')}<h1>WIE HEISST DU?</h1><form class="ein"><input aria-label="Dein Name" placeholder="Name" maxlength="10" autocomplete="off" autocapitalize="words" enterkeyhint="go"><button class="btn or">${code ? 'MITMACHEN' : 'WEITER'}</button></form></div>` + mitte(`<p class="gross" style="text-align:center;margin-top:20px">${code ? 'Dann bist du dabei. Mehr brauchst du nicht.' : 'Danach zeigst du den anderen einen QR-Code. Sie scannen ihn mit der Kamera und sind drin.'}</p>`), C.grei); if (code) setTimeout(() => $('.ein input', e)?.focus({ preventScroll: true }), 500); }
async function nameFertig(i) {
  const n = i.value.trim().replace(/\s+/g, ' ').slice(0, 10), code = ui.code; if (!n) return; i.blur(); const u = guest(), vorher = S.netz?.vorher || S.leute;
  if (code) { gast = true; S.netz = { code, sk: hex(u.sk), ich: n, pl: {}, vorher }; history.replaceState(null, '', location.pathname); G = null; S.m = null; merk(); gastLobby(); await verbinde(); put('p', { n }); }
  else { const r = randomCode(); gast = false; S.netz = { code: r + await tail(r, u.pk), sk: hex(u.sk), host: 1, ich: n, pl: { [u.pk]: n }, q: {}, warte: [], raus: [], vorher }; S.leute = [n]; S.m = null; merk(); lobby(); await verbinde(); merk(); }
}
function verbinde() {
  const sk = unhex(S.netz.sk); net.onchange = () => { clearTimeout(nTimer); nTimer = setTimeout(netzNeu, 12); }; const p = bereitNetz = openGroup(S.netz.code).then(() => { setUser({ sk, pk: getPublicKey(sk) }); sLetzt = ''; });
  setTimeout(() => { if (!net.online) sagAn('Keine Verbindung. Habt ihr Internet?'); }, 7000); return p;
}
async function trenne(rausgeworfen) { const n = S.netz; if (!n) return; if (gast && !rausgeworfen) { await put('p', { n: '' }); await new Promise(f => setTimeout(f, 400)); } S.leute = n.vorher || []; S.netz = null; S.m = null; G = null; gast = false; merk(); location.hash = ''; location.reload(); }
function lobby(art) {
  halt(); wo = 'lobby'; ui = { ...ui, zu: ui.zu || ui.k }; const q = qrcode(0, 'M'); q.addData(link()); q.make(); const z = q.getModuleCount(); let p = ''; for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
  const o = S.netz.pl; zeig(`<div class="oben">${kopf('SPIELE', 'heim')}<h1>SCANNT UND SPIELT MIT</h1></div>` + mitte(`<div class="qr"><svg viewBox="-2 -2 ${z + 4} ${z + 4}" role="img" aria-label="QR-Code zum Mitspielen"><path d="${p}" fill="${INK}"/></svg></div>${b('LINK SCHICKEN', 'teilen')}<h2 style="font-size:34px">${S.leute.length} ${S.leute.length === 1 ? 'IST' : 'SIND'} DRIN</h2><div class="gitter">${S.leute.map((x, i) => x === S.netz.ich ? `<div>${st(i, 110)}</div>` : `<button data-a="kick" data-v="${Object.keys(o).find(k => o[k] === x) || ''}" aria-label="${esc(x)} entfernen">${st(i, 110, i % 2 ? 4 : -4, art ? '' : '')}</button>`).join('')}</div>`) + fuss(b('SPIEL AUSSUCHEN', ui.zu ? 'zurIntro' : 'heim', { c: 'or', g: 1, t: 'start' })), C.grei, art);
}
function gastLobby(art) {
  halt(); wo = 'lobby'; const n = S.netz, i = ichI(), da = i >= 0; zeig(`<div class="k"><div class="b">CAMISSIO SPIELE</div>${lautB()}</div>` + mitte(`<div>${da ? st(i, 'min(60vw,32dvh,250px)', -5, art ? '' : 'klatsch') : stick(n.ich, C.ye, 'min(60vw,32dvh,250px)', -5)}</div><h1>${da ? 'DU BIST DRIN' : n.dabei ? 'GLEICH DABEI' : 'VERBINDE …'}</h1><p class="gross">${da ? `${esc(n.chef || '')} sucht das nächste Spiel aus.` : n.dabei ? 'Die anderen spielen noch. Beim nächsten Spiel bist du dabei.' : 'Das dauert nur ein paar Sekunden.'}</p><div class="team">${da ? S.leute.map((_, x) => x === i ? '' : st(x, 66, x % 2 ? 4 : -4)).join('') : ''}</div>`, 'c') + fuss(S.m && da ? b('MEINE GEHEIMMISSION', 'mblatt', { c: 'or', g: 1 }) : '', `<button class="link" data-a="gehen">Verbindung trennen</button>`), C.ye, art); if (!art) klatschen($('.s:last-of-type'));
}
function introGast(k) { halt(); wo = 'intro'; const s = SP[k]; ui = { k }; const e = zeig(`<div class="k"><div class="b">GLEICH GEHT’S LOS</div>${lautB()}</div>` + mitte(`<div class="p held"><span>${ic(k, 'min(52vw,27dvh,215px)')}</span></div><h1 class="a" style="--n:1">${s.n}</h1><ol class="reg a" style="--n:3">${s.r.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`, 'ein1') + fuss(), s.c); einpassen(e); ton('whoosh'); }
function missionBlatt() { const m = S.m?.l.find(x => x.n === S.netz?.ich); if (!m) return; blatt(`<h2>DEINE MISSION</h2><div style="display:flex;height:230px">${haltB(`<span class="t" style="font-size:18px;font-weight:800">${m.t}</span>`, ic('zettel', 84))}</div><div class="balken ink">${[...Array(m.z)].map((_, k) => `<i class="${k < m.s ? 'v' : ''}"></i>`).join('')}</div><p class="gross">${m.s} von ${m.z}${m.s >= m.z ? ', geschafft!' : ''}</p>${b('EINS MEHR', 'mplus', { c: 'gr', g: 1, v: 1, aus: m.s >= m.z })}<div class="z">${b('EINS WENIGER', 'mplus', { v: -1, aus: !m.s })}${b('SCHLIESSEN', 'zuB')}</div>`); }

/* ---------- Anzeige ---------- */
// Lange Texte so weit verkleinern, dass alles ohne Scrollen auf den Bildschirm passt
function einpassen(e) {
  requestAnimationFrame(() => e.classList.toggle('rollt', [...e.children].reduce((n, x) => n + (x.matches('.nacht,.glanz') ? 0 : x.offsetHeight), 0) > e.clientHeight + 6));
  const g = $('.geheim', e); if (g) { let z = 1; while (g.scrollHeight > g.clientHeight + 1 && z > .55) { z -= .04; [...g.children].forEach(x => { x.style.zoom = z; }); } }
  const k = $$('.karte .b,.verb span,.folie h3', e); let f = 1; const gr = k.map(x => parseFloat(getComputedStyle(x).fontSize));
  const zuHoch = () => [...e.children].reduce((n, x) => n + (x.matches('.nacht,.glanz') ? 0 : x.offsetHeight + parseFloat(getComputedStyle(x).marginTop)), 0) > e.clientHeight + 1;
  while (k.length && !$('.gitter', e) && zuHoch() && f > .45) { f -= .05; k.forEach((x, i) => { x.style.fontSize = Math.max(20, gr[i] * f) + 'px'; }); }
}
const phase = () => ALLG[G.ph] || SP[G.k].ph[G.ph];
function mal(art = 'wisch', vomNetz) {
  const still = art === 'still';
  // Gäste zeigen nur, was das Hauptgerät vorgibt. Eigene Zeitabläufe dürfen das Spiel nicht weiterschalten.
  if (gast && !vomNetz && !still) { G = letztG ? JSON.parse(letztG) : null; return; }
  if (!still) { halt(); const s = ui.sel; ui = art === 'weg' ? { sel: s } : {}; if (!gast) { G.t = ++S.tz; G.r = art; G.da = null; G.sa = ansage; ansage = ''; } if (G.sa) sagAn(G.sa); }
  const p = phase(), n = S.netz && sicht(), [bg, h] = n ? n.v : p.v(G.d); const e = zeig(h, bg, art === 'weg' ? 'still' : art); if (art === 'weg') e.classList.add('neu'); einpassen(e);
  if (!still) { if (ALLG[G.ph] || n) klatschen(e); wo = 'spiel'; if (n) n.nach?.(G.d, e); else p.nach?.(G.d, e); } wo = 'spiel'; merk(); wach(true);
  if (gast && G.k === 'rad' && G.ph === 'dreh' && G.d.om && !ui.dreht) radLos(G.d, G.d.om);
}
const GRUPPEN = [['', ['camp!']], ['SCHNELL', ['bombe', 'wer', 'nie', 'stuhl', 'rad!']], ['IM TEAM', ['sag', 'mime']], ['GROSSER ABEND', ['maul!', 'buch', 'folie', 'wolf!', 'zettel!']]];
const KACH = GRUPPEN.flatMap(g => g[1]).map(x => x.replace('!', ''));
const KARTEN = [['wer', 'WER VON UNS?', 'Wer hat mal …?', 90], ['bombe', 'WASSERBOMBE', 'Dinge, die …', 60], ['maulwurf', 'MAULWURF', 'Ein Wort oder Ort', 18], ['mime', 'PANTOMIME', 'Was soll man vorspielen?', 40], ['nie', 'NOCH NIE', 'Ich hab noch nie …', 90], ['rad', 'DIENST-RAD', 'Eine Aufgabe oder Frage', 90]];
function eigen(art, k = 'wer') {
  halt(); wo = 'eigen'; const x = KARTEN.find(y => y[0] === k), l = S.eigen[k] || []; ui = { e: k };
  return zeig(`<div class="oben">${kopf('SPIELE', 'heim')}<h1>EIGENE KARTEN</h1><div class="arten">${KARTEN.map(y => `<button class="${y[0] === k ? 'an' : ''}" aria-pressed="${y[0] === k}" data-a="art" data-v="${y[0]}">${y[1]}${(S.eigen[y[0]] || []).length ? ` ${S.eigen[y[0]].length}` : ''}</button>`).join('')}</div><form class="ein"><input aria-label="Neue Karte für ${x[1]}" placeholder="${x[2]}" maxlength="${x[3]}" autocomplete="off" enterkeyhint="done"><button class="btn or">DAZU</button></form></div><div class="m">${l.length ? `<div class="liste">${l.map((t, i) => `<div><span style="flex:1;overflow-wrap:anywhere">${esc(t)}</span><button class="i" style="width:44px;height:44px" data-a="eweg" data-v="${i}" aria-label="Karte löschen"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></svg></button></div>`).join('')}</div>` : `<p class="gross" style="text-align:center;margin-top:24px">Tippt eure Insider ein. Sie tauchen dann im Spiel auf und bleiben nur auf diesem Handy.</p>`}</div>${fuss(b('FERTIG', 'heim', { c: 'or', g: 1 }))}`, C.grei, art);
}
function karteDazu(i) { const k = ui.e, t = i.value.trim().replace(/\s+/g, ' '); if (t.length < 2) return; const l = S.eigen[k] = S.eigen[k] || []; if (l.includes(t)) return sagAn('Die Karte gibt es schon'); l.push(t); merk(); ton('slap2'); brumm(18); const e = eigen('still', k); e.scrollTop = 9999; $('.ein input', e).focus({ preventScroll: true }); }
function zufall() {
  const n = S.leute.length, l = KACH.filter(k => k !== 'zettel' && k !== S.letzt && SP[k].ab <= n); if (!l.length) { namen(); sagAn('Tragt erst ein, wer mitspielt'); return; }
  halt(); wo = 'zufall'; ui = {}; const z = l[zuf(l.length)], f = misch(l), e = zeig(kopf('SPIELE', 'heim') + mitte(`<h2>WAS SPIELEN WIR?</h2><div class="held" style="min-height:46vw"><span></span></div><h1>…</h1>`, 'c'), C.or), K = ruhig.matches ? 1 : 20; let i = 0;
  const s = () => { const k = i >= K ? z : f[i % f.length]; $('.held span', e).innerHTML = ic(k, 'min(52vw,30dvh,230px)'); $('h1', e).textContent = SP[k].n; if (i >= K) { ton('now'); wackel(1.6); brumm(80); regen(50); spaeter(() => { punkt = [innerWidth / 2, innerHeight * .4]; intro(z); }, 1100); return; } ton('click', { r: 1 + i * .02 }); i++; spaeter(s, 55 + (i / K) ** 3.2 * 320); }; spaeter(s, 420);
}
const SZENE = `<svg class="szene" viewBox="0 0 390 262" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="strahl">${[...Array(12)].map((_, i) => `<path d="M285 190L${285 + 600 * Math.cos(i * Math.PI / 6)} ${190 + 600 * Math.sin(i * Math.PI / 6)}L${285 + 600 * Math.cos(i * Math.PI / 6 + .26)} ${190 + 600 * Math.sin(i * Math.PI / 6 + .26)}z" fill="#fff" opacity=".09"/>`).join('')}</g><path d="M-10 214c60-38 120-34 176-8s120 20 240-22v90H-10z" fill="#5f9d8c" stroke="${INK}" stroke-width="4"/><path d="M-10 240c70-26 150-20 210-6s130 2 200-16v60H-10z" fill="#b4d88b" stroke="${INK}" stroke-width="4"/><path d="M200 240l6-9 5 9M330 236l6-10 5 9M176 250l5-7 4 7" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`;
function start(art) {
  halt(); G = null; wo = 'start'; ui = {}; merk(); wach(false); const n = S.leute.length;
  zeig(`<div class="start">${SZENE}<div class="b0">CAMISSIO</div><h1 class="titel">SPIELE</h1>${lautB()}<button class="paar" data-a="paar" aria-label="Cam und Missi"><img src="a/paar.webp" alt=""></button>${b(n ? `${n} LEUTE` : 'WER SPIELT MIT?', 'namen').replace('btn ', 'btn leute a ')}</div><div class="kacheln"><div class="modus" role="group" aria-label="Wie spielt ihr?"><button class="${S.netz ? '' : 'an'}" data-a="einzeln"><b>EIN HANDY</b><small>geht rum</small></button><button class="${S.netz ? 'an' : ''}" data-a="netz"><b>JEDER SEINS</b><small>${S.netz ? `${S.leute.length} verbunden` : 'mit QR-Code'}</small></button></div><button class="btn or g zufall a" data-a="zufall" data-t="whoosh">${ic('wuerfel', 58)}<span>ÜBERRASCH UNS</span></button>${GRUPPEN.map(([t, l]) => (t ? `<h2 class="abt">${t}</h2>` : '') + l.map(x => { const k = x.replace('!', ''), s = SP[k], w = x !== k, i = KACH.indexOf(k); return `<button class="ka a ${w ? 'w' : ''}" style="--n:${Math.min(i, 7)};background:${s.c};color:${s.c === C.na ? '#fff' : INK}" data-a="spiel" data-v="${k}" data-t="tap"><span class="bild">${ic(k, '100%')}</span><span class="tx"><span class="b">${s.n.replace('GEHEIMM', 'GEHEIM-<br>M').replace('CAMP-C', 'CAMP-<br>C').replace('DIENST-R', w ? 'DIENST-<br>R' : 'DIENST-R').replace('WASSERB', 'WASSER-<br>B')}</span><small>ab ${s.ab} Leuten</small></span>${k === 'zettel' && S.m ? '<em>LÄUFT</em>' : k === 'camp' ? '<em>NEU</em>' : ''}</button>`; }).join('')).join('')}<h2 class="abt">BRETTSPIEL</h2><a class="ka a w brettsp" style="--n:7" href="campwoche/"><span class="b">DIE CAMPWOCHE</span><small>allein, online oder an einem Gerät</small><em>NEU</em></a><h2 class="abt">VON EUCH</h2><button class="ka a w" style="--n:7;background:#fff" data-a="eigen" data-t="tap"><span class="bild">${ic('stift', '100%')}</span><span class="tx"><span class="b">EIGENE<br>KARTEN</span><small>${KARTEN.reduce((n, x) => n + (S.eigen[x[0]] || []).length, 0) || 'noch keine'}</small></span></button><p class="fussz"><button class="link" data-a="quellen">Quellen</button></p></div>`, C.grei, art);
  document.querySelector('meta[name=theme-color]').content = C.pe;
}
function namen(art, offen) {
  halt(); wo = 'namen';
  const e = zeig(`<div class="oben">${G ? kopf(SP[G.k].n, 'fertig') : kopf('SPIELE', 'heim')}<h1>WER SPIELT MIT?</h1><form class="ein" data-form><input aria-label="Name" placeholder="Name" maxlength="10" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button class="btn or">DAZU</button></form></div><div class="m">${S.leute.length ? `<div class="gitter">${S.leute.map((_, i) => `<button data-a="weg" data-v="${i}" data-t="whoosh" aria-label="${N(i)} entfernen">${st(i, 110, [-5, 4, -2, 6, -4][i % 5], offen === i ? 'klatsch los' : '')}</button>`).join('')}</div><p style="text-align:center">Antippen entfernt</p>` : '<p class="gross" style="text-align:center;margin-top:30px">Schreibt alle auf, die mitspielen.</p>'}</div>${fuss(b(G ? 'WEITERSPIELEN' : 'FERTIG', 'fertig', { c: 'or', g: 1, t: 'start' }))}`, C.grei, art);
  if (offen != null) { $('.klatsch', e).style.setProperty('--w', '0s'); setTimeout(() => { ton(offen % 2 ? 'slap2' : 'slap', { r: 1 + offen * .03 }); wackel(.5); brumm(18); }, 200); e.scrollTop = 9999; }
  return e;
}
function intro(k) {
  halt(); wo = 'intro'; ui = { k }; const s = SP[k], f = s.ab - S.leute.length;
  const e = zeig(kopf('SPIELE', 'heim') + mitte(`<div class="p held"><span>${ic(k, 'min(52vw,27dvh,215px)')}</span></div><h1 class="a" style="--n:1;${s.n.length > 13 ? 'font-size:clamp(44px,15vw,62px)' : ''}">${s.n}</h1><p class="a" style="--n:2;font-weight:800">ab ${s.ab} Leuten, ${s.min ? `etwa ${s.min} Minuten` : 'läuft nebenher'}</p><ol class="reg a" style="--n:3">${s.r.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`, 'ein1') + fuss(f > 0 ? b(S.leute.length ? `ES FEHLEN NOCH ${f}` : 'WER SPIELT MIT?', 'namen', { c: 'or', g: 1 }) : b('STARTEN', 'starten', { c: 'or', g: 1, t: 'start' })), s.c); einpassen(e); if (S.netz?.host) sende();
}
function raus() { G = null; neuer(); start(); }

/* ---------- Bedienung ---------- */
const A = {
  laut() { S.stumm = !S.stumm; Ton.stumm(S.stumm); if (!S.stumm) ton('good'); $$('[data-a=laut]').forEach(x => { x.outerHTML = lautB(); }); merk(); },
  paar(v, e) { ton('joke'); brumm(30); if (!ruhig.matches) e.animate([{ transform: 'none' }, { transform: 'translateY(-54px) rotate(-9deg) scale(1.06)', offset: .35 }, { transform: 'translateY(0) scaleY(.9)', offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); },
  netz: () => S.netz ? lobby() : nameFrage(), einzeln() { if (S.netz) blatt(`<h2>WIEDER EIN HANDY?</h2><p>Die Verbindung zu den anderen Handys wird beendet.</p>${b('SO WEITERSPIELEN', 'zuB', { c: 'or', g: 1 })}${b('VERBINDUNG BEENDEN', 'trennen')}`); },
  trennen: () => trenne(), gehen() { blatt(`<h2>WIRKLICH RAUS?</h2>${b('DABEI BLEIBEN', 'zuB', { c: 'or', g: 1 })}${b('VERBINDUNG TRENNEN', 'trennen')}`); },
  async teilen() { const u = link(); try { if (navigator.share) await navigator.share({ title: 'Camissio Spiele', url: u }); else { await navigator.clipboard.writeText(u); sagAn('Link kopiert'); } } catch (e) { if (e?.name !== 'AbortError') blatt(`<h2>LINK</h2><p style="user-select:text;-webkit-user-select:text;overflow-wrap:anywhere">${u}</p>${b('SCHLIESSEN', 'zuB')}`); } },
  kick(v) { if (!v) return; const x = S.netz.pl[v]; blatt(`<h2>${esc(x).toUpperCase()} ENTFERNEN?</h2>${b('NEIN', 'zuB', { c: 'or', g: 1 })}${b('ENTFERNEN', 'kickja', { v })}`); }, kickja(v) { $('.schl')?.remove(); S.netz.raus.push(v); weg(v); merk(); lobby('still'); },
  zurIntro: () => intro(ui.zu), mblatt: missionBlatt, mplus(v) { const m = S.m?.l.find(x => x.n === S.netz?.ich); if (!m) return; m.s = Math.max(0, Math.min(m.z, m.s + +v)); if (gast) akt('mission', +v); else merk(); ton(m.s >= m.z ? 'fanfare' : 'good'); if (m.s >= m.z) regen(); missionBlatt(); },
  namen: () => {
    if (S.netz) return lobby(); ui.zu = ui.k; const k = ui.k; namen(); ui = { zu: k }; },
  weg(v) { S.leute.splice(+v, 1); if (S.m) { S.m.l.splice(+v, 1); if (!S.m.l.length) S.m = null; } merk(); namen('still'); },
  fertig() { const i = $('.ein input'); if (i.value.trim()) return dazu(i); if (G) return umbau(); ui.zu ? intro(ui.zu) : start(); },
  leute() { $('.schl')?.remove(); if (S.netz) { const a = [...S.leute]; if (!neuer()) return sagAn('Es wartet gerade niemand'); G.alt = a; return umbau(); } G.alt = G.alt || [...S.leute]; namen(); },
  zufall, eigen: () => eigen(), art: v => eigen('still', v), eweg(v) { S.eigen[ui.e].splice(+v, 1); merk(); ton('skip'); eigen('still', ui.e); },
  spiel(v) { if (v === 'zettel' && S.m) { G = { k: 'zettel', ph: 'lauf', d: { i: 0 } }; return mal(); } intro(v); },
  starten() { neuer(); S.letzt = ui.k; G = { k: ui.k }; SP[G.k].start(); mal(); },
  nochmal() { neuer(); G = { k: G.k }; SP[G.k].start(); mal(); },
  stich(v) { G.ph = 'sieger'; G.d = { l: [+v], text: 'nach einem Stechen' }; mal(); },
  heim: raus,
  raus() { if (gast) return A.gehen(); if (G.ph === 'sieger' || G.ph === 'end' || G.ph === 'aus' && G.k === 'camp') return raus(); blatt(`<h2>SPIEL BEENDEN?</h2>${G.k === 'zettel' ? '<p>Die Missionen laufen im Hintergrund weiter.</p>' : ''}${b('WEITERSPIELEN', 'zuB', { c: 'or', g: 1 })}${G.k === 'wolf' || ALLG[G.ph] ? '' : b(S.netz ? 'NEUE LEUTE REINHOLEN' : 'JEMAND KOMMT ODER GEHT', 'leute')}${b('BEENDEN', 'heim')}`); },
  zuB() { $('.schl')?.remove(); },
  quellen() { blatt(`<h2>QUELLEN</h2><p>Klänge: Mixkit (Sound Effects Free License), BigSoundBank und OpenGameArt (CC0). Schriften: Bebas Neue, Nunito Sans (SIL Open Font License), Permanent Marker (Apache License 2.0). Konfetti: canvas-confetti (ISC). Verbindung: nostr-tools (Unlicense), QR-Code: qrcode-generator (MIT). Fotos im Folien-Karaoke: Unsplash (Unsplash License) und Wikimedia Commons (CC0 und gemeinfrei), <a href="a/fotos.txt" target="_blank" rel="noopener">alle Urheber</a>.</p><p>Cam, Missi und der Name Camissio gehören Camissio. Testversion, kein offizielles Angebot.</p><p>Mit einem Handy bleiben Namen und Spielstand nur auf diesem Gerät. Spielt jeder mit seinem eigenen Handy, schickt die App Namen, Antworten und Spielstand verschlüsselt über fünf öffentliche Server (nos.lol, relay.primal.net, nostr.mom, offchain.pub, relay.snort.social). Lesen können sie nur die Handys in eurer Runde. Die Server sehen die IP-Adressen.</p>${b('SCHLIESSEN', 'zuB', { c: 'or' })}`); }
};
function dazu(i) {
  const n = i.value.trim().replace(/\s+/g, ' ').slice(0, 10); if (!n) return; if (S.leute.length >= 16) return sagAn('Mehr als 16 passen nicht rein'); if (S.leute.some(x => x.toLowerCase() === n.toLowerCase())) return sagAn(`${n} gibt es schon`);
  const zu = ui.zu; S.leute.push(n); if (S.m) { S.m.l.push(auftrag(S.leute.length - 1, zieh('mission'))); sagAn(`${n} hat jetzt auch eine Geheimmission`); } merk(); const e = namen('still', S.leute.length - 1); ui = { zu }; $('.ein input', e).focus({ preventScroll: true });
}
let letzter = -999;
document.addEventListener('pointerdown', () => Ton.wecken(), { capture: true, passive: true });
document.addEventListener('pointerup', () => Ton.wecken(), { capture: true, passive: true });
app.addEventListener('click', ev => {
  const e = ev.target.closest('[data-a]'); if (!e || e.disabled || e.closest('[inert]')) return; if ($('.zaehl')) return;
  const a = e.dataset.a, v = e.dataset.v, jetzt = performance.now(); const schnell = ['ok', 'hat', 'pick', 'laut', 'paar', 'ja', 'nein', 'plus', 'minus'].includes(a); if (!schnell) { if (jetzt - letzter < 280) return; letzter = jetzt; }
  punkt = ev.clientX || ev.clientY ? [ev.clientX, ev.clientY] : (r => [r.left + r.width / 2, r.top + r.height / 2])(e.getBoundingClientRect());
  if (a !== 'laut') { ton('tap', { v: .9 }); if (e.dataset.t && e.dataset.t !== 'tap') ton(e.dataset.t); } brumm(8);
  const imBlatt = e.closest('.schl'); if (gast && wo === 'spiel' && ['nochmal', 'stich', 'heim'].includes(a)) return akt(a, v); if (A[a] && (wo !== 'spiel' || ['laut', 'raus', 'heim', 'nochmal', 'stich', 'zuB', 'leute', 'mblatt', 'mplus', 'gehen', 'trennen'].includes(a))) { if (a === 'heim' && imBlatt) $('.schl').remove(); return A[a](v, e); }
  if (G) tue(a, v);
});
app.addEventListener('submit', ev => { ev.preventDefault(); (wo === 'eigen' ? karteDazu : wo === 'nname' ? nameFertig : dazu)($('.ein input')); });
// Gedrückt halten: gleicher Ton für alle, damit der Maulwurf sich nicht verrät
const auf = e => { if (e.classList.contains('auf')) return; e.classList.add('auf'); ton('secret'); brumm(14); ui.sah = 1; }, zu = () => $$('.halt.auf').forEach(e => { e.classList.remove('auf'); ton('whoosh', { v: .5 }); const k = $('.s:last-of-type .f .btn[disabled]'); if (k && ['weiter', 'ant'].includes(k.dataset.a)) k.disabled = false; });
app.addEventListener('pointerdown', ev => { const e = ev.target.closest('[data-halt]'); if (e) { try { e.setPointerCapture(ev.pointerId); } catch (x) { /* egal */ } auf(e); } });
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, zu); window.addEventListener('blur', zu);
app.addEventListener('keydown', ev => { const e = ev.target.closest('[data-halt]'); if (e && (ev.key === ' ' || ev.key === 'Enter')) { ev.preventDefault(); auf(e); } if (ev.key === 'Escape') $('.schl')?.remove(); }); app.addEventListener('keyup', ev => { if (ev.target.closest('[data-halt]')) zu(); });
document.addEventListener('contextmenu', ev => { if (!ev.target.closest('input,textarea')) ev.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (wo === 'spiel') wach(true); } else zu(); });

/* ---------- Los geht’s ---------- */
Ton.stumm(S.stumm);
const hash = location.hash.slice(1); if (S.netz && Date.now() - S.t > 12 * 36e5) { S.leute = S.netz.vorher || []; S.netz = null; S.g = S.m = null; }
if (okCode(hash) && hash !== S.netz?.code) { if (S.netz) S.leute = S.netz.vorher || []; S.netz = null; S.g = null; nameFrage(hash); }
else if (S.netz && !S.netz.host) { gast = true; S.netz.sAt = 0; G = null; gastLobby(); verbinde().then(() => put('p', { n: S.netz.ich })); }
else { weiter(); if (S.netz) verbinde().then(() => merk()); }
function weiter() {
  const alt = S.g; // Nach versehentlichem Neuladen geht das Spiel weiter
  if (alt && SP[alt.k] && Date.now() - S.t < 3 * 36e5 && (ALLG[alt.ph] || SP[alt.k].ph[alt.ph])) { G = alt; if (G.alt) { try { umbau(); } catch (e) { start(); } } else { if (G.ph === 'lauf' && G.k !== 'zettel') G.ph = 'bereit'; try { mal(); } catch (e) { start(); } } } else start();
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.__t = { get G() { return G; }, get S() { return S; }, log: Ton.log, bereit: Ton.bereit, zieh, SP, mal, vortrag, folie, net, set(g) { G = g; mal(); } };
