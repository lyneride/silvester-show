// Zeichnungen für die Rollen, gleicher Strich wie die Spiele-Icons
import { IC } from './icons.js';
const S = 'stroke="#20343c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
export const RI = {
  wolf: IC.wolf,
  nathan: `<path d="M8 50c20-34 64-34 84 0-20 34-64 34-84 0z" fill="#fff" ${S}/><circle cx="50" cy="50" r="17" fill="#007d99" ${S}/><circle cx="50" cy="50" r="6" fill="#20343c"/>`,
  samariter: `<path d="M50 8l36 12v28c0 24-18 38-36 46-18-8-36-22-36-46V20z" fill="#fff" ${S}/><path d="M50 30v36M32 48h36" stroke="#ff6e3e" stroke-width="13" stroke-linecap="round"/>`,
  elia: `<path d="M50 6c6 18 30 28 30 56a30 30 0 0 1-60 0c0-14 8-20 12-32 8 4 10 10 12 16 6-10 8-24 6-40z" fill="#ff6e3e" ${S}/><path d="M50 52c4 10 14 14 14 26a14 14 0 0 1-28 0c0-10 10-14 14-26z" fill="#f6dd5b" ${S}/>`,
  jonathan: `<circle cx="36" cy="54" r="25" fill="none" stroke="#20343c" stroke-width="19"/><circle cx="64" cy="54" r="25" fill="none" stroke="#20343c" stroke-width="19"/><circle cx="36" cy="54" r="25" fill="none" stroke="#f6dd5b" stroke-width="10"/><circle cx="64" cy="54" r="25" fill="none" stroke="#b4d88b" stroke-width="10"/>`,
  simson: `<path d="M50 12v72M28 88h44M16 28h68" fill="none" ${S}/><path d="M4 58l12-30 12 30a12 10 0 0 1-24 0zM72 58l12-30 12 30a12 10 0 0 1-24 0z" fill="#f6dd5b" ${S}/>`,
  zachaeus: `<path d="M43 92V58h14v34z" fill="#ff6e3e" ${S}/><path d="M50 8c16 0 22 10 22 16 12 2 18 12 14 22-4 12-16 14-22 12H36c-10 2-20-2-22-12-3-10 4-20 14-22 0-6 6-16 22-16z" fill="#b4d88b" ${S}/><circle cx="42" cy="38" r="4" fill="#20343c"/><circle cx="58" cy="38" r="4" fill="#20343c"/>`,
  engel: `<path d="M38 50C14 22 4 40 8 56c4 18 22 22 32 14zM62 50c24-28 34-10 30 6-4 18-22 22-32 14z" fill="#fff" ${S}/><path d="M50 40l17 50H33z" fill="#d2e8e2" ${S}/><circle cx="50" cy="36" r="13" fill="#f5ac99" ${S}/><ellipse cx="50" cy="12" rx="16" ry="5" fill="none" stroke="#f6dd5b" stroke-width="5"/>`,
  hirte: `<path d="M34 94V34c0-32 42-30 40-4-1 14-16 14-20 6" fill="none" stroke="#20343c" stroke-width="17" stroke-linecap="round"/><path d="M34 94V34c0-32 42-30 40-4-1 14-16 14-20 6" fill="none" stroke="#ff6e3e" stroke-width="8" stroke-linecap="round"/>`,
  verraeter: `<path d="M36 24h28l-6 12c24 10 32 54 8 56H34c-24-2-16-46 8-56z" fill="#853235" ${S}/><path d="M36 38h28" ${S}/><circle cx="50" cy="66" r="13" fill="#f6dd5b" ${S}/>`,
  dorf: `<path d="M16 48v42h68V48z" fill="#fff" ${S}/><path d="M6 52L50 12l44 40z" fill="#ff6e3e" ${S}/><path d="M42 90V64h16v26z" fill="#007d99" ${S}/>`
};
