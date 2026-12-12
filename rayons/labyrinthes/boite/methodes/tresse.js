// SPDX-License-Identifier: LGPL-3.0-or-later
// Le labyrinthe tressé : on part d'un labyrinthe parfait et on supprime ses culs-de-sac.
// On regarde les cases dans l'ordre de lecture. Une case qui n'a qu'un seul passage (un cul-de-sac) :
// le dé des directions choisit un de ses murs fermés (on relance pour un bord ou pour le passage
// déjà ouvert), et on le casse. Casser un mur dans un labyrinthe tout relié fait TOUJOURS une boucle.
// On ne fabrique jamais de nouveau cul-de-sac (on ne fait qu'ajouter des passages) : à la fin il n'y en a plus.

import { nomCase, DIRECTION } from '../modele.js';
import { labyrintheParfait, deGraine, culsDeSac } from '../bizarres.js';

/** Tresse un labyrinthe (une copie) avec un hasard donné : renvoie { lab, ouverts: [[a, b]…] } */
export function tresser(lab, aleatoire = Math.random) {
  const l = lab.copie(); const ouverts = [];
  for (let c = 0; c < l.n; c++) {
    if (l.relieesA(c).length !== 1) continue;
    const fermes = l.voisins(c).filter((v) => !l.ouvert(c, v.c));
    if (!fermes.length) continue;
    const v = fermes[Math.floor(aleatoire() * fermes.length)];
    l.casser(c, v.c); ouverts.push([c, v.c]);
  }
  return { lab: l, ouverts };
}

export default {
  id: 'tresse',
  nom: 'Le labyrinthe tressé',
  des: ['direction'],
  preparer() {},
  *etapes(p) {
    const g = yield deGraine('On part d\'un labyrinthe <b>parfait</b>, fabriqué avec le fil d\'Ariane.');
    const depart = labyrintheParfait(p.lab.colonnes, p.lab.lignes, g);
    const nb = culsDeSac(depart).length;
    yield {
      type: 'depart', graine: g,
      texte: `Voici le labyrinthe parfait de départ. Il a <b>${nb} culs-de-sac</b> (en orange) : des cases qui n'ont qu'une seule sortie. On va les supprimer, un par un, dans l'ordre de lecture.`,
    };
    const lab = p.lab;
    for (let c = 0; c < lab.n; c++) {
      if (lab.relieesA(c).length !== 1) continue;
      const ici = `<b>${nomCase(lab, c)}</b>`;
      const fermes = lab.voisins(c).filter((v) => !lab.ouvert(c, v.c));
      const montrer = { cases: { [c]: 'attention', ...Object.fromEntries(fermes.map((v) => [v.c, 'choix'])) } };
      let choix;
      let pourquoi;
      if (fermes.length === 1) {
        choix = fermes[0];
        pourquoi = `${ici} est un cul-de-sac. Un seul mur peut s'ouvrir (${choix.dir}) : on le casse.`;
      } else {
        let v = yield { type: 'de', de: 'direction', texte: `${ici} est un cul-de-sac : une seule sortie. On lance le dé des directions pour choisir quel mur ouvrir.`, montrer };
        while (!fermes.find((f) => f.dir === v)) {
          const raison = lab.voisin(c, v) === null ? 'c\'est le bord' : 'c\'est déjà le passage par lequel on arrive';
          v = yield { type: 'de', de: 'direction', texte: `Le dé dit <b>${v}</b>, mais ${raison} : on relance.`, montrer };
        }
        choix = fermes.find((f) => f.dir === v);
        pourquoi = `Le dé dit <b>${v}</b> ${DIRECTION[v].fleche} : on casse le mur entre ${ici} et <b>${nomCase(lab, choix.c)}</b>.`;
      }
      const double = lab.relieesA(choix.c).length === 1;
      pourquoi += ` ${ici} a maintenant deux sorties : ce n'est plus un cul-de-sac, et une <b>boucle</b> vient d'apparaître.`;
      if (double) pourquoi += ` Coup double : ${nomCase(lab, choix.c)} était aussi un cul-de-sac !`;
      yield { type: 'casser', a: c, b: choix.c, texte: pourquoi };
    }
  },
  appliquer(p, a) {
    if (a.type !== 'depart') return false;
    const l = labyrintheParfait(p.lab.colonnes, p.lab.lignes, a.graine);
    p.lab.passages = new Set(l.passages);
    return true;
  },
  decrire(lab, a) { return a.type === 'depart' ? 'partir du labyrinthe parfait' : null; },
};
