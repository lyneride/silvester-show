// Mehrspieler für die GitHub-Fassung. Gleiche Schnittstelle wie NETZ in der Claude-Fassung.
// Verschlüsselte Nachrichten über öffentliche Nostr-Server: Der Code steht nur im Link hinter dem #.
//  - flüchtige Nachricht (Art 25078) für jeden Spielschritt, sofort bei allen
//  - gespeicherter Stand (Art 30078), damit man nach Neuladen wieder drin ist
import { finalizeEvent, verifyEvent, getPublicKey, generateSecretKey } from 'nostr-tools/pure';
import qrcode from 'qrcode-generator';
import { randomCode, tail, okCode } from '../../../neu/src/net.js';
const RELAYS = window.__RELAYS || ['wss://nos.lol', 'wss://relay.primal.net', 'wss://nostr.mom', 'wss://offchain.pub', 'wss://relay.snort.social'];
const FEST = 30078, FLUG = 25078, enc = new TextEncoder(), dec = new TextDecoder();
const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(''), unhex = s => Uint8Array.from(s.match(/../g), x => parseInt(x, 16));
const b64 = b => { let s = ''; b.forEach(x => s += String.fromCharCode(x)); return btoa(s); }, unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const ok = x => x && typeof x === 'object', txt = (s, n = 24) => ('' + (s ?? '')).slice(0, n);
let sk; try { const k = localStorage.getItem('cw_sk'); if (/^[0-9a-f]{64}$/.test(k)) sk = unhex(k); } catch (e) { /* privat */ }
if (!sk) { sk = generateSecretKey(); try { localStorage.setItem('cw_sk', hex(sk)); } catch (e) { /* privat */ } }
const ICH = getPublicKey(sk);
let key, tag, code = null, socks = [], seen = new Set(), docs = new Map(), last = {}, mine = {}, cb = {}, v = 0, E = [], luecke = [], lt = 0, st = 0, erst = true, mein = null, gen = 0, online = false;

async function oeffne(c) {
  const g = ++gen; zu(); code = c; docs = new Map(); seen = new Set(); last = {}; mine = {}; v = 0; E = []; luecke = []; erst = true; mein = null;
  const k = await crypto.subtle.importKey('raw', enc.encode(c), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('campwoche-1'), iterations: 200000 }, k, 512));
  key = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); tag = hex(b.slice(32, 52)); if (g !== gen) return;
  RELAYS.forEach((u, i) => verbinde(u, i));
}
function zu() { socks.forEach(s => { if (s) { s.onclose = null; try { s.close(); } catch (e) { /* schon zu */ } } }); socks = []; }
function verbinde(u, i) {
  if (!code) return; let s; try { s = new WebSocket(u); } catch (e) { return; }
  const a = socks[i]; if (a) { a.onclose = null; try { a.close(); } catch (e) { /* schon zu */ } } socks[i] = s;
  s.onopen = () => { abo(s); Object.values(mine).forEach(e => s.send(JSON.stringify(['EVENT', e]))); lage(); };
  s.onclose = () => { if (socks[i] !== s) return; lage(); setTimeout(() => socks[i] === s && verbinde(u, i), 2500 + Math.random() * 2500); };
  s.onmessage = m => { let d; try { d = JSON.parse(m.data); } catch (e) { return; } if (d[0] === 'EVENT') nimm(d[2]); };
}
const abo = s => s.send(JSON.stringify(['REQ', 'cw', { kinds: [FEST, FLUG], '#t': [tag], limit: 200 }]));
function lage() { const n = socks.some(s => s && s.readyState === 1); if (n !== online) { online = n; cb.netz?.(n); } }
function wach() { if (code) RELAYS.forEach((u, i) => { const s = socks[i]; if (!s || s.readyState > 1) verbinde(u, i); else if (s.readyState === 1) abo(s); }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) wach(); }); addEventListener('online', wach);
// Flüchtige Nachrichten können verloren gehen: regelmäßig den gespeicherten Stand nachfragen
setInterval(() => { if (code && !document.hidden) socks.forEach(s => s && s.readyState === 1 && abo(s)); }, 15000);

