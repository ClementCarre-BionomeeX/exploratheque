// Les familles qui fusionnent (c'est l'algorithme de Kruskal) :
// au départ, chaque case est sa propre famille (sa propre couleur).
// On tire un mur au hasard parmi ceux qu'on n'a pas encore regardés :
//   - les deux cases sont de familles différentes → on casse le mur, les deux familles fusionnent ;
//   - elles sont de la même famille → casser ferait une boucle : on le garde (geste « garder »).
// On s'arrête quand il ne reste qu'une famille.
// Sert au livre « Le secret des labyrinthes parfaits » (regarder le compteur magique) ;
// le livre « Les familles qui fusionnent » (kruskal) pourra la reprendre telle quelle.

import { nomCase } from '../modele.js';

const cle = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

export default {
  id: 'familles',
  nom: 'Les familles qui fusionnent',
  des: ['mur'],
  preparer(p) { for (let c = 0; c < p.n; c++) p.couleurs[c] = c; },
  *etapes(p) {
    const lab = p.lab;
    const vus = new Set();
    let nb = new Set(p.couleurs).size;
    while (nb > 1) {
      const parmi = lab.murs().map(([a, b]) => cle(a, b)).filter((k) => !vus.has(k) && !lab.passages.has(k));
      if (!parmi.length) return;
      const v = yield { type: 'de', de: 'mur', parmi, texte: `Il y a ${nb} familles. On tire un mur au hasard parmi ceux qu'on n'a pas encore regardés.` };
      vus.add(v);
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
    if (a.type === 'garder') return true;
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
