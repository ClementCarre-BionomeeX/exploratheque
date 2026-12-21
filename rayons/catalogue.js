// SPDX-License-Identifier: LGPL-3.0-or-later
// Liste des rayons de l'étagère, dans l'ordre d'affichage.
// Chaque rayon a son propre catalogue (rayons/<rayon>/catalogue.js) :
// pour ajouter un livre, on ne touche qu'au catalogue de son rayon.
import labyrinthes from './labyrinthes/catalogue.js';
import probabilites from './probabilites/catalogue.js';
import cartes from './cartes/catalogue.js';
import atomes from './atomes/catalogue.js';
import villes from './villes/catalogue.js';
import vivant from './vivant/catalogue.js';
import science from './science/catalogue.js';
import robots from './robots/catalogue.js';
import energie from './energie/catalogue.js';
import creer from './creer/catalogue.js';

export const rayons = [labyrinthes, probabilites, cartes, atomes, villes, vivant, science, robots, energie, creer];
