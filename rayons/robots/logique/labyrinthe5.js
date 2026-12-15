// SPDX-License-Identifier: LGPL-3.0-or-later
// Les labyrinthes 5 × 5 du processeur labyrinthe (étape A) : des plans tout faits (couloirs, virages, spirale,
// serpent) et des labyrinthes PARFAITS fabriqués par les méthodes du rayon Labyrinthes (mêmes fabriques que l'atelier
// à blocs : rayons/labyrinthes/chemins/labyrinthes.js). Module pur : sert aux défis, aux vues et aux tests.
//
//   couloir({ y, de, a })              un couloir droit sur la ligne y, de la colonne de à la colonne a (vers l'est)
//   virage({ y, de, x, a })            vers l'est sur la ligne y jusqu'à la colonne x, puis vers le sud jusqu'à la ligne a
//   spirale() / serpent()              deux labyrinthes parfaits faits à la main
//   parfait5(graine, fabrique)         un labyrinthe parfait 5 × 5 (🏠 en A1, regard vers l'est, 🧀 en E5)
//   planDe(lab, { depart, regard, sortie, nom })   un Labyrinthe du rayon → un plan du périphérique (souris.js)
//   FIXES : les plans tout faits, par nom ; tirage(n, graine) : n labyrinthes parfaits variés (toutes les fabriques)
//   estParfait(plan) : 24 passages et tout est relié (un arbre)
import { COTE, N, DIRS, planVide, ouvrir, voisin, passage } from './souris.js';
import { parfait, FABRIQUES } from '../../labyrinthes/chemins/labyrinthes.js';

const ix = (x, y) => y * COTE + x;

export function couloir({ y = 0, de = 0, a = COTE - 1, nom } = {}) {
  const p = planVide(nom || `couloir de ${a - de} pas`);
  for (let x = de; x < a; x++) ouvrir(p, ix(x, y), ix(x + 1, y));
  p.depart = ix(de, y); p.regard = 1; p.sortie = ix(a, y);
  return p;
}

export function virage({ y = 0, de = 0, x = COTE - 1, a = COTE - 1, nom } = {}) {
  const p = planVide(nom || 'virage');
  for (let k = de; k < x; k++) ouvrir(p, ix(k, y), ix(k + 1, y));
  for (let k = y; k < a; k++) ouvrir(p, ix(x, k), ix(x, k + 1));
  p.depart = ix(de, y); p.regard = 1; p.sortie = ix(x, a);
  return p;
}

/** Un chemin qui passe par toutes les cases (une liste de cases voisines) → un plan parfait */
function chemin(cases, nom) {
  const p = planVide(nom);
  for (let k = 1; k < cases.length; k++) ouvrir(p, cases[k - 1], cases[k]);
  p.depart = cases[0]; p.regard = 1; p.sortie = cases[cases.length - 1];
  return p;
}
/** La spirale : on tourne le long des bords vers le milieu ; le fromage est au centre (C3) */
export function spirale() {
  const vu = new Set(), cases = [];
  let x = 0, y = 0, d = 1;
  for (let k = 0; k < N; k++) {
    cases.push(ix(x, y)); vu.add(ix(x, y));
    const nx = x + DIRS[d].dx, ny = y + DIRS[d].dy;
    if (nx < 0 || ny < 0 || nx >= COTE || ny >= COTE || vu.has(ix(nx, ny))) d = (d + 1) % 4;
    x += DIRS[d].dx; y += DIRS[d].dy;
  }
  return chemin(cases, 'la spirale');
}
/** Le serpent : une ligne vers l'est, la suivante vers l'ouest… ; le fromage en E5 */
export function serpent() {
  const cases = [];
  for (let y = 0; y < COTE; y++) for (let k = 0; k < COTE; k++) cases.push(ix(y % 2 ? COTE - 1 - k : k, y));
  return chemin(cases, 'le serpent');
}

/** Un labyrinthe du rayon (Labyrinthe de boite/modele.js, 5 × 5) → un plan */
export function planDe(lab, { depart = 0, regard = 1, sortie = N - 1, nom = 'labyrinthe' } = {}) {
  const p = planVide(nom);
  for (let c = 0; c < N; c++) for (let d = 0; d < 4; d++) { const v = voisin(c, d); if (v !== null && lab.ouvert(c, v)) p.ouverts[c] |= 1 << d; }
  p.depart = depart; p.regard = regard; p.sortie = sortie;
  return p;
}

export function parfait5(graine = 1, fabrique = 'backtracker') {
  const f = FABRIQUES.find((x) => x.id === fabrique) || FABRIQUES[0];
  return planDe(parfait(COTE, COTE, graine, f.id), { nom: `${f.nom} n° ${graine}` });
}

/** n labyrinthes parfaits variés : les fabriques à tour de rôle, des graines différentes */
export function tirage(n = 20, graine = 1) {
  return Array.from({ length: n }, (_, k) => parfait5(graine + k * 7, FABRIQUES[k % FABRIQUES.length].id));
}

export function estParfait(plan) {
  let passages = 0;
  for (let c = 0; c < N; c++) for (const d of [1, 2]) if (passage(plan, c, d)) passages++;
  const vu = new Set([0]), pile = [0];
  while (pile.length) { const c = pile.pop(); for (let d = 0; d < 4; d++) if (passage(plan, c, d)) { const v = voisin(c, d); if (!vu.has(v)) { vu.add(v); pile.push(v); } } }
  return passages === N - 1 && vu.size === N;
}

export const FIXES = {
  couloir: () => couloir({ y: 2, de: 0, a: 4, nom: 'le couloir' }),
  virage: () => virage({ y: 0, de: 0, x: 3, a: 4, nom: 'le virage en L' }),
  spirale,
  serpent,
};
