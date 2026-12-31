// „Wolf im Schafspelz“: christliche Werwolf-Version. Rollen, Reihenfolge und Spielregeln (ohne Oberfläche).
export const ROLLEN = {
  wolf: { n: 'Wolf im Schafspelz', e: '🐺', k: 'Du reißt jede Nacht ein Schaf.', t: 'Du gehörst zu den Wölfen. Jede Nacht einigt ihr euch stumm, wen ihr reißt. Tagsüber tust du so, als wärst du ein ganz normales Schaf.', z: 'Die Wölfe gewinnen, sobald sie mindestens so viele sind wie die anderen.', b: 'Matthäus 7,15' },
  nathan: { n: 'Prophet', e: '👁️', k: 'Du erkennst jede Nacht, wer ein Wolf ist.', t: 'Jede Nacht zeigst du auf eine Person. Der Erzähler zeigt dir mit dem Daumen, ob sie ein Wolf ist: Daumen runter heißt Wolf, Daumen hoch heißt kein Wolf.', z: 'Hilf der Herde, aber verrate dich nicht zu früh. Sonst bist du das nächste Opfer.', b: '2. Samuel 12' },
  samariter: { n: 'Barmherziger Samariter', e: '🩹', k: 'Du beschützt jede Nacht eine Person.', t: 'Jede Nacht wählst du eine Person, die du beschützt. Reißen die Wölfe genau diese Person, überlebt sie. Du darfst auch dich selbst schützen, aber nie zweimal hintereinander dieselbe Person.', z: 'Überleg dir, wen die Wölfe als Nächstes wollen.', b: 'Lukas 10,25–37' },
  elia: { n: 'Wundertäter', e: '🔥', k: 'Einmal auferwecken, einmal Feuer vom Himmel.', t: 'Du hast zwei Kräfte, jede nur ein einziges Mal im ganzen Spiel. Auferwecken: Der Erzähler zeigt dir, wen die Wölfe gerissen haben, und du kannst die Person zurückholen. Feuer vom Himmel: Du wirfst eine Person deiner Wahl raus.', z: 'Heb dir das Feuer auf, bis du dir sicher bist.', b: '1. Könige 17 und 18' },
  jonathan: { n: 'Friedensstifter', e: '🤝', k: 'Du stiftest in der ersten Nacht einen Bund.', t: 'Du bist nur in der ersten Nacht dran. Du wählst zwei Leute, die einen Freundschaftsbund schließen. Du darfst dich selbst dazunehmen. Fliegt einer der beiden raus, geht der andere aus Treue mit.', z: 'Danach spielst du ganz normal für die Herde. Sind am Ende nur noch die beiden Bundesfreunde übrig und einer davon ist ein Wolf, gewinnen sie zusammen.', b: 'Matthäus 5,9' },
  simson: { n: 'Richter', e: '⚖️', k: 'Wenn du rausfliegst, nimmst du jemanden mit.', t: 'Nachts schläfst du. Aber sobald du rausfliegst, egal ob nachts oder durch die Abstimmung, sprichst du ein letztes Urteil: Du wählst sofort eine Person, die mit dir rausfliegt.', z: 'Droh ruhig damit. Das überlegt sich jeder zweimal.', b: 'Richter 16,23–31' },
  zachaeus: { n: 'Zöllner', e: '🌳', k: 'Du darfst heimlich blinzeln.', t: 'Als Zöllner bist du neugierig und siehst mehr als die anderen. Nur während die Wölfe wach sind, darfst du ganz vorsichtig durch die Finger blinzeln.', z: 'Merken die Wölfe das, bist du fällig. Und sag tagsüber nicht zu offen, was du gesehen hast.', b: 'Lukas 19,1–10' },
  engel: { n: 'Engel', e: '🤫', k: 'Du lässt jede Nacht jemanden verstummen.', t: 'Jede Nacht zeigst du auf eine Person. Sie darf am nächsten Tag kein einziges Wort sagen, nur Hände und Füße sind erlaubt. Abstimmen darf sie trotzdem. Nie zweimal hintereinander dieselbe Person.', z: 'Bring die zum Schweigen, die zu gut lügen. Oder die, die am lautesten sind.', b: 'Lukas 1,20' },
  hirte: { n: 'Hirte', e: '🐑', k: 'Einmal kannst du jemanden vor dem Rauswurf retten.', t: 'Nachts schläfst du. Einmal im Spiel darfst du nach einer Abstimmung aufstehen und rufen: „Ich bin der Hirte!“ Dann bleibt die Person, die gehen müsste. Du darfst dich auch selbst retten.', z: 'Danach weiß jeder, wer du bist. Wähl den Moment gut.', b: 'Johannes 10,11' },
  verraeter: { n: 'Verräter', e: '💰', k: 'Du hilfst heimlich den Wölfen.', t: 'Du schläfst nachts und gehörst zur Herde, gewinnst aber nur, wenn die Wölfe gewinnen. Du weißt nicht, wer die Wölfe sind, und sie kennen dich auch nicht. Für den Propheten bist du kein Wolf.', z: 'Stifte Verwirrung, lenk Verdacht auf Unschuldige und beschütze die, die du für Wölfe hältst.', b: 'Matthäus 26,14–16' },
  kundschafter: { n: 'Kundschafter', e: '🔭', k: 'Einmal erfährst du die genaue Rolle einer Person.', t: 'Einmal im ganzen Spiel darfst du nachts auf eine Person zeigen. Der Erzähler zeigt dir auf seinem Handy ihre genaue Rolle. Jede Nacht wirst du gefragt, bis du deine Kraft benutzt hast.', z: 'Der Prophet sieht nur Wolf oder nicht. Du siehst alles, aber nur einmal.', b: '4. Mose 13' },
  dorf: { n: 'Dorfbewohner', e: '🏠', k: 'Du hast nur deinen guten Riecher.', t: 'Du schläfst nachts und hast keine besondere Fähigkeit. Tagsüber diskutierst du mit.', z: 'Niemand kann dir etwas nachweisen.', b: '' },
  salomo: { n: 'König', e: '👑', k: 'Bei Gleichstand zählt deine Stimme.', t: 'Nachts schläfst du. Gibt es bei der Abstimmung einen Gleichstand, entscheidet die Seite, für die du gestimmt hast. Der Erzähler weiß, wer du bist, und verkündet nur das Ergebnis.', z: 'Stimm klug ab, ohne aufzufallen.', b: '1. Könige 3,16–28' }
};
// Feste Rollen zuerst, der Rest wird jede Runde neu gemischt. Dorfbewohner gibt es erst ab 15 Leuten.
const CORE = ['wolf', 'nathan', 'samariter', 'elia', 'jonathan', 'wolf'], EXTRA = ['simson', 'zachaeus', 'engel', 'hirte', 'verraeter', 'kundschafter', 'salomo'];
export function deck(n, mix) { const c = [...CORE, ...mix(EXTRA)]; if (n >= 11) c.splice(6, 0, 'wolf'); return Array.from({ length: n }, (_, i) => c[i] || 'dorf'); }
export const alive = d => Object.keys(d.role).filter(p => !d.out.includes(p));
const has = (d, r) => alive(d).some(p => d.role[p] === r);
export function nightSteps(d) {
  const s = ['schlaf'];
  if (d.round === 1 && has(d, 'jonathan')) s.push('jonathan', 'bund');
  if (has(d, 'nathan')) s.push('nathan', 'nathan2');
  if (has(d, 'kundschafter') && !d.usedKund) s.push('kund', 'kund2');
  if (has(d, 'samariter')) s.push('samariter');
  if (has(d, 'engel')) s.push('engel');
  s.push('wolf');
  if (has(d, 'elia') && !d.usedHeal) s.push('eliaHeal');
  if (has(d, 'elia') && !d.usedFire) s.push('eliaFire');
  return s;
}
export function startNight(d) { d.round = (d.round || 0) + 1; d.st = 0; d.last = d.prot; d.lastMute = d.mute; d.mute = d.kund = d.saved = d.prot = d.bite = d.fire = d.look = null; d.heal = false; d.fell = []; d.steps = nightSteps(d); }
// Wer rausfliegt, zieht seinen Bundesfreund mit. Der Richter darf danach noch jemanden wählen.
export function fall(d, p) {
  if (!p || d.out.includes(p)) return; d.out.push(p); d.fell.push(p);
  if (d.role[p] === 'simson') d.simson = true;
  if (d.pair?.includes(p)) fall(d, d.pair.find(x => x !== p));
}
export function dawn(d) { if (d.bite && d.bite !== d.prot && !d.heal) fall(d, d.bite); fall(d, d.fire); if (!alive(d).length) d.simson = false; }
export function winner(d) {
  const a = alive(d), w = a.filter(p => d.role[p] === 'wolf').length;
  if (!a.length) return 'keiner';
  if (a.length === 2 && w === 1 && d.pair && a.every(p => d.pair.includes(p))) return 'bund';
  if (!w) return 'herde';
  return w >= a.length - w ? 'wolf' : null;
}
