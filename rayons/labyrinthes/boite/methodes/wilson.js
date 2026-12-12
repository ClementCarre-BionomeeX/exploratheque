// SPDX-License-Identifier: LGPL-3.0-or-later
// Le promeneur qui efface ses boucles (Wilson) :
// le labyrinthe commence avec une seule case (A1), marquée « visitée ».
// Un promeneur part de la première case PAS encore dans le labyrinthe (en lisant la grille ligne par ligne)
// et se promène au hasard (dé des directions, on relance si c'est le bord), SANS casser de mur :
// son chemin est noté dans la pile (le fil rose).
//   - il arrive sur une case de son propre chemin : c'est une boucle, on l'EFFACE (le chemin revient à cette case) ;
//   - il arrive sur une case du labyrinthe : on casse tous les murs le long du chemin, et tout le chemin
//     entre dans le labyrinthe (geste « brancher ») ; un nouveau promeneur part de la case suivante.
// Fini quand toutes les cases sont dans le labyrinthe.

import { nomCase, DIRECTION } from '../modele.js';

/** La case d'où part le prochain promeneur (la première pas dans le labyrinthe ni sur le chemin) */
export function prochainDepart(p) {
  for (let c = 0; c < p.n; c++) if (!p.visitees.has(c) && !p.pile.includes(c)) return c;
  return null;
}

function partir(p) {
  p.pile = [];
  const c = prochainDepart(p);
  p.courante = c;
  if (c === null) p.fini = true; else p.pile = [c];
}

export default {
  id: 'wilson',
  nom: 'Le promeneur qui efface ses boucles',
  des: ['direction'],
  preparer(p) { p.visitees.add(0); partir(p); },
  *etapes(p) {
    const lab = p.lab;
    while (p.courante !== null) {
      const c = p.courante;
      const C = `<b>${nomCase(lab, c)}</b>`;
      const debut = p.pile.length === 1 ? `Un promeneur part de ${C}, la première case (en lisant la grille) qui n'est pas encore dans le labyrinthe. ` : '';
      let v = yield { type: 'de', de: 'direction', texte: `${debut}Le promeneur est en ${C}, son chemin a ${p.pile.length} case${p.pile.length > 1 ? 's' : ''}. On lance le dé des directions.` };
      while (lab.voisin(c, v) === null) v = yield { type: 'de', de: 'direction', texte: `Le dé avait dit <b>${v}</b> : c'est le bord, on <b>relance</b>.` };
      const n = lab.voisin(c, v);
      const N = `<b>${nomCase(lab, n)}</b>`;
      const f = DIRECTION[v].fleche;
      if (p.visitees.has(n)) {
        const chemin = [...p.pile, n].map((x) => nomCase(lab, x)).join(' → ');
        const apres = prochainDepart(p); // les cases du chemin vont entrer dans le labyrinthe
        yield {
          type: 'brancher', a: c, b: n,
          texte: `${f} ${N} est <b>déjà dans le labyrinthe</b> : le promeneur est arrivé ! On casse les murs tout le long de son chemin (${chemin}) : ${p.pile.length} mur${p.pile.length > 1 ? 's' : ''}, et toutes ces cases entrent dans le labyrinthe.`
            + (apres === null ? '' : ` Un nouveau promeneur partira de <b>${nomCase(lab, apres)}</b>.`),
          montrer: { murs: [...p.pile, n].slice(1).map((x, k) => ({ a: [...p.pile, n][k], b: x, ton: 'bon' })) },
        };
      } else if (p.pile.includes(n)) {
        const k = p.pile.indexOf(n);
        const boucle = p.pile.slice(k + 1);
        yield {
          type: 'effacer', a: c, b: n,
          texte: `${f} ${N} est <b>sur son propre chemin</b> : il a fait une boucle ! On <b>efface la boucle</b> : le chemin revient en ${N}, et on oublie ${boucle.map((x) => nomCase(lab, x)).join(', ')}.`,
          montrer: { cases: Object.fromEntries(boucle.map((x) => [x, 'erreur'])) },
        };
      } else {
        yield { type: 'pas', a: c, b: n, texte: `${f} ${N} n'est ni dans le labyrinthe ni sur le chemin : le promeneur y va, <b>sans casser de mur</b>. Le chemin s'allonge.`, montrer: { murs: [{ a: c, b: n, ton: 'attention' }] } };
      }
    }
  },
  appliquer(p, a) {
    if (a.type === 'pas') { p.pile.push(a.b); p.courante = a.b; return true; }
    if (a.type === 'effacer') {
      const k = p.pile.indexOf(a.b);
      if (k >= 0) p.pile = p.pile.slice(0, k + 1);
      p.courante = a.b;
      return true;
    }
    if (a.type === 'brancher') {
      const ch = [...p.pile, a.b];
      for (let k = 0; k + 1 < ch.length; k++) p.lab.casser(ch[k], ch[k + 1]);
      for (const c of p.pile) p.visitees.add(c);
      partir(p);
      return true;
    }
    return false;
  },
  decrire(lab, a) {
    if (a.type === 'pas') return `faire un pas de <b>${nomCase(lab, a.a)}</b> vers <b>${nomCase(lab, a.b)}</b> sans casser de mur`;
    if (a.type === 'effacer') return `revenir en <b>${nomCase(lab, a.b)}</b> en effaçant la boucle`;
    if (a.type === 'brancher') return `brancher le chemin sur le labyrinthe en <b>${nomCase(lab, a.b)}</b> (casser les murs du chemin)`;
    return null;
  },
};

