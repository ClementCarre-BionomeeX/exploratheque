// SPDX-License-Identifier: LGPL-3.0-or-later
// La courbe de Hilbert : un seul couloir qui passe par toutes les cases d'une grille 2ⁿ × 2ⁿ.
//
// Niveau 0 : une case. Niveau n : quatre copies du niveau n − 1 dans les quatre quarts,
//   en haut à gauche  : la copie retournée (miroir par la diagonale), elle descend ;
//   en bas à gauche   : la copie telle quelle ;
//   en bas à droite   : la copie telle quelle ;
//   en haut à droite  : la copie retournée dans l'autre sens, elle remonte.
// Chaque copie commence juste à côté de la fin de la précédente : on les relie par une seule porte.
// Le couloir part toujours de A1 (en haut à gauche) et finit en haut à droite.

import { Labyrinthe, nomCase } from '../modele.js';

/** Les cases [x, y] du niveau donné, dans l'ordre du couloir */
export function ordreHilbert(niveau) {
  if (niveau <= 0) return [[0, 0]];
  const avant = ordreHilbert(niveau - 1);
  const m = 2 ** (niveau - 1);
  return [
    ...avant.map(([x, y]) => [y, x]),                         // en haut à gauche, retournée
    ...avant.map(([x, y]) => [x, y + m]),                     // en bas à gauche
    ...avant.map(([x, y]) => [x + m, y + m]),                 // en bas à droite
    ...avant.map(([x, y]) => [m - 1 - y + m, m - 1 - x]),     // en haut à droite, retournée dans l'autre sens
  ];
}

/** Le labyrinthe « courbe de Hilbert » du niveau donné */
export function labHilbert(niveau) {
  const t = 2 ** niveau; const lab = new Labyrinthe(t, t);
  const o = ordreHilbert(niveau).map(([x, y]) => lab.index(x, y));
  for (let k = 0; k + 1 < o.length; k++) lab.casser(o[k], o[k + 1]);
  return lab;
}

/** Le quart (0 haut-gauche, 1 bas-gauche, 2 bas-droite, 3 haut-droite) d'une case, à l'échelle « taille » */
export function quart(lab, c, taille = lab.colonnes) {
  const m = taille / 2; const x = lab.x(c) % taille; const y = lab.y(c) % taille;
  if (y < m) return x < m ? 0 : 3;
  return x < m ? 1 : 2;
}
export const NOMS_QUARTS = ['la copie en haut à gauche (retournée)', 'la copie en bas à gauche', 'la copie en bas à droite', 'la copie en haut à droite (retournée dans l\'autre sens)'];
export const COULEURS_QUARTS = [0, 4, 6, 16];

export default {
  id: 'hilbert',
  nom: 'La courbe de Hilbert',
  des: [],
  preparer(p) {
    const lab = p.lab;
    for (let c = 0; c < lab.n; c++) p.couleurs[c] = COULEURS_QUARTS[quart(lab, c)];
    p.courante = 0; p.numeros[0] = 1;
  },
  *etapes(p) {
    const lab = p.lab;
    const niveau = Math.round(Math.log2(lab.colonnes));
    const o = ordreHilbert(niveau).map(([x, y]) => lab.index(x, y));
    for (let k = 0; k + 1 < o.length; k++) {
      const a = o[k]; const b = o[k + 1];
      const qa = quart(lab, a); const qb = quart(lab, b);
      let texte;
      if (qa !== qb) {
        texte = `On a fini ${NOMS_QUARTS[qa]}. Sa fin touche le début de ${NOMS_QUARTS[qb]} : on ouvre <b>une seule porte</b> entre ${nomCase(lab, a)} et ${nomCase(lab, b)}.`;
      } else if (niveau >= 2 && quart(lab, a, lab.colonnes / 2) !== quart(lab, b, lab.colonnes / 2)) {
        texte = `Dans ${NOMS_QUARTS[qa]}, on passe d'une petite copie à la suivante par une porte : ${nomCase(lab, a)} → ${nomCase(lab, b)}.`;
      } else {
        texte = `On avance de ${nomCase(lab, a)} à ${nomCase(lab, b)}, dans ${NOMS_QUARTS[qa]}.`;
      }
      if (k + 2 === o.length) texte += ` C'est la dernière case : le couloir est passé <b>une fois</b> par chacune des ${lab.n} cases.`;
      yield { type: 'tracer', a, b, n: k + 2, texte };
    }
  },
  appliquer(p, a) {
    if (a.type !== 'tracer') return false;
    p.lab.casser(a.a, a.b); p.numeros[a.b] = a.n; p.courante = a.b;
    return true;
  },
  decrire(lab, a) {
    if (a.type === 'tracer') return `prolonger le couloir de <b>${nomCase(lab, a.a)}</b> à <b>${nomCase(lab, a.b)}</b>`;
    return null;
  },
};
