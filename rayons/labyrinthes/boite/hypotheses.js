// SPDX-License-Identifier: LGPL-3.0-or-later
// Hypothèse d'abord (règle de Clément, 19/12) : les questions qui reviennent dans les livres du rayon Labyrinthes.
//
//   variante({ id, question, reponse, reveler, rappel?, pourquoi?, expliquer? })   (pourquoi: false = sans « parce que »)
//     « Et si on changeait la règle ? » : l'enfant parie sur ce que deviendra le labyrinthe
//     (toujours parfait / une boucle / des cases coupées / les deux), avec la règle qui l'y aide,
//     PUIS le « Montre-moi » de la variante est joué (reveler). Options de commun/hypothese.js, à passer à
//     placerHypothese(livre, …) ou à mettre dans `hypothese:` d'une page de livreMethode.
//   passagesFin({ id, colonnes, lignes, … }) : « combien de passages à la fin du film ? » (le compteur magique).
//   compterImages(images, filtre) : combien d'étapes du film passent le filtre (ex. les lancers de pièce).

import { analyser } from './modele.js';

/** Les quatre issues possibles d'une variante */
export const ISSUES = [
  { v: 'parfait', t: 'Toujours parfait', icone: '✅' },
  { v: 'boucle', t: 'Une boucle (deux chemins)', icone: '🔁' },
  { v: 'coupe', t: 'Des cases coupées du reste', icone: '✂️' },
  { v: 'deux', t: 'Une boucle ET des cases coupées', icone: '💥' },
];

/** Les deux règles d'un labyrinthe parfait, rappelées avant de parier */
export const REGLES_PARFAIT = [
  '<b>Règle 1 : tout est relié.</b> Une partie sans aucune porte vers le reste reste <b>coupée</b>.',
  '<b>Règle 2 : pas de boucle.</b> Ouvrir une 2ᵉ porte entre deux endroits déjà reliés fabrique une <b>boucle</b>.',
];

const RAISONS = {
  boucle: { v: 'deux-portes', t: 'Il y aura une porte de trop entre des cases déjà reliées' },
  coupe: { v: 'zero-porte', t: 'Une partie n\'aura aucune porte vers le reste' },
  parfait: { v: 'une-porte', t: 'Chaque nouvelle case entre toujours par une seule porte' },
};

/**
 * Une variante de la méthode : parier sur le résultat avant de le voir.
 * reponse : 'parfait' | 'boucle' | 'coupe' | 'deux' ; reveler : (pari, ctx) => … joue la variante dans l'appli.
 */
export function variante({ id, question, reponse, reveler, rappel = REGLES_PARFAIT, pourquoi, expliquer, ...reste }) {
  const juste = (v) => reponse === v || (reponse === 'deux' && (v === 'boucle' || v === 'coupe'));
  return {
    id, question, rappel,
    choix: ISSUES,
    pourquoi: pourquoi === false ? undefined : pourquoi || ['boucle', 'coupe', 'parfait'].map((k) => ({ ...RAISONS[k], juste: juste(k) })),
    reponse, reveler, expliquer,
    motResultat: 'Ce qui arrive',
    comparer: (pari, vrai, { defaut }) => {
      if (pari === vrai) return defaut;
      const t = (v) => ISSUES.find((x) => x.v === v).t.toLowerCase();
      if (vrai === 'deux' && (pari === 'boucle' || pari === 'coupe')) return `Ton hypothèse : <b>${t(pari)}</b>. Tu avais vu juste… à moitié : il y a <b>les deux</b>, une boucle <b>et</b> des cases coupées.`;
      if (pari === 'deux' && (vrai === 'boucle' || vrai === 'coupe')) return `Ton hypothèse : <b>${t(pari)}</b>. Il n'y a ${/^[aeiouyéèê]/.test(t(vrai)) ? 'qu\'' : 'que '}<b>${t(vrai)}</b> : la moitié de ton hypothèse se vérifie.`;
      return defaut;
    },
    ...reste,
  };
}

/** Combien d'images du film passent le filtre (ex. (im) => im.etape && im.etape.type === 'de') */
export function compterImages(images, filtre) { return images.filter(filtre).length; }

/** Les passages du labyrinthe à la fin du film */
export function passagesFin(images) { return analyser(images[images.length - 1].plateau.lab).passages; }

/** « Combien de passages à la fin ? » sur la grille du film : le compteur magique (cases − 1) */
export function questionPassages({ id = 'passages', colonnes, lignes, rappel, pourquoi, ...reste }) {
  const n = colonnes * lignes;
  return {
    id,
    question: `Le film fabrique un labyrinthe parfait de ${colonnes} × ${lignes} = ${n} cases. À la fin, combien de <b>passages</b> (murs cassés) affichera le compteur ?`,
    rappel: rappel || ['Le <b>compteur magique</b> du <a href="livre.html?l=labyrinthes/secret">secret des labyrinthes parfaits</a> : au départ, chaque case est sa propre famille ; chaque passage utile fusionne deux familles.'],
    nombre: { min: 0, max: 2 * n, pas: 1, depart: n, unite: 'passages' },
    tolerance: 0,
    pourquoi: pourquoi || [
      { v: 'cases', t: 'Un passage par case', retour: `Presque : la toute première case n'a pas besoin de porte pour entrer. ${n} cases → ${n - 1} passages.` },
      { v: 'moins-un', t: 'Une fusion par passage : cases − 1', juste: true },
      { v: 'hasard', t: 'Ça dépend du hasard', retour: 'Le hasard change la <b>forme</b> du labyrinthe, jamais le nombre de passages : tous les labyrinthes parfaits de la même taille en ont autant.' },
    ],
    reponse: (pari, images) => passagesFin(images),
    ...reste,
  };
}
