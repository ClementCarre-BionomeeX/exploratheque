// SPDX-License-Identifier: LGPL-3.0-or-later
// Les programmes tout prêts du mode « 🐭 Sortir » (la souris cherche le fromage), écrits en JavaScript court.
// Ils sont fabriqués en JSON de Blockly au moment de les charger (programme() de ecrire.js) : pas de fichier .json.
// Les tests (tests/blocs-laby.cjs, partie souris) vérifient ce que dit chaque explication :
// main droite, main gauche, Pledge et Trémaux sortent de TOUS les labyrinthes parfaits essayés ; dans un labyrinthe
// tressé avec le départ au milieu, la main droite tourne parfois en rond (une île), Pledge et Trémaux sortent.
// A* (la vue d'en haut) sort de tous, toujours par le plus court chemin.

import { programme } from '../ecrire.js';

function bloc(type, champs, corps) {
  const b = { type };
  if (champs) b.fields = { ...champs };
  const inputs = {};
  for (const [k, v] of Object.entries(corps || {})) if (v && v.length) inputs[k] = { block: chaine(v) };
  if (Object.keys(inputs).length) b.inputs = inputs;
  return b;
}
function chaine(liste) {
  const l = liste.filter(Boolean);
  for (let i = l.length - 2; i >= 0; i--) l[i].next = { block: l[i + 1] };
  return l[0];
}

/** Les blocs de la souris (en JS court). c = [sujet, cond], par exemple ['droite', 'passage'] */
export const XS = {
  tantQue: ([s, c], corps) => bloc('s_tant_que', { SUJET: s, COND: c }, { FAIRE: corps }),
  si: ([s, c], alors) => bloc('s_si', { SUJET: s, COND: c }, { ALORS: alors }),
  siSinon: ([s, c], alors, sinon) => bloc('s_si_sinon', { SUJET: s, COND: c }, { ALORS: alors, SINON: sinon }),
  repeter: (n, corps) => bloc('repeter', { N: n }, { FAIRE: corps }),
  sortir: () => bloc('sortir'),
  arreter: () => bloc('arreter'),
  avancer: () => bloc('s_avancer'),
  tourner: (sens) => bloc('s_tourner', { SENS: sens }),
  compteur: (n) => bloc('s_compteur', { N: String(n) }),
  compteurZero: () => bloc('s_compteur_zero'),
  craie: (cote = 'devant') => bloc('s_craie', { COTE: cote }),
  carte: () => bloc('s_carte'),
  versSortie: () => bloc('s_vers_sortie'),
};
const X = XS;
const PAS_FROMAGE = ['moi', 'pas-fromage'];

/** La main sur le mur : main = 'droite' ou 'gauche' */
const main = (cote) => {
  const autre = cote === 'droite' ? 'gauche' : 'droite';
  return [
    X.tantQue(PAS_FROMAGE, [
      X.siSinon([cote, 'passage'], [X.tourner(cote), X.avancer()], [
        X.siSinon(['devant', 'passage'], [X.avancer()], [X.tourner(autre)]),
      ]),
    ]),
  ];
};

