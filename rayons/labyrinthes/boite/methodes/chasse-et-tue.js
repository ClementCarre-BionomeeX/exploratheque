// SPDX-License-Identifier: LGPL-3.0-or-later
// Chasse et tue (hunt-and-kill) : comme le fil d'Ariane, on avance au hasard vers des cases pas visitées.
// Mais quand on est coincé, au lieu de reculer, on part à la CHASSE :
// on lit la grille dans l'ordre (ligne par ligne, de gauche à droite) et on prend la première case
// PAS visitée qui touche une case visitée. On casse le mur entre elles (le dé choisit si plusieurs voisins visités),
// et on repart de là. Quand la chasse ne trouve plus rien, c'est fini.

import { nomCase, DIRECTION } from '../modele.js';

export function proie(p) {
  for (let c = 0; c < p.n; c++) {
    if (p.visitees.has(c)) continue;
    const vus = p.lab.voisins(c).filter((v) => p.visitees.has(v.c));
    if (vus.length) return { c, vus };
  }
  return null;
}

/** Demande au dé des directions de choisir parmi des voisins (relance sinon) */
function* choisir(options, intro) {
  if (options.length === 1) return options[0];
  const noms = options.map((o) => o.dir).join(', ');
  let v = yield { type: 'de', de: 'direction', texte: `${intro} : <b>${noms}</b>. On lance le dé des directions.`, montrer: { cases: Object.fromEntries(options.map((o) => [o.c, 'choix'])) } };
  while (!options.find((o) => o.dir === v)) {
    v = yield { type: 'de', de: 'direction', texte: `Le dé avait dit <b>${v}</b>, ce n'est pas un des choix : on <b>relance</b>.`, montrer: { cases: Object.fromEntries(options.map((o) => [o.c, 'choix'])) } };
  }
  return options.find((o) => o.dir === v);
}

export default {
  id: 'chasse-et-tue',
  nom: 'Chasse et tue',
  des: ['direction'],
  preparer(p) { p.courante = 0; p.visitees.add(0); },
  *etapes(p) {
    const lab = p.lab;
    for (;;) {
      const c = p.courante;
      const libres = lab.voisins(c).filter((v) => !p.visitees.has(v.c));
      if (libres.length) {
        const o = yield* choisir(libres, `Case <b>${nomCase(lab, c)}</b>, voisins pas encore visités`);
        yield { type: 'avancer', a: c, b: o.c, texte: `${DIRECTION[o.dir].fleche} On casse le mur et on avance en <b>${nomCase(lab, o.c)}</b>, qu'on marque.` };
        continue;
      }
      const q = proie(p);
      if (!q) return;
      const o = yield* choisir(q.vus, `Coincé en <b>${nomCase(lab, c)}</b> : la chasse trouve <b>${nomCase(lab, q.c)}</b>. Elle touche plusieurs cases visitées`);
      yield {
        type: 'chasser', a: o.c, b: q.c,
        texte: `Coincé en <b>${nomCase(lab, c)}</b> : on part à la chasse. En lisant la grille ligne par ligne, la première case pas visitée qui touche une case visitée est <b>${nomCase(lab, q.c)}</b>. On casse le mur entre elle et <b>${nomCase(lab, o.c)}</b>, et on repart de là.`,
        montrer: { cases: { [q.c]: 'attention' } },
      };
    }
  },
  appliquer(p, a) {
    if (a.type === 'avancer' || a.type === 'chasser') {
      p.lab.casser(a.a, a.b);
      const vers = a.type === 'avancer' ? a.b : (p.visitees.has(a.a) ? a.b : a.a);
      p.courante = vers; p.visitees.add(vers);
      if (p.visitees.size === p.n) p.fini = true;
      return true;
    }
    return false;
  },
  decrire(lab, a) {
    if (a.type === 'avancer') return `avancer de <b>${nomCase(lab, a.a)}</b> vers <b>${nomCase(lab, a.b)}</b> en cassant le mur`;
    if (a.type === 'chasser') return `chasser : casser le mur entre <b>${nomCase(lab, a.a)}</b> et <b>${nomCase(lab, a.b)}</b> et repartir de <b>${nomCase(lab, a.b)}</b>`;
    return null;
  },
};
