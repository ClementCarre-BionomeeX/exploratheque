// SPDX-License-Identifier: LGPL-3.0-or-later
// Les familles qui fusionnent (c'est l'algorithme de Kruskal) :
// au départ, chaque case est sa propre famille (sa propre couleur).
// On tire un mur au hasard parmi ceux qu'on n'a pas encore regardés :
//   - les deux cases sont de familles différentes → on casse le mur, les deux familles fusionnent ;
//   - elles sont de la même famille → casser ferait une boucle : on le garde (geste « garder »).
// On s'arrête quand il ne reste qu'une famille.
// Sert au livre « Le secret des labyrinthes parfaits » (regarder le compteur magique)
// et au livre « Les familles qui fusionnent » (kruskal).
// Les murs gardés sont notés dans p.etat.gardes : le dé des murs du jeu tire parmi mursATirer(p).

import { nomCase } from '../modele.js';

const cle = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

/** Les murs qu'on n'a pas encore regardés : debout et pas gardés (clés « a-b ») */
export function mursATirer(p) {
  const gardes = new Set((p.etat && p.etat.gardes) || []);
  return p.lab.murs().map(([a, b]) => cle(a, b)).filter((k) => !gardes.has(k) && !p.lab.passages.has(k));
}

export default {
  id: 'familles',
  nom: 'Les familles qui fusionnent',
  des: ['mur'],
  preparer(p) { for (let c = 0; c < p.n; c++) p.couleurs[c] = c; p.etat.gardes = []; },
  *etapes(p) {
    const lab = p.lab;
    let nb = new Set(p.couleurs).size;
    while (nb > 1) {
      const parmi = mursATirer(p);
      if (!parmi.length) return;
      const v = yield { type: 'de', de: 'mur', parmi, texte: `Il y a ${nb} familles. On tire un mur au hasard parmi ceux qu'on n'a pas encore regardés.` };
      const [a, b] = v.split('-').map(Number);
      const A = `<b>${nomCase(lab, a)}</b>`; const B = `<b>${nomCase(lab, b)}</b>`;
      if (p.couleurs[a] !== p.couleurs[b]) {
        nb--;
        yield { type: 'casser', a, b, texte: `Le mur entre ${A} et ${B} : deux familles <b>différentes</b>. On le casse, et les deux familles n'en font plus qu'une. Il reste ${nb} famille${nb > 1 ? 's' : ''}.` };
      } else {
        yield { type: 'garder', a, b, texte: `Le mur entre ${A} et ${B} : elles sont déjà de la <b>même famille</b>, donc déjà reliées par un chemin. Casser ce mur ferait une <b>boucle</b> ! On le laisse debout.`, montrer: { murs: [{ a, b, ton: 'erreur' }] } };
      }
    }
  },
  appliquer(p, a) {
    if (a.type === 'garder') { (p.etat.gardes ||= []).push(cle(a.a, a.b)); return true; }
    if (a.type !== 'casser') return false;
    p.lab.casser(a.a, a.b);
    const garde = p.couleurs[a.a]; const ancienne = p.couleurs[a.b];
    if (garde !== null && ancienne !== null) for (let c = 0; c < p.n; c++) if (p.couleurs[c] === ancienne) p.couleurs[c] = garde;
    return true;
  },
  decrire(lab, a) {
    if (a.type === 'garder') return `garder le mur entre <b>${nomCase(lab, a.a)}</b> et <b>${nomCase(lab, a.b)}</b>`;
    return null;
  },
};
