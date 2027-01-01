// Alle Klänge liegen in einer gemeinsamen Tonspur (a/klang.mp3), klang.js kennt die Stellen.
import K from './klang.js';
let ctx, buf, aus = false, raus;
const AC = window.AudioContext || window.webkitAudioContext, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
export const log = [];
export const bereit = fetch('a/klang.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => new OC(1, 1, 44100).decodeAudioData(b, ok, no))).then(b => { buf = b; }).catch(() => {});
export function wecken() {
  if (!AC) return;
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ältere Geräte */ }
    ctx = new AC(); raus = ctx.createDynamicsCompressor(); raus.threshold.value = -8; raus.ratio.value = 5; raus.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export const stumm = v => { aus = v; };
const NIX = { stop() {} };
export function ton(n, { v = 1, r = 1, w = 0 } = {}) {
  log.push(n); if (log.length > 400) log.shift();
  if (aus || !buf || !ctx || !K[n]) return NIX;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + w;
  s.buffer = buf; s.playbackRate.value = r; g.gain.value = v; s.connect(g); g.connect(raus); s.start(t, K[n][0], K[n][1] + .05);
  return { stop(z = .12) { try { g.gain.setTargetAtTime(0, ctx.currentTime, z / 3); s.stop(ctx.currentTime + z * 2); } catch (e) { /* schon vorbei */ } } };
}
