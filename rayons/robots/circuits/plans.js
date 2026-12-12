// SPDX-License-Identifier: LGPL-3.0-or-later
// Des circuits tout prêts pour le bac à sable (bac.js), réutilisés par plusieurs livres et par les tests.

/** Un chemin de points ; chaque trait entre deux points est un fil, sauf ceux de « speciaux » (index du trait → pièce). */
export function chemin(points, speciaux = {}) {
  const out = [];
  for (let k = 0; k < points.length - 1; k++) {
    const sp = speciaux[k];
    const de = points[k], vers = points[k + 1];
    if (sp === null) continue; // trait laissé vide (à compléter)
    if (!sp) { out.push({ type: 'fil', de, vers }); continue; }
    const { inverse, ...p } = sp;
    out.push({ ...p, de: inverse ? vers : de, vers: inverse ? de : vers });
  }
  return out;
}

// le grand tour d'une grille 5 × 3 : la pile à gauche (+ en haut), le haut, la droite, le bas
export const TOUR = [[0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [3, 2], [2, 2], [1, 2], [0, 2], [0, 1]];
const PILE = { type: 'pile', pile: 'plate', inverse: true }; // dernier trait (0,2) → (0,1), retourné : le + en (0,1)

export const PLANS = {
  // une lampe et une pile, un fil manque (en bas à droite)
  presque: chemin(TOUR, { 3: { type: 'lampe' }, 7: null, 11: PILE }),
  simple: chemin(TOUR, { 3: { type: 'lampe' }, 11: PILE }),
  interrupteur: chemin(TOUR, { 3: { type: 'lampe' }, 9: { type: 'interrupteur', ferme: false }, 11: PILE }),
  serie: chemin(TOUR, { 2: { type: 'lampe' }, 3: { type: 'lampe' }, 11: PILE }),
  parallele: [
    ...chemin(TOUR, { 3: { type: 'lampe' }, 11: PILE }),
    ...chemin([[1, 0], [1, 1], [2, 1], [3, 1], [4, 1]], { 2: { type: 'lampe' } }),
  ],
  // le va-et-vient (grille 5 × 4) : deux inverseurs reliés par deux fils, la lampe au bout
  vaEtVient: [
    { type: 'inverseur', en: [1, 1], axe: 'v', ferme: 'haut' },
    { type: 'inverseur', en: [3, 1], axe: 'v', ferme: 'bas' },
    ...chemin([[1, 0], [2, 0], [3, 0]]),
    ...chemin([[1, 2], [2, 2], [3, 2]]),
    ...chemin([[3, 1], [4, 1], [4, 2], [4, 3], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [1, 1]], { 0: { type: 'lampe' }, 8: { type: 'pile', pile: 'plate', inverse: true } }),
  ],
  // une LED et sa résistance (pile 9 V)
  led: chemin(TOUR, { 2: { type: 'resistance', R: 470 }, 3: { type: 'led', couleur: 'rouge' }, 11: { type: 'pile', pile: 'neuf', inverse: true } }),
  ledSeule: chemin(TOUR, { 3: { type: 'led', couleur: 'rouge' }, 11: { type: 'pile', pile: 'neuf', inverse: true } }),
};
