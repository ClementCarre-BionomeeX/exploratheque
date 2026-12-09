// Les programmes officiels des méthodes, écrits avec ecrire.js.
// Ce fichier est la SOURCE ; les fichiers <id>.json (le JSON de Blockly, lu par l'atelier) en sont fabriqués par :
//   node rayons/labyrinthes/blocs/programmes/fabriquer.mjs
// Après une modification ici, relancer cette commande (et tests/blocs-laby.cjs).

import { X } from '../ecrire.js';

const {
  pourChaque, cases, aller, cette, marquer, siSinon, si, et, ou, non, existe, voisine, courante, piece, casserDir,
  ajouter, vider, liste, hasard, depart, tantQue, toutesVisitees, retenir, boite, visitee, voisins, casser, empiler,
  vide, pile, hautPile, depiler, avancer, sortir, caseHasard, retirer, colorierNouvelle, comparer, nbCouleurs, repeindre,
  dans, memeCase, combien, coloriee, memeCouleur, casesLigne, casesCouleur, colorierComme, caseEn, largeur, hauteur,
  calcul, colonne, ligne, hasardEntre, compter, poserDir,
} = X;

export const SOURCES = [
  {
    id: 'arbre-binaire', titre: 'L\'arbre binaire', colonnes: 6, lignes: 6,
    explication: 'Chaque case, en lisant, casse le mur du nord ou celui de l\'est : la pièce choisit. Au bord, pas le choix.',
    instructions: () => [
      pourChaque(cases('toutes'), [
        aller(cette()),
        marquer(courante()),
        siSinon(et(existe(voisine('nord', courante())), existe(voisine('est', courante()))),
          [siSinon(piece(), [casserDir('nord', courante())], [casserDir('est', courante())])],
          [casserDir('nord', courante()), casserDir('est', courante())]),
      ]),
    ],
  },
  {
    id: 'sidewinder', titre: 'Le serpentin', colonnes: 6, lignes: 6,
    explication: 'La liste sert de « série ». Pile : la série continue vers l\'est. Face (ou bout de la ligne) : une case de la série, prise au hasard, reçoit une porte vers le nord.',
    instructions: () => [
      pourChaque(cases('toutes'), [
        aller(cette()),
        marquer(courante()),
        ajouter(courante()),
        siSinon(non(existe(voisine('nord', courante()))),
          [casserDir('est', courante()), vider()],
          [siSinon(et(existe(voisine('est', courante())), piece()),
            [casserDir('est', courante())],
            [casserDir('nord', hasard(liste())), vider()])]),
      ]),
    ],
  },
  {
    id: 'aldous-broder', titre: 'La promenade au hasard', colonnes: 5, lignes: 5,
    explication: 'On se promène au hasard. On ne casse un mur que pour entrer dans une case pas encore visitée.',
    instructions: () => [
      aller(depart()),
      marquer(courante()),
      tantQue(non(toutesVisitees()), [
        retenir('suivante', hasard(voisins('tous', courante()))),
        si(non(visitee(boite('suivante'))), [
          casser(courante(), boite('suivante')),
          marquer(boite('suivante')),
        ]),
        aller(boite('suivante')),
      ]),
    ],
  },
  {
    id: 'backtracker', titre: 'Le fil d\'Ariane', colonnes: 6, lignes: 6,
    explication: 'On avance vers un voisin pas visité en déroulant le fil (la pile). Au cul-de-sac, on recule en enlevant le haut de la pile.',
    instructions: () => [
      aller(depart()),
      marquer(courante()),
      empiler(courante()),
      tantQue(non(vide(pile())), [
        aller(hautPile()),
        siSinon(vide(voisins('non-visites', courante())),
          [depiler()],
          [avancer(hasard(voisins('non-visites', courante()))), empiler(courante())]),
      ]),
    ],
  },
  {
    id: 'chasse-et-tue', titre: 'Chasse et tue', colonnes: 6, lignes: 6,
    explication: 'Comme le fil d\'Ariane, mais au cul-de-sac on part à la chasse : la première case pas visitée (en lisant) qui touche une case visitée.',
    instructions: () => [
      aller(depart()),
      marquer(courante()),
      tantQue(non(toutesVisitees()), [
        siSinon(non(vide(voisins('non-visites', courante()))),
          [avancer(hasard(voisins('non-visites', courante())))],
          [pourChaque(cases('non-visitees'), [
            si(non(vide(voisins('visites', cette()))), [
              casser(cette(), hasard(voisins('visites', cette()))),
              marquer(cette()),
              aller(cette()),
              sortir(),
            ]),
          ])]),
      ]),
    ],
  },
  {
    id: 'prim', titre: 'La tache qui pousse', colonnes: 6, lignes: 6,
    explication: 'La tache part de la case de départ. La liste « à visiter » garde le bord de la tache. On prend au hasard une case de la liste, on casse un seul mur entre elle et la tache, et ses voisins pas visités entrent dans la liste.',
    instructions: () => [
      aller(depart()),
      marquer(courante()),
      pourChaque(voisins('non-visites', courante()), [ajouter(cette())]),
      tantQue(non(vide(liste())), [
        retenir('suivante', hasard(liste())),
        retirer(boite('suivante')),
        aller(boite('suivante')),
        casser(courante(), hasard(voisins('visites', courante()))),
        marquer(courante()),
        pourChaque(voisins('non-visites', courante()), [ajouter(cette())]),
      ]),
    ],
  },
  {
    id: 'kruskal', titre: 'Les familles qui fusionnent', colonnes: 6, lignes: 6,
    explication: 'Chaque case a sa couleur (sa famille). On tire un mur au hasard (une case au hasard et un de ses voisins). Deux couleurs différentes : on casse, les familles fusionnent. Même couleur : on garde le mur (sinon boucle). Fini quand il ne reste qu\'une couleur.',
    instructions: () => [
      pourChaque(cases('toutes'), [colorierNouvelle(cette())]),
      tantQue(comparer(nbCouleurs(), '>', 1), [
        aller(caseHasard()),
        retenir('voisine', hasard(voisins('tous', courante()))),
        si(non(memeCouleur(courante(), boite('voisine'))), [
          casser(courante(), boite('voisine')),
          repeindre(boite('voisine'), courante()),
        ]),
      ]),
    ],
  },
  {
    id: 'wilson', titre: 'Le promeneur qui efface ses boucles', colonnes: 6, lignes: 6,
    explication: 'Le labyrinthe commence en A1. Le promeneur part de la première case pas encore visitée (en lisant) et note son chemin dans la pile. S\'il recoupe son chemin, il efface la boucle. Quand il touche le labyrinthe, on casse les murs tout le long du chemin.',
    instructions: () => [
      marquer(depart()),
      tantQue(non(toutesVisitees()), [
        pourChaque(cases('non-visitees'), [aller(cette()), sortir()]),
        empiler(courante()),
        tantQue(non(visitee(courante())), [
          aller(hasard(voisins('tous', courante()))),
          siSinon(dans(courante(), pile()),
            [tantQue(non(memeCase(hautPile(), courante())), [depiler()])],
            [empiler(courante())]),
        ]),
        tantQue(comparer(combien(pile()), '>', 1), [
          retenir('bout', hautPile()),
          depiler(),
          casser(boite('bout'), hautPile()),
          marquer(hautPile()),
        ]),
        depiler(),
      ]),
    ],
  },
  {
    id: 'eller', titre: 'Ligne par ligne', colonnes: 6, lignes: 6,
    explication: 'Une ligne à la fois, avec des couleurs pour les familles. Vers l\'est : même couleur, on garde le mur ; sinon la pièce décide. Vers le sud : la pièce décide, mais la dernière case d\'une famille dans la ligne doit descendre si personne de sa famille n\'est descendu (la liste garde les cases pas encore regardées). La dernière ligne relie tout ce qui reste.',
    instructions: () => [
      pourChaque(cases('toutes'), [
        aller(cette()),
        si(non(coloriee(courante())), [colorierNouvelle(courante())]),
        retenir('est', voisine('est', courante())),
        siSinon(existe(boite('est')),
          [
            si(non(coloriee(boite('est'))), [colorierNouvelle(boite('est'))]),
            si(et(non(memeCouleur(courante(), boite('est'))), ou(non(existe(voisine('sud', courante()))), piece())), [
              casser(courante(), boite('est')),
              repeindre(boite('est'), courante()),
            ]),
          ],
          [
            si(existe(voisine('sud', courante())), [
              vider(),
              pourChaque(casesLigne(courante()), [ajouter(cette())]),
              pourChaque(casesLigne(courante()), [
                retirer(cette()),
                siSinon(et(vide(casesCouleur(liste(), cette())), vide(casesCouleur(casesLigne(voisine('sud', cette())), cette()))),
                  [casserDir('sud', cette()), colorierComme(voisine('sud', cette()), cette())],
                  [si(piece(), [casserDir('sud', cette()), colorierComme(voisine('sud', cette()), cette())])]),
              ]),
            ]),
          ]),
      ]),
    ],
  },
  {
    id: 'division', titre: 'La division', colonnes: 6, lignes: 6,
    explication: 'On part d\'une grande salle sans murs. On coupe une salle en deux par un mur en travers du côté long (salle carrée : pile = couché, face = debout), avec une seule porte, puis on recommence dans chaque moitié, celle du haut (ou de gauche) d\'abord. Une salle d\'une case de large est finie. La pile garde les salles à couper (deux coins par salle).',
    instructions: () => {
      const fin = () => boite('fin'); const debut = () => boite('debut');
      const L = () => boite('largeur'); const H = () => boite('hauteur');
      const coupe = () => boite('coupe'); const porte = () => boite('porte');
      return [
        pourChaque(cases('toutes'), [casserDir('est', cette()), casserDir('sud', cette())]),
        empiler(depart()),
        empiler(caseEn(largeur(), hauteur())),
        tantQue(non(vide(pile())), [
          retenir('fin', hautPile()), depiler(),
          retenir('debut', hautPile()), depiler(),
          retenir('largeur', calcul(calcul(colonne(fin()), '-', colonne(debut())), '+', 1)),
          retenir('hauteur', calcul(calcul(ligne(fin()), '-', ligne(debut())), '+', 1)),
          si(et(comparer(L(), '>', 1), comparer(H(), '>', 1)), [
            siSinon(ou(comparer(L(), '>', H()), et(comparer(L(), '=', H()), non(piece()))),
              [
                retenir('coupe', hasardEntre(colonne(debut()), calcul(colonne(fin()), '-', 1))),
                retenir('porte', hasardEntre(ligne(debut()), ligne(fin()))),
                compter('y', ligne(debut()), ligne(fin()), [
                  si(comparer(boite('y'), '≠', porte()), [poserDir('est', caseEn(coupe(), boite('y')))]),
                ]),
                empiler(caseEn(calcul(coupe(), '+', 1), ligne(debut()))), empiler(fin()),
                empiler(debut()), empiler(caseEn(coupe(), ligne(fin()))),
              ],
              [
                retenir('coupe', hasardEntre(ligne(debut()), calcul(ligne(fin()), '-', 1))),
                retenir('porte', hasardEntre(colonne(debut()), colonne(fin()))),
                compter('x', colonne(debut()), colonne(fin()), [
                  si(comparer(boite('x'), '≠', porte()), [poserDir('sud', caseEn(boite('x'), coupe()))]),
                ]),
                empiler(caseEn(colonne(debut()), calcul(coupe(), '+', 1))), empiler(fin()),
                empiler(debut()), empiler(caseEn(colonne(fin()), coupe())),
              ]),
          ]),
        ]),
      ];
    },
  },
];
