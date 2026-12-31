// Selbstporträts als kleine Strichzeichnungen: [Farbe, Stiftbreite, Punkte]. Punkte: je 2 Zeichen (Basis 32) für x und y.
export const COL = ['#1b1840', '#ffd9b8', '#c98a5b', '#7a4a2b', '#4a2c17', '#f2c230', '#e4312b', '#ff9ec2', '#2f49d6', '#3f9b54', '#9aa0ad', '#ffffff'];
export const COLN = ['Schwarz', 'Helle Haut', 'Mittlere Haut', 'Dunkle Haut', 'Braun', 'Blond', 'Rot', 'Rosa', 'Blau', 'Grün', 'Grau', 'Weiß'];
export const WID = [1.8, 5, 14], MAX = 9000;
const two = n => Math.max(0, Math.min(1023, Math.round(n * 1023))).toString(32).padStart(2, '0');
export const enc = (x, y) => two(x) + two(y);
const OK = /^(?:[0-9a-v]{4})+$/;
export const valid = d => Array.isArray(d) && d.length > 0 && d.length < 400 && d.every(s => Array.isArray(s) && COL[s[0]] && WID[s[1]] && typeof s[2] === 'string' && OK.test(s[2])) && d.reduce((n, s) => n + s[2].length, 0) <= MAX + 4;
export function path(s) {
  const p = []; for (let i = 0; i < s.length; i += 4) p.push([parseInt(s.slice(i, i + 2), 32) / 10.23, parseInt(s.slice(i + 2, i + 4), 32) / 10.23]);
  const f = n => n.toFixed(1); let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  if (p.length === 1) return d + `l.01 0`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + p[i + 1][0]) / 2)} ${f((p[i][1] + p[i + 1][1]) / 2)}`;
  return d + `L${f(p.at(-1)[0])} ${f(p.at(-1)[1])}`;
}
const cache = new Map();
export function url(d) {
  const k = JSON.stringify(d); if (cache.has(k)) return cache.get(k);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400"><rect width="100" height="100" fill="#fff"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${d.map(s => `<path d="${path(s[2])}" stroke="${COL[s[0]]}" stroke-width="${WID[s[1]]}"/>`).join('')}</g></svg>`;
  const u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); cache.set(k, u); return u;
}
export function paintTo(cv, d) {
  const c = cv.getContext('2d'), k = cv.width / 100; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, 100, 100); c.lineCap = c.lineJoin = 'round';
  for (const s of d) if (s[2]) { c.strokeStyle = COL[s[0]]; c.lineWidth = WID[s[1]]; c.stroke(new Path2D(path(s[2]))); }
}
