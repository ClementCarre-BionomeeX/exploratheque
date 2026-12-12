// SPDX-License-Identifier: LGPL-3.0-or-later
// La promenade au hasard (Aldous-Broder) : on se promène au hasard (dé des directions, on relance si c'est le bord).
//   - si la case où l'on arrive n'est pas encore visitée : on casse le mur, on y entre, on la marque (geste « avancer ») ;
//   - si elle est déjà visitée : on y va SANS casser de mur (geste « aller »).
// On s'arrête quand toutes les cases sont visitées.

import { nomCase, DIRECTION } from '../modele.js';

export default {
  id: 'aldous-broder',
  nom: 'La promenade au hasard',
  des: ['direction'],
  preparer(p) { p.courante = 0; p.visitees.add(0); },
  *etapes(p) {
    const lab = p.lab;
    while (p.visitees.size < lab.n) {
      const c = p.courante;
      const reste = lab.n - p.visitees.size;
      let v = yield { type: 'de', de: 'direction', texte: `Case <b>${nomCase(lab, c)}</b>. Il reste ${reste} case${reste > 1 ? 's' : ''} à visiter. On lance le dé des directions.` };
      while (lab.voisin(c, v) === null) v = yield { type: 'de', de: 'direction', texte: `Le dé avait dit <b>${v}</b> : c'est le bord, on <b>relance</b>.` };
      const n = lab.voisin(c, v);
      if (!p.visitees.has(n)) {
        yield { type: 'avancer', a: c, b: n, texte: `${DIRECTION[v].fleche} <b>${nomCase(lab, n)}</b> n'est pas encore visitée : on casse le mur, on y entre et on la marque.` };
      } else {
        yield { type: 'aller', c: n, texte: `${DIRECTION[v].fleche} <b>${nomCase(lab, n)}</b> est déjà visitée : on y va <b>sans casser</b> de mur (on passe « à travers », comme un fantôme).`, montrer: { cases: { [n]: 'choix' } } };
      }
    }
  },
  appliquer(p, a) {
    if (a.type === 'avancer') {
      p.lab.casser(a.a, a.b);
      p.courante = a.b; p.visitees.add(a.b);
      if (p.visitees.size === p.n) p.fini = true;
      return true;
    }
    return false;
  },
  decrire(lab, a) {
    if (a.type === 'avancer') return `casser le mur et entrer en <b>${nomCase(lab, a.b)}</b>`;
    if (a.type === 'aller') return `aller en <b>${nomCase(lab, a.c)}</b> sans casser de mur`;
    return null;
  },
};
