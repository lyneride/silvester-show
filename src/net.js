// Live-Verbindung: verschlüsselte Mini-Dokumente über öffentliche Nostr-Relays (Port 443).
import { finalizeEvent, verifyEvent, getPublicKey, generateSecretKey } from 'nostr-tools/pure';
const RELAYS = window.__RELAYS || ['wss://nos.lol', 'wss://relay.primal.net', 'wss://nostr.mom', 'wss://offchain.pub', 'wss://relay.snort.social'];
const KIND = 30078, enc = new TextEncoder(), dec = new TextDecoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const b64 = b => { let s = ''; b.forEach(x => s += String.fromCharCode(x)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function stretch(text, salt, bits) {
  const k = await crypto.subtle.importKey('raw', enc.encode(text), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 200000 }, k, bits));
}
export const net = { docs: new Map(), pk: null, sk: null, online: 0, onchange: () => {}, ready: null, got: new Set() };
let key, tag, socks = [], last = {}, mine = {}, seen = new Set();
export async function openGroup(code) {
  const b = await stretch(code, 'silvester-show-1', 512);
  key = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  tag = hex(b.slice(32, 52)); net.code = code;
  net.ready = new Promise(res => { net._res = res; setTimeout(res, 6000); });
  RELAYS.forEach((u, i) => connect(u, i));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  addEventListener('online', wake);
}
function wake() { RELAYS.forEach((u, i) => { const s = socks[i]; if (!s || s.readyState > 1) connect(u, i); else if (s.readyState === 1) subscribe(s); }); }
function count() { net.online = socks.filter(s => s && s.readyState === 1).length; net.onchange(); }
function subscribe(s) { s.send(JSON.stringify(['REQ', 'party', { kinds: [KIND], '#t': [tag], limit: 500 }])); }
function connect(u, i) {
  let s; try { s = new WebSocket(u); } catch { return; }
  if (socks[i]) { socks[i].onclose = null; try { socks[i].close(); } catch {} }
  socks[i] = s;
  s.onopen = () => { subscribe(s); Object.values(mine).forEach(e => s.send(JSON.stringify(['EVENT', e]))); count(); };
  s.onclose = () => { count(); setTimeout(() => socks[i] === s && connect(u, i), 2500 + Math.random() * 2500); };
  s.onmessage = async m => {
    let d; try { d = JSON.parse(m.data); } catch { return; }
    if (d[0] === 'EVENT') await take(d[2]);
    if (d[0] === 'EOSE') setTimeout(net._res, 400);
  };
}
async function take(e) {
  if (!e || seen.has(e.id)) return; seen.add(e.id);
  if (e.kind !== KIND || !e.tags.some(t => t[0] === 't' && t[1] === tag) || !verifyEvent(e)) return;
  const d = (e.tags.find(t => t[0] === 'd') || [])[1]; const type = d && d.split(':')[1]; if (!type) return;
  let v; try {
    const raw = unb64(e.content);
    v = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12))));
  } catch { return; }
  net.got.add(type + ':' + e.pubkey); store(type, e.pubkey, e.created_at, v);
}
export function store(type, pk, at, v) {
  const id = type + ':' + pk, old = net.docs.get(id);
  if (old && old.at >= at) return;
  net.docs.set(id, { type, pk, at, v }); net.onchange();
}
export async function deriveUser(name, pin) { const sk = await stretch(name.trim().toLowerCase() + '|' + pin, 'user|' + net.code, 256); return { sk, pk: getPublicKey(sk) }; }
export function setUser(u) { net.sk = u.sk; net.pk = u.pk; }
export function guest() { const sk = generateSecretKey(); return { sk, pk: getPublicKey(sk) }; }
export async function put(type, v, u = net) {
  const old = net.docs.get(type + ':' + u.pk), id = type + u.pk;
  const at = Math.max(Math.floor(Date.now() / 1000), (last[id] || 0) + 1, old ? old.at + 1 : 0); last[id] = at;
  store(type, u.pk, at, v);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(v))));
  const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12);
  const e = finalizeEvent({ kind: KIND, created_at: at, content: b64(all), tags: [['d', tag.slice(0, 16) + ':' + type], ['t', tag], ['expiration', String(at + 5 * 86400)]] }, u.sk);
  seen.add(e.id); if (!mine[id] || mine[id].created_at < at) mine[id] = e;
  socks.forEach(s => s && s.readyState === 1 && s.send(JSON.stringify(['EVENT', e])));
}
export const all = type => [...net.docs.values()].filter(d => d.type === type);
