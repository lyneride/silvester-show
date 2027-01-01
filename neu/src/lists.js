// Welche Inhalte passen zu Alter und Anlass? Listen behalten ihre Nummern, damit laufende Runden stabil bleiben.
import * as C from './content.js';
import * as X from './extra.js';
const SILV = /Silvester|Mitternacht|Feuerwerk|Böller|Rakete|Wunderkerze|Countdown|Neujahr|0:05|Vorsatz|Vorsätze|Mein Jahr \{J\}|Wenn \{J\}|Mensch \{J\}|neue Jahr/;
const KID = /Date|Bewerbung|Bank|Zombie|Mord|Krimi|Tattoo|Tätow|Fahrkünste|Führerschein|Autobahn|einparken|Geld|Euro|Start-up|Terminfindung|Gruppenchat|Karriere|Montag|Serie|Umzug|zieht|Hochzeit|Superschurke|Jeans|Ausrede|Prüfung|verschl[aä]f|Sprachnachricht|Handy|WLAN|Selfie|Internet|Navi|Chef|Vorstand|Politik|heimlich ein Geschenk|kaputt gemacht|Zu scharf|Massage|Physio|Polizei|Po deinen|Raclette|fünf Jahren|Meinung geändert|Termin|Nachricht|Predigt|Getränk aus der Nase|Wette|Unterschrift|Klo |Büro|Berühmte Paare|Haus|Weltreise|Internet|Sekt|Fenster werfen|googel|ins Wasser geschubst|nachts um drei|Nackt|Alle Sprachen/;
export const ALL = { wer: C.WER, werwars: C.WERWARS, stuhl: C.STUHL, bluff: C.BLUFF, maulwurf: C.WOERTER, bombe: C.BOMBE, rad: C.RAD, mission: C.MISSIONEN, decks: X.DECKS, tabu: X.TABU, mime: X.MIME, nie: X.NIE, fragen: X.FRAGEN };
export const fits = (x, s) => { const t = JSON.stringify(x); return !(s.event !== 'silvester' && SILV.test(t)) && !(s.age === 'kids' && KID.test(t)); };
export const idx = (name, s) => ALL[name].map((_, i) => i).filter(i => fits(ALL[name][i], s));
// Jahreszahlen: an Silvester echte Jahre, sonst „dieses Jahr“ und „nächstes Jahr“
function words(t, s) { const d = new Date(), y = d.getMonth() < 2 ? d.getFullYear() - 1 : d.getFullYear(), ev = s.event === 'silvester'; return t.replaceAll('{J}', ev ? y : 'dieses Jahr').replaceAll('{N}', ev ? y + 1 : 'nächstes Jahr'); }
const deep = (v, s) => typeof v === 'string' ? words(v, s) : Array.isArray(v) ? v.map(x => deep(x, s)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x, s)])) : v;
export const item = (name, i, s) => deep(ALL[name][i], s);
