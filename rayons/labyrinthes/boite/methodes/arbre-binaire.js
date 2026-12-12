// SPDX-License-Identifier: LGPL-3.0-or-later
// L'arbre binaire : chaque case, l'une après l'autre (en lisant : ligne par ligne, de gauche à droite),
// casse UN mur : celui du nord ou celui de l'est. La pièce choisit (pile = nord, face = est).
// Au bord du haut : toujours l'est. Au bord de droite : toujours le nord. Le coin en haut à droite : rien.

import { nomCase } from '../modele.js';

/** La case suivante dans l'ordre de lecture, en sautant le coin en haut à droite */
export function suivante(lab, c) {
  let s = c + 1;
  if (s === lab.colonnes - 1) s++;
  return s < lab.n ? s : null;
}

export default {
  id: 'arbre-binaire',
  nom: 'L\'arbre binaire',
  des: ['piece'],
  preparer(p) { p.courante = p.lab.colonnes === 1 ? suivante(p.lab, 0) : 0; },
  *etapes(p) {
    const lab = p.lab;
    for (let c = p.courante; c !== null; c = suivante(lab, c)) {
      const nord = lab.voisin(c, 'nord'); const est = lab.voisin(c, 'est');
      const ici = `Case <b>${nomCase(lab, c)}</b>`;
      let cible; let texte;
      if (nord === null) { cible = est; texte = `${ici} : elle est tout en haut, elle n'a pas de mur au nord à casser. Pas besoin de pièce : on casse le mur de l'<b>est</b>.`; }
      else if (est === null) { cible = nord; texte = `${ici} : elle est tout à droite, pas de mur à l'est à casser. Pas besoin de pièce : on casse le mur du <b>nord</b>.`; }
      else {
        const v = yield { type: 'de', de: 'piece', texte: `${ici} : on lance la pièce. Pile = nord, face = est.` };
        cible = v === 'pile' ? nord : est;
        texte = `${ici} : la pièce a dit <b>${v}</b>, donc on casse le mur ${v === 'pile' ? 'du <b>nord</b>' : 'de l\'<b>est</b>'}.`;
      }
      yield { type: 'casser', a: c, b: cible, texte };
    }
  },
  appliquer(p, a) {
    if (a.type !== 'casser') return false;
    p.lab.casser(a.a, a.b);
    if (p.courante !== null && (a.a === p.courante || a.b === p.courante)) {
      p.visitees.add(p.courante);
      p.courante = suivante(p.lab, p.courante);
      if (p.courante === null) p.fini = true;
    }
    return true;
  },
};
