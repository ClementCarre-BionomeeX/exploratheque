// SPDX-License-Identifier: LGPL-3.0-or-later
// Le fil d'Ariane (backtracker, « exploration en profondeur ») :
// on part d'une case, on la marque et on la pose sur la pile.
// Tant que la pile n'est pas vide : regarder les voisins NON VISITÉS de la case courante.
//   - s'il y en a : le dé des directions en choisit un (on relance si le dé montre un bord ou une case visitée),
//     on casse le mur entre, on y va, on la marque, on la pose sur la pile (geste « avancer ») ;
//   - sinon (cul-de-sac) : on enlève la case du haut de la pile et on revient sur la précédente (geste « reculer »).

import { nomCase, DIRECTION } from '../modele.js';

export function voisinsLibres(p, c = p.courante) {
  return p.lab.voisins(c).filter((v) => !p.visitees.has(v.c));
}

export default {
  id: 'backtracker',
  nom: 'Le fil d\'Ariane',
  des: ['direction'],
  preparer(p) { p.courante = 0; p.visitees.add(0); p.pile = [0]; },
  *etapes(p) {
    const lab = p.lab;
    while (p.pile.length) {
      const c = p.courante;
      const ici = `Case <b>${nomCase(lab, c)}</b>`;
      const libres = voisinsLibres(p);
      const tousVisites = p.visitees.size === lab.n;
      if (!libres.length) {
        yield {
          type: 'reculer', facultatif: tousVisites,
          texte: p.pile.length > 1
            ? `${ici} : cul-de-sac, tous ses voisins sont déjà visités. On <b>recule</b> : on enlève ${nomCase(lab, c)} du haut de la pile et on revient sur ${nomCase(lab, p.pile[p.pile.length - 2])}.`
            : `${ici} : c'était la case de départ et elle n'a plus de voisin libre. On l'enlève : la pile est vide, c'est fini !`,
          montrer: { cases: { [c]: 'attention' } },
        };
        continue;
      }
      const montrer = { cases: Object.fromEntries(libres.map((v) => [v.c, 'choix'])) };
      let choix;
      let pourquoi;
      if (libres.length === 1) {
        choix = libres[0];
        pourquoi = `${ici} : un seul voisin pas encore visité (${choix.dir}). Pas besoin de dé, on y va.`;
      } else {
        const noms = libres.map((v) => v.dir).join(', ');
        let v = yield { type: 'de', de: 'direction', texte: `${ici} : voisins pas encore visités : <b>${noms}</b>. On lance le dé des directions.`, montrer };
        while (!libres.find((l) => l.dir === v)) {
          const raison = lab.voisin(c, v) === null ? 'c\'est le bord' : 'cette case est déjà visitée';
          v = yield { type: 'de', de: 'direction', texte: `Le dé avait dit <b>${v}</b>, mais ${raison} : on <b>relance</b>.`, montrer };
        }
        choix = libres.find((l) => l.dir === v);
        pourquoi = `Le dé a dit <b>${v}</b> ${DIRECTION[v].fleche} : on casse le mur, on avance en <b>${nomCase(lab, choix.c)}</b>, on la marque et on la pose sur la pile.`;
      }
      yield { type: 'avancer', a: c, b: choix.c, texte: pourquoi };
    }
  },
  appliquer(p, a) {
    if (a.type === 'avancer') {
      p.lab.casser(a.a, a.b);
      const vers = a.a === p.courante ? a.b : a.b === p.courante ? a.a : a.b;
      p.courante = vers; p.visitees.add(vers); p.pile.push(vers);
      return true;
    }
    if (a.type === 'reculer') {
      p.pile.pop();
      p.courante = p.pile.length ? p.pile[p.pile.length - 1] : null;
      if (!p.pile.length) p.fini = true;
      return true;
    }
    return false;
  },
  decrire(lab, a) {
    if (a.type === 'avancer') return `avancer de <b>${nomCase(lab, a.a)}</b> vers <b>${nomCase(lab, a.b)}</b> en cassant le mur`;
    if (a.type === 'reculer') return '<b>reculer</b> (enlever la case du haut de la pile)';
    return null;
  },
};