export const SOURIS = [
  {
    id: 'main-droite', titre: '✋ La main droite sur le mur',
    explication: 'À chaque case : s\'il y a un passage à droite, je tourne à droite et j\'avance ; sinon, si je peux, j\'avance tout droit ; sinon je tourne à gauche (et je regarde encore). Sort de tous les labyrinthes parfaits. Dans un labyrinthe tressé, si elle part près d\'une île, elle tourne autour pour toujours.',
    instructions: () => main('droite'),
  },
  {
    id: 'main-gauche', titre: '🤚 La main gauche sur le mur',
    explication: 'La même chose, en miroir : la main gauche sur le mur. Elle sort aussi de tous les labyrinthes parfaits, mais par l\'autre côté : pas forcément en autant de pas !',
    instructions: () => main('gauche'),
  },
  {
    id: 'main-courte', titre: '✋ La main droite en 5 blocs',
    explication: 'Une autre façon d\'écrire la main droite : je tourne à droite, puis tant qu\'il y a un mur devant, je tourne à gauche ; et j\'avance.',
    instructions: () => [
      X.tantQue(PAS_FROMAGE, [
        X.tourner('droite'),
        X.tantQue(['devant', 'mur'], [X.tourner('gauche')]),
        X.avancer(),
      ]),
    ],
  },
  {
    id: 'pledge', titre: '🧭 Pledge : le compteur de virages',
    explication: 'Je garde mon cap (là où je regarde au départ) et je compte mes virages : +1 à droite, −1 à gauche. Compteur à 0 : je vais tout droit ; au premier mur, je tourne à gauche et je suis le mur de la main droite, jusqu\'à ce que le compteur revienne à 0. Alors je regarde de nouveau vers mon cap, et je lâche le mur. Une île ne peut plus me piéger : après un tour complet autour d\'elle, le compteur vaudrait −4, pas 0.',
    instructions: () => [
      X.tantQue(PAS_FROMAGE, [
        X.siSinon(['compteur', 'zero'], [
          X.siSinon(['devant', 'passage'], [X.avancer()], [X.tourner('gauche'), X.compteur(-1)]),
        ], [
          X.siSinon(['droite', 'passage'], [X.tourner('droite'), X.compteur(1), X.avancer()], [
            X.siSinon(['devant', 'passage'], [X.avancer()], [X.tourner('gauche'), X.compteur(-1)]),
          ]),
        ]),
      ]),
    ],
  },
  {
    id: 'tremaux', titre: '✏️ Trémaux : la craie',
    explication: 'Je trace un trait de craie dans chaque couloir où j\'entre. Je cherche d\'abord un couloir sans trait (à droite, puis devant, puis à gauche, puis derrière). S\'il mène à une case déjà vue, j\'y vais et je reviens aussitôt (deux traits : ce couloir est fini). Plus de couloir neuf ? Je reprends un couloir à un seul trait, jamais un couloir à deux traits.',
    instructions: () => [
      X.tantQue(PAS_FROMAGE, [
        X.tourner('droite'),
        X.repeter(4, [X.si(['devant', 'traits-0'], [X.sortir()]), X.tourner('gauche')]),
        X.siSinon(['devant', 'traits-0'], [
          X.siSinon(['devant', 'vue'], [
            X.craie('devant'), X.avancer(), X.tourner('demi-tour'), X.craie('devant'), X.avancer(),
          ], [X.craie('devant'), X.avancer()]),
        ], [
          X.repeter(4, [X.si(['devant', 'traits-1'], [X.sortir()]), X.tourner('gauche')]),
          X.craie('devant'), X.avancer(),
        ]),
      ]),
    ],
  },
  {
    id: 'a-etoile', titre: '🗺️ A* : la vue d\'en haut',
    explication: 'Cette fois, la souris regarde la carte de tout le labyrinthe, d\'en haut. Avec A* (l\'onde avec une boussole), elle trouve le plus court chemin jusqu\'au fromage, puis elle le suit, un pas à la fois. Aucun pas de trop, même dans un labyrinthe tressé : mais il fallait voir la carte !',
    instructions: () => [X.carte(), X.tantQue(PAS_FROMAGE, [X.versSortie()])],
  },
  {
    id: 'tout-droit', titre: '➡️ Tout droit, et on verra',
    explication: 'J\'avance tout droit ; au mur, je tourne à droite. Simple… mais elle tourne vite en rond.',
    instructions: () => [
      X.tantQue(PAS_FROMAGE, [X.siSinon(['devant', 'passage'], [X.avancer()], [X.tourner('droite')])]),
    ],
  },
];

export const programmeSouris = (id) => programme(SOURIS.find((s) => s.id === id).instructions());
