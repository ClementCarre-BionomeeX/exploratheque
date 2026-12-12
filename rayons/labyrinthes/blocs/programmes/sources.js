// SPDX-License-Identifier: LGPL-3.0-or-later
// Les programmes officiels des méthodes, écrits avec ecrire.js.
// Ce fichier est la SOURCE ; les fichiers <id>.json (le JSON de Blockly, lu par l'atelier) en sont fabriqués par :
//   node rayons/labyrinthes/blocs/programmes/fabriquer.mjs
// Après une modification ici, relancer cette commande (et tests/blocs-laby.cjs).
// Rien que des lignes avec des menus (pas de bloc emboîté dans un trou) : voir definitions.js.

import { X } from '../ecrire.js';

const {
  pourChaque, pourChaqueEnsemble, marquer, siSinon, si, tantQue, aller, avancer, casser, empiler, depiler, ajouter, retirer, vider,
  colorier, repeindre, casserFamilles, sortir, salleGrille, sallePrendre, salleCouper, salleMoities,
} = X;

export const SOURCES = [
  {
    id: 'arbre-binaire', titre: 'L\'arbre binaire', colonnes: 6, lignes: 6,
    explication: 'Le pion passe dans chaque case, en lisant. Chaque case casse le mur du nord ou celui de l\'est : la pièce choisit. Au bord, pas le choix.',
    instructions: () => [
      pourChaque('toutes', [
        marquer(),
        siSinon('bord-nord', [casser('est')], [
          siSinon('bord-est', [casser('nord')], [
            siSinon('pile', [casser('nord')], [casser('est')]),
          ]),
        ]),
      ]),
    ],
  },
  {
    id: 'arbre-binaire-ensemble', titre: 'L\'arbre binaire, tout d\'un coup', colonnes: 6, lignes: 6,
    explication: 'Les mêmes blocs que l\'arbre binaire, mais la case « en même temps » est cochée : toutes les cases regardent la même photo, chacune décide pour son mur du nord ou de l\'est, et tout le labyrinthe apparaît en une seule étape. Il est quand même parfait : personne n\'a besoin de savoir ce que les autres ont fait.',
    instructions: () => [
      pourChaqueEnsemble('toutes', [
        marquer(),
        siSinon('bord-nord', [casser('est')], [
          siSinon('bord-est', [casser('nord')], [
            siSinon('pile', [casser('nord')], [casser('est')]),
          ]),
        ]),
      ]),
    ],
  },
  {
    id: 'sidewinder', titre: 'Le serpentin', colonnes: 6, lignes: 6,
    explication: 'La liste sert de « série ». Pile : la série continue vers l\'est. Face (ou bout de la ligne) : le pion va dans une case de la série prise au hasard, qui reçoit une porte vers le nord, et la série recommence.',
    instructions: () => {
      const fermer = () => [aller('liste'), casser('nord'), vider()];
      return [
        pourChaque('toutes', [
          marquer(),
          ajouter('courante'),
          siSinon('bord-nord', [casser('est'), vider()], [
            siSinon('bord-est', fermer(), [
              siSinon('pile', [casser('est')], fermer()),
            ]),
          ]),
        ]),
      ];
    },
  },
  {
    id: 'aldous-broder', titre: 'La promenade au hasard', colonnes: 5, lignes: 5,
    explication: 'On se promène au hasard. On ne casse un mur que pour entrer dans une case pas encore visitée : c\'est la garantie.',
    instructions: () => [
      aller('depart'),
      marquer(),
      tantQue('reste-non-visitees', [
        aller('voisin'),
        si('pas-visitee', [casser('avant'), marquer()]),
      ]),
    ],
  },
  {
    id: 'backtracker', titre: 'Le fil d\'Ariane', colonnes: 6, lignes: 6,
    explication: 'On avance vers un voisin pas visité en déroulant le fil (la pile). Au cul-de-sac, on recule en enlevant le haut de la pile.',
    instructions: () => [
      aller('depart'),
      marquer(),
      empiler(),
      tantQue('pile-pas-vide', [
        aller('haut-pile'),
        siSinon('voisins-non-visites', [avancer('voisin-non-visite'), empiler()], [depiler()]),
      ]),
    ],
  },
  {
    id: 'chasse-et-tue', titre: 'Chasse et tue', colonnes: 6, lignes: 6,
    explication: 'Comme le fil d\'Ariane, mais au cul-de-sac on part à la chasse : la première case pas visitée (en lisant) qui touche une case visitée. On casse un mur vers une case visitée, et on repart de là.',
    instructions: () => [
      aller('depart'),
      marquer(),
      tantQue('reste-non-visitees', [
        siSinon('voisins-non-visites', [avancer('voisin-non-visite')], [
          pourChaque('non-visitees', [
            si('voisins-visites', [casser('voisin-visite'), marquer(), sortir()]),
          ]),
        ]),
      ]),
    ],
  },
  {
    id: 'prim', titre: 'La tache qui pousse', colonnes: 6, lignes: 6,
    explication: 'La tache part de la case de départ. La liste « à visiter » garde le bord de la tache. Le pion va dans une case de la liste prise au hasard, casse un seul mur vers la tache, et ses voisins pas visités entrent dans la liste.',
    instructions: () => [
      aller('depart'),
      marquer(),
      ajouter('voisins-non-visites'),
      tantQue('liste-pas-vide', [
        aller('liste'),
        retirer(),
        casser('voisin-visite'),
        marquer(),
        ajouter('voisins-non-visites'),
      ]),
    ],
  },
  {
    id: 'kruskal', titre: 'Les familles qui fusionnent', colonnes: 6, lignes: 6,
    explication: 'Chaque case a sa couleur (sa famille). On tire un mur au hasard : une case au hasard, puis un de ses voisins. Deux couleurs différentes : on casse, les familles fusionnent. Même couleur : on garde le mur (sinon boucle). Fini quand il ne reste qu\'une couleur.',
    instructions: () => [
      pourChaque('toutes', [colorier('nouvelle')]),
      tantQue('plusieurs-couleurs', [
        aller('hasard'),
        aller('voisin'),
        si('autre-couleur-avant', [casser('avant'), repeindre('avant')]),
      ]),
    ],
  },
  {
    id: 'kruskal-filtre', titre: 'Les familles qui fusionnent, plus vite', colonnes: 6, lignes: 6,
    explication: 'Comme les familles qui fusionnent, mais on ne tire plus à l\'aveugle : une case au hasard <b>qui a un voisin d\'une autre couleur</b>, puis un de ses voisins <b>d\'une autre couleur</b>. Chaque tirage casse un mur : plus besoin du « si ». Toujours parfait… mais ce n\'est plus tout à fait la méthode de Kruskal (voir « Aller plus vite ? »).',
    instructions: () => [
      pourChaque('toutes', [colorier('nouvelle')]),
      tantQue('plusieurs-couleurs', [
        aller('hasard', 'voisin-autre-couleur'),
        aller('voisin', 'autre-couleur'),
        casser('avant'),
        repeindre('avant'),
      ]),
    ],
  },
  {
    id: 'kruskal-exact', titre: 'Les familles qui fusionnent, exactement', colonnes: 6, lignes: 6,
    explication: 'Kruskal exactement : on tire un mur au hasard parmi <b>tous</b> les murs qui séparent deux couleurs différentes (chacun a la même chance), on le casse, et les deux familles fusionnent. Un seul bloc fait tout le travail.',
    instructions: () => [
      pourChaque('toutes', [colorier('nouvelle')]),
      tantQue('plusieurs-couleurs', [casserFamilles()]),
    ],
  },
  {
    id: 'wilson', titre: 'Le promeneur qui efface ses boucles', colonnes: 6, lignes: 6,
    explication: 'Le labyrinthe commence en A1. Le promeneur part de la première case pas encore visitée (en lisant) et note son chemin dans la pile. S\'il recoupe son chemin, il efface la boucle. Quand il touche le labyrinthe, il revient le long du chemin en cassant les murs.',
    instructions: () => [
      aller('depart'),
      marquer(),
      tantQue('reste-non-visitees', [
        aller('premiere-non-visitee'),
        empiler(),
        tantQue('pas-visitee', [
          aller('voisin'),
          siSinon('dans-pile', [tantQue('pas-haut-pile', [depiler()])], [empiler()]),
        ]),
        depiler(),
        tantQue('pile-pas-vide', [avancer('haut-pile'), depiler()]),
      ]),
    ],
  },
  {
    id: 'eller', titre: 'Ligne par ligne', colonnes: 6, lignes: 6,
    explication: 'Une ligne à la fois, avec des couleurs pour les familles. Avec la case à l\'ouest : même couleur, on garde le mur ; sinon la pièce décide (sur la dernière ligne, on casse toujours). Au bout de la ligne, on décide les portes vers le sud : la pièce décide, mais la dernière case d\'une famille doit descendre si sa famille n\'a pas encore de porte.',
    instructions: () => {
      const fusion = () => [casser('ouest'), repeindre('ouest')];
      const descendre = () => [avancer('sud'), colorier('avant')];
      return [
        pourChaque('toutes', [
          si('pas-coloriee', [colorier('nouvelle')]),
          si('pas-bord-ouest', [
            si('autre-couleur-ouest', [
              siSinon('bord-sud', fusion(), [si('pile', fusion())]),
            ]),
          ]),
          si('bord-est', [
            si('pas-bord-sud', [
              pourChaque('ligne', [
                siSinon('doit-descendre', descendre(), [si('pile', descendre())]),
              ]),
            ]),
          ]),
        ]),
      ];
    },
  },
  {
    id: 'division', titre: 'La division', colonnes: 6, lignes: 6,
    explication: 'On part d\'une grande salle sans murs. On coupe une salle en deux par un mur en travers du côté long (salle carrée : pile = couché, face = debout), avec une seule porte, puis on recommence dans chaque moitié, celle du haut (ou de gauche) d\'abord. Une salle d\'une case de large est finie. La pile garde les salles à couper (deux coins par salle).',
    instructions: () => [
      pourChaque('toutes', [casser('est'), casser('sud')]),
      salleGrille(),
      tantQue('pile-pas-vide', [
        sallePrendre(),
        si('salle-coupable', [
          siSinon('salle-large', [salleCouper('debout')], [
            siSinon('salle-haute', [salleCouper('couche')], [
              siSinon('pile', [salleCouper('couche')], [salleCouper('debout')]),
            ]),
          ]),
          salleMoities(),
        ]),
      ]),
    ],
  },
];

