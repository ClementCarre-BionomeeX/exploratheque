// SPDX-License-Identifier: LGPL-3.0-or-later
// Les deux périphériques d'usine du PROCESSEUR V2 (étape B du processeur labyrinthe, choix C-L69 et C-L70) : le DÉ
// et le LABYRINTHE-2. Comme le LABYRINTHE de l'étape A (souris.js), ce sont des boîtes scellées dont l'intérieur est
// un petit modèle (pas des portes) : le moteur (moteur.js), l'ordinateur de référence (emulateur2.js), les vues et les
// tests s'en servent. Module pur (aucun document).
//
// LE DÉ (boîte DÉ) : entrées N (8 fils : le plus grand nombre voulu), T (tirer : au tic) → S (8 fils).
//   S = un nombre de 0 à N, tout de suite ; au tic, si T vaut 1, le dé « roule » (le prochain nombre sera un autre).
//   Dedans : un registre de 32 bits qui mélange ses bits à chaque tirage (un « xorshift », cousin des registres à
//   décalage des vraies puces) ; il part toujours de la même GRAINE : même graine, mêmes tirages (le juge peut rejouer).
//   creerDe(graine) ; graineDe(de, g) ; valeurDe(de, n) ; tirer(de)
//
// LE LABYRINTHE-2 (boîte LABYRINTHE-2) : une grille 5 × 5 dont on peut CASSER les murs, et une marque (un nombre) par case.
//   entrées C (8 fils : la case, 0 à 24, ligne par ligne ; c'est le registre X), A (8 fils : ACC, la direction 0 nord,
//           1 est, 2 sud, 3 ouest, ou la marque à écrire), Q (2 fils : la question), CA (casser, au tic), MQ (marquer,
//           au tic) → S (8 fils : la réponse, tout de suite).
//   Q = 0 VOISIN : le numéro de la case voisine de C vers A (255 = le bord) ; Q = 1 MUR ? : 1 s'il y a un mur (le bord
//   compte), 0 s'il y a un passage ; Q = 2 LIRE MARQUE : la marque de C ; Q = 3 : 0. Une case C de 25 ou plus : 255, 1, 0.
//   Au tic : CA casse le mur de C vers A (des deux côtés ; au bord, rien) ; MQ écrit A comme marque de C.
//   etat = { plan (une copie : ses murs changent), depart (le plan d'origine), marques: Uint8Array(25), c (la dernière
//            case montrée : la souris y est dessinée), casses, marquages, h }
//   creerLab2(plan) ; poserPlan2(e, plan) ; reponse2(e, c, a, q) ; agir2(e, { c, a, CA, MQ }) ; murs2(e) (passages ouverts)
import { N, voisin, passage, ouvrir, planVide } from './souris.js';
import { BORD } from './instructions2.js';

// ---------- le dé ----------
const melange = (g) => { let x = (Math.imul((g >>> 0) || 1, 2654435761) ^ 0x9e3779b9) >>> 0; return x || 0x2545f491; };
export function creerDe(graine = 1) { return graineDe({ graine: 1, x: 1, tirages: 0, h: 0 }, graine); }
export function graineDe(de, g = 1) { de.graine = g; de.x = melange(g); de.tirages = 0; return de; }
/** Le nombre que montre le dé, de 0 à n */
export const valeurDe = (de, n = 255) => ((de.x >>> 8) & 0xffff) % ((n & 255) + 1);
/** Le dé roule : le registre mélange ses bits (xorshift 13, 17, 5) */
export function tirer(de) {
  let x = de.x;
  x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
  de.x = x || 0x2545f491; de.tirages++;
  return de;
}

// ---------- le labyrinthe-2 ----------
export const Q_VOISIN = 0, Q_MUR = 1, Q_MARQUE = 2;
export const QUESTIONS2 = ['VOISIN', 'MUR ?', 'LIRE MARQUE', '(rien)'];
const copiePlan = (p) => ({ ...p, ouverts: p.ouverts.slice() });

export function creerLab2(plan = null) {
  return poserPlan2({ plan: null, depart: null, marques: new Uint8Array(N), c: 0, casses: 0, marquages: 0, h: 0 }, plan || planVide('tout fermé'));
}
/** Un labyrinthe neuf (une copie du plan : ses murs vont changer), les marques à 0 */
export function poserPlan2(e, plan) {
  e.depart = plan; e.plan = copiePlan(plan); e.marques.fill(0); e.c = 0; e.casses = 0; e.marquages = 0;
  return e;
}
export const remettre2 = (e) => poserPlan2(e, e.depart);

export function reponse2(e, c, a, q) {
  c &= 255; a &= 255; q &= 3;
  const dans = c < N;
  if (q === Q_VOISIN) { const v = dans ? voisin(c, a & 3) : null; return v === null ? BORD : v; }
  if (q === Q_MUR) return dans && passage(e.plan, c, a & 3) ? 0 : 1;
  if (q === Q_MARQUE) return dans ? e.marques[c] : 0;
  return 0;
}

export function agir2(e, { c = 0, a = 0, CA = 0, MQ = 0 } = {}) {
  c &= 255; a &= 255;
  if (c >= N) return e;
  if (CA) { const v = voisin(c, a & 3); if (v !== null && !passage(e.plan, c, a & 3)) { ouvrir(e.plan, c, v); e.casses++; } }
  if (MQ) { e.marques[c] = a; e.marquages++; }
  return e;
}

/** Les passages ouverts (murs intérieurs cassés) : [[a, b]] avec a < b */
export function murs2(e) {
  const r = [];
  for (let c = 0; c < N; c++) for (const d of [1, 2]) { const v = voisin(c, d); if (v !== null && passage(e.plan, c, d)) r.push([c, v]); }
  return r;
}
/** Un résumé (pour comparer deux labyrinthes, dans les tests) */
export const resume2 = (e) => ({ ouverts: e.plan.ouverts.join(','), marques: Array.from(e.marques).join(','), casses: e.casses });
