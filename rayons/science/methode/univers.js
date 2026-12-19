// SPDX-License-Identifier: LGPL-3.0-or-later
// L'INVENTAIRE DES RÈGLES sur trois nombres (« univers des règles », plan d'expérience, 19/12). Module PUR (sans page) :
// le site et la boîte magique s'en servent. Les règles sont celles des BLOCS de l'atelier (briques.js) : toutes les lignes
// simples (sujet × propriété × valeur × ✔/✘), les paires « A ET B » / « A OU B » des lignes les plus simples, et les
// règles de la bibliothèque. Calculé une fois pour toutes par tools/univers-regles.mjs dans donnees/univers-nombres.js.
//   const U = await chargerUnivers();          U.total : le nombre de règles
//   regleUnivers(U, k) → { k, regle (briques : { m, a }), texte, taille (blocs), f }
//   analyserUnivers(U, f, rangs, { taille }) : rangs = [{ t, pari }] (l'exemple de départ compris, pari: true)
//     → { inventaire, collent, simples: [k…] (taille ≤ taille de l'idée), nbSimples, compliquees, exemplesCompliquees: [k, k] }
//     Les règles qui disent exactement pareil que l'idée ne comptent pas (ce sont la même règle).
import { MONDES, compiler, texteRegle, lire, tailleRegle } from './briques.js';
import { hasardGraine } from '../../../commun/outils.js';

const MONDE = 'nombres';
/** Taille de l'échantillon gardé avec chaque ligne (pour comparer vite une idée à une règle) */
export const TAILLE_R = 256;
const MOTS_R = TAILLE_R / 32;
/** Essais de vérification quand une règle semble dire pareil que l'idée */
const TAILLE_V = 3000;
const OP_ET = 0, OP_OU = 1;
const BLOCS = [2, 3]; // une paire ET : 2 blocs ; une paire OU : le bloc en C + 2 blocs

// ---------- la simplicité (utilisée aussi par l'outil qui construit l'inventaire) ----------
const M = () => MONDES[MONDE];
/** Le coût d'une ligne : 100 (un bloc) + la difficulté de ses briques (niveaux, ✘, valeur) */
export function scoreLigne([si, neg, pi, vi]) {
  const s = M().sujets[si], p = M().props[pi];
  const v = p.val ? p.val[vi].v : undefined;
  const cv = v === undefined ? 0 : typeof v === 'string' ? 1 : Math.abs(v) <= 10 ? 0 : Math.abs(v) <= 20 ? 1 : 2;
  return 100 + 3 * s.niv + 3 * p.niv + 4 * neg + cv;
}
/** Une paire : son nombre de blocs, puis la difficulté de ses deux lignes */
export const scorePaire = (op, a, b) => 100 * BLOCS[op] + (a - 100) + (b - 100);
/** Les lignes que l'on combine deux à deux : les briques des niveaux 1 et 2, petites valeurs */
export function dansLeCoeur([si, neg, pi, vi]) {
  const s = M().sujets[si], p = M().props[pi];
  const v = p.val ? p.val[vi].v : undefined;
  return s.niv <= 1 && p.niv <= 2 && (v === undefined || typeof v === 'string' || (v >= 0 && v <= 10)) && scoreLigne([si, neg, pi, vi]) <= 113;
}

