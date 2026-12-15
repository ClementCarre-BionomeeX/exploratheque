// SPDX-License-Identifier: LGPL-3.0-or-later
// Les programmes de référence des défis de « Mon processeur fabrique des labyrinthes » (étape C du processeur
// labyrinthe). Les quatre méthodes « fabriquer » sont les programmes officiels de l'atelier à blocs des labyrinthes
// (rayons/labyrinthes/blocs/programmes/sources.js, déjà publics) ; le défi « chercher » (Trémaux) a sa solution ici
// seulement, pour ne pas la donner dans le site (comme tests/robots-programmes-blocs.mjs).
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
const { SOURCES } = await imp('rayons/labyrinthes/blocs/programmes/sources.js');
const { programme, X } = await imp('rayons/labyrinthes/blocs/ecrire.js');

const afficher = () => ({ type: 'afficher' });
const source = (id) => programme(SOURCES.find((s) => s.id === id).instructions());
export const SOLUTIONS_GEN = {
  'arbre-binaire': () => source('arbre-binaire'),
  sidewinder: () => source('sidewinder'),
  'aldous-broder': () => source('aldous-broder'),
  backtracker: () => source('backtracker'),
  tremaux: () => programme([X.aller('depart'), X.marquer(), X.empiler(),
    X.tantQue('pas-fromage', [X.siSinon('passages-non-visites', [X.aller('passage-non-visite'), X.marquer(), X.empiler()], [X.depiler(), X.aller('haut-pile')])]),
    X.tantQue('pile-pas-vide', [X.aller('haut-pile'), afficher(), X.depiler()])]),
};
/** Des programmes FAUX (le juge doit les refuser) */
export const FAUX_GEN = {
  'arbre-binaire': [['sans les bords', () => programme([X.pourChaque('toutes', [X.marquer(), X.siSinon('pile', [X.casser('nord')], [X.casser('est')])])])]],
  'aldous-broder': [['qui casse toujours vers la case d\'avant', () => programme([X.aller('depart'), X.marquer(), X.tantQue('reste-non-visitees', [X.aller('voisin'), X.casser('avant'), X.marquer()])])],
    ['qui ne s\'arrête jamais', () => programme([X.aller('depart'), X.tantQue('reste-non-visitees', [X.aller('voisin'), X.si('pas-visitee', [X.casser('avant')])])])]],
  backtracker: [['qui ne recule pas', () => programme([X.aller('depart'), X.marquer(), X.tantQue('voisins-non-visites', [X.avancer('voisin-non-visite')])])]],
  tremaux: [['qui casse des murs', () => programme([X.aller('depart'), X.marquer(), X.empiler(), X.tantQue('pas-fromage', [X.siSinon('voisins-non-visites', [X.avancer('voisin-non-visite'), X.empiler()], [X.depiler(), X.aller('haut-pile')])]),
    X.tantQue('pile-pas-vide', [X.aller('haut-pile'), afficher(), X.depiler()])])],
  ['qui affiche toutes les cases vues', () => programme([X.aller('depart'), X.marquer(), X.afficher ? X.afficher() : afficher(), X.tantQue('pas-fromage', [X.siSinon('passages-non-visites', [X.aller('passage-non-visite'), X.marquer(), afficher()], [X.aller('voisin')])])])]],
};