async function nimm(e) {
  if (!e || seen.has(e.id)) return; seen.add(e.id); const c = code;
  if (e.kind !== FEST && e.kind !== FLUG || !e.tags.some(t => t[0] === 't' && t[1] === tag) || !verifyEvent(e)) return;
  let w; try { const r = unb64(e.content); w = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.slice(0, 12) }, key, r.slice(12)))); } catch (x) { return; }
  if (c !== code || !ok(w)) return;
  if (e.kind === FLUG) { if (Array.isArray(w.E)) schritte(w.E); return; }
  const art = ((e.tags.find(t => t[0] === 'd') || [])[1] || '').split(':')[1], id = art + ':' + e.pubkey, alt = docs.get(id); if (alt && alt.at >= e.created_at) return;
  if (art === 'r' && await tail(code.slice(0, 10), e.pubkey) !== code.slice(10)) return;
  docs.set(id, { art, pk: e.pubkey, at: e.created_at, w }); melde(art, e.pubkey, w);
}
function melde(art, pk, w) {
  if (art === 'r') { mein = w; cb.raum?.({ ...w, host: pk }); }
  else if (art === 'l') cb.leute?.(leute());
  else if (art === 's' && Array.isArray(w.E)) schritte(w.E, true);
  else if (art === 'a') cb.antwort?.(pk, w);
}
const leute = () => [...docs.values()].filter(d => d.art === 'l' && !d.w.weg).map(d => ({ c: d.pk, n: txt(d.w.n), r: txt(d.w.r, 4), t: +d.w.t || 0, ruf: ok(d.w.ruf) ? { t: +d.w.ruf.t || 0, x: txt(d.w.ruf.x, 90) } : null })).sort((a, b) => a.t - b.t);
// Schritte in der richtigen Reihenfolge weitergeben. Fehlt einer länger, springt das Gerät zum neuesten Stand.
function schritte(L, stand) {
  for (const x of L) if (ok(x) && ok(x.S) && ok(x.e) && x.v > v && !luecke.some(y => y.v === x.v)) luecke.push(x);
  luecke = luecke.filter(x => x.v > v).sort((a, b) => a.v - b.v); if (!luecke.length) return;
  if (erst) { if (!stand && luecke[0].v > 1) { clearTimeout(lt); lt = setTimeout(springe, 2500); return; } return luecke[0].v === 1 ? weiter() : springe(); }
  weiter(); clearTimeout(lt); if (luecke.length) lt = setTimeout(springe, 2500);
}
function weiter() { const N = []; while (luecke.length && luecke[0].v === v + 1) { N.push(luecke.shift()); v++; } if (N.length) { erst = false; E = [...E, ...N].slice(-14); cb.ereignisse?.(N, false); } }
function springe() { if (!luecke.length) return; const x = luecke[luecke.length - 1]; luecke = []; v = x.v; E = [x]; erst = false; cb.ereignisse?.([{ ...x, e: { a: 'stand' } }], true); }

async function schicke(kind, art, w) {
  const jetzt = Math.floor(Date.now() / 1000), alt = docs.get(art + ':' + ICH), at = kind === FEST ? Math.max(jetzt, (last[art] || 0) + 1, alt ? alt.at + 1 : 0) : jetzt; if (kind === FEST) { last[art] = at; docs.set(art + ':' + ICH, { art, pk: ICH, at, w }); }
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(w)))), a = new Uint8Array(12 + c.length); a.set(iv); a.set(c, 12);
  const tags = [['t', tag]]; if (kind === FEST) tags.push(['d', tag.slice(0, 16) + ':' + art], ['expiration', String(at + 2 * 86400)]);
  const e = finalizeEvent({ kind, created_at: at, content: b64(a), tags }, sk); seen.add(e.id); if (kind === FEST && !(mine[art]?.created_at > at)) mine[art] = e;
  socks.forEach(s => s && s.readyState === 1 && s.send(JSON.stringify(['EVENT', e])));
}
let raus = [], rt = 0;
const fest = async (art, w) => { await schicke(FEST, art, w); melde(art, ICH, w); };
function sichern() { st = 0; if (code && E.length) schicke(FEST, 's', { E: E.slice(-8) }); }

window.NETZ = {
  WEB: true, ICH, get da() { return true; }, get an() { return !!code; }, get id() { return code; },
  async init() { return !!(window.crypto?.subtle && window.WebSocket); },
  einladung() { const h = location.hash.slice(1); return okCode(h) ? h : null; },
  link: () => location.origin + location.pathname + '#' + code,
  qr() { const q = qrcode(0, 'M'); q.addData(this.link()); q.make(); const z = q.getModuleCount(); let p = ''; for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`; return `<svg viewBox="-3 -3 ${z + 6} ${z + 6}" role="img" aria-label="QR-Code zum Mitspielen" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${z + 6}v${z + 6}h-${z + 6}z"/><path fill="#33383b" d="${p}"/></svg>`; },
  async aufmachen(name, rolle, modus) { const r = randomCode(), c = r + await tail(r, ICH); cb = {}; await oeffne(c); history.replaceState(null, '', '#' + c); await fest('r', { name: txt(name), status: 'lobby', modus }); await this.sitz(name, rolle); return c; },
  async sitz(n, r) { const a = docs.get('l:' + ICH)?.w; await fest('l', { n: txt(n), r, t: a && !a.weg ? a.t : Date.now() }); },
  async betreten(c, r) { const neu = c !== code; cb = r; if (neu) await oeffne(c); else for (const d of docs.values()) melde(d.art, d.pk, d.w); if (online) cb.netz?.(true); },
  sende(e, S) { if (!code) return; const x = { v: ++v, e, S: JSON.parse(JSON.stringify(S)) }; erst = false; E = [...E, x].slice(-14); raus.push(x); if (!rt) rt = setTimeout(() => { rt = 0; const R = raus; raus = []; if (code) schicke(FLUG, 'e', { E: R }); }, 120); if (!st) st = setTimeout(sichern, S.ende ? 200 : 1800); },
  async stelle(d) { await fest('r', { ...mein, ...d, host: undefined }); },
  async ruf(x) { const a = docs.get('l:' + ICH)?.w; if (a) await fest('l', { ...a, ruf: { t: Date.now(), x: txt(x, 90) } }); },
  async antworte(id, ja) { await schicke(FEST, 'a', { id, ja: !!ja }); },
  async weg(w) { if (code) { if (st) { clearTimeout(st); sichern(); } if (w) await fest('l', { weg: 1 }); await new Promise(r => setTimeout(r, 500)); } history.replaceState(null, '', location.pathname); gen++; code = null; cb = {}; zu(); },
  gehe() { return this.weg(true); },
  async schliesse() { await this.stelle({ status: 'ende' }); return this.weg(true); }
};