// ---------- charger ----------
const decoder64 = (t) => {
  const bin = typeof atob === 'function' ? atob(t) : Buffer.from(t, 'base64').toString('binary');
  const o = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i);
  return new Uint32Array(o.buffer);
};
let promesse = null;
/** L'inventaire, lu une seule fois (import dynamique : les pages qui ne s'en servent pas ne le chargent pas) */
export function chargerUnivers() {
  if (!promesse) promesse = import('./donnees/univers-nombres.js').then((m) => preparerUnivers(m.default));
  return promesse;
}
export function preparerUnivers(d) {
  const L = d.lignes.length / 4;
  const lignes = Array.from({ length: L }, (_, k) => d.lignes.slice(4 * k, 4 * k + 4));
  // les paires gardées : un bit par paire (x < y) du cœur, dans l'ordre ET puis OU (voir tools/univers-regles.mjs)
  const bits = decoder64(d.paires);
  const N = d.coeur.length;
  let C = 0; for (const w of bits) { let x = w; while (x) { x &= x - 1; C++; } }
  const op = new Uint8Array(C), ci = new Uint16Array(C), cj = new Uint16Array(C), score = new Uint16Array(C);
  let id = 0, c = 0;
  for (let x = 0; x < N; x++) for (let y = x + 1; y < N; y++) for (let o = 0; o < 2; o++, id++) {
    if (!(bits[id >>> 5] & (1 << (id & 31)))) continue;
    op[c] = o; ci[c] = d.coeur[x]; cj[c] = d.coeur[y]; score[c] = scorePaire(o, d.scores[ci[c]], d.scores[cj[c]]); c++;
  }
  const R = Array.from({ length: TAILLE_R }, (_, i) => d.echantillon.slice(3 * i, 3 * i + 3));
  const extras = d.extras.map((r) => { const regle = lire(MONDE, r); const f = compiler(regle); return { r, regle, f, taille: tailleRegle(regle), sig: sigSur(R, f) }; });
  const alea = hasardGraine(77001);
  const V = Array.from({ length: TAILLE_V }, () => [0, 0, 0].map(() => Math.floor(alea() * 199) - 99));
  return { total: d.total, L, C, lignes, scores: d.scores, op, ci, cj, score, sig: decoder64(d.sigs), R, V, extras, fl: null };
}
function sigSur(R, f) { const s = new Uint32Array(MOTS_R); R.forEach((t, i) => { if (f(t)) s[i >>> 5] |= 1 << (i & 31); }); return s; }
const fLignes = (U) => { if (!U.fl) U.fl = U.lignes.map((l) => compiler({ m: MONDE, l: [l], c: [] })); return U.fl; };

// ---------- une règle de l'inventaire ----------
const feuille = (l) => ({ t: 'l', l });
/** La règle n° k : ses briques (pour la montrer en blocs), sa phrase, sa taille en blocs, sa fonction */
export function regleUnivers(U, k) {
  let regle, taille, f;
  if (k < U.L) { regle = { m: MONDE, a: { t: 'et', e: [feuille(U.lignes[k])] } }; taille = 1; f = fLignes(U)[k]; }
  else if (k < U.L + U.C) {
    const c = k - U.L; const a = feuille(U.lignes[U.ci[c]]), b = feuille(U.lignes[U.cj[c]]);
    regle = U.op[c] === OP_ET ? { m: MONDE, a: { t: 'et', e: [a, b] } } : { m: MONDE, a: { t: 'et', e: [{ t: 'ou', e: [a, b] }] } };
    taille = BLOCS[U.op[c]]; f = compiler(regle);
  } else { const x = U.extras[k - U.L - U.C]; regle = x.regle; taille = x.taille; f = x.f; }
  return { k, regle, texte: texteRegle(regle), taille, f };
}

// ---------- l'analyse d'un plan ----------
/**
 * Les règles de l'inventaire qui prédisent exactement les paris des rangs (l'exemple de départ compris), sauf celles qui
 * disent exactement pareil que l'idée f. « simples » : de taille ≤ taille de l'idée (les rivales qui comptent).
 */
export function analyserUnivers(U, f, rangs, { taille = 1, max = 3 } = {}) {
  const fl = fLignes(U);
  const n = Math.min(rangs.length, 30);
  let cible = 0;
  for (let r = 0; r < n; r++) if (rangs[r].pari) cible |= 1 << r;
  const vec = new Int32Array(U.L);
  for (let k = 0; k < U.L; k++) { let v = 0; const g = fl[k]; for (let r = 0; r < n; r++) if (g(rangs[r].t)) v |= 1 << r; vec[k] = v; }
  const sigIdee = sigSur(U.R, f);
  const tmp = new Uint32Array(MOTS_R);
  const memeSig = (s, o = 0) => { for (let w = 0; w < MOTS_R; w++) if (s[o + w] !== sigIdee[w]) return false; return true; };
  const pareilQueIdee = (k) => { const g = regleUnivers(U, k).f; return U.V.every((t) => g(t) === f(t)); };
  // on garde les plus simples (le plus petit score) : max rivales simples, 2 exemples compliqués
  const simples = []; let nbSimples = 0, compliquees = 0, collent = 0; const exemplesCompliquees = [];
  const meilleurs = (liste, n, k, sc) => {
    if (liste.length >= n && sc >= liste[liste.length - 1].sc) return;
    liste.push({ k, sc }); liste.sort((a, b) => a.sc - b.sc); if (liste.length > n) liste.pop();
  };
  const garder = (k, t, sc) => {
    collent++;
    if (t <= taille) { nbSimples++; meilleurs(simples, max, k, sc); } else { compliquees++; meilleurs(exemplesCompliquees, 2, k, sc); }
  };
  for (let k = 0; k < U.L; k++) {
    if (vec[k] !== cible) continue;
    if (memeSig(U.sig, k * MOTS_R) && pareilQueIdee(k)) continue;
    garder(k, 1, U.scores[k]);
  }
  for (let c = 0; c < U.C; c++) {
    const a = U.ci[c], b = U.cj[c];
    const v = U.op[c] === OP_ET ? vec[a] & vec[b] : vec[a] | vec[b];
    if (v !== cible) continue;
    const oa = a * MOTS_R, ob = b * MOTS_R;
    if (U.op[c] === OP_ET) for (let w = 0; w < MOTS_R; w++) tmp[w] = U.sig[oa + w] & U.sig[ob + w]; else for (let w = 0; w < MOTS_R; w++) tmp[w] = U.sig[oa + w] | U.sig[ob + w];
    if (memeSig(tmp) && pareilQueIdee(U.L + c)) continue;
    garder(U.L + c, BLOCS[U.op[c]], U.score[c]);
  }
  U.extras.forEach((x, e) => {
    if (!rangs.slice(0, n).every((r) => x.f(r.t) === r.pari)) return;
    if (memeSig(x.sig) && pareilQueIdee(U.L + U.C + e)) return;
    garder(U.L + U.C + e, x.taille, 100 * x.taille + 50);
  });
  return { inventaire: U.total, collent, simples: simples.map((x) => x.k), nbSimples, compliquees, exemplesCompliquees: exemplesCompliquees.map((x) => x.k) };
}

/** La règle de l'inventaire qui dit exactement pareil que f (k), ou -1 : « ta machine est-elle dans mon inventaire ? » */
export function trouverDansUnivers(U, f) {
  const sigF = sigSur(U.R, f);
  const meme = (s, o = 0) => { for (let w = 0; w < MOTS_R; w++) if (s[o + w] !== sigF[w]) return false; return true; };
  const verifier = (k) => { const g = regleUnivers(U, k).f; return U.V.every((t) => g(t) === f(t)); };
  for (let k = 0; k < U.L; k++) if (meme(U.sig, k * MOTS_R) && verifier(k)) return k;
  const tmp = new Uint32Array(MOTS_R);
  for (let c = 0; c < U.C; c++) {
    const oa = U.ci[c] * MOTS_R, ob = U.cj[c] * MOTS_R;
    if (U.op[c] === OP_ET) for (let w = 0; w < MOTS_R; w++) tmp[w] = U.sig[oa + w] & U.sig[ob + w]; else for (let w = 0; w < MOTS_R; w++) tmp[w] = U.sig[oa + w] | U.sig[ob + w];
    if (meme(tmp) && verifier(U.L + c)) return U.L + c;
  }
  for (let e = 0; e < U.extras.length; e++) if (meme(U.extras[e].sig) && verifier(U.L + U.C + e)) return U.L + U.C + e;
  return -1;
}
